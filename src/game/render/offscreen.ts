import type { Vector2 } from '../../types';

/** Is a fighter or a body at `pos` fully outside the view (camera at its middle, world units)? */
export const isOffscreen = (pos: Vector2, camera: Vector2, screenW: number, screenH: number): boolean =>
    Math.abs(pos.x - camera.x) > screenW / 2 + 110 || Math.abs(pos.y - camera.y) > screenH / 2 + 120;
