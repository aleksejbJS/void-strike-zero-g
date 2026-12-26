import { Container, Sprite, Texture } from 'pixi.js';
import type { Platform } from '../../../../types';
import { bolts, glow, makeCanvas, overlayNoise, rnd, stencil, wornHazard } from '../canvasKit';
import { poolOfLight } from '../workLight';
import type { PlatformPiece } from '../stationPlatforms';
import { MineArt, model } from './assets';
import { drillHousing, drillMount } from './drill';

type Brush = CanvasRenderingContext2D;

const basalt = (c: Brush, art: MineArt, w: number, h: number, seed: number) => {
    const source = art.strata.width;
    const half = source / 2 - 4;
    const strip = h < 90;
    const dh = strip ? 161 : 450;
    const dw = dh * 2;
    const y = strip ? -(seed * 11 % 95) : 0;
    for (let i = 0; i * dw < w; i++) for (let j = 0; y + j * dh < h; j++) {
        c.save();
        c.translate(i * dw + (i % 2 ? dw : 0), y + j * dh + (j % 2 ? dh : 0));
        c.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1);
        c.drawImage(art.strata, 0, 0, source, half, 0, 0, dw, dh);
        c.restore();
    }
};

const rail = (c: Brush, w: number, h: number, seed: number) => {
    const lip = c.createLinearGradient(0, 0, 0, 12);
    ['#fff8ce', '#ffbd55', '#603f2b', '#15181d', '#060910'].forEach((v, i) => lip.addColorStop([0,.17,.28,.66,1][i], v));
    c.fillStyle = lip; c.fillRect(0, 0, w, 12);
    const rand = rnd(seed);
    for (let x = 0; x < w; x += 44) {
        c.fillStyle = '#fff6db';
        c.fillRect(x, 0, Math.min(20 + 21 * rand(), w - x), 1.4);
        c.fillStyle = '#a06637'; c.fillRect(x, 3, 1, 5);
    }
    const n = Math.round(w / 141);
    for (let i = 1; i < n; i++) {
        const x = Math.round(i * w / n);
        c.fillStyle = '#08090e'; c.fillRect(x - 9, 6, 18, h - 9);
        c.fillStyle = '#3e3430'; c.fillRect(x - 6, 6, 12, h - 11);
        c.fillStyle = '#93633d'; c.fillRect(x - 6, 6, 1, h - 11);
        for (const y of [10, h - 10]) bolts(c, x, x + 1, y, 4);
    }
    for (const x of [3, w - 39]) wornHazard(c, x, 9, 36, Math.min(17, h - 12), seed);
};

const deck = (art: MineArt, p: Platform, seed: number, res: number) => {
    const { w, h } = p;
    const { canvas, ctx: c } = makeCanvas(w, h + 150, res);
    const rand = rnd(seed);
    c.save();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h - 5);
    for (let x = w - 8; x > 0; x -= 12) c.lineTo(x, h + rand() * 11);
    c.lineTo(0, h - 4); c.closePath(); c.clip();
    basalt(c, art, w, h + 12, seed);
    const shade = c.createLinearGradient(0, 9, 0, h + 7);
    shade.addColorStop(0, '#ffbf6d35'); shade.addColorStop(.28, '#27110e12');
    shade.addColorStop(1, '#010711c0');
    c.fillStyle = shade; c.fillRect(0, 8, w, h);
    rail(c, w, h, seed);
    for (let i = 0; i < w / 2; i++) {
        c.fillStyle = rand() < .4 ? '#f6ba7348' : '#03061288';
        c.fillRect(rand() * w, rand() * h, rand() * 2.8, .7 + rand());
    }
    c.restore();
    const fixture = model(art, 'pendant', 44, 18);
    const n = Math.max(1, Math.round(w / 316));
    for (let i = 0; i < n; i++) {
        // Leave the central bearing exposed on the crossing deck.
        if (p.y === 350 && w === 1000 && i === 1) continue;
        const x = w * (i + .5) / n + (w === 600 ? 32 : 0);
        c.drawImage(fixture, x - 22, h - 6);
        c.save(); c.globalAlpha = .72;
        poolOfLight(c, x, h + 10, .94); c.restore();
        c.fillStyle = '#ffefac';
        c.beginPath(); c.ellipse(x, h + 10, 12, 1.7, 0, 0, Math.PI * 2); c.fill();
    }
    return { canvas, x: p.x, y: p.y };
};

