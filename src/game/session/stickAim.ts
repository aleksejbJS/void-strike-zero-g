// Touch play: aim from the fighter along the aim stick (gliding after the thumb), point the virtual
// mouse there, and draw the aim line while the stick is held.

import type { Graphics } from 'pixi.js';
import type { GameState, Vector2 } from '../../types';
import { aimPoint, smoothAim } from '../input/sticks';
import { drawAimLine } from '../render/aimLine';
import { worldToScreen, Viewport } from '../render/viewport';
import { clampProneAim } from '../systems/stance';
import type { TouchAim } from './inputController';

export type StickAim = (state: GameState, localId: string, view: Viewport, dtMs: number) => void;

export const createStickAim = (aimLine: Graphics, touchAim: TouchAim, mouse: { current: Vector2 }): StickAim => {
    let shownAim: Vector2 | null = null;
    return (state, localId, view, dtMs) => {
        const local = state.players.find(p => p.id === localId);
        const wanted = touchAim.direction.current;
        if (!local || local.dead || !wanted) { drawAimLine(aimLine, null, null); return; }
        shownAim = smoothAim(shownAim, wanted, dtMs);
        const camera = state.camera;
        const center = { x: local.pos.x, y: local.pos.y - local.height / 2 };
        const target = worldToScreen(clampProneAim(local, aimPoint(center, shownAim)), camera, view);
        mouse.current.x = target.x;
        mouse.current.y = target.y;
        const aiming = touchAim.aiming.current;
        drawAimLine(aimLine, aiming ? worldToScreen(center, camera, view) : null, aiming ? target : null);
    };
};
