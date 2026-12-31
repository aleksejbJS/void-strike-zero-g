# 3D Death Body (Release 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fighter killed whole stays the same 3D model and falls from the exact pose it died in.

**Architecture:** Each drawn 3D fighter records its last shown frame and joint positions. `DEATH` names the victim, so the corpse starts from those joints. To draw it, the model replays the recorded frame and each bone turns in the picture plane until its segment points along the corpse's. In-plane turns keep depth, sculpted roll and projected length, so the first corpse frame equals the last living one.

**Tech Stack:** TypeScript, three.js 0.170, Pixi 8, Vitest, Playwright.

**Spec:** `docs/plans/2026-12-31-soldat-ragdoll-spec.md` (Release 1). Releases 2 and 3 get their own plans.

## Global Constraints

- Fixed 120 physics ticks per second. Corpse physics is pure data: no import that reaches `pixi.js` or `three` at run time (type imports are fine; the server loads these files).
- New event fields are optional and checked; older hosts and guests keep working.
- Launch forces, lifetimes (3.5 s, then 1 s fade) and the limit of 12 bodies do not change in this release.
- `gib`, `cut` and torn legs stay exactly as they are.
- Living fighters always get a 3D place before bodies; nine places in total.
- Files under 200 lines, one responsibility, named exports, English comments, no silent catches.
- Work in a worktree on `feature/death-body-3d` from `origin/main`. Merging needs the owner's explicit OK.

## Review Focus

- Victim hidden in smoke or off screen when killed: starts from its stance by `height`, never from a stale pose (Task 2).
- Killed in the middle of a double-jump flip or facing left: the body starts turned and mirrored the same way (Tasks 3, 4).
- Killed with an arm pointing at the camera (very short on screen): no jitter, no `NaN` (Task 2).
- WebGL context lost or model not loaded while bodies lie around: illustrated bodies, no crash, no blank body (Task 6).
- Leaving a match or resetting the range with resting bodies: their pictures are freed (Tasks 5, 6).

## Files

| File | Responsibility |
| --- | --- |
| `src/game/range/rangeMotion.ts` (new) | What a moving range dummy presses, and where it moves |
| `src/game/systems/ragdoll/lastPose.ts` (new) | Pure store: the last shown pose of each fighter |
| `src/game/systems/ragdoll/corpseSeed.ts` (new) | Corpse points and links from recorded joints |
| `src/game/render/live/joints.ts` (new) | Reads the 15 corpse points from a posed 3D rig |
| `src/game/render/live/corpseRig.ts` (new) | Turns the bones to follow corpse points |
| `src/game/render/live/restPictures.ts` (new) | Copies and frees still pictures of bodies |
| `src/game/render/live/corpseSprite.ts` (new) | The Pixi picture of a 3D body, stump and tank |
| `src/game/render/ragdoll/corpsePlaces.ts` (new) | Who gets a 3D place this frame |

Modified: `events.ts`, `effects.ts`, `corpseBody.ts`, `corpseHinge.ts`, `corpses.ts` (systems); `model.ts`, `batch.ts`, `layer.ts`, `playerVisual.ts`, `corpseView.ts`, `renderer.ts` (drawing); `rangeState.ts`, `rangeKeys.ts`, `rangeMap.ts`, `rangeReset.ts`, `rangeTick.ts`, `dummyControls.ts`, `RangeLegend.tsx` (range).

---

### Task 1: Moving dummies on the test range

**Interfaces:**
- Produces: `type DummyMotion = 'still' | 'run' | 'jump' | 'jet'`; `RangeState.motion: DummyMotion`; `motionControls(p: Entity, motion: DummyMotion, now: number): DummyControls`; `motionSpot(skinId: string, motion: DummyMotion): Vector2`.

**Decisions:**
- Key **M** steps still, run, jump, jet, still. It sets `resetRequested`, so every dummy starts on its new spot. The legend gets the line `M motion: run`.
- `still` uses today's spots. `run` and `jump` use the floor lane x 1060 to 1470, spread 80 units apart; a dummy turns round at the lane's ends, so the right wall is near. `jump` also presses jump whenever grounded.
- `jet` uses the upper lane x 260 to 900 around y 330: the jetpack is on while `pos.y > 330`. Fuel is refilled each tick.
- New wide ledge in `RANGE_PLATFORMS`: `{ x: 330, y: 430, w: 240, h: 30 }`, under the upper lane, so bodies land on it and on its edges.
- `DummyControls` widens to `inputX: -1 | 0 | 1` and booleans. Stance still applies when `still`; moving dummies stand.

