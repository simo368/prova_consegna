import * as THREE from 'three';

export const GOAL = {
  halfWidth: 3.66,
  height: 2.44,
  post: 0.06,
  /** Net profile (y, z) from the crossbar back to the ground. */
  roofBack: { y: 2.36, z: -1.0 },
  groundBack: { y: 0, z: -2.0 },
  mesh: 0.115,
};

/**
 * Physically-motivated radial-propagation elastic net deformation shader:
 * 1. Causal wave arrival delay: vertices at distance d from uImpact only deform once
 *    the elastic wavefront reaches them (localT = max(0, uTime - d / waveSpeed)).
 * 2. Deep localized pocket where the ball drives the net backwards along aOut,
 *    plus inward radial tension pulling neighboring diamonds toward the ball.
 * 3. Traveling elastic ring + multi-harmonic damped inertial oscillation returning
 *    gradually to rest, anchored rigidly at posts, crossbar, and ground frame (aEdge).
 */
const vertexShader = /* glsl */ `
  uniform vec3 uImpact;
  uniform float uTime;
  uniform float uStrength;
  uniform float uDepth;
  uniform float uRadius;
  attribute vec3 aOut;
  attribute vec2 aMesh;
  attribute float aEdge;
  varying vec2 vMesh;
  varying float vStretch;
  varying float vDepth;
  varying float vWaveHighlight;

  void main() {
    vec3 p = position;
    float d = distance(p, uImpact);

    // Subtle natural gravity catenary sag on the back/roof netting at rest
    float sag = -0.045 * aEdge * smoothstep(0.15, 2.2, p.y);
    p.y += sag;

    // Causal propagation: wave radiates outward from the exact ball contact point
    float waveSpeed = 6.2;
    float arrival = d / waveSpeed;
    float localT = max(0.0, uTime - arrival);
    float arrived = smoothstep(0.0, 0.08, localT);

    // 1. Primary deep pocket bulge centered on the impact point (fast push, inertial recoil)
    float spatialPocket = pow(1.0 / (1.0 + (d * d) / (uRadius * uRadius)), 1.35);
    float pocketIn = 1.0 - exp(-localT * 11.0);
    float pocketDecay = exp(-max(0.0, localT - 0.18) * 3.1);
    float pocketOsc = 0.78 + 0.22 * cos(max(0.0, localT - 0.18) * 14.5);
    float pocket = uDepth * spatialPocket * pocketIn * pocketDecay * pocketOsc * arrived;

    // 2. Traveling elastic wavefront + secondary harmonic inertial vibration across surrounding meshes
    float frontDist = d - uTime * waveSpeed;
    float primaryWave = sin(localT * 19.0) * exp(-localT * 3.6) * exp(-d * 0.38) * arrived;
    float crest = exp(-frontDist * frontDist * 2.8) * sin(frontDist * 6.5) * exp(-d * 0.28) * smoothstep(0.0, 0.06, uTime);
    float secondaryRipple = 0.38 * sin(localT * 31.0 - d * 2.4) * exp(-localT * 4.8) * exp(-d * 0.52) * arrived;

    float wave = (primaryWave * 0.28 + crest * 0.22 + secondaryRipple * 0.16) * uStrength;

    // Smooth global settle back to original rest position at end of phase D
    float settle = 1.0 - smoothstep(0.86, 1.0, uTime);
    float outDisp = (pocket + wave) * aEdge * settle;

    // Inward radial mesh tension: surrounding cords visibly pull tight toward the impact pocket
    vec3 toImpact = uImpact - p;
    float pullAmt = clamp(pocket, 0.0, 1.2) * 0.14 * smoothstep(0.05, 0.65, d) * exp(-d * 0.55) * aEdge * settle;

    p += aOut * outDisp + normalize(toImpact + vec3(0.0001)) * pullAmt;

    vStretch = clamp(abs(outDisp) * 1.15, 0.0, 1.0);
    vWaveHighlight = clamp(abs(wave) * 3.8 + max(0.0, pocket) * 0.65, 0.0, 1.0);
    vMesh = aMesh;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vMesh;
  varying float vStretch;
  varying float vDepth;
  varying float vWaveHighlight;

  void main() {
    // Knotted diamond football mesh (rotated 45°) with distinct cord thickness & knot nodes
    vec2 m = vec2(vMesh.x + vMesh.y, vMesh.x - vMesh.y) * 0.70710678;
    vec2 g = 0.5 - abs(fract(m) - 0.5);
    vec2 w = fwidth(m);
    float cordW = 0.064;
    vec2 a = 1.0 - smoothstep(vec2(cordW) - w, vec2(cordW) + w, g);
    float line = max(a.x, a.y);

    // Subtle knot thickening at cord intersections for authentic close-up texture
    float knot = 1.0 - smoothstep(0.09, 0.16, length(g));
    line = max(line, knot * 0.9);

    // Anti-moiré fade to average coverage at distance
    float coverage = 0.24;
    line = mix(line, coverage, smoothstep(0.18, 0.52, max(w.x, w.y)));

    // Floodlight specular sheen catching stretched/vibrating cords during impact
    float lit = mix(0.84, 1.16, vWaveHighlight) * mix(1.0, 0.92, vStretch * 0.35);
    float fog = 1.0 - smoothstep(18.0, 42.0, vDepth) * 0.55;
    float alpha = line * uOpacity * fog;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor * lit, alpha);
  }
`;

