# Hunger Games — Crown Dome

Implemented locally · 2026-12-25 · Hunger Games

| View | Live game at 1600 × 900 | Concept | Camera center |
| --- | --- | --- | --- |
| Central ring | [Before](2026-12-25-hunger-ring-before.webp) | [Ring](2026-12-25-hunger-ring-concept.png) | (500, 1000) |
| Highest perch | [Before](2026-12-25-hunger-high-before.webp) | [Dome](2026-12-25-hunger-high-concept.png) | (950, −870) |

## Direction

Establish a televised eight-fighter survival contest with one visual landmark at each altitude. The suspended broadcast screen marks the central ring. Higher up, the grandstands fall away to reveal the moonlit glass roof and a cable camera. The two views share purple crown pennants, brass corner guards, graphite decks and thin lime edges. Keep the brightest effects near the action.

## Production requirements

- Use the existing [level](../../src/game/data/level.ts) for surfaces, cover and item placement. Preserve the open passage between the central deck and the floor. Keep the original HUD, sprites and shrinking zone. The paintovers approximate their positions and add illustrative fighters.
- Transition continuously from the crowd through the lighting grid to the roof as the player climbs. Keep the grandstands soft and dark behind fighters. Avoid repeated seating bands and false ledges along the sides.
- Model the broadcast housing, spotlight banks, cable camera and deck trim in Blender. Render modular pieces for the layered scene. Preserve both screen slots and the LED ribbon defined in [arenaTheme.ts](../../src/game/render/scene/themes/arenaTheme.ts).
- Check both camera positions, edge walls, reduced-motion preview, touch layout and the final shrinking zone before release. Compare frame times in a full round with eight fighters.

## Upper platforms — approved movement change

Remove the shared Y = −500 movement clamp in Hunger Games only. Keep the existing solid roof, the shrinking safe zone, the three upper platforms and their pickup coordinates. Players and bots must be able to stand at Y = −600, −650 and −900 while in the zone and collect the two railguns and the plasma gun. Preserve other modes and shared client prediction. Verify the change with physics and pickup tests and an in-game climb.

## In-game review

- [Ring](../media/hunger-ring.webp) and [upper platform](../media/hunger-high.webp) use the reference cameras. [Ring during the same round as the upper shot](../media/hunger-round.webp), [touch controls](../media/hunger-touch.webp) and [minimum zone](../media/hunger-zone.webp) show additional checks.
- The recording uses a local eight-fighter match, staged opening positions, scripted controls and a moving test camera. Its browser clock advances by 40 ms per frame. The ring action still is from a separate match with the local fighter's health held constant. The minimum-zone capture sets the zone directly. Touch controls were checked with a simulated Pixel 7 viewport at 844 × 390.
- Checked both menu preview modes, a full match start and fallback to the original arena when roof.webp fails. The three Crown Dome WebPs total 542,286 bytes. [Source files, exports and art prompts](../../art/hunger/README.md).
- [Altitude regressions](../../src/game/systems/hungerHeight.test.ts) exercise all three weapon pickups, a flight from Y = −430 past the high fuel refill, the existing solid roof, the active zone and the original limit in all other modes.

The live Chromium flight test placed the fighter at (675, −430) with a standard tank and both pickups available. With W held, the fighter picked up fuel, reached Y = −1007 and added the plasma gun to slot two. Steering right with D produced a [landing at (764, −900)](../media/hunger-landing.webp) with the regular follow camera. The complete test run passed 3,455 tests and six Chromium smoke scenarios, including a hosted match. Client and server type checks and the production build passed.

### Rendering comparison

Same local Chromium session settings, 1600 × 900, SwiftShader, eight fighters. Three consecutive 12-second samples per look. Blocking roof.webp selects the original arena renderer. These runs precede the final camera easing and flight change. Random bot activity and system load vary between matches.

| Renderer | Mean FPS per interval | 95th percentile frame times in ms |
| --- | --- | --- |
| Original | 12.57, 9.48, 9.67 | 92.6, 149.9, 125.9 |
| Crown Dome | 12.35, 10.45, 13.32 | 92.5, 133.1, 91.5 |

