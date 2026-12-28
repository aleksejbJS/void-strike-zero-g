# Character head designs and modular Robot face

This pass supersedes the visual designs in the [first fitting spec](2026-12-27-3d-headgear-spec.md).
Use the [four organic character sheets](../../art/human-live/headgear/concepts-v1/)
and [Robot face study](../../art/human-live/headgear/robot-faces-v2/Faces.png).
Read A through D in row order. The older Robot crown sheet is out of scope.

| Fighter | A | B | C | D |
| --- | --- | --- | --- | --- |
| Human | Striped scarlet infantry helmet | Sand siege armour with canvas wrap | Blue rescue helmet with caged lamp | Graphite plates with scarlet crest |
| Female Human | Turquoise racing pilot | Ribbed leather cap with raised goggles | Ivory pressure shell with aqua shield | Red interceptor with wing fins |
| Toxic | Flame quills | Banded ram horns | Turquoise sail | Basalt dragon horns with pale tips |
| Cat | Knotted scarf | Radio headset | Copper and turquoise flight goggles | Winged midnight brow guard |
| Robot eyes | Amber scowl | Cyan camera iris | Amber wink | Red V-shaped glare |
| Robot jaw | Hinged teeth | Slanted vent | Luminous grin and fang | Tusked armour |

## Behaviour

- Model the parts in Blender at the individual skull's rest coordinates.
  Keep the faces readable from the combat and fitting cameras. Preserve
  the pilot's ponytail, Cat's ears and Toxic's snout.
- Keep each Robot eye assembly independent of the lower jaw. Provide all
  sixteen illustrated pairings and allow either original half to be restored.
  Keep the original finish when the colour control is at its default.
- Maintain the current rig, poses, weapon alignment and gameplay bounds.
  The menu and combat must render the same selection. Retain the five
  visor choices for other characters and support existing saved builds.

## Review

Inspect the exported parts with their actual combat heads, all Robot
pairings and original halves, idle, kneeling and prone. Check that the
menu shows both controls and that changing one leaves the other intact.
Test the asset catalogue and run type checks and the game build.

## Agreed slot mapping

On Robot, helmet IDs round, box, dome and angular now mean jaws A to D.
Visor IDs strip, glass, slit and t mean eyes A to D. The fifth unlock,
eyes, retains twin lenses. Each none restores the corresponding stock
part. Both none restore the aerial. Existing unlocks and serialized fields
remain in place. The illustrated fallback keeps its own original catalogue.
