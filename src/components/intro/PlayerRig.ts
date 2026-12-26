import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { introConfig } from '../../data/intro';
import {
  PHASE,
  Track,
  clamp,
  easeOutCubic,
  lerp,
  range,
  smootherstep,
  smoothstep,
  yawFor,
} from './timeline';

const DEG = Math.PI / 180;

type BoneKey =
  | 'hips'
  | 'spine'
  | 'spine1'
  | 'spine2'
  | 'neck'
  | 'head'
  | 'leftUpLeg'
  | 'leftLeg'
  | 'leftFoot'
  | 'leftToe'
  | 'rightUpLeg'
  | 'rightLeg'
  | 'rightFoot'
  | 'rightToe'
  | 'leftArm'
  | 'leftForeArm'
  | 'rightArm'
  | 'rightForeArm';

const BONE_PATTERNS: Record<BoneKey, RegExp> = {
  hips: /hips$/i,
  spine: /spine$/i,
  spine1: /spine_?1$/i,
  spine2: /spine_?2$/i,
  neck: /neck$/i,
  head: /head$/i,
  leftUpLeg: /left_?up_?leg$/i,
  leftLeg: /left_?leg$/i,
  leftFoot: /left_?foot$/i,
  leftToe: /left_?toe_?base$/i,
  rightUpLeg: /right_?up_?leg$/i,
  rightLeg: /right_?leg$/i,
  rightFoot: /right_?foot$/i,
  rightToe: /right_?toe_?base$/i,
  leftArm: /left_?arm$/i,
  leftForeArm: /left_?fore_?arm$/i,
  rightArm: /right_?arm$/i,
  rightForeArm: /right_?fore_?arm$/i,
};

/**
 * Biomechanical penalty-kick skeletal layer (applied on top of the squared Walk neutral-plant base).
 * Normalized time k ∈ [0, 1] maps to PHASE.kickStart (0.36) → PHASE.kickEnd (0.44).
 * Exact foot-to-ball contact occurs at k = KICK_CONTACT_K = (0.415 - 0.36) / (0.44 - 0.36) = 0.6875.
 *
 * Columns (degrees, except hipsDrop in metres):
 *  0: hipsYaw (+ opens hips clockwise for backswing, - snaps hips through toward target)
 *  1: hipsDrop (m, subtle athletic knee-dip on plant)
 *  2: spineLean (+ leans back/counterbalance, - leans forward over ball)
 *  3: spineRoll (+ tilts left away from kicking leg for classic pro instep clearance)
 *  4: spineTwist (counter-rotation of upper torso against hips)
 *  5: lThigh (plant thigh pitch)
 *  6: lKnee (plant knee flexion absorbing load)
 *  7: rThigh (kicking thigh: - backswing, + forward whip & follow-through)
 *  8: rKnee (kicking knee: - deep cock back, extends rapidly into contact)
 *  9: rFoot (ankle plantarflexion: - toes locked down for clean instep strike)
 * 10: lArmOut (left counterbalance arm abduction)
 * 11: rArmOut (right arm counterbalance)
 * 12: lArmFwd (left arm forward sweep)
 * 13: headPitch (+ looks down at the ball through contact, lifts on follow-through)
 */
const KICK_CONTACT_K = (PHASE.contact - PHASE.kickStart) / (PHASE.kickEnd - PHASE.kickStart);

const KICK_TRACK = new Track([
  // k=0.00: Plant touchdown, beginning of load transfer
  { t: 0.0, v: [4, -0.02, -8, 2, -4, 14, -18, -18, -58, -8, 18, -14, 10, 14] },
  // k=0.34: Peak backswing — hip loaded, right heel high behind glute, left arm out
  { t: 0.34, v: [-20, -0.045, -2, 10, 16, 16, -24, -46, -108, -22, 54, -30, 22, 18] },
  // k=0.56: Downswing whip — thigh drives forward while knee still trails (whip lag)
  { t: 0.56, v: [-4, -0.055, 4, 14, 4, 12, -26, 2, -62, -32, 68, -38, 30, 18] },
  // k=0.6875: EXACT CONTACT — knee extends cleanly, ankle locked, hips square & driving
  { t: KICK_CONTACT_K, v: [12, -0.05, 8, 16, -10, 8, -22, 22, -16, -34, 72, -42, 32, 16] },
  // k=0.86: Explosive follow-through — right leg sweeps high across body, hips rotate through
  { t: 0.86, v: [26, -0.02, 5, 10, -20, -4, -16, 56, -10, -24, 58, -46, 20, 4] },
  // k=1.00: Decelerating follow-through transitioning into recovery step
  { t: 1.0, v: [22, -0.01, -4, 4, -14, -10, -14, 44, -26, -12, 34, -26, 8, -2] },
]);

