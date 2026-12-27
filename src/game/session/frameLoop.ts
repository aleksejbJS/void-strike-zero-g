// One display frame of a match: fixed-rate simulation ticks (online: predict and send input;
// offline: the local physics), then overlays, the renderer and the HUD.

import { GameMode, GameState } from '../../types';
import { syncVisuals, drawZoneOverlay } from '../systems/renderer';
import { isHungerRoundOver } from '../systems/hungerRound';
import { isMatchOver } from '../systems/matchRound';
import type { FixedStepper } from '../systems/fixedStep';
import type { ClientSession } from '../net/clientSession';
import type { PressLatch } from '../input/pressLatch';
import { drawBotPaths } from '../render/botPathOverlay';
import { beginCombatFrame } from '../render/live/layer';
import { drawMarks } from '../render/effects/marksView';
import { screenToWorld, Viewport } from '../render/viewport';
import { isLastStop } from '../data/lastStop/layout';
import { clampLastStopCamera } from '../render/scene/lastStopScene';
import type { RangeLoop } from '../range/rangeLoop';
import type { StageLayers } from './stageLayers';
import type { VisualCache } from './visualCache';
import type { MatchInput } from './inputController';
import type { HudBridge } from './hudBridge';
import type { StickAim } from './stickAim';
import { stepOffline, OfflineStepDeps } from './offlineStep';

type SyncArgs = Parameters<typeof syncVisuals>;
/** The store setters syncVisuals refreshes (stats, inventory, weapon, scores, scoreboard). */
export type StoreHud = [SyncArgs[9], SyncArgs[10], SyncArgs[11], SyncArgs[12], SyncArgs[13]];
const NO_STORE_UPDATE: StoreHud = [null, null, null, null, null];

export interface FrameDeps {
    state(): GameState;
    localId(): string;
    view(): Viewport;
    layers: StageLayers;
    cache: VisualCache;
    shake: { current: number };
    input: MatchInput;
    jumpLatch(): PressLatch | null;
    stepper: FixedStepper;
    /** Online: the connection to the room; null offline. */
    online: ClientSession | null;
    offline: OfflineStepDeps;
    range: RangeLoop;
    hud: HudBridge;
    store: StoreHud;
    debugVisible(): boolean;
    stickAim: StickAim | null;
    restartRound(): void;
}

const render = (d: FrameDeps, view: Viewport, store: StoreHud) => {
    const { layers } = d;
    const combat = beginCombatFrame(layers.game);
    syncVisuals(view, layers.world, layers.game, layers.decals, layers.ui, d.state(), d.cache, d.shake, d.input.mouse.current,
        ...store, d.localId());
    combat?.finish();
};

/** Offline, after the last fighter stands: follow the champion and keep drawing, no input or physics. */
const championFrame = (d: FrameDeps, view: Viewport, now: number) => {
    const state = d.state();
    const champ = state.players.find(p => p.id === state.hungerWinnerId);
    if (champ) {
        state.camera.x += (champ.pos.x - state.camera.x) * 0.1;
        state.camera.y += (champ.pos.y - 50 - state.camera.y) * 0.1;
    }
    d.hud.hunger(state, d.localId(), now);
    render(d, view, NO_STORE_UPDATE);
    drawZoneOverlay(d.layers.zone, state.hungerZone);
    drawMarks(d.layers.marks, now); // keep fading while the winner is shown
};

export const runFrame = (d: FrameDeps, deltaMs: number): void => {
    const now = Date.now();
    const view = d.view();
    d.layers.viewRoot.scale.set(view.zoom);
    d.stickAim?.(d.state(), d.localId(), view, deltaMs);
    const offline = !d.online;
    const mode = d.state().mode;
    // Offline a finished round or match restarts here; online the room does it
    if (offline && ((mode === GameMode.HUNGER_GAMES && isHungerRoundOver(d.state(), now)) || isMatchOver(d.state(), now))) {
        d.restartRound();
    }
    if (offline && mode === GameMode.HUNGER_GAMES && d.state().hungerRoundEndsAt) {
        championFrame(d, view, now);
        return;
    }

    // Simulate at a fixed PHYSICS_TICK_RATE regardless of display refresh rate
    const ticksRun = d.stepper.advance(deltaMs, () => {
        const state = d.state();
        if (d.online) {
            d.online.tick(state, {
                keys: { ...d.input.keys.current },
                aim: screenToWorld(d.input.mouse.current, state.camera, view),
                mousePressed: d.input.fire.current,
                hookPressed: d.input.hook.current,
            }, performance.now());
        } else {
            stepOffline(state, view, d.offline);
        }
        // This tick has read a quick Space tap: from now on Space is whatever the key really is
        const tap = d.jumpLatch();
        if (tap) { tap.ticked(); d.input.keys.current.Space = tap.held(); }
    });

    const state = d.state();
    if (isLastStop(mode, state.currentMap)) clampLastStopCamera(state.camera, view);
    d.hud.countFrame(now, ticksRun, d.debugVisible());
    if (mode === GameMode.HUNGER_GAMES) d.hud.hunger(state, d.localId(), now);
    d.hud.gunGame(state, d.localId());

    drawBotPaths(d.layers.botPaths, state, d.debugVisible());
    d.layers.rangeOverlay?.sync(state, d.range.readout, now);
    drawMarks(d.layers.marks, now);
    if (mode === GameMode.HUNGER_GAMES) drawZoneOverlay(d.layers.zone, state.hungerZone, now);
    else d.layers.zone.clear();

    // The store's HUD values (health, ammo, scores) are refreshed at most every 150 ms
    render(d, view, d.hud.throttled(state, d.localId(), now) ? d.store : NO_STORE_UPDATE);
};
