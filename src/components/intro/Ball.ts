import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { introConfig } from '../../data/intro';

// The 12 vertices of a regular icosahedron (normalized) correspond to the 12 pentagonal
// patches on a classic 32-panel truncated-icosahedron football.
const PHI = (1 + Math.sqrt(5)) / 2;
const PENTAGON_DIRS = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
].map(([x, y, z]) => new THREE.Vector3(x, y, z).normalize());

export class Ball {
  readonly group = new THREE.Group();
  readonly radius = introConfig.ball.radius;
  private disposables: { dispose: () => void }[] = [];
  private disposed = false;

  constructor(private mobile: boolean) {
    this.group.name = 'MatchBall';
    this.buildProcedural();
  }

  async loadOptionalModel() {
    const src = introConfig.ball.src;
    if (!src) return;
    try {
      const gltf = await new GLTFLoader().loadAsync(src);
      if (this.disposed) return;
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      if (maxDim > 0) model.scale.setScalar((this.radius * 2) / maxDim);
      const center = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3());
      model.position.sub(center);
      model.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.castShadow = true;
          obj.receiveShadow = !this.mobile;
        }
      });
      this.clearChildren();
      this.group.add(model);
    } catch (error) {
      console.warn(`Pallone GLB non caricato (${src}): resta attivo il pallone procedurale.`, error);
    }
  }

  private buildProcedural() {
    const { colorMap, bumpMap, roughnessMap } = createFootballTextures(
      introConfig.ball.panelColor,
      introConfig.ball.patchColor,
      this.mobile ? 512 : 1024,
    );
    const geometry = new THREE.SphereGeometry(this.radius, this.mobile ? 28 : 48, this.mobile ? 20 : 32);
    const material = new THREE.MeshStandardMaterial({
      map: colorMap,
      bumpMap,
      bumpScale: 0.0045,
      roughnessMap,
      roughness: 0.52,
      metalness: 0.04,
    });
    this.disposables.push(colorMap, bumpMap, roughnessMap, geometry, material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = !this.mobile;
    this.group.add(mesh);
  }

  private clearChildren() {
    while (this.group.children.length) {
      this.group.remove(this.group.children[0]);
    }
  }

  dispose() {
    this.disposed = true;
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          Object.values(m).forEach((v) => {
            if (v instanceof THREE.Texture) v.dispose();
          });
          m.dispose();
        });
      }
    });
    this.disposables.forEach((d) => d.dispose());
    this.group.removeFromParent();
  }
}

function createFootballTextures(panelHex: string, patchHex: string, width: number) {
  const height = width / 2;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const colorCtx = colorCanvas.getContext('2d')!;
  const colorImg = colorCtx.createImageData(width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(width, height);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(width, height);

  const panelCol = new THREE.Color(panelHex);
  const patchCol = new THREE.Color(patchHex);
  const seamCol = new THREE.Color('#202020');
  const accentCol = new THREE.Color('#8b1e24');

  // Precompute neighbor pairs for hex-hex seams.
  const dir = new THREE.Vector3();
  const cData = colorImg.data;
  const bData = bumpImg.data;
  const rData = roughImg.data;

  // Cosine threshold for pentagon patches (angular radius ~19.5°).
  const pentThreshold = Math.cos(0.355);
  const seamBand = 0.013;

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const theta = v * Math.PI;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const phi = u * Math.PI * 2;
      dir.set(-Math.cos(phi) * sinT, cosT, Math.sin(phi) * sinT);

      // Find top 2 closest icosahedron vertices (pentagon centers).
      let d1 = -2;
      let d2 = -2;
      for (let i = 0; i < PENTAGON_DIRS.length; i++) {
        const dot = dir.dot(PENTAGON_DIRS[i]);
        if (dot > d1) {
          d2 = d1;
          d1 = dot;
        } else if (dot > d2) {
          d2 = dot;
        }
      }

      const isPent = d1 > pentThreshold;
      const pentEdge = Math.abs(d1 - pentThreshold);
      const hexEdge = d1 - d2;
      const isSeam = pentEdge < seamBand || (!isPent && hexEdge < 0.022);
      const isAccentTrim = !isPent && pentEdge >= seamBand && pentEdge < seamBand * 2.15;

      // Subtle deterministic micro-leather grain.
      const grain = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1;
      const grainOffset = (grain - 0.5) * 0.04;

      let r: number;
      let g: number;
      let b: number;
      let bump = 215 + grain * 24;
      let rough = 128 + grain * 26;

      if (isSeam) {
        r = seamCol.r;
        g = seamCol.g;
        b = seamCol.b;
        bump = 45;
        rough = 225;
      } else if (isPent) {
        r = patchCol.r + grainOffset;
        g = patchCol.g + grainOffset;
        b = patchCol.b + grainOffset;
        rough = 155 + grain * 24;
      } else if (isAccentTrim) {
        r = accentCol.r;
        g = accentCol.g;
        b = accentCol.b;
        rough = 135;
      } else {
        r = panelCol.r + grainOffset;
        g = panelCol.g + grainOffset;
        b = panelCol.b + grainOffset;
      }

      const idx = (y * width + x) * 4;
      cData[idx] = Math.min(255, Math.max(0, r * 255));
      cData[idx + 1] = Math.min(255, Math.max(0, g * 255));
      cData[idx + 2] = Math.min(255, Math.max(0, b * 255));
      cData[idx + 3] = 255;

      bData[idx] = bData[idx + 1] = bData[idx + 2] = bump;
      bData[idx + 3] = 255;

      rData[idx] = rData[idx + 1] = rData[idx + 2] = rough;
      rData[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);

  return { colorMap, bumpMap, roughnessMap };
}
