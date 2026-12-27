# Void Strike Zero-G fighter art study

2026-12-25 · Direction B retained · Rigid cutout pilot rejected · Live Blender 3D approved

Compare the five playable [body presets](../../src/game/build/characterBases.ts) with the same equipment, camera and pose. The three illustrations are concept targets. There are no new Blender models, game sprites or animation clips in this study.

## Near match size

At 100% viewing size, each lineup is 240 pixels wide and each fighter is roughly 70–74 pixels tall. This approximates a standing fighter in a 1600 × 900 viewport. The full outfits and accessories extend outside the collision body. Click an image to inspect the full-size artwork.

| A · Arcade pixels | B · Painted 2.5D | C · Sculpted 3D |
| --- | --- | --- |
| [<img src="2026-12-25-fighters-a.png" width="240" alt="Arcade pixels">](2026-12-25-fighters-a.png) | [<img src="2026-12-25-fighters-b.png" width="240" alt="Painted 2.5D">](2026-12-25-fighters-b.png) | [<img src="2026-12-25-fighters-c.png" width="240" alt="Sculpted 3D">](2026-12-25-fighters-c.png) |
| Strong contrast and compact silhouettes. Angled gear needs pixel cleanup. | Clear faces and rim lighting. Outlines need consistent width across poses. | Fine material detail and expressive close-ups. Fine hair and cloth detail recede at match scale. |

[Painted action mock-up](2026-12-25-fighters-game.png) based on the [live Tunnels capture](../media/tunnels-east.webp). It illustrates crouching, running, hovering and firing. The poses, fighter counts and sizes are illustrative. Use the actual roster and HUD at implementation time.

## Selected direction B · Painted 2.5D

Use the [painted lineup](2026-12-25-fighters-b.png) for all five bodies. Keep the bold outer contour, warm highlights, cool rim light and expressive faces. Distinguish worn painted metal with hard edge highlights, leather with softer folds and fabric with broad matte shadows. Prioritize readable shapes over surface scratches at match size.

[Human key poses](2026-12-25-fighters-b-human-poses.png) show ready, sprint and fire across the top, then crouch, hover and landing. Use this sheet as a motion reference. Preserve the equipped weapon and its actual aim angle throughout.

## Human review

The [archived pilot](../../art/characters/atompunk/human-v4-review/prototype.zip) contains the experimental files at their project paths, outside the playable build. In prone, the rigid belt cut the waist in two, the thigh terminated at the hip and overlapping outlines split the elbow. Boots also lost contact or pointed the wrong way in low poses. Retire this construction for the new Human.

Use the [single painted prone study](2026-12-25-fighters-prone-study.png) to judge continuity, weight and silhouette. This is concept art. In the playable version, fit the shoulders and hands to the equipped weapon and align the visible body with existing hit zones.

## Selected approach and alternative

1. **Live 3D with a side camera (selected).** Animate one continuous skinned body in Blender. Correct the shape of the waist, elbows and knees at deep bends. Fit clothing to the same skeleton, attach rigid armor separately and use painted shading. This supports continuous aim and equipment swaps. Check the style and the rendering cost alongside PixiJS before integration.
2. **Whole frames from Blender.** Render complete poses and synchronized outfit passes for PixiJS. This preserves the authored silhouette at low runtime complexity. Each extra aim direction, transition and outfit increases the frame count and texture budget.

## First milestone · Human in Blender

Deliver the editable skinned character, its animated GLB and an isolated orthographic WebGL review stage. Start with a single field outfit and a training carbine. Inspect standing, one-knee and prone silhouettes plus transitions in both directions. No changes to the match renderer or player loadouts during this stage.

## Second milestone · Human likeness and outfit detail

Use the first body in the [painted lineup](2026-12-25-fighters-b.png) as the identity reference and the [pose sheet](2026-12-25-fighters-b-human-poses.png) for the action silhouette. Keep the existing 25-bone armature, gun grip, camera scale and 238-frame action.