- [ ] **Step 1: Write failing tests** in `rangeMotion.test.ts`, `rangeKeys.test.ts`, `rangeMap.test.ts`:
  - `M steps still, run, jump, jet, still and asks for a reset`
  - `a running dummy moves faster than 3 and turns at both lane ends` (600 ticks of `updatePhysics`; x stays in 1040..1490)
  - `a jet dummy is airborne with jetpackOn at some tick and stays above y 430 between x 260 and 900`
  - `a jumping dummy leaves the ground`
  - `the wide ledge leaves every line of fire clear` (existing line-of-sight tests pass with it)
- [ ] **Step 2:** `npx vitest run src/game/range` → the new tests FAIL.
- [ ] **Step 3: Implement** as decided above. `reviveDummy` uses `motionSpot`.
- [ ] **Step 4:** `npx vitest run src/game/range src/components/range` → PASS.
- [ ] **Step 5:** Commit `feat(range): dummies can run, jump and fly`.

### Task 2: The corpse starts from the last shown pose

**Interfaces:**
- Produces, in `lastPose.ts`:

```ts
export type Joints = Record<CorpsePointId, Vector2>;       // world units from the feet, as shown (flip and mirror included)
export interface LastPose { joints: Joints; facing: 1 | -1; at: number; shown?: unknown }
export const POSE_FRESH_MS = 150;
export const rememberPose: (game: GameState, id: string, pose: LastPose) => void;
export const freshPose: (game: GameState, id: string, now: number) => LastPose | undefined;
export const forgetPose: (game: GameState, id: string) => void;
```

- `DEATH` gains `victim?: string; team?: Team; jet?: boolean`.
- `Corpse` gains `shown?: unknown` (passed through untouched), `team?: Team`, and `slack?: Set<CorpsePointId>` (hinge joints not enforced yet).
- `corpseSeed.ts`: `seedFromJoints(c: Corpse, feet: Vector2, joints: Joints): void`.

**Decisions:**
- The store is a `WeakMap<GameState, Map<string, LastPose>>`, so previews, tiles and matches never mix.
- Only `fall` and `thrown` use a pose. `gib`, `cut` and limbs keep the standing start.
- No fresh pose: `standingRig` takes the stance from `height` (45 crouch, 26 prone, otherwise idle) through `solvePose`.
- Link length is the starting distance, at least 3 units. A `min` limit is the smaller of today's value and the starting distance.
- A knee or elbow that starts bent the wrong way goes into `slack`; `bendHinges` skips it until it first bends the right way, then enforces it for good.

- [ ] **Step 1: Write failing tests** in `corpseSeed.test.ts` and `lastPose.test.ts`:

```ts
it('starts on the recorded joints', () => {
    for (const id of ids) expect(distance(c.points[id], add(feet, joints[id]))).toBeLessThan(0.001);
});
it('a pose older than 150 ms is not used', () => expect(freshPose(game, 'a', 1151)).toBeUndefined()); // remembered at 1000
it('a prone fighter without a pose starts lying', () => expect(feetY - c.points.head.y).toBeLessThan(35)); // height 26
it('a folded body does not jump on the first tick', () => expect(largestMove).toBeLessThan(1)); // one stepCorpse in the air
it('an arm of zero length on screen stays finite for 480 ticks', () => expect(allFinite(c)).toBe(true));
it('gib and cut ignore the pose', () => expect(gib.points.head).toEqual(standingGib.points.head));
it('ignores a victim that is not a string and a team that is not a Team', () => expect(c.team).toBeUndefined());
```

- [ ] **Step 2:** `npx vitest run src/game/systems/ragdoll` → FAIL.
- [ ] **Step 3: Implement.** `deathEvent` fills the new fields; `addCorpse` looks up `freshPose(state, e.victim, Date.now())`, seeds before launching, then forgets the pose.
- [ ] **Step 4:** `npx vitest run src/game/systems src/game/net && npm run test:server && npm run typecheck` → PASS.
- [ ] **Step 5:** Commit `feat(ragdoll): corpses start from the last shown pose`.

### Task 3: Record the pose of every drawn 3D fighter

**Interfaces:**
- Consumes: `rememberPose`, `Joints`.
- Produces, in `joints.ts`:

```ts
export interface ShownFighter { frame: FighterFrame; step: number; team: Team } // stored as LastPose.shown
export const rigJoints: (rig: Rig, f: FighterFrame, basis: Basis) => Joints;     // rig space: facing right, before the flip
export const shownJoints: (rig: Joints, f: FighterFrame) => Joints;              // mirrored, scaled by RIG_SCALE, flipped, lifted by hop
```

- `batch.draw` also returns `joints: Joints` and `step: number`. `drawCombatant` gains `(game: GameState, id: string)` and calls `rememberPose` on success.

