import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameMode, Platform, Team } from '../../../types';
import type { GameState, Vector2 } from '../../../types';
import { createMockPlayer, createMockState } from '../../../test/mocks';
import type { DeathEvent } from '../events';
import { deathEvent } from '../effects';
import { Corpse, CorpsePointId, createCorpse } from './corpseBody';
import { HINGES, hingeBend } from './corpseHinge';
import { stepCorpse } from './corpseStep';
import { addCorpse } from './corpses';
import { seedFromJoints } from './corpseSeed';
import { freshPose, Joints, rememberPose } from './lastPose';

const T = 1_000_000;
let game: GameState;
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(T); game = createMockState(GameMode.DEATHMATCH); });
afterEach(() => { vi.useRealTimers(); });

const FEET = { x: 300, y: 500 };
const death = (extra: Partial<DeathEvent> = {}): DeathEvent => ({
    type: 'DEATH', ...FEET, color: '#fff', height: 72, vel: { x: 0, y: 0 }, facing: 1, kind: 'fall', victim: 'v', ...extra,
});
const ids = Object.keys(createCorpse(death()).points) as CorpsePointId[];

/** The standing joints turned by `angle` around the hip: a pose no stance has. */
const turnedJoints = (angle: number): Joints => {
    const c = createCorpse(death({ x: 0, y: 0 }));
    const { x: cx, y: cy } = c.points.hip;
    const at = ({ x, y }: Vector2) => ({
        x: cx + (x - cx) * Math.cos(angle) - (y - cy) * Math.sin(angle),
        y: cy + (x - cx) * Math.sin(angle) + (y - cy) * Math.cos(angle),
    });
    return Object.fromEntries(ids.map(id => [id, at(c.points[id])])) as Joints;
};
const remember = (joints: Joints, facing: 1 | -1 = 1, feet = FEET) =>
    rememberPose(game, 'v', { joints: () => joints, feet, facing, at: T, shown: 'frame' });
const off = (c: Corpse, id: CorpsePointId, p: Vector2, feet = FEET) =>
    Math.hypot(c.points[id].x - feet.x - p.x, c.points[id].y - feet.y - p.y);
const seeded = (joints: Joints) => {
    const c = createCorpse(death());
    seedFromJoints(c, FEET, joints);
    return c;
};
const allFinite = (c: Corpse) => Object.values(c.points).every(p => [p.x, p.y, p.px, p.py].every(Number.isFinite));

describe('a corpse from the last shown pose', () => {
    it('starts on the recorded joints, facing the way it was shown', () => {
        const joints = turnedJoints(2);
        remember(joints, -1);
        for (const kind of ['fall', 'thrown'] as const) {
            remember(joints, -1);
            const c = addCorpse(game, death({ kind }));
            for (const id of ids) expect(off(c, id, joints[id])).toBeLessThan(0.001);
            expect(c.facing).toBe(-1);
            expect(c.shown).toBe('frame');
        }
    });

    it('a pose with a broken number is not used: the body starts from its stance', () => {
        const joints = turnedJoints(2);
        joints.haF.x = NaN;
        remember(joints);
        const c = addCorpse(game, death());
        expect(allFinite(c)).toBe(true);
        expect(c.shown).toBeUndefined();
        expect(c.points.head.y).toBeCloseTo(createCorpse(death()).points.head.y);
    });

    it('uses a pose once: the next death of the same fighter needs a new one', () => {
        remember(turnedJoints(2));
        addCorpse(game, death());
        expect(freshPose(game, 'v', T)).toBeUndefined();
    });

    it('starts where the fighter was drawn, unless that is far from where it died', () => {
        const joints = turnedJoints(0);
        const shownAt = { x: FEET.x - 40, y: FEET.y };
        remember(joints, 1, shownAt);
        expect(off(addCorpse(game, death()), 'hip', joints.hip, shownAt)).toBeLessThan(0.001);
        remember(joints, 1, { x: FEET.x - 400, y: FEET.y });
        expect(off(addCorpse(game, death()), 'hip', joints.hip, FEET)).toBeLessThan(0.001);
    });

    it.each(['fall', 'thrown'] as const)('a %s body drawn behind the real fighter is pushed as if there were no lag', kind => {
        const joints = turnedJoints(0);
        const from = { x: FEET.x - 22, y: FEET.y - 45 }; // a bullet in the back of someone running right
        const travel = (lag: number) => {
            const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
            const feet = { x: FEET.x - lag, y: FEET.y };
            remember(joints, 1, feet);
            const c = addCorpse(game, death({ kind, from }));
            random.mockRestore();
            return ids.map(id => [c.points[id].x - c.points[id].px, c.points[id].y - c.points[id].py]).flat();
        };
        const real = travel(0);
        travel(32).forEach((v, i) => expect(v).toBeCloseTo(real[i], 5));
        expect(real.some(v => v > 0)).toBe(true);
    });

    it('gib and cut ignore the pose', () => {
        for (const kind of ['gib', 'cut'] as const) {
            remember(turnedJoints(2));
            const c = addCorpse(game, death({ kind }));
            const standing = createCorpse(death({ kind }));
            expect(c.points.head.x).toBe(standing.points.head.x);
            expect(c.points.head.y).toBe(standing.points.head.y);
            expect(c.shown).toBeUndefined();
        }
    });
});