type Profile = { y: number[]; z: number[]; s: number[]; ny: number[]; nz: number[]; length: number };

export class GoalNet {
  readonly group = new THREE.Group();
  readonly material: THREE.ShaderMaterial;
  private profile: Profile;
  private disposables: { dispose: () => void }[] = [];

  constructor(mobile: boolean) {
    this.profile = buildProfile(mobile ? 42 : 68);
    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uImpact: { value: new THREE.Vector3(0, 1.2, -1.5) },
        uTime: { value: 0 },
        uStrength: { value: 0 },
        uDepth: { value: 0 },
        uRadius: { value: 0.72 },
        uColor: { value: new THREE.Color('#eeeeea') },
        uOpacity: { value: 0.94 },
      },
    });
    this.disposables.push(this.material);

    // High-density 3D back/roof bag + side panels so radial waves stay silky smooth
    const bag = new THREE.Mesh(this.buildBag(mobile ? 72 : 120), this.material);
    bag.renderOrder = 2;
    this.group.add(bag);

    [-1, 1].forEach((side) => {
      const mesh = new THREE.Mesh(this.buildSide(side, mobile ? 32 : 48, mobile ? 16 : 24), this.material);
      mesh.renderOrder = 2;
      this.group.add(mesh);
    });
    this.buildFrame();
  }

  /** Point and outward normal on the back net at a given (x, y). */
  surfaceAt(x: number, y: number, outPoint: THREE.Vector3, outNormal: THREE.Vector3) {
    const { roofBack, groundBack } = GOAL;
    const t = THREE.MathUtils.clamp(y / roofBack.y, 0, 1);
    const z = groundBack.z + (roofBack.z - groundBack.z) * t;
    outPoint.set(x, y, z);
    const dy = roofBack.y - groundBack.y;
    const dz = roofBack.z - groundBack.z;
    outNormal.set(0, dz, -dy).normalize();
    if (outNormal.z > 0) outNormal.negate();
  }

  setState(impact: THREE.Vector3, time: number, depth: number, strength: number) {
    const u = this.material.uniforms;
    (u.uImpact.value as THREE.Vector3).copy(impact);
    u.uTime.value = time;
    u.uDepth.value = depth;
    u.uStrength.value = strength;
  }

  private buildBag(widthSegments: number) {
    const prof = this.profile;
    const rows = prof.y.length;
    const cols = widthSegments + 1;
    const positions = new Float32Array(rows * cols * 3);
    const outs = new Float32Array(rows * cols * 3);
    const meshes = new Float32Array(rows * cols * 2);
    const edges = new Float32Array(rows * cols);
    const width = GOAL.halfWidth * 2;
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u = c / widthSegments;
        const x = -GOAL.halfWidth + width * u;
        positions.set([x, prof.y[r], prof.z[r]], i * 3);
        outs.set([0, prof.ny[r], prof.nz[r]], i * 3);
        meshes.set([x / GOAL.mesh, prof.s[r] / GOAL.mesh], i * 2);
        // Tight anchor at posts, crossbar, and ground bar, generous freedom in the net body
        const edgeDistance = Math.min(x + GOAL.halfWidth, GOAL.halfWidth - x, prof.s[r], prof.length - prof.s[r]);
        edges[i] = THREE.MathUtils.smoothstep(edgeDistance, 0, 0.34);
        i++;
      }
    }
    return gridGeometry(positions, outs, meshes, edges, rows, cols);
  }

  private buildSide(side: number, alongSegments: number, upSegments: number) {
    const prof = this.profile;
    const rows = upSegments + 1;
    const cols = alongSegments + 1;
    const positions = new Float32Array(rows * cols * 3);
    const outs = new Float32Array(rows * cols * 3);
    const meshes = new Float32Array(rows * cols * 2);
    const edges = new Float32Array(rows * cols);
    const x = side * (GOAL.halfWidth + 0.01);
    let i = 0;
    for (let r = 0; r < rows; r++) {
      const b = r / upSegments;
      for (let c = 0; c < cols; c++) {
        const a = c / alongSegments;
        const sample = sampleProfile(prof, a * prof.length);
        const groundZ = GOAL.groundBack.z * a;
        const y = sample.y * b;
        const z = groundZ + (sample.z - groundZ) * b;
        positions.set([x, y, z], i * 3);
        outs.set([side, 0, 0], i * 3);
        meshes.set([z / GOAL.mesh, y / GOAL.mesh], i * 2);
        const edge = Math.min(b, 1 - b) * sample.y + 0.0001;
        edges[i] = THREE.MathUtils.smoothstep(Math.min(edge, -z), 0, 0.32) * 0.65;
        i++;
      }
    }
    return gridGeometry(positions, outs, meshes, edges, rows, cols);
  }

  private buildFrame() {
    const { halfWidth, height, post } = GOAL;
    const white = new THREE.MeshStandardMaterial({ color: '#f3f3f0', roughness: 0.3, metalness: 0.06 });
    const dark = new THREE.MeshStandardMaterial({ color: '#262626', roughness: 0.58, metalness: 0.42 });
    this.disposables.push(white, dark);

    const postGeometry = new THREE.CylinderGeometry(post, post, height + post, 20);
    const barGeometry = new THREE.CylinderGeometry(post, post, halfWidth * 2 + post * 2, 20);
    this.disposables.push(postGeometry, barGeometry);

    [-1, 1].forEach((side) => {
      const mesh = new THREE.Mesh(postGeometry, white);
      mesh.position.set(side * (halfWidth + post), (height + post) / 2, 0);
      mesh.castShadow = true;
      this.group.add(mesh);
    });
    const bar = new THREE.Mesh(barGeometry, white);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, height + post, 0);
    bar.castShadow = true;
    this.group.add(bar);

    const support = (from: THREE.Vector3, to: THREE.Vector3, radius: number) => {
      const length = from.distanceTo(to);
      const geometry = new THREE.CylinderGeometry(radius, radius, length, 10);
      this.disposables.push(geometry);
      const mesh = new THREE.Mesh(geometry, dark);
      mesh.position.copy(from).add(to).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
      this.group.add(mesh);
    };
    const { roofBack, groundBack } = GOAL;
    [-1, 1].forEach((side) => {
      const x = side * (halfWidth + 0.03);
      support(new THREE.Vector3(x, height, 0), new THREE.Vector3(x, roofBack.y, roofBack.z), 0.022);
      support(new THREE.Vector3(x, roofBack.y, roofBack.z), new THREE.Vector3(x, 0.02, groundBack.z), 0.022);
      support(new THREE.Vector3(x, 0.02, 0), new THREE.Vector3(x, 0.02, groundBack.z), 0.018);
    });
    support(new THREE.Vector3(-halfWidth, 0.02, groundBack.z), new THREE.Vector3(halfWidth, 0.02, groundBack.z), 0.018);
  }

  dispose() {
    this.group.traverse((object) => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    this.disposables.forEach((item) => item.dispose());
    this.group.removeFromParent();
  }
}

