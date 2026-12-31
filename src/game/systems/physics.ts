import { GameState, GameMode, PlayerInput } from '../../types';
import { tickBleeding } from './bleeding';
import { tickBurning } from './burning';
import { tickCover } from '../cover/coverTick';
import { tickFuelTanks } from './fuelTankBlast';
import { updateParticles, updateFloatingTexts, updateDecals } from './particles';
import { updateCorpses } from './ragdoll/corpses';
import { followCamera, pickCameraTarget } from './camera';
import { updateHungerRound } from './hungerRound';
import { updateMatch } from './matchRound';
import { updateSmokes } from './smoke';
import { tickRespawns, tickObjectives } from './roundTick';
import { tickPlayers } from './playerTick';
import { tickProjectiles } from './projectileTick';
export { moveProjectile } from './projectileTick';

// --- MAIN PHYSICS UPDATE LOOP ---
export const updatePhysics = (state: GameState, keys: PlayerInput['keys'], mouse: PlayerInput['mouse'], hookPressed: boolean, mousePressed: boolean, screenW: number, screenH: number, getSpawnPoint: Parameters<typeof tickRespawns>[2], localPlayerId: string, remoteInputs?: Record<string, PlayerInput>) => {
    const now = Date.now();

    // Match over and the results screen is up: freeze everyone, keep only visuals moving
    if (state.matchEndsAt) {
        state.players.forEach(p => { p.vel = { x: 0, y: 0 }; });
        updateParticles(state);
        updateFloatingTexts(state);
        updateDecals(state, now);
        updateCorpses(state);
        followCamera(state, pickCameraTarget(state, localPlayerId));
        return;
    }
    tickRespawns(state, now, getSpawnPoint);
    tickPlayers(state, now, keys, mouse, hookPressed, mousePressed, screenW, screenH, localPlayerId, remoteInputs);
    // Bleeding: wounded fighters lose health until a medkit (after pickups, so a medkit stops it this tick)
    tickBleeding(state);
    tickBurning(state, now);
    tickProjectiles(state, now);
    // Cover: lit barrels go off, broken pieces come back (after the shots, so a barrel hit this tick is lit already)
    tickCover(state, now);
    tickFuelTanks(state, now); // lit fuel tanks whose fuse ran out blow up

    // Beams Update
    if (!state.beams) state.beams = [];
    state.beams.forEach(beam => {
        beam.life -= 0.05; // Fade out speed
    });
    state.beams = state.beams.filter(b => b.life > 0);
    updateSmokes(state, now);

    tickObjectives(state, now);
    // Visual and non-gameplay physics updates
    updateParticles(state);
    updateFloatingTexts(state);
    updateDecals(state, now);
    updateCorpses(state);

    if (state.mode === GameMode.HUNGER_GAMES) updateHungerRound(state, now);
    updateMatch(state, now);

    followCamera(state, pickCameraTarget(state, localPlayerId));
};