- Rebuild the brow, lids, nose, ears and jaw to give the fighter a focused expression. Follow the jaw and upper lip with short stubble. Check that the pupils and eyelids stay on the face in profile and three-quarter views.
- Replace parallel hair spikes with asymmetric swept waves, a raised front curl, broken highlights, shadowed roots and tapered ends. Keep hair independently attached to the head.
- Improve the material separation between the cotton shirt, blue work trousers, leather boots, pouch, harness and chipped enamel armor. Use larger folds and legible seams, brass fasteners and edge wear. Preserve the waist and joint continuity across the full action.
- Compare the previous and revised Human at equal scale. Review close-ups, standing, kneeling and prone, check contact on all frames and capture the browser model in motion. Keep selectable customization and match integration separate.

[Review the second Blender pass](../../art/human-live/README.md) with the matching browser captures and source files.

## Third pass · Human expression and silhouette

Retain the approved painted 3D approach. Fit a narrower eye opening to each cheek, recess the brow, shorten the nose and square the chin. Shade the jaw and hair in larger, directional planes. Check both the side view and the three-quarter portrait. Lower the carbine in the ready pose to expose the chest harness while keeping both grips constrained. Review all held poses, support contacts, facial details at match size and the full animation.

## Review before match integration

1. On a separate range, review one Human lowering from standing to kneeling to prone and rising again. Show the sequence at normal speed and paused at the deepest bends. Compare at match scale and close up. Keep matches, saves, collision and controls unchanged.
2. Check ground contact at planted soles, the supporting knee and the prone elbows. The hips follow the trunk, the belt wraps around the pelvis and fabric continues across the joints. No hovering, detached outlines or reversed boots. Review both directions with level, high and low aim. Keep both hands on the weapon during two-handed fire.
3. Keep hair, gear, boots and armor separately addressable. Outfit selection, variants and saved customization are deferred to a separate milestone. At that stage swap boots and torso gear independently, including while prone. Check for clipping and consistent weight. Overlay hit zones, weapon grips and the muzzle. Reject any mismatch between the visual pose and gameplay.
4. After the movement review, check the full run, jump, flight, landing and recoil set. Compare readability on the four maps and measure frame times and memory with eight fighters on desktop and phone before expanding to all bodies.

## Built-in ImageGen prompt set

### B · Painted reference

Inputs in order — existing five-body pose review (.playwright-mcp/character-idle-all-v2-first.png), [base comparisons](../../art/characters/atompunk/base-samples/reference-comparison-v1.png), [equipment board](../../art/characters/atompunk/reference-board.png).

Create a gorgeous new art direction lineup of our five ORIGINAL playable fighter sprites for Void Strike Zero-G, a fast side-scrolling atompunk jetpack arena game. IMAGE 1 is the exact roster to upgrade, keep the faces, order, relative proportions, scale and identity of those five fighters. IMAGE 2 is a closer view of their heads & materials. IMAGE 3 is the in-house modular gear and color design language reference. Discard all interface imagery. Single cinematic ULTRAWIDE 2.5:1 image of FIVE separate FULL-BODY standing characters facing RIGHT. One row only. Equal spacing, about 80 percent frame height, aligned soles, all feet, ears, antenna, packs and entire weapons fully visible, even the rightmost muzzle. Front orthographic camera, no foreshortening. Clear gaps between silhouettes. Center the lineup. Neutral smooth midnight petrol blue-gray studio backdrop and floor with soft elliptical shadows, slight cool haze behind them, nothing else. Absolutely no text, titles, badges with writing, panels, borders, prop displays or extra characters.

Style target B: expertly inked and hand-painted tactile 2.5D game sprites with dimensionally modeled, beautifully lit forms. Rich dark contours with selectively broken bright rim light, crisp elegant cel-shadow shapes plus smooth sculpted modeling inside them. Broad readable light/dark masses, strong character acting. Exquisite facial likeness to references. Bold slightly exaggerated chunky proportions, 3.6 heads tall, compact boots and articulated limbs, confident flexed open athletic stance with weight on bent knees. Each figure in the same three-quarter side view looking to the right, with a slightly different characterful pose. Two hands grip a compact short, dark gunmetal retro carbine with walnut details, held low across waist, muzzle tilted slightly down to the RIGHT, safe trigger discipline, no firing. No crossed legs. No helmet. Each wears a visible small twin RED enamel cylinder jetpack with brass bands and black exhaust cones on back (left of their silhouette), unlit. Warm amber key from upper right, cool cyan backlight from left outlining hair, nicks in painted metal and packs, subtle occlusion under leather straps, cog joints and ceramic plates, tangible worn leather. No glossy toy or photoreal finish. Simple enough that fighters can still read at 72px tall.

