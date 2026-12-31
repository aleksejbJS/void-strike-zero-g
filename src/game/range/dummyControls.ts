// What a range dummy "presses" each tick. It replaces the bot brain, so a dummy never grapples or shoots:
// M on the keyboard decides how it moves, and C how it stands while it does not move.

import type { Entity } from '../../types';
import { motionControls } from './rangeMotion';
import type { DummyControls } from './rangeMotion';
import type { RangeState } from './rangeState';

/** Controls for `p` in the motion and stance set on the range (standing still when there is no range state). */
export const dummyControls = (p: Entity, range: RangeState | undefined): DummyControls => {
    const motion = range?.motion ?? 'still';
    const controls = motionControls(p, motion);
    if (motion !== 'still') return controls;
    return { ...controls, wantsDown: range?.stance === 'crouch', wantsProne: range?.stance === 'prone' };
};
