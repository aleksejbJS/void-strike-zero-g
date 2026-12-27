# Live 3D roster · Painted direction B

## Scope

Build the remaining four [body presets](../../src/game/build/characterBases.ts) for the standalone 3D viewer using the [painted lineup](2026-12-25-fighters-b.png). Preserve the current Human model, exported GLB and motion clip unchanged. Keep matches, saves, hit zones and the customization UI outside this milestone.

| Preset | Silhouette and materials |
| --- | --- |
| Female human | Auburn ponytail and side locks, freckles, ivory armor, dark base layer, teal trousers and leather boots |
| Robot | Ivory riveted shell, amber circular optics, red antenna and forearms, articulated metal struts and broad feet |
| Toxic | Stocky green reptile, spots, spines, jaw tusks, scavenged ochre armor, olive shorts and claws |
| Cat | Gray tabby markings, triangular ears, amber eyes, red scarf, tan flight jacket, dark trousers and ringed tail |

## Approved motion architecture

Each fighter owns an independent rest skeleton, bone lengths, pose keys, support placement and timing. Use the same primitive modeling tools, coordinate system and analytic reach math. No Human animation clip or retargeted Human armature. Use a layered spine and ponytail chain for Female, rigid motor joints and a telescoping waist for Robot, a low broad stance with jaw articulation for Toxic and a flexible tail chain for Cat. Fit the carbine independently in each action.

## Deliverables and review

- Deliver an editable Blender scene and an animated GLB per fighter. Keep the pack, weapon, hair, armor and tail addressable where present.
- Provide fighter selection, framing, orbit, animation playback and scrubbing on the local stage. Keep the same side camera for direct comparison.
- Render a lineup and inspect the face, two-hand grip, lowered stance, prone clearance and recovery for each model. Check that the exported animation, packed colors and contact shading survive browser loading.
- Recheck the existing Human files against their pre-work hashes. Document any remaining limitations and the path to the live preview.

## Toxic brow refinement

Sculpt both supraorbital ridges into the same continuous skull surface. Blend the inside corners into the nasal bridge. Preserve the downward slope toward the nose and keep the slit pupils visible. Check the original side camera, three-quarter views, the front and a small gameplay-sized portrait. Retain the existing rig, motion, gear and other fighters.

## Cat likeness pass

Use the rightmost fighter in the [painted lineup](2026-12-25-fighters-b.png) as the reference. Aim for a confident half-smile, a small dark triangular nose, a single cream muzzle flowing into the cheeks, and amber eyes narrowed by tapered upper lids. The outer corners should lift toward the ears. Keep the far eye legible without a detached brow.

Use warm gray fur with three distinct forehead stripes, swept cheek markings, a light inner ear rim and pink ear interiors. Keep the cream paws and tail tip visually related to the muzzle. Large markings should read at gameplay size, with finer directional strokes visible up close.

Preserve Cat's animation, gear, slot names and tail articulation. Compare before and after at the same camera angle, then check the front, profile and three-quarter views. Inspect the held poses for scarf, muzzle and weapon clearance. Keep the other fighters unchanged.

## Female Human likeness pass

Match the second fighter in the [painted lineup](2026-12-25-fighters-b.png). Sculpt a softer jaw, a slender nose integrated with the cheeks, defined lips, thinner angled brows and fitted lids. Keep the focused green-eyed expression. Paint small irregular freckles across the bridge and cheeks with warm cheek color and subtle highlights.

Build a swept copper part, a curved front lock, a loose curl at the temple and a fuller tied ponytail with individual tapered ends. Paint directional highlights and dark roots. Preserve the existing Head, Pony and Tress joints, equipment slots, animation and other models. Review the same camera angles before and after, check small-screen readability and inspect hair clearance near the pack in all poses.

## Female Human sliding jetpack mount

Attach the jetpack to a dedicated child of the chest. Slide it down the back during the prone transition and return it along the same path on recovery. Preserve the original standing and kneeling fit, existing animation tracks and equipment slots. Check the head, hair and ponytail for intersections on all 238 frames in Blender. Inspect the harness and belt through the full motion and review the exported GLB in the viewer.

## Remaining jetpack mounts

The fixed pack intersects the head on Human, Robot, Toxic and Cat. Extend the sliding mount to those four models while keeping Female Human unchanged. Fit the travel to each rig, including earlier clearance for Human hair and Toxic's crest. Preserve the original body, head, weapon and accessory motion and the separate jetpack slot. Check all 238 frames per model for head and belt clearance and attachment to the harness. Also check the robot antenna and Cat's scarf and tail. Compare the exported models in the viewer during the drop and recovery.

The separate guide check found 36 frames of hair contact on Female Human. Shorten her fixed guides as well, preserving the existing pivot, travel and animation. Verify the stationary guides independently of the moving assembly for all five rigs.

## Robot likeness pass

Match the central fighter in the [painted lineup](2026-12-25-fighters-b.png). Prioritize the square front plate with four visible fasteners, circular amber lamps with bright centers and dark concentric bezels, recessed mouth grille, bronze side hubs and red aerial tip. Keep the lamp glow legible at gameplay size.

Use the same warm worn enamel across the face and chest. Distinguish the chest access plate from the darker side casing. Replace the solid red rectangle with a chipped red marking along the upper edge. Give the shoulder sockets and exposed joints contrasting steel, dark seams and warm metal rims.

Retain the 20-bone rig, all 60 animation tracks, equipment slots, working pack guides and other fighters. Compare the original and updated GLBs under identical lighting from the side and three-quarter views. Inspect the weapon grip and test pack and guide clearance throughout the 238-frame action.

## Toxic likeness pass

Match the fourth fighter in the [painted lineup](2026-12-25-fighters-b.png). Blend the cheeks into a broad blunt muzzle, define the nostrils, keep the angry brow continuous with the skull and fit amber eyes with narrow vertical pupils. Shape the bite around two large lower tusks, shorter teeth and a pale jaw. Keep the articulated jaw and spiked crest.

Paint irregular overlapping lime scales with warm orange markings and a lighter throat. Build curved ochre shoulder shells with rolled edges, inset fasteners, chipped paint and dark lining. Detail the straps and cuffs. Preserve the existing equipment slots, 26 bones and 78 animation tracks. Compare the same camera views, check open and closed jaws and review all 238 frames for pack clearance. Leave the other fighters unchanged.
