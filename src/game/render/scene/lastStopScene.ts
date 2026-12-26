import { Container, Graphics, Sprite } from 'pixi.js';
import type { Platform, Vector2 } from '../../../types';
import { LAST_STOP_MATERIALS, LAST_STOP_ART_HEIGHT, LAST_STOP_WIDTH } from '../../data/lastStop/layout';
import type { MapScene } from './themedScene';
import { makeCanvas } from './canvasKit';
import { bakedTexture, bakeScene, BakedTextures } from './bakedTextures';
import { loadLastStopArt } from './lastStop/artAssets';
import { createParallax } from './lastStop/parallax';
import { createLighting } from './surfaceLighting';
import { vents } from './lastStop/serviceBay';
import { paintForeground } from './lastStop/paintWorld';

const TILE_WIDTH = 1200;
// Start above the highest roof or vent in each strip. Omit transparent sky from the GPU tiles.
const TILE_TOPS = [456, 456, 456, 152];

export const createLastStopScene = (world: Container, backdropIndex: number, platforms: Platform[]): MapScene => {
    const backdrop = new Container({ label: 'last-stop-backdrop' });
    const base = new Graphics().rect(0, 0, LAST_STOP_WIDTH, LAST_STOP_ART_HEIGHT).fill(0x453746);
    backdrop.addChild(base);
    world.addChildAt(backdrop, backdropIndex);

    for (const p of platforms) {
        if (p.color === LAST_STOP_MATERIALS.boundary) continue;
        base.rect(p.x, p.y, p.w, p.h).fill(p.color);
    }

    let textures: BakedTextures | undefined;
    let animate: MapScene['update'] | undefined;
    let disposed = false;
    loadLastStopArt().then(art => {
        if (disposed) return;
        const baked = bakeScene(() => {
            const layer = new Container();
            const pan = createParallax(layer, art);
            const tiles = TILE_TOPS.map((top, index) => {
                const left = index * TILE_WIDTH;
                const { canvas, ctx } = makeCanvas(TILE_WIDTH, LAST_STOP_ART_HEIGHT - top);
                ctx.translate(-left, -top);
                paintForeground(ctx, art, platforms);
                const sprite = new Sprite(bakedTexture(canvas));
                sprite.position.set(left, top);
                return layer.addChild(sprite);
            });
            const rotor = bakedTexture(art.fan);
            const fans = vents.map(({ x, y }) => {
                const fan = layer.addChild(new Sprite(rotor));
                fan.position.set(x, y);
                fan.anchor.set(.5);
                fan.width = fan.height = 56;
                fan.tint = 0x7d99a2;
                return fan;
            });
            const lights = createLighting(layer);
            const update: MapScene['update'] = (camera, now, w, h, state) => {
                pan(camera.x, w);
                const margin = w / 2 + 32;
                for (const tile of tiles) {
                    tile.visible = tile.x < camera.x + margin && tile.x + TILE_WIDTH > camera.x - margin;
                }
                for (const fan of fans) {
                    fan.visible = Math.abs(camera.x - fan.x) < margin && Math.abs(camera.y - fan.y) < h / 2 + 36;
                    if (fan.visible) fan.rotation = (now % 6000) * Math.PI / 3000;
                }
                if (state) lights(state, now, camera, w, h);
            };
            return { layer, update };
        });
        textures = baked.textures;
        backdrop.addChild(baked.result.layer);
        animate = baked.result.update;
        base.visible = false;
    }).catch((error: unknown) => {
        if (!disposed) console.error('Could not draw the Last Stop artwork. Showing the map surfaces.', error);
    });

    return {
        adPlaces: [],
        layerOrigin: () => ({ x: 0, y: 0 }),
        midSolidsIn: () => [],
        update: (...args) => animate?.(...args),
        destroy() {
            disposed = true;
            backdrop.destroy({ children: true });
            textures?.release();
        },
    };
};

export const clampLastStopCamera = (camera: Vector2, view: { w: number; h: number }) => {
    const halfX = Math.min(view.w, LAST_STOP_WIDTH) / 2;
    const halfY = Math.min(view.h, LAST_STOP_ART_HEIGHT) / 2;
    camera.x = Math.max(halfX, Math.min(LAST_STOP_WIDTH - halfX, camera.x));
    camera.y = Math.max(halfY, Math.min(LAST_STOP_ART_HEIGHT - halfY, camera.y));
};
