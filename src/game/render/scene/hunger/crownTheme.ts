import { Container } from 'pixi.js';
import type { SceneTheme } from '../sceneTheme';
import { LAYER_DEPTH } from '../adPlaces';
import { makeCanvas } from '../canvasKit';
import { createLighting } from '../surfaceLighting';
import { ARENA_AD_PLACES } from '../themes/arenaTheme';
import { CrownArt, stadium, stadiumFrame } from './assets';
import { broadcast, cableCamera } from './broadcast';
import { crownPlatform, fillBoundary } from './decks';
import { audience, finale, lights } from './show';

const show = (art: CrownArt): NonNullable<SceneTheme['animate']> =>
    ({ backdrop, wall, mid, far, wallDecor, lampLayer, preview }) => {
        wall.visible = false;
        mid.visible = false;
        const stands = backdrop.addChildAt(new Container(), 1);
        const stage = backdrop.addChildAt(new Container(), 2);
        const cheer = audience(stands);
        const follow = lights(stage, art);
        const wave = broadcast(wallDecor, stage, art, preview);
        const track = cableCamera(wallDecor, art);
        const surface = createLighting(lampLayer);
        let epoch: number | undefined;
        return (camera, now, width, height, state) => {
            const t = (now - (epoch ??= now)) / 1000;
            const x = preview ? 680 : camera.x, y = preview ? 1040 : camera.y;
            const w = preview ? 1600 : width, h = preview ? 900 : height;
            if (preview) {
                backdrop.scale.set(width / w, height / h);
                far.width = w; far.height = h;
                wallDecor.position.set(w / 2 - x * LAYER_DEPTH.wall, h / 2 - y * LAYER_DEPTH.wall);
            }
            const frame = stadiumFrame(x, y, w, h);
            far.tileScale.set(frame.sx, frame.sy);
            far.tilePosition.set(frame.left, frame.top);
            stands.scale.copyFrom(far.tileScale);
            stands.position.copyFrom(far.tilePosition);
            stage.scale.set(w / 1600, h / 900);
            const intensity = finale(state?.hungerZone?.w);
            const { rise } = frame;
            const pan = Math.min(105, Math.max(-105, (600 - x) * .046));
            far.tint = 0xffffff - Math.floor(52 * intensity) * 256 - Math.floor(71 * intensity);
            follow(t, rise, intensity, pan);
            wave(t, rise, pan);
            track(t, y);
            cheer(t, intensity);
            if (state) surface(state, now, camera, width, height);
        };
    };

export const crownTheme = (art: CrownArt): SceneTheme => ({
    far: () => stadium(art),
    wall: () => makeCanvas(1, 1).canvas,
    mid: () => makeCanvas(1, 1).canvas,
    animate: show(art),
    platform: (p, seed, res) => crownPlatform(art, p, seed, res),
    machinery: fillBoundary,
    decor: [],
    adPlaces: ARENA_AD_PLACES,
});
