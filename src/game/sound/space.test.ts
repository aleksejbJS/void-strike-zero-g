import { describe, it, expect } from 'vitest';
import { GameMode, MapId, Team, WeaponType } from '../../types';
import { createMockPlayer } from '../../test/mocks';
import { makeInitialState } from '../session/initialState';
import { fireWeapon } from '../systems/combat';
import { gameEvents, type GameEvent } from '../systems/events';
import { cueFor, weapons } from './cues';
import { spatialMix } from './space';

const scene = () => {
    const state = makeInitialState(GameMode.DEATHMATCH, MapId.DEFAULT);
    state.players.push(createMockPlayer('me', Team.NONE));
    return state;
};
const shot = { type: 'SOUND', sound: 'shoot', x: 420, y: -50, emitter: 'other' } as const;

describe('combat sound space', () => {
    it('mirrors left and right while keeping the shooter centred even with network drift', () => {
        const state = scene();
        const right = spatialMix(shot, state, 'me');
        const left = spatialMix({ ...shot, x: -420 }, state, 'me');
        expect(right.pan).toBeGreaterThan(.6);
        expect(left.pan).toBe(-right.pan);
        expect(left.gain).toBe(right.gain);
        expect(spatialMix({ ...shot, emitter: 'me' }, state, 'me')).toMatchObject({ gain: 1, pan: 0, delay: 0 });
    });

    it('reduces loudness and high frequencies with distance or an intervening wall', () => {
        const state = scene();
        const direct = spatialMix(shot, state, 'me');
        const distant = spatialMix({ ...shot, y: -1300 }, state, 'me');
        expect(distant.gain).toBeLessThan(direct.gain);
        expect(distant.cutoff).toBeLessThan(direct.cutoff);
        expect(distant.delay).toBeGreaterThan(direct.delay);
        state.platforms.push({ x: 200, y: -100, w: 30, h: 150, id: 'wall', color: '#000' });
        const blocked = spatialMix(shot, state, 'me');
        expect(blocked.gain).toBeLessThan(direct.gain);
        expect(blocked.cutoff).toBeLessThan(direct.cutoff);
    });

    it('follows the camera for spectators and tolerates events from older rooms', () => {
        const state = scene();
        state.currentMap = MapId.TUNNELS;
        state.camera.x = 700;
        expect(spatialMix(shot, state).pan).toBeLessThan(0);
        expect(spatialMix({ type: 'SOUND', sound: 'hit' }, state)).toMatchObject({ pan: 0, gain: 1, tunnel: true });
    });

    it.each(Object.values(WeaponType))('%s sends a single identifiable sound from the muzzle', type => {
        const state = scene();
        const shooter = createMockPlayer('shooter', Team.NONE, type);
        shooter.pos = { x: 200, y: 120 };
        state.players.push(shooter);
        const events: GameEvent[] = [];
        const off = gameEvents.on(event => events.push(event));
        try {
            fireWeapon(state, shooter, { x: 500, y: 70 });
            shooter.pos.x += 50;
        } finally { off(); }
        const reports = events.filter(e => e.type === 'SOUND' && (e.sound === 'shoot' || e.sound === 'flame'));
        expect(reports).toHaveLength(1);
        const [report] = reports;
        expect(report).toMatchObject({ x: 200, y: 70, emitter: 'shooter' });
        if (report.type !== 'SOUND') throw Error('Missing sound');
        expect(cueFor(report.sound, report.subtype)).toEqual(weapons[type]);
    });
});
