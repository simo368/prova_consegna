import * as THREE from 'three';

/**
 * Single deterministic source of truth for the entire scroll-driven penalty kick (p ∈ [0, 1]).
 * Every subsystem (player rig, ball flight, camera spline, elastic net, 12-photo emergence,
 * and DOM gallery handoff) is a pure function of p.
 */
export const PHASE = {
  // 0.00 – 0.12: Completely still, focused preparation at the run-up mark
  prepEnd: 0.12,
  // 0.12 – 0.36: Progressive 3-stride accelerating run-up (Walk → Run, zero foot sliding)
  runEnd: 0.36,
  // 0.36 – 0.44: Plant-foot lock, backswing, explosive strike, follow-through
  kickStart: 0.36,
  contact: 0.415, // Exact foot-to-ball contact frame
  kickEnd: 0.44,
  recoverEnd: 0.56,
  // 0.415 – 0.63: Ball ballistic curled flight & chase camera
  impact: 0.63, // Exact moment the ball strikes the back net
  // 0.63 – 0.72: Initial net recoil & wave launch
  impactPeak: 0.72,
  // 0.72 – 0.84: Deep elastic pocket deformation, radial wave & damped inertial return
  netEnd: 0.84,
  // 0.76 – 0.97: Staggered 12-photo emergence from the bulging net → 3D flight → upright alignment
  photosStart: 0.76,
  photosFlightEnd: 0.97,
  // 0.97 – 1.00: Pixel-locked DOM gallery handoff & WebGL suspend
  handoffStart: 0.968,
  handoffEnd: 0.996,
} as const;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smoothstep = (a: number, b: number, v: number) => {
  const t = range(v, a, b);
  return t * t * (3 - 2 * t);
};
export const smootherstep = (a: number, b: number, v: number) => {
  const t = range(v, a, b);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const easeInCubic = (t: number) => {
  const x = clamp(t);
  return x * x * x;
};
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOutCubic = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutQuart = (t: number) => 1 - Math.pow(1 - clamp(t), 4);
export const easeInOutQuint = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
};
export const yawFor = (dx: number, dz: number) => Math.atan2(-dx, -dz);

/**
 * Monotone cubic Hermite / Fritsch-Carlson spline over non-uniform keys.
 * Guarantees C¹ continuous velocity with ZERO overshoot or micro-oscillation between keys,
 * even when keys are unevenly spaced or the user scrubs slowly.
 */
export class Track {
  private tangents: number[][];

  constructor(private keys: { t: number; v: number[] }[]) {
    const n = keys.length;
    const dims = keys[0]?.v.length ?? 0;
    this.tangents = Array.from({ length: n }, () => new Array<number>(dims).fill(0));

    for (let d = 0; d < dims; d++) {
      const slopes: number[] = [];
      for (let i = 0; i < n - 1; i++) {
        const dt = Math.max(1e-5, keys[i + 1].t - keys[i].t);
        slopes.push((keys[i + 1].v[d] - keys[i].v[d]) / dt);
      }
      this.tangents[0][d] = slopes[0] ?? 0;
      this.tangents[n - 1][d] = slopes[n - 2] ?? 0;
      for (let i = 1; i < n - 1; i++) {
        const m0 = slopes[i - 1];
        const m1 = slopes[i];
        if (m0 * m1 <= 0) {
          this.tangents[i][d] = 0;
        } else {
          // Weighted harmonic mean (Fritsch-Carlson) for smooth non-overshooting curves
          const dt0 = keys[i].t - keys[i - 1].t;
          const dt1 = keys[i + 1].t - keys[i].t;
          const w1 = 2 * dt1 + dt0;
          const w2 = dt1 + 2 * dt0;
          this.tangents[i][d] = (w1 + w2) / (w1 / m0 + w2 / m1);
        }
      }
    }
  }

  sample(t: number, out: number[] = []) {
    const k = this.keys;
    if (t <= k[0].t) return copy(k[0].v, out);
    if (t >= k[k.length - 1].t) return copy(k[k.length - 1].v, out);
    let i = 0;
    while (i < k.length - 2 && t > k[i + 1].t) i++;
    const dt = Math.max(1e-5, k[i + 1].t - k[i].t);
    const u = (t - k[i].t) / dt;
    const u2 = u * u;
    const u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1;
    const h10 = u3 - 2 * u2 + u;
    const h01 = -2 * u3 + 3 * u2;
    const h11 = u3 - u2;

    const a = k[i].v;
    const b = k[i + 1].v;
    const ma = this.tangents[i];
    const mb = this.tangents[i + 1];
    for (let d = 0; d < a.length; d++) {
      out[d] = h00 * a[d] + h10 * dt * ma[d] + h01 * b[d] + h11 * dt * mb[d];
    }
    return out;
  }

  sampleVec3(t: number, target: THREE.Vector3) {
    const v = this.sample(t, scratch);
    return target.set(v[0], v[1], v[2]);
  }
}

const scratch: number[] = [];
const copy = (v: number[], out: number[]) => {
  for (let j = 0; j < v.length; j++) out[j] = v[j];
  return out;
};

/** Cubic Bézier evaluation for smooth ballistic curled trajectories with explicit launch/impact tangents. */
export const cubicBezier = (
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  p3: THREE.Vector3,
  t: number,
  out: THREE.Vector3,
) => {
  const u = 1 - t;
  const u2 = u * u;
  const u3 = u2 * u;
  const t2 = t * t;
  const t3 = t2 * t;
  return out.set(
    u3 * p0.x + 3 * u2 * t * p1.x + 3 * u * t2 * p2.x + t3 * p3.x,
    u3 * p0.y + 3 * u2 * t * p1.y + 3 * u * t2 * p2.y + t3 * p3.y,
    u3 * p0.z + 3 * u2 * t * p1.z + 3 * u * t2 * p2.z + t3 * p3.z,
  );
};

/** Exact analytical derivative (velocity tangent) of the cubic Bézier curve. */
export const cubicBezierTangent = (
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  p3: THREE.Vector3,
  t: number,
  out: THREE.Vector3,
) => {
  const u = 1 - t;
  return out.set(
    3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x),
    3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y),
    3 * u * u * (p1.z - p0.z) + 6 * u * t * (p2.z - p1.z) + 3 * t * t * (p3.z - p2.z),
  );
};
