// The empty game state a match starts from (and returns to when the canvas unmounts).

import { GameMode, GameState, MapId, Team } from '../../types';
import { newStatsSession } from '../stats/playerStats';

export const makeInitialState = (mode: GameMode, map: MapId): GameState => ({
    mode,
    scores: { [Team.BLUE]: 0, [Team.RED]: 0, [Team.NONE]: 0 },
    players: [],
    projectiles: [],
    particles: [],
    decals: [],
    floatingTexts: [],
    platforms: [],
    pickups: [],
    camera: { x: 0, y: 0, zoom: 1 },
    corpses: [],
    lastHTFScore: 0,
    infiltrationEndTime: undefined,
    currentMap: map,
    hungerZone: undefined,
    hungerWinnerId: null,
    gunGameWinnerId: null,
    beams: [],
    smokes: [],
    playerStats: {},
    statsSession: newStatsSession(),
});
