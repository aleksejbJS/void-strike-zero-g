# Soldat-style deaths on the 3D fighters

Status: approved by the owner on 2026-12-31. Nothing is built yet.

## Intent

A death should be a small spectacle: the body carries on with what the fighter was doing, reacts to the
hit and to the arena, and no two deaths look the same. This is the cheerful chaos Soldat is loved for.
The owner wants it before further weapon work.

**Tone (owner's choice): like Soldat.** An ordinary bullet pushes the body noticeably, an explosion tosses
it with a somersault, but the body still feels heavy.

## Today

- Corpses are a verlet body: 13 body points plus 2 for the gun, with links, joint limits and one-way knees and elbows
  (`src/game/systems/ragdoll`). Each client simulates its own from a `DEATH` event. They never affect play.
- Already working: inherited velocity, throws from rockets and point-blank shotguns, later blasts pushing
  lying bodies, the gun leaving the hands, platform collision.
- Every corpse starts from the standing pose, whatever the fighter was doing.
- Machine gun, plasma and distant shotgun deaths all use the same `fall` launch.
- The live 3D fighter is replaced at death by the old illustrated one. New headgear disappears.
- Corpses pass through destructible cover (crates, barrels, glass, pumps).
- All bodies weigh the same, make no sound on impact and lose jetpack thrust at once.

## Goals

| Situation | Expected result |
| --- | --- |
| Killed while running | Falls forward with its momentum and slides |
| Killed in flight | Continues along its arc, slowly turning |
| Shotgun hit | Thrown back sharply; less with distance |
| Rocket blast from below | Tossed up with a somersault |
| Hits a wall | Strikes it, folds and drops |
| Falls off a platform | A leg or arm can catch the edge before the body rolls over it |
| Blast beside a lying body | Tossed again |
| Killed with the jetpack burning | Leftover thrust spins the body for a moment |

Also: the exact 3D pose at death, joint limits, a different weight per fighter, a weapon with its own
physics, helmets knocked off by strong hits, and body impact sounds.

## Non-goals

- Bodies do not block shots, players or pickups, and do not affect balance or scoring.
- Bodies are not synchronised between players. Everyone sees the same cause, but the fall can differ a little.
- No 3D for torn (`gib`) or cut (`cut`) bodies or torn-off legs in these releases. They stay illustrated.
  A later project.
- No new physics engine, and no change to how living fighters move.

## Anti-goals

- Bodies that hide or are mistaken for living enemies in an eight-player fight.
- Weightless, balloon-like bodies, or bodies that jitter, stretch or sink into the floor.
- A visible jump or change of look at the moment of death.
- Lower frame rate during a busy fight than in 0.5.12.

## Approaches considered

- **A. Our corpse physics drives the 3D skeleton (chosen by the owner).** Keeps the tuned joints and
  collisions. The cost is fitting the motion to five different skeletons.
- **B. New bodies on Matter.js.** More natural weight and friction, but joints and collisions start over,
  with a risk of jitter and of passing through thin platforms. It needs the 3D work as well.
- **C. Better physics on the illustrated body.** Fastest, but the look still changes at death, and exact
  poses and the new helmets are impossible.

## Release 1: the 3D body

- A whole body (`fall`, `thrown`) stays the same 3D model with the same colours, pattern, headgear and
  jetpack. Bones follow the corpse points; limb thickness, depth and sculpted roll come from the model.
- The corpse starts from the joints last shown on screen: running, flying, kneeling, prone, aiming or in
  the middle of a double-jump flip. Its bone lengths come from that fighter's 3D model.
- To find that pose, `DEATH` gains optional fields: victim id, team (for the paint) and jetpack state. Without a recent pose (hidden in smoke, off
  screen, an older host) the pose is worked out from the stance if known, otherwise standing as today.
- Joint limits must not snap a body that starts folded: a limit tighter than the starting pose begins at
  that pose.
- Launch forces stay as they are, so this release changes the look only.
- **Test range first.** Dummies only stand, kneel or lie today. Add a control that sets a dummy running,
  flying or flying with the jetpack before it is killed, and a wall and a wide ledge to hit.
- **Drawing budget.** One 3D canvas has nine places. Living fighters always come first (corpses are drawn
  before them today, so places must be reserved or the order changed); moving bodies use
  what is left, newest first. A body at rest keeps its last picture and costs no 3D drawing. When there is
  no place, a body keeps its last picture turned with the torso, and never switches to the illustrated look
  mid-fall. Without WebGL2 or a loaded model, the whole death is illustrated, as today.
- Tiles must fit a body at any angle, including upside down, with tails and helmets.
- One-legged fighters and corpses with a lit fuel tank keep working as they do now, including the tank
  blast tearing the body apart.

## Release 2: weight and character

- **Every killing hit pushes**, in the direction of the shot and at the point where it hit, so a hit high
  on the body turns it and a hit on the legs trips it. Starting strengths, for tuning on the test range:

| Cause | Push relative to today's point-blank shotgun |
| --- | --- |
| Machine gun, plasma | 0.35 |
| Shotgun | 1.2 up close, falling to 0.4 at long range |
| Rocket or grenade blast, barrel | today's blast strength, with enough spin for at least half a turn from below |
| Bleeding, burning, zone, fall | none: only the body's own motion |

- **Count each hit once.** The killing hit already adds knockback to the victim's velocity, which the body
  inherits. The table is the total push, that knockback included, and all of it is divided by weight.
- `DEATH` gains the optional hit point and exact cause, because all of the last three rows and the machine
  gun arrive as `fall` today.

- **Weight:** Cat 0.75, Female Human 0.9, Human 1, Toxic 1.15, Robot 1.5. Pushes are divided by it, for
  launches and for later blasts. All fall at the same rate. Robot also bounces less.
- **Jetpack:** if it was burning at death, thrust continues along the body's back for 0.4 to 0.8 s and
  fades. It draws the flame in the player's colour.
- **Edges:** limbs collide along their length, not only at the joints, so a body can hang on an edge
  briefly and then roll over it. A body hanging by a limb comes free within 1.5 s. A body lying stably
  across an edge or on a narrow ledge may stay.
- **Cover:** bodies hit and rest on crates, barrels, glass and pumps, without damaging them. When cover
  breaks, a body resting on it falls. When cover returns, it ignores bodies already inside it.
- **Lifetime:** whole bodies lie 5 s (3.5 s today), then fade for 1 s. The limit of 12 bodies stays.

## Release 3: details

- **Helmets:** a blast or a point-blank shotgun kill that leaves the body whole knocks off the headwear of Human, Female Human and
  Cat, as a separate 3D piece that bounces and fades with the body. The head under it shows its normal
  hair or ears. Toxic's horns and crests and Robot's jaw and eyes are part of the body and stay on.
  Visors stay on. Direct rocket hits usually tear the body apart, so they drop no helmet yet.
- **Weapon:** heavier guns fly less far and turn more slowly. Guns collide with their real length and
  inherit the hand's motion. They cannot be picked up.
- **Sounds:** body impacts play by strength, by body and by surface (one surface per
  map, plus the real material of cover) through the existing spatial mixer, softer than
  any gunshot. Robot sounds metallic; dropped guns and helmets clink. Use the existing sound bank first.
  At most one body sound per body every 0.15 s, none for slow settling.

## Constraints

- Fixed 120 physics ticks per second. Corpse physics stays pure data with no drawing imports.
- Works with an older host and an older guest: new event fields are optional and checked.
- The same behaviour in offline matches, online, menu previews and the test range. Tournament spectator
  tiles show illustrated fighters, so their corpses stay illustrated.
- Files stay under 200 lines, one responsibility each.

## How we will know it works

- The hidden test range (`/#range`) gains what is needed to repeat every case in the goals table, for each
  body. The owner tries each release there before it ships.
- Automatic checks: the first corpse frame matches the last living frame within 1 world unit per joint for all five
  bodies; knees and elbows never bend backwards; bodies never pass through a platform; every body comes to
  rest or is removed; old events still work.
- Before and after recordings for all five fighters.
- Frame time with eight living fighters and twelve bodies, compared with 0.5.12 on the same machine.
- Each release has its own branch, pull request, version and "What's new" note with a picture.

## Left to the builder

- How the last pose is stored and passed on, and how resting pictures are kept and freed.
- How bones without a matching point (spine, neck, palms, tail, ponytail) follow the body.
- Exact strengths, friction and bounce, starting from the tables above and tuned on the test range.
- How limb-to-edge collision is computed.

## Calls made while writing (the owner can change them)

- Weights, push strengths, the 5 s lifetime and the thrust time are starting values.
- Collision with cover comes from the owner's request that deaths depend on surrounding objects.
- One impact surface per map instead of a material on every platform.
- Torn and cut bodies stay illustrated until a later release (told to the owner with the approaches).

## Changes after the owner's try-out (2027-01-01)

- Bodies fall at 55% of the living fighters' pace (`BODY_TEMPO`), eased in within 0.1 s: at full pace they felt twice too fast.
- A plain shot in the back drops the fighter face down (a change to the launch), and folded legs slide out (`corpseSlump.ts`,
  pulled forward from release 2): from the real 3D poses many bodies came to rest sitting, kneeling or on all fours.
