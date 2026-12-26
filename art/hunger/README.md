# Crown Dome source art

The [spec and camera comparisons](../../docs/plans/2026-12-25-hunger-spec.md) describe the two reference shots. The [game scene](../../src/game/render/scene/hunger/crownTheme.ts) combines a painted stadium, an orthographic equipment atlas, lights and 2D silhouettes. The [level](../../src/game/data/level.ts) owns the playable geometry.

## Blender

Open [props.blend](props.blend) in Blender 5.2. The Cycles camera looks along +Y. Preserve the 1536 × 1024 transparent [render](props.png) and crop boundaries in [assets.ts](../../src/game/render/scene/hunger/assets.ts). All coordinates are pixels from the top left. The in-game sponsor placements fill the empty display.

| Part | Origin | Size |
| --- | --- | --- |
| Suspended display | 0, 0 | 896 × 768 |
| Cable camera | 896, 0 | 640 × 384 |
| Floodlight bank | 896, 384 | 640 × 320 |
| Deck fascia | 0, 768 | 896 × 256 |
| End guard | 896, 704 | 320 × 320 |
| Recessed lamp | 1216, 704 | 320 × 320 |

To render hand edits from the repository root, run

```sh
blender -b art/hunger/props.blend -o //props -f 1
cwebp -q 94 art/hunger/props0001.png -o public/assets/maps/hunger/props.webp
```

To rebuild from [geometry](props.py) and [studio setup](studio.py), save any hand edits separately first. The following replaces the Blender file and PNG.

```sh
blender --background --factory-startup --python-exit-code 1 --python art/hunger/props.py
cwebp -q 94 art/hunger/props.png -o public/assets/maps/hunger/props.webp
```

## Backgrounds and built-in ImageGen prompts

The [runtime assets](../../public/assets/maps/hunger) include the [model sheet](../../public/assets/maps/hunger/props.webp) and two full-frame backgrounds encoded with cwebp at quality 92. The renderer blends the plates once into a continuous vertical panorama. All equipment, HUD and action are rendered separately.

### [Bowl](../../public/assets/maps/hunger/bowl.webp)

Input — [ring concept](../../docs/plans/2026-12-25-hunger-ring-concept.png).

Extract and reconstruct a single clean 16:9 widescreen BACKGROUND LAYER texture from this game screenshot. Exactly the same art, colors, layout, stadium lighting and view, no game. Looking straight across the gigantic indoor arena at night. Keep ONLY the distant environment behind the fighters: dark wine and deep purple near-black ceiling with curved iron trusses along the very top, curved tiers of dark cheering crowd silhouettes, golden warmly lit entrances with silhouetted figures and lit VIP windows at left and right, thin amber LED arcs. At left and right the audience rises high to 22% screen height, swooping down in the center. Separate the masses of spectators with evocative glowing purple lilac haze. The center 40% of the frame is particularly empty quiet dark smoky violet air so the action layer can be added later. Very bottom 12% of the frame shows an energetic silhouette crowd with raised hands in foreground purple haze as in the reference. Beautiful hand-painted stylized game art with smooth gradients, precise art direction matching this exact picture. 

Remove the ENTIRE HUD, scoreboard, credits, text, letters, logos, ads, icons and overlays. Remove every character and item, platform, rail, floor, barrel, rope, jumbotron, banner, foreground light fixture, white spotlight beam and sparks, we add those separately later. No screen in the middle, no standing area, no stage, no people on the field. The bottom is filled with silhouetted cheering spectators. It is just the atmospheric continuous edge-to-edge picture behind everything. Keep it dark and richly saturated exactly like the background in the input, with crisp detailed silhouettes at sides and low contrast in center, no starry sky. Landscape full-bleed 16:9.

### [Roof](../../public/assets/maps/hunger/roof.webp)

Input — [dome concept](../../docs/plans/2026-12-25-hunger-high-concept.png).

Extract and reconstruct a 16:9 full bleed landscape BACKGROUND texture from the provided game screenshot, showing ONLY the breathtaking domed glass ceiling and far-off stadium bowl through violet mist. Preserve EXACT composition, camera, scale, brightness, atmospheric depth, hand-painted rendering style and colors. At the top center cropped by upper frame, glowing circular oculus with gold lamp segments. Moon, blue-violet night clouds through the curved glass panels, massive black steel ribs of the cupola converging on the oculus overhead. A few dark cables at top corners. Middle 50% is a serene atmospheric empty expanse of periwinkle and muted rich purple smoky air, gradient luminous mist. At the very bottom quarter of frame the distant sweeping curved rim of the arena, golden LED arcs slightly higher at edges and lower at center, tiny silhouetted audience glimpsed deep down at bottom. Preserve the distinctive sense of being VERY high in the air. 

REMOVE all the foreground: no stage, no platforms whatsoever, no lights hanging on cables, no flags, no banners, no camera, no HUD, no words or numbers or logos, no fighters, no items or weapons, no ad boards, no overlays, no bright spotlight beams. Paint the big empty space behind the platform. This image must be a clean plate for a game backdrop almost identical to the environment behind the action in this picture. Match dark and light areas precisely. No additional content.