No measurements on physical mobile hardware or a hardware GPU.

## Built-in ImageGen prompts

### Central ring study

Inputs in order — live ring, [Orbital Dock](../media/station-dock.webp), [Last Stop](../media/last-stop-court.webp), [Tunnels](../media/tunnels-east.webp).

A production-quality game environment paintover for our original game Void Strike Zero-G. Full bleed landscape 16:9 screenshot. IMAGE 1 is the actual game frame to edit. Preserve the exact UI, all numbers, actor scale, platform geometry and every game element of image 1. Images 2, 3 and 4 are OTHER stages of this game, for matching sprite style, beautiful hand-painted depth, believable warm light on metal and polished 2.5D Blender prop quality only. Invent a wholly new environment for image 1, the central ring of the Crown Dome, a live televised eight-fighter last-survivor competition in a massive enclosed night stadium.

The transformation: replace the old flat repeating crowd background with a spectacular sense of height, space and tension. A vast sweeping bowl of actual cheering silhouetted spectators in curving grandstands recedes through multiple soft layers of smoky ultraviolet and deep midnight indigo into the distance. Break it up with shadowed entry tunnels, warmly lit VIP boxes and tiny warm camera flashes. A few dark plum vertical pennants with a simple gold three-point crown insignia. Backlit canopy trusses high at both upper corners carry banks of dazzling ivory floodlights. Two elegantly angled volumetric spotlights carve through lilac haze toward the fight. Dim copper LED arcs trace the distant seating bowl. Broad serene darker low-contrast violet area behind fighters for impeccable readability. Sparse glints of gold confetti. Do not scatter bright dots everywhere.

Hero landmark: in EXACTLY the position and size of the purple ORBIT ENERGY screen at upper middle, build a formidable suspended four-sided broadcast jumbotron, sculpted black steel, brass and eight short amber lamp segments around the crown-like upper rim, truss suspension cables, warm underlighting. The central screen still shows that same purple ORBIT ENERGY sponsor. Beside it a very small red LIVE tally light. Keep the hanging assembly behind the grappling line. No other large writing.

STRICT flat-on orthographic gameplay with EXACT IMAGE 1 silhouettes. Two opposing ledges enter from the left and right sides ending at 19% and 81% screen width at height 39%. Tiny cropped central ledge at 6% height. A long suspended combat deck at 72% height extends from left to 94% width (ends before right edge), with a 6.7% thick straight front face. LEAVE THE GAP OPEN underneath right down to the actual floor at 94.5% height. These are dark graphite metal decks, inset vent mesh, segmented glossy black and champagne-gold angular end caps, bolts, restrained abrasion, precise highlights, a very thin continuous luminous electric lime line on each playable upper edge, small inset warm white underlights. No green in the audience. No other platforms or railings across play space.

Keep the tiny yellow fighter beside the exploding red barrel and the fighter on the grapple just as drawn, same outlined illustrated sprites, same size (8% image height). Add a tiny original cat fighter like image 4 on the right ledge aiming left and a square-headed robot like image 2 on the left. Keep pickups, cover, subtle muzzle flashes, glowing sparks, contact shadows. Retain the entire original screenshot HUD unchanged including eight-row scoreboard, credits and round timer, weapon slots, health, ammo and icons. Crisp beautiful actual in-match concept frame. No title, watermark, film characters, cinematic crop or added interface.

### Highest perch

Inputs in order — live perch, central ring study.

A second in-game art direction paintover for our original game Void Strike Zero-G. Full bleed landscape 16:9 screenshot. IMAGE 1 is the exact edit target, the highest sniper platform of the arena. Preserve the entire original HUD, every number and icon and the single platform and pickups. IMAGE 2 is a visual continuity reference for the central ring far BELOW this scene, use precisely the same style, materials, tiny cute combat sprites and colors. This is a totally different vantage point, high up inside that very same Crown Dome. Absolutely no jumbotron, additional platforms or ground here.

