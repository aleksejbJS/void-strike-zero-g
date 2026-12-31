import { GameState, WeaponType, ItemType, GameMode, Team } from '../../types';
import { isLastStop } from '../data/lastStop/layout';
import { lastStopSpawn } from '../data/lastStop/spawns';
import { WEAPONS_DATA, HTF_SCORE_INTERVAL, INFILTRATION_TIMER, DEFAULT_MAX_FUEL } from '../../constants';
import { gameEvents } from './events';
import { nextId } from '../utils/id';
import { checkRectOverlap } from '../utils/math';
import { baseFlagPos, HTF_FLAG_POS, EXTRACTION_ZONE, INTEL_POS } from '../data/level';
import { tickFlagHold } from '../stats/flagHold';
import { applyGunGameLoadout, tickHungerZoneShrink } from './gamemodes';
import { applyDamage } from './combat';
import { grantSpawnShield } from './spawnShield';
import { liftOutOfCover } from '../cover/coverSpawn';
import { emitEffect, emitText } from './effects';
import { emitFlag } from './flagEvents';
import { duelLoadout, duelSpawnPoint } from './duelRules';

export const tickRespawns = (state: GameState, now: number, getSpawnPoint: (team: Team) => { x: number; y: number }): void => {
    // Respawn
    state.players.forEach(p => {
        if (p.dead) {
            if (state.mode === GameMode.HUNGER_GAMES) return;
            if (now > p.respawnTimer) {
                p.dead = false; p.health = 100; p.armor = 0;
                p.maxFuel = DEFAULT_MAX_FUEL; p.jetpackFuel = DEFAULT_MAX_FUEL;
                p.pos = state.mode === GameMode.DUEL ? duelSpawnPoint(state, p.id)
                    : isLastStop(state.mode, state.currentMap) ? lastStopSpawn(state, state.players.filter(other => other !== p)) : getSpawnPoint(p.team);
                p.vel = { x: 0, y: 0 };
                liftOutOfCover(state, p);
                if (state.mode === GameMode.GUN_GAME) {
                    applyGunGameLoadout(p, p.gunLevel || 0);
                } else if (state.mode === GameMode.DUEL) {
                    p.inventory = duelLoadout();
                    p.weapon = p.inventory[0];
                } else {
                    p.inventory = [{ ...WEAPONS_DATA[WeaponType.MACHINE_GUN] }];
                    p.weapon = p.inventory[0];
                }
                p.hasFlag = Team.NONE;
                grantSpawnShield(p, now);
                emitEffect('respawn', p.pos.x, p.pos.y);
            }
        }
    });

    // Hunger Games shrinking zone damage (frozen once the round is decided)
    if (state.mode === GameMode.HUNGER_GAMES && state.hungerZone && !state.hungerRoundEndsAt) {
        tickHungerZoneShrink(state, now);
        const hz = state.hungerZone;
        const graceShrink = hz.lastShrink ? now - hz.lastShrink < 800 : false;
        const outsideGraceMs = 500;
        const pad = 5;
        state.players.forEach(p => {
            if (p.dead) return;
            const inside = p.pos.x > hz.x && p.pos.x < hz.x + hz.w && p.pos.y > hz.y && p.pos.y < hz.y + hz.h;
            if (!inside && !graceShrink) {
                if (!p.hungerOutTimer) p.hungerOutTimer = now;
                const over = now - (p.hungerOutTimer || now);
                // Clamp back into zone to prevent walking outside
                if (p.pos.x < hz.x + pad) { p.pos.x = hz.x + pad; p.vel.x = Math.min(p.vel.x, 0); }
                if (p.pos.x > hz.x + hz.w - pad) { p.pos.x = hz.x + hz.w - pad; p.vel.x = Math.max(p.vel.x, 0); }
                if (p.pos.y < hz.y + pad) { p.pos.y = hz.y + pad; p.vel.y = Math.max(p.vel.y, 0); }
                if (p.pos.y > hz.y + hz.h - pad) { p.pos.y = hz.y + hz.h - pad; p.vel.y = Math.min(p.vel.y, 0); }
                if (over > outsideGraceMs) {
                    applyDamage(state, p, '', 6, { x: 0, y: 0 });
                }
            } else {
                p.hungerOutTimer = undefined;
            }
        });
    }

    // Recreate missing flags for CTF.
    if (state.mode === GameMode.CTF && !state.pickups.some(p => p.type === ItemType.FLAG)) {
        state.pickups.push(
            { id: 'flag_blue', type: ItemType.FLAG, team: Team.BLUE, pos: baseFlagPos(Team.BLUE), active: true, respawnTime: 0, value: 0 },
            { id: 'flag_red', type: ItemType.FLAG, team: Team.RED, pos: baseFlagPos(Team.RED), active: true, respawnTime: 0, value: 0 }
        );
    }
    if (state.mode === GameMode.HOLD_THE_FLAG && !state.pickups.some(p => p.type === ItemType.FLAG)) {
        state.pickups.push({
            id: nextId('htf_flag_'),
            type: ItemType.FLAG,
            team: Team.NONE,
            pos: { ...HTF_FLAG_POS },
            active: true,
            respawnTime: 0,
            value: 0
        });
    }
    if (state.mode === GameMode.INFILTRATION && !state.pickups.some(p => p.type === ItemType.INTEL)) {
        state.pickups.push({
            id: `intel_${Date.now()}`,
            type: ItemType.INTEL,
            team: Team.RED,
            pos: { ...INTEL_POS },
            active: true,
            respawnTime: -1,
            value: 1000
        });
    }

    // Pickups Respawn
    state.pickups.forEach(item => {
        if (!item.active && item.type !== ItemType.FLAG && item.type !== ItemType.INTEL && now > item.respawnTime) item.active = true;
        else if (!item.active && item.type === ItemType.FLAG && now > item.respawnTime && item.respawnTime > 0) {
            item.active = true;
            item.pos = baseFlagPos(item.team || Team.BLUE);
        }
    });
};

