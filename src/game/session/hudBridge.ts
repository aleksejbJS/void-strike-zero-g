// Pushes match state to the React HUD without flooding it: values are sent only when they change,
// and the heavier HUD (objective, match clock, store stats) at most every 150 ms.

import { GameMode, GameState } from '../../types';
import { GUN_GAME_LADDER } from '../../constants';
import { objectiveFor, Objective } from '../../components/hud/objective';
import { buildMatchHud, MatchHud } from '../../components/hud/matchHud';
import { hungerHudFrame, HungerHudFrame } from './hungerHudFrame';

const UI_INTERVAL_MS = 150;
const DEBUG_INTERVAL_MS = 500;

export interface GunGameStatus { weapon: string; level: number; progress: number; total: number }
export interface DebugStats { fps: number; tps: number }

/** The React side of the HUD (setters; React skips renders for unchanged primitives). */
export interface HudSink {
    objective(objective: Objective | null): void;
    matchHud(hud: MatchHud | null): void;
    gunGameStatus(status: GunGameStatus | null): void;
    gunGameWinner(name: string | null): void;
    debugStats(stats: DebugStats | null): void;
    hunger(frame: HungerHudFrame): void;
}

type Translate = Parameters<typeof buildMatchHud>[2];

export class HudBridge {
    private lastUiUpdate = 0;
    private objectiveKey = '';
    private matchKey = '';
    private gunGameKey = '';
    private gunGameEnded = false;
    private debug = { frames: 0, ticks: 0, since: 0 };

    constructor(private readonly sink: HudSink, private readonly t: Translate) {}

    /** F3 overlay: frames/s (display refresh) vs physics ticks/s (should stay at PHYSICS_TICK_RATE). */
    countFrame(now: number, ticksRun: number, debugVisible: boolean): void {
        const c = this.debug;
        c.frames++;
        c.ticks += ticksRun;
        const elapsed = now - c.since;
        if (elapsed < DEBUG_INTERVAL_MS) return;
        if (debugVisible) this.sink.debugStats({ fps: Math.round(c.frames * 1000 / elapsed), tps: Math.round(c.ticks * 1000 / elapsed) });
        c.frames = 0;
        c.ticks = 0;
        c.since = now;
    }

    hunger(state: GameState, localId: string, now: number): void {
        this.sink.hunger(hungerHudFrame(state, localId, now));
    }

    /** Gun Game ladder progress and the winner, once; cleared (once) when the match is not Gun Game. */
    gunGame(state: GameState, localId: string): void {
        if (state.mode !== GameMode.GUN_GAME) {
            if (this.gunGameKey || this.gunGameEnded) {
                this.gunGameKey = '';
                this.sink.gunGameStatus(null);
                this.sink.gunGameWinner(null);
            }
            this.gunGameEnded = false;
            return;
        }
        const local = state.players.find(p => p.id === localId);
        if (local) {
            const status = { weapon: local.weapon.name, level: (local.gunLevel || 0) + 1, progress: local.gunProgress || 0, total: GUN_GAME_LADDER.length };
            const key = `${status.weapon}|${status.level}|${status.progress}`;
            if (key !== this.gunGameKey) {
                this.gunGameKey = key;
                this.sink.gunGameStatus(status);
            }
        }
        if (state.gunGameWinnerId && !this.gunGameEnded) {
            this.gunGameEnded = true;
            const winner = state.players.find(p => p.id === state.gunGameWinnerId);
            this.sink.gunGameWinner(winner?.name || state.gunGameWinnerId);
        }
    }

    /** Objective and match clock, throttled. True when the store's HUD values should be refreshed this frame too. */
    throttled(state: GameState, localId: string, now: number): boolean {
        if (now - this.lastUiUpdate <= UI_INTERVAL_MS) return false;
        const objective = objectiveFor(state, localId, now);
        const objectiveKey = objective ? `${objective.key}:${objective.team ?? ''}:${Math.ceil((objective.timeMs ?? 0) / 1000)}` : '';
        if (objectiveKey !== this.objectiveKey) {
            this.objectiveKey = objectiveKey;
            this.sink.objective(objective);
        }
        const match = buildMatchHud(state, now, this.t);
        const matchKey = JSON.stringify(match);
        if (matchKey !== this.matchKey) {
            this.matchKey = matchKey;
            this.sink.matchHud(match);
        }
        this.lastUiUpdate = now;
        return true;
    }
}
