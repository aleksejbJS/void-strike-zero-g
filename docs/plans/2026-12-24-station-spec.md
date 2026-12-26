# Station visual concept — Orbital Dock 03

Approved for implementation · Default arena · 2026-12-24

[Before](2026-12-24-station-before.webp) · [Concept](2026-12-24-station-concept.png) · [Last Stop lighting reference](../media/last-stop-basement.webp)

## Direction

Give the main arena a recognizable skyline. Above the central fight, tall observation windows frame sunrise on the curved limb of a planet. Below, warm work lamps pick out the airlock marked 03, copper service lines and recessed cargo. Use dark steel and worn yellow paint on playable decks. Reserve the bright continuous trim for solid upper edges.

## Playable pass

- Use the existing PixiJS Station layers. Separate the planet and stars, passing tug, window frames, ribs and decks so a jetpack climb reveals depth. Use Blender renders for modular airlocks and light fixtures.
- Preserve the existing map, shared game modes, jump gaps, collision rectangles, pickup positions, fighters, HUD and live advertising slots. The paintover approximates ledge heights and small lettering. Use source geometry and runtime text in production.
- Check silhouettes against the sunrise, floor visibility in smoke, ad placement through camera travel, and the menu preview. Compare desktop and landscape touch frames, then measure frame times before extending the look to other maps.

## Production

[Editable Blender scene](../../art/station/props.blend) · [Source art and export steps](../../art/station/README.md) · [Renderer](../../src/game/render/scene/station/dockTheme.ts)

The station theme covers default Deathmatch, Gun Game, Capture the Flag, Hold the Flag and Infiltration. The Pit and Range keep their original art. The menu and game share decoded images. Each scene owns its GPU textures. If the images fail to load, the original station remains playable and a later build can retry.

## Verification

[In-game camera match](../media/station-dock.webp) · [Touch layout](../media/station-touch.webp) · [Capture the Flag](../media/station-ctf.webp)

- The comparison uses a fixed development camera at (690, 604) with a 1600 × 900 viewport. The match simulation supplies fighters, shots, items, damage and HUD. The silent tour steps the browser clock by 40 ms per frame and drives the camera independently with local health fixed for the recording.
- Checked the mobile layout at 844 × 390 in Chromium emulation. Verified the menu still with reduced motion, the high and side lanes, and the original station fallback by blocking hull.webp.
- Assets total 407,766 bytes in three WebP files. The Blender scene and original render stay outside the web build.
- Sampled three consecutive 30-second intervals in a four-player offline Deathmatch at 1600 × 900 with software WebGL. These are animation frame callbacks with varying bot activity. This is a relative check, not a hardware performance target.

| Arena | Mean FPS per interval | 95th percentile frame times in ms |
| --- | --- | --- |
| Original | 10.44 / 9.69 / 10.23 | 116.7 / 175.0 / 142.5 |
| Orbital Dock 03 | 10.71 / 10.28 / 9.05 | 115.9 / 124.9 / 166.7 |

## Built-in ImageGen prompts

### Match capture with Last Stop as style reference

Create one breathtaking production art-direction paintover for our original game Void Strike Zero-G, entitled Orbital Dock 03 internally. Image 1 is the strict EDIT TARGET, a live 1600x900 gameplay frame. Image 2 is ONLY the art style reference for painterly surfaces, pools of warm light, rich shadows and readable clean silhouettes from our Last Stop level. Do not copy the second layout, characters, soil, UI or bricks.

Transform the ENVIRONMENT in image 1 into a stunning lived-in retrofuturist orbital freight terminal during a planetary sunrise. Full bleed landscape 16:9. Preserve every gameplay coordinate, platform length and thickness, small playing-scale fighter sprite and pose, pickup, reticle, crates, ORBIT ENERGY billboard, scoreboard, every HUD number and icon of IMAGE 1. No zoom, no new title. Stay in exact flat side-on orthographic gameplay view. The camera must show the same whole arena. There are three long decks on the right, two short floating ledges on the left plus a cropped sliver on far left and the full-width floor below. Retain the open jumping space and empty air below all suspended platforms.

Hero visual: replace the old narrow middle observation slit and most of the blank dark upper wall with a GRAND sweep of huge tall panoramic thick rounded rectangular station windows across the upper 55% of the background. Discover deep space and an enormous curved icy azure planet sweeping diagonally from lower left up towards the upper right, intricate swirling white clouds and muted seas, a narrow brilliant pale cyan atmospheric arc catching a peach-gold sunrise near the upper right. Quiet indigo space, fine stars, a distant tiny industrial orbital tug silhouette with two pinprick running lights to give scale. Broad shadowed blue midtones behind the combatants. The space vista should feel vast, luminous and cinematic, visible through the top left too. Frame with heavy dark curved structural ribs, recessed rivets and copper plumbing at intervals, keep the vista clean and unobstructed. Gentle light spilling into the bay. No lens flare or blown whites.

Lower background: deep petrol blue hangar wall, warm industrial pendant lamps casting distinct soft amber cones, worn steel airlock with a large faded cream ‘03’ stencil in the lower left, recessed vents, compact pipe runs, small rust orange cargo modules behind the lower deck. Striking tactile hand-painted dimensional shading like the second image. Selective detail at edges, restrained low contrast behind fighters. Platform faces are layered blue-black steel with scuffed yellow-black safety markings, inset bolts, subtle grating, slim highlights on their exact walkable top edges, short amber lights underneath. Cross-section of service pipes below the bottom floor. Small red beacon glows. Keep all four tiny original characters readable, thin rim lighting and feet shadows. Nothing extra in the game plane. Aim for highly polished authentic gameplay, distinct graphic shapes, atmospheric depth, hand-painted highlights and shadow occlusion. No new UI, labels, floating text, montage or border.

### Repair with the original match capture as geometry reference

Precise localized repair of Image 1, our illustrated orbital platform game frame. Image 2 is the plain original screenshot for reference ONLY for the positioning of the two left ledges. Keep image 1 exactly as the art. Make ONLY TWO small repairs:
1. Completely REMOVE the long thin horizontal black bar extending to the right of the upper left short platform, currently running behind the airborne cat fighter across the panorama from x=28.6% to x=100% at y=29.8%. Restore the uninterrupted blue planet and cloud view and existing vertical window dividers behind that bar. The cat is floating in midair in front of the planet with clear sky under its feet! Retain the short upper-left platform ONLY from x=19% to 28.5%, fully disconnected at both ends.
2. ADD the missing small isolated lower-left floating playable platform, like in Image 2. At x=13% to 26% across the image, its top edge at y=66.3% down from the top of the image, across the midsection of the arched door in front of the wall, same thickness as the short platform above. Make it a 210 px wide by 30px tall steel deck, warm light-catching top line, black and yellow hazard stripes on lower rim, tiny amber downlight underneath. This short platform is disconnected on both ends. Retain the little cropped platform fragment on the far left edge.
Keep absolutely all else as in Image 1: retain the vivid planetary sunrise through tall curved windows, dark curved iron framing, four characters and their exact poses, other platforms, crate, lamps, billboard, HUD, colors, framing and fine details. No other changes. One full bleed polished 16:9 screenshot.
