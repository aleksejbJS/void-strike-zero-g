import type { Platform } from '../../../../types';
import { LAST_STOP_MATERIALS as MATERIAL, mapPoint } from '../../../data/lastStop/layout';
import { LastStopArt, paintMaterial, paintProp, paintWear } from './artAssets';
import { glow, rnd } from '../canvasKit';
import { paintCanopy, paintShaftRim } from './roundedDetails';

// Draw a cap on exposed ground edges. A taller neighboring slab can cover part of the surface.
const topRuns = (p: Platform, platforms: Platform[]): [number, number][] => {
    let runs: [number, number][] = [[p.x, p.x + p.w]];
    for (const other of platforms) {
        if (other.y >= p.y || other.y + other.h < p.y) continue;
        const left = other.x, right = other.x + other.w;
        runs = runs.flatMap(([a, b]): [number, number][] => {
            if (left >= b || right <= a) return [[a, b]];
            const remaining: [number, number][] = [];
            if (left > a) remaining.push([a, left]);
            if (right < b) remaining.push([right, b]);
            return remaining;
        });
    }
    return runs;
};

const shadeFace = (ctx: CanvasRenderingContext2D, p: Platform, strength: number) => {
    const gradient = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    gradient.addColorStop(0, 'rgba(255,151,72,0.09)');
    gradient.addColorStop(0.26, 'rgba(14,11,19,0)');
    gradient.addColorStop(1, `rgba(21,16,25,${strength})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(p.x, p.y, p.w, p.h);
};

const panels = (ctx: CanvasRenderingContext2D, p: Platform) => {
    const { x, y, w, h } = p;
    if (w > 300 && h > 300) {
        const grille = ctx.createLinearGradient(x, 0, x + w, 0);
        grille.addColorStop(0, '#070a14');
        grille.addColorStop(.5, '#35434c');
        grille.addColorStop(1, '#0f0f1b');
        ctx.fillStyle = grille;
        ctx.fillRect(x + 28, y + 40, w - 56, 134);
        for (let i = 0; i < 10; i++) {
            ctx.fillStyle = '#040910b0';
            ctx.fillRect(x + 30, y + 46 + i * 13, w - 60, 8);
            ctx.fillStyle = '#96644a88';
            ctx.fillRect(x + 30, y + 54 + i * 13, w - 60, 1);
        }
        ctx.fillStyle = '#eccb9088';
        ctx.font = 'bold 52px Oswald, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FUEL  •  03', x + w / 2, y + 240);
        return;
    }
    const rowH = h <= 110 ? h : 91;
    for (let top = y + 13; top + 19 < y + h - 9; top += rowH) {
        for (let left = x + 12; left + 24 < x + w - 9; left += 100) {
            const width = Math.min(88, x + w - left - 9), height = Math.min(rowH - 10, y + h - top - 9);
            ctx.strokeStyle = 'rgba(32,25,30,0.55)'; ctx.lineWidth = 2;
            ctx.strokeRect(left, top, width, height);
            ctx.fillStyle = 'rgba(231,185,127,0.20)';
            for (const bolt of [left + 5, left + width - 7]) ctx.fillRect(bolt, top + 5, 2, 2);
            if (width < 55 || height < 35) continue;
            ctx.fillStyle = 'rgba(22,23,28,0.29)';
            for (let s = 0; s < 4; s++) ctx.fillRect(left + 15, top + 11 + s * 5, width - 30, 2);
        }
    }
};

const brickDetails = (ctx: CanvasRenderingContext2D, p: Platform) => {
    if (p.w < 180 || p.h < 190) return;
    const { x, y, w, h } = p;
    ctx.fillStyle = 'rgba(103,78,65,0.78)';
    ctx.fillRect(x, y + h - 18, w, 18);
    ctx.fillStyle = 'rgba(41,26,32,0.52)';
    ctx.fillRect(x, y + 7, 10, h - 12);
    ctx.fillRect(x + w - 9, y + 7, 9, h - 12);
    ctx.fillRect(x + 26, y + 34, Math.min(142, w - 52), 29);
    ctx.fillStyle = 'rgba(178,145,114,0.24)';
    ctx.fillRect(x + 27, y + 34, Math.min(142, w - 52), 3);

    ctx.strokeStyle = '#332a2b';
    ctx.lineWidth = 9;
    const pipe = new Path2D();
    pipe.moveTo(x + 35, y + h - 22); pipe.lineTo(x + 35, y + 113);
    pipe.quadraticCurveTo(x + 35, y + 99, x + 50, y + 99);
    pipe.lineTo(x + 117, y + 99);
    ctx.stroke(pipe);
    ctx.save();
    ctx.translate(-2, -2);
    ctx.strokeStyle = '#cd7e49';
    ctx.lineWidth = 1.5;
    ctx.stroke(pipe);
    ctx.restore();
    ctx.fillStyle = '#90715c';
    for (let top = y + 123; top < y + h - 28; top += 68) ctx.fillRect(x + 27, top, 16, 5);
};

const body = (ctx: CanvasRenderingContext2D, art: LastStopArt, p: Platform) => {
    const { x, y, w, h, color } = p;
    if (color === MATERIAL.cabinet) {
        ctx.fillStyle = '#4d3431';
        ctx.fillRect(x, y + h - 4, w, 4);
        paintProp(ctx, art.props.cabinet, x + w / 2, y + h, h, w);
        return;
    }
    if (color === MATERIAL.roof) {
        paintCanopy(ctx, art, p, x === 0);
        return;
    }
    if (color === MATERIAL.earth) {
        paintMaterial(ctx, art.materials.earth, x, y, w, h, 'rgba(15,13,28,0.13)');
    } else if (color === MATERIAL.masonry) {
        paintMaterial(ctx, art.materials.brick, x, y, w, h, 'rgba(40,22,32,0.23)');
        brickDetails(ctx, p);
    } else {
        paintMaterial(ctx, art.materials.steel, x, y, w, h, 'rgba(28,25,32,0.18)');
        panels(ctx, p);
    }
    shadeFace(ctx, p, color === MATERIAL.earth ? 0.50 : 0.27);
    if (color === MATERIAL.earth && y < 1300 && h < 400) {
        ctx.fillStyle = '#100f1bb3';
        ctx.fillRect(x, y + h - 9, w, 9);
        ctx.fillStyle = '#705348';
        ctx.fillRect(x, y + h - 9, w, 1);
    }
};

const shaftFrames = (ctx: CanvasRenderingContext2D, platforms: Platform[]) => {
    for (const span of [[107, 220], [832, 958], [1544, 1669]]) {
        for (const point of span) {
            const edge = mapPoint(point, 0).x;
            const slab = platforms.find(p => p.color === MATERIAL.earth && p.y < 1250
                && (p.x === edge || p.x + p.w === edge));
            if (!slab) continue;
            paintShaftRim(ctx, edge, slab.y, Math.min(slab.h, 128), slab.x === edge ? 1 : -1);
        }
    }
};

const lip = (ctx: CanvasRenderingContext2D, art: LastStopArt, p: Platform, left: number, width: number) => {
    const steel = p.color === MATERIAL.steel || p.color === MATERIAL.roof;
    const h = steel ? 7 : Math.min(p.h, 17);
    const y = p.y;
    const shade = ctx.createLinearGradient(0, y, 0, y + h + 8);
    shade.addColorStop(0, '#ffbb6377');
    shade.addColorStop(.24, '#833f2622');
    shade.addColorStop(.61, '#140f2077');
    shade.addColorStop(.69, '#110c19a8');
    shade.addColorStop(1, '#16122500');
    if (!steel) paintMaterial(ctx, art.materials.concrete, left, y, width, h, 'rgba(57,36,39,.2)');
    ctx.fillStyle = shade;
    ctx.fillRect(left, y, width, h + 8);
    ctx.fillStyle = '#ffae57';
    ctx.fillRect(left, y, width, 2.5);
    ctx.fillStyle = '#ffe4aa';
    ctx.fillRect(left, y, width, 1);
    ctx.save();
    ctx.beginPath(); ctx.rect(left, y - 6, width, 15); ctx.clip();
    ctx.translate(left + width * .44, y); ctx.scale(1, .055);
    glow(ctx, 0, 0, Math.min(125, width * .6), '#ff9c31', .52);
    ctx.restore();
    paintWear(ctx, left, y + 1, width, y);
    const r = rnd(left + y);
    for (let x = left; x < left + width; x += 74 + r() * 105) {
        ctx.fillStyle = '#181720aa';
        ctx.fillRect(x, y + 1, 2, h - 1);
        ctx.fillStyle = '#ffcf80aa';
        ctx.fillRect(x + 2, y + 1, 1.5, h * .7);
    }
};

export const paintSurfaces = (ctx: CanvasRenderingContext2D, art: LastStopArt, platforms: Platform[]) => {
    const visible = platforms.filter(p => p.color !== MATERIAL.boundary);
    for (const p of visible) body(ctx, art, p);
    for (const p of visible) {
        if (p.color === MATERIAL.cabinet) continue;
        for (const [left, end] of topRuns(p, visible)) lip(ctx, art, p, left, end - left);
    }
    shaftFrames(ctx, visible);
};