**Decisions:**
- Bones to points: `Hips` hip, `Neck` neck, `Head` head, `Arm` sh, `Forearm` el, `Thigh` hip socket (not stored), `Calf` kn, `Foot` an. Side `R` is front (`F`), `L` is back (`B`).
- Hand points: the wrist, one forearm length from the elbow along the forearm's axis.
- Rig space: `x = basis.origin + p.x * basis.scale`, `y = -p.y * basis.scale`. The flip turns about `FLIP_CENTER_PX`, as in `applyFlip`.
- `gunA`, `gunB` come from `carried.pose.gunTopLeft`, `gunAngle` and `grip.length`, without the flip (the gun is drawn unflipped).
- An illustrated fighter records nothing: Task 2's stance start already matches it.
- Test kit `skeletonFromGlb.ts` (in the same folder, `...TestKit.ts` naming as elsewhere): builds the bone tree of `public/assets/combat/*.glb` from its JSON nodes, without meshes.

- [ ] **Step 1: Write failing tests** in `joints.test.ts`, for all five bodies:
  - `head is above the neck, the neck above the hip, ankles below the knees when standing`
  - `facing left mirrors every joint but keeps heights`
  - `half a flip puts the head below the hip`
  - `the pose is remembered only when the 3D picture was drawn` (offscreen and hidden: not remembered)
- [ ] **Step 2:** `npx vitest run src/game/render/live` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** Same command and `npx vitest run src/game/render` → PASS.
- [ ] **Step 5:** Commit `feat(live): remember the joints of drawn fighters`.

### Task 4: Bones follow the corpse

**Interfaces:**
- Consumes: `Rig`, `rotateWorld`, `rigJoints`, `ShownFighter`.
- Produces, in `corpseRig.ts`: `poseCorpseRig(rig: Rig, target: Joints): void`, where `target` is in rig space around the hip. In `model.ts`: `corpse(s: ShownFighter, target: Joints): Basis`.

**Algorithm** (the tests do not determine it): `model.corpse` replays `pose(s.frame, s.step, s.team)`, records each palm's transform relative to its forearm, then turns segments about `normal`, parents first. For every segment, `turn = targetAngle - currentAngle`, measured after its parents have turned:

1. `Hips` by hip to neck. 2. `Neck` by neck to head. 3. `Thigh`, then `Calf`, by hip socket to knee and knee to ankle. 4. `Arm`, then `Forearm`, by shoulder to elbow and elbow to hand. 5. `Knee`, `Elbow` and `Cuff` caps take half of their lower segment's turn relative to the upper. 6. Palms return to their recorded place on the forearm.

`Spine`, `Pack`, `Tail0`, `Pony`, `Guard` and the rest follow their parents. A segment shorter than 0.5 rig units in either pose does not turn.

- [ ] **Step 1: Write failing tests** in `corpseRig.test.ts`, for all five bodies in idle, run, fly, crouch, prone, half flip and facing left:

```ts
it('the first corpse frame is the last living frame', () => {
    for (const id of BODY_POINTS) expect(distance(after[id], before[id]) * RIG_SCALE).toBeLessThan(1);
});
it('follows a body turned upside down', () => expect(segmentAngleError).toBeLessThan(0.02)); // radians, every segment
it('keeps bone lengths', () => expect(Math.abs(lengthAfter - lengthBefore)).toBeLessThan(1e-4));
it('palms stay on their forearms', () => expect(palmDrift).toBeLessThan(1e-4));
it('drawing a corpse does not change the next living pose', () => expect(livingAgain).toEqual(living));
```

- [ ] **Step 2:** `npx vitest run src/game/render/live/corpseRig.test.ts` → FAIL.
- [ ] **Step 3: Implement.** The held weapon plane is hidden for corpses.
- [ ] **Step 4:** Same command → PASS.
- [ ] **Step 5:** Commit `feat(live): drive the 3D skeleton from a corpse`.

### Task 5: Places and still pictures

**Interfaces:**
- Produces, in `corpsePlaces.ts`: `sharePlaces(bodies: { id: string; age: number; moving: boolean }[], living: number, places?: number): Set<string>` (`places` defaults to 9).
- In `restPictures.ts`: `class RestPictures { capture(id: string, canvas: HTMLCanvasElement, area: { x: number; y: number; w: number; h: number }): Texture; get(id: string): Texture | undefined; free(id: string): void; dispose(): void }`.
- `batch.drawCorpse(id: string, body: BodyId, s: ShownFighter, target: Joints): Texture | undefined`, `batch.captureCorpse(id: string): Texture | undefined` (copies the place the body had last frame), `batch.stillCorpse(id: string): Texture | undefined`, `batch.freeCorpse(id: string): void`.

