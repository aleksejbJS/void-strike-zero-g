# Last Stop source art

The [street](../../docs/plans/2026-12-24-street-concept.png) and [basement](../../docs/plans/2026-12-24-basement-concept.png) concepts guide the palette. The match draws the level from [independent layers](../../src/game/render/scene/lastStopScene.ts). Collision geometry lives in [layout.ts](../../src/game/data/lastStop/layout.ts).

## Pump and impeller

Open [props.blend](props.blend) in Blender 5.2 to edit either model. Use the orthographic camera and transparent film. The [render](props.png) is 768 × 512 pixels. Keep the pump in the first 256 columns with the base at row 494. Center the impeller at (512, 256) so the rotor turns in place. The game loads [machines.webp](../../public/assets/maps/last-stop/machines.webp).

Render from the repository root after editing the models.

```sh
blender -b art/last-stop/props.blend -o //props -f 1
cwebp -q 88 art/last-stop/props0001.png -o public/assets/maps/last-stop/machines.webp
```

Alternatively, rebuild from the procedural source with the following commands. The first command rewrites the Blender file and PNG, so preserve any manual model edits separately.

```sh
blender --background --factory-startup --python-exit-code 1 --python art/last-stop/props.py
cwebp -q 88 art/last-stop/props.png -o public/assets/maps/last-stop/machines.webp
```

## Backgrounds and materials

Built-in ImageGen produced the four environment textures from the two concept frames. Encoded at original resolution with cwebp quality 87. The existing props.webp supplies the small door, generator and cabinet. The runtime keeps the atlas crops in artAssets.ts, architecture.ts and serviceBay.ts.

### [sky.webp](../../public/assets/maps/last-stop/sky.webp) from the street concept

Extract and extend ONLY the distant sunset landscape visible in the open space above and behind the little fighter in the center of this reference. Make a very wide 3:1 clean hand-painted 2D game parallax background asset, edge to edge, highest resolution. Match that precise striking sky design and palette. Top half indigo and periwinkle sky with dramatic layered violet clouds edged in glowing fiery coral and orange light, middle third gorgeous open warm salmon and gold sunset with sun below horizon towards center left, bottom 16 percent distant atmospheric muted purple desert mesas, lavender dusty low contrast flat desert valley fading into gentle blue-violet shadow along bottom edge. The quiet horizon sits at 84% down the image. No foreground at all. No poles or wires, buildings, water towers, pumps, metal, beams, earth cutaway, roads, platforms, characters, UI, text or borders. Just unobstructed expansive horizontal landscape.

### [facade.webp](../../public/assets/maps/last-stop/facade.webp) from the street concept

Generate a production-ready modular 2D game environment texture atlas with TWO equal-height horizontal bands stacked vertically. Square image. Each half is one flat, straight-on orthographic wall texture, edge to edge, no margin, no gap, no borders. Match the gorgeous hand painted dimensional lighting of the supplied game reference EXACTLY. No UI, no fighters, no platforms, no floor, no perspective, no shadows from external objects, no sky or horizon. Only building facades.
TOP HALF: reconstruct the little 1950s gas station storefront at the left of the reference in full. Full width worn red rounded enamel fascia with a narrow glowing orange neon stripe runs across the very top, occupying 15% of this band. NO text, no signs. Just below that three illuminated sconces, warm pools of light, weathered ivory vertical planks, one small vintage turquoise service door with tiny inset window on left ending at the bottom of the band, two pairs of amber glowing windows revealing garage clutter in middle and right. Lower red painted dado band. Dark steel corners. Fill the entire top half precisely.
BOTTOM HALF: the wall of an industrial retro garage in the same world, weathered dark muted petrol steel siding, a large shutter door with inset service door centered, high inset rectangular strip of warmly illuminated factory windows across the top, service pipes and fuse boxes, steel braces at sides. Fill bottom half precisely. Both facades equal size. No writing or typography. Sharp chipped details, rich deep shadows with warm highlights, beautifully painted.

### [tiles.webp](../../public/assets/maps/last-stop/tiles.webp) from the street concept

Create a square 2x2 material atlas for a side-scrolling game. Extract exactly the illustrated material style from this reference. Four equal squares touch edge to edge, with the dividing point in the exact center of this square atlas. No gutters or borders. Each quadrant is a completely flat seamless repeating texture swatch facing straight towards camera, no perspective. Top left: the red brick wall from the right, ~10 staggered rows of beautifully painted weathered rust red bricks with dark recessed mortar, chipped corners catching fine warm edge lights. Top right: the dark petrol blue steel of the service basement, large square metal wall panels with bolts and seams, subtly distressed with a few rust spots. Bottom left: cross-section of dark rocky chocolate soil under the street, chunky irregular layered flat stones, graphic deep blue shadows in fissures, painterly highlights, no surface edge. Bottom right: weathered rough warm gray concrete with fine aggregate, subtle chips and tiny cracks. Uniform brightness throughout each tile. Absolutely nothing else, no typography or game elements, no black gaps. Keep the distinctive hand-painted dimensional feel, crisp brushwork, almost comic-book illustrative style seen in reference.

### [tunnel.webp](../../public/assets/maps/last-stop/tunnel.webp) from the basement concept

Extract and reconstruct just the BACK WALL of this underground maintenance level as one usable ultra-wide 3:1 rectangular horizontal environment texture. Fill edge to edge, straight-on orthographic 2D game view. No floor, no ceiling or soil visible. Top of image begins at pipes. Bottom of image ends at base of wall. Match the gorgeous illustrated dimensional shading, painterly metallic highlights, rich lighting, subtle details and palette of supplied reference exactly. Across the upper 20 percent run detailed copper pipes with valves, steel ducts with grills, junctions and loose hanging cables, warm rim highlights. Dark muted cool petrol-blue steel wall panels as background, fine seams and bolts, quiet midtone open wall for characters. Exactly one recessed archway at one third of the width with ribbed steel shutter, and a small olive industrial door at its base. Warm hanging pendant lamp in the arch illuminating the door. Faded stenciled number 07. Two additional amber sconces on sides with soft atmospheric downlight cones. Small vents and utility details near the base. Darker edges on both ends that join seamlessly when tiled. NO players, platforms, UI, sky, earth, floors, ledges, horizontal stripe across wall, weapons, cover, crates, furniture, fans or bright lines crossing the wall. Only the continuous background illustration, full bleed, no margins.
