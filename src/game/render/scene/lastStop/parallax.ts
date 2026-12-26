import { Container, Sprite } from 'pixi.js';
import { LAST_STOP_WIDTH } from '../../../data/lastStop/layout';
import { bakedTexture } from '../bakedTextures';
import { makeCanvas } from '../canvasKit';
import type { LastStopArt } from './artAssets';
import { layerFrame, paintSky, paintValley, SKY_HEIGHT, VALLEY_TOP } from './atmosphere';

export const createParallax = (layer: Container, art: LastStopArt) => {
    const far = makeCanvas(2048, SKY_HEIGHT);
    paintSky(far.ctx, art.sky, 2048);
    const sky = layer.addChild(new Sprite(bakedTexture(far.canvas)));
    sky.blendMode = 'none';
    const mid = makeCanvas(2048, SKY_HEIGHT - VALLEY_TOP);
    mid.ctx.scale(2048 / LAST_STOP_WIDTH, 1);
    mid.ctx.translate(0, -VALLEY_TOP);
    paintValley(mid.ctx);
    const valley = layer.addChild(new Sprite(bakedTexture(mid.canvas)));
    valley.y = VALLEY_TOP;
    return (x: number, width: number) => {
        const horizon = layerFrame(x, width, .2, 2510);
        const poles = layerFrame(x, width, .64, 3600);
        sky.x = horizon.x;
        sky.width = horizon.width;
        valley.x = poles.x;
        valley.width = poles.width;
    };
};