function buildProfile(segments: number): Profile {
  const { height, roofBack, groundBack } = GOAL;
  const points = [
    new THREE.Vector2(height, 0),
    new THREE.Vector2(roofBack.y, roofBack.z),
    new THREE.Vector2(groundBack.y, groundBack.z),
  ];
  const seg1 = points[0].distanceTo(points[1]);
  const seg2 = points[1].distanceTo(points[2]);
  const length = seg1 + seg2;
  const profile: Profile = { y: [], z: [], s: [], ny: [], nz: [], length };
  for (let i = 0; i <= segments; i++) {
    const s = (i / segments) * length;
    const [a, b, t] = s <= seg1 ? [points[0], points[1], s / seg1] : [points[1], points[2], (s - seg1) / seg2];
    const y = a.x + (b.x - a.x) * t;
    const z = a.y + (b.y - a.y) * t;
    const blend = THREE.MathUtils.smoothstep(s, seg1 - 0.25, seg1 + 0.25);
    const ty = THREE.MathUtils.lerp(points[1].x - points[0].x, points[2].x - points[1].x, blend);
    const tz = THREE.MathUtils.lerp(points[1].y - points[0].y, points[2].y - points[1].y, blend);
    let ny = -tz;
    let nz = ty;
    const len = Math.hypot(ny, nz) || 1;
    ny /= len;
    nz /= len;
    if (nz > 0 || (Math.abs(nz) < 1e-3 && ny < 0)) {
      ny = -ny;
      nz = -nz;
    }
    profile.y.push(y);
    profile.z.push(z);
    profile.s.push(s);
    profile.ny.push(ny);
    profile.nz.push(nz);
  }
  return profile;
}

function sampleProfile(prof: Profile, s: number) {
  const n = prof.s.length - 1;
  const f = THREE.MathUtils.clamp((s / prof.length) * n, 0, n);
  const i = Math.min(n - 1, Math.floor(f));
  const t = f - i;
  return { y: prof.y[i] + (prof.y[i + 1] - prof.y[i]) * t, z: prof.z[i] + (prof.z[i + 1] - prof.z[i]) * t };
}

function gridGeometry(
  positions: Float32Array,
  outs: Float32Array,
  meshes: Float32Array,
  edges: Float32Array,
  rows: number,
  cols: number,
) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aOut', new THREE.BufferAttribute(outs, 3));
  geometry.setAttribute('aMesh', new THREE.BufferAttribute(meshes, 2));
  geometry.setAttribute('aEdge', new THREE.BufferAttribute(edges, 1));
  const index: number[] = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = a + cols;
      const e = d + 1;
      index.push(a, d, b, b, d, e);
    }
  }
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  if (geometry.boundingSphere) geometry.boundingSphere.radius += 1.6;
  return geometry;
}