Left to right exactly: 1. Strong adult man, tan, swept dark chestnut forelock, stubble and determined heavy brows. A cream ribbed tank, bare muscular arms, chest harness, a single chipped red shoulder guard, petrol blue utility trousers and brown leather lace-up work boots. 2. Athletic adult woman, auburn ponytail, freckles, confident focused face, fitted ivory armor over a charcoal tank, bare arms, teal mechanic trousers, orange leather gloves and brown boots. 3. Exact vintage box-shaped metal robot with a small red antenna ball, two BIG round glowing amber lamp eyes, tiny slot mouth, chipped warm ivory enamel with red paint trim, red forearms, square riveted torso, thin exposed piston joints, large ivory boots. 4. Stocky lime green TOXIC lizard mutant, distinctive spiked scalp, orange spots, yellow slit eyes, short blunt snout and tusks, rugged scavenged ochre and charcoal shoulder armor, olive cargo shorts and exposed clawed lizard feet. 5. The sly gray striped tabby CAT with big golden eyes, pointed ears, cream muzzle and flowing ringed tail curved to its LEFT. Short red neck scarf, light tan flight jacket and dark fitted trousers, paw feet. Keep their expressive faces unobstructed. All are battle-ready grown-up fighters. Beautiful production art for a coherent side-scrolling game.

### A · Pixel treatment

Input — B.

Edit this particular original 5-character sheet into truly crisp hand-placed low-resolution PIXEL ART suitable for our side scrolling action game. Preserve the wide 2.5:1 aspect ratio, exact complete five-character lineup, same silhouettes, individual expressions, stance, order, open faces, outfit designs, weapon designs, red packs and cream-red accents of the source. Same framing head to toe. Do not add people, writing or graphics. Each character now looks exactly like a classic 72 pixel high arcade sprite shown at huge NEAREST-NEIGHBOR magnification. This distinction is essential! Create visibly LARGE individual square pixels. Use the same perfectly aligned chunky pixel grid throughout the picture, 240 pixels across the entire composition including background. Every edge and curve is visibly stair-stepped, NO smooth curves anywhere. Highlight clusters made from 2 or 3 adjacent squares. 1 source pixel nearly black outlines. 4 value ramps, warm gold and cold cyan pixel highlights on the silhouette. Use bold simple iconic shapes, deliberate sharp clusters, selective dithering, readable vivid faces and strong large eyes at play scale. Rich console arcade pixel art with superb attention to character, no pixelation filter on a painting, no blurry upscaling. Same plain dark slate petroleum studio setting simplified into four flat dark blue pixel bands and muted pixelated oval floor shadows. Frame all five fighters entirely, including the final muzzle. No other objects, no lettering.

### C · CG treatment

Input — B.

Re-render this original 5-character lineup as an exceptionally high quality real 3D animation production test from Blender Cycles, physically modeled with beautiful surface materials. Preserve the wide 2.5:1 aspect ratio, the EXACT full five original fighters, same order, mature expressions, outfit designs, open faces, short weapons, cream red and ochre accents, red jetpacks, stance and orthographic framing head to toe. DO NOT keep the illustrated style. The whole point is to show a very distinct 3D look. No black outlines or drawn marks whatsoever, no toon shading, no outlines around muscles. Aim for the look of a beautifully lit CG animated feature with expressive stylized 3D anatomy. Very dimensional, rounded forms with thick beveled edges; cinematic global illumination, visible real light bouncing between surfaces, nuanced soft shadows, soft matte skin with subsurface scattering and fine freckles, sculpted swept locks of hair with subtle individual strands, visible seams on canvas pants, textured wrinkled leather on jackets and boots. Intricate but readable physically based enamel and tarnished brass, red metal jetpack tanks, striking eyes. The box robot has incandescent golden lightbulb eyes and strong realistic anisotropic reflections, the green lizard has matte pebbled scales, the tabby cat has soft detailed strand fur with a few whiskers. Keep original stylized proportions, oversized heads, strong compact grown-up action hero silhouettes. Soft studio light from right and beautiful cyan rim light from behind left. All five stand on the same plain matte blue-gray slate studio floor with genuine soft contact shadows and a faint reflection, same smooth deep petrol background. All feet and entire guns in frame. No captions, text, interface, other figures or scenery. These are real living characters in a computer animated movie, avoid plastic action figures or miniature bases.

