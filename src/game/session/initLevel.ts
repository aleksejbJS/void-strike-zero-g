// Builds an offline match: map, cover, physics bodies, the local fighter, bots and pickups.
// Online the room (server or browser host) builds the world instead (ClientSession.setupWorld).

import { GameMode, GameState, MapId, Team, Vector2, WeaponType } from '../../types';
import { GUN_GAME_LADDER, INFILTRATION_TIMER, WEAPONS_DATA } from '../../constants';
import type { MatterPhysicsEngine } from '../physics/MatterEngine';
import { getInitialPickups, getPlatforms } from '../data/level';
import { getCoverLayout } from '../cover/coverLayout';
import { liftOutOfCover } from '../cover/coverSpawn';
import { createHungerZone } from '../systems/hungerRound';
import { isLastStop } from '../data/lastStop/layout';
import { lastStopSpawn } from '../data/lastStop/spawns';
import { spawnPointFor } from '../net/roomSetup';
import { offlineBotCount } from '../data/offlineBots';
import { ffaBotLooks, withBotTeamColor } from '../build/botLooks';
import { currentBuild } from '../build/currentBuild';

/** Deathmatch-style modes use the chosen map; objective modes are built for the default map. */
export const effectiveMapFor = (mode: GameMode, selected: MapId): MapId =>
    mode === GameMode.DEATHMATCH || mode === GameMode.HUNGER_GAMES || mode === GameMode.GUN_GAME ? selected : MapId.DEFAULT;

/** Same spawn rules as the server room. */
export const spawnPointIn = (state: GameState, mode: GameMode) => (team: Team): Vector2 =>
    isLastStop(mode, state.currentMap) ? lastStopSpawn(state) : spawnPointFor(mode)(team);

/** How the local fighter looks, from the player's setup. */
export interface LocalLook {
    name: string;
    color: string;
    headColor: string;
    torsoColor: string;
    armColor: string;
    legColor: string;
    jetpackColor: string;
    skinId: string;
}

export interface LevelSetup {
    mode: GameMode;
    selectedMap: MapId;
    local: LocalLook;
    /** Runs after the local fighter is added and before bodies are created (the test range adds its dummies here). */
    afterLocalPlayer?: (state: GameState) => void;
}

const isTeamMode = (mode: GameMode) => mode === GameMode.CTF || mode === GameMode.HOLD_THE_FLAG || mode === GameMode.INFILTRATION;

const botTeam = (mode: GameMode, index: number): Team => {
    if (!isTeamMode(mode)) return Team.NONE;
    if (mode === GameMode.INFILTRATION) return index < 2 ? Team.BLUE : Team.RED;
    return index % 2 === 0 ? Team.RED : Team.BLUE;
};

const startWeapon = (mode: GameMode) => ({ ...WEAPONS_DATA[mode === GameMode.GUN_GAME ? GUN_GAME_LADDER[0] : WeaponType.MACHINE_GUN] });

/** Fills `state` with a fresh offline level and registers its platforms and fighters with `physics`. */
export const initLevel = (state: GameState, physics: MatterPhysicsEngine, setup: LevelSetup): void => {
    const { mode, local } = setup;
    const map = effectiveMapFor(mode, setup.selectedMap);
    state.currentMap = map;
    state.platforms = getPlatforms(mode, map);
    state.cover = getCoverLayout(mode, map);

    physics.clear();
    state.platforms.forEach(p => physics.addPlatform(p));

    state.gunGameWinnerId = null;
    state.hungerWinnerId = null;
    if (mode === GameMode.HUNGER_GAMES) {
        state.hungerZone = createHungerZone(Date.now());
        state.hungerRoundEndsAt = undefined;
        state.hungerRoundStartedAt = Date.now();
        state.hungerEndReason = undefined;
    } else {
        state.hungerZone = undefined;
    }

    const spawn = spawnPointIn(state, mode);
    const gunGame = mode === GameMode.GUN_GAME;
    const playerTeam = isTeamMode(mode) ? Team.BLUE : Team.NONE;
    const weapon = startWeapon(mode);
    state.players.push({
        id: 'player', type: 'player', pos: spawn(playerTeam), vel: { x: 0, y: 0 }, width: 30, height: 72, color: local.color,
        headColor: local.headColor, torsoColor: local.torsoColor, armColor: local.armColor, legColor: local.legColor,
        isGrounded: false, isCrouching: false, health: 100, maxHealth: 100, armor: 0, maxArmor: 100,
        jetpackFuel: 100, maxFuel: 100, jetpackColor: local.jetpackColor,
        dead: false, respawnTimer: 0, team: playerTeam,
        facingRight: true, weapon, inventory: [weapon], lastFired: 0, skinId: local.skinId,
        name: local.name, score: 0, build: currentBuild(),
        gunLevel: gunGame ? 0 : undefined,
        gunProgress: gunGame ? 0 : undefined,
        grapple: { active: false, pos: { x: 0, y: 0 }, length: 0 }, lastDash: 0, hasFlag: Team.NONE, lastProcessedInput: 0,
    });
    setup.afterLocalPlayer?.(state);

    // All bots use illustrated bases; team equipment carries the team's colour.
    const botCount = offlineBotCount(mode, map);
    const botLooks = ffaBotLooks(botCount);
    for (let i = 0; i < botCount; i++) {
        const team = botTeam(mode, i);
        const pos = spawn(team);
        const botWeapon = startWeapon(mode);
        state.players.push({
            id: `bot_${i} `, type: 'bot', pos, vel: { x: 0, y: 0 }, width: 30, height: 72,
            isGrounded: false, isCrouching: false, health: 100, maxHealth: 100, armor: 0, maxArmor: 100,
            jetpackFuel: 100, maxFuel: 100, dead: false, respawnTimer: 0, team,
            facingRight: true, weapon: botWeapon, inventory: [botWeapon], lastFired: 0,
            name: `Bot ${i + 1} `, score: 0,
            ...withBotTeamColor(botLooks[i], team),
            gunLevel: gunGame ? 0 : undefined,
            gunProgress: gunGame ? 0 : undefined,
            grapple: { active: false, pos: { x: 0, y: 0 }, length: 0 }, lastDash: 0, hasFlag: Team.NONE, lastProcessedInput: 0,
        });
    }

    state.players.forEach(p => {
        liftOutOfCover(state, p); // a random spawn can land inside a crate
        physics.addPlayer(p);
    });

    state.pickups = getInitialPickups(mode, map);
    if (mode === GameMode.INFILTRATION) state.infiltrationEndTime = Date.now() + INFILTRATION_TIMER;
};
