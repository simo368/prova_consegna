import * as THREE from 'three';
import { introConfig } from '../../data/intro';

export const PENALTY_SPOT_Z = 11.0;

/**
 * Nocturnal stadium architecture, pitch markings, floodlights, crowd and lighting.
 * Strictly adheres to the D.OLTRE palette (#000000, #171717, #FFFFFF, #D9D9D9, #8B1E24)
 * with realistic neutral-white stadium floodlights and dark nocturnal turf (zero blue/neon).
 */
export class Stadium {
  readonly group = new THREE.Group();
  private disposables: { dispose: () => void }[] = [];

  constructor(private mobile: boolean) {
    this.group.name = 'Stadium';
    this.buildLights();
    this.buildPitch();
    this.buildPitchMarkings();
    this.buildPerimeterBoards();
    this.buildStandsAndRoof();
    this.buildFloodlights();
    this.buildCrowd();
  }

  private buildLights() {
    // Neutral overcast/nocturnal stadium bounce — no blue cast.
    const hemi = new THREE.HemisphereLight(0xf6f4ef, 0x161814, 0.98);
    this.group.add(hemi);

    const ambient = new THREE.AmbientLight(0xffffff, 0.26);
    this.group.add(ambient);

    // Primary shadow-casting floodlight from high behind-left of the penalty taker.
    const key = new THREE.DirectionalLight(0xfffdf8, 3.1);
    key.position.set(-12, 22, 24);
    key.target.position.set(0, 1.0, 5.5);
    key.castShadow = true;
    const shadowRes = this.mobile ? 1024 : 2048;
    key.shadow.mapSize.set(shadowRes, shadowRes);
    key.shadow.camera.near = 6;
    key.shadow.camera.far = 52;
    key.shadow.camera.left = -12;
    key.shadow.camera.right = 12;
    key.shadow.camera.top = 14;
    key.shadow.camera.bottom = -8;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.025;
    this.group.add(key, key.target);

    // Opposite floodlights behind the goal — sculpt strong cinematic rim light on player, ball & net.
    const rimLeft = new THREE.DirectionalLight(0xffffff, 2.25);
    rimLeft.position.set(-15, 16, -14);
    rimLeft.target.position.set(0, 1.2, 8);
    this.group.add(rimLeft, rimLeft.target);

    const rimRight = new THREE.DirectionalLight(0xf7f5f0, 1.85);
    rimRight.position.set(16, 16, -12);
    rimRight.target.position.set(0, 1.2, 8);
    this.group.add(rimRight, rimRight.target);

    // Focused overhead penalty-box spotlight covering both run-up mark (z=14.5) and penalty spot (z=11)
    const spot = new THREE.SpotLight(0xffffff, 82, 58, Math.PI * 0.35, 0.65, 1.2);
    spot.position.set(1.2, 20, 13.5);
    spot.target.position.set(-0.3, 0, 11.2);
    this.group.add(spot, spot.target);
  }

  private buildPitch() {
    let turfTexture: THREE.Texture;
    if (introConfig.stadium.pitchTexture) {
      turfTexture = new THREE.TextureLoader().load(introConfig.stadium.pitchTexture);
      turfTexture.colorSpace = THREE.SRGBColorSpace;
      turfTexture.wrapS = turfTexture.wrapT = THREE.RepeatWrapping;
      turfTexture.repeat.set(8, 8);
    } else {
      turfTexture = createPitchTexture(this.mobile ? 512 : 1024);
    }
    turfTexture.anisotropy = this.mobile ? 4 : 8;

    const pitchMat = new THREE.MeshStandardMaterial({
      map: turfTexture,
      roughness: 0.9,
      metalness: 0.02,
    });
    const pitchGeo = new THREE.PlaneGeometry(76, 72);
    this.disposables.push(turfTexture, pitchMat, pitchGeo);

    const pitch = new THREE.Mesh(pitchGeo, pitchMat);
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.set(0, 0, 14);
    pitch.receiveShadow = true;
    this.group.add(pitch);

    // Outer dark apron surrounding the turf.
    const apronGeo = new THREE.PlaneGeometry(160, 150);
    const apronMat = new THREE.MeshStandardMaterial({ color: '#0c0c0c', roughness: 0.96, metalness: 0.0 });
    this.disposables.push(apronGeo, apronMat);
    const apron = new THREE.Mesh(apronGeo, apronMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, -0.02, 10);
    this.group.add(apron);
  }

