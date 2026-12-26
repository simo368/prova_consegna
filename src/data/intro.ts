/**
 * Production configuration for the 3D penalty intro.
 * Everything that is "content" (model, clips, ball, stadium colours, shot, photo count)
 * lives here so assets can be swapped without touching the scene code.
 */
export const introConfig = {
  player: {
    /** Rigged humanoid GLB (Mixamo-compatible skeleton: Hips, Spine, LeftUpLeg, RightLeg…). */
    src: '/intro/player.glb',
    /**
     * Optional extra GLB files that only contain animation clips for the same skeleton
     * (e.g. a Mixamo "Soccer Penalty Kick" exported "without skin" and converted to GLB).
     */
    extraAnimationSources: [] as string[],
    /** Clip names. Matching is case-insensitive and partial ("run" matches "Running"). */
    clips: { idle: 'Idle', walk: 'Walk', run: 'Run', kick: 'Kick' },
    /**
     * If a kick clip exists, the second (in clip seconds) in which the foot touches the ball.
     * Without a kick clip the kick is generated procedurally on the skeleton bones.
     */
    kickClipContactTime: 0.85,
    /** Target height in metres: the model is rescaled to this height. */
    height: 1.82,
    /** Mesh names to hide (e.g. accessories that don't belong on a football pitch). */
    hideMeshes: [] as string[],
    /** Optional kit tint per material name, e.g. { VanguardBodyMat: '#d9d9d9' }. */
    materialTint: {} as Record<string, string>,
  },
  ball: {
    radius: 0.11,
    /** Optional GLB for the ball; when null a procedural 32-panel ball is generated. */
    src: null as string | null,
    panelColor: '#f2f2ee',
    patchColor: '#151515',
  },
  stadium: {
    /** Optional pitch albedo texture (tileable). When null a procedural mown pitch is used. */
    pitchTexture: null as string | null,
    /** Home / away kit colours, used by the crowd and the advertising boards. */
    homeColor: '#8b1e24',
    awayColor: '#d9d9d9',
    boardColor: '#171717',
  },
  shot: {
    /** Where the ball meets the back net, in metres (x from the goal centre, y from the ground). */
    target: { x: 2.85, y: 2.02 },
    /** Lateral curl of the ballistic trajectory (metres). */
    curl: 0.85,
    /** Peak height shaping of the driven penalty trajectory (metres). */
    apex: 2.48,
  },
  /** Scalable upper limit for photographs emerging from the net (supports 12–20+). */
  photoLimit: 20,
};
