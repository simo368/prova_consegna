import * as THREE from 'three';
import { introConfig } from '../../data/intro';
import { Ball } from './Ball';
import { GoalNet } from './GoalNet';
import { PhotoHandoff } from './PhotoHandoff';
import { PlayerRig } from './PlayerRig';
import { PENALTY_SPOT_Z, Stadium } from './Stadium';
import {
  PHASE,
  Track,
  clamp,
  cubicBezier,
  cubicBezierTangent,
  easeOutCubic,
  lerp,
  range,
  smootherstep,
  smoothstep,
} from './timeline';

export type SceneCallbacks = {
  onLoadProgress?: (ratio: number) => void;
  onReady?: () => void;
  onError?: (message: string) => void;
};

// Pre-allocated scratch math objects (zero allocations inside render loop)
const _camPos = new THREE.Vector3();
const _camLookBase = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _ballPos = new THREE.Vector3();
const _ballTangent = new THREE.Vector3();
const _spinAxis = new THREE.Vector3();
const _spinQuat = new THREE.Quaternion();
const _clearColor = new THREE.Color();
const _fovOut: number[] = [40];
const _up = new THREE.Vector3(0, 1, 0);

/**
 * Orchestrates the entire deterministic 3D penalty kick sequence from a single progress p ∈ [0, 1].
 * - Zero per-frame heap allocations.
 * - Dirty-flag rendering driven by GSAP's single unified ticker.
 * - Automatically suspends WebGL once the gallery handoff finishes (p >= 0.996).
 */
