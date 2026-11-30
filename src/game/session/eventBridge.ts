// Routes simulation events (offline from the local sim, online from the room) to the player:
// kill feed, sounds, flag banners, and cosmetic effects with screen shake.

import type { GameState, KillMessage } from '../../types';
import { gameEvents } from '../systems/events';
import { playSound } from '../systems/audio';
import { playCoverSoundEvent } from '../systems/coverAudio';
import { playFlameSoundEvent } from '../systems/flameAudio';
import { applyEffectEvent } from '../systems/effects';
import { addShake, explosionShake } from '../render/screenShake';
import { nextId } from '../utils/id';
import type { FlagBannerEvent } from '../../components/hud/flagBannerText';

export interface EventBridgeDeps {
    state(): GameState;
    localId(): string;
    muted(): boolean;
    /** Screen shake intensity, decayed by the renderer. */
    shake: { current: number };
    onKill(entry: KillMessage): void;
    onFlag(banner: FlagBannerEvent): void;
}

/** Subscribes to the game event bus; returns the unsubscribe. */
export const connectGameEvents = (deps: EventBridgeDeps): (() => void) => gameEvents.on(event => {
    if (event.type === 'KILL') {
        deps.onKill({
            id: nextId('kf_'), // two kills can land in the same millisecond
            killer: event.killer,
            killerColor: event.killerColor,
            weapon: event.weapon,
            victim: event.victim,
            victimColor: event.victimColor,
            time: Date.now(),
        });
    } else if (event.type === 'SOUND') {
        if (event.sound === 'cover') playCoverSoundEvent(event.subtype, deps.muted());
        else if (event.sound === 'flame') playFlameSoundEvent(event.subtype, deps.muted());
        else playSound(event.sound as Parameters<typeof playSound>[0], event.subtype as Parameters<typeof playSound>[1], deps.muted());
    } else if (event.type === 'FLAG') {
        deps.onFlag({ id: nextId('fb_'), kind: event.kind, action: event.action, team: event.team });
    } else {
        // Blood, explosions, damage numbers…
        const state = deps.state();
        applyEffectEvent(state, event);
        if (event.type === 'EFFECT' && event.effect === 'explosion') {
            const me = state.players.find(p => p.id === deps.localId() && !p.dead);
            deps.shake.current = addShake(deps.shake.current, explosionShake(event, me?.pos, event.size));
        }
    }
});
