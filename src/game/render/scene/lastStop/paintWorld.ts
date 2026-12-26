import type { Platform } from '../../../../types';
import { LAST_STOP_ART_HEIGHT, LAST_STOP_WIDTH } from '../../../data/lastStop/layout';
import { LastStopArt, paintMaterial } from './artAssets';
import { paintArchitecture } from './architecture';
import { paintSky, paintValley } from './atmosphere';
import { paintSurfaces } from './surfaces';
import { vents } from './serviceBay';

export const paintForeground = (ctx: CanvasRenderingContext2D, art: LastStopArt, platforms: Platform[]) => {
    ctx.fillStyle = '#171422';
    ctx.fillRect(0, 1133, LAST_STOP_WIDTH, LAST_STOP_ART_HEIGHT - 1133);
    paintMaterial(ctx, art.materials.earth, 0, 1903, LAST_STOP_WIDTH, LAST_STOP_ART_HEIGHT - 1903, 'rgba(14,11,23,.68)');
    paintArchitecture(ctx, art);
    paintSurfaces(ctx, art, platforms);
};

export const paintLastStopWorld = (ctx: CanvasRenderingContext2D, art: LastStopArt, platforms: Platform[]) => {
    paintSky(ctx, art.sky, LAST_STOP_WIDTH);
    paintValley(ctx);
    paintForeground(ctx, art, platforms);
    for (const { x, y } of vents) ctx.drawImage(art.fan, x - 28, y - 28, 56, 56);
};