Show the breathtaking HEIGHT of this lone perch in a vast domed nighttime stadium. The highest point of a televised eight-fighter survival competition. A vaulted glass-and-steel cupola soars over everything. Massive curving dark truss ribs converge on a luminous circular oculus high above, at the top center of the image, partly cropped. Cold moonlit periwinkle sky and wisps of backlit clouds through its panes. A few dark utility cables and chain slings curl from the upper left and right corners, gold hardware, banks of warm bulbs on the sides, gently hanging rich purple banners with a simple gold three-point crown matching image 2 at the far right. Ivory-violet shafts of light and hazy lavender depth. A small detailed suspended television camera with a red tally light on a tension cable in the upper right, angled at the action like a real flying broadcast camera. Rich dimensional Blender-quality brushed metal forms, selective hand-painted detail, matching image 2. Sparse gold confetti on the air. High above the stadium seats, the bottom third drops away into a foggy abyss with the far-off sweeping curved rim of the same arena, warm LED arcs, tiny flecks of audience light and crisscrossing narrow searchlights hundreds of metres BELOW. Airy quiet mid-value backdrop behind the characters. No ground or horizontal lines that could pass for more platforms.

CRUCIAL closest gameplay plane is completely flat side-on orthographic. Exactly ONE suspended combat ledge in this entire screenshot, at pixel coordinates x=550–1050, y=420–470 of the 1600x900 reference (from 34.375% to 65.625% frame width, top at 46.66%, thickness 5.55%). Preserve its width. Dark graphite metal with brass corner guards, two recessed amber underlights, vented black mesh, a single razor-thin bright lime green top edge like image 2. Keep the original small metal crate marked 07, floating blue plasma rifle and blue fuel bottle exactly where they are. Add the same little cat fighter from the right of image 2 standing on right end of this island firing toward the left, orange muzzle flash. The small square-headed robot from image 2 is jetpacking up from below to the left of the island, tiny blue jet flame and trail. Strict same game sprite scale and style (each 8% frame height), crisp outlines, thin rim lighting. Keep scoreboard, credits and round timer bar, hotbar, health, ammo panels of IMAGE 1 exactly as is. No new UI, captions, titles, film references, large characters, logos or borders. A stunning yet achievable gameplay concept.

### Central ring geometry correction

Inputs in order — central ring study, live ring.

Image 1 is the edit target. Preserve this beautiful 16:9 screenshot absolutely as-is, same camera, scale, colors, crowd, lighting, HUD, exact small fighters and poses, arena, ads, all text and numbers. Only fix the following two missing gameplay surfaces at the extreme top and bottom edges to match the collision layout in Image 2, the original screenshot. Use Image 2 only as a position guide. 

1. At the extreme top center, restore a short narrow floating steel platform DIRECTLY UNDER the top timer (behind that HUD). Its left end is at x 43.75% screen width, right end at x 60%, its top is at 5.55% height, lower edge at 10% height, corresponding to the short grey slab in image 2. This is roughly 270 pixels wide by 42 tall. The small red fuel barrel partially visible at the very top stands on it. The blue vertical grappling line attaches to its RIGHT end, just like Image 2. It is ABOVE the jumbotron, separate from it. Dark steel with gold capped ends and a luminous thin lime top, matching the opposing ledges. Render the very same existing opaque Credits and timer HUD on top of it. Don't touch the jumbotron or main ring below.
2. At the VERY BOTTOM of the frame add the straight continuous dark metal ground floor with thin lime top line at 94.5% screen height, spanning the entire width BEHIND the bottom HUD and weapon slots. It occupies the bottom 5.5 percent of the frame and is the bottommost surface. Keep spectators visible through the gap between main fighting platform and this floor. Preserve all the HUD and gameplay overlay text in front unchanged.

Do not change anything else. No new figures, scenery, lettering or interface. No crop. No added platforms apart from these two very edge pieces.
