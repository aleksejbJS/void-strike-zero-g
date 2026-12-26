# Tunnels — Shaft 07 source art

The [map spec](../../docs/plans/2026-12-24-tunnels-spec.md) pairs in-game captures with the [east](../../docs/plans/2026-12-24-tunnels-concept.png) and [drill](../../docs/plans/2026-12-24-tunnels-core-concept.png) concepts. The [Pixi scene](../../src/game/render/scene/tunnels/shaftTheme.ts) combines a painted panorama with animated machinery, lights, dust and platform skins. Collision data comes from [level.ts](../../src/game/data/level.ts).

## Editable machinery

Open [props.blend](props.blend) in Blender 5.2. Cycles renders an orthographic view along +Y with +Z up. Preserve the transparent 1536 × 1024 [sheet](props.png) and the top-left pixel bounds in [assets.ts](../../src/game/render/scene/tunnels/assets.ts).

| Model | Origin | Size |
| --- | --- | --- |
| Cutter head | 0, 0 | 1024 × 1024 |
| Ore cart | 1024, 0 | 512 × 320 |
| Caged light | 1024, 320 | 192 × 320 |
| Cable bucket | 1216, 320 | 320 × 320 |
| Pendant | 1024, 640 | 512 × 384 |

To render a hand-edited scene from the repository root, run

```sh
blender -b art/tunnels/props.blend -o //props -f 1
cwebp -q 93 art/tunnels/props0001.png -o public/assets/maps/tunnels/props.webp
```

To rebuild from [source](props.py), back up manual changes first. This replaces both the scene and PNG.

```sh
blender --background --factory-startup --python-exit-code 1 --python art/tunnels/props.py
cwebp -q 93 art/tunnels/props.png -o public/assets/maps/tunnels/props.webp
```

## Runtime textures and built-in ImageGen prompts

Keep the uncropped aspect ratios. The scene uses the top half of the square sheet as rock and the bottom half for outcrops. The [runtime directory](../../public/assets/maps/tunnels) also contains the [Blender atlas](../../public/assets/maps/tunnels/props.webp).

### [Cavern](../../public/assets/maps/tunnels/cavern.webp)

East concept first, drill concept second. WebP quality 91.

Reconstruct a single widescreen 16:9 BACKGROUND TEXTURE for this side-scroller by looking deep into the cavern behind all gameplay in image 1 and image 2. Paint ONLY an uninterrupted magnificent empty underground mining cavern with its distant industrial silhouettes. Full bleed edge to edge, exactly the reference artwork's beautiful painterly style. Remove entirely the gameplay layer, structures close to camera, all solid platforms, foreground, all steel pillars, lamps, cables, carts, crystals, drill wheel, actors, crosshair, items, all text and all interface. No graphic frame. Scene: grandiose deep underground void, in dark petrol and midnight teal blue with rich atmosphere. A SINGLE breathtaking turquoise light shaft from a fissure near top center x=49%, y=10% flows diagonally left through drifting motes and disappears in blue haze around 38% height. Surrounded at the top and flanks by naturally rough fractured dark slate, just a few rusty rim-lit sharp facets. Background right upper third has a mysterious vast stone arch, growing organically from the right wall with tiny silhouetted mine headframes and a sprinkling of pinprick warm golden windows and lights. Another smaller arch further away on lower left, more tiny industrial towers. Overlapping distant dim arch silhouettes, a gigantic sense of scale. Taper into deep teal blue emptiness with mist at bottom center. Center and lower half should be open and uncluttered with rich muted blue-green tones and soft depth as a backdrop behind fighters. Dramatic and clear with smooth gradations, the industrial details are tiny. No level geometry and no floating rocks. Absolutely no outside sky. This should fill the image with ONLY that atmospheric view in the distance from the reference, perfect as one independent parallax layer.

### [Strata](../../public/assets/maps/tunnels/strata.webp)

Drill concept first, east concept second. WebP quality 91.

Create a game texture sheet based on these two reference screenshots. Full-bleed perfectly square texture divided precisely into TWO equal horizontal bands edge-to-edge, no margin, no border, no labels. Entire UPPER HALF (y=0..50%) is a flat side-on completely solid seamless surface texture made only of natural craggy chipped graphite-black volcanic basalt wall like the stone in the rectangular central drill block of the first image. Large angular dark slate grey rock facets with rich dark crevices and subtle rusty copper painterly highlights from above. Continuous solid black rock for tiling, no holes. Clean detailed dimensional hand painted texture matching the game, medium low contrast and value, deep bluegrey shadows. No light sources or crystal in the upper half. Entire LOWER HALF is that SAME full bleed basalt wall material, but here and only here studded with brilliant transparent blue-green raw turquoise ore crystals emerging diagonally from the cracked basalt and a few thin teal glowing veins. Two asymmetrical clusters of beautiful large long angular crystals with internal light, bright iridescent edges, their size and shape as in second reference's right hand edge. Center each group in its half of the band so I can crop two separate square crystal rock textures. Clusters surrounded by very dark basalt near all edges. Seamless rock background. Orthographic front on, no perspective, no floor. Do not depict a scene. Absolutely no mechanical objects, drill, platforms, text, interface, characters, or other objects. No gutters, full square.

### [Portal](../../public/assets/maps/tunnels/portal.webp)

East concept only. WebP quality 87.

Create a single game background texture: a straight-on close up of the shadowy iron-braced timber mine entrance from the bottom right corner of this reference image, softly illuminated from inside. Entire wide rectangular 3:2 canvas is dark rocky wall of charcoal black fractured basalt stone with a dark opening framed by rusty riveted metal-banded timber support beams. The rectangular opening occupies the central 55 percent width, about 58 percent height. The horizontal lintel at 22 percent from top, diagonal braces in top corners. Small amber caged work light hanging from the lintel with golden dust streaming through that pool of light. Dim repeating timber braces and tiny golden lights disappearing down the dark tunnel, weathered thin metal cart rails emerging from it bending smoothly to the left along the very bottom at y=80% of texture. The sides and top should feature only dark rocks, corners fading to near-black. Warm highlights, extremely beautiful tactile hand-painted game environment, same style and colors as the reference. Unobstructed. Absolutely no user interface, no lettering, no characters, no floor platforms, no crystals, no cart, no crate, no outside sky. One asset, edge to edge, no border.
