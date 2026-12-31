import type { Vector2 } from '../../../types';
import { TILE } from './tile';

/**
 * Top-left corner (rig units) of a corpse's picture: as big as a living fighter's, but centred on the middle of
 * the torso, so the body fits however it is turned. `hip`: where the skeleton's hip is; `neck`: from the hip.
 */
export const corpseTile = (hip: Vector2, neck: Vector2): Vector2 =>
    ({ x: hip.x + neck.x / 2 - TILE.width / 2, y: hip.y + neck.y / 2 - TILE.height / 2 });
