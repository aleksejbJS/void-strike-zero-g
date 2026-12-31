import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Platform } from '../../../types';
import { createCorpse } from './corpseBody';
import type { Corpse } from './corpseBody';
import { launchCorpse } from './corpseLaunch';
import { CORPSE_GRAVITY, stepCorpse } from './corpseStep';
import { BODY_TEMPO, tickShare } from './corpseTempo';

const FLOOR: Platform = { id: 'floor', x: -2000, y: 500, w: 4000, h: 40, color: '#000' };
const still = () => createCorpse({ x: 0, y: 500, facing: 1, kind: 'fall' });
const ticksUntil = (c: Corpse, platforms: Platform[], done: () => boolean) => {
    for (let t = 1; t < 400; t++) { stepCorpse(c, platforms); if (done()) return t; }
    return Infinity;
};

afterEach(() => { vi.restoreAllMocks(); });

describe('the tempo of a body', () => {
    it('eases from real time to the chosen tempo within 0.1 s', () => {
        expect(tickShare(0)).toBe(1);
        expect(tickShare(6)).toBeLessThan(1);
        expect(tickShare(12)).toBe(BODY_TEMPO);
        expect(tickShare(500)).toBe(BODY_TEMPO);
    });

    it('a shot standing fighter takes at least 0.23 s to go down (0.17 s in real time)', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.5);
        const c = still();
        launchCorpse(c, { x: -60, y: 455 }, { x: 0, y: 0 });
        const t = ticksUntil(c, [FLOOR], () => c.points.neck.y > c.points.hip.y - 8);
        expect(t).toBeGreaterThan(27);
        expect(t).toBeLessThan(84);
    });

    it('a body thrown up rises as high as in real time, only later', () => {
        const c = still(), up = 6, start = c.points.hip.y;
        for (const p of Object.values(c.points)) p.py += up;
        let best = start, at = 0;
        for (let t = 1; t < 200; t++) { stepCorpse(c, []); if (c.points.hip.y < best) { best = c.points.hip.y; at = t; } }
        // Real time, as the step does it: damping and gravity every whole tick
        let v = up, high = 0, ticks = 0;
        while (v > 0) { v = v * 0.995 - CORPSE_GRAVITY; if (v > 0) { high += v; ticks++; } }
        expect((start - best) / high).toBeGreaterThan(0.93);
        expect((start - best) / high).toBeLessThan(1.07);
        expect(at).toBeGreaterThan(ticks * 1.4);
    });
});
