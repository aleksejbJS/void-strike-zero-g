# Live combat models

Last Stop gameplay (video, kept locally) · [Stances](Stances.png) · [Aim](Aim.png)

The video joins five offline matches in the order Human, Female Human, Robot,
Toxic and Cat. Each segment contains 78 browser frames at 25 fps with scripted
inputs and a controlled clock. This is a visual check, not an FPS benchmark.
The stills use the game rigs, materials and machine gun at a larger review scale.

## Rebuild

Run these commands from the repository root after changing any source GLB.

```sh
npm ci --prefix art/human-live
node art/human-live/export-combat.mjs
npm test -- src/game/render/live
```

The exporter writes the five copies in `public/assets/combat`. It removes the
study carbine, resamples the clip, simplifies geometry and reduces the color
maps. The Blender files and high-detail GLBs remain independent.

| Fighter | Triangles |
| --- | ---: |
| Human | 28,540 |
| Female Human | 29,976 |
| Robot | 16,445 |
| Toxic | 27,985 |
| Cat | 23,063 |

## Runtime

The playable match loads one shared WebGL stage per game layer. Each visible
fighter uses its own animation state. Models of the same type share geometry
and are posed sequentially into separate regions of a 3×3 texture. Pixi draws
the regions in world space with the existing camera, visibility and effects.
The live shader shares the study's painted lighting and omits the second
outline pass. The original drawing remains available while loading, on older
builds without a body ID, on unsupported devices and when the batch is full.

The current weapon art is a plane between the gloves. During a stance change
the visible weapon follows the chest for up to 193 ms while collision and shot
origins switch immediately. The match and [3D fitting room](../fitting/README.md) share
tints, markings and sliding pack mounts. Team tint, weapon selection and hit
effects stay in the match. Other accessories, spectator tiles and post-death
ragdolls still use their previous systems.
