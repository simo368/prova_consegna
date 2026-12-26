RIGGED 3D PLAYER & ANIMATION ASSETS

Current bundled character:
  public/intro/player.glb
  Source: mrdoob/three.js (r170) — examples/models/gltf/Soldier.glb
  Character: Adobe Mixamo "Vanguard" rigged humanoid (49 joints, Mixamo skeleton)
  Clips embedded: Idle, Walk, Run, TPose
  License: Three.js examples (MIT License) / Adobe Mixamo royalty-free web distribution.

How to replace with a custom football kit character:
  1. Export a Mixamo-rigged footballer GLB (with Idle, Walk, Run, and optionally Kick clips)
     and replace public/intro/player.glb.
  2. Or drop extra Mixamo animation-only GLB files (e.g. "Soccer Penalty Kick" converted
     from FBX to GLB in Blender) into public/intro/animations/ and list their paths in
     introConfig.player.extraAnimationSources inside src/data/intro.ts.
  3. If a clip matching introConfig.player.clips.kick exists, PlayerRig automatically scrubs
     that clip synced to PHASE.contact. Otherwise, PlayerRig layers a deterministic procedural
     instep penalty kick directly onto the character's skeleton bones (hips, spine, thighs,
     knees, foot, arms).