type StanceTable = {
  samples: number;
  duration: number;
  cumDist: Float32Array;
  totalDist: number;
  leftPlantTime: number;
};

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _pq = new THREE.Quaternion();
const _tmp = new THREE.Quaternion();
const _plantNow = new THREE.Vector3();
const AXIS_U = new THREE.Vector3(0, 1, 0);

type ClipSet = {
  idle?: THREE.AnimationAction;
  walk?: THREE.AnimationAction;
  run?: THREE.AnimationAction;
  kick?: THREE.AnimationAction;
};

export class PlayerRig {
  readonly root = new THREE.Group();
  ready = false;

  private model?: THREE.Object3D;
  private mixer?: THREE.AnimationMixer;
  private actions: ClipSet = {};
  private bones: Partial<Record<BoneKey, THREE.Bone>> = {};
  private disposed = false;

  private walkTable?: StanceTable;
  private runTable?: StanceTable;
  private idleYawOffset = 0;
  private walkNeutralTime = 0;
  private soleOffsetY = 0.02;

  private ball = new THREE.Vector3();
  private markPos = new THREE.Vector3();
  private plantRootPos = new THREE.Vector3();
  private plantFootAnchor = new THREE.Vector3();
  private recoverPos = new THREE.Vector3();
  private yawApproach = 0;
  private yawContact = 0;
  private runDistance = 3.5;

  private R = new THREE.Vector3();
  private F = new THREE.Vector3();
  private channels: number[] = [];
  private layeredQuats = new Map<THREE.Bone, THREE.Quaternion>();

  constructor(private mobile: boolean) {
    this.root.name = 'PlayerRoot';
  }

