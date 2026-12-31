# Void Strike: Zero-G - Changelog

## Version 0.5.13 (2027-01-01)

Killed fighters stay 3D and fall from the exact pose they died in. Damage, hit zones, movement and match timing are unchanged. First of three planned releases on falling bodies.

### 💀 Falling bodies
- A fighter killed whole keeps its 3D model, colors, jetpack and headgear, and falls from the pose last shown on screen: running, mid-flip, flying, crouched, prone or on one leg. A fighter hidden in smoke or off screen starts from its stance
- Bodies fall at 55% of the living fighters' pace: same arcs, longer flight, no jerk at the moment of death
- A shot in the back drops the fighter face down, and folded legs slide out, so bodies lie flat instead of resting on their knees or on all fours
- Online, a body starts where the fighter was drawn, and the hit pushes it the right way even with lag

### ⚠️ Known limits
- Torn and cut bodies are still illustrated. So is a new body when nine fighters and bodies are already drawn in 3D
- A body can still hang by its head on a very narrow ledge, and the legs of a fighter killed prone against a wall can stay partly inside it
- Falling bodies cost more drawing time. Stress test with 12 bodies every 3 s on a Mac: average frame 3.0 to 3.6 ms with eight living fighters, 1.9 to 3.6 ms with two

### 🔧 Under the hood
- The corpse simulation drives the 3D skeleton (`src/game/render/live/corpseRig.ts`); a body at rest keeps its last picture and is not redrawn
- `DEATH` events carry optional `victim`, `team` and `jet`; older hosts and guests still work
- Test range (`#range`): M makes the dummies run, jump or fly
- Spec: `docs/plans/2026-12-31-soldat-ragdoll-spec.md`

## Version 0.5.12 (2026-12-31)

New combat sound with direction and distance. Weapon balance, physics and match timing are unchanged.

### 🔊 Combat sound
- Own sounds for all nine weapons. The machine gun alternates two reports and drops brass; the chainsaw and flamethrower are continuous loops that follow the shooter
- New reload, pickup, explosion and impact sounds: stone, body, robot metal, and wood, metal and glass cover
- Stereo direction, distance loss, a short travel delay and muffling behind platforms, all from the listener's fighter. Shots and explosions get two quiet reflections in Tunnels
- A limiter keeps an eight-player fight from clipping, and at most 48 sounds play at once
- Muting, leaving a match and restarting a round stop playing sounds at once
- Listen: `art/sound/Spatial-combat.mp3`. Spec: `docs/plans/2026-12-31-combat-sound-spec.md`

### 🔧 Under the hood
- `src/game/sound`: one local sound bank (1.6 MB), loaded when a match starts. If it fails to load, the old synthesized effects play
- SOUND events carry optional `x`, `y` and `emitter`. Sounds from a host on an older version play in the centre
- `physics.ts` and `combat.ts` are split into `playerTick`, `projectileTick`, `roundTick` and `damage`, with no intended gameplay change

## Version 0.5.11 (2026-12-28)

Helmets and visors reach the 3D fighters. Physics, hit zones, unlock levels, saves and network messages are unchanged.

### 🪖 Headgear
- Four head designs per fighter, modelled in Blender and attached to the animated head, in the setup, in matches and in the menu previews
- Human: Infantry, Siege, Rescue, Centurion. Female Human: Pilot, Aviator, Orbital, Interceptor. Toxic: Mohawk, Ram horns, Fin, Dragon horns. Cat: Bandana, Headset, Goggles, Wingband
- The five visors are fitted to each head and keep their color control
- The setup and the reward panel name the parts as they look on the current fighter; the tiles are rendered from the same models
- The close-up on the Head tab frames the head

![Headgear](docs/media/headgear-3d.webp)

### 🤖 Robot faces
- The helmet slot is now the jaw and the visor slot the eyes. They are independent, and either can stay stock
- Eye glow has its own color, with a factory color per eye type

![Robot faces](docs/media/robot-faces.webp)

### 🔧 Under the hood
- `src/game/render/live/headgear.ts`: one kit per body (0.9-1.8 MB). Matches and previews download it only when a fighter wears headgear; if it fails to load, the original head stays
- Blender source, generators and exporter: `art/human-live/headgear`, `scripts/human-live`
- Specs: `docs/plans/2026-12-27-3d-headgear-spec.md`, `2026-12-27-headgear-concepts-spec.md`, `2026-12-28-headgear-finish-spec.md`

### ⚠️ Known limits
- Extra ears, tails and badges are saved but not drawn in 3D yet
- Spectator tiles and ragdolls still use the illustrated fighters, with the old helmet shapes

## Version 0.5.10 (2026-12-27)

The 3D fighters reach the fighter setup and the menu previews, and most of the builder shows on them. Physics, saves and network messages are unchanged.

### 🧍 Fighter setup
- Interactive 3D model instead of the illustrated portrait: drag, touch or arrow keys turn it up to 18 degrees, with a close-up and a reset button
- Head, torso, arm, leg and jetpack colors, all patterns and the five jetpacks are drawn on the 3D fighters, in the setup and in matches
- Pattern, jetpack and flame tiles are rendered from the same model
- Spec: `docs/plans/2026-12-27-3d-fitting-spec.md`

![Fighter setup](docs/media/fighter-fitting.webp)

### 🎬 Menu previews
- All six live mode previews draw the 3D fighters. They share one WebGL context and one set of models, freed 3 s after the last preview closes (`previewFighters.ts`)
- With data saver on, or a connection the browser reports as 3G or slower, the previews stay illustrated and download no models
- Fixed: a player who had never opened the setup saw their preview fighter in the old default blue; the preview now converts saved colors as the setup does

![Menu preview](docs/media/preview-fighters.webp)

### ⚠️ Known limits
- Helmets, visors, ears, tails and badges are saved but not drawn in 3D yet; the setup screen says so
- On faster connections the menu now also downloads three.js and the preview models (about 2 MB per body). Matches reuse them from the browser cache
- Spectator tiles and ragdolls still use the illustrated fighters

## Version 0.5.9 (2026-12-27)

Live 3D fighters in matches. Physics, hit zones, aim, weapons, saved builds and network messages are unchanged.

### 🧍 Fighters
- Human, Female Human, Robot, Toxic and Cat are drawn from their own animated Blender models, for the local player, bots and remote players
- Each has its own skeleton: gait, airborne legs, arm aiming, smooth standing / kneeling / prone transitions and a jetpack that slides down the back in prone
- Team color, the chosen flame color, weapon art, recoil, muzzle flash, smoke, spawn shield and the lost-leg state carry over
- Specs: `docs/plans/2026-12-25-fighters-spec.md`, `2026-12-26-roster-spec.md`, `2026-12-27-live-fighters-spec.md`

![Live fighters](docs/media/live-fighters.webp)

### 🔧 Under the hood
- `src/game/render/live`: one shared three.js canvas (up to 9 visible fighters) composited into the Pixi player layer. three.js and the models (1.7-2.1 MB each) load on demand
- The illustrated fighters stay as the fallback while loading, without WebGL2, after a render error and beyond 9 visible fighters
- Editable Blender sources, generators and the exporter: `art/human-live`, `scripts/human-live`, `scripts/roster`

### ⚠️ Known limits
- Matches show the authored outfit: builder parts other than body and flame color are saved but not drawn on the 3D models yet
- Menu and setup previews, spectator tiles and ragdolls still use the illustrated fighters
- Not measured: frame rate on physical phones and hardware GPUs

## Version 0.5.8 (2026-12-26)

New environment art for four maps. Colliders, jump gaps, pickup positions, HUD and fighters are unchanged; the one gameplay change is the Hunger Games flight limit below.

### ⛽ Last Stop
- Layered sunset with parallax (mesas, power lines, water tower), warm shop interiors, worn concrete and brick edges; the basement gets a service bay with pipes, turning fans and lamps
- Shots and explosions briefly light nearby surfaces (`surfaceLighting.ts`), with contact shadows under grounded fighters
- Spec: `docs/plans/2026-12-24-graphics-upgrade-spec.md`

![Last Stop](docs/media/last-stop-court.webp)

### 🛰️ Station: Orbital Dock 03
- Panoramic windows over a planet at sunrise, a passing tug, airlock 03, copper service lines, new deck art. Used by every mode played on Station
- Spec: `docs/plans/2026-12-24-station-spec.md`

![Station](docs/media/station-dock.webp)

### ⛏️ Tunnels: Shaft 07
- Teal cavern with cable cars, headframes and crystals; lift shafts, mine cart and the turning D-07 drill in the central block (decor: no damage or collision of its own)
- Spec: `docs/plans/2026-12-24-tunnels-spec.md`

![Tunnels](docs/media/tunnels-east.webp)

### 👑 Hunger Games: Crown Dome
- Night stadium with grandstands, a suspended broadcast screen, spotlights and a cable camera; climbing leads to a moonlit glass dome
- **Gameplay:** the shared flight limit (Y = −500) no longer applies in Hunger Games, so the three upper platforms with two railguns and a plasma gun can be reached. Other modes keep the limit (`hungerHeight.test.ts`). A self-hosted dedicated server needs a restart on this version
- Spec: `docs/plans/2026-12-25-hunger-spec.md`

![Hunger Games](docs/media/hunger-ring.webp)

### 🔧 Under the hood
- If the new Station, Tunnels or Hunger Games images fail to load, the previous art stays and the map remains playable; the menu preview uses the same new art
- Editable Blender sources and export steps: `art/last-stop`, `art/station`, `art/tunnels`, `art/hunger`
- Not measured: physical phones and hardware GPUs. Frame times were compared in headless Chromium only (numbers in the specs)

## Version 0.5.7 (2026-12-22)

No gameplay change.

### 🗄️ Player database
- The Supabase project was unreachable (last good ping Dec 16, failing by Dec 19), which took down sign-in, profiles, leaderboards and tournaments. Restored on Dec 22; the cause is not confirmed
- The keep-alive ping runs daily instead of every 3 days, so an outage shows up within about a day

### 🚦 Release gate (#51)
- `deploy.yml` calls `ci.yml` and publishes only when typecheck, lint, tests, build and the browser smoke test pass. 0.5.6 went live although its CI run had failed
- Session e2e: fixed spawns. A random spawn right beside a crate blocked the run and failed the test
- Smoke test: Escape is retried until the match listens to keys; the movement check leaves time for respawns on slow runners

### 📦 Dependencies (#52)
- Compatible security updates: audit reports 28 → 10 in the client (development tools only), 6 → 2 in the server
- Server overrides: `axios` under localtunnel, `uuid` under ngrok. `extract-zip` under ngrok has no fixed version

## Version 0.5.6 (2026-11-30)

No gameplay change.

### 🔒 Strict TypeScript
- `@types/react` and `@types/react-dom` added. Without them every JSX element and component prop was `any`, so the UI was never type-checked; this is where the ~2,200 strict-mode errors came from
- `"strict": true` in `tsconfig.json` (the server already was); 4 errors fixed: the session's `t` uses the shared `Translate` type, `rangeLegend` accepts `null` (it always did at runtime), two null checks in a test
- Lint sees real types now: warnings 7.5k → 1.8k, baseline counts in `eslint.config.js` refreshed
- New lint errors fixed: MatchTile tests no longer `await` synchronous `act` helpers (async `act` calls kept); "Reset draft" in the ads admin reports a failed reload; `tournamentApi` `request()` converts a returned error without throwing a non-Error

## Version 0.5.5 (2026-11-30)

No gameplay or look change. Spec and measurements: `docs/plans/2026-11-30-menu-assets-spec.md`.

### ⚡ Faster loading
- Menu depth textures are WebP (q82, same resolution) instead of PNG: 11.7 MB → 1.3 MB. They were downloaded at startup and blocked the match assets on slow connections
- Logo resized to 1086×362 (shown at most 136 px tall): 501 KB → 114 KB
- Menu fonts (Oswald, Roboto Condensed) ship as WOFF2 subsets (Latin, Cyrillic, UI symbols; all weights): 909 KB → 286 KB. Rebuild command in `public/assets/fonts/SOURCES.txt`
- Tailwind is compiled at build time (`tailwind.config.js`, `postcss.config.js`, `src/styles/tailwind.css`) instead of the play CDN script: no 124 KB runtime compiler and no in-browser class generation. Pinned to 3.4.17, the version the CDN served; the sheet is imported last so the cascade order is unchanged
- Side effect: opening "What's new" no longer scrolls the menu behind it on short screens (the CDN styled the panel a moment late)
- Emulated mid phone (4× CPU, ~9 Mbps): menu fully loaded 27 s → 6 s. Weak phone (6× CPU, ~1.6 Mbps): match HUD 90 s → 10 s after START MATCH

## Version 0.5.4 (2026-11-30)

### 🧹 Unhandled promises
- Part thumbnails: a render in progress now holds the shared offscreen renderer (`thumbnailRenderer.ts`). Starting a match while the setup screen was still encoding pictures let the 1 s release timer destroy the app between two pictures (`Cannot read properties of null (reading 'extract')`)
- PeerJS sends (`hostSession.ts`, `peerSocket.ts`) go through `sendOverPeer`: a chunked send that fails on a closing link is logged instead of becoming an unhandled rejection
- Ad places: an error while building them is logged (loading `ads.json` never rejected, building could)
- Cached-promise checks are written as explicit `!== undefined` / `!== null` / `??=` (same behaviour)
- `no-floating-promises` and `no-misused-promises` are lint errors now (0 violations)

## Version 0.5.3 (2026-11-30)

