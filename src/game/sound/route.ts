import type { GameState } from '../../types';
import type { GameEvent } from '../systems/events';
import { playSound } from '../systems/audio';
import { playCoverSoundEvent } from '../systems/coverAudio';
import { playFlameSoundEvent } from '../systems/flameAudio';
import { spatialMix } from './space';

export const playWorldSound = (e: Extract<GameEvent, { type: 'SOUND' }>, state: GameState, localId?: string) => {
    const mix = spatialMix(e, state, localId);
    if (e.sound === 'cover') playCoverSoundEvent(e.subtype, false, mix);
    else if (e.sound === 'flame') playFlameSoundEvent(e.subtype, false, mix);
    else {
        const name = e.sound as Parameters<typeof playSound>[0];
        if (e.x === undefined || e.y === undefined) playSound(name, e.subtype);
        else playSound(name, e.subtype, false, mix);
    }
};
