// The last pose each fighter was shown in, so its corpse can start from exactly there. Written by the
// drawing code, read when a DEATH event builds a corpse. Pure data: the server loads this file too.

import type { GameState, Vector2 } from '../../../types';
import type { CorpsePointId } from './corpseBody';

/** Every corpse point relative to the feet, in world units, as shown (mirror and flip included). */
export type Joints = Record<CorpsePointId, Vector2>;

export interface LastPose {
    joints: Joints;
    /** Where the feet were drawn. Online that trails the simulated position. */
    feet: Vector2;
    facing: 1 | -1;
    at: number;       // Date.now() when it was drawn
    shown?: unknown;  // what the drawing code needs to draw the body on; only passed along here
}

/** An older pose is no longer what the player sees: the fighter was off screen or not drawn in 3D. */
export const POSE_FRESH_MS = 150;

// By game, so menu previews, tournament tiles and matches never mix their fighters
const games = new WeakMap<GameState, Map<string, LastPose>>();

const isFinitePose = (pose: LastPose) =>
    [pose.feet, ...Object.values(pose.joints)].every(p => Number.isFinite(p.x) && Number.isFinite(p.y));

export const forgetPose = (game: GameState, id: string): void => {
    games.get(game)?.delete(id);
};

/** Keeps `pose` as the last one of fighter `id`; one with a broken number is dropped with the older one. */
export const rememberPose = (game: GameState, id: string, pose: LastPose): void => {
    if (!isFinitePose(pose)) { forgetPose(game, id); return; }
    let poses = games.get(game);
    if (!poses) games.set(game, poses = new Map());
    poses.set(id, pose);
};

export const freshPose = (game: GameState, id: string, now: number): LastPose | undefined => {
    const pose = games.get(game)?.get(id);
    return pose && now - pose.at <= POSE_FRESH_MS ? pose : undefined;
};
