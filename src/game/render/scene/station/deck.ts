import { poolOfLight } from '../workLight';
import type { Platform } from '../../../../types';
import { glow, makeCanvas, rnd } from '../canvasKit';
import { bakePlatform } from '../stationPlatforms';
import { DockArt } from './assets';

type Brush = CanvasRenderingContext2D;

const runway = (c: Brush, w: number, h: number, seed: number) => {
    const rand = rnd(seed);
    const edge = c.createLinearGradient(0, 0, 0, 11);
    ['#fff8d7', '#ffc269', '#6e4a35', '#30283600'].forEach((color, i) => edge.addColorStop([0, .14, .29, 1][i], color));
    c.fillStyle = edge;
    c.fillRect(0, 0, w, 11);
    c.fillStyle = '#fff6db';
    for (let x = 0; x < w; x += 64) c.fillRect(x, 0, Math.min(24 + rand() * 36, w - x), 1.4);
    c.fillStyle = '#0a111d64';
    c.fillRect(0, h * .49, w, h * .51);
    c.fillStyle = '#040910';
    c.fillRect(0, h - 8, w, 8);
    c.fillStyle = '#e39422';
    for (let x = 1; x < w - 12; x += 16) {
        c.beginPath();
        c.moveTo(x, h - 1); c.lineTo(x + 7, h - 7);
        c.lineTo(x + 14, h - 7); c.lineTo(x + 7, h - 1); c.fill();
    }
    for (let x = 8; x < w - 4; x += 32) {
        c.fillStyle = '#f9933c85';
        c.fillRect(x - 1, 6, 2, 1);
    }
    for (let i = 0; i < w / 3; i++) {
        c.fillStyle = rand() > .33 ? '#070c1759' : '#ffba6f50';
        c.fillRect(rand() * w, rand() * h, .4 + rand() * 2.4, .4 + rand() * 2);
    }
    c.fillStyle = '#070c14';
    c.beginPath();
    c.moveTo(0, h); c.lineTo(w, h); c.lineTo(w - 7, h + 8); c.lineTo(7, h + 8); c.fill();
    c.fillStyle = '#303036';
    c.fillRect(6, h + 1, w - 12, 1);
};

const downlight = (c: Brush, x: number, y: number) => {
    c.fillStyle = '#0a0808';
    c.beginPath(); c.ellipse(x, y, 18, 5, 0, 0, Math.PI * 2); c.fill();
    c.save();
    c.globalAlpha = .67;
    poolOfLight(c, x, y + 2, .75);
    c.restore();
    glow(c, x, y + 3, 18, '#ff7514', .44);
    c.fillStyle = '#ffae29';
    c.beginPath(); c.ellipse(x, y + 3, 14, 2.8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fffad0';
    c.beginPath(); c.ellipse(x, y + 3, 9, 1.5, 0, 0, Math.PI * 2); c.fill();
};

export const dockPlatform = (art: DockArt, p: Platform, seed: number, res: number) => {
    if (p.h > p.w) return bakePlatform(p, seed, res);
    const floor = p.h >= 100;
    const h = floor ? 36 : p.h;
    const pieces = [];
    for (let start = 0; start < p.w; start += 960) {
        const w = Math.min(960, p.w - start);
        const { ctx: c, canvas } = makeCanvas(w, floor ? p.h + 410 : h + 130, res);
        if (floor) {
            c.fillStyle = '#040910'; c.fillRect(0, 36, w, p.h + 380);
            c.drawImage(art.hull, 0, 0, art.hull.width * w / 960, 380, 0, 65, w, p.h - 65);
            const depth = c.createLinearGradient(0, 68, 0, p.h);
            depth.addColorStop(0, '#02081356'); depth.addColorStop(1, '#040910');
            c.fillStyle = depth; c.fillRect(0, 40, w, p.h - 40);
        }
        const face = bakePlatform({ ...p, w, h }, seed + start, res)[0].canvas;
        c.drawImage(face, 0, 0, w * res, h * res, 0, 0, w, h);
        const shade = c.createLinearGradient(0, h, 0, h + 27);
        shade.addColorStop(0, '#000614bc'); shade.addColorStop(1, '#00061400');
        c.fillStyle = shade; c.fillRect(4, h, w - 8, 27);
        runway(c, w, h, seed + start);
        const n = Math.max(1, Math.round(w / (floor ? 320 : 255)));
        if (w >= 90) for (let i = 0; i < n; i++) downlight(c, w * (i + .5) / n, h + 7);
        pieces.push({ canvas, x: p.x + start, y: p.y });
    }
    return pieces;
};