  private buildPitchMarkings() {
    const lineMat = new THREE.MeshBasicMaterial({
      color: '#e5e5e0',
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
    this.disposables.push(lineMat);

    const y = 0.008;
    const w = 0.12; // FIFA standard 12 cm line width

    const addRectLine = (x1: number, z1: number, x2: number, z2: number) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const length = Math.hypot(dx, dz);
      const geo = new THREE.PlaneGeometry(length + w, w);
      this.disposables.push(geo);
      const mesh = new THREE.Mesh(geo, lineMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.z = -Math.atan2(dz, dx);
      mesh.position.set((x1 + x2) * 0.5, y, (z1 + z2) * 0.5);
      this.group.add(mesh);
    };

    // Goal line & touchlines
    addRectLine(-34, 0, 34, 0);
    addRectLine(-34, 0, -34, 48);
    addRectLine(34, 0, 34, 48);

    // 6-yard goal area (5.5m deep, 18.32m wide)
    addRectLine(-9.16, 0, -9.16, 5.5);
    addRectLine(9.16, 0, 9.16, 5.5);
    addRectLine(-9.16, 5.5, 9.16, 5.5);

    // 18-yard penalty area (16.5m deep, 40.32m wide)
    addRectLine(-20.16, 0, -20.16, 16.5);
    addRectLine(20.16, 0, 20.16, 16.5);
    addRectLine(-20.16, 16.5, 20.16, 16.5);

    // Penalty spot (11m from goal line)
    const spotGeo = new THREE.CircleGeometry(0.14, 24);
    this.disposables.push(spotGeo);
    const spot = new THREE.Mesh(spotGeo, lineMat);
    spot.rotation.x = -Math.PI / 2;
    spot.position.set(0, y + 0.002, PENALTY_SPOT_Z);
    this.group.add(spot);

    // Penalty arc (9.15m radius from penalty spot, only where z >= 16.5)
    const r = 9.15;
    const minAngle = Math.acos((16.5 - PENALTY_SPOT_Z) / r); // angle from +Z axis
    const arcGeo = new THREE.RingGeometry(r - w * 0.5, r + w * 0.5, 48, 1, -minAngle + Math.PI * 0.5, minAngle * 2);
    this.disposables.push(arcGeo);
    const arc = new THREE.Mesh(arcGeo, lineMat);
    arc.rotation.x = -Math.PI / 2;
    arc.rotation.z = Math.PI; // orient towards +Z
    arc.position.set(0, y, PENALTY_SPOT_Z);
    this.group.add(arc);
  }

  private buildPerimeterBoards() {
    const boardTex = createBoardTexture(introConfig.stadium.boardColor, introConfig.stadium.homeColor);
    const boardMat = new THREE.MeshStandardMaterial({
      map: boardTex,
      roughness: 0.72,
      metalness: 0.15,
    });
    const backBoardGeo = new THREE.BoxGeometry(68, 0.96, 0.18);
    const sideBoardGeo = new THREE.BoxGeometry(0.18, 0.96, 56);
    this.disposables.push(boardTex, boardMat, backBoardGeo, sideBoardGeo);

    // Behind-goal board wall at z = -6.2
    const backBoard = new THREE.Mesh(backBoardGeo, boardMat);
    backBoard.position.set(0, 0.48, -6.2);
    this.group.add(backBoard);

    // Side boards
    [-36.5, 36.5].forEach((x) => {
      const side = new THREE.Mesh(sideBoardGeo, boardMat);
      side.position.set(x, 0.48, 22);
      this.group.add(side);
    });
  }

  private buildStandsAndRoof() {
    const concreteMat = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.92, metalness: 0.05 });
    const riserMat = new THREE.MeshStandardMaterial({ color: '#1d1d1d', roughness: 0.85, metalness: 0.08 });
    const fasciaMat = new THREE.MeshStandardMaterial({ color: '#242424', roughness: 0.75, metalness: 0.25 });
    const accentMat = new THREE.MeshStandardMaterial({ color: introConfig.stadium.homeColor, roughness: 0.7, metalness: 0.1 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#181818', roughness: 0.65, metalness: 0.45 });
    this.disposables.push(concreteMat, riserMat, fasciaMat, accentMat, steelMat);

    // Lower & upper stepped stands behind the goal (Curva)
    const addStandBank = (
      width: number,
      rows: number,
      startY: number,
      startZ: number,
      rowRise: number,
      rowRun: number,
      rotY: number,
      offsetX: number,
      offsetZ: number,
    ) => {
      const bank = new THREE.Group();
      for (let i = 0; i < rows; i++) {
        const y = startY + i * rowRise;
        const z = startZ - i * rowRun;
        const geo = new THREE.BoxGeometry(width, rowRise + 0.12, rowRun + 0.1);
        this.disposables.push(geo);
        const step = new THREE.Mesh(geo, i % 3 === 0 ? riserMat : concreteMat);
        step.position.set(0, y, z);
        bank.add(step);
      }
      // Subtle architectural fascia band at the front of the tier
      const fasciaGeo = new THREE.BoxGeometry(width, 0.55, 0.24);
      const stripeGeo = new THREE.BoxGeometry(width, 0.08, 0.26);
      this.disposables.push(fasciaGeo, stripeGeo);
      const fascia = new THREE.Mesh(fasciaGeo, fasciaMat);
      fascia.position.set(0, startY - 0.15, startZ + rowRun * 0.45);
      const stripe = new THREE.Mesh(stripeGeo, accentMat);
      stripe.position.set(0, startY + 0.08, startZ + rowRun * 0.46);
      bank.add(fascia, stripe);

      bank.rotation.y = rotY;
      bank.position.set(offsetX, 0, offsetZ);
      this.group.add(bank);
    };

    // Behind-goal lower tier & upper tier
    addStandBank(78, 9, 1.3, -9.5, 0.62, 1.1, 0, 0, 0);
    addStandBank(82, 8, 8.6, -18.0, 0.72, 1.15, 0, 0, 0);

    // Left & right flank stands for true 360° stadium enclosure in chase/side camera angles
    addStandBank(64, 8, 1.3, 0, 0.62, 1.1, Math.PI / 2, -40, 14);
    addStandBank(64, 7, 8.2, -8.5, 0.72, 1.15, Math.PI / 2, -40, 14);

    addStandBank(64, 8, 1.3, 0, 0.62, 1.1, -Math.PI / 2, 40, 14);
    addStandBank(64, 7, 8.2, -8.5, 0.72, 1.15, -Math.PI / 2, 40, 14);

    // Stadium outer dark shell / backdrop behind upper tiers
    const shellGeo = new THREE.CylinderGeometry(58, 56, 26, 64, 1, true);
    const shellMat = new THREE.MeshBasicMaterial({ color: '#050505', side: THREE.BackSide });
    this.disposables.push(shellGeo, shellMat);
    const shell = new THREE.Mesh(shellGeo, shellMat);
    shell.position.set(0, 12, 8);
    this.group.add(shell);

    // Cantilever roof canopy behind the goal and along the flanks
    const backRoofGeo = new THREE.BoxGeometry(86, 0.55, 16);
    const sideRoofGeo = new THREE.BoxGeometry(15, 0.55, 72);
    this.disposables.push(backRoofGeo, sideRoofGeo);

    const backRoof = new THREE.Mesh(backRoofGeo, steelMat);
    backRoof.position.set(0, 16.5, -20.5);
    backRoof.rotation.x = 0.08;
    this.group.add(backRoof);

    [-44, 44].forEach((x) => {
      const sideRoof = new THREE.Mesh(sideRoofGeo, steelMat);
      sideRoof.position.set(x, 16.2, 14);
      sideRoof.rotation.z = x < 0 ? -0.08 : 0.08;
      this.group.add(sideRoof);
    });

    // Architectural roof truss ribs
    const ribGeo = new THREE.BoxGeometry(0.24, 0.75, 16.5);
    this.disposables.push(ribGeo);
    for (let x = -36; x <= 36; x += 9) {
      const rib = new THREE.Mesh(ribGeo, fasciaMat);
      rib.position.set(x, 16.1, -20.2);
      rib.rotation.x = 0.08;
      this.group.add(rib);
    }
  }

  private buildFloodlights() {
    const fixtureMat = new THREE.MeshBasicMaterial({ color: '#fffdf7' });
    const housingMat = new THREE.MeshStandardMaterial({ color: '#1b1b1b', roughness: 0.6, metalness: 0.5 });
    const fixtureGeo = new THREE.BoxGeometry(2.8, 0.45, 0.25);
    const housingGeo = new THREE.BoxGeometry(3.2, 0.75, 0.45);

    // Soft atmospheric volumetric haze cone (subtle nocturnal air scattering, no neon glow)
    const beamMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color('#f2efe8') },
        uOpacity: { value: this.mobile ? 0.032 : 0.048 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float vertical = smoothstep(0.0, 0.85, vUv.y) * (1.0 - smoothstep(0.92, 1.0, vUv.y));
          float alpha = pow(vertical, 1.8) * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
    const beamGeo = new THREE.ConeGeometry(5.5, 22, 24, 1, true);
    this.disposables.push(fixtureMat, housingMat, fixtureGeo, housingGeo, beamMat, beamGeo);

    const banks: [number, number, number, number][] = [
      [-26, 15.8, -13.5, 0.35],
      [-12, 15.9, -13.5, 0.16],
      [0, 15.9, -13.5, 0],
      [12, 15.9, -13.5, -0.16],
      [26, 15.8, -13.5, -0.35],
      [-37, 15.5, 4, 1.2],
      [37, 15.5, 4, -1.2],
    ];

    banks.forEach(([x, y, z, yaw]) => {
      const bank = new THREE.Group();
      bank.position.set(x, y, z);
      bank.rotation.y = yaw;

      const housing = new THREE.Mesh(housingGeo, housingMat);
      const lamp = new THREE.Mesh(fixtureGeo, fixtureMat);
      lamp.position.z = 0.16;
      bank.add(housing, lamp);

      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(0, -10.2, 4.4);
      beam.rotation.x = 0.42;
      bank.add(beam);

      this.group.add(bank);
    });
  }

  private buildCrowd() {
    const count = this.mobile ? 1200 : 3000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#2a2a2a'),
      new THREE.Color('#474747'),
      new THREE.Color('#7c7c7a'),
      new THREE.Color(introConfig.stadium.awayColor),
      new THREE.Color(introConfig.stadium.homeColor),
    ];

    // Seeded pseudo-random for deterministic stadium framing
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const zone = rand();
      let x = 0;
      let y = 0;
      let z = 0;

      if (zone < 0.62) {
        // Behind-goal lower & upper stands
        const upper = rand() > 0.56;
        const row = Math.floor(rand() * (upper ? 8 : 9));
        x = (rand() - 0.5) * 74;
        y = (upper ? 9.1 : 1.8) + row * (upper ? 0.72 : 0.62) + rand() * 0.18;
        z = (upper ? -18.0 : -9.5) - row * (upper ? 1.15 : 1.1) + (rand() - 0.5) * 0.4;
      } else {
        // Left & right flank stands
        const side = rand() > 0.5 ? 1 : -1;
        const upper = rand() > 0.55;
        const row = Math.floor(rand() * (upper ? 7 : 8));
        x = side * ((upper ? 48.5 : 40.2) + row * (upper ? 1.15 : 1.1));
        y = (upper ? 8.7 : 1.8) + row * (upper ? 0.72 : 0.62) + rand() * 0.18;
        z = 14 + (rand() - 0.5) * 60;
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const pick = rand();
      const c = pick < 0.35 ? palette[0] : pick < 0.62 ? palette[1] : pick < 0.8 ? palette[2] : pick < 0.91 ? palette[3] : palette[4];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: this.mobile ? 0.28 : 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      sizeAttenuation: true,
    });
    this.disposables.push(geo, mat);
    this.group.add(new THREE.Points(geo, mat));
  }

