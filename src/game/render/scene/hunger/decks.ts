import { Container, Sprite, Texture } from 'pixi.js';
import type { Platform } from '../../../../types';
import { glow, makeCanvas, overlayNoise } from '../canvasKit';
import type { PlatformPiece } from '../stationPlatforms';
import { poolOfLight } from '../workLight';
import { CrownArt, drawModel } from './assets';

const MAX = 1600;
const EDGE = 126;

// A solid fill covers buried geometry without allocating a 9000 × 600 floor texture.
export const fillBoundary = (p: Platform, layer: Container) => {
    if (p.h <= EDGE) return undefined;
    const upright = p.h > p.w;
    const fill = layer.addChild(new Sprite(Texture.WHITE));
    fill.tint = 0x090810;
    fill.position.set(p.x + (upright && p.x >= 0 ? EDGE : 0), p.y + (!upright && p.y >= 0 ? EDGE : 0));
    fill.width = p.w - (upright ? EDGE : 0);
    fill.height = p.h - (upright ? 0 : EDGE);
    return undefined;
};
type Brush = CanvasRenderingContext2D;

const panel = (ctx: Brush, art: CrownArt, w: number, h: number, seed: number) => {
    const n = Math.max(1, Math.round(w / 245));
    const step = w / n;
    ctx.fillStyle = '#100d18';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
        const x = step * i;
        drawModel(ctx, art, 'fascia', x, 0, step, h);
        ctx.fillStyle = '#09061370';
        ctx.fillRect(x, 4, step, h - 6);

        ctx.fillStyle = '#ceaa8266';
        ctx.fillRect(x, 4, step, 1);
    }
    const edge = ctx.createLinearGradient(0, 0, 0, h);
    edge.addColorStop(0, '#f3c68b44');
    edge.addColorStop(.28, '#bdb5cf18');
    edge.addColorStop(.68, '#07051322');
    edge.addColorStop(.9, '#040510b0');
    edge.addColorStop(1, '#ac6a4038');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, w, h);
    overlayNoise(ctx, 10, seed, .28);
};

const rim = (ctx: Brush, w: number) => {
    ctx.fillStyle = '#b7ea30';
    ctx.fillRect(0, 0, w, 3);
    ctx.fillStyle = '#faffc4';
    ctx.fillRect(0, 0, w, 1);
    const g = ctx.createLinearGradient(0, 3, 0, 10);
    g.addColorStop(0, '#d6ff6538'); g.addColorStop(1, '#d6ff6500');
    ctx.fillStyle = g;
    ctx.fillRect(0, 3, w, 7);
};

const deck = (art: CrownArt, p: Platform, seed: number, res: number) => {
    const { w, h } = p;
    const { canvas, ctx } = makeCanvas(w, h + 79, res);
    panel(ctx, art, w, h, seed);
    rim(ctx, w);
    const cap = Math.min(37, h * .67);
    for (const flip of [false, true]) {
        ctx.save();
        if (flip) { ctx.translate(w, 0); ctx.scale(-1, 1); }
        drawModel(ctx, art, 'shoe', 0, 0, cap, h);
        const gold = ctx.createLinearGradient(0, 0, cap, 0);
        gold.addColorStop(0, '#cf8831'); gold.addColorStop(.36, '#ffd888');
        gold.addColorStop(.64, '#ffbe50'); gold.addColorStop(1, '#9d5922');
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = gold; ctx.fillRect(0, 0, cap, h);
        ctx.restore();
    }
    const n = Math.max(1, Math.round(w / 238));
    for (let i = 0; i < n; i++) {
        const x = w * (i + .5) / n;
        drawModel(ctx, art, 'lamp', x - 24, h - 22, 48, 36);
        poolOfLight(ctx, x, h + 1, .47);
        glow(ctx, x, h - 1, 19, '#ff890d', .49);
    }
    return [{ x: p.x, y: p.y, canvas }];
};

// The long outer walls are built in bounded pieces to stay within mobile texture limits.
export const crownPlatform = (art: CrownArt, p: Platform, seed: number, res: number): PlatformPiece[] => {
    if (p.h < 100) return deck(art, p, seed, res);
    const vertical = p.h > p.w;
    const length = vertical ? p.h : p.w;
    const depth = Math.min(EDGE, vertical ? p.w : p.h);
    const x = p.x + (vertical && p.x < 0 ? p.w - depth : 0);
    const y = p.y + (!vertical && p.y < 0 ? p.h - depth : 0);
    const pieces: PlatformPiece[] = [];
    for (let at = 0; at < length; at += MAX) {
        const span = Math.min(MAX, length - at);
        const { ctx, canvas } = makeCanvas(vertical ? depth : span, vertical ? span : depth, res);
        if (vertical) {
            ctx.translate(p.x < 0 ? depth : 0, p.x < 0 ? 0 : span);
            ctx.rotate(p.x < 0 ? Math.PI / 2 : -Math.PI / 2);
        } else if (p.y < 0) {
            ctx.translate(0, depth);
            ctx.scale(1, -1);
        }
        ctx.fillStyle = '#090810';
        ctx.fillRect(0, 0, span, depth);
        const inset = makeCanvas(span, 62, res);
        panel(inset.ctx, art, span, 62, seed);
        ctx.drawImage(inset.canvas, 0, 0, span, 62);
        rim(ctx, span);
        for (let i = 0; i < span; i += 200) {
            ctx.fillStyle = '#171422';
            ctx.fillRect(i, 62, 198, 18);
            glow(ctx, i + 99, 60, 67, '#ff7222', .2);
        }
        pieces.push({ canvas, x: x + (vertical ? 0 : at), y: y + (vertical ? at : 0) });
    }
    return pieces;
};
