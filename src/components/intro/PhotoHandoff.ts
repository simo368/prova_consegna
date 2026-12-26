import * as THREE from 'three';
import { introConfig } from '../../data/intro';
import { match, type MatchPhoto } from '../../data/match';
import {
  PHASE,
  clamp,
  cubicBezier,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  lerp,
  range,
  smootherstep,
  smoothstep,
} from './timeline';

type PhotoSlot = {
  photo: MatchPhoto;
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  texture: THREE.Texture;
  imageAspect: number;
  startOffset: THREE.Vector3;
  midOffset: THREE.Vector3;
  startQuat: THREE.Quaternion;
  midQuat: THREE.Quaternion;
  /** Target rect in normalized viewport space [0..1] when #gallery is aligned at y=0. */
  domRect: { x: number; y: number; w: number; h: number } | null;
};

const vertexShader = /* glsl */ `
  uniform float uCurl;
  varying vec2 vUv;
  varying vec3 vNormalView;
  void main() {
    vUv = uv;
    vec3 p = position;
    // Subtle flexible photographic print bend as it peels out of the elastic net,
    // flattening completely to 0.0 as it straightens toward the DOM gallery.
    float bend = sin(uv.x * 3.14159265) * uCurl * 0.045;
    p.z += bend;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

/**
 * Realistic thin photographic print shader:
 * - Natural photograph colors (zero tint / zero artificial glow).
 * - Exact CSS `object-fit: cover` + `object-position` UV matching for zero-jump DOM handoff.
 * - Subtle edge bevel & directional sheen while flying in 3D space that dissolves to 0 on landing.
 */
const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uImageAspect;
  uniform float uPlaneAspect;
  uniform vec2 uCrop;
  uniform float uPrintFinish;
  varying vec2 vUv;
  varying vec3 vNormalView;

  void main() {
    // Replicate CSS object-fit: cover + object-position accurately
    vec2 uv = vUv;
    float ratio = uImageAspect / max(uPlaneAspect, 0.001);
    if (ratio > 1.0) {
      float scale = 1.0 / ratio;
      uv.x = (uv.x - uCrop.x) * scale + uCrop.x;
    } else {
      float scale = ratio;
      uv.y = (uv.y - (1.0 - uCrop.y)) * scale + (1.0 - uCrop.y);
    }
    vec4 tex = texture2D(uMap, clamp(uv, 0.001, 0.999));

    // Subtle photographic paper sheen from stadium floodlights while angled in 3D
    float grazing = 1.0 - abs(vNormalView.z);
    vec3 color = tex.rgb + vec3(0.06) * grazing * uPrintFinish;

    // Fine archival edge trim while airborne, dissolving completely before DOM handoff
    float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    float border = (1.0 - smoothstep(0.0, 0.011, edge)) * uPrintFinish;
    color = mix(color, vec3(0.92, 0.92, 0.9), border * 0.42);

    // Subtle dark backing if viewed briefly from rear during emergence
    if (!gl_FrontFacing) {
      color = mix(vec3(0.09, 0.09, 0.09), color, 0.25);
    }

    gl_FragColor = vec4(color, uOpacity);
  }
`;

// Pre-allocated scratch math objects (zero GC allocations inside render loop)
const _p0 = new THREE.Vector3();
const _p1 = new THREE.Vector3();
const _p2 = new THREE.Vector3();
const _p3 = new THREE.Vector3();
const _pos = new THREE.Vector3();
const _qTemp = new THREE.Quaternion();
const _endQuat = new THREE.Quaternion();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _forward = new THREE.Vector3();

function parseCrop(crop?: string): THREE.Vector2 {
  if (!crop) return new THREE.Vector2(0.5, 0.5);
  const parts = crop.split(/\s+/).map((v) => parseFloat(v) / 100);
  return new THREE.Vector2(Number.isFinite(parts[0]) ? parts[0] : 0.5, Number.isFinite(parts[1]) ? parts[1] : 0.5);
}

/**
 * 6-Stage Photo Emergence & Seamless WebGL → DOM Gallery Handoff (12–20 distinct photographs):
 *  FASE A — Emersione:   First print peels out at peak net bulge; others follow from surrounding meshes.
 *  FASE B — Distacco:    Progressive detachment with slight paper flex & initial push velocity.
 *  FASE C — Avanzamento: Accelerated flight along staggered, non-intersecting 3D depth lanes.
 *  FASE D — Raddrizzamento: Smooth deceleration while 3D X/Y/Z rotations converge to 0°.
 *  FASE E — Allineamento: Exact projection onto live DOM `.photo-open` rectangles in `#gallery`.
 *  FASE F — Handoff:     Pixel-locked crossfade with zero flash, double-vision, or layout jump.
 */
