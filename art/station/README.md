# Orbital Dock 03 source art

The [concept](../../docs/plans/2026-12-24-station-concept.png) sets the composition. The game draws each layer independently in [dockTheme.ts](../../src/game/render/scene/station/dockTheme.ts). [Level data](../../src/game/data/level.ts) controls collision surfaces. The artwork does not define hit boxes.

## Models

Open [props.blend](props.blend) in Blender 5.2. The orthographic camera looks along +Y, with +Z up. Render the edited scene on transparent film. Keep the 1536 × 1024 [sheet](props.png) and the pixel bounds below in sync with [assets.ts](../../src/game/render/scene/station/assets.ts). Origins are measured from the top left.

| Part | Origin | Size |
| --- | --- | --- |
| Pressure hatch | 0, 0 | 512 × 1024 |
| Work light | 512, 0 | 512 × 512 |
| Impeller | 1024, 0 | 512 × 512 |
| Cargo | 512, 512 | 1024 × 256 |
| Tug | 512, 768 | 1024 × 256 |

To export edits made in Blender, run these commands from the repository root.

```sh
blender -b art/station/props.blend -o //props -f 1
cwebp -q 93 art/station/props0001.png -o public/assets/maps/station/props.webp
```

The following rebuilds the scene and PNG from [procedural source](props.py), replacing any manual edits. Keep a separate copy of hand-edited models before regenerating.

```sh
blender --background --factory-startup --python-exit-code 1 --python art/station/props.py
cwebp -q 93 art/station/props.png -o public/assets/maps/station/props.webp
```

## Backgrounds

Both textures were generated with built-in ImageGen using the approved concept as the reference. WebP conversion preserves the original 2172 × 724 size.

### [Orbit](../../public/assets/maps/station/orbit.webp) · quality 90

Create a full-bleed ultrawide 3:1 rectangular game environment texture. Reconstruct only the continuous unobstructed view of the planet and stars seen THROUGH the windows in the top of the reference. Fill the image with that beautiful unobstructed space panorama. Inky dark navy outer space, subtle dust and tiny scattered stars, a huge sweeping diagonal blue Earth-like planet with its left horizon at 75% of image height from the top, smoothly curving up to 37% height on the right, coral gold sunrise sun peeking from just above the rim at 75% of the width, luminous narrow cyan atmospheric arc, and a gorgeous small area of apricot rim light reflecting on the clouds below the sun. Above the blue atmosphere the rest is calm indigo space. Below are layers of soft hand painted swirling atmospheric cloud formations with white highlights and deep blue shadows fading into darkness below, medium low contrast like the screenshot. Rich cinematic hand-painted illustration, precise match to screenshot, sharp without clutter. Absolutely NO windows, spacecraft, ships, framing, characters, fighting, platforms, text, interface, station, anything in foreground, borders, black bars or overlays. Just the unobstructed vista, edge to edge.

### [Hull](../../public/assets/maps/station/hull.webp) · quality 88

Create a wide 3:1 rectangular seamless flat wall texture for the 2D game in the reference. Reconstruct exclusively the dark petrol blue riveted steel back wall with copper pipes visible on the lower left and right of this reference, behind the characters, WITHOUT any game elements. The whole canvas is the steel wall straight-on orthographic. Hand-painted tactile industrial materials matching the reference, big simple flat dark bluish rectangular panel shapes / thin shadow gaps, selective worn edges, rivet heads and subtle wear. Near the upper edge across the width run two horizontal industrial copper pipes of different thickness with bent elbows and warm rim reflections, fittings, valve, hanging loose cables and supports. The main body below stays simple, spacious and uncluttered for gameplay, a few occasional dark recessed wall vents and fuse boxes, subtle small tubes following vertical seams. Soft even low-key lighting in deep navy teal like the reference. No major lights, no bright fixtures, no glow. Tileable left to right. No text, numbers, doors, windows, space, lamps, signs, beams, platforms, floor, HUD, fighters, crates or obstacles. No border, full bleed edge to edge, straight-on, 3:1.