describe('a corpse without a pose', () => {
    const headUp = (height: number) => FEET.y - addCorpse(game, death({ height })).points.head.y;

    it('a prone fighter without a pose starts lying, a crouched one crouching', () => {
        expect(headUp(26)).toBeLessThan(35);
        expect(headUp(45)).toBeLessThan(headUp(72) - 10);
        expect(headUp(45)).toBeGreaterThan(headUp(26));
    });

    it('an unknown height stands', () => {
        const standing = FEET.y - createCorpse(death()).points.head.y;
        for (const height of [72, 0, NaN, undefined]) expect(headUp(height as number)).toBeCloseTo(standing);
    });

    it('ignores a victim that is not a string and a team that is not a Team', () => {
        remember(turnedJoints(2));
        const c = addCorpse(game, death({ victim: { id: 'v' } as never, team: 'GREEN' as never }));
        expect(c.team).toBeUndefined();
        expect(c.shown).toBeUndefined();
        expect(addCorpse(game, death({ team: Team.RED })).team).toBe(Team.RED);
    });
});

describe('seedFromJoints', () => {
    /** Wrists pulled to the shoulders, ankles to the hip. */
    const folded = () => {
        const j = turnedJoints(0);
        for (const s of ['F', 'B'] as const) {
            j[`ha${s}`] = { x: j[`sh${s}`].x + 4, y: j[`sh${s}`].y + 1 };
            j[`an${s}`] = { x: j.hip.x - 6, y: j.hip.y + 4 };
        }
        return j;
    };

    it('a folded body does not jump on the first tick', () => {
        const c = seeded(folded());
        const before = ids.map(id => ({ ...c.points[id] }));
        stepCorpse(c, []);
        const moved = ids.map((id, i) => Math.hypot(c.points[id].x - before[i].x, c.points[id].y - before[i].y));
        expect(Math.max(...moved)).toBeLessThan(1);
    });

    it('an elbow bent the wrong way stays loose until it bends the right way, then holds', () => {
        const j = turnedJoints(0);
        const elbow = HINGES[2];
        const mirror = (p: Vector2, a: Vector2, b: Vector2) => {
            const dx = b.x - a.x, dy = b.y - a.y;
            const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
            return { x: 2 * (a.x + t * dx) - p.x, y: 2 * (a.y + t * dy) - p.y };
        };
        const right = { ...j.elF };
        j.elF = mirror(j.elF, j.shF, j.haF);
        const c = seeded(j);
        expect(hingeBend(c, elbow)).toBeLessThan(0);
        expect(c.slack?.has('elF')).toBe(true);
        expect(c.slack?.has('knF')).toBe(false);
        stepCorpse(c, []);
        expect(hingeBend(c, elbow)).toBeLessThan(0); // not snapped straight
        Object.assign(c.points.elF, { x: FEET.x + right.x, y: FEET.y + right.y, px: FEET.x + right.x, py: FEET.y + right.y });
        stepCorpse(c, []);
        expect(c.slack?.has('elF')).toBe(false);
    });

    it('an arm of zero length on screen stays finite for 480 ticks', () => {
        const j = turnedJoints(0);
        j.elF = { ...j.shF };
        j.haF = { ...j.shF };
        remember(j);
        const floor: Platform = { id: 'f', x: -2000, y: FEET.y, w: 5000, h: 40, color: '#000' };
        const c = addCorpse(game, death({ kind: 'thrown' }));
        for (let i = 0; i < 480; i++) stepCorpse(c, [floor]);
        expect(allFinite(c)).toBe(true);
        expect(c.links.every(l => l.min || l.len >= 3)).toBe(true);
    });
});

describe('deathEvent', () => {
    it('names the victim, its team and whether its jetpack was on', () => {
        const p = createMockPlayer('v', Team.RED);
        expect(deathEvent(p)).toMatchObject({ victim: 'v', team: Team.RED, jet: false });
        p.jetpackOn = true;
        expect(deathEvent(p).jet).toBe(true);
    });
});
