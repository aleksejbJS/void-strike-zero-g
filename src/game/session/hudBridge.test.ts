import { describe, expect, it, vi } from 'vitest';
import { GameMode, MapId, Team } from '../../types';
import { createMockPlayer } from '../../test/mocks';
import { makeInitialState } from './initialState';
import { HudBridge, HudSink } from './hudBridge';
import { hungerHudFrame } from './hungerHudFrame';

const sink = (): HudSink & Record<string, ReturnType<typeof vi.fn>> => ({
    objective: vi.fn(), matchHud: vi.fn(), gunGameStatus: vi.fn(), gunGameWinner: vi.fn(), debugStats: vi.fn(), hunger: vi.fn(),
});
const t = (key: string) => key;

describe('HudBridge', () => {
    it('sends the gun game status only when it changes, and the winner once', () => {
        const s = sink();
        const bridge = new HudBridge(s, t);
        const state = makeInitialState(GameMode.GUN_GAME, MapId.DEFAULT);
        state.players.push({ ...createMockPlayer('me', Team.NONE), gunLevel: 0, gunProgress: 1 });
        bridge.gunGame(state, 'me');
        bridge.gunGame(state, 'me');
        expect(s.gunGameStatus).toHaveBeenCalledOnce();
        state.gunGameWinnerId = 'me';
        bridge.gunGame(state, 'me');
        bridge.gunGame(state, 'me');
        expect(s.gunGameWinner).toHaveBeenCalledOnce();
        // A match that is not Gun Game clears both, once
        state.mode = GameMode.DEATHMATCH;
        bridge.gunGame(state, 'me');
        bridge.gunGame(state, 'me');
        expect(s.gunGameStatus).toHaveBeenLastCalledWith(null);
        expect(s.gunGameWinner).toHaveBeenLastCalledWith(null);
        expect(s.gunGameStatus).toHaveBeenCalledTimes(2);
    });

    it('refreshes the throttled HUD at most every 150 ms', () => {
        const bridge = new HudBridge(sink(), t);
        const state = makeInitialState(GameMode.DEATHMATCH, MapId.DEFAULT);
        expect(bridge.throttled(state, 'me', 1000)).toBe(true);
        expect(bridge.throttled(state, 'me', 1100)).toBe(false);
        expect(bridge.throttled(state, 'me', 1151)).toBe(true);
    });

    it('reports frames and ticks per second every half second while F3 is on', () => {
        const s = sink();
        const bridge = new HudBridge(s, t);
        for (let i = 1; i <= 30; i++) bridge.countFrame(i * 1000 / 60, 2, true);
        expect(s.debugStats).toHaveBeenCalledWith({ fps: 60, tps: 120 });
        const hidden = sink();
        const quiet = new HudBridge(hidden, t);
        for (let i = 1; i <= 30; i++) quiet.countFrame(i * 1000 / 60, 2, false);
        expect(hidden.debugStats).not.toHaveBeenCalled();
    });
});

describe('hungerHudFrame', () => {
    it('reads survivors, the winner and the restart countdown', () => {
        const state = makeInitialState(GameMode.HUNGER_GAMES, MapId.DEFAULT);
        state.players.push({ ...createMockPlayer('me', Team.NONE), name: 'Ada', dead: true });
        state.players.push({ ...createMockPlayer('bot', Team.NONE), name: 'Bot' });
        state.hungerWinnerId = 'bot';
        state.hungerRoundEndsAt = 5_000;
        const frame = hungerHudFrame(state, 'me', 2_100);
        expect(frame).toMatchObject({ alive: [{ id: 'bot', name: 'Bot' }], roundOver: true, winnerName: 'Bot', restartSec: 3, localDead: true });
    });

    it('names no survivors when nobody won', () => {
        const state = makeInitialState(GameMode.HUNGER_GAMES, MapId.DEFAULT);
        state.hungerRoundEndsAt = 1;
        expect(hungerHudFrame(state, 'me', 0).winnerName).toBe('No survivors');
    });
});
