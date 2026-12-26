# Void Strike visual upgrade

Owner approved the layered PixiJS approach with Blender models for Last Stop · 2026-12-24

See [source art and production prompts](../../art/last-stop/README.md) for asset details.

## What players should notice

From a rooftop, players see a sunset stretching beyond the station. As they drop through a shaft, warm storefront light gives way to cool machinery and isolated amber work lights. A shot briefly catches the pavement. In a crowded fight, the fighter, the explosive pump, and the next landing stay easy to find.

Use Last Stop as the first playable test. The same camera can show the skyline, destructible cover, interior lighting and underground routes in one descent. Compare with the [existing match screenshot](../media/last-stop-gameplay.webp) at normal zoom.

## Art references

The [street](2026-12-24-street-concept.png) and [basement](2026-12-24-basement-concept.png) paintovers guide color, material and lighting decisions. Use the live game for fighter poses, the reticle, HUD, text, cover state and collision geometry. The street paintover drops the green reticle and the basement image retains a misleading horizontal strip. Correct both in the playable test. Keep these images out of the game bundle.

## Options

| Approach | Benefit | Cost |
| --- | --- | --- |
| Repaint static scenery | Smallest change to rendering and loading | Depth stays fixed when moving and light cannot respond to combat |
| Layered PixiJS scene with local lighting (recommended) | Moving depth, tactile surfaces and responsive lighting using the existing renderer | Requires layer separation, edge checks and a limit on simultaneous lights |
| Model environments in Blender and render modular pieces for PixiJS | Precise material shading and consistent shadows across reusable props | More art production, atlas storage and iteration time for each location |

## First playable test

1. **Street and skyline.** Separate the distant sky from the middle-distance mesas and tower. Use gentle horizontal parallax. Keep the station, shafts, props and platform edges fixed in world coordinates. Use a coral horizon and muted blue shadows to frame the red pumps.
2. **Architecture.** Give the canopy worn enamel trim, the trusses steel flanges and the shop windows warm interiors. Shade seams where brick meets concrete. Repeat the same treatment on the pump house and workshop. Keep visual detail away from aiming lanes.
3. **Basement.** Recess the service bays, route pipes against the ceiling and use cool wall panels with pools of amber light. Break up the long decorative stripe at world y = 1608 so it cannot be mistaken for a walkable ledge. Reserve bright continuous edges for real top surfaces.
4. **Combat.** Add a small shadow under grounded fighters, clipped to their support. Use existing shot and explosion timing for brief, localized highlights on nearby surfaces. Keep silhouettes, the reticle, pickups and damage warnings legible. Never reveal a fighter through smoke or a solid wall.
5. **Preview.** Show the same architecture and palette at the neutral camera position in map selection. Keep the current menu layout, HUD, character designs and camera zoom.

## Rendering boundaries

- Keep the PixiJS scene lifecycle in `scene/lastStopScene.ts`. Reuse the camera update pattern from `scene/themedScene.ts`. Separate the atmosphere from the existing 1,200-unit scenery tiles. Use compact distant layers to avoid duplicating the full 4,800 × 2,048 canvas.
- Share static drawing with `LastStopPreview.tsx`. Build materials, contact shading and fixed light pools once. Reuse a bounded set of sprites for short-lived lights. Skip offscreen effects. Avoid per-frame canvas rebuilds and full-screen blur.
- Draw edges from `LAST_STOP_PLATFORMS`. Keep the 72-unit standing height, both 48 × 92 live pumps and all three shafts. Keep simulation, networking, controls, matchmaking and the separate fighter prototype unchanged.
- Log asset failures and retain playable fallback surfaces. Release scene textures and lights on exit, including when a load finishes after disposal.

## Review and performance

- Capture matching before/after views of the pumps, roof, workshop and basement at desktop and landscape phone sizes. Include a moving descent and a pump explosion with seven bots. Verify aiming, smoke visibility, pump destruction and return, and all shaft entrances.
- Pan across every tile boundary and camera limit. Check for seams, exposed background edges, moving collision surfaces and misleading decorative ledges. Verify preview alignment and repeated match entry and exit.
- On the same device, compare three 60-second runs per version after warm-up. Record median FPS, 95th-percentile frame time, transferred artwork size and time to first playable frame. Proposed budget for the pilot is at most 10% regression in 95th-percentile frame time and at most 1 MiB of added compressed map artwork. No new map downloads on unrelated screens.
- If over budget, reduce concurrent lights and distant layer resolution first. Preserve readable platform edges and character contrast. Run type checking, lint, tests, production build and the browser smoke test before rollout.

## Pilot review

- Compare [the original fight](../media/last-stop-gameplay.webp) with the new [pump court](../media/last-stop-court.webp), [explosion](../media/last-stop-detonation.webp), [service bay](../media/last-stop-basement.webp), [roof](../media/last-stop-roof.webp) and [touch layout](../media/last-stop-touch.webp). Screenshots come from offline play with seven bots. The desktop inspection used the development match hook to position the fighter.
- The six requested map WebPs total 1,162,842 bytes on disk, up 396,964 bytes over the former three. The two superseded files remain available in the repository. Neither the Blender source nor the concept images are loaded into the match.
- Verified pump damage, detonation, repeated match entry, desktop rendering and an emulated 844 × 390 Android viewport. Physical phone performance and a full eight-human session remain unmeasured.

