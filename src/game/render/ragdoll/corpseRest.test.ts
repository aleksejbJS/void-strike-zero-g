// Real bodies with the real physics: they creep a little for as long as they lie, and still have to count as at rest.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Platform } from '../../../types';
import { createCorpse } from '../../systems/ragdoll/corpseBody';
import { launchCorpse } from '../../systems/ragdoll/corpseLaunch';
import { stepCorpse } from '../../systems/ragdoll/corpseStep';
import { isMoving, RestWatch } from './corpseRest';

const FLOOR: Platform = { id: 'floor', x: -2000, y: 500, w: 4000, h: 40, color: '#000' };
const BODIES = 60;

afterEach(() => { vi.restoreAllMocks(); });

/** Drops bodies on a floor and gives, per body, the share of the ticks `from`..`to` it counted as moving. */
const movingShare = (kind: 'fall' | 'thrown', from: number, to: number) => {
    let s = 7;
    vi.spyOn(Math, 'random').mockImplementation(() => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; });
    return Array.from({ length: BODIES }, () => {
        const c = createCorpse({ x: 0, y: 500, facing: 1, kind });
        launchCorpse(c, { x: 40, y: 460 }, { x: 0, y: 0 });
        const watch: RestWatch = {};
        let moving = 0, asked = 0;
        for (let t = 0; t < to; t++) {
            stepCorpse(c, [FLOOR]);
            if (t % 2) continue; // one frame every two ticks
            const m = isMoving(watch, c);
            if (t >= from) { asked++; if (m) moving++; }
        }
        return moving / asked;
    });
};
const mean = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;

describe('a body at rest', () => {
    it.each(['fall', 'thrown'] as const)('a %s body that settled is at rest most of the time', kind => {
        expect(mean(movingShare(kind, 300, 420))).toBeLessThan(0.2);
    });

    it('a body still falling is moving', () => {
        expect(mean(movingShare('thrown', 0, 60))).toBe(1);
    });
});