No gameplay change. Spec: `docs/plans/2026-11-30-quality-gate-spec.md` (from an external review).

### ✅ Quality gate (PR #46)
- CI (`.github/workflows/ci.yml`) on every pull request and push to `main`: client (tsc, lint errors, tests, build), server (tsc, tests), smoke (below)
- Root Vitest skips `server/` and `.claude/` (other worktrees ran every test twice); `server/` has its own Vitest config and a real `test` script; new scripts `test:server`, `test:all`, `typecheck`, `smoke`
- Vitest 1.6 → 3.2 (matches Vite 6); `tsc --noEmit` is clean for client and server
- ESLint 9 flat config (`eslint.config.js`): the old `.eslintrc.json` was ignored, so lint never ran. Rules that already had violations are warnings with their baseline counts (`BASELINE_VIOLATIONS`)
- Removed the unused `src/game/systems/matchmaking.ts`; server `body-parser` 2.4.0

### 🧩 GameCanvas split (PR #47)
- `src/components/GameCanvas.tsx` 1126 → 158 lines: it creates a `GameSession` (`src/game/session/gameSession.ts`) on mount and disposes it on unmount. The session owns the Pixi app, the connection (`onlineSession.ts`), input (`inputController.ts`, `sessionControls.ts`, `stickAim.ts`), the frame loop (`frameLoop.ts`, `offlineStep.ts`), the HUD pushes (`hudBridge.ts`, `hungerHudFrame.ts`) and the offline level (`initLevel.ts`). React hooks in `src/components/game/`
- Browser smoke test (`npm run smoke`, Playwright 1.57, `e2e/`): offline Deathmatch, Gun Game, Hunger Games, `#range` and a browser-hosted game boot, move, tick and leave without errors; a second match starts clean. The match is read through the dev-only `window.__voidStrikeTest` handle (absent from production builds). CI runs it on Ubuntu 24.04
- Fixes: the Gun Game HUD reset never fired (stale React state in the loop); the mute flag was synced by two identical effects

## Version 0.5.2 (2026-11-20)

### Last Stop

- Choose Last Stop in the Deathmatch map picker. The retro gas station supports eight fighters, with one player and seven bots offline or up to eight players on a dedicated server.
- Fight across the forecourt, rooftops, workshop, and basement. Three shafts connect the street to the lower level, and a steel shield breaks the firing lane beside the workshop shaft.
- Destroy the fuel pumps to make them explode. A damaged pump can be set off by the other pump.

## Version 0.5.1 (2026-11-19)

### 🦘 Jump
- Spec and plan: `docs/plans/2026-11-19-jump-spec.md`, `...-jump-plan.md`. Space jumps (~1.5 fighter heights, measured 108 px in the Matter loop); one more press in the air is the double jump (~+1 height, 180 px at the top), once per airtime, also after walking off a ledge or using the jetpack. Neither burns fuel. The jetpack is W only (Space used to fire it too); W still reels in on the hook, where Space does nothing. No jump on one leg. Space while lying stands up and jumps; a crouching flag carrier's S + Space throws the flag like S + W
- `src/game/systems/jump.ts` in the Force Pipeline: a fresh press (`jumpHeld` edge) sets `JUMP_SPEED` 12.3 / `AIR_JUMP_SPEED` 10.0; `jumpRise` relaxes the upward clamp only while a jump rises faster than `HARD_SPEED_CAP`, so the jetpack and rocket jumps keep their cap. `jumpHeld`, `airJump` and `jumpRise` are predicted fields of the local player
- The flip is cosmetic (`fighterFlip.ts`): each client turns the fighter once in 0.4 s when it sees `airJump` turn ±1 (the direction of A/D or the facing), never for a fighter first seen mid-air, and stands it up at once on landing. `applyFlip` turns the root about the body centre and counter-places the new gun layer so the gun stays at the real shot point, aimed at the cursor; shooting stays allowed
- A quick Space tap that starts and ends between two ticks is kept until a tick reads it (`pressLatch.ts`), so a fast press at a low frame rate is not lost
- Key bindings: a "Jump" row (Space); the jetpack default is W alone; the menu legend shows "W Jetpack, Space Jump". Touch controls have no jump yet; bots do not jump
- The public game plays online through browser-hosted (P2P) games, which update with the page. A self-hosted dedicated server (`server/`) runs this code too: restart it on the new code, otherwise it reads Space as jetpack and pulls online players back

### ⌨️ Key bindings
- Spec and plan: `docs/plans/2026-11-19-key-bindings-spec.md`, `...-key-bindings-plan.md`. Profile has tabs Achievements | Controls; Controls lists Left, Right, Jetpack (up), Down / crouch, Lie down, Fire and Grapple with a primary and a secondary slot each. Click a slot, then press a key or a mouse button (5 buttons); Esc cancels; Esc, F3, 1–9 (and numpad 1–9), Cmd and Ctrl cannot be bound (Ctrl+W would close the tab). A key already used by another action moves to the new one, the emptied slot turns red and a warning names any action left with no key; Reset all restores the defaults. Keys are matched by position (`KeyboardEvent.code`), left and right Shift / Ctrl / Alt count as one key. The tab is hidden on devices without a mouse or trackpad
- Bindings are kept in this browser only (`controls.v1` in localStorage, `src/game/input/bindingStorage.ts`), sanitized on every load: junk, reserved or duplicate inputs are dropped, and an action missing from the stored data (a future "Jump") gets its defaults minus inputs the player already uses
- In a match, `createBindingInput` (`src/game/input/bindingInput.ts`) turns each physical input into the standard input the game always read (`KeyA`, `KeyD`, `KeyW`, `KeyS`, `KeyZ`, fire, hook), so client prediction, the input message, server validation and the simulation are unchanged. An action stays on while any of its inputs is held; losing window focus releases everything; bound keys and buttons do nothing in the browser (no Tab focus, F5 reload, autoscroll); mouse back / forward no longer navigate away mid-match
- The menu key legend is built from the bindings (`legendItems`) and follows a change made in the profile at once; with the default layout it reads as before

## Version 0.5.0 (2026-11-19)

