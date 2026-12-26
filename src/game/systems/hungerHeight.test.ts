import { describe, expect, it } from 'vitest';
import { GameMode, MapId, Team, WeaponType } from '../../types';
import { createMockPlayer, createMockState } from '../../test/mocks';
import { getInitialPickups, getPlatforms } from '../data/level';
import { MatterPhysicsEngine } from '../physics/MatterEngine';
import { createHungerZone } from './hungerRound';
import { FIXED_STEP_MS } from './fixedStep';
import { updatePhysics } from './physics';
import { applyPlayerMovement, readControls } from './playerControl';

const arena = () => {
    const state = createMockState(GameMode.HUNGER_GAMES);
    state.currentMap = MapId.HUNGER;
    state.hungerZone = createHungerZone(Date.now());
    state.platforms = getPlatforms(state.mode, state.currentMap);
    state.pickups = getInitialPickups(state.mode, state.currentMap);
    const player = createMockPlayer('test', Team.NONE);
    state.players.push(player);
    const tick = (keys = {}) => updatePhysics(state, keys, { x: 0, y: 0 }, false, false, 1600, 900, () => player.pos, player.id);
    return { player, state, tick };
};

describe('Crown Dome altitude', () => {
    it.each([
        ['hg_rail_left', -600, WeaponType.RAILGUN],
        ['hg_rail_right', -650, WeaponType.RAILGUN],
        ['hg_plasma_high', -900, WeaponType.PLASMA_GUN],
    ] as const)('collects %s while standing on the upper ledge', (id, y, weapon) => {
        const { player, state, tick } = arena();
        const item = state.pickups.find(p => p.id === id);
        if (!item) throw new Error('Missing arena pickup ' + id);
        player.pos = { x: item.pos.x + 5, y };
        expect(state.platforms.some(p => p.y === y && p.x <= player.pos.x && player.pos.x <= p.x + p.w)).toBe(true);
        tick();
        expect(player.pos.y).toBe(y);
        expect(player.inventory.map(w => w.type)).toContain(weapon);
        expect(item.active).toBe(false);
    });

    it('keeps the shrinking zone authoritative above the old limit', () => {
        const { player, state, tick } = arena();
        player.pos = { x: 1050, y: -1080 };
        const zone = state.hungerZone;
        if (!zone) throw new Error('Missing arena zone');
        zone.y = -800;
        zone.lastShrink = Date.now() - 1000; // Past the 800 ms grace period.
        tick();
        expect(player.pos.y).toBeGreaterThanOrEqual(zone.y);
        expect(player.pos.y).toBeLessThan(-500);
    });

    it('uses the high fuel pickup to fly from below the old limit to the plasma gun', () => {
        const { player, state, tick } = arena();
        player.pos = { x: 675, y: -430 };
        const engine = new MatterPhysicsEngine();
        try {
            state.platforms.forEach(p => engine.addPlatform(p));
            engine.addPlayer(player);
            for (let i = 0; i < 180 && player.pos.y > -960; i++) {
                engine.step(FIXED_STEP_MS);
                engine.syncGameState(state);
                tick({ KeyW: true });
                engine.syncFromGameState(state);
            }
            expect(player.maxFuel).toBe(150);
            expect(player.pos.y).toBeLessThan(-900);
            expect(player.inventory.map(w => w.type)).toContain(WeaponType.PLASMA_GUN);
        } finally {
            engine.clear();
        }
    });

    it('stops ascent at the solid roof even without the safe zone', () => {
        const { player, state } = arena();
        state.hungerZone = undefined;
        const roof = state.platforms.find(p => p.y < -1000 && p.w > p.h);
        if (!roof) throw new Error('Missing arena roof');
        const edge = roof.y + roof.h + player.height;
        player.pos = { x: 950, y: edge + 30 };
        const engine = new MatterPhysicsEngine();
        try {
            engine.addPlatform(roof);
            engine.addPlayer(player);
            for (let i = 0; i < 60; i++) {
                applyPlayerMovement(state, player, readControls(player, { KeyW: true }));
                engine.syncFromGameState(state);
                engine.step(FIXED_STEP_MS);
                engine.syncGameState(state);
            }
            expect(Math.abs(player.pos.y - edge)).toBeLessThan(3);
        } finally {
            engine.clear();
        }
    });

    it('retains the original ceiling in all other modes', () => {
        for (const mode of Object.values(GameMode)) {
            if (mode === GameMode.HUNGER_GAMES) continue;
            const player = createMockPlayer('test', Team.NONE);
            player.pos.y = -620;
            applyPlayerMovement(createMockState(mode), player, readControls(player, { KeyW: true }));
            expect(player.pos.y).toBe(-500);
            expect(player.vel.y).toBeGreaterThanOrEqual(0);
        }
    });
});