### Frame timing

Headless Chromium, 1360 × 690, seven bots, three consecutive 60-second windows per version after warm-up. Frame rates are window averages. The last column reports the median of the three 95th-percentile frame times. The fights vary between runs, so these results check the budget without establishing a speedup.

| Scene | FPS by window | Median p95 |
| --- | --- | --- |
| Original | 38.4, 36.3, 41.1 | 41.7 ms |
| First layered pass | 34.4, 33.3, 37.0 | 34.2 ms |
| After trimming textures and skipping offscreen objects | 43.2, 42.3, 43.0 | 33.3 ms |

## Follow-up after playtesting

Carry the lighting and edge treatment to Station, Tunnels, Arena and The Pit with a distinct palette per map. Compare fighter poses, weapon silhouettes and jetpack trails against both light and dark environments before deciding whether any character artwork needs revision. Keep the range useful for testing individual effects.

## Concept prompts

Built-in ImageGen, one edit per screenshot.

### Street from `docs/media/last-stop-gameplay.webp`

Edit target: the supplied wide 1360x690 gameplay screenshot of our original game Void Strike Zero-G. Create one gorgeous high-end art-direction paintover for a production playable 2D side-view action game. Keep this exact wide framing, side-on orthographic perspective, gameplay scale, same small characters and poses, same HUD in the same corners and bottom and all platforms, ledges, shaft openings, buildings, pump and pickup at the same coordinates. Preserve all UI and text faithfully. No zoom or crop. Change the environmental rendering and lighting.
Art direction: Last Stop at blue hour, a worn retro-futurist 1950s desert filling station. Stunning hand-painted 2.5D look, strong graphic silhouettes with carefully art-directed material rendering, rich warm/cool contrast, sharp tactile edges, deep petrol-blue shadows, gorgeous luminous layered coral sunset with violet cloud banks. Dim distant silhouettes of mesas, thin power lines, a tiny distant water tower and dusty golden haze on the horizon, quiet low-contrast backdrop behind the shooter. The station on the left has weathered red enamel curved trim, restrained red neon tube, a cozy amber interior visible through the little windows, cast pools of light, a turquoise service door, small hardware. Give steel trusses riveted flanges and dimensional highlights. Give the right brick walls, floor edges and underground cutaway honest thickness: worn concrete caps catching sunset, brick courses with chipped corners, occasional visible rebar, naturally shaded strata, a subtle blue industrial service tunnel below with practical lamps and pipes. Only the real playable upper edges have a crisp continuous light-catching lip. No new platforms, obstructions or characters.
The compact vintage red fuel pump at center-right must stand out. Keep the tiny hero sharply silhouetted, with a warm rim, grounded contact shadow, short directional golden muzzle flash with a few bright sparks, local amber reflection on the pavement and pump. Avoid a giant white ball. Preserve the small green reticle. Make this look like a beautifully lit, cohesive actual game frame at normal play scale. No blur, no grunge filter, no overlay labels, no border, no logo.

### Basement from local capture `.playwright-mcp/last-stop-curves-basement.png`

Edit target: the supplied wide 1512x767 gameplay screenshot from our original side-on game Void Strike Zero-G. Make a professional in-game art direction paintover. Show the same entire frame, same small standing and airborne fighters with guns in the same poses, every HUD panel, green dot, pickup, pump, cover, opening, platform and ledge at its exact original position and size. Don't move the camera. Preserve all UI, numbers, silhouettes and text exactly. Strictly orthographic side view. No new obstacles, figures or floor lines. Redesign the environmental art and lighting only.
This is the underground service garage of Last Stop, a worn retrofuturist 1950s desert filling station at blue hour. Premium hand-painted 2.5D side-scrolling game, controlled graphic shapes with gorgeous tactile lighting, carefully drawn materials. Keep the thin strip of coral sunset above ground with its red enamel fuel pumps. Give the cut earth weight with a worn concrete foundation, dark naturally varied chunky soil strata with buried rocks, and steel trim on the open shaft. Below, create a beautifully atmospheric deep petrol blue underground workshop. The existing background arch becomes a recessed ribbed steel service bay with the existing green metal door and a small faded stenciled 07. Put overhead copper pipes, wrapped cables and ventilation ducts along the ceiling, a few dark framed panels and recessed details along the side walls. Keep the center of the wall quiet, large simple midtone shapes behind jumping fighters. The small wall lights cast distinct amber cones of light and a few soft cool blue turbine backlights in dusty air suggest depth. Delicate shadows under each floor lip, and warm edges on the actual ledges. Keep the narrow central catwalk thin. Subtle grounding and warm rim lighting on the tiny sharp outlined characters and the yellow tool cabinet. No overpainting fighters. Rich but restrained color design. No exaggerated bloom, grain or blur, no watermarks, no art board layout. One full bleed polished playable game screenshot.
