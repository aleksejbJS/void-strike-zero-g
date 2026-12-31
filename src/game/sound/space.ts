import { MapId, type GameState } from '../../types';
import { pickCameraTarget } from '../systems/camera';
import type { GameEvent } from '../systems/events';
import { muzzleHeight } from '../systems/stance';
import { segmentRectEntry } from '../utils/math';

type SoundEvent = Extract<GameEvent, { type: 'SOUND' }>;
export interface Mix {
    pan: number;
    gain: number;
    cutoff: number;
    delay: number;
    tunnel: boolean;
    emitter?: string;
}

export const centre: Mix = { pan: 0, gain: 1, cutoff: 16000, delay: 0, tunnel: false };

/** Stereo follows the screen, even if the fighter turns around. Missing positions are legacy events. */
export const spatialMix = (event: SoundEvent, state: GameState, localId?: string): Mix => {
    const { x, y, emitter } = event;
    const tunnel = state.currentMap === MapId.TUNNELS;
    const listener = localId ? pickCameraTarget(state, localId) : undefined;
    if (x == null || y == null || !Number.isFinite(x) || !Number.isFinite(y) || (emitter && emitter === listener?.id)) {
        return { ...centre, emitter, tunnel };
    }
    const ear = listener ? { x: listener.pos.x, y: listener.pos.y - muzzleHeight(listener) } : state.camera;
    const dx = x - ear.x;
    const d = Math.hypot(dx, y - ear.y);
    const reach = event.sound === 'explosion' ? 710 : event.sound === 'shoot' ? 475 : 315;
    const distance = Math.max(0, d - 55) / reach;
    const blocked = d > 85 && state.platforms.some(rect => {
        const t = segmentRectEntry(ear, { x, y }, rect);
        return t !== null && t > .01 && t < .985;
    });
    return {
        pan: .91 * dx / Math.hypot(185, d),
        gain: (blocked ? .63 : 1) / (1 + distance ** 1.68),
        cutoff: Math.min(blocked ? 1950 : 16000, 850 + 15500 / (1 + .68 * distance ** 2)),
        delay: Math.min(.105, Math.max(0, d - 60) / 11800),
        tunnel, emitter,
    };
};