export class PhotoHandoff {
  readonly group = new THREE.Group();
  private slots: PhotoSlot[] = [];
  // Subdivided along X (10 segments) so the subtle print flex bends cleanly in vertex shader
  private geometry = new THREE.PlaneGeometry(1, 1, 10, 1);
  private loaded = false;
  private disposed = false;

  constructor() {
    this.group.name = 'PhotoHandoff';
  }

  get photoCount() {
    return this.slots.length;
  }

  /** Lazy-load all distinct photo textures asynchronously once the intro is ready. */
  ensureLoaded(onTextureReady?: () => void) {
    if (this.loaded || this.disposed) return;
    this.loaded = true;

    const loader = new THREE.TextureLoader();
    const sortedPhotos = [...match.photos]
      .sort((a, b) => a.choreography.order - b.choreography.order)
      .slice(0, introConfig.photoLimit);

    sortedPhotos.forEach((photo) => {
      const ch = photo.choreography;
      const crop = parseCrop(photo.crop);

      const texture = loader.load(photo.src, (tex) => {
        if (this.disposed) return;
        const img = tex.image as HTMLImageElement | undefined;
        if (img && img.naturalWidth && img.naturalHeight) {
          slot.imageAspect = img.naturalWidth / img.naturalHeight;
          slot.material.uniforms.uImageAspect.value = slot.imageAspect;
        }
        onTextureReady?.();
      });
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = true;

      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: {
          uMap: { value: texture },
          uOpacity: { value: 0 },
          uImageAspect: { value: 1.5 },
          uPlaneAspect: { value: 1.5 },
          uCrop: { value: crop },
          uPrintFinish: { value: 1 },
          uCurl: { value: 1 },
        },
      });

      const mesh = new THREE.Mesh(this.geometry, material);
      mesh.visible = false;
      mesh.frustumCulled = false;
      this.group.add(mesh);

      const slot: PhotoSlot = {
        photo,
        mesh,
        material,
        texture,
        imageAspect: 1.5,
        startOffset: new THREE.Vector3(...ch.initialOffset),
        midOffset: new THREE.Vector3(...ch.midOffset),
        startQuat: new THREE.Quaternion().setFromEuler(new THREE.Euler(...ch.initialRotation)),
        midQuat: new THREE.Quaternion().setFromEuler(new THREE.Euler(...ch.midRotation)),
        domRect: null,
      };
      this.slots.push(slot);
    });

    this.measureDomTargets();
  }

  /**
   * Measures exact pixel rectangles of every `[data-handoff-photo]` element inside `#gallery`
   * relative to `#gallery`'s top edge (which aligns cleanly with viewport y = 0 at p = 1.0).
   */
  measureDomTargets() {
    const gallery = document.getElementById('gallery');
    if (!gallery) return;
    const galleryRect = gallery.getBoundingClientRect();
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;

    this.slots.forEach((slot) => {
      const el = gallery.querySelector<HTMLElement>(`[data-handoff-photo="${slot.photo.choreography.destination}"]`);
      if (!el) {
        slot.domRect = null;
        return;
      }
      const r = el.getBoundingClientRect();
      slot.domRect = {
        x: (r.left + r.width * 0.5) / vw,
        y: (r.top - galleryRect.top + r.height * 0.5) / vh,
        w: r.width / vw,
        h: r.height / vh,
      };
    });
  }

  update(p: number, impactPoint: THREE.Vector3, camera: THREE.PerspectiveCamera) {
    if (!this.slots.length) return;
    if (p < PHASE.photosStart - 0.005) {
      for (let i = 0; i < this.slots.length; i++) this.slots[i].mesh.visible = false;
      return;
    }

    // Camera frustum basis at landing plane distance d = 3.2 m
    camera.updateMatrixWorld();
    const landDist = 3.2;
    const frustumH = 2 * landDist * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    const frustumW = frustumH * camera.aspect;
    _forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    _right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    _up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    _endQuat.copy(camera.quaternion);

    // Synchronized handoff fade-out: WebGL cards stay 100% solid until DOM gallery begins fading in,
    // then crossfade cleanly over [handoffStart..handoffEnd] with zero double-vision or flicker.
    const handoffOut = 1 - smootherstep(PHASE.handoffStart + 0.004, PHASE.handoffEnd, p);
    const total = this.slots.length;

    for (let i = 0; i < total; i++) {
      const slot = this.slots[i];
      const ch = slot.photo.choreography;

      // Normalized local timeline for this print, staggered by `ch.delay`
      const startP = PHASE.photosStart + ch.delay;
      const detachEndP = startP + 0.048;
      const arriveP = Math.min(PHASE.handoffStart + 0.006, PHASE.photosFlightEnd - 0.01 + ch.delay * 0.12);

      if (p <= startP) {
        slot.mesh.visible = false;
        continue;
      }
      slot.mesh.visible = true;

      // FASE A & B: Emergence & detachment from the bulging net pocket
      const emergeT = range(p, startP, detachEndP);
      // FASE C, D & E: Smooth cubic Bézier flight from net → mid-air 3D lane → exact DOM rect
      const flightT = range(p, startP, arriveP);
      const flightEased = easeInOutCubic(flightT);
      const straightenT = smootherstep(0.48, 0.96, flightT);

      // P0: behind / nestled into the deformed net mesh
      _p0.copy(impactPoint).add(slot.startOffset);
      // P1: detachment kick pushing cleanly forward out of the net pocket
      _p1.copy(_p0).addScaledVector(slot.midOffset, 0.42);
      _p1.z += 0.65;
      // P2: mid-air parallax lane approaching the camera
      _p2.copy(impactPoint).add(slot.midOffset);

      // P3: exact live viewport-aligned DOM rectangle in `#gallery`
      const dom = slot.domRect;
      let targetW = frustumW * 0.34;
      let targetH = targetW / slot.imageAspect;
      // Separate z-offset slightly (< 1.5 cm) per slot ONLY during flight to guarantee zero z-fighting,
      // converging to 0.0 at arrival so perspective scale matches DOM pixel dimensions 1:1.
      const laneZ = (1 - straightenT) * (total - i) * 0.015;
      if (dom && dom.w > 0.01 && dom.h > 0.01) {
        const ndcX = dom.x * 2 - 1;
        const ndcY = -(dom.y * 2 - 1);
        _p3
          .copy(camera.position)
          .addScaledVector(_forward, landDist - laneZ)
          .addScaledVector(_right, ndcX * frustumW * 0.5)
          .addScaledVector(_up, ndcY * frustumH * 0.5);
        targetW = dom.w * frustumW;
        targetH = dom.h * frustumH;
      } else {
        const col = i % 2 === 0 ? -0.25 : 0.25;
        const row = -0.15 - Math.floor(i / 2) * 0.55;
        _p3
          .copy(camera.position)
          .addScaledVector(_forward, landDist - laneZ)
          .addScaledVector(_right, col * frustumW)
          .addScaledVector(_up, row * frustumH);
      }

      // Smooth 3D cubic Bézier trajectory: zero sudden direction or velocity kinks!
      cubicBezier(_p0, _p1, _p2, _p3, flightEased, _pos);
      slot.mesh.position.copy(_pos);

      // Dimensions: compact behind net → expressive print scale in flight → exact DOM card size
      const startW = 0.36 * ch.scale;
      const startH = startW / slot.imageAspect;
      const midW = 1.06 * ch.scale;
      const midH = midW / slot.imageAspect;
      const expandT = easeOutCubic(Math.min(1, flightT * 1.45));
      const w = lerp(lerp(startW, midW, expandT), targetW, straightenT);
      const h = lerp(lerp(startH, midH, expandT), targetH, straightenT);
      slot.mesh.scale.set(w, h, 1);

      // Rotation: controlled 3D tilt behind net → softened mid-flight tilt → 100% upright on DOM grid
      _qTemp.copy(slot.startQuat).slerp(slot.midQuat, easeOutQuart(Math.min(1, flightT * 1.6)));
      slot.mesh.quaternion.copy(_qTemp).slerp(_endQuat, straightenT);

      // Depth ordering: behind net (renderOrder 1) during initial emergence, cleanly in front once detached
      const detached = emergeT > 0.42 || flightT > 0.24;
      slot.mesh.renderOrder = detached ? 10 + (total - i) : 1;
      slot.material.depthTest = flightT < 0.42;

      // Smooth fade-in as the print emerges from the net shadow + clean handoff fade-out
      const fadeIn = smoothstep(0.0, 0.45, emergeT);
      // Cards whose DOM destination is far below the fold fade gracefully once they glide below viewport
      const belowFoldFade = dom && dom.y > 1.35 ? 1 - smoothstep(0.76, 0.96, flightT) : 1;
      const opacity = clamp(fadeIn * handoffOut * belowFoldFade);

      const u = slot.material.uniforms;
      u.uOpacity.value = opacity;
      u.uPlaneAspect.value = w / Math.max(h, 0.001);
      u.uPrintFinish.value = 1 - smoothstep(0.55, 0.95, flightT);
      u.uCurl.value = (1 - smoothstep(0.35, 0.88, flightT)) * smoothstep(0.0, 0.3, emergeT);
    }
  }

  dispose() {
    this.disposed = true;
    this.geometry.dispose();
    this.slots.forEach((slot) => {
      slot.texture.dispose();
      slot.material.dispose();
    });
    this.slots = [];
    this.group.removeFromParent();
  }
}
