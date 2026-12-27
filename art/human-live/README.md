# Human · Live 3D study

The [combat exports](combat/README.md) are used by the playable match. This directory also contains the separate high-detail viewer and its original source files.

Open [Human.blend](Human.blend) in Blender 5.2. The camera view starts with overlays hidden. Toggle overlays to select bones. The source and [GLB](Human.glb) share a single 26-bone armature and a 238-frame action sampled at 30 fps. The video (video, kept locally) comes from the WebGL viewer.

| Frame | Pose |
| --- | --- |
| 1 | Standing ready |
| 44 | One knee down |
| 105 | Prone |
| 135 | Start rising |
| 173 | One knee down |
| 218 | Standing ready |

## Likeness pass

The [portrait](review/portrait.png) and [three-quarter view](review/three-quarter.png) show the revised eyes, brows, jaw, stubble and hair. Eleven color maps are embedded in both files. The fitted eye surfaces use a dedicated iris texture. The WebGL renderer uses vertex colors for local contact shading. Use the Portrait button to follow the head during the action. The side view resets framing.

| Previous | Revised |
| --- | --- |
| ![Previous](review/previous-stand.png) | ![Revised](review/1.png) |

[One knee](review/44.png) · [Prone](review/105.png) · [Cycles render](review/blender.png)

| Previous portrait | Revised portrait |
| --- | --- |
| ![Previous portrait](review/previous-portrait.png) | ![Revised portrait](review/portrait.png) |

[Original study](review/before.png) · [Small viewport](review/match-scale.png)

The ready pose now holds the weapon below the harness. Only the review action uses these changes. Hair and equipment keep their existing attachment slots.

## Sliding jetpack

The Pack bone follows Chest and slides the tanks through fixed guides with a small outward tilt. The motion starts as the head tips forward on the way to one knee. The original 75 animation tracks and equipment slots are preserved. The contact check covers both the moving tanks and the fixed guide faces on every frame.

[Before and after](roster/PackComparison.png) · Half-speed drop and recovery (video, kept locally)

## Preview

From this directory, run `npm ci` and `npm run dev` with the root development dependencies installed. Open http://127.0.0.1:3041/. Drag to orbit, scroll to zoom, right-drag to pan. Use the timeline, pause, slow motion or pose buttons to inspect contact. The ink and rim shader lives in the viewer. Blender uses its own studio lights and Principled materials.

## Rebuild and verify

From the repository root, with Blender 5.2 on PATH, run the commands below. Rebuilding replaces the two generated model files. Save manual edits under another name first.

```sh
blender -b --factory-startup --python-exit-code 1 --python scripts/human-live/build.py -- --check
node scripts/human-live/review.mjs
```

The Blender check reads the saved file, checks active UV layers and packed textures, evaluates the floor clearance and joint displacement for each frame and tests planted contacts in the held poses. The browser check requires the preview server and Playwright Chromium.

## Scope

This scene is an isolated study. The torso, arms and legs form one deformable surface. The current shirt and trousers use material regions on the body. The portrait, hair, boots, harness, waist gear, pauldron, knee guards, jetpack, carbine and gloves are separate meshes. Both palms follow the demonstration weapon. Swappable outfits, live aim, ragdoll, hit-zone matching, movement controls, performance tuning and match integration remain outside this milestone.

The study mesh has 80,336 triangles before the outline pass. Check frame costs and reduce detail for match scale before using it with multiple fighters.