### Tunnels gameplay mock-up

Inputs in order — live Tunnels east gallery, B.

A highly precise gameplay paintover. IMAGE 1 is the exact background and UI to preserve: a 1600 × 900 in-game screenshot from our original side-scroller Tunnels. IMAGE 2 is a character design sheet with the five new hero looks. Make a single convincing screenshot of the exact stage in image 1 with the new playable characters from image 2 IN ACTION at tiny real gameplay size. Preserve the existing game HUD in full, all numbers, the original pixel-perfect background, shaft, '07', three ledges, metal posts, crate, glowing pickups, red barrel and cart. Don't zoom, don't move any part of the level, no cinematic framing. ONLY swap the cat and populate the existing empty ledges and air with four more small fighters from image 2. Five characters total.

EXTREMELY IMPORTANT: the characters are SMALL like the cat in IMAGE 1. About 72 to 80px tall in a 900px tall frame, less than one tenth of the screen height. Match their stance and facing to the action below. Do NOT repeat the lineup. Each fighter is unique. Use those specific beautiful 2.5D hand-painted designs with crisp dark contours, warm work lamp reflections and narrow cool teal backlight from the cavern. Red packs. Sharp readable silhouettes. Believable contact shadows. 
- Keep the tabby cat in the exact spot on the bottom ledge, facing right, in a low run carrying the carbine, same size but now wearing its tan jacket and red scarf with trailing tail. 
- The brown-haired man is on the left end of the TOP ledge facing right shooting a short burst, red shoulder pad, tiny warm muzzle flash.
- The green reptile crouches on the right of that same top ledge, next to the crate.
- The square ivory robot is hovering up in the empty vertical space immediately LEFT of the middle ledge, with a gorgeous little blue jet flame pointing down, bent knees, eye lamps glowing gold, aiming to the right.
- The auburn ponytailed woman in her cream vest, teal trousers is aiming LEFT at the robot from the right end of the middle ledge, a muzzle flash and a couple of sharp golden streaks.
This is a full 16:9 gameplay screen at the same zoom at action scale. Preserve generous negative space and readable UI. No large figures. No added titles, captions, labels or card layouts.

### B · Human pose sheet

Reference image — [painted lineup](2026-12-25-fighters-b.png).

Create a production character animation KEY POSE SHEET for the original side-scroller Void Strike Zero-G. Use ONLY the leftmost adult man in the attached image as exact design reference. Repeat the SAME fighter six times, once in each pose. Match style B with utmost fidelity: beautiful hand-painted 2.5D arcade illustration, bold articulated shapes, confident ink contour, broad areas of cel shading with painterly lit volume, warm gold key light from upper right and thin cyan rim from left, textured worn paint. Identical big swept chestnut hair and confident heavy eyebrows, short stubble, warm skin, muscular bare arms, one chipped red shoulder guard on the viewer-facing arm, cream tank, crossed brown harness, leather fingerless gloves, compact red cylindrical brass-banded jetpack on his back, blue work trousers, belt pouch, large brown lace-up boots. Same compact roughly 3.6 head-tall stylized proportions, same barrel length and dark steel carbine with walnut foregrip in all six. Hands must have an anatomically plausible two-handed grip. The face remains clear in every pose. No helmet, no new gear. Keep the hero recognizable at 72 pixels tall.

