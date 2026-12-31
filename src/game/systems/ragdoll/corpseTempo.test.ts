import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameMode } from '../../../types';
import type { Platform } from '../../../types';
import { createMockState } from '../../../test/mocks';
import { createRangeState } from '../../range/rangeState';
import type { DeathEvent } from '../events';
import type { Corpse } from './corpseBody';
import { stepCorpse } from './corpseStep';
import { addCorpse } from './corpses';

const FLOOR: Platform = { id: 'floor', x: -2000, y: 500, w: 4000, h: 40, color: '#000' };
const death = (extra: Partial<DeathEvent> = {}): DeathEvent => ({
    type: 'DEATH', x: 0, y: 500, color: '#fff', height: 72, vel: { x: 0, y: 0 }, facing: 1, kind: 'fall', ...extra,
});

afterEach(() => { vi.restoreAllMocks(); });

/** A body on the test range whose B key is set to `tempo`. */
const body = (tempo: number, extra?: Partial<DeathEvent>): Corpse => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const game = createMockState(GameMode.RANGE);
    game.range = { ...createRangeState(), bodyTempo: tempo };
    return addCorpse(game, death(extra));
};
const lyingAfter = (c: Corpse) => {
    for (let t = 1; t < 400; t++) { stepCorpse(c, [FLOOR]); if (c.points.neck.y > c.points.hip.y - 8) return t; }
    return Infinity;
};
/** The highest point of the hip, and the tick it was reached at. */
const top = (c: Corpse) => {
    let best = Infinity, at = 0;
    for (let t = 1; t < 200; t++) { stepCorpse(c, []); if (c.points.hip.y < best) { best = c.points.hip.y; at = t; } }
    return { best, at };
};

describe('the tempo of a body', () => {
    it('a slower tempo makes a standing fighter take longer to go down', () => {
        const now = lyingAfter(body(1)), middle = lyingAfter(body(0.7)), slow = lyingAfter(body(0.55));
        expect(middle).toBeGreaterThan(now * 1.15);
        expect(slow).toBeGreaterThan(now * 1.4);
        expect(slow).toBeLessThan(now * 2);
    });

    it('a throw flies as high as before, only later', () => {
        const up = { kind: 'thrown', blast: true, from: { x: -20, y: 510 }, y: 500 } as const;
        const start = body(1, up).points.hip.y;
        const now = top(body(1, up)), slow = top(body(0.55, up));
        expect((start - slow.best) / (start - now.best)).toBeCloseTo(1, 1);
        expect(slow.at).toBeGreaterThan(now.at * 1.4);
    });

    it('a running fighter does not stop short at death: the first tick is as fast as before', () => {
        const firstTick = (tempo: number) => {
            const c = body(tempo, { vel: { x: 4, y: 0 } }), x = c.points.hip.x;
            stepCorpse(c, []);
            return c.points.hip.x - x;
        };
        expect(firstTick(0.55) / firstTick(1)).toBeGreaterThan(0.9);
    });

    it('outside the range bodies keep the usual tempo', () => {
        expect(addCorpse(createMockState(GameMode.DEATHMATCH), death()).tempo).toBeUndefined();
    });
});
