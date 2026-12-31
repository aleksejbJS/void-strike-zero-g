// From the approved mockup scenes to the game: lengths and velocities.

import { CORPSE_GRAVITY } from './corpseStep';

/** Mockup lengths (136 px fighter) → game units (72-unit fighter). */
export const MOCKUP_SCALE = 0.53;
/** The mockup's gravity, px per 60 Hz frame². */
const MOCKUP_GRAVITY = 0.42;
/**
 * Mockup velocities (px per 60 Hz frame) → units per tick, keeping every throw's arc and spin in fighter
 * heights: corpse gravity is ~3.2× the mockup's in game units, so velocities scale by √3.2 more than
 * MOCKUP_SCALE / 2 and the throws play out ~1.8× faster than in the mockup.
 */
export const MOCKUP_VELOCITY = MOCKUP_SCALE / 2 * Math.sqrt(CORPSE_GRAVITY / (MOCKUP_GRAVITY * MOCKUP_SCALE / 4));