Landscape 16:9 studio model sheet. Strict TWO rows of THREE full-body drawings each with lots of room between, no border lines, same scale, no captions or numbers or titles anywhere. Deep petrol blue charcoal studio background with faint lighter blue haze and soft small contact shadows beneath grounded feet. Side-on orthographic gameplay camera, ALL facing RIGHT. Complete silhouettes including all boots, toe tips, flame and gun muzzle, never crop. Equal head sizes across the six images. Make the body mechanics clear, avoid duplicating poses.

Top left: ready stance EXACTLY like leftmost character in the reference, relaxed weight, rifle held low diagonally. Top middle: full sprint in mid stride to the right, strong lean, leading knee lifted, trailing leg fully extended behind, weapon tucked close, both boots off ground. Top right: plants both boots far apart to brace, shoulders the rifle, aims horizontally right with cheek at stock and FIRES, small bright starburst at muzzle and a warm bounce on his face, subtle pushback. 
Bottom left: deep low combat crouch, rear knee almost touching ground, front foot planted, sights aligned pointing level right, no firing. Bottom middle: jetpack hover, slightly leaning forward above floor, boots hanging with one leg bent further than the other, short bright blue exhaust plume from the pack BEHIND his knees directed down and back, weapon angled slightly down, no firing. Bottom right: hard landing, low wide compression, leading boot planted ahead, trailing boot splayed behind, torso leaning down, left hand touching ground for balance, carbine held in his other hand angled forward toward the right away from body, little dust puff under boots. No fire. A beautiful cohesive, readable and dynamic 6-pose sheet. No environment, no logos, no interface.


### Human · Prone study

Input — [Human key poses](2026-12-25-fighters-b-human-poses.png).

Paint ONE single beautiful fully integrated hand-drawn key animation cel for the side scrolling 2.5D video game Void Strike Zero-G, landscape wide 2.8:1 composition. The reference sheet is for design identity and style ONLY. Reproduce the exact same adult male hero as the reference, in a NEW perfectly anatomically credible PRONE horizontal lying-down pose aiming his carbine to the RIGHT. The hero is lying flat belly to the earth. Pure side view, orthographic side-scrolling gameplay camera, not looking towards viewer, toes far LEFT, gun muzzle far RIGHT. Show the complete silhouette with generous margin all around. No words, no other poses. Solid deep dark petrol background. The entire hero is ONE uninterrupted painting with weight and anatomical gesture, no paper puppet or detached joints.

His cheek touches the stock, eye aligned along sights, elbows planted on the floor, near arm has muscular upper arm angled down slightly forward to a softly rounded grounded elbow with forearm angled up to the trigger. Far hand cradles the front of the weapon, two hands only. Chin above gun, face entirely readable, big swept-back brown hair, short stubble, stern eyebrows. A single domed scratched red and brass pauldron. Arms have continuous skin, NO outlines cutting across elbow or bicep joint. Cream tank top under leather chest straps shows soft fabric folds stretching from armpit down ribs to waist. Compact worn red rocket cylinder with brass bands tightly strapped HORIZONTALLY along the back. Continuous torso from shoulder to waist to hips. Natural trouser waistband wraps subtly around the waist and disappears UNDER the overlapping shirt at the belly, one slim leather strap, flat small brown belt pouch on top of outer hip. No vertical slab belt. The belly, pelvis and knees rest heavily ON THE SAME GROUND as the near elbow. Legs stretch behind to left in navy denim pants, attached small dark knee pads, continuous denim folds across knee and hip without a seam between thigh and pelvis. One leg nearly straight, the far one slightly bent outward and foreshortened. Boots extend naturally out from shins with the toes pointing down, toward left, soles angled away, other boot behind. Strong visual contact shadow connecting the whole body to ground. Dark steel compact carbine with wood grip, level to the right, no muzzle flash. Rich painted volume, warm amber sunlight and thin cyan rim along upper edge ONLY, confident dark outline over the outer silhouette but no internal outline at joints. Compact chunky body and exaggerated head matching reference, no lanky realistic proportions. Readable premium arcade painterly cel shading.