export const tickObjectives = (state: GameState, now: number): void => {
    tickFlagHold(state); // flag time for the stats, once per tick

    // Hold The Flag scoring tick
    if (state.mode === GameMode.HOLD_THE_FLAG) {
        const holder = state.players.find(p => !p.dead && p.hasFlag === p.team && p.team !== Team.NONE);
        if (holder && now - (state.lastHTFScore || 0) >= HTF_SCORE_INTERVAL) {
            state.scores[holder.team] += 1;
            state.lastHTFScore = now;
            emitText(holder.pos.x, holder.pos.y - 20, '+1', '#22c55e');
            gameEvents.emit({ type: 'SOUND', sound: 'score' });
        }
    }

    if (state.mode === GameMode.INFILTRATION) {
        if (!state.infiltrationEndTime) state.infiltrationEndTime = now + INFILTRATION_TIMER;
        const intel = state.pickups.find(p => p.type === ItemType.INTEL);
        const carrier = state.players.find(p => !p.dead && p.hasFlag === Team.RED);
        const extractionRect = { x: EXTRACTION_ZONE.x, y: EXTRACTION_ZONE.y, w: EXTRACTION_ZONE.w, h: EXTRACTION_ZONE.h };

        if (carrier) {
            const playerRect = { x: carrier.pos.x - 15, y: carrier.pos.y - carrier.height, w: 30, h: carrier.height };
            if (checkRectOverlap(playerRect, extractionRect)) {
                state.scores[Team.BLUE] += 1;
                carrier.hasFlag = Team.NONE;
                if (intel) {
                    intel.active = false;
                }
                emitText(carrier.pos.x, carrier.pos.y - 40, 'EXTRACTED', '#facc15');
                emitFlag('intel', 'captured');
                state.infiltrationEndTime = now + INFILTRATION_TIMER;
                state.pickups = state.pickups.filter(p => p.type !== ItemType.INTEL);
                state.pickups.push({
                    id: nextId('intel_'),
                    type: ItemType.INTEL,
                    team: Team.RED,
                    pos: { ...INTEL_POS },
                    active: true,
                    respawnTime: -1,
                    value: 1000
                });
            }
        }

        if (state.infiltrationEndTime && now > state.infiltrationEndTime) {
            state.scores[Team.RED] += 1;
            state.infiltrationEndTime = now + INFILTRATION_TIMER;
            state.players.forEach(p => { if (p.hasFlag === Team.RED) p.hasFlag = Team.NONE; });
            state.pickups = state.pickups.filter(p => p.type !== ItemType.INTEL);
            state.pickups.push({
                id: nextId('intel_'),
                type: ItemType.INTEL,
                team: Team.RED,
                pos: { ...INTEL_POS },
                active: true,
                respawnTime: -1,
                value: 1000
            });
        }
    }
};