**Decisions:**
- Corpses are drawn before living fighters, so `sharePlaces` returns the newest moving bodies, at most `places - living`, never below 0. `living` counts fighters that are alive and on screen by `playerVisual`'s offscreen rule; extract that rule as `isOffscreen(p, camera, screenW, screenH)`.
- A body losing its place, or coming to rest (no point moved 0.05 units for 30 ticks), is captured **before** anything is drawn this frame, while the canvas still holds the last one. If it moves again it asks for a place again.
- A corpse uses the same 264x272 pixel place but shows 1.3 times the area, centred between hip and neck, so any angle fits with tails and horns.

- [ ] **Step 1: Write failing tests** in `corpsePlaces.test.ts` and `restPictures.test.ts`:
  - `seven living leave two places, for the two newest moving bodies`
  - `nine or more living leave none`
  - `resting bodies take no place`
  - `free and dispose destroy each texture and its source once`
  - `every body point of a corpse at 16 angles lies at least 25 rig units inside the area` (all five bodies; room for horns, tail and boots)
- [ ] **Step 2:** `npx vitest run src/game/render/ragdoll src/game/render/live` → FAIL.
- [ ] **Step 3: Implement.** `batch.dispose` disposes the pictures.
- [ ] **Step 4:** Same command → PASS.
- [ ] **Step 5:** Commit `feat(live): 3D places and still pictures for bodies`.

### Task 6: Show the 3D body in the game

**Interfaces:**
- Consumes: everything above; `poseFromCorpse` for the stump and tank.
- Produces: `CorpseView.live?: CorpseSprite`; `syncCorpseViews(layer, corpses, cache, textures, living: number)`; `createCorpseSprite()` and `updateCorpseSprite(v: CorpseSprite, c: Corpse, image: Texture, turned: number)` in `corpseSprite.ts`.

**Decisions:**
- At creation a whole body is 3D when the layer has a batch, its model is loaded, `c.colors.build.body` is a body id and it got a place. Otherwise it is illustrated for its whole life. It never changes in between, except when the 3D stage fails: then every body becomes illustrated at once.
- Without a recorded frame (`shown` missing), the frame is built with `solvePose` from the corpse's stance, look and weapon.
- A body without a place shows its still picture at its hip, turned by the change of its hip-to-neck angle since the capture.
- The order in the layer, the fade, and the dropped gun stay as today. The lit tank and the stump are drawn over the picture from `poseFromCorpse`.

- [ ] **Step 1: Write failing tests** in `corpseViewLive.test.ts` with a fake batch:
  - `a whole body with a place is 3D, gib and cut are not`
  - `without a batch or a model the body is illustrated`
  - `a resting body is not drawn again until a blast moves it`
  - `a body without a place keeps its picture and turns with its torso`
  - `when the batch throws, all bodies become illustrated and the error is logged`
  - `removing a body, leaving the match and resetting the range free its picture`
  - `a tank blast replaces the 3D body with torn pieces`
- [ ] **Step 2:** `npx vitest run src/game/render/ragdoll` → FAIL.
- [ ] **Step 3: Implement.** Menu previews use their shared batch by the same path. Tournament tiles have no batch and stay illustrated.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5: Look at it** in `/#range` at 1512x700 for all five bodies: standing, kneeling, prone, run, jump and jet; machine gun, point-blank shotgun and rocket splash; facing both ways; one-legged (railgun wound first) and with a lit tank. Save the frame before and after each death. Expected: no jump, no change of look, no part cut off at the picture's edge.
- [ ] **Step 6:** Commit `feat: whole bodies stay 3D after death`.

### Task 7: Proof and release

- [ ] **Step 1: Frame time.** Scripted scene in Chromium on the owner's machine with GPU: eight fighters and twelve bodies, 60 s, this branch and 0.5.12 alternating, three runs each. Expected: median and 95th percentile frame time no more than 5% above 0.5.12. If above, stop and report the numbers to the owner.
- [ ] **Step 2: Full checks.** `npm run typecheck`, `npm run lint -- --quiet`, `npm test`, `npm run test:server`, `npm run build` in parallel; then `npm run smoke` on its own. Expected: all pass.
- [ ] **Step 3: Owner's try-out.** Run the branch locally and ask the owner to try `/#range`. Fix what they find before going on.
- [ ] **Step 4: Release notes.** Take the next free 0.5.x after `git fetch`. EN and RU note in `patchNotes.ts` with one before/after picture, `CHANGELOG.md` entry with known limits (torn and cut bodies stay illustrated). Commit `chore(release): ...`.
- [ ] **Step 5:** Push and open the pull request, including the spec and this plan. Do not merge.