export class MatchScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 0.1, 180);
  private mobile = window.matchMedia('(max-width: 720px)').matches;

  private stadium: Stadium;
  private goalNet: GoalNet;
  private ball: Ball;
  private player: PlayerRig;
  private photos: PhotoHandoff;

  private ballStart = new THREE.Vector3(0, introConfig.ball.radius, PENALTY_SPOT_Z);
  private impactPoint = new THREE.Vector3();
  private impactNormal = new THREE.Vector3();
  private flightCtrl1 = new THREE.Vector3();
  private flightCtrl2 = new THREE.Vector3();

  private camPosTrack: Track;
  private camLookTrack: Track;
  private camFovTrack: Track;

  private progress = 0;
  private active = true;
  private suspendedByHandoff = false;
  private dirty = true;
  private disposed = false;
  private resizeObserver: ResizeObserver;

  constructor(private canvas: HTMLCanvasElement, private callbacks: SceneCallbacks = {}) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !this.mobile,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x050505, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = this.mobile ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;

    // Deep charcoal nocturnal fog — strictly neutral, zero blue tint.
    this.scene.fog = new THREE.FogExp2(0x060606, 0.0132);
    this.scene.add(this.camera);

    this.stadium = new Stadium(this.mobile);
    this.goalNet = new GoalNet(this.mobile);
    this.ball = new Ball(this.mobile);
    this.player = new PlayerRig(this.mobile);
    this.photos = new PhotoHandoff();

    this.scene.add(this.stadium.group, this.goalNet.group, this.ball.group, this.player.root, this.photos.group);

    // Exact impact point on the procedural back net (top-right corner)
    const { x: tx, y: ty } = introConfig.shot.target;
    this.goalNet.surfaceAt(tx, ty, this.impactPoint, this.impactNormal);

    // Cubic Bézier ballistic control points:
    // Driven low-rising launch off the instep, curling outward then whipping into the top-right corner
    this.flightCtrl1.set(
      tx * 0.22 - introConfig.shot.curl * 0.72,
      1.12,
      PENALTY_SPOT_Z * 0.66,
    );
    this.flightCtrl2.set(
      tx * 0.76 - introConfig.shot.curl * 0.22,
      introConfig.shot.apex,
      PENALTY_SPOT_Z * 0.24,
    );

    // Monotone cubic Hermite camera spline (zero overshoot, zero micro-jerks):
    // 0.00–0.12: Low behind the taker at the run-up mark looking past ball to goal & stands
    // 0.12–0.36: Smooth forward-right tracking alongside the progressive 3-stride run-up
    // 0.36–0.44: Glides smoothly down & right toward the ball for the strike moment
    // 0.44–0.63: Dynamic chase camera riding the flight as the goal grows large in frame
    // 0.63–0.72: Closes smoothly on the upper-right net impact pocket
    // 0.72–0.84: Gentle cinematic breathing backward as the elastic net bulges & vibrates
    // 0.84–1.00: Opens serenely square to the goal to receive all 12 emerging photographs
    this.camPosTrack = new Track([
      { t: 0.0, v: [-0.92, 1.18, 17.55] },
      { t: 0.12, v: [-0.88, 1.18, 17.45] },
      { t: 0.24, v: [0.35, 1.22, 15.8] },
      { t: 0.36, v: [1.55, 1.16, 13.45] },
      { t: 0.415, v: [1.95, 1.04, 12.15] },
      { t: 0.48, v: [2.05, 1.32, 9.85] },
      { t: 0.56, v: [1.85, 1.58, 6.85] },
      { t: 0.63, v: [1.62, 1.72, 4.45] },
      { t: 0.72, v: [1.38, 1.72, 3.85] },
      { t: 0.84, v: [0.92, 1.64, 3.72] },
      { t: 0.94, v: [0.58, 1.56, 3.92] },
      { t: 1.0, v: [0.55, 1.55, 3.95] },
    ]);

    this.camLookTrack = new Track([
      { t: 0.0, v: [-0.28, 0.96, 8.2] },
      { t: 0.12, v: [-0.26, 0.96, 8.4] },
      { t: 0.24, v: [-0.15, 0.92, 9.8] },
      { t: 0.36, v: [-0.02, 0.82, 10.65] },
      { t: 0.415, v: [0.06, 0.58, 10.75] },
      { t: 0.52, v: [tx * 0.42, 1.48, 5.4] },
      { t: 0.63, v: [tx * 0.86, ty * 0.96, -1.1] },
      { t: 0.72, v: [tx * 0.82, ty * 0.92, -1.15] },
      { t: 0.84, v: [tx * 0.45, 1.62, -1.05] },
      { t: 0.94, v: [tx * 0.24, 1.55, -1.0] },
      { t: 1.0, v: [tx * 0.22, 1.55, -1.0] },
    ]);

    // Restrained, cinema-lens FOV curve (no abrupt zoom warps)
    this.camFovTrack = new Track([
      { t: 0.0, v: [40.0] },
      { t: 0.36, v: [40.5] },
      { t: 0.52, v: [42.5] },
      { t: 0.68, v: [41.0] },
      { t: 0.86, v: [40.0] },
      { t: 1.0, v: [40.0] },
    ]);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    this.resize();
    this.loadAssets();
  }

  private async loadAssets() {
    try {
      await Promise.all([
        this.player.load(this.ballStart, this.impactPoint, (ratio) => this.callbacks.onLoadProgress?.(ratio)),
        this.ball.loadOptionalModel(),
      ]);
      if (this.disposed) return;
      this.dirty = true;
      this.callbacks.onReady?.();
      this.render(true);
      // Defer 12-photo texture upload slightly so initial 3D first-frame renders instantaneously
      window.setTimeout(() => {
        if (!this.disposed) this.photos.ensureLoaded(() => { this.dirty = true; });
      }, 450);
    } catch (error) {
      if (this.disposed) return;
      const message = error instanceof Error ? error.message : 'Impossibile caricare il modello 3D del giocatore.';
      console.error('Errore caricamento scena 3D:', error);
      this.callbacks.onError?.(message);
    }
  }

  setProgress(value: number) {
    const next = clamp(value);
    const shouldSuspend = next >= PHASE.handoffEnd;
    if (shouldSuspend !== this.suspendedByHandoff) {
      this.suspendedByHandoff = shouldSuspend;
      if (!shouldSuspend) this.dirty = true;
    }
    if (Math.abs(next - this.progress) > 1e-6) {
      this.progress = next;
      this.dirty = true;
    }
  }

  setActive(value: boolean) {
    this.active = value;
    if (value && !this.suspendedByHandoff) this.dirty = true;
  }

  measureDomTargets() {
    this.photos.measureDomTargets();
    this.dirty = true;
  }

  private resize() {
    if (this.disposed) return;
    const host = this.canvas.parentElement ?? this.canvas;
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    this.mobile = window.matchMedia('(max-width: 720px)').matches;
    const ratio = Math.min(window.devicePixelRatio || 1, this.mobile ? 1.5 : 2);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.photos.measureDomTargets();
    this.dirty = true;
  }

  render(force = false) {
    if (this.disposed) return;
    // Automatically suspend GPU rendering while browsing the HTML gallery or when offscreen/hidden
    if (!force && (!this.active || this.suspendedByHandoff || !this.dirty || document.visibilityState === 'hidden')) {
      return;
    }
    this.dirty = false;

    const p = this.progress;

    // 1. Deterministic rigged 3D player
    this.player.pose(p);

    // 2. Ball ballistic flight, coherent angular spin & causal radial net deformation
    this.updateBallAndNet(p);

    // 3. Monotone cinematic camera spline + smooth ball-coupled look target during flight
    this.camPosTrack.sampleVec3(p, _camPos);
    this.camLookTrack.sampleVec3(p, _camLookBase);

    // Blend look target directly toward the live 3D ball during flight so it is never lost
    const ballTrackWeight = smootherstep(PHASE.contact, PHASE.contact + 0.06, p)
      * (1 - smootherstep(PHASE.impact + 0.02, PHASE.impactPeak + 0.04, p));
    _camTarget.lerpVectors(_camLookBase, _ballPos, ballTrackWeight * 0.72);

    this.camFovTrack.sample(p, _fovOut);
    const fov = _fovOut[0] + (this.mobile ? 7 : 0);
    if (Math.abs(this.camera.fov - fov) > 0.01) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.camera.position.copy(_camPos);
    this.camera.lookAt(_camTarget);

    // 4. Phase D: 12 distinct photos emerging from the bulging net → DOM grid handoff
    if (p >= PHASE.photosStart - 0.1) this.photos.ensureLoaded(() => { this.dirty = true; });
    this.photos.update(p, this.impactPoint, this.camera);

    // 5. Smoothly darken stadium clear color into gallery surface (#090a0b) at handoff
    const bgFade = smoothstep(PHASE.netEnd, PHASE.handoffEnd, p);
    _clearColor.setRGB(
      lerp(0x05 / 255, 0x09 / 255, bgFade),
      lerp(0x05 / 255, 0x0a / 255, bgFade),
      lerp(0x05 / 255, 0x0b / 255, bgFade),
    );
    const clearAlpha = 1 - smootherstep(PHASE.handoffStart + 0.005, PHASE.handoffEnd, p);
    this.renderer.setClearColor(_clearColor, clearAlpha);

    this.renderer.render(this.scene, this.camera);
  }

  private updateBallAndNet(p: number) {
    const r = this.ball.radius;
    const netDepthMax = 1.08;

    if (p < PHASE.contact) {
      _ballPos.copy(this.ballStart);
      this.ball.group.position.copy(_ballPos);
      this.ball.group.quaternion.identity();
      this.goalNet.setState(this.impactPoint, 0, 0, 0);
      return;
    }

    if (p <= PHASE.impact) {
      // Phase C: Ballistic curled flight from exact foot-ball contact to back net
      const t = range(p, PHASE.contact, PHASE.impact);
      // Physically-motivated aerodynamic deceleration (fast exit velocity, gentle drag)
      const s = 1 - Math.pow(1 - t, 1.24);
      cubicBezier(this.ballStart, this.flightCtrl1, this.flightCtrl2, this.impactPoint, s, _ballPos);
      cubicBezierTangent(this.ballStart, this.flightCtrl1, this.flightCtrl2, this.impactPoint, s, _ballTangent);
      this.ball.group.position.copy(_ballPos);

      // Coherent angular velocity: rolling axis perpendicular to linear velocity + inside-foot curl sidespin
      _ballTangent.normalize();
      _spinAxis.crossVectors(_up, _ballTangent);
      _spinAxis.y += 0.62; // realistic right-footed curl spin
      _spinAxis.normalize();
      const spinAngle = s * 29.5;
      _spinQuat.setFromAxisAngle(_spinAxis, spinAngle);
      this.ball.group.quaternion.copy(_spinQuat);

      this.goalNet.setState(this.impactPoint, 0, 0, 0);
      return;
    }

    // Phase D: Causal radial-propagation elastic net response (0.63 → 0.84)
    const netT = range(p, PHASE.impact, PHASE.netEnd);
    const postNetT = range(p, PHASE.netEnd, 1.0);
    const strength = 1 - smoothstep(0.84, 1.0, netT);
    this.goalNet.setState(this.impactPoint, netT, netDepthMax, strength);

    // Ball physically drives the pocket backwards along impactNormal, recoils elastically, then drops to turf
    const pushIn = easeOutCubic(range(netT, 0.0, 0.22));
    const pocketDecay = Math.exp(-Math.max(0, netT - 0.22) * 3.4);
    const pocketBounce = 0.78 + 0.22 * Math.cos(Math.max(0, netT - 0.22) * 14.5);
    const pocketDist = (netT < 0.22 ? pushIn : pocketDecay * pocketBounce) * (netDepthMax * 0.72) * (1 - smoothstep(0.55, 0.9, netT));

    const dropT = range(netT, 0.34, 1.0);
    const gravityDrop = Math.min(1, dropT * dropT * 1.25 + postNetT * 0.35);
    const dropY = lerp(this.impactPoint.y, r, gravityDrop);
    const turfBounce = dropT > 0.84 ? Math.abs(Math.sin((dropT - 0.84) * Math.PI * 6.5)) * 0.13 * (1 - postNetT) : 0;

    const ballZ = lerp(
      this.impactPoint.z + this.impactNormal.z * Math.max(0, pocketDist - r * 0.4),
      this.impactPoint.z + 0.45,
      smoothstep(0.32, 1.0, netT),
    );
    _ballPos.set(
      this.impactPoint.x - dropT * 0.22,
      Math.max(r, dropY + turfBounce),
      ballZ,
    );
    this.ball.group.position.copy(_ballPos);

    // Spin decelerates smoothly as net friction absorbs kinetic energy
    _spinAxis.set(0.62, 0.68, 0.24).normalize();
    _spinQuat.setFromAxisAngle(_spinAxis, 29.5 + netT * 8.2 * Math.exp(-netT * 1.7));
    this.ball.group.quaternion.copy(_spinQuat);
  }

  /** Expose telemetry for motion audit & verification without affecting rendering. */
  getTelemetry() {
    return {
      progress: this.progress,
      playerReady: this.player.ready,
      suspendedByHandoff: this.suspendedByHandoff,
      photoCount: this.photos.photoCount,
      bones: this.player.getDebugBones(),
      ballPos: this.ball.group.position.toArray(),
      netTime: this.goalNet.material.uniforms.uTime.value as number,
      netDepth: this.goalNet.material.uniforms.uDepth.value as number,
      netStrength: this.goalNet.material.uniforms.uStrength.value as number,
      impactPoint: this.impactPoint.toArray(),
      cameraPos: this.camera.position.toArray(),
      cameraFov: this.camera.fov,
    };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.resizeObserver.disconnect();
    this.player.dispose();
    this.ball.dispose();
    this.goalNet.dispose();
    this.stadium.dispose();
    this.photos.dispose();
    this.renderer.dispose();
  }
}
