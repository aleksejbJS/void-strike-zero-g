# Independent fighter studies

[Lineup](Lineup.png) · Motion (video, kept locally) · [Ready](Stand.png) · [Kneeling](Kneel.png) · [Prone](Prone.png) · [Portraits](Faces.png) · [Three-quarter view](Angle.png)

Run the [stage](../README.md#preview) from its own directory. The [full cast](http://127.0.0.1:3041/?fighter=lineup) uses one static camera. [Compare](http://127.0.0.1:3041/?fighter=team) synchronizes the four new characters. Each individual page loads only its own GLB.

| Character | Source | Export | Bones | Triangles before outline | Embedded images |
| --- | --- | --- | ---: | ---: | ---: |
| [Female Human](http://127.0.0.1:3041/?fighter=female) | [Blender](female.blend) | [GLB](female.glb) | 25 | 87,258 | 10 |
| [Robot](http://127.0.0.1:3041/?fighter=robot) | [Blender](robot.blend) | [GLB](robot.glb) | 20 | 46,876 | 13 |
| [Toxic](http://127.0.0.1:3041/?fighter=toxic) | [Blender](toxic.blend) | [GLB](toxic.glb) | 26 | 81,862 | 13 |
| [Cat](http://127.0.0.1:3041/?fighter=cat) | [Blender](cat.blend) | [GLB](cat.glb) | 33 | 66,070 | 12 |

## Sliding jetpacks

[Before and after](PackComparison.png) · Half-speed drop and recovery (video, kept locally)

The comparison shows Human, Robot, Toxic and Cat from top to bottom. Fixed packs are on the left. New packs are on the right. Each Pack joint follows its own torso. Robot uses shorter travel on ChestLift, Human and Toxic move early to clear the hair and crest, and Cat tilts the nozzles up to clear the moving tail. The current Female Human also has shorter stationary guides. Its 75 motion tracks are unchanged from the first sliding mount.

## Character studies

[Toxic head](ToxicFace.png) · [Armor](ToxicBody.png) · [Open jaw](ToxicJaw.png) · [Full body](ToxicStand.png) · [Prone](ToxicProne.png) · Motion comparison (video, kept locally)

The previous Toxic is on the left. The update gives the fighter a broader snout, amber slit eyes, curved tusks, painted scales and rolled shoulder rims with chipped paint. The jaw and shoulder pads were fitted to clear the carbine and tusks across all 238 frames. All 78 animation tracks match the previous export within 0.0001. The pack and guides passed clearance checks at every frame and all 237 midpoints.

[Robot head](RobotFace.png) · [Head and torso](RobotBody.png) · [Full body](RobotStand.png) · [Prone](RobotProne.png)

The original Robot is on the left. The update adds beveled face and chest covers, curved amber lenses, layered side hubs, a slotted grille, metal shoulder bearings and riveted greaves. Painted maps define the chipped ivory finish and worn red marking. The 60 original animation tracks match within 0.0001. The pack and guides passed clearance checks at all 238 frames and the 237 midpoints between them.

[Female Human portrait](FemaleFace.png) · [Three-quarter view](FemaleAngle.png) · [Full body](FemaleStand.png)

The previous model is on the left. The scout has a continuous sculpted face, fitted eyelids and brows, painted freckles and layered copper locks. The ponytail uses the original Pony and Tress bones.

[Sliding mount comparison](FemalePack.png) · Drop and recovery at half speed (video, kept locally)

The fixed pack is on the left. On the right, the Pack bone follows the chest and slides the tanks down the runners as the scout goes prone. The nozzles tip up by 9 degrees to clear the belt. The same motion runs in reverse on recovery. All 72 original tracks match the prior GLB within 0.0001. The three new tracks belong to Pack.

[Cat portrait](CatFace.png) · [Cat three-quarter view](CatAngle.png) · [Cat full body](CatStand.png)

Each Cat comparison shows the previous model on the left. The current model uses one continuous muzzle and cheek surface, recessed ear shells and amber irises fitted to the eyelids. Directional color maps define the fur on the head, feet and nine-link tail. The comparison uses the same camera, lighting and animation frame for both versions.

[Earlier Toxic brow study](ToxicBrow.png) shows the former separate brow meshes on the left and the sculpted cranial ridges on the right, captured at the same camera angle.

Each file contains its own armature and a 238-frame action at 30 fps. Use frames 1, 44 and 105 for shared review poses. The rest bones, leg paths, upper body keys, grip offsets and recovery timing belong to the individual fighter scripts. The two-link solver and modeling utilities are shared. The analytic hand targets assume the supplied carbine.

Blender object properties expose the slot names. The pack, weapon, gloves, waist gear and feet are separate objects. The ponytail belongs to the hair mesh. The tail and scarf are separate Cat objects. Major clothing regions are painted onto the deformable surface. Alternative garments will need fitting and weighting per rig. There is no equipment menu or live match controller in this study. Profile and simplify the meshes before match integration.

## Reproduce

Run from the repository root with Blender 5.2 on PATH. The first command overwrites the specified fighters' Blender and GLB files. Preserve any manual edits separately. The review commands need the preview server, Playwright Chromium and FFmpeg.

```sh
blender -b --factory-startup --python-exit-code 1 --python scripts/roster/make.py -- robot female toxic cat
node scripts/roster/review.mjs
node scripts/roster/review.mjs clip
ffmpeg -v error -framerate 30 -start_number 1 -i /private/tmp/vscrew/%d.jpg -frames:v 238 -c:v libx264 -preset fast -crf 15 -pix_fmt yuv420p -movflags +faststart art/human-live/roster/Motion.mp4
```

The Blender check evaluates all frames for finite geometry, ground penetration and excessive joint displacement. It checks planted feet and loaded knees at six review frames. Each frame must retain contact between the tanks and the guide faces marked MountGuide. The moving assembly is checked against every other mesh outside the harness. The fixed guides are checked separately against the head, hair, crest, waist, antenna, scarf and tail where present. Other garment collisions are outside this check. The browser check exercises playback, head tracking, pose controls, desktop comparison and phone layout.