  async load(ball: THREE.Vector3, shotTarget: THREE.Vector3, onProgress?: (ratio: number) => void) {
    const loader = new GLTFLoader();
    const cfg = introConfig.player;
    const gltf: GLTF = await loader.loadAsync(cfg.src, (event) => {
      if (event.total) onProgress?.(event.loaded / event.total);
    });
    if (this.disposed) return;

    const extraClips: THREE.AnimationClip[] = [];
    for (const src of cfg.extraAnimationSources) {
      try {
        const extra = await loader.loadAsync(src);
        extraClips.push(...extra.animations);
      } catch (error) {
        console.warn(`Animazioni extra non caricate (${src})`, error);
      }
    }
    if (this.disposed) return;

    const model = gltf.scene;
    this.model = model;
    model.traverse((object) => {
      if ((object as THREE.Bone).isBone) {
        for (const key of Object.keys(BONE_PATTERNS) as BoneKey[]) {
          if (!this.bones[key] && BONE_PATTERNS[key].test(object.name)) this.bones[key] = object as THREE.Bone;
        }
      }
      if (object instanceof THREE.Mesh) {
        if (cfg.hideMeshes.includes(object.name)) object.visible = false;
        object.castShadow = true;
        object.receiveShadow = !this.mobile;
        object.frustumCulled = false;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          const tint = cfg.materialTint[material.name];
          if (tint && 'color' in material) (material as THREE.MeshStandardMaterial).color.set(tint);
          if (material instanceof THREE.MeshStandardMaterial) material.envMapIntensity = 0.65;
        });
      }
    });
    this.root.add(model);

    // Orient character forward from hips toward -Z
    this.root.updateMatrixWorld(true);
    const lHip = this.bones.leftUpLeg?.getWorldPosition(new THREE.Vector3());
    const rHip = this.bones.rightUpLeg?.getWorldPosition(new THREE.Vector3());
    if (lHip && rHip) {
      const right = rHip.sub(lHip);
      const forward = new THREE.Vector3(right.z, 0, -right.x);
      model.rotation.y += Math.PI - Math.atan2(forward.x, forward.z);
    }

    // Scale to real-world footballer height and place soles flush on y = 0
    this.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const scale = size.y > 0 ? cfg.height / size.y : 1;
    model.scale.multiplyScalar(scale);
    model.position.y -= box.min.y * scale;

    // Bind skeletal clips
    const clips = [...gltf.animations, ...extraClips];
    const find = (name: string) =>
      clips.find((clip) => clip.name.toLowerCase() === name.toLowerCase()) ??
      clips.find((clip) => clip.name.toLowerCase().includes(name.toLowerCase()));
    this.mixer = new THREE.AnimationMixer(model);
    const make = (name: string) => {
      const clip = find(name);
      if (!clip) return undefined;
      const action = this.mixer!.clipAction(clip);
      action.play();
      action.setEffectiveWeight(0);
      return action;
    };
    this.actions = {
      idle: make(cfg.clips.idle),
      walk: make(cfg.clips.walk),
      run: make(cfg.clips.run),
      kick: make(cfg.clips.kick),
    };
    if (!this.actions.idle) throw new Error('Il GLB del giocatore non contiene una clip Idle.');

    this.analyseClips();
    this.computeAnchors(ball, shotTarget);
    this.ready = true;
  }

  /** Pure deterministic skeletal pose for progress p ∈ [0, 1]. */
  pose(p: number) {
    if (!this.ready) return;
    this.evaluateAt(p);
  }

  getDebugBones() {
    if (!this.ready) return null;
    this.root.updateMatrixWorld(true);
    const pt = (b?: THREE.Bone) => (b ? b.getWorldPosition(new THREE.Vector3()).toArray() : null);
    const rf = this.bones.rightFoot?.getWorldPosition(new THREE.Vector3());
    const rt = this.bones.rightToe?.getWorldPosition(new THREE.Vector3());
    const instep = rf && rt ? rf.clone().lerp(rt, 0.58).toArray() : null;
    return {
      root: this.root.position.toArray(),
      leftFoot: pt(this.bones.leftFoot),
      leftToe: pt(this.bones.leftToe),
      rightFoot: pt(this.bones.rightFoot),
      rightToe: pt(this.bones.rightToe),
      instep,
    };
  }

  // ---------------------------------------------------------------- clip analysis

  private analyseClips() {
    const { idle, walk, run } = this.actions;
    this.root.position.set(0, 0, 0);
    this.root.rotation.set(0, 0, 0);

    // Measure baked lateral hip yaw & sole height in Idle
    if (idle && this.bones.leftUpLeg && this.bones.rightUpLeg) {
      this.soloPose(idle, 0);
      const lHip = this.bones.leftUpLeg.getWorldPosition(_v1);
      const rHip = this.bones.rightUpLeg.getWorldPosition(_v2);
      this.idleYawOffset = Math.atan2(rHip.z - lHip.z, rHip.x - lHip.x);
      this.soleOffsetY = this.measureMinToeY();
    }

    if (walk) {
      this.walkTable = this.buildStanceTable(walk);
      this.walkNeutralTime = this.measureNeutralPlant(walk);
    }
    if (run) {
      this.runTable = this.buildStanceTable(run);
    }
  }

  /**
   * Builds an exact cumulative stance-foot travel table D(t) for an in-place locomotion clip.
   * Inverting D(t) maps world distance travelled directly to clip phase with minimal foot sliding.
   */
  private buildStanceTable(action: THREE.AnimationAction): StanceTable {
    const lf = this.bones.leftFoot;
    const rf = this.bones.rightFoot;
    const hips = this.bones.hips;
    const duration = action.getClip().duration;
    const samples = 64;
    const cumDist = new Float32Array(samples + 1);
    if (!lf || !rf || !hips || duration <= 0) {
      return { samples, duration: Math.max(0.1, duration), cumDist, totalDist: 1.6, leftPlantTime: 0 };
    }

    const lFwd: number[] = [];
    const rFwd: number[] = [];
    const lY: number[] = [];
    const rY: number[] = [];

    for (let i = 0; i <= samples; i++) {
      this.soloPose(action, ((i % samples) / samples) * duration);
      const h = hips.getWorldPosition(_v3);
      const lp = lf.getWorldPosition(_v1);
      const rp = rf.getWorldPosition(_v2);
      lFwd.push(-(lp.z - h.z));
      rFwd.push(-(rp.z - h.z));
      lY.push(lp.y);
      rY.push(rp.y);
    }

    const minLY = Math.min(...lY);
    let leftPlantIndex = 0;
    let bestPlantForward = -Infinity;

    for (let i = 0; i < samples; i++) {
      // Whichever foot is closer to the ground is the stance foot driving the body forward
      const useLeft = lY[i] <= rY[i];
      const delta = useLeft ? lFwd[i] - lFwd[i + 1] : rFwd[i] - rFwd[i + 1];
      cumDist[i + 1] = cumDist[i] + Math.max(0.002, delta);

      // Left-foot touchdown: lowest Y with foot most forward
      if (lY[i] < minLY + 0.045 && lFwd[i] > bestPlantForward) {
        bestPlantForward = lFwd[i];
        leftPlantIndex = i;
      }
    }

    const totalDist = Math.max(0.4, cumDist[samples]);
    return {
      samples,
      duration,
      cumDist,
      totalDist,
      leftPlantTime: (leftPlantIndex / samples) * duration,
    };
  }

  /** Inverts the stance table so world travel `dist` (in metres) yields exact clip time. */
  private timeForDistance(table: StanceTable, dist: number, phaseOffsetDist = 0): number {
    const wrapped = wrap(dist + phaseOffsetDist, table.totalDist);
    const { cumDist, samples, duration } = table;
    let lo = 0;
    let hi = samples;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cumDist[mid] <= wrapped) lo = mid;
      else hi = mid;
    }
    const seg = Math.max(1e-5, cumDist[hi] - cumDist[lo]);
    const frac = (wrapped - cumDist[lo]) / seg;
    return ((lo + frac) / samples) * duration;
  }

  private distanceAtTime(table: StanceTable, time: number): number {
    const u = wrap(time, table.duration) / table.duration;
    const f = u * table.samples;
    const i = Math.min(table.samples - 1, Math.floor(f));
    const frac = f - i;
    return lerp(table.cumDist[i], table.cumDist[i + 1], frac);
  }

  private measureNeutralPlant(action: THREE.AnimationAction) {
    const lf = this.bones.leftFoot;
    const rf = this.bones.rightFoot;
    const duration = action.getClip().duration;
    if (!lf || !rf || duration <= 0) return 0;
    let bestT = 0;
    let bestScore = Infinity;
    const samples = 48;
    for (let i = 0; i < samples; i++) {
      const t = (i / samples) * duration;
      this.soloPose(action, t);
      const lPos = lf.getWorldPosition(_v1);
      const rPos = rf.getWorldPosition(_v2);
      const score = Math.abs(lPos.z - rPos.z) + lPos.y * 0.8;
      if (score < bestScore) {
        bestScore = score;
        bestT = t;
      }
    }
    return bestT;
  }

  private measureMinToeY(): number {
    let minY = Infinity;
    const keys: BoneKey[] = ['leftToe', 'rightToe', 'leftFoot', 'rightFoot'];
    for (const k of keys) {
      const b = this.bones[k];
      if (!b) continue;
      const y = b.getWorldPosition(_v1).y;
      if (y < minY) minY = y;
    }
    return Number.isFinite(minY) ? minY : 0.02;
  }

  private soloPose(action: THREE.AnimationAction, time: number) {
    this.restoreLayeredQuats();
    Object.values(this.actions).forEach((a) => a?.setEffectiveWeight(0));
    action.setEffectiveWeight(1);
    action.time = time;
    this.mixer!.update(0);
    this.root.updateMatrixWorld(true);
  }

  /**
   * Analytically solves the exact plant-foot anchor beside the ball so that at PHASE.contact
   * (with the left plant foot locked to the ground), the right instep kisses the exact back face
   * of the football without passing through it or missing short.
   */
  private computeAnchors(ball: THREE.Vector3, shotTarget: THREE.Vector3) {
    const r = introConfig.ball.radius;
    this.ball.copy(ball);
    // Natural ~3.55 m angled run-up mark (classic right-footed penalty approach)
    this.markPos.set(ball.x - 1.48, 0, ball.z + 3.55);
    this.yawContact = yawFor(shotTarget.x - ball.x, shotTarget.z - ball.z) * 0.5;

    // Evaluate the exact kick pose at PHASE.contact at the origin with yawContact
    this.root.position.set(0, 0, 0);
    this.root.rotation.set(0, this.yawContact, 0);
    this.root.updateMatrixWorld(true);
    this.applyBaseAndKickPose(PHASE.contact);

    const rFoot = this.bones.rightFoot?.getWorldPosition(new THREE.Vector3()) ?? new THREE.Vector3(0.14, 0.12, 0);
    const rToe = this.bones.rightToe?.getWorldPosition(new THREE.Vector3()) ?? rFoot.clone();
    const instepRel = rFoot.clone().lerp(rToe, 0.58);

    const lFoot = this.bones.leftFoot?.getWorldPosition(new THREE.Vector3()) ?? new THREE.Vector3(-0.14, 0.09, 0);
    const lToe = this.bones.leftToe?.getWorldPosition(new THREE.Vector3()) ?? lFoot.clone();
    const plantRel = lFoot.clone().lerp(lToe, 0.5);

    // Target world point for the right instep: kissing the back leather surface of the ball
    const shotDir = new THREE.Vector3(shotTarget.x - ball.x, 0, shotTarget.z - ball.z).normalize();
    const desiredInstep = new THREE.Vector3(
      ball.x - shotDir.x * (r + 0.035),
      ball.y + 0.015,
      ball.z - shotDir.z * (r + 0.035),
    );

    // Solve root XZ so instep lands on desiredInstep, and lock the left plant foot to the turf!
    const contactRoot = new THREE.Vector3(
      desiredInstep.x - instepRel.x,
      0,
      desiredInstep.z - instepRel.z,
    );
    this.plantFootAnchor.set(
      contactRoot.x + plantRel.x,
      this.soleOffsetY,
      contactRoot.z + plantRel.z,
    );

    // Now evaluate kick start (k=0) to find the exact root position when the left foot touches down
    this.root.position.set(0, 0, 0);
    this.root.rotation.set(0, this.yawContact, 0);
    this.root.updateMatrixWorld(true);
    this.applyBaseAndKickPose(PHASE.kickStart);
    const lf0 = this.bones.leftFoot?.getWorldPosition(new THREE.Vector3()) ?? lFoot.clone();
    const lt0 = this.bones.leftToe?.getWorldPosition(new THREE.Vector3()) ?? lToe.clone();
    const plantRelStart = lf0.lerp(lt0, 0.5);

    this.plantRootPos.set(
      this.plantFootAnchor.x - plantRelStart.x,
      0,
      this.plantFootAnchor.z - plantRelStart.z,
    );
    this.yawApproach = yawFor(this.plantRootPos.x - this.markPos.x, this.plantRootPos.z - this.markPos.z);
    this.runDistance = this.markPos.distanceTo(this.plantRootPos);

    // Natural recovery stride forward after follow-through
    const facing = new THREE.Vector3(-Math.sin(this.yawContact), 0, -Math.cos(this.yawContact));
    this.recoverPos.copy(contactRoot).addScaledVector(facing, 0.85).setY(0);
  }

  // ---------------------------------------------------------------- deterministic choreography

  private restoreLayeredQuats() {
    if (this.layeredQuats.size) {
      this.layeredQuats.forEach((quat, bone) => bone.quaternion.copy(quat));
      this.layeredQuats.clear();
    }
  }

  /**
   * Smooth progressive acceleration curve for the 3-stride run-up:
   * Zero initial velocity at t=0, accelerating smoothly into peak stride speed at t=1.
   */
  private runCurve(t: number): number {
    const x = clamp(t);
    return 0.35 * x * x * x + 0.65 * x * x;
  }

  private evaluateAt(p: number) {
    this.restoreLayeredQuats();
    const pos = this.root.position;
    let yaw = this.yawApproach;

    if (p <= PHASE.prepEnd) {
      // 0.00 – 0.12: Completely immobile, focused preparation stance at the run-up mark
      pos.copy(this.markPos);
      yaw = this.yawApproach;
      this.root.rotation.set(0, yaw, 0);
      this.applyPrepPose();
      this.clampToGround(1.0);
      return;
    }

    if (p < PHASE.runEnd) {
      // 0.12 – 0.36: Progressive 3-stride accelerating run-up with stance-table foot matching
      const t = range(p, PHASE.prepEnd, PHASE.runEnd);
      const frac = this.runCurve(t);
      const dist = this.runDistance * frac;
      pos.lerpVectors(this.markPos, this.plantRootPos, frac);
      pos.y = 0;

      // Subtle anticipation turn as player approaches the plant spot
      yaw = lerp(this.yawApproach, this.yawContact, smootherstep(0.68, 1.0, t));
      this.root.rotation.set(0, yaw, 0);

      this.applyRunPose(t, dist);
      this.clampToGround(1.0);
      return;
    }

    if (p <= PHASE.recoverEnd) {
      // 0.36 – 0.44: Kick with analytical left plant-foot locking; 0.44 – 0.56: athletic recovery
      const kickK = range(p, PHASE.kickStart, PHASE.kickEnd);
      const recoverT = range(p, PHASE.kickEnd, PHASE.recoverEnd);
      yaw = this.yawContact;
      pos.lerpVectors(this.plantRootPos, this.recoverPos, easeOutCubic(recoverT));
      pos.y = 0;
      this.root.rotation.set(0, yaw, 0);

      this.applyBaseAndKickPose(p);

      // Analytical Left Plant-Foot Lock during backswing, contact, and early follow-through!
      // Eliminates 100% of plant-foot sliding while the right leg whips through the ball.
      const lockWeight = smoothstep(0.0, 0.08, kickK) * (1 - smoothstep(0.0, 0.55, recoverT));
      if (lockWeight > 0.001 && this.bones.leftFoot && this.bones.leftToe) {
        this.root.updateMatrixWorld(true);
        const lf = this.bones.leftFoot.getWorldPosition(_v1);
        const lt = this.bones.leftToe.getWorldPosition(_v2);
        _plantNow.copy(lf).lerp(lt, 0.5);
        pos.x += (this.plantFootAnchor.x - _plantNow.x) * lockWeight;
        pos.z += (this.plantFootAnchor.z - _plantNow.z) * lockWeight;
        pos.y += (this.plantFootAnchor.y - Math.min(lf.y, lt.y)) * lockWeight;
        this.root.updateMatrixWorld(true);
      } else {
        this.clampToGround(1.0);
      }
      return;
    }

    // 0.56 – 1.00: Composed post-kick watching stance (watching the ball enter the net)
    pos.copy(this.recoverPos);
    pos.y = 0;
    this.root.rotation.set(0, this.yawContact, 0);
    this.applyWatchPose();
    this.clampToGround(1.0);
  }

  private applyPrepPose() {
    const { idle, walk, run, kick } = this.actions;
    idle!.time = 0; // Frozen, zero idle fidgeting
    idle!.setEffectiveWeight(1);
    walk?.setEffectiveWeight(0);
    run?.setEffectiveWeight(0);
    kick?.setEffectiveWeight(0);
    this.mixer!.update(0);

    // Square up baked Idle yaw toward the ball & goal
    if (Math.abs(this.idleYawOffset) > 0.05) {
      this.root.rotation.y += this.idleYawOffset * 0.88;
    }
    this.root.updateMatrixWorld(true);

    // Composed footballer focus posture: slight forward torso lean, relaxed knees, gaze locked on ball
    this.R.set(1, 0, 0).applyQuaternion(this.root.quaternion);
    this.F.set(0, 0, -1).applyQuaternion(this.root.quaternion);
    const b = this.bones;
    this.rotateWorld(b.spine, this.R, 4 * DEG);
    this.rotateWorld(b.spine1, this.R, 3 * DEG);
    this.rotateWorld(b.neck, this.R, 8 * DEG);
    this.rotateWorld(b.head, this.R, 6 * DEG);
    this.rotateWorld(b.leftLeg, this.R, -5 * DEG);
    this.rotateWorld(b.rightLeg, this.R, -5 * DEG);
  }

  private applyRunPose(t: number, dist: number) {
    const { idle, walk, run, kick } = this.actions;
    // Smooth transitions: Idle (0..0.14) → Walk (first acceleration step) → Run (strides 2 & 3)
    const wIdle = 1 - smootherstep(0.0, 0.14, t);
    const loco = 1 - wIdle;
    const runBlend = run ? smootherstep(0.24, 0.56, t) : 0;
    const wRun = loco * runBlend;
    const wWalk = walk ? loco * (1 - runBlend) : 0;

    idle!.time = 0;
    if (walk && this.walkTable) {
      // Phase-align walk so its left plant matches run's left plant at the end of run-up
      const walkEndTarget = this.distanceAtTime(this.walkTable, this.walkTable.leftPlantTime);
      const walkOffset = walkEndTarget - this.runDistance;
      walk.time = this.timeForDistance(this.walkTable, dist, walkOffset);
    }
    if (run && this.runTable) {
      const runEndTarget = this.distanceAtTime(this.runTable, this.runTable.leftPlantTime);
      const runOffset = runEndTarget - this.runDistance;
      run.time = this.timeForDistance(this.runTable, dist, runOffset);
    }

    idle!.setEffectiveWeight(wIdle);
    walk?.setEffectiveWeight(wWalk);
    run?.setEffectiveWeight(wRun);
    kick?.setEffectiveWeight(0);
    this.mixer!.update(0);

    if (wIdle > 0.001 && Math.abs(this.idleYawOffset) > 0.05) {
      this.root.rotation.y += this.idleYawOffset * 0.88 * wIdle;
    }
    this.root.updateMatrixWorld(true);

    // Subtle athletic forward drive lean & ball-focused gaze throughout the run-up
    const drive = smootherstep(0.05, 0.35, t) * (1 - smootherstep(0.82, 1.0, t) * 0.45);
    if (drive > 0.001) {
      this.R.set(1, 0, 0).applyQuaternion(this.root.quaternion);
      this.rotateWorld(this.bones.spine, this.R, 5 * DEG * drive);
      this.rotateWorld(this.bones.neck, this.R, 7 * DEG * drive);
      this.rotateWorld(this.bones.head, this.R, 6 * DEG * drive);
    }
  }

  private applyBaseAndKickPose(p: number) {
    const { idle, walk, run, kick } = this.actions;
    const kickK = range(p, PHASE.kickStart, PHASE.kickEnd);
    const recoverT = range(p, PHASE.kickEnd, PHASE.recoverEnd);

    let wIdle = 0;
    let wWalk = 0;
    let wRun = 0;
    let wKick = 0;
    let procedural = 0;

    idle!.time = 0;
    if (run && this.runTable) run.time = this.runTable.leftPlantTime;

    if (kick) {
      const duration = kick.getClip().duration;
      const contact = Math.min(introConfig.player.kickClipContactTime, duration);
      kick.time =
        kickK < KICK_CONTACT_K
          ? contact * (kickK / KICK_CONTACT_K)
          : contact + ((kickK - KICK_CONTACT_K) / (1 - KICK_CONTACT_K)) * (duration - contact);
      wKick = smootherstep(0.0, 0.14, kickK) * (1 - smootherstep(0.0, 1.0, recoverT));
      wRun = run ? 1 - smootherstep(0.0, 0.14, kickK) : 0;
      wIdle = Math.max(0, 1 - wKick - wRun);
    } else {
      // Blend cleanly out of Run's left-foot plant into the squared Walk neutral-plant base
      wRun = run ? 1 - smootherstep(0.0, 0.22, kickK) : 0;
      const kickBase = 1 - wRun;
      const toIdle = smootherstep(0.2, 1.0, recoverT);
      if (walk) {
        walk.time = this.walkNeutralTime;
        wWalk = kickBase * (1 - toIdle);
        wIdle = kickBase * toIdle;
      } else {
        wIdle = kickBase;
      }
      procedural = smootherstep(0.0, 0.2, kickK) * (1 - smootherstep(0.0, 0.92, recoverT));
    }

    idle!.setEffectiveWeight(wIdle);
    walk?.setEffectiveWeight(wWalk);
    run?.setEffectiveWeight(wRun);
    kick?.setEffectiveWeight(wKick);
    this.mixer!.update(0);

    if (wIdle > 0.001 && Math.abs(this.idleYawOffset) > 0.05) {
      this.root.rotation.y += this.idleYawOffset * 0.88 * wIdle;
    }
    this.root.updateMatrixWorld(true);

    if (procedural > 0.001) {
      this.applyKickLayer(kickK, procedural);
    }
  }

  private applyWatchPose() {
    const { idle, walk, run, kick } = this.actions;
    idle!.time = 0;
    idle!.setEffectiveWeight(1);
    walk?.setEffectiveWeight(0);
    run?.setEffectiveWeight(0);
    kick?.setEffectiveWeight(0);
    this.mixer!.update(0);
    if (Math.abs(this.idleYawOffset) > 0.05) {
      this.root.rotation.y += this.idleYawOffset * 0.88;
    }
    this.root.updateMatrixWorld(true);
  }

  private applyKickLayer(k: number, weight: number) {
    const c = KICK_TRACK.sample(k, this.channels);
    const w = weight;
    this.R.set(1, 0, 0).applyQuaternion(this.root.quaternion);
    this.F.set(0, 0, -1).applyQuaternion(this.root.quaternion);
    const b = this.bones;

    this.root.position.y += c[1] * w;
    this.root.updateMatrixWorld(true);

    this.rotateWorld(b.hips, AXIS_U, c[0] * DEG * w);
    this.rotateWorld(b.spine, this.R, -c[2] * DEG * w * 0.5);
    this.rotateWorld(b.spine1, this.R, -c[2] * DEG * w * 0.5);
    this.rotateWorld(b.spine, this.F, c[3] * DEG * w * 0.5);
    this.rotateWorld(b.spine1, this.F, c[3] * DEG * w * 0.5);
    this.rotateWorld(b.spine2, AXIS_U, c[4] * DEG * w);
    this.rotateWorld(b.leftUpLeg, this.R, c[5] * DEG * w);
    this.rotateWorld(b.leftLeg, this.R, c[6] * DEG * w);
    this.rotateWorld(b.rightUpLeg, this.R, c[7] * DEG * w);
    this.rotateWorld(b.rightLeg, this.R, c[8] * DEG * w);
    this.rotateWorld(b.rightFoot, this.R, c[9] * DEG * w);
    this.rotateWorld(b.leftArm, this.F, c[10] * DEG * w);
    this.rotateWorld(b.leftArm, this.R, c[12] * DEG * w);
    this.rotateWorld(b.rightArm, this.F, c[11] * DEG * w);
    this.rotateWorld(b.neck, this.R, c[13] * DEG * w * 0.5);
    this.rotateWorld(b.head, this.R, c[13] * DEG * w * 0.5);
  }

  /** Keeps the lowest stance foot grounded flush on y = 0 (zero grass penetration or floating). */
  private clampToGround(strength: number) {
    this.root.updateMatrixWorld(true);
    const minY = this.measureMinToeY();
    const error = this.soleOffsetY - minY;
    // Always lift if penetrating below turf; gently pull down toward turf during grounded stance
    if (error > 0 || Math.abs(error) < 0.08) {
      this.root.position.y += error * strength;
      this.root.updateMatrixWorld(true);
    }
  }

  private rotateWorld(bone: THREE.Bone | undefined, axis: THREE.Vector3, angle: number) {
    if (!bone || !bone.parent || Math.abs(angle) < 1e-5) return;
    if (!this.layeredQuats.has(bone)) {
      this.layeredQuats.set(bone, bone.quaternion.clone());
    }
    bone.parent.getWorldQuaternion(_pq);
    _q.setFromAxisAngle(axis, angle);
    _tmp.copy(_pq).invert().multiply(_q).multiply(_pq);
    bone.quaternion.premultiply(_tmp);
    bone.updateMatrixWorld(true);
  }

  dispose() {
    this.disposed = true;
    this.mixer?.stopAllAction();
    if (this.model) {
      this.mixer?.uncacheRoot(this.model);
      this.model.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            Object.values(material).forEach((value) => {
              if (value instanceof THREE.Texture) value.dispose();
            });
            material.dispose();
          });
        }
      });
    }
    this.root.removeFromParent();
  }
}

const wrap = (time: number, duration: number) => ((time % duration) + duration) % duration;
