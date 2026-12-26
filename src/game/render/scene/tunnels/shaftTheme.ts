import { Container, Sprite } from 'pixi.js';
import { bakedTexture } from '../bakedTextures';
import { makeCanvas } from '../canvasKit';
import { LAYER_DEPTH } from '../adPlaces';
import type { SceneTheme } from '../sceneTheme';
import { bakeContainer } from '../stationBackdrop';
import { createLighting } from '../surfaceLighting';
import { MINE_AD_PLACES } from '../themes/mineTheme';
import { MineArt } from './assets';
import { mountCutter } from './drill';
import { hangingLights, outcrop, shaftRock, track } from './gallery';
import { cableway, motes, oreLight, tram } from './motion';
import { sealBoundary, shaftPlatform } from './platforms';

const panorama = (art: MineArt) => {
    const { canvas, ctx } = makeCanvas(2048, 1152);
    ctx.drawImage(art.cavern, 0, 0, 2048, 1152);
    const shade = ctx.createLinearGradient(0, 160, 0, 1152);
    shade.addColorStop(0, '#020e1800'); shade.addColorStop(.55, '#01121d34'); shade.addColorStop(1, '#020910be');
    ctx.fillStyle = shade; ctx.fillRect(0, 0, 2048, 1152);
    return canvas;
};

// Keep both edges of the non-repeating panorama outside the camera, including on ultrawide.
export const caveFrame = (x: number, y: number, w: number, h: number) => {
    const sx = (w + 328) / 2048, sy = (h + 144) / 1152;
    const left = Math.max(-325, Math.min(-3, -141 - (x - 950) * .052));
    const top = Math.max(-141, Math.min(-3, -41 - (y - 360) * .061));
    return { sx, sy, left, top };
};

const animateMine = (art: MineArt): NonNullable<SceneTheme['animate']> =>
    ({ backdrop, far, wall, mid, wallDecor, midDecor, lampLayer, preview }) => {
        const distance = backdrop.addChildAt(new Container(), 1);
        const travel = cableway(distance.addChild(new Container()), art);
        const drift = motes(distance);
        const pulse = oreLight(wallDecor);
        // Keep the railway behind wall posters, moving at the same speed as the cargo.
        const railway = wallDecor.addChild(new Container());
        for (const [x, y] of [[130, 346], [1340, 356]]) {
            const bed = railway.addChild(new Sprite(bakedTexture(track(art, x === 1340))));
            bed.position.set(x, y);
        }
        const carry = tram(railway, art);
        const light = createLighting(lampLayer);
        // All near scenery is positioned individually around the two shafts.
        wall.visible = false;
        mid.visible = false;
        let epoch: number | undefined;
        return (camera, now, width, height, state) => {
            const t = (now - (epoch ??= now)) / 1000;
            const x = preview ? 2490 : camera.x, y = preview ? 420 : camera.y;
            const w = preview ? 1600 : width, h = preview ? 900 : height;
            if (preview) {
                backdrop.scale.set(width / w, height / h);
                far.width = w; far.height = h;
                wallDecor.position.set(w / 2 - x * LAYER_DEPTH.wall, h / 2 - y * LAYER_DEPTH.wall);
                midDecor.position.set(w / 2 - x * LAYER_DEPTH.mid, h / 2 - y * LAYER_DEPTH.mid);
            }
            const frame = caveFrame(x, y, w, h);
            far.tileScale.set(frame.sx, frame.sy);
            far.tilePosition.set(frame.left, frame.top);
            travel(t, wallDecor.x, wallDecor.y);
            drift(t, frame.left + 812 * frame.sx, frame.top + 61);
            railway.position.set(midDecor.x - wallDecor.x, midDecor.y - wallDecor.y);
            carry(t);
            pulse(t);
            if (state) light(state, now, camera, width, height);
        };
    };

export const shaftTheme = (art: MineArt): SceneTheme => ({
    far: () => panorama(art),
    wall: () => makeCanvas(1, 1).canvas,
    mid: () => makeCanvas(1, 1).canvas,
    animate: animateMine(art),
    platform: (p, seed, res) => shaftPlatform(art, p, seed, res),
    machinery: (p, layer) => {
        sealBoundary(p, layer);
        return mountCutter(art, p, layer);
    },
    decor: [
        { layer: 'wall', x: -770, y: -694, bake: () => shaftRock(art, '06') },
        { layer: 'wall', x: 216, y: -694, bake: () => shaftRock(art, '07') },
        { layer: 'wall', x: -539, y: 97, bake: () => outcrop(art, false) },
        { layer: 'wall', x: 1260, y: -94, bake: () => outcrop(art, true) },
        { layer: 'wall', x: -648, y: -702, bake: () => hangingLights(art) },
        { layer: 'mid', x: 592, y: 484, bake: () => bakeContainer(112, 56, '#5a3d24', 'TNT') },
        { layer: 'mid', x: 1820, y: 486, bake: () => bakeContainer(130, 64, '#5a3d24', 'ORE-9') },
    ],
    adPlaces: MINE_AD_PLACES,
});