One big release (owner's decision, 2026-11-12) instead of separate 0.4.x versions: the atompunk redesign, the 3D robot kit, two physics/combat fixes, the volumetric flame, the new smoke, new explosions and rocket trails, and an internal test range.

### 🛠️ Atompunk look
- Specs: `docs/plans/2026-11-07-menu-style-rollout-spec.md`, `...-menu-material-fidelity-spec.md` and the rollout plan. The main menu, its header (logo, Top / Profile / What's new / language plates) and every menu screen share one atompunk style: rust texture, riveted metal rims, cream type and yellow painted plates for the picked or main action (`public/assets/menu/*`, new fonts in `public/assets/fonts`)
- Restyled screens: Character setup and the fighter builder, Profile and account dialogs, Top (shared riveted header, metal panels, the table as a dark inset well, the viewer's own row painted like a button; laptop, narrow portrait and phone-sideways layouts), Tournaments (list, create, lobby, bracket, watch), the ads admin page and the What's new panel
- The menu's gameplay preview shows old-monitor static with a "Tuning in..." caption for the ~1 s the live scene needs to start; the Hazard Bay schematic scene stays only as the fallback when the live scene cannot run
- Profile: the "Protect your nickname" button grows with its text (the English label wrapped and was clipped) and uses a dark SVG lock instead of the yellow emoji that blended into the plate
- The November 7 menu backup copies (`menu-backups/`) are dropped from the tree; git history keeps them

### 🧍 Fighters
- Specs: `docs/plans/2026-11-07-atompunk-character-bases-spec.md`, `...-character-articulation-repair-spec.md`, `...-character-rig-plan.md`, `2026-11-08-human-pose-views-and-damage-spec.md`. Five illustrated bases (`src/game/build/characterBases.ts`, art in `public/assets/characters/atompunk`): Human, Female human, Robot, Toxic and Cat, drawn as body-part pictures on the existing animated rig, so aiming, locomotion, corpses and equipment keep working. The character preview page `character-rig.html` shows them in every pose
- Standing, walking, running and airborne illustrated legs carry each foot along with its own hip and use the painted thigh and shin lengths, so a standing fighter stands straight like the source art (before, the shared pose planted the near foot forward and the legs crossed in an X). Prone and crouch keep their authored ground contact

### 🤖 Robot kit
- Specs: `docs/plans/2026-11-10-robot-3d-kit-spec.md`, `...-robot-3d-kit-plan.md`, `...-robot-damage-spec.md`. The Robot base is a procedural Blender model (`tools/blender/*`, sources in `art/3d`) rendered into a two-layer 3/4 atlas (`public/assets/characters/kit`): a tinted paint mesh under an untinted fixed picture per part. `kitDefinitions()` turns the generated kit into the anatomy and runtime definitions; the ankle pivot sits inside the boot so corpses rest on the sole. Saved default robot colours migrate to the kit palette
- Armed kit fighters hold the weapon with a palm under it and gripping fingers over it, turning with the gun; weaponless fighters and corpses show open hands
- Robots spark and leak oil instead of bleeding: hits throw sparks and a few oil drops, a death or torn leg throws oil and sparks and leaves an oil puddle, a stump drips oil (existing spark/blood effects with an oil colour, no protocol change). Torn hips and gibbed pieces show a socket flange with swaying cables and occasional sparks; a hurt robot (health 40 or less, a fresh hit, or a lost leg) shorts out with a spark burst at a joint every 0.7 s
- Kit tools: `render_kit.py` takes the body id so other bodies can reuse it; `import_generated.py` turns a rigged `.glb` (Meshy, Tripo, Rodin, Mixamo, Rigify...) into a kit source `.blend` cut into the game's parts by skin weight

### 🎯 Hits and physics
- Spec: `docs/plans/2026-11-13-body-hit-zones-spec.md`. Damage checks used the 30×72 movement box (45 crouched, 26 prone) for every body, but the illustrated bodies are drawn taller: the Cat's head sat almost entirely above the box. `hitRect()` raises the top of the box to the top of each body's drawing per stance (a table checked against the pictures' pixels by `hitZone.test.ts`). Bullets, the railgun beam and flamethrower rays use it; movement, pickups, the chainsaw and explosions keep the plain box
- Spec: `docs/plans/2026-11-12-ragdoll-hinges-player-corners-spec.md`. Ragdoll knees and elbows bend one way only: a hinge constraint in the relaxation loop moves a joint bent the wrong way back onto the line between its ends, with an opposite share on the ends so the body gains no speed; skipped once a bone is torn off (before: 291 of 300 fall kills bent a joint backwards, worst 155°)
- The player body has a 3-unit chamfer, so a flight with the head against a ceiling of two flush blocks no longer loses its horizontal speed at the seam (8 → 0.35 in one tick before)
- A fighter thrusting up is airborne for the Force Pipeline even while its feet are still in the grounding band, so a diagonal jetpack takeoff no longer sticks to the floor for ~0.1 s (height after 20 ticks: 8 → 25)

### 🔥 Volumetric flame
- Spec: `docs/plans/2026-11-13-flame-fx-spec.md`; the owner's PixiJS v7 reference demo (class `Flamethrower`) is kept in `docs/plans/flame-fx-reference/`. Looks only: damage, range, cone, burning and the fuel tank are unchanged, and nothing new runs in the simulation or on the server
- New engine `src/game/render/flame/`: a pure simulation (`flameSim.ts`, `flameStream.ts`, `particleMotion.ts`, `firePatches.ts`, `scorchMarks.ts`, fixed pools in `particlePool.ts`) and a Pixi side (`flameFx.ts`, `particleSprites.ts`, `patchSprites.ts`, `flameGlows.ts`, canvas textures in `flameTextures.ts`). One `FlameFx` per view (game screen: `high`, `medium` on touch devices; tournament match tiles: `low`), all sprites, no per-frame `Graphics`. Tuning lives in `flameTuning.ts`: the demo's numbers scaled by 0.55, stream speed 700 px/s so the faint tail ends at `FLAME_RANGE`
- The stream: stretched flame cores that curl in noise and rise, a white-blue nozzle jet, a pilot light while the weapon is held, sparks that bounce on floors, smoke from the older flame and glows at the nozzle and over the flame. Cores collide with platforms and intact cover along their whole frame's flight (no tunnelling through thin platforms on slow frames); where they hit, splash fire burns ~1.2 s and leaves a soot mark (~8 s, in the decal layer)
- Burning fighters carry a moving fire of tongue flames sized to the body (`FighterFire` now gives orders to `FighterAnimator.flames`, drawn by the view's `FlameFx` in `syncVisuals`). `flameJet.ts` and the body-fire particles (`addFlame`) are gone; the lit fuel tank's jet and fireball keep their particles
- Sound (`src/game/systems/flameRoar.ts`): one looping brown-noise rumble and hiss, raised by every `flame/spray` tick and dropping 150 ms after the last, a whoomp when a stream starts, crackle on ticks and from fire burning in place (`playFlameCrackle`, game screen). The tank's ignite sound is unchanged
- Measured on the owner's MacBook (Chrome, 120 Hz): four fighters spraying at once keep 120 fps (frame avg 8.35 ms, p99 9.4 ms). Tests: `flameSim.test.ts`, `flameSurfaces.test.ts`, updated `fighterFire.test.ts` and `flameAudio.test.ts`

### 💨 Smoke
- Spec: `docs/plans/2026-11-18-smoke-sim-spec.md`. Looks only: the gameplay cloud (circle of `SMOKE_RADIUS` 110, 10 s, shrinking over the last 2 s, who sees whom) is unchanged, and nothing new runs in the simulation, the bots, the server or the snapshots
- The smoke launcher's cloud is no longer 16 flat grey circles. Each cloud owns an air grid of 48 × 48 cells over a square 330 px wide (1.5 radii each side of the centre, about 6.9 px per cell; `medium` 32, `low` 24), stepped as stable fluids at 60 Hz in plain TypeScript (forces, vorticity confinement, pressure solve, advect the velocity, pressure solve again, advect density, heat and soot), and drawn by a shader as one quad: billows that roll and rise, light from above, a shaded bottom. A round bursts out from its centre and settles on the floor, flows around intact cover and stays out of walls. Code in `src/game/render/smoke/` (`airGrid.ts`, `airSolver.ts`, `cloudField.ts`, `cloudEntry.ts`, `smokeShader.ts`, `smokeQuad.ts`, `smokeTuning.ts`), view in `src/game/render/effects/smokeView.ts`
- It reacts to what happens around it (`smokeStirs.ts`, collected once per frame by `stirFeed.ts`): projectiles in flight push the air along their path and thin a narrow tunnel (rockets and grenades also heat it), explosions blow it outward and clear the middle, railgun beams cut a line, flamethrower streams push, heat and blacken it (hot air glows orange for a moment), and moving fighters drag it along. Holes close again in 1–2 s. Stirs are per second and frame-rate independent
- Flamethrower soot: the flame's smoke particles now deposit soot into small air grids (`sootPlumes.ts`, `sootPlume.ts`, `flameAir.ts`) instead of drawing brown smoke sprites. The soot is near-black, rises with the heat and fades about 3–5 s after the fire stops; plumes near each other share a grid. Fire that passes through a smoke cloud also heats and blackens that cloud
- Quality tiers (`SmokeQuality`): `high` on the game screen (grid 48, up to 6 plumes), `medium` on touch devices (grid 32, 3 plumes), `low` in tournament match tiles (grid 24, no plumes: the old flame smoke sprites stay). At most four clouds step at full rate (nearest the camera), the others at half rate, and clouds outside the view do not step. A frame step budget spreads the steps over frames; the first frame of a match warms the shader up
- Fallback: if building or uploading a quad throws (no WebGL, a Pixi error), the view logs one console error and draws the old circles from then on. A logic bug in the cloud path degrades the same way instead of stopping the match
- Measured on the `#range` (1512 × 700, 120 Hz, four clouds on `high` with machine-gun and flame stirring for 5 s): smoke 0.6–0.9 ms per frame on average, no frame over 3 ms (peak 1.5–2.5 ms), page frame median 8.3 ms, so 120 fps holds. In a dev build `window.__smokeMs` reads the smoke cost. Tests: `airGrid.test.ts`, `smokeStirs.test.ts`, `cloudField*.test.ts`, `sootPlumes*.test.ts`, `smokeBudget.test.ts`, `smokeView*.test.ts`

### 💥 Explosions and rocket trails
- Spec: `docs/plans/2026-11-19-blast-fx-spec.md`. Looks only: damage, knockback and the blast radius are unchanged, and nothing new runs in the simulation, the bots, the server or the snapshots. One look for every blast: rocket, grenade, barrel and fuel tank
- An explosion is no longer an orange disc of circles, a thin ring, bead-like grey trails and a blob of seven grey circles. The simulation now leaves only a `'ring'` particle (a marker, no longer drawn: its size gives the blast's scale), the debris and the embers (`systems/explosionFx.ts`); the old flash, fireball, billows, soot cloud, light smoke and debris soot are gone, and so is the rocket's dotted smoke (`projectileTrail`)
- The renderer draws each fresh blast once (`src/game/render/blast/`, run by `SmokeView` through `blastView.ts`): a warm flash, a fireball of additive flame puffs (the flame engine's textures) flung out, rising and cooling from white through orange to dark red, and its smoke as a short-lived air grid of the smoke system (`blastCloud.ts`) that the fireball fills with hot, sooty smoke for 0.35 s; it glows orange from inside, rolls, rises and thins out within about 2 s (gone by 4 s, fading over the last 0.8 s). Shots, other blasts and the flame stir it like any smoke
- Rockets leave a dense ribbon of soft smoke puffs from their tail (one every 5 px, spaced the same at any frame rate) and glow at the nozzle (one sprite per rocket, `nozzleGlows.ts`); flying debris trails thin dark smoke (`trailWalker.ts`, `puffSprites.ts`, `blastLooks.ts`, numbers in `blastTuning.ts`). Trails are made only in the view plus a 200 px margin, so rockets elsewhere on the map do not use up the puff pool
- At most 6 blast grids at once (a grid out of view gives its slot to a blast in view), grids out of view do not step; on `low` quality (tournament tiles, the menu preview), with no smoke shader, or past the cap, a blast's smoke is a few soft dark puffs instead. A failing grid logs one console error and later blasts use the puffs (live grids are freed when the smoke shader fails or grids are switched off); a failure of the rest logs once and blasts are drawn no more (smoke clouds and soot stay); a blast is never drawn twice, even when its grid fails while being made
- Measured on the `#range` (1512 × 700, 120 Hz, six rockets in 3 s): smoke and blasts 0.46 ms per frame on average, peak 0.9 ms, page frame median 8.3 ms. Tests: `src/game/render/blast/*.test.ts`, `smokeViewBlast.test.ts`, and the explosion composition in `effects.test.ts`

### 🎯 Test range (internal)
- Spec: `docs/plans/2026-11-18-test-range-spec.md`. A hidden offline mode for checking weapons and damage: open the game with `#range` in the address (it is in no menu, never online, desktop only, English only). One closed room with a cover row (wood, metal, glass, barrel) and five dummies, one per body base, on a rising staircase; the camera stays fixed on the room, low enough that the floor clears the weapon bar at 1512×700, and the health/armour/fuel panel is hidden (it always reads 100 / 0 / 100% there)
- The player cannot be hurt, has all nine weapons (1–9) with endless ammo and fuel. Keys: C dummy stance (stand → crouch → prone), K dummy armour (0 ↔ 100), H hit-zone outlines, R reset (cover, dummies, fire, decals), Esc back to the menu. Killed dummies stand up again after 3 s
- Over each target: a health bar (plus armour on dummies) and the damage of the last 3 s, burning and bleeding included; cover hits show damage numbers too (range only)
- Dummy kills show in the kill feed and the scoreboard as usual. Nothing counts: no XP, achievements, lifetime stats, leaderboards, cloud saves, result screen or ads. Code: `src/game/range/`, `src/game/render/range/`, `src/components/range/`; GameCanvas only calls `RangeLoop` (`rangeLoop.ts`), a `RangeOverlay` and the `RangeLegend`

## Version 0.4.37 (2026-11-13)

### 🔊 First-shot freeze
- The first mouse click in a match froze the game for ~250 ms: `initAudio()` created the `AudioContext` there, and constructing one is slow on macOS (measured 261 ms the first time, 0.2 ms after; generating the procedural buffers takes ~7 ms)
- `prepareAudio()` (`src/game/systems/audio.ts`) builds the context, gains and buffers when the match loads (`GameCanvas` setup); `initAudio()` now only resumes it and also runs on key presses, so sound wakes up before the first shot even where the browser starts the context suspended (Safari)
- Nothing plays while the context is suspended (`playSound`, `sfxOutput`), so sounds are not queued on a frozen clock and burst out together on resume. Tests: `audio.prepare.test.ts`

## Version 0.4.36 (2026-11-13)

### 🌐 Online timing
- Found with a P2P-host benchmark (browser host with bots + a guest over PeerJS, simulated 70–100 ms ping with jitter)
- Snapshots follow simulation ticks (`src/game/net/roomHost.ts`): one every `PHYSICS_TICK_RATE / SNAPSHOT_RATE` = 4 ticks, keeping the remainder, a single snapshot after a long catch-up. Before, a millisecond counter was reset to 0 after each send and lost the overshoot of the 4 ms loop timer: 27.8 snapshots/s instead of 30
- The room no longer snaps elapsed time (`FixedStepper` got a `snapToleranceMs` argument, 0 for `RoomHost`). Snapping is meant for rAF frames; on the ~4 ms timer it counted 4.0 ms as 4.17 ms, so the browser host ran 121–122 ticks/s, or slower when the timer fired late
- Input backlog control (`src/game/net/inputQueue.ts`): the queue watches its smallest size over 0.25 s windows and skips one input when even that stays above 2. Before, only the 12-input cap applied, so a client whose clock ran slightly ahead sat 100 ms behind for good (measured: the host's own player averaged 11.4 queued inputs; now 2.1–2.6). Jitter swings are left alone; a skipped or overflowing input is preferably one whose buttons repeat the next, so presses and releases get through

## Version 0.4.35 (2026-11-09)

### 🏅 Leaderboards
- Spec: `docs/plans/2026-11-07-leaderboard-spec.md`, plan: `docs/plans/2026-11-09-leaderboard-plan.md`, layout mockup in `docs/plans/`. **Owner step before merging:** run `supabase/migrations/20261109000000_leaderboards.sql` in the Supabase SQL Editor (`docs/supabase-setup.md`). Until it is run the boards cannot load and show "Could not load the board." with a Retry button; saving progress is not affected
- New menu button **Top** (`src/components/leaderboard/*`, strings in `src/i18n/leaderboardStrings.ts`): six boards, XP, kills, bot kills, wins, wins vs bots and tournaments, each for this week, this month and all time. Top 10 plus your own place below the table; a guest sees a "Register to get on the board" prompt. Only registered players are ranked and a value of 0 is never listed. A week starts Monday 00:00 UTC, a month on the 1st 00:00 UTC
- Lifetime counters (`src/game/stats/*`): kills, bot kills, chainsaw / railgun / rocket kills, flag captures, flag hold time, hook uses, item pickups, play time, Hunger Games wins, wins, bot-match wins and tournament titles. They **keep counting past achievement targets** (before, a finished achievement stopped counting) and are seeded from existing achievement progress so nobody starts from zero. They travel in the existing cloud snapshot (its `stats` field; `lifetimeStats` is only the localStorage key), so they follow the account to any device
- Counted online and offline: the simulation (offline game, Node server, browser host) writes per-player counters into `GameState.playerStats`, which online travels in every snapshot. The client credits only new increases of its own entry (a high-water mark per stats session), so a reconnect or a repeated snapshot never credits the same increase twice, a client-predicted hook use that the server rolls back is not counted twice, an offline "play again" starts a new session without losing anything, and a hidden tab or a sleeping laptop adds no play time. Online kills, flag captures and item pickups now count toward achievements, which they did not before
- A win counts as `wins` when at least two live human players are in the match at its end, otherwise as `botWins`. Bot flag captures are **no longer credited to the player** (before, a bot capturing a flag could count toward the local player's Flag Capturer progress)
- New achievements that can now be earned: Veteran (play time), King of the Hill (flag hold time) and Survivor (Hunger Games wins). Acrobatic (double jump) and Speed Demon (dash) stay out: the game has neither mechanic
- Server-side totals (`supabase/migrations/20261109000000_leaderboards.sql`): table `player_stats` (per user, period, period start and stat; RLS on, no policies, no browser grants) and a trigger `record_player_stats` on `player_progress` that turns each cloud save into week / month / all-time increases. A player's first save only sets the all-time baseline (capped), so existing totals do not land in this week's board. A lower value (an older build, another device) never lowers or erases a total. **Per-save limits** stop a forged snapshot: an increase above the limit is clamped to it and the excess is dropped for good (XP 1000, kills 300, bot kills 600, wins 30, bot wins 30, tournament titles 5), with a `raise warning` in the log. The `leaderboard(p_stat, p_period)` RPC returns the top 10 and the caller's own place; unknown stat or period raises `bad_stat` / `bad_period`
- Tests: `scripts/test-sql.sh` now also builds a fresh `leaderboards` database (auth stand-in, both account migrations, the leaderboards migration twice to prove it is idempotent) and runs `supabase/tests/leaderboards-trigger.test.sql`, `leaderboards-rpc.test.sql` and a check that the trigger's warnings reach the client (`leaderboards-warnings.sql`)

## Version 0.4.34 (2026-11-09)

### 🔥 Flamethrower
- Spec: `docs/plans/2026-11-07-flamethrower-spec.md`, plan: `docs/plans/2026-11-07-flamethrower-plan.md`. New `WeaponType.FLAMETHROWER` (EN "Flamethrower", RU "Огнемёт"): 5 damage per 100 ms tick while fire is held (≈50 HP/s), 100 fuel on pickup, 200 max, no recoil or knockback. Every tuning value lives in `src/game/systems/flameConstants.ts`. Not in the Gun Game ladder or the duel loadout
- The stream (`systems/flamethrower.ts`, `fireFlame`): three rays (aim line and ±8°, 300 px each) cut at the first platform or intact cover. Every living enemy a ray enters takes one tick (fighters do not stop the flame); each piece of cover that stops a ray takes the tick × its flame multiplier: wood 2, glass 1, barrel 1, metal 0.25. No projectile, shell or muzzle flash
- Burning (`systems/burning.ts`): a stream hit sets the target on fire for 5 s after the last hit, 1 HP every 0.5 s, ignoring armor, no damage number (like bleeding). A new hit restarts the 5 s; death and a new round put it out, a medkit does not. A burn death is credited to the arsonist as "Flamethrower". Fighters under the spawn or Hunger Games round-start shield are not set on fire
- The fuel tank (`systems/fuelTank.ts`, `fuelTankBlast.ts`): a fighter holding the flamethrower as the current weapon has a chance per enemy hit to light the tank: machine gun 2%, shotgun pellet 1%, plasma 5%, railgun 5%, chainsaw tick 2%, flame tick 1.5%, smoke 0, rocket/grenade (direct or splash) 15%, barrel and tank blasts 15%. The roll comes before the wound and death checks, so a killing hit can light it. A lit tank ignores further rolls and explodes 3000 ms later on the carrier's back: the carrier always dies and is gibbed, and a barrel-style blast (radius 170, 90 damage at the centre, hurts everyone including the igniter's team) follows, kill feed "Fuel Tank", credited to whoever lit it. A fighter who dies with a lit tank drops where they stand; the tank stays as a world object (`state.litTanks`) with the same fuse and blows the corpse apart (`TANK_BLAST` event, `ragdoll/corpseTank.ts`). Lit tanks wait while a Hunger Games round is decided. Fuse fields travel in snapshots, shifted to the local clock
- Look and sound: a flame stream from the nozzle (`render/fighter/fighterFire.ts`), flames over a burning body, a hot orange-white jet roaring from a lit tank, a red-orange halo on the carrier and a large pulsing hazard triangle with a fuse bar that blinks faster towards the blast (`render/tankWarning.ts`); every tank blast adds a burning-fuel fireball and extra blood, and no damage number floats over a carrier blown up alive; spray, ignition and fuse sounds (`systems/flameAudio.ts`). While the flamethrower is in hand, the fighter wears an orange fuel tank behind the jetpack with a hose to the gun (`render/fighter/fuelTankBack.ts`); a corpse keeps the tank. New pictures `public/assets/hud/flamethrower.png` (HUD and held weapon) and `public/assets/items/flamethrower.png` (pickup), drawn as SVG and rasterised; asset bundle v16
- Maps (`data/level.ts`): one flamethrower pickup per map on a close-quarters surface in Deathmatch (default and Tunnels), Hunger Games, Hold the Flag, Infiltration and CTF, at least 50 px from other pickups. Gun Game and the Duel Pit have none
- Bots: score the flamethrower above the machine gun inside 280 px and put it away beyond, walk in to 150 px while holding it (instead of 320), don't duck behind cover just for being close (only a real hit sends them there), and drop an empty weapon for the machine gun
- The flame stream is drawn with additive glow sprites emitted by elapsed time (`render/fighter/flameJet.ts`, `rateEmitter.ts`), so it looks the same at 60, 120 and 144 Hz, and it stops at the first platform or intact cover (`systems/flameReach.ts`); hot flames have their own particle budget
- HUD: weapon slots 8 and 9 are shown in the weapon bar and picked with keys 1–9 (`components/hud/weaponSlots.ts`); nine slots narrow to fit between the side panels
- Bots with the flamethrower only set off a barrel their flame reaches
- Fixed in the browser check: the jet's particles used to pile up at the far end, so the stream looked like a few dots; each burst now spreads its flames over the whole way. A corpse lying on its back no longer blows its tank jet into the floor

## Version 0.4.33 (2026-11-09)

### ↺ Reset a colour to the preset's original
- Spec: `docs/plans/2026-11-09-color-reset-spec.md`. Every colour row on the setup screen (5 body colours and pattern on the Colours tab, visor glow on the Head tab) gets a ↺ button at its end while its colour differs from the selected preset's (case-insensitive). It sets that one colour back; parts and other colours stay. The button's column is always reserved, so swatches do not move when it appears
- Originals come from `useFighterDraft` (`originals`): the preset's palette for the body, `presetBuild` for visor and pattern. `ColorRow` takes `original` and `resetLabel` (`cs.resetColor`, EN/RU). Tests: `CharacterSetupColorReset.test.tsx`

## Version 0.4.32 (2026-11-09)

### 🔫 Machine Gun magazine & reload
- Spec: `docs/plans/2026-11-09-mg-reload-spec.md`. The Machine Gun fires a 50-round magazine (`ammo`/`maxAmmo` 50, was 999) with an unlimited reserve and reloads automatically for 1 s (`reloadMs: 1000`) once it is empty; no firing while reloading. Other weapons are unchanged (ammo from pickups, no magazine)
- `src/game/systems/reload.ts`: a weapon with `reloadMs` is magazine-fed; the reload timer `reloadEndsAt` lives on the weapon, so it keeps running in the background after switching weapons. `fireWeapon` refuses while reloading and the last round starts the reload (with a `reload` sound event, heard like shots); `updatePhysics` calls `tickReloads` for every living fighter, bots included
- Ammo boxes and a spare Machine Gun pickup do not refill the magazine (a spare MG stays on the floor). Bots no longer count a low magazine as "low ammo" when deciding to fetch weapons
- Online: weapons already travel in snapshots; `toLocalClock` shifts `reloadEndsAt` (held weapon and inventory) to the client's clock
- Animation: `solvePose` takes the reload progress — the barrel dips down-forward (barely when prone) and is pulled to the chest by 25 %, held, and raised back from 75 % (`render/fighter/reloadPose.ts`). `MagazineDrop` drops an empty-magazine particle (`magazine` kind, bounces like a casing) from the grip when a reload starts; reload timer jitter between snapshots does not drop a second one, nor does switching back to a gun that is mid-reload
- HUD: the ammo box shows `37 / 50`; while reloading it shows "Reloading" / "Перезарядка" with a filling bar (`ReloadBar`), and the phone's selected weapon slot shows the same bar. `StatsState.reload` carries the progress

## Version 0.4.31 (2026-11-04)

### 🛡️ Infiltration defenders take cover
- Red bots holding the intel's spot used bot state `defend`, which 0.4.30 exempts from taking cover (meant for CTF escorts and carrier chases). They now use a new state `guard` (`botMemory.ts`, `botGoals.ts` Infiltration branch), so they crouch behind the bastion crates like any bot under fire. Tests: `botGoals.infiltration.test.ts`, `botCombatMoves.test.ts` (`guard` hides).

## Version 0.4.30 (2026-11-04)

### 📦 Destructible Cover
- Spec: `docs/plans/2026-11-04-destructible-cover-spec.md`, plan: `docs/plans/2026-11-04-destructible-cover-plan.md`, art mockup: `docs/plans/2026-11-04-destructible-cover-mockup.html`. Crates, glass panels and explosive barrels stand on every map except the tournament duel arena (The Pit, `GameMode.DUEL`: `layoutKeyFor` returns null there), hand-placed per map layout in `src/game/cover/coverLayouts.ts` (Deathmatch Default and Tunnels, Hunger Games, Capture the Flag and Gun Game, Hold the Flag, Infiltration; mirrored where the map is). A piece is `Cover { id, kind, pos = (centerX, bottomY), hp }` in `GameState.cover` (`src/game/cover/*`)
- Kinds (`COVER_SPECS`): wooden crate 50×46, 150 HP; metal crate 50×46, 500 HP; glass panel 16×90, 60 HP; explosive barrel 32×46, 80 HP. 46 px is the "crouch to hide, stand to shoot" height; glass is taller than a standing fighter. Wood, metal and barrels block sight, glass does not; a railgun beam stops in metal and barrels and passes through wood and glass (damaging each piece on its way)
- Solid while intact: fighters collide with it and stand on top (`MatterEngine` gets a static body per intact piece; `standsOnPlatform` counts the tops as ground). Bullets, plasma, pellets, rockets and grenades stop at it, explosions treat it as a wall, the grappling hook and smoke ignore it, and the smoke launcher does not hurt it. Any damage source hurts cover (no friendly-fire rule): own, teammate and enemy shots, the railgun, the chainsaw
- Damage: direct hits take the weapon's normal damage; explosions (rocket, grenade, barrel) deal ×3 to cover. The piece a projectile hit takes the full ×3 with no falloff, other pieces in the radius take the usual falloff ×3 and platforms shield them like fighters. Damage stages for drawing: above 66% HP intact, above 33% cracked, above 0 badly damaged, 0 destroyed (`coverStage`). A destroyed piece stops being solid the same tick
- Barrels: at 0 HP a barrel explodes with radius 170 and damage 90 at the centre (usual falloff and knockback) and **hurts everyone in the radius at full damage**, the breaker and the breaker's team too (no rocket teammate skip, no self-damage halving). The breaker gets the credit, and credit passes down a chain of barrels to the first shooter. A barrel caught in a blast that breaks it explodes 150 ms later, not in the same call. Kill feed and death screen name a barrel as the cause. It counts for score in every mode, except that **in Gun Game it does not advance the weapon ladder**; killing yourself or a teammate gives no score. Barrel kills count for the generic kill achievements (First Blood, Killer, Slayer, Executioner) but not for weapon-keyed ones. At the last stage a barrel hisses and vents fire as a warning
- Coming back (`src/game/cover/coverTick.ts`): a destroyed piece returns at full HP 35 s after it broke. For the last 2 s a dashed yellow hologram outline shows its spot. If a fighter stands in the spot when it is due, the return waits and retries every 500 ms. `resetMatch` and the Hunger Games round restart (online and offline) restore all cover at full HP before the fighters are respawned
- Spawn safety net (`cover/coverSpawn.ts`, `liftOutOfCover`): a fighter that (re)spawns, joins or is created as a bot with its box inside intact cover is placed with its feet on top of that piece. The Hunger Games layout keeps cover off the fixed spawn slots, and pieces that stood on pickups or spawns were moved or split into mirrored pairs
- Bots: they see through glass but not through other cover; under fire a bot walks to the nearest wood or metal crate between it and the threat on its own surface, crouches behind it and stands up to shoot (`systems/botCover.ts`, `takeCover`). A target behind wood or glass makes the bot shoot the cover (metal only with rockets or grenades; a railgun shoots straight through wood). A bot shoots a barrel when an enemy that can be hurt is inside its blast and neither the bot nor a teammate is within the radius plus a 20 px margin, and never idles next to or hides behind one. When cover hides a target's body the bot aims at the head
- Network: the cover layout travels in the join message (and in the spectator watch reply) with stable ids, so a client uses the host's layout, not its own copy. Snapshots carry only the changing part per piece (`coverStatus`: id, HP and, while destroyed, `returnsAt`, shifted to the client's clock by `toLocalClock`); hit, destroy and explode are events (`COVER` effect, `cover` sound) that clients draw and play. The client collides with cover from the latest snapshot: the body goes when a piece breaks and comes back when it returns. `GameRoom.join` refuses a peer id equal to a platform or cover id. Works the same in the Node server and the browser host
- Look and sound (`src/game/render/cover/*`, `systems/coverEffects.ts`, `systems/coverAudio.ts`): each kind and stage is baked once into a shared texture (refcounted, resolution follows the zoom), drawn behind pickups and fighters; chips, splinters, sparks, glass shards and dust on hits and breaks, a hazard-yellow flash on return, a live fire vent on a damaged barrel; synthesised wood, metal, glass and barrel sounds with a 40 ms throttle per sound. Tournament watch tiles draw cover too
- Fixed: Hunger Games bots could stand still for 10+ s on a scatter slab. A bot with only its starter gun was sent for a weapon on an island that no route on the nav graph reaches, found an empty path and stopped at the slab's edge. `findWeaponPickup` now skips pickups no route reaches (`routeReaches`, `reachableFrom` in `botPathfinder.ts`). The bot benchmark gained a "stuck under 2 s" check on two Deathmatch maps (`longestStuckMs`)

## Version 0.4.29 (2026-11-04)

### 🖱️ Mouse-Wheel Weapon Switching
- The mouse wheel cycles through the weapon slots: down = next, up = previous, empty slots are skipped and the ends wrap round. It goes through the same `selectWeapon` as keys 1–7, so online play needs no server change. `src/game/input/wheelWeapon.ts` (`wheelStep`, `cycleWeaponIndex`, `createWheelGate`, `attachWheelWeapon`) with tests
- One gesture = one switch: a wheel event less than 150 ms after the previous one is ignored, so a trackpad swipe with its momentum tail switches once. Pinch-zoom (ctrl+wheel) and mostly horizontal swipes are ignored
- The menu's controls legend shows `1–7 or Mouse wheel` (EN/RU)

## Version 0.4.28 (2026-11-04)

### 🛡️ Spawn Shield
- Spec: `docs/plans/2026-11-04-spawn-shield-spec.md`. A fighter brought back after a death gets `spawnShieldUntil = now + 2000` (`systems/spawnShield.ts`, granted in the respawn branch of `physics.ts`). While it lasts `applyDamage` ignores the hit completely (no HP/armor loss, knockback, railgun wound or damage number); falling out of the map (`amount >= 9999`) still kills. Any shot (`fireWeapon` spending ammo) ends it at once. No shield on the first spawn or a Hunger Games round restart
- Bots: `pickTarget` prefers a visible enemy that can be hurt over a nearer shielded one, and `aimAndFire` holds fire at a shielded target while the reaction time runs (not tied to the planned end, so a shielded player who shoots gets an answer soon)
- Online: the field travels in snapshots as is; `toLocalClock` shifts it to the client's clock. Render: `render/spawnShieldBlink.ts` flickers the player container between alpha 0.35 and 0.85 every 120 ms
- Bot benchmark: the 2 s shield costs about 5% of kills (20 Deathmatch seeds: average 8.4 → 8.0, single seeds 4–11), so the Deathmatch floor is 4 kills a minute instead of 6

## Version 0.4.27 (2026-11-04)

### 🎯 Railgun and Armor Slivers
- Armor absorbs `min(armor, dmg × 0.66)`, so hits left fractional leftovers like 0.3 while the HUD showed `Math.round(armor)` = 0; the railgun then wounded a fighter who seemed to have no armor. Armor below 1 now counts as none: one shared helper (`systems/armor.ts`: `hasArmor`, `absorbArmor`) clears any leftover below 1 to 0 right after armor absorbs a hit, and `shouldWound` checks `hasArmor` (armor ≥ 1). The damage maths moved out of `combat.ts` into the helper

### 🪝 Hook Reels, Jetpack Rests
- While the grapple is attached, W/Space only reel in: the jetpack does not fire (no thrust, no flame, `jetpackOn` false, no fuel spent) and the tank refills the whole time the hook is attached, even while W is held (before, a reeling player also thrust and burned fuel). `movement.ts` computes `flying = input.isFlying && !p.grapple.active` once and uses it for thrust, `jetpackOn`, air strafe and recharge, so the rule is shared by offline play, the server, client prediction and bots

## Version 0.4.26 (2026-11-04)

### 🛡️ Account Hardening
- Spec: `docs/plans/2026-11-04-account-hardening-spec.md`. **Owner step before merging:** run `supabase/migrations/20261105000000_account_hardening.sql` in the Supabase SQL Editor (`docs/supabase-setup.md`, last section)
- Lost sessions: a device-owner marker (`accountOwner`, `src/account/deviceOwner.ts`) is written when a login completes and removed on logout. A start-up that finds no usable session while the marker names an account keeps the local progress as that account's pending progress (`pendingStore`) and leaves a clean guest; a genuine guest (no marker) is never touched, and an offline start with a known session stays logged in as before. `completeLogin` also sets a previous owner's progress aside before another account logs in. While logged in, Supabase `SIGNED_OUT` (`AccountApi.onSessionEnded`, `accountSession.ts`) runs the logout steps without a second server sign-out
- Log in: when the nickname cannot be read after a successful sign-in, the nickname from the sign-up metadata is used; without one the fresh session is ended again (`signOut({ scope: 'local' })`, or removed from storage) before the error, so a reload cannot log the player in silently
- Start while accounts load: the button waits (busy) up to 3 s for the start-up; logged in → account nickname, guest → taken-name check, still loading → starts with a warning. A Start waiting when a restored login re-creates the screen carries over to the new screen
- Nickname whitelist for new names (sign-up and guest names): A-Z, a-z, А-Я, а-я, Ё, ё, digits, space, `_`, `-`, no Latin+Cyrillic mix. Log-in keeps the 0.4.22 rules (`validateExistingNickname`) so existing accounts still work; keys and e-mails are unchanged. The sign-up trigger repeats the whitelist (contract test extended). A broken guest name blocks Start with a hint under the name field (EN/RU)
- The account e-mail is locked: a `before update of email on auth.users` trigger (`prevent_email_change`) rejects any change, so nobody can move their account onto another nickname's address
- Account windows (`useModalLayer`): the page behind the account window and the logout question is `inert`; Esc and focus return are shared. The account links are disabled while Start is busy, a name check that answers while a window is open never launches the match, and the window is keyed on its request. A login / logout refused because an earlier one is still finishing says so (new `AccountError` code `busy`) instead of "no connection"

## Version 0.4.25 (2026-11-04)

### 🏆 Tournaments
- A knockout of 1-on-1 duels for up to 8 players (spec: `docs/plans/2026-11-04-tournament-spec.md`, plan: `docs/plans/2026-11-04-tournament-plan.md`, owner setup: `docs/supabase-setup.md`, "Tournaments"). New menu button **Tournaments**: the public list of open tournaments (sign up, or watch a running one), **+ Create tournament** and joining by a friend's link (`?tournament=<id>`). Guests may play with just a nickname; a logged-in player's account nickname is used. The button appears only when the build has the Supabase settings
- Lobby and start: 8 seat tiles ("free → bot"), a rules line, Copy link, and Start for the creator. Every signed-up browser sends a lobby heartbeat (`lobby_seen`, every 15 s); if the creator's tab has been silent for 60 s, Start goes to the earliest-joined player who is still present (the server checks the same rule, `start_tournament`). At least 2 humans are needed; the bracket has 4 places for 2–4 humans and 8 for 5–8, seats are shuffled at start and empty places become bots. If the creator leaves before the start the role passes to the earliest sign-up; an unstarted lobby expires after 30 minutes (the screen then says so instead of offering Start) and a finished tournament stays listed for 10 minutes
- Matches: all matches of a round run in parallel, and a node starts as soon as both of its feeder matches are done. Bot vs bot is decided at once by a coin flip. Human vs bot is hosted by the human's browser. Human vs human: the lower human seat hosts the match room and publishes its PeerJS id, the other browser joins by itself (no link to paste). Your part runs by itself on every tournament screen (list, bracket, watch): the autopilot (`components/tournament/autopilot/`) starts your duel when it is ready and tells the server you are there (`match_seen` every 10 s). A ready match is closed by walkover once a side has sent no heartbeat for 60 s: that side loses (both silent: a coin flip). Any browser can call `resolve_stale`, so a bracket never waits for a player who left. A match still open 25 minutes after it became ready (`ready_at`) is closed too, by the same stale-side rule and by a coin flip when both sides are still there (sudden death has no cap of its own). Escape during an unfinished duel asks first ("Press Esc again to forfeit the match"); a second Escape within 2 s forfeits: no more heartbeat, so the opponent wins by the 60 s rule. A guest whose link drops stays in the duel with a "Reconnecting…" overlay and dials the host again for up to 60 s, keeping its score; after that it counts as absent. The host drops a guest that sent no input for 8 s (`RoomConfig.idleKickMs`, duel rooms only), so a reloaded guest gets its seat back. The match host reports the result (no anti-cheat in this version); the result is queued and retried every 5 s until the server takes it, even after the duel screen closed
- The duel (`GameMode.DUEL`, tournament-only, not in the mode menu): first to 10 kills, a 10-minute cap (the leader wins; a tie goes to the next kill, sudden death, and so does a 10:10 after a mutual kill at 9:9), no auto-restart (`RoomConfig.restartMatches` and `RoomConfig.bots`, both optional, so the other modes are unchanged). Both fighters spawn and respawn with the same loadout: machine gun, shotgun, railgun, rocket launcher, grenade launcher, smoke launcher and chainsaw, each with its normal ammo, no plasma (`systems/duelRules.ts`). The HUD shows up to 7 weapon slots and "Sudden death" instead of a stuck 0:00. The duel end screen reads "Back to bracket" instead of "Next match"; Escape on it goes back to the bracket
- New map **The Pit** (`MapId.PIT`, `data/pitMap.ts`, `render/scene/themes/pitTheme.ts`): a closed 2600 × 1400 box, mirrored left to right, a tower of ledges on each side with a spawn at its foot, stacked platforms in the middle with health, armor and ammo pickups only (no weapons), two high ledges for jetpack play. Bot waypoints in `level.ts`. Two in-world poster places `pit.wall-poster-a` and `pit.wall-poster-b` (300×250) in `public/ads.json` and on the ad settings page; house posters fill them until the owner adds codes
- Bracket screen: quarterfinals, semifinals, final, trophy; the winner highlighted and the loser crossed out, a LIVE tag on running matches (live scores are on the watch screen's strip), a walkover marked as such, your own match outlined, and a banner about your part. It shows between your matches: the duel returns to it when it ends
- Watching: a new spectator role in the room host (`WATCH` / `WATCHING` messages, `SpectatorSession`). A spectator receives snapshots and events, has no body and no input and takes no player place; at most `SPECTATOR_CAP` (6) per match, a full match answers `spectators_full`; only rooms that allow it (`RoomConfig.spectators`, set for tournament duels) accept `WATCH`. The split screen (`components/tournament/watch/*`) gives every watched match its own Pixi application and game state: 1 match fills the screen, 2 split in halves, 3–4 make a 2×2 grid; click a tile to expand it and click again to go back; only the focused tile plays sound; a strip on top shows the live scores and lets you tick which matches to watch (up to 4). Small tiles draw no ads; an expanded tile shows the Pit posters. A tile whose host goes silent gives up after 5 s, and a tile whose host left is retried automatically; every tile animates its fighters with its own memory; phones show one match at a time and switch by swipe. While your own match is being set up, the watch screen says "Your match is starting…"
- Achievements (awarded on each player's own client from the finished bracket, `tournament/awardTournament.ts`): `tournament_champion` (legendary), `tournament_finalist` (epic), `tournament_flawless` (rare, a played 10:0 win). Champion and Finalist need at least one played win, a walkover never counts. A walkover gives no match XP either, because XP is only paid when a duel really ends. Names stay English, like the other achievements; the usual unlock toast also shows on the bracket
- Supabase (`supabase/migrations/20261104000000_tournaments.sql`, tests in `supabase/tests/tournaments.test.sql`, run by `bash scripts/test-sql.sh` against a throwaway local Postgres): tables `tournaments`, `tournament_seats` and `tournament_matches` with row level security and read-only grants, plus `tournament_presence` (the fighters' heartbeats, not readable by browsers); every write is a `security definer` RPC (`create_tournament`, `join_tournament`, `leave_tournament`, `lobby_seen`, `start_tournament`, `match_seen`, `publish_host`, `report_result`, `resolve_stale`; the internal bracket step is `tournament_settle`), one transaction per bracket step, so browsers never race each other. A joining player gets a random 32-byte seat secret once (only its SHA-256 is stored; the browser keeps it in `localStorage`, or in memory when that is unavailable) and every later write must show it. Realtime carries only `tournaments` and `tournament_matches`; **`tournament_seats` and `tournament_presence` are deliberately not published**: every seat change bumps `tournaments.updated_at` so the lobby reloads, heartbeats never touch a published row (so they do not reload every watching browser), and an open lobby is re-read every 15 s for the presence it shows. The feed falls back to polling every 5 s if Realtime is unavailable. Creating and joining have no rate limit in this version
- The old Node server does not accept `SERVER_MODE=DUEL`: the duel is tournament-only (`server/src/config.ts`)
- **Owner run is the merge gate** (merging is the release, production already has the Supabase settings, so the Tournaments button appears as soon as it deploys, and there is no preview site): run the migration in the Supabase SQL Editor (safe to run again, also over an earlier version), check Realtime, then play the check list locally (`npm run dev` with the production Supabase values in `.env.local`), and only then merge. Step by step: `docs/supabase-setup.md`, "Tournaments"

## Version 0.4.24 (2026-11-04)

### 🌫️ Smoke Launcher Picture
- The smoke launcher had no picture of its own: on the map it was drawn from a few grey shapes (`render/smokeLauncherPickup.ts`), which read as an unclear blob next to the rendered weapon sprites; fighters held the green grenade launcher; the HUD used a flat cartoon SVG
- New pictures made from the grenade launcher render (`granat.png`): the body in gunmetal grey, the coloured grenades in the drum turned into white smoke canisters. `assets/items/smoke_launcher.png` (with a smoke puff at the muzzle) lies on the map; `assets/hud/smoke_launcher.png` (240×103, cropped exactly like `hud/grenade_launcher.png`, so the grip points still fit) is held by fighters and shown in the HUD
- `withSharedPictures` still lends the grenade launcher's pictures, now for the map sprite too, if the smoke launcher's own fail to load. Removed `smokeLauncherPickup.ts` and `hud/smoke_launcher.svg`; asset bundle bumped to `game-assets-v14`

## Version 0.4.23 (2026-11-04)

### 🪝 Jetpack Refills on the Hook
- The jetpack tank refilled only on the ground (`isGrounded`), so hanging on your own hook left it empty. It now also refills while the grapple is attached (`grapple.active`), at the same `JETPACK_RECHARGE` rate, and still not while thrusting (`movement.ts`). The rule lives in the shared Force Pipeline, so it applies offline, online and to bots alike

## Version 0.4.22 (2026-11-03)

### 🔒 Accounts and Profile
- Nickname + password accounts on Supabase (spec: `docs/plans/2026-11-03-accounts-profile-spec.md`, owner setup: `docs/supabase-setup.md`). A nickname is an account; no email and no password recovery (the sign-up form says so). Supabase email+password auth with "Confirm email" off: the nickname is turned into a never-mailed address (`nicknameToEmail`, lower-cased and hex-encoded at a reserved domain), so Supabase's unique email makes the nickname unique, case-insensitively. A database trigger repeats the nickname rules, so the public anon key alone cannot register a bad or look-alike name (`supabase/migrations/20261103000000_accounts.sql`, `src/account/nicknameEmailContract.test.ts` keeps the SQL and the browser rules in step)
- Nickname rules (`src/account/nickname.ts`): 3–12 characters, Latin or Cyrillic letters, digits, `_`, `-` and single inner spaces, trimmed; Latin and Cyrillic letters cannot be mixed in one nickname (no `Alex` with a Cyrillic `А`); `Anonymous` and `Bot <n>` are reserved; password at least `PASSWORD_MIN` (6) characters
- Setup screen (`components/setup/account/*`): a guest sees `🔒 Protect nickname with a password · Log in` under the name field, opening a modal with New account and Log in tabs (the nickname is taken from the name field; inline errors for a taken nickname, wrong nickname or password, a weak password, too many attempts and no connection). A logged-in player gets a locked name plate `Alex 🔒 account` with a `Profile →` link; the name changes only by logging out. A guest who types a taken name is stopped on Start with "This name is taken. If it's your account, enter the password" and the modal opens on Log in; if the check cannot reach the service the guest is let through. When logged in, the account nickname is the name sent when joining an online game
- What syncs (`src/account/sync.ts`, `snapshot.ts`): achievements (progress, unlocked, unlock time), fighter XP (so unlocked parts) and the fighter's whole look (build, preset and body colours, as one value with a `savedAt` that moves only when the look really changes). The merge never lowers anything: per achievement the higher progress, unlocked if either side is, the earliest unlock time; XP the higher of the two; the look the most recently changed one. It runs on sign-up, log in, app start while logged in (pull), and on every push
- Push: after a match, an achievement unlock and a saved build (`usePushTriggers`, `progressEvents.ts`), debounced by 2 s so a burst of unlocks is one request; fetch, merge, upsert. A failed push stays dirty and is retried on the next push, on app start and when the browser comes back online. `localStorage` is still the working copy the game reads and writes, so offline play, a Supabase outage or a missing connection never stop a match from starting
- Log out: confirm, one last push, then the device becomes a clean guest (local achievements, XP, look and name are cleared; the cloud copy is untouched). If that push fails the unsent progress is kept on the device under that account's id (`pendingStore.ts`) and pushed the next time the same account logs in here; it is never given to another account or merged into a guest, so logging out never loses progress
- Profile screen (`components/profile/*`, new, full screen): nickname, title of the unlocked achievement with the most XP, fighter level and a bar to the next one, tiles with achievements N/17 and achievement XP, filter chips (All, Combat, Movement, Modes, Collecting, Special; every achievement definition now has a `category`) and a grid of all 17 achievements, unlocked ones in colour with their reward and locked ones greyed with a progress bar and `progress / max`, border by rarity. Veteran shows hours (`2 / 10 h`), King of the Hill shows seconds (`123 / 500 s`) (`achievementProgress.ts`). Logged in: a "saved in your account" marker and Log out; guest: the same screen from local data with a "Protect your nickname" call to action. The main menu header gets one button: `Profile`, or the nickname with a 🔒 when logged in. Names and descriptions of achievements stay English, as in the HUD; the in-match panel and toast are unchanged
- Guest play is unchanged: nobody is ever forced to register. If the build has no Supabase settings, every account control is hidden and the game is guest-only, while the Profile screen still works from local data. `@supabase/supabase-js` is loaded on demand (`loadAccountApi.ts`), so it stays out of the first bundle
- Keep-alive: a free Supabase project pauses after 7 days without requests, which would stop log in, sync and the taken-name check (not the game). The scheduled workflow `.github/workflows/supabase-keepalive.yml` calls `nickname_taken` with the public key every 3 days and warns (without failing) when the variables are not set
- Strings EN + RU in `src/i18n/accountStrings.ts`
- **Owner setup needed before accounts appear**: create a free Supabase project, turn "Confirm email" off, run the SQL migration, and add the GitHub Actions **variables** `SUPABASE_URL` and `SUPABASE_ANON_KEY` (`deploy.yml` passes them to the build as `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`; locally use a git-ignored `.env.local`, see `.env.example`). Until both are set the released game shows no account UI. Step by step: `docs/supabase-setup.md`

## Version 0.4.21 (2026-11-03)

### 📜 Ad Settings Page Scrolls
- The ad settings page (`#ads-admin`) could not be scrolled: the game turns page scrolling off (`body { overflow: hidden }` in `index.html`), so on a laptop only the first of the 11 ad places was reachable. The page's `<main>` is now its own scroll container (`h-screen overflow-y-auto`); the game itself is unchanged. Owner-only page, so no player patch note

## Version 0.4.20 (2026-11-03)

### 🦵 Railgun Wound
- A railgun beam on a fighter with any armor (> 0) no longer kills (spec: `docs/plans/2026-11-03-railgun-wound-spec.md`): armor drops to 0, health becomes min(health, `WOUND_HEALTH` = 10) and the fighter loses the back leg (`Entity.wound = { by: shooterId }`, `systems/wound.ts`). A beam on an unarmored fighter still kills, including a wounded one (the wound burned the armor). A wounded fighter who picks up armor and is beamed again is wounded again: armor 0, health min(·, 10), the bleed credited to the newest shooter, no second leg thrown. Only the railgun wounds; the Hunger round-start shield still blocks the beam
- Bleeding: −`BLEED_HP_PER_S` (1) HP per second, applied per tick (`systems/bleeding.ts`, after the players loop in `updatePhysics`) as plain health loss: no armor, knockback, Hold the Flag bonus or damage number. Paused once the Hunger round is decided (and stops with the match). Any medkit (+25 HP as before) gives the leg back and stops it; death and respawn clear the wound
- Kill credit (`killCredit`): a wounded fighter who bleeds out, or dies with no other player as the killer (own splash, falling off the map, the Hunger zone), is a railgun kill by the shooter: score, kill-feed line with Railgun, Gun Game progress and the railgun achievement, whatever the shooter holds now. Kills by anyone else count as before. A bled-out body slumps (`fall`)
- Without the leg: ground speed is `PRONE_SPEED` (~60 px/s, a quarter of a run) in `applyMovement`, so the host and online client prediction agree; jump, jetpack, grapple, crouch, lying down, shooting and carrying a flag are unchanged. `wound` travels in the snapshot
- Look: a `LIMB` event throws a torn back leg along the beam with a blood burst at the hip (`launchLimb`, `addLimb`); the wounded fighter is drawn with one leg and a bloody stump, hops on one leg while moving on the ground and drips blood from the stump (one drop per 150 ms, client-side, none while hidden in smoke); a wounded fighter's corpse (`DEATH` with `oneLeg`) has one leg whatever killed them
- HUD: a pulsing red blood drop right after the HP digits while bleeding, on desktop and on the phone top bar (`BleedingDrop`, `hud.bleeding` label)
- Bots: a wounded flag carrier now also detours for a medkit, and route planning for a wounded bot uses the hop speed, so long walks cost more and jetpack and hook win

## Version 0.4.19 (2026-11-03)

### 💨 Smoke Launcher
- New weapon `SMOKE_LAUNCHER`: "the same grenade launcher, only smoke" (spec: `docs/plans/2026-11-03-smoke-grenade-spec.md`). A round flies like a grenade and bursts on a wall, floor or fighter, or when the fuse runs out; a direct hit takes 1 HP with no knockback and no blast. Damage 1, ammo 4 (max 8), fire rate 1500 ms, colour grey (`#9ca3af`); fighters hold it with the grenade launcher's picture
- The burst leaves a cloud (`systems/smoke.ts`): radius 110 px (~3 fighter heights across), 10 s with the last 2 s fading (it shrinks to nothing), at most 12 at once (the oldest goes first). Clouds live in `GameState.smokes`, are created and expired by the simulation only and are synced in snapshots (`smokes` in the protocol; the client shifts `bornAt` / `endsAt` onto its own clock). Bullets, rockets and beams still pass through smoke
- Bots cannot see a fighter inside a cloud or behind one (a bot standing in smoke still sees out); they do not know where such a fighter is, chase the last-seen spot (forgotten after 10 s, or once that fighter dies), look around it for 3 s (surfaces within 300 px), and spot them again once they step out. With nobody in sight, a bot heads for an enemy smoke does not hide before one it does. Hidden fighters no longer steer bot aim or retreat. Bots never pick up or fire the smoke launcher
- Renderer: the cloud is drawn above fighters; another fighter inside is hidden whole (body, grapple rope, carried flag, jetpack flame and its trail), and your own fighter shows as an outline. Offline and online alike
- One pickup in every layout except Gun Game (it cannot score kills, so it stays off the ladder): `weapon_smoke` on the default Deathmatch and CTF maps, `tun_smoke` (Tunnels), `htf_smoke`, `inf_smoke`, `hg_smoke`; each floats just above a platform and respawns like other weapons

## Version 0.4.18 (2026-11-03)

### 🐛 Fixes
- Online respawn: the client does not predict while dead, so its own Matter body stayed where the player died. On respawn the snapshot moved `local.pos` to the spawn point, but the next prediction step read the stale body back and the client played on from the death spot, while the server (and everyone else) had the player at the spawn point; the server's shots came from there. Every snap reset by `LocalPrediction.snapTo` was undone the same way. `ClientSession.predict` now pushes the local player into its body before stepping (`clientRespawn.test.ts`)

## Version 0.4.17 (2026-11-03)

### 🚀 Rockets
- A rocket now flies straight for its first 0.5 s (`ROCKET_MOTOR_TICKS` = 60 ticks, ~720 px) and only then starts to drop as before (+0.1 px/tick²). Before, it dropped from the first tick: 180 px lower after 720 px of flight. The age comes from `life` in `moveProjectile`, so clients extrapolating between snapshots follow the same path

## Version 0.4.16 (2026-11-03)

### 🐛 Fixes
- The invite banner of a browser-hosted game stayed on screen for the whole match with no way to close it. It now has a × button (`InviteBanner` `onClose`), and while a link exists a link button joins sound and achievements in the top-right (`HudButtons` `invite`, also on the phone top bar) to hide or show it again. Open by default; the state lives in `GameHud`

## Version 0.4.15 (2026-11-03)

### 🪖 Lying Down
- Hold Z, or push the touch move stick down to its edge (≥ 85 % and mostly downward), to lie down on the ground (spec: `docs/plans/2026-11-03-prone-spec.md`). Ctrl was the first choice; Ctrl+W closes the tab and pages cannot block it
- Lying: hitbox 26 px tall (crouch 45, standing 72), crawl speed `PRONE_SPEED` 0.18 (~60 px/s), shots leave 12 px above the feet and only forward: the aim is clamped to ±30° on the side it points to (`clampProneAim` / `clampProneAngle`, used by the simulation, client prediction, the drawn aim and the touch aim line). Jump / jetpack stands up first; never in the air; bots never lie down
- `systems/stance.ts` owns stand / crouch / lie heights and the muzzle height for the simulation, the host and prediction; `Entity.isProne` is optional (older hosts never set it), the host accepts `KeyZ`
- New `prone` pose (body along the ground, legs behind, head and gun forward, a small crawl cycle); the menu's key legend lists S (crouch) and Z (lie down)

## Version 0.4.14 (2026-11-03)

### 🐛 Fixes
- Online, projectiles appeared ahead of the gun: a client first sees a projectile a snapshot or more after it was fired (≈18–20 px per tick × round trip + up to 33 ms between snapshots), and other fighters are drawn `INTERP_DELAY_MS` (100 ms) in the past. `net/projectileCatchUp.ts` now draws each new projectile from its shooter's `shotOrigin` as seen on this screen and closes the gap linearly over 12 ticks (0.1 s); purely visual, the server still decides hits. Projectiles more than 400 px from their shooter's gun when first seen (in flight when you joined) are left alone
## Version 0.4.13 (2026-11-03)

### 📱 Phone HUD and Touch Controls
- Touch devices get their own HUD (`components/hud/mobile/*`, spec: `docs/plans/2026-11-03-mobile-hud-spec.md`, mockup D on the Mobile HUD canvas) instead of the desktop pieces, which are sized in fixed pixels and overlapped on a ~640 × 290 landscape phone (the old jetpack / hook buttons sat 230 px up and left the screen)
- Top bar 28 px, see-through, hazard hairline: health / armor / fuel with 12 px icons, clock and place (`#3 of 4`) or blue : red score, sound and achievements; objective line and a 3-line kill feed under it
- Twin sticks (`game/input/sticks.ts`, `game/input/touchSticks.ts`, per-finger by touch id, `touchcancel` handled): left = move keys (up = `KeyW` jump / jetpack), right = aim from the fighter's centre 300 units along the stick, fire only at the edge (≥ 85 % of a 64 px radius, dashed circle on the stick marks it; the move stick is 50 px), the shown aim glides after the stick (70 ms time constant, shortest way round), a centred stick keeps the last aim; dashed aim line in window pixels (`render/aimLine.ts`, `worldToScreen` in `render/viewport.ts`). The sticks only produce keys / aim / fire, so the host and protocol are unchanged
- Walk and run on the move stick: inside the dashed circle (< 85 %) it also presses a new `Walk` key, which on the ground scales the move input by `WALK_INPUT` = 0.5 (~120 px/s, keyboard always runs, air control stays full; `Walk` added to the host's allowed keys). New `walk` animation state picked from ground speed (0.5–3 per frame; run ≥ 3), so remote fighters show it too: stride 7 instead of 11, feet lifted 3.5 instead of 7, smaller hip bob, lean and head bob (`fighterPose.ts`, `fighterAnimator.ts`); no step dust while walking
- Carried weapons as a tappable row above the aim stick (shared `selectWeapon` with keys 1–6); hook button left of the stick; the jetpack button is gone
- Hint for the first 3 matches on a device, 6 s (`touchHintMatches` in localStorage)
- Menu and character setup on screens up to 500 px tall (a phone held sideways) fit one screen: the menu becomes three compact columns (mode names, preview + one-line description, map / play / create / join; tagline, rules and keyboard legend hidden), setup becomes preview + preset on the left and name, part tabs (tiles scroll inside) and Start on the right. They were one column 7 and 6 screens tall with desktop-size titles, since a sideways phone is wider than the `sm` breakpoint
- Full screen on touch devices (`components/fullscreen.ts`): Start match requests it (`navigationUI: 'hide'`) and a landscape lock, the top bar has a toggle (follows `fullscreenchange`, so it also brings it back after a swipe), and `App` leaves it when the menu shows. Failures are logged; iPhones have no page full screen, so nothing happens there. `isTouchDevice` moved here from `GameCanvas`
- Menu and setup are sized with `.h-viewport` (100vh, then 100dvh) instead of `h-screen`: on a phone 100vh is the height without the browser bar, and with `body { overflow: hidden }` the bottom (Start match) sat under the bar and could not be reached
- Overlays shrink on screens up to 500 px tall (Tailwind screen `phone`): death screen, match results (scrolls), Hunger Games and Gun Game panels move under the top bar, flag banner, invite

## Version 0.4.12 (2026-11-03)

### 💀 Deaths
- A death is a jointed ragdoll now (verlet points, links and joint limits; `systems/ragdoll/*`, spec: `docs/plans/2026-11-02-death-ragdoll-spec.md`) drawn with the fighter's own build (`render/ragdoll/*`), instead of 6 loose pieces. It lands, slides and slips off platforms; a body lies 3.5 s and fades 1 s, gib pieces 2 s + 1 s; at most 12 corpses
- The kind of death follows the killing hit (`systems/deathKind.ts`): machine gun, plasma, zone and falls → falls; shotgun within 120 units → thrown; rocket or grenade direct hit or overkill ≥ 30 → torn apart, otherwise thrown; railgun → cut in two; chainsaw → torn apart. The `DEATH` event carries the kind, the hit origin, the victim velocity, facing and weapon; older hosts fall back to a fall
- Later explosions push lying corpses (and make them hop); the dropped gun falls on its own
- Corpses fall at the rate living fighters really fall (`CORPSE_GRAVITY` = GRAVITY × 60 / tick rate = 0.18 per tick², `ragdoll/corpseStep.ts`), so a fighter killed in mid-air keeps falling the same way
- Tuning in the game against the approved mockup: launch speeds scale by √(corpse gravity / mockup gravity), so arcs and spin match the mockup in fighter heights (played ~1.8× faster); throw and gib power lowered to the mockup's arcs (12 and 8, the mockup's power faded with distance to the blast); a splash kill (rocket or grenade blast) throws each point away from the blast at full strength however close it went off, a shot shoves the whole body (falls onto its back): the `DEATH` event always carries `blast` (true for a splash, false for a shot or any other cause), only events from older hosts lack it and decide by the distance of the hit; a launch or a later blast push faster than the step's cap is slowed as a whole; the machine-gun fall straightens the knees so the body more often ends flat on its back; cut legs bend at the knees when drawn (no boots through the floor)
- A rocket that hits a fighter and finishes them with its own blast counts as a direct hit (torn apart, not thrown); that blast does not push the fresh gib a second time (`ragdoll/corpsePush.ts` skips corpses born this tick)
- A corpse from a host with an unknown `weapon` drops no gun instead of breaking the drawing
- Each client simulates its own corpses from the event, the server never does; 8 deaths at once keep 120 fps at 1512 × 700
- A corpse collides only with the platforms within reach of its body this tick (same motion, ~5× cheaper: 12 corpses on the Deathmatch map 0.63 → 0.13 ms per tick), and a body lying still is not redrawn

## Version 0.4.11 (2026-11-03)

### 🤖 Bots
- Free-for-all bots (Deathmatch, Gun Game, Hunger Games) each wear a different skin preset, shuffled per match with no repeats until all 11 are used, plus a random flame, torso pattern and shoulder badge (`build/botLooks.ts`, spec: `docs/plans/2026-11-03-ffa-bot-looks-spec.md`). They used to be identical blue Marines. Team-mode bots stay red/blue

## Version 0.4.10 (2026-11-02)

### 🐛 Fixes
- House posters lay out their texts with `textRow` (`render/scene/textRow.ts`): each text starts after the measured end of the previous one and the row shrinks to fit. The fixed x positions overlapped because Big Shoulders has no Cyrillic and the Fira fallback is wider ("ПОЧИНИМ ЗА ЧАС" ran over "ДОК 4 · КРУГЛОСУТОЧНО")
- Character preview on phones: the 360 px canvas stood 74 px above the bottom of a 300 px panel, so its top (the helmet) was cut. The canvas is now 290 px (the tallest build plus a little air) and shrinks to the room above the platform; at ≥ 1080 px tall it is drawn exactly as before

## Version 0.4.9 (2026-11-02)

### 💥 Explosions
- New blast composition (`systems/explosionFx.ts`, spec: `docs/plans/2026-11-02-match-feel-spec.md`, part 3): a bigger flash, a core fireball plus 3 offset billows (lumpy, not a disc), the ring, 10 hot debris chunks flung mostly upward that cool from ember orange to dark and drop smoke puffs behind them (trails), 10 embers, a 7-puff smoke cloud that lives ~1.5 s, 3 light smoke puffs
- New particle kinds `debris` and `soot`; soot is warm grey rather than black so it reads on the dark maps, and it counts against the particle budget
- The `EFFECT` event carries an optional `size`: the blast radius / 150, × 0.85 for a grenade (cosmetic only; damage and radius unchanged)
- Camera shake for the local player (`render/screenShake.ts`): up to 14 world units at the blast, falling off with distance to nothing at 900; a new blast never weakens a running shake. The renderer already jittered the world by `shakeIntensity`, which nothing fed until now
- 3 volleys of 10 blasts keep 120 fps at 1512 × 700

## Version 0.4.8 (2026-11-02)

### 🚩 Objective Banners
- Team modes show a big team-coloured banner under the score when an objective changes hands (spec: `docs/plans/2026-11-02-match-feel-spec.md`, part 2): CTF flag grabbed / lost (carrier died, the flag goes home) / returned / captured, Hold the Flag taken / lost (holder died or threw it), Infiltration intel grabbed / dropped / extracted; EN and RU
- The simulation emits a new `FLAG` game event (`systems/flagEvents.ts`) where a flag changes hands, so online clients get it with the other events and no protocol change
- The banner (`hud/FlagBanner.tsx`, text in `hud/flagBannerText.ts`) drops in, holds and fades in 2.6 s (CSS `hb-banner`, fade only with reduced motion); a newer event replaces it at once

## Version 0.4.7 (2026-11-02)

### 🛠️ Setup Screen
- From 1024 px wide the character screen fits the window: the page no longer scrolls, the part tiles scroll inside their panel and Back / Start stay at the bottom (a 14" MacBook window is ~860 px tall; the page was ~1226 px)
- In a desktop window up to 960 px tall (new Tailwind screen `short`) the title, gaps, name field, tile pictures and buttons are a bit smaller
- The tile panel opens each tab at its first slot and ignores scroll anchoring, so pictures that load late do not shift it
- Phones keep the old layout with one page scroll

## Version 0.4.6 (2026-11-02)

### 🎥 Camera
- The camera shows a fixed slice of the world, about 1600 × 900 units, scaled to fill the window (spec: `docs/plans/2026-11-02-match-feel-spec.md`, part 1); before, the world was drawn 1:1 and a bigger window saw more of the map
- A window that is not 16:9 shows the extra width or height instead of cutting the picture; on phones the zoom never drops below 0.6, so fighters stay readable
- Backdrop, world and post effects sit in one scaled container (`render/viewport.ts`); the cursor stays in window pixels; mouse and touch aim are converted through the same viewport offline and online
- Real ad banners (DOM overlay) are scaled with the canvas and stay on their posters

## Version 0.4.5 (2026-11-02)

### 🎬 Menu Mode Previews
- The six mode previews are drawn live by the match renderer instead of HTML/CSS schematics (spec: `docs/plans/2026-11-02-mode-previews-spec.md`): station / mine / arena backdrop and platform art without ads, real fighters ("You" in the player's own build), flags, intel, projectiles, railgun beams, blasts, ragdolls and the Hunger Games zone
- A director plays a per-mode script (keyframes, aims, shots, deaths, weapon switches, carried flags, props, zone) into a `GameState` at the physics tick rate; loops are 5–8 s and seamless
- Texts (scores, bases, extraction, Gun Game ladder, "You") stay translatable; one Pixi app serves every preview for the page life and pauses off-screen or in a hidden tab; reduced motion gets a still frame; no WebGL → the old schematic scene
- Baked scene textures are now owned per scene (`bakeScene`), so the preview and the match can never free each other's art; `createThemedScene` can skip ad places; the preview leaves no scorch marks for the next match

## Version 0.4.4 (2026-11-02)

### 🐛 Fixes
- Missing art after match → menu → match (and in any canvas that outlives another one): Pixi 8.14.3's `Batcher.destroy()` hands back to its page-wide batch pool every batch in its array, including the ones `begin()` had already returned on an earlier frame and that another live renderer may have taken since. Those batches end up in the pool twice, two batchers share one batch, and the live renderer draws with a dead renderer's geometry: `glDrawElements: Insufficient buffer size`, then `Cannot read properties of null (reading 'instanceCount')`, missing or black art until a reload. `src/game/render/batchPoolFix.ts` cuts the array to the batches the batcher still owns before Pixi's destroy runs (Pixi 8.22 does the same itself); `destroyApp()` installs it. Unit tests cover the patch

## Version 0.4.3 (2026-11-02)

### 🧩 Fighter Builder
- The fighter is built from parts (spec: `docs/plans/2026-11-02-fighter-builder-spec.md`); any part combines with any other:
  - Helmet: round, robot box (keeps its short antenna), glass dome (a bubble on a collar with a cartoon face in the head color), angular trooper helmet
  - Visor: strip, full glass, slit, T-shape, two eyes; each visor adapts to the helmet (on the robot box the strip stays a solid glowing panel); the visor glow is its own color
  - Ears, horns and antennae: none, cat, two antennae, wolf, bunny, round, little horns, ram horns, lamp antenna (blinks when firing), crest
  - Tail: none, cat (long S-curve, tip up), tentacle (thin and wavy with a glowing tip), lizard (tapering, spikes on top), mechanical (metal links with a light at the tip); the old straight stick tail is gone
  - Jetpack body: pack, twin tanks, rocket, wings (folded on the ground, open in flight), scrap; twin tanks and scrap burn two flames
  - Flame color: fire, blue, toxic green, purple, white
  - Torso pattern: none, chest band, racing stripes, hazard band, camo, split; the pattern has its own color
  - Shoulder badge on the front shoulder pad, in the pattern color: none, chevron, a number (0–99), an emblem (skull, star or bolt)
- Tails, floppy ears, the lamp and the wings move on critically damped springs driven by the fighter's speed, state and last shot, so they react to running, jumping and jetpack flight without jitter
- The 11 skins are now presets: a ready build plus palette made of free parts; picking one replaces the whole build, then every part can be changed ("(changed)" shows under the preset name)
- A returning player's saved skin and colors turn into the matching preset build on first load, so nobody loses their look

### 📈 Levels and Unlocks
- Finishing a match while still in it gives 20 XP; winning it (first place, winning team, last one standing, Gun Game winner) gives 30 more; matches against bots count, leaving early gives nothing, and joining during a results screen pays nothing
- Level = 1 + floor(XP / 50); part *k* of the 30-item unlock order opens at level *k* + 1, so everything is open at level 31 (1,500 XP); achievements keep their own XP and open no parts
- The results screen, the Hunger Games round result and the Gun Game winner block show the XP gained, the new level and the part it opened, with its slot
- Progress is saved in the browser; each unlock records what opened it (today always `level`) so purchases can be added later

### 🛠️ Setup Screen
- Tabs with picture tiles: Head (helmet, visor, ears, visor glow), Body (tail, pattern, badge), Jetpack (body, flame), Colors (the body colors plus the pattern color)
- The chosen tile has a hazard-yellow border; locked tiles are dimmed with a lock and "Lvl N"; an XP bar under the preview shows the level and the XP to the next part
- The preview keeps a fixed height

### 🌐 Online and Ragdolls
- The join request carries the build (part ids, badge number, visor and pattern colors); the host checks every id against the known lists and falls back to the free default for anything unknown (unlocks are not checked: progress is client-side by design); players on older clients get their skin's preset
- Every client draws other players with their build; the ragdoll head keeps helmet, visor and ears, the ragdoll torso keeps pattern and badge

### 🦾 Limbs
- Arms and legs are drawn as one piece per limb (both outlines, then both fills, then highlights), so the joints bend smoothly without the round knee and elbow pads that hid the seam; the living fighter and the ragdoll share the same limb drawer

## Version 0.4.2 (2026-11-02)

### 🚩 Flags
- All flags are drawn by code in one "station standard" design (spec: `docs/plans/2026-11-02-flag-look-spec.md`): steel pole with brass collars and a glowing crystal, segmented cloth with shaded folds, a dark hem with rivets, chevrons and a swallowtail end
- CTF bases get a plinth with hazard tape, a pulsing team light strip and a floor glow; the plinth snaps to the platform under the flag
- The Hold the Flag flag stands upright on its pedestal; a dropped one is planted at a lean with a pulsing ring around it; a flag with no floor below bobs in mid-air
- A carried flag trails against the carrier's motion (level when running, down when flying up, hanging when still); Hold the Flag carriers keep their fire, now at the crystal
- The 1152 × 896 flag pictures (shrunk ~7× without mipmaps, so they shimmered) are removed

### 🐛 Fixes
- CTF: a blue fighter carrying the red flag showed a yellow (intel) flag; the carried colour now depends on the game mode

## Version 0.4.1 (2026-11-02)

### 🐛 Fixes
- Black world at match start (production build): tearing down the character preview's Pixi canvas with `destroy(true)` released Pixi's page-wide batch pool while the match renderer was still using it, so its next frame crashed in the batcher ("Cannot read properties of null (reading 'clear')") and only the HUD stayed visible until the page was reloaded. Every Pixi app now goes through `destroyApp()` in `src/game/render/pixiApp.ts`, which removes the canvas without touching the global pools; a unit test guards the call

## Version 0.4.0 - "Hazard Bay" (2026-11-02)

### 🛰️ Map Looks: Station, Mine, Arena
- The default map (Deathmatch, Gun Game, CTF, Hold the Flag, Infiltration) is drawn as a space station: stars and a planet through hull windows, girders and pipes, cargo containers, hanging lamps, rotating beacons
- Platforms are worn metal decks with bolts, chipped hazard paint and cast shadows; the floor is a grating lit from below; map edges are hull columns; team bases are tinted blue/red
- Depth: far layers move slower than the playfield (parallax); vignette and film grain; fighters get a soft contact shadow
- Tunnels is an asteroid mine: rock face with strata and cracks, timber supports, strings of bulbs, ducts and scaffolding, ore carts, rock slabs with a steel lip and glowing veins, bedrock with a rail track
- Hunger Games is a show arena: a dome, stands with a dim crowd behind lime-lit railings, truss rigging with speakers, sweeping spotlights, bright plates with a lime neon edge, a polished arena floor
- Art is generated by code and baked once per map; only lights, screens and grain animate
- In-world ad places on every map — station: two wall lightboxes 300×250, a container sticker 300×100, an LED panel 728×90; mine: two lit boards, an ore-crate sticker, an LED panel; arena: two big screens over the stands 300×250 and an LED ribbon 728×90. Each can show a TrafficStars spot from `public/ads.json`: the banner sits in its frame, follows the camera, gets the scene's light, platforms and girders in front cut it, fighters in front fade it, no clicks during a match. It loads only after being half on screen for a second and refreshes at most every 30+ s. Without an ad the place shows a house poster
- Hidden admin page `#ads-admin`: paste spot codes, test them live in the in-game frame, download `ads.json`

### 🧍 New Fighter
- Redrawn character: shoulders, hips, knees and elbows; both hands hold the weapon (rear hand on the grip, front hand on the foregrip) at any aim
- Steps follow the real running speed; leaning into the run, tucked legs in flight, deep crouch, recoil and muzzle flash
- Helmet with a visor that looks where you aim; outline and shading keep the fighter readable on dark maps
- Robot, beast and alien skins keep their heads, ears, antennae and tails; every body-part color still applies
- Bodies break into parts in their own colors (any custom color, not only the four team colors)
- Before/after pictures in the menu's "What's new" panel

### 🎇 Shots, Hits and Fighter Polish
- Every weapon's shot has its own look: machine-gun and shotgun tracers with a glow, a pulsing plasma orb with a fading ghost trail, a drawn rocket with a flickering exhaust and smoke behind it, a spinning grenade, a three-layer rail beam
- Impacts: a flash and falling sparks where a shot meets a wall, plus a scorch mark on walls and floors that fades in about 4 seconds
- Explosions: flash, fireball, shockwave ring, embers, rising smoke and a scorch mark on a wall or floor close to the blast
- Fighters that get hit: blood droplets and a brief brightening of the fighter
- Muzzle flash: a star with a warm light on the fighter's hands, fading over about 120 ms (it used to be visible for about 20 ms)
- Fighter volume: highlights on limbs, torso and head, a visor reflection, a strap, a pouch, knee and elbow pads, a glow behind the jetpack flame
- Fighter silhouette: bigger head, chest and boots, thicker limbs, a shoulder pad and a helmet ridge; the body stays within 6 px of the hitbox in every pose, checked by a test (antennae, ears and tails excluded)
- Fighter liveliness: landing squash with dust, dust under the feet while running, head bob; ragdoll parts match the new proportions
- The simulation now announces `blood` for a fighter hit and `spark` for a wall hit (it announced `spark` for both); same event channel, no gameplay or protocol change, so online players see the same effects
- Particles have their own motion per kind (streak sparks, droplets, soft smoke, shells, dust) and a budget of 500 live ones: above it, smoke and dust are not spawned
- Before/after pair "Shots and hits" in "What's new"; the fighter picture is retaken

### 🎨 New Interface
- **Main menu** redesigned: pick a mode and watch a short animated preview of how it plays, with its three key rules (Infiltration shows the whole raid: grab the intel, bring it to extraction)
- **What's new** panel with the full release history
- **Character setup** redesigned: live preview on a platform, a custom color for every body part
- **HUD** redesigned: health, armor and fuel with item icons, weapon pictures in the slots, match clock and goal
- **Objective hints** in team modes ("You have the red flag. Bring it to your base.")
- All interface text in English and Russian

### 🏁 Matches That End
- Deathmatch (20 kills), Capture the Flag (3 captures), Hold the Flag (60 points) and Infiltration (3 points) end at the score limit or after 10 minutes
- Results screen with winner, final score and ranking; the next match starts after 10 seconds
- Hunger Games rounds are limited to 5 minutes; betting credits carry over between rounds
- Hunger Games round start: fighters spawn on platform tops across the whole arena, at least 700 px apart, and nobody can be hurt for the first 3 seconds ("Fight in 3…2…1"); rounds used to be over in 6–16 seconds
- Hunger Games zone: closes in from the sides and the top while its bottom stays on the arena floor (fighters used to hang in the air at the zone edge and take damage), stays centered at its smallest size instead of drifting, also shrinks every 30 seconds without deaths, and freezes once the round is decided (the winner could die on the results screen)
- Hunger Games results list the winner first; bots skip pickups outside the zone and step off platforms to reach enemies below

### 🌐 Multiplayer
- **Create game**: host a match in your browser and invite friends with a link (WebRTC)
- Join a dedicated server by its address; the server chooses mode and map (`SERVER_MODE`, `SERVER_MAP`)
- Smoother online play: your own movement is predicted, other players are interpolated
- Blood, explosions and damage numbers are visible online
- Hunger Games online; players joining mid-round watch until the next one
- The server validates everything clients send and no longer crashes on malformed messages

### 🤖 Movement and Bots
- Running and crouch-walking are twice as fast (about 240 px/s); jumps and the jetpack are unchanged
- Bots move with the same controls as players, at the same speed
- Bots pick an enemy they can see instead of one behind a wall, and look for hidden enemies instead of waiting
- Bots fight in Gun Game (they used to ignore everyone)
- Bots shoot back while retreating to a medkit, aim at the body and lead moving targets correctly
- Bots no longer hop in place every quarter second, and can drop down to lower floors instead of hovering
- Bots react like people: 0.4–0.9 s after spotting an enemy (and after the Hunger Games start shield) before the first shot; their aim error grows with distance and target speed. A running player used to be cut down within a second of the shield dropping
- Bots know the map: a navigation graph built from each map's platforms (surfaces, plus how to get between them by walking, dropping, jetpack or grapple hook) and a route search. They reach every floor of every map instead of getting stuck under platforms or running into walls; Tunnels and arena bots now roam the whole map (the old hand-placed waypoints belonged to the default map only)
- Bots use the grapple hook like players: fire at the underside of a ledge too high for the jetpack, reel in, let go and finish over the edge with the jetpack
- Bots in a fight: strafe bursts instead of standing still, a short jetpack hop after taking a hit, and when nearly dead an escape by hook or jetpack to another platform away from the enemy
- CTF bots: the flag carrier heads straight home (no medkit detours, no hops), teammates escort it; the bases come from the level data
- Bots skip pickups placed inside solid blocks (Tunnels has three in its central block) and jetpack up to pickups hanging in the air
- Measured in bots-only matches (kept as a test): Deathmatch, 3 bots, one minute — 6–12 kills in every run (was 3–9) and no bot standing still for more than 1.5 s (was up to 45 s); Tunnels — 6 kills (was 0); Hunger Games — 7 kills (was 4); CTF — see the respawn change below
- F3 debug view draws each bot's route (offline play)
- Bots only go for pickups they can reach: standing on the surface below, or hopping up from it (CTF's shotgun hangs in mid-air beside a platform; bots used to hop under it for good)
- CTF: teams respawn on the floor behind their base (~700 px from their flag) instead of on the flag itself, where defenders reappeared on top of a carrier 3 s after dying. Bots-only, 7 matches of 3 min: 3–10 flag pickups and 3 captures in total (was 0–3 pickups, 0 captures)
- Tunnels: the rocket launcher, chainsaw and armor were inside the solid central block (unreachable for everyone); moved to the tunnel mouths and under the block. A test now checks every map for buried pickups
- "What's new" shows before/after pictures of the three map looks

### 🎯 Gameplay Fixes
- Same game speed on 60, 120 and 144 Hz screens (fixed 120 ticks per second)
- Railgun and explosions no longer go through walls; bullets hit only the first player in their path
- Stray bullets disappear instead of flying forever
- Killing yourself no longer gives a point; friendly fire works the same for every weapon
- Crouching no longer pushes you into the floor
- Standing on the ground is detected reliably: running fighters used to count as airborne about a third of the time (or more), sliding with frozen legs and without ground friction
- The smaller team no longer gets a free point on every respawn (CTF, Hold the Flag)
- Keys no longer stay pressed after switching windows; touch controls work on phones
- Weapon names in the HUD and kill feed are translated; two kills in the same millisecond no longer break the kill feed
- Textures no longer disappear after returning to the menu

### 🛠️ Technical
- Shared authoritative game room used by both the Node server and the browser host
- Large components split into small modules; 384 automated tests (from 56)

## Version 0.3.1 (2025-11-28)

### 🎮 Gameplay
- **Gun Game**: weapon ladder, no pickups, win after the final weapon

### 🎨 Interface
- Skin selection arrows; robots and beasts with their own accents
- Weapon selection fixes

### 🌐 Server
- ESM compatibility; localtunnel and ngrok tunnels

### 🐛 Fixes
- Achievements count only for the player
- Winning Gun Game no longer exits the game abruptly

## Version 0.3.0 - "Ragdoll & Modular Update" (2025-11-25)

### 🎮 New Game Modes
- **Hold The Flag** - King of the hill style mode where teams fight for control of a neutral flag
  - Score points every 4 seconds while holding your team's flag
  - Flag carrier moves slower and takes extra damage
  - Can throw flag with crouch + jump
  - Special golden flag visual with fire effects

- **Infiltration** (Work in Progress) - Asymmetric mode where attackers steal intel
  - Blue team must grab intel and extract to zone
  - Red team defends for limited time
  - Intel drops on death
  - Timer-based scoring

### 💀 Ragdoll Physics System
- **Realistic Death Effects**
  - Bodies now break apart into 6 pieces (head, torso, 2 arms, 2 legs)
  - Each part has independent physics with gravity, rotation, and collisions
  - Parts bounce off platforms and gradually come to rest
  - Smooth fade-out over 5 seconds
  - Blood splatter and decals on death

### 🎨 Modular Character System
- **Improved Character Rendering**
  - Characters now built from separate body parts
  - Left arm with independent animation (swings while running)
  - Right arm holds weapon and aims
  - Helper functions for easy customization
  - Z-index layering for proper rendering order
  - Ready for sprite replacement and custom skins

### 🌐 Multiplayer (PeerJS)
- **Peer-to-Peer Multiplayer**
  - Host/Client architecture
  - Create game and share invite link
  - Join via URL parameter
  - Real-time state synchronization
  - Remote player input handling
  - Players replace bots when joining

### 🎯 Gameplay Improvements
- **Bot AI Enhancements**
  - Bots now actively seek flags in Hold The Flag mode
  - Improved pathfinding and objective prioritization
  - Better combat behavior
  - Weapon switching based on distance

- **Visual Improvements**
  - Intel item with golden briefcase visual
  - Flag glow effects (blue, red, golden)
  - Improved pickup rendering
  - Better team color indicators

### 🛠️ Technical Improvements
- **Code Architecture**
  - Modular body part creation functions
  - Cleaner separation of rendering logic
  - Better type definitions for network packets
  - Improved state management

### 🐛 Bug Fixes
- Fixed `rect()` calls to use `roundRect()` for rounded corners
- Fixed asset path issues for Netlify deployment
- Corrected mouse coordinate conversion for multiplayer
- Fixed team balancing in respawn logic

---

## Version 0.2.0 - "Multiplayer Foundation" (2025-11-24)

### Features
- PeerJS integration for P2P multiplayer
- NetworkManager class for connection handling
- Host/Client game modes
- State synchronization
- Remote input processing

---

## Version 0.1.0 - "Initial Release" (2025-11-23)

### Features
- Deathmatch mode
- Capture The Flag mode
- Bot AI
- Multiple weapons (Machine Gun, Shotgun, Plasma Gun, Rocket Launcher, Grenade Launcher, Railgun, Chainsaw)
- Jetpack movement
- Grappling hook
- Dash ability
- Pickups (Health, Armor, Ammo, Fuel)
- Particle effects
- Sound system
- Scoreboard
- Player customization (name, color, jetpack color)

---

## Upcoming Features

### v0.4.0 - "Customization & Polish"
- [ ] Body part skin system
- [ ] Sprite-based character rendering
- [ ] Skin selection UI
- [ ] More visual styles for each body part
- [ ] Improved animations
- [ ] Sound effects for ragdoll
- [ ] Complete Infiltration mode
- [ ] Extraction zone visuals
- [ ] Intel carrier effects

### Future
- [ ] More game modes (Team Deathmatch, Survival)
- [ ] Power-ups and special abilities
- [ ] Map editor
- [ ] Custom game settings
- [ ] Leaderboards
- [ ] Achievements
