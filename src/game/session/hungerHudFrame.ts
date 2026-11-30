// What the Hunger Games HUD shows this frame, read from the shared round state
// (the same for offline and online rounds).

import type { GameState } from '../../types';
import { hungerShieldLeft, hungerTimeLeft } from '../systems/hungerRound';

export interface HungerHudFrame {
    alive: { id: string; name: string }[];
    /** The round has ended and the next one is counting down. */
    roundOver: boolean;
    winnerName: string;
    winnerId: string | null;
    timeUp: boolean;
    restartSec: number | null;
    timeLeftSec: number | null;
    fightInSec: number | null;
    localDead: boolean;
    shrinkSec: number | null;
}

const secondsUntil = (at: number, now: number) => Math.max(0, Math.ceil((at - now) / 1000));

export const hungerHudFrame = (state: GameState, localId: string, now: number): HungerHudFrame => {
    const roundOver = !!state.hungerRoundEndsAt;
    const winner = state.players.find(p => p.id === state.hungerWinnerId);
    const timeLeft = hungerTimeLeft(state, now);
    const shield = hungerShieldLeft(state, now);
    const zone = state.hungerZone;
    return {
        alive: state.players.filter(p => !p.dead).map(p => ({ id: p.id, name: p.name })),
        roundOver,
        winnerName: winner ? winner.name : 'No survivors',
        winnerId: state.hungerWinnerId ?? null,
        timeUp: state.hungerEndReason === 'time',
        restartSec: roundOver ? secondsUntil(state.hungerRoundEndsAt!, now) : null,
        timeLeftSec: timeLeft === null ? null : Math.ceil(timeLeft / 1000),
        fightInSec: shield > 0 ? Math.ceil(shield / 1000) : null,
        localDead: !!state.players.find(p => p.id === localId)?.dead,
        shrinkSec: zone?.pendingShrink && zone.nextShrinkAt ? secondsUntil(zone.nextShrinkAt, now) : null,
    };
};