  dispose() {
    this.disposables.forEach((d) => d.dispose());
    this.group.removeFromParent();
  }
}

function createPitchTexture(size: number) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Dark nocturnal natural grass (desaturated so it harmonizes with D.OLTRE charcoal/black)
  ctx.fillStyle = '#141e17';
  ctx.fillRect(0, 0, size, size);

  const stripes = 12;
  const stripeH = size / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 152, 122, 0.085)' : 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(0, i * stripeH, size, stripeH);
  }

  // Deterministic grass blade texture
  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const blades = size * 24;
  for (let i = 0; i < blades; i++) {
    const light = rand() > 0.48;
    ctx.fillStyle = light ? 'rgba(165, 178, 150, 0.055)' : 'rgba(0, 0, 0, 0.11)';
    ctx.fillRect(rand() * size, rand() * size, 1, 2 + rand() * 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createBoardTexture(bgColor: string, accentColor: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 1024, 128);

  // Top & bottom subtle editorial hairline
  ctx.fillStyle = 'rgba(217, 217, 217, 0.16)';
  ctx.fillRect(0, 0, 1024, 3);
  ctx.fillRect(0, 125, 1024, 3);

  // Subtle crimson accent markers + D.OLTRE monochrome brand cadence
  const slots = 4;
  const slotW = 1024 / slots;
  ctx.textBaseline = 'middle';
  for (let i = 0; i < slots; i++) {
    const x = i * slotW;
    ctx.fillStyle = accentColor;
    ctx.fillRect(x + 28, 48, 4, 32);

    ctx.fillStyle = 'rgba(245, 245, 242, 0.56)';
    ctx.font = '700 26px sans-serif';
    ctx.fillText('D.OLTRE', x + 46, 65);

    ctx.fillStyle = 'rgba(217, 217, 217, 0.25)';
    ctx.font = '500 13px monospace';
    ctx.fillText('ARCHIVIO PARTITA', x + 168, 66);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  return tex;
}
