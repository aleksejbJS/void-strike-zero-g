import { describe, expect, it, vi } from 'vitest';
import { GameMode, MapId, Team } from '../../types';
import { GUN_GAME_LADDER } from '../../constants';
import type { MatterPhysicsEngine } from '../physics/MatterEngine';
import { offlineBotCount } from '../data/offlineBots';
import { makeInitialState } from './initialState';
import { effectiveMapFor, initLevel, LevelSetup } from './initLevel';

const local = {
    name: 'Ada', color: '#111111', headColor: '#222222', torsoColor: '#333333', armColor: '#444444',
    legColor: '#555555', jetpackColor: '#666666', skinId: 'classic',
};

const fakePhysics = () => {
    const physics = { clear: vi.fn(), addPlatform: vi.fn(), addPlayer: vi.fn() };
    return { physics, engine: physics as unknown as MatterPhysicsEngine };
};

const build = (mode: GameMode, selectedMap = MapId.DEFAULT, extra: Partial<LevelSetup> = {}) => {
    const state = makeInitialState(mode, selectedMap);
    const { physics, engine } = fakePhysics();
    initLevel(state, engine, { mode, selectedMap, local, ...extra });
    return { state, physics };
};

describe('effectiveMapFor', () => {
    it('keeps the chosen map for free-for-all modes and uses the default map for objective modes', () => {
        expect(effectiveMapFor(GameMode.DEATHMATCH, MapId.LAST_STOP)).toBe(MapId.LAST_STOP);
        expect(effectiveMapFor(GameMode.GUN_GAME, MapId.LAST_STOP)).toBe(MapId.LAST_STOP);
        expect(effectiveMapFor(GameMode.HUNGER_GAMES, MapId.LAST_STOP)).toBe(MapId.LAST_STOP);
        expect(effectiveMapFor(GameMode.CTF, MapId.LAST_STOP)).toBe(MapId.DEFAULT);
    });
});

describe('initLevel', () => {
    it('builds a deathmatch: the local fighter first, then the bots, all with bodies', () => {
        const { state, physics } = build(GameMode.DEATHMATCH);
        const bots = offlineBotCount(GameMode.DEATHMATCH, MapId.DEFAULT);
        expect(state.players).toHaveLength(1 + bots);
        expect(state.players[0]).toMatchObject({ id: 'player', type: 'player', name: 'Ada', color: '#111111', team: Team.NONE });
        expect(state.players.slice(1).every(p => p.type === 'bot')).toBe(true);
        expect(physics.clear).toHaveBeenCalledOnce();
        expect(physics.addPlatform).toHaveBeenCalledTimes(state.platforms.length);
        expect(physics.addPlayer).toHaveBeenCalledTimes(state.players.length);
        expect(state.pickups.length).toBeGreaterThan(0);
        expect(state.hungerZone).toBeUndefined();
    });

    it('puts the player in blue and alternates the bots red / blue in capture the flag', () => {
        const { state } = build(GameMode.CTF, MapId.LAST_STOP);
        expect(state.currentMap).toBe(MapId.DEFAULT);
        expect(state.players[0].team).toBe(Team.BLUE);
        expect(state.players.slice(1, 3).map(p => p.team)).toEqual([Team.RED, Team.BLUE]);
    });

    it('starts gun game fighters on the first ladder weapon at level 0', () => {
        const { state } = build(GameMode.GUN_GAME);
        for (const p of state.players) {
            expect(p.weapon.type).toBe(GUN_GAME_LADDER[0]);
            expect(p.gunLevel).toBe(0);
        }
        expect(state.players[0].inventory[0]).toBe(state.players[0].weapon);
    });

    it('opens a hunger games round with a zone', () => {
        const { state } = build(GameMode.HUNGER_GAMES);
        expect(state.hungerZone).toBeDefined();
        expect(state.hungerRoundStartedAt).toBeGreaterThan(0);
        expect(state.hungerWinnerId).toBeNull();
    });

    it('starts the infiltration timer', () => {
        const { state } = build(GameMode.INFILTRATION);
        expect(state.infiltrationEndTime).toBeGreaterThan(Date.now());
    });

    it('runs afterLocalPlayer with only the local fighter, before any body is created', () => {
        const seen: string[][] = [];
        let bodiesAtHook = -1;
        const state = makeInitialState(GameMode.DEATHMATCH, MapId.DEFAULT);
        const { physics, engine } = fakePhysics();
        initLevel(state, engine, {
            mode: GameMode.DEATHMATCH, selectedMap: MapId.DEFAULT, local,
            afterLocalPlayer: gs => { seen.push(gs.players.map(p => p.id)); bodiesAtHook = physics.addPlayer.mock.calls.length; },
        });
        expect(seen).toEqual([['player']]);
        expect(bodiesAtHook).toBe(0);
    });
});
