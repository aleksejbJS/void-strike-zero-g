// Hunger Games HUD state: survivors, winner reveal, countdowns, and the spectator bet.
// The session reports a frame (apply); new rounds reset the per-round state, credits carry over.

import { useEffect, useRef, useState } from 'react';
import type { GameState } from '../../types';
import type { HungerHudFrame } from '../../game/session/hungerHudFrame';

const BET_COST = 100;
const BET_PAYOUT = 200;

export function useHungerHud(gameState: { current: GameState }, active: boolean) {
    const credits = useRef(100);
    const [betTarget, setBetTarget] = useState<string | null>(null);
    const [winner, setWinner] = useState<string | null>(null);
    const [winnerId, setWinnerId] = useState<string | null>(null);
    const [alive, setAlive] = useState<{ id: string; name: string }[]>([]);
    const [localDead, setLocalDead] = useState(false);
    const [shrinkSec, setShrinkSec] = useState<number | null>(null);
    const [ended, setEnded] = useState(false);
    const [restartSec, setRestartSec] = useState<number | null>(null);
    const [timeLeftSec, setTimeLeftSec] = useState<number | null>(null);
    const [timeUp, setTimeUp] = useState(false);
    const [fightInSec, setFightInSec] = useState<number | null>(null);
    // Frame-loop values live in refs: the session's callbacks never see fresh React state
    const winnerShown = useRef(false);
    const aliveKey = useRef('');

    /** Clears the per-round UI (a new round offline or from the room). Credits carry over. */
    const reset = () => {
        setBetTarget(null);
        setWinner(null);
        setWinnerId(null);
        setShrinkSec(null);
        setEnded(false);
        setRestartSec(null);
        setTimeUp(false);
        winnerShown.current = false;
        gameState.current.betSpectateId = null;
    };

    const apply = (frame: HungerHudFrame) => {
        const key = frame.alive.map(p => p.id).join('|');
        if (key !== aliveKey.current) {
            aliveKey.current = key;
            setAlive(frame.alive);
        }
        if (frame.roundOver && !winnerShown.current) {
            winnerShown.current = true;
            setWinner(frame.winnerName);
            setWinnerId(frame.winnerId);
            setTimeUp(frame.timeUp);
            setEnded(true);
        } else if (!frame.roundOver && winnerShown.current) {
            reset(); // the room started a new round
        }
        setRestartSec(frame.restartSec);
        setTimeLeftSec(frame.timeLeftSec);
        setFightInSec(frame.fightInSec);
        setLocalDead(frame.localDead);
        setShrinkSec(frame.shrinkSec);
    };

    const placeBet = (id: string) => {
        if (betTarget || credits.current < BET_COST) return;
        credits.current -= BET_COST;
        setBetTarget(id);
        // When spectating, follow the bet target
        const state = gameState.current;
        const pick = state.players.find(p => p.id === id);
        if (pick) {
            state.camera.x = pick.pos.x;
            state.camera.y = pick.pos.y;
        }
        state.betSpectateId = id;
    };

    useEffect(() => {
        if (active && winnerId && betTarget && winnerId === betTarget) credits.current += BET_PAYOUT;
    }, [winnerId, betTarget, active]);

    const props = {
        credits: credits.current,
        betTarget: alive.find(p => p.id === betTarget)?.name ?? betTarget,
        winner, ended, timeUp, timeLeftSec,
        shrinkSec, restartSec, fightInSec, winnerId, localDead, alive,
        onBet: placeBet,
    };
    return { props, apply, reset, clearWinnerId: () => setWinnerId(null) };
}
