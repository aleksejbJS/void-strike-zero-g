import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameMode, MapId, Team } from '../../types';
import { createMockPlayer } from '../../test/mocks';
import { gameEvents, GameEvent } from '../systems/events';
import { makeInitialState } from './initialState';
import { connectGameEvents } from './eventBridge';

vi.mock('../systems/audio', () => ({ playSound: vi.fn() }));
vi.mock('../systems/coverAudio', () => ({ playCoverSoundEvent: vi.fn() }));
vi.mock('../systems/flameAudio', () => ({ playFlameSoundEvent: vi.fn() }));

const setup = () => {
    const state = makeInitialState(GameMode.DEATHMATCH, MapId.DEFAULT);
    state.players.push({ ...createMockPlayer('me', Team.NONE), pos: { x: 100, y: 100 } });
    const deps = {
        state: () => state, localId: () => 'me', muted: () => true, shake: { current: 0 },
        onKill: vi.fn(), onFlag: vi.fn(),
    };
    const disconnect = connectGameEvents(deps);
    return { state, deps, disconnect };
};

afterEach(() => gameEvents.clear());

describe('connectGameEvents', () => {
    it('turns a kill into a kill feed entry with a unique id', () => {
        const { deps } = setup();
        const kill = { type: 'KILL', killer: 'A', killerColor: '#f00', weapon: 'Shotgun', victim: 'B', victimColor: '#00f' } as GameEvent;
        gameEvents.emit(kill);
        gameEvents.emit(kill);
        expect(deps.onKill).toHaveBeenCalledTimes(2);
        expect(deps.onKill.mock.calls[0][0]).toMatchObject({ killer: 'A', victim: 'B', weapon: 'Shotgun' });
        expect(deps.onKill.mock.calls[0][0].id).not.toBe(deps.onKill.mock.calls[1][0].id);
    });

    it('passes flag events to the banner', () => {
        const { deps } = setup();
        gameEvents.emit({ type: 'FLAG', kind: 'ctf', action: 'grabbed', team: Team.RED } as GameEvent);
        expect(deps.onFlag).toHaveBeenCalledWith(expect.objectContaining({ kind: 'ctf', action: 'grabbed', team: Team.RED }));
    });

    it('shakes the screen for an explosion next to the local fighter', () => {
        const { deps } = setup();
        gameEvents.emit({ type: 'EFFECT', effect: 'explosion', x: 100, y: 100, size: 80 } as GameEvent);
        expect(deps.shake.current).toBeGreaterThan(0);
    });

    it('stops listening after disconnect', () => {
        const { deps, disconnect } = setup();
        disconnect();
        gameEvents.emit({ type: 'FLAG', kind: 'ctf', action: 'grabbed', team: Team.RED } as GameEvent);
        expect(deps.onFlag).not.toHaveBeenCalled();
    });
});
