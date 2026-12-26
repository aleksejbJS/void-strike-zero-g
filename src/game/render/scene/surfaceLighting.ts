import { Container, Sprite } from 'pixi.js';
import type { GameState, Platform, Vector2 } from '../../../types';
import { fighterInSmoke } from '../smokeVisibility';
import { hasMuzzleFlash, flashStrength, isBigFlash } from '../fighter/muzzleEnvelope';
import { makeCanvas } from './canvasKit';
import { bakedTexture } from './bakedTextures';

export const supportAt = (platforms: Platform[], x: number, y: number, reach: number) => {
    let best: Platform | undefined;
    for (const p of platforms) {
        if (x < p.x || x > p.x + p.w || p.y < y - 2 || p.y > y + reach) continue;
        if (!best || p.y < best.y) best = p;
    }
    return best;
};

export const createLighting = (layer: Container) => {
    const { canvas, ctx } = makeCanvas(128, 128);
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, '#fff');
    gradient.addColorStop(.38, '#ffffff75');
    gradient.addColorStop(1, '#ffffff00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    const texture = bakedTexture(canvas);
    const pool = Array.from({ length: 32 }, () => {
        const sprite = layer.addChild(new Sprite(texture));
        sprite.anchor.set(.5);
        sprite.visible = false;
        return sprite;
    });
    let count = 0;
    const stain = (x: number, y: number, w: number, h: number, alpha: number, color: number) => {
        if (count === pool.length || alpha <= 0 || w <= 0) return;
        const s = pool[count++];
        s.visible = true;
        s.position.set(x, y);
        s.width = w;
        s.height = h;
        s.tint = color;
        s.alpha = alpha;
        s.blendMode = color ? 'add' : 'normal';
    };

    // Clamp the footprint to its supporting surface so shadows stop at open shafts.
    const surface = (p: Platform, center: number, w: number, h: number, alpha: number, color: number) => {
        const left = Math.max(p.x, center - w / 2);
        const right = Math.min(p.x + p.w, center + w / 2);
        stain((left + right) / 2, p.y + 1, right - left, h, alpha, color);
    };
    const shots = new Map<string, { stamp: number; start: number }>();
    return (state: GameState, now: number, camera: Vector2, width: number, height: number) => {
        while (count) pool[--count].visible = false;
        const nearby = (x: number, y: number) =>
            Math.abs(x - camera.x) < width / 2 + 160 && Math.abs(y - camera.y) < height / 2 + 160;
        for (const id of shots.keys()) if (!state.players.some(p => p.id === id)) shots.delete(id);
        for (const p of state.players) {
            const { x, y } = p.pos;
            // Remote shot timestamps use a different clock. Detect changes like the fighter animator.
            const shot = shots.get(p.id) ?? { stamp: p.lastFired, start: -Infinity };
            if (shot.stamp !== p.lastFired) { shot.stamp = p.lastFired; shot.start = now; }
            shots.set(p.id, shot);
            if (p.dead || !nearby(x, y) || fighterInSmoke(state, p, now)) continue;
            const floor = supportAt(state.platforms, x, y, 85);
            if (!floor) continue;
            const fade = Math.max(0, 1 - Math.abs(y - floor.y) / 85);
            surface(floor, x, p.width * 2.2, 10, .87 * fade * fade, 0);
            const k = flashStrength(now - shot.start);
            if (k && hasMuzzleFlash(p.weapon.type)) {
                const dx = Math.cos(p.aim ?? (p.facingRight ? 0 : Math.PI)) * 49;
                const span = isBigFlash(p.weapon.type) ? 203 : 134;
                surface(floor, x + dx, span, 24, .81 * k * fade, 0xff9f40);
            }
            if (p.jetpackOn) surface(floor, x, 107, 28, .63 * fade, 0xff6826);
        }
        for (const p of state.particles) {
            if (p.type !== 'ring' || p.life <= .25 || !nearby(p.pos.x, p.pos.y)) continue;
            const floor = supportAt(state.platforms, p.pos.x, p.pos.y, 148);
            if (floor) surface(floor, p.pos.x, 356, 81, .95 * p.life ** 2, 0xff7624);
        }
    };
};
