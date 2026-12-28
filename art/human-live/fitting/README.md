# 3D fitting room

[Human](Human.png) · [Wings](Wings.png) · [Cat](Cat.png) · [Mobile](Mobile.png) · [Match](Match.png)

The screenshots use an isolated browser profile with enough XP to inspect the
full catalogue. The view stays between the combat profile and an 18-degree
turn toward the face on every tab. Equipment tiles show the pack alone.

## Source and export

From the repository root, run the following command to regenerate the
equipment from the source script.

```sh
blender -b --factory-startup --python-exit-code 1 --python scripts/human-live/fitting.py
```

This writes [Fitting.blend](../Fitting.blend) and the shared runtime file
`public/assets/combat/fitting.glb`. The Blender scene spaces the objects out
for inspection after export. The game expects each object at its own pivot.

## Integration

The original pack stays on each [combat rig](../combat/README.md). The four
alternatives attach to the same sliding Pack bone. The menu carbine uses the
Weapon bone. A match draws the player's current weapon instead.

The five tint channels leave the original materials intact at preset colours.
Markings use positions on the unposed mesh, so the pattern follows movement.
The editor shares the game's rig and shader for its live preview and tiles.
Level gates, appearance storage and the network format are unchanged.
[Headgear and visors](../headgear/README.md) use the same fitting room and
combat rigs. Optional ears, tails and badges still use the 2D renderer.
