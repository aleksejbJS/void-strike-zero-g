// How a range dummy moves (M): standing on its own spot, running or jumping along the floor by the right wall, or
// flying to and fro above the wide ledge. A killed dummy then shows how a body falls out of that movement.

import type { Entity, Vector2 } from '../../types';
import { DUMMY_SPOTS } from './rangeMap';
import type { DummyMotion } from './rangeState';

/** What a dummy presses in one tick. */
export interface DummyControls {
    inputX: -1 | 0 | 1;
    wantsJump: boolean;
    jumpKey: boolean;
    wantsDown: boolean;
    wantsProne: boolean;
    isFlying: boolean;
}

interface Lane { left: number; right: number; y: number }

const FLOOR_LANE: Lane = { left: 1060, right: 1470, y: 800 };
/** Above the wide ledge; `y` is the height a flying dummy keeps. */
const AIR_LANE: Lane = { left: 260, right: 900, y: 330 };
/** Distance between two dummies when a lane starts. */
const SPACING = 80;
/** A dummy turns this far before the end of its lane: it needs room to brake. */
const BRAKING = 40;

const laneOf = (motion: DummyMotion): Lane => (motion === 'jet' ? AIR_LANE : FLOOR_LANE);

/** Where the dummy of this base stands (or starts to fly) in `motion`: a fresh copy, feet position. */
export const motionSpot = (skinId: string, motion: DummyMotion): Vector2 => {
    const index = DUMMY_SPOTS.findIndex(s => s.skinId === skinId);
    if (index < 0) throw new Error(`Range dummy has no spot: ${skinId}`);
    if (motion === 'still') return { ...DUMMY_SPOTS[index].pos };
    const lane = laneOf(motion);
    return { x: lane.left + BRAKING + index * SPACING, y: lane.y };
};

/** Turns the dummy round: it aims straight ahead, the way it moves. */
export const faceDummy = (p: Entity, right: boolean): void => {
    p.facingRight = right;
    p.aim = right ? 0 : Math.PI;
};

/** The controls of a dummy in `motion`; it turns round at the ends of its lane. */
export const motionControls = (p: Entity, motion: DummyMotion): DummyControls => {
    const still = { inputX: 0, wantsJump: false, jumpKey: false, wantsDown: false, wantsProne: false, isFlying: false } as const;
    if (motion === 'still') return still;
    const lane = laneOf(motion);
    if (p.pos.x < lane.left + BRAKING) faceDummy(p, true);
    if (p.pos.x > lane.right - BRAKING) faceDummy(p, false);
    const inputX = p.facingRight ? 1 : -1;
    if (motion === 'jet') return { ...still, inputX, isFlying: p.pos.y > lane.y };
    if (motion === 'run') return { ...still, inputX };
    // Jump off the ground, then the double jump on the way down
    return { ...still, inputX, jumpKey: p.isGrounded || (p.vel.y > 0 && !p.airJump) };
};