const guide = (art: MineArt, p: Platform, seed: number, res: number) => {
    const { w, h } = p;
    const { canvas, ctx: c } = makeCanvas(w + 80, h, res);
    c.translate(40, 0);
    c.fillStyle = '#0a0e13'; c.fillRect(0, 0, w, h);
    for (const x of [0, w - 7]) {
        c.fillStyle = '#42312a'; c.fillRect(x, 0, 7, h);
        c.fillStyle = '#885536'; c.fillRect(x + 1, 0, 1.2, h);
        c.fillStyle = '#16161b'; c.fillRect(x + 4, 0, 3, h);
    }
    c.fillStyle = '#724629'; c.fillRect(18, 0, 4, h);
    for (let y = 0; y < h; y += 6) {
        c.fillStyle = '#161010'; c.fillRect(18, y, 3, 3);
    }
    for (let y = 0; y < h; y += 196) {
        c.fillStyle = '#05070c'; c.fillRect(-3, y, 46, 22);
        c.fillStyle = '#524039'; c.fillRect(-2, y + 2, 44, 16);
        c.fillStyle = '#be8050'; c.fillRect(-2, y + 2, 44, 1.4);
        bolts(c, 4, w, y + 9, 32);
    }
    overlayNoise(c, 8, seed, .52);
    const lamp = model(art, 'lantern', 25, 50);
    for (const y of [101, 482]) {
        c.drawImage(lamp, 7, y - 25);
        glow(c, 20, y, 57, '#ff7212', .43);
        glow(c, 20, y, 23, '#ff8813', .73);
    }
    return { canvas, x: p.x - 40, y: p.y };
};

const rock = (art: MineArt, p: Platform, seed: number, res: number) => {
    const { w, h } = p;
    const { canvas, ctx: c } = makeCanvas(w, h, res);
    basalt(c, art, w, h, seed);
    if (drillMount(p)) {
        const size = art.strata.width / 2;
        for (const [x, y] of [[48, 296], [675, 71], [589, 288]]) {
            const vein = makeCanvas(132, 127);
            vein.ctx.drawImage(art.strata, 0, size + 8, size * .29, size * .36, 0, 0, 132, 127);
            const g = vein.ctx.createRadialGradient(65, 65, 23, 65, 65, 63);
            g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0');
            vein.ctx.globalCompositeOperation = 'destination-in';
            vein.ctx.fillStyle = g; vein.ctx.fillRect(0, 0, 132, 127);
            c.drawImage(vein.canvas, x - 15, y - 10);
        }
        drillHousing(c, p);
    } else if (p.y > 0 && w > h) {
        for (let x = 0; x < w; x += 28) {
            c.fillStyle = '#4f3726'; c.fillRect(x, 2, 18, 13);
        }
        rail(c, w, 36, seed);
    } else if (h > w) {
        stencil(c, '07', 60, h * .54, 80, '#e8b888', .45);
    }
    if (p.h === 200 || p.w === 200 && p.h > 800) {
        const horizontal = p.h === 200;
        const outward = horizontal ? p.y > 0 : p.x > 0;
        const d = outward ? 200 : 0;
        const g = c.createLinearGradient(horizontal ? 0 : 200 - d, horizontal ? 200 - d : 0,
            horizontal ? 0 : d, horizontal ? d : 0);
        g.addColorStop(0, '#05091100'); g.addColorStop(1, '#050911');
        c.fillStyle = g; c.fillRect(0, 0, w, h);
    }
    return { canvas, x: p.x, y: p.y };
};

// Extend the outermost rock into the letterbox without allocating large transparent textures.
export const sealBoundary = (p: Platform, layer: Container) => {
    const horizontal = p.h === 200 && p.w > 1200;
    if (!horizontal && !(p.w === 200 && p.h > 800)) return;
    const seal = layer.addChild(new Sprite(Texture.WHITE));
    seal.tint = 0x050911;
    seal.width = horizontal ? p.w + 6000 : 3000;
    seal.height = horizontal ? 3000 : p.h + 400;
    seal.x = horizontal || p.x < 0 ? p.x - 3000 : p.x + p.w;
    seal.y = horizontal ? (p.y > 0 ? p.y + p.h : p.y - 3000) : p.y - 200;
};

export const shaftPlatform = (art: MineArt, p: Platform, seed: number, res: number): PlatformPiece[] => {
    if (p.h < 100) return [deck(art, p, seed, res)];
    if (p.w === 40) return [guide(art, p, seed, res)];
    const pieces: PlatformPiece[] = [];
    const size = Math.floor(2048 / res);
    for (let x = 0; x < p.w; x += size) {
        pieces.push(rock(art, { ...p, x: p.x + x, w: Math.min(size, p.w - x) }, seed, res));
    }
    return pieces;
};
