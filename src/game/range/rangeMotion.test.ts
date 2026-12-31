// Moving dummies in the real offline loop: Matter step, range hooks, physics.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameMode, MapId } from '../../types';
import { MatterPhysicsEngine } from '../physics/MatterEngine';
import { FIXED_STEP_MS } from '../systems/fixedStep';
import { updatePhysics } from '../systems/physics';
import { spawnPointFor } from '../net/roomSetup';
import { getPlatforms } from '../data/level';
import type { DummyMotion } from './rangeState';
import { tickRange } from './rangeTick';
import { DUMMY_SPOTS } from './rangeMap';
import { motionSpot } from './rangeMotion';
import { LOCAL_ID, rangeFixture } from './rangeTestKit';

const T = 1_000_000;
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(T); });
afterEach(() => { vi.useRealTimers(); });

interface Sample { x: number; y: number; vx: number; jet: boolean; grounded: boolean; flip: boolean; right: boolean }

/** Runs the range for `ticks` steps in `motion`; the samples of every dummy, by dummy. */
const watch = (motion: DummyMotion, ticks = 600): Sample[][] => {
    const { state, range, dummies } = rangeFixture();
    const engine = new MatterPhysicsEngine();
    getPlatforms(GameMode.RANGE, MapId.DEFAULT).forEach(p => engine.addPlatform(p));
    state.players.forEach(p => engine.addPlayer(p));
    range.motion = motion;
    range.resetRequested = true;
    const samples: Sample[][] = dummies.map(() => []);
    for (let i = 0; i < ticks; i++) {
        const now = T + i * FIXED_STEP_MS;
        vi.setSystemTime(now);
        engine.step(FIXED_STEP_MS);
        engine.syncGameState(state);
        tickRange(state, LOCAL_ID, now);
        updatePhysics(state, {}, { x: 0, y: 0 }, false, false, 800, 600, spawnPointFor(GameMode.RANGE), LOCAL_ID);
        engine.syncFromGameState(state);
        dummies.forEach((d, n) => samples[n].push({
            x: d.pos.x, y: d.pos.y, vx: d.vel.x, jet: !!d.jetpackOn, grounded: d.isGrounded, flip: !!d.airJump, right: d.facingRight,
        }));
    }
    return samples;
};

describe('range dummy motion', () => {
    it('a running dummy moves faster than 3 and turns at both lane ends', () => {
        for (const run of watch('run')) {
            expect(Math.max(...run.map(s => s.vx))).toBeGreaterThan(3);
            expect(Math.min(...run.map(s => s.vx))).toBeLessThan(-3);
            expect(Math.min(...run.map(s => s.x))).toBeGreaterThan(1040);
            expect(Math.max(...run.map(s => s.x))).toBeLessThan(1490);
            expect(run.slice(-300).some(s => s.vx > 3) && run.slice(-300).some(s => s.vx < -3)).toBe(true);
            // It faces the way it runs, except while it brakes after turning round
            expect(run.filter(s => s.right === s.vx > 0).length / run.length).toBeGreaterThan(0.7);
        }
    });

    it('a jet dummy flies back and forth above the wide ledge', () => {
        for (const run of watch('jet', 1200)) {
            const settled = run.slice(120);
            expect(settled.some(s => s.jet)).toBe(true);
            expect(settled.every(s => !s.grounded && s.y < 430 && s.y > 100)).toBe(true);
            expect(Math.min(...settled.map(s => s.x))).toBeGreaterThan(200);
            expect(Math.max(...settled.map(s => s.x))).toBeLessThan(960);
            expect(settled.some(s => s.right) && settled.some(s => !s.right)).toBe(true);
        }
    });

    it('a jumping dummy leaves the ground and flips', () => {
        for (const run of watch('jump')) {
            expect(run.some(s => !s.grounded && s.y < 750)).toBe(true);
            expect(run.some(s => s.flip)).toBe(true);
            expect(run.slice(-200).some(s => s.grounded)).toBe(true);
        }
    });

    it('a still dummy keeps its own spot and faces the spawn', () => {
        for (const { skinId, pos } of DUMMY_SPOTS) expect(motionSpot(skinId, 'still')).toEqual(pos);
        for (const run of watch('still', 120)) expect(run.every(s => Math.abs(s.vx) < 1 && !s.right)).toBe(true);
    });

    it('back to still, a dummy looks at the spawn again', () => {
        const { state, range, dummies } = rangeFixture();
        dummies.forEach(d => { d.facingRight = true; d.aim = 0; });
        range.resetRequested = true;
        tickRange(state, LOCAL_ID, T);
        dummies.forEach(d => expect(d).toMatchObject({ facingRight: false, aim: Math.PI }));
    });
});
