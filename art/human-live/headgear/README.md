# Equipment for five heads

[Compare the concept, previous model and new render](finish-review/index.html) · [Original Robot grid](finish-review/Robot-before.png)

[Headwear](Heads.png) · [Robot combinations](RobotFaces.png) · [Visors](Visors.png) · [Combinations](Combinations.png) · [Stances](Stances.png) · [Phone](Phone.png) · [Match](Match.png)

The inspection sheets use the real browser renderer and the combat models.
Columns run from Human through Female Human, Robot, Toxic and Cat. The first
row of the headwear sheet shows the original appearance. The stance sheet
uses the combat camera at a larger review scale. Menu and match screenshots
use an isolated browser profile with the catalogue unlocked.

## In-game previews

[Human](Human.png) · [Female Human](Female.png) · [Robot](Robot.png) · [Toxic](Toxic.png) · [Cat](Cat.png)

## Modelling and export

Install the Node dependencies in `art/human-live`, then run both commands
from the repository root using a temporary directory for full-size exports.

```sh
kit_dir="$(mktemp -d)"
blender -b --factory-startup --python-exit-code 1 --python scripts/human-live/headgear.py -- "$kit_dir"
node art/human-live/export-headgear.mjs "$kit_dir"
```

Blender generates [Headgear.blend](../Headgear.blend) and stages five GLBs in
each fighter's bind coordinates. Omitting the staging path writes full-size
GLBs directly to the game. The gallery spaces objects out after export.
Change the generators before rebuilding to retain edits.

The Node exporter welds vertices, simplifies the game meshes and quantizes
normals, UVs and vertex colours while keeping positions in rig space.
It publishes the five kits to `public/assets/combat/head-*.glb`.
The Blender scene keeps the detailed originals.

The Robot has separate stock optics and mouth meshes. Rebuild only this
fighter if the base head changes. The kit alone does not include them.

```sh
blender -b --factory-startup --python-exit-code 1 --python scripts/roster/make.py -- robot
node art/human-live/export-combat.mjs robot
```

## Slot mapping

The existing level, save and network identifiers select different geometry
and localized names for each fighter.

| ID | Human | Female Human | Robot jaw | Toxic | Cat |
| --- | --- | --- | --- | --- | --- |
| round | Infantry | Pilot | Clenched | Mohawk | Bandana |
| box | Siege | Aviator | Grille | Ram horns | Headset |
| dome | Rescue | Orbital | Grin | Fin | Goggles |
| angular | Centurion | Interceptor | Tusks | Dragon horns | Wingband |

The [Robot grid](RobotFaces.png) has five jaw columns, starting with the
stock mouth. The rows are stock, Scowl, Cyclops, Wink, Fury and Twin lenses.
Rows two through five and columns two through five cover the 16 illustrated
pairs. Blender checks all 20 new jaw and interchangeable eye pairings for
mesh intersections before export. The gallery includes linked jaw copies
for reviewing the matching A–D sets. The GLB contains only independent parts.

The visor colour default selects the model-specific lamp colour on Robot.
Both stock selections together restore the aerial. The other visors follow
the head and muzzle profiles. Optional ears, tails and badges are still 2D.

The fitting room preloads the current kit for its thumbnails. Combat loads
one kit per rig type on first use and applies the current fighter's choices
on each draw. Run the tests with the following command.

```sh
npm test -- src/game/render/live src/components/setup src/i18n/headgearNames.test.ts
```
