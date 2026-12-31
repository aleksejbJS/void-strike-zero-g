// A running match: owns the Pixi app, the layers, the connection (online), the input, the frame
// loop and their cleanup. GameCanvas creates one per mount and disposes it on unmount.

import { Application } from 'pixi.js';
import { GameMode, NetworkMode } from '../../types';
import { stopCombat } from '../sound/mixer';
import { prepareAudio, muteEffects } from '../systems/audio';
import { generateAssets } from '../systems/assets';
import { clearBotMemory } from '../systems/bot';
import { clearMarks } from '../systems/marks';
import { gameEvents } from '../systems/events';
import { playFlameCrackle } from '../systems/flameAudio';
import { FixedStepper } from '../systems/fixedStep';
import { MatterPhysicsEngine } from '../physics/MatterEngine';
import { destroyApp } from '../render/pixiApp';
import { viewportOf } from '../render/viewport';
import { createMapLook, MapLook } from '../render/scene/mapLook';
import { createAdsController, AdsController } from '../ads/adsController';
import { currentBuild } from '../build/currentBuild';
import { makeInitialState } from './initialState';
import { initLevel, spawnPointIn } from './initLevel';
import { createVisualCache, resetVisualCache } from './visualCache';
import { exposeForTests } from './testHook';
import { connectGameEvents } from './eventBridge';
import type { InputController, MatchInput } from './inputController';
import { attachMatchControls } from './sessionControls';
import { openOnlineSession, OnlineSession } from './onlineSession';
import { createStageLayers, clearRoundLayers, placeMarksLayer, StageLayers } from './stageLayers';
import { createStickAim } from './stickAim';
import { upgradePickupSprites } from './pickupTextures';
import { HudBridge } from './hudBridge';
import { runFrame } from './frameLoop';
import type { GameSessionOptions } from './sessionTypes';

export class GameSession {
    readonly input: MatchInput = { keys: { current: {} }, mouse: { current: { x: 0, y: 0 } }, fire: { current: false }, hook: { current: false } };
    private readonly touchAim = { direction: { current: null }, aiming: { current: false } };
    private readonly physics = new MatterPhysicsEngine();
    private readonly cache;
    private readonly shake = { current: 0 };
    private readonly app = new Application();
    private readonly online: OnlineSession | null = null;
    private readonly cleanups: (() => void)[] = [];
    private appReady = false;
    private disposed = false;
    private debugVisible = false;
    private layers: StageLayers | null = null;
    private look: MapLook | null = null;
    private ads: AdsController | null = null;
    private controls: InputController | null = null;

    constructor(private readonly o: GameSessionOptions) {
        o.state.current = makeInitialState(o.mode, o.selectedMap);
        this.cache = createVisualCache(o.mobile);
        if (o.networkMode !== NetworkMode.OFFLINE || o.tournament) {
            this.online = openOnlineSession({
                networkMode: o.networkMode, gameId: o.gameId, mode: o.mode, selectedMap: o.selectedMap, tournament: o.tournament,
                join: { ...o.local, build: currentBuild() }, physics: this.physics, t: o.t,
                onNetError: o.hud.netError, onInviteLink: o.hud.inviteLink,
                onJoined: (info, session) => {
                    o.localId.current = info.id;
                    session.setupWorld(o.state.current, info);
                    o.hud.onlineMode(info.mode);
                    this.redrawMap();
                },
            });
        }
        this.cleanups.push(exposeForTests({ state: () => o.state.current, localId: () => o.localId.current }));
    }

    /** Keys 1–9, the wheel and the touch weapon row: switch locally at once, and tell the room when online. */
    selectWeapon(index: number): void {
        const local = this.localFighter();
        const weapon = local?.inventory[index];
        if (local && weapon) local.weapon = weapon;
        this.online?.session.selectWeapon(index);
    }

    localScore(): number {
        return this.localFighter()?.score ?? 0;
    }

    async start(): Promise<void> {
        const { o, app } = this;
        // Creating the audio context stalls ~250 ms: do it while the match loads, not on the first shot
        prepareAudio().catch(err => console.error('Audio prepare failed:', err));
        muteEffects(o.muted());
        await app.init({ resizeTo: window, backgroundColor: 0x020617, antialias: true, autoDensity: true });
        if (this.disposed) { destroyApp(app); return; } // keep textures: shared via the generateAssets() cache
        this.appReady = true;
        clearBotMemory();
        o.container.appendChild(app.canvas);

        const layers = createStageLayers(app.stage, o.mode === GameMode.RANGE);
        this.layers = layers;
        // In-world ad places get real TrafficStars banners from ads.json (house posters otherwise)
        const ads = createAdsController(o.container, new URL('ads.json', document.baseURI).href);
        this.ads = ads;
        const look = createMapLook({ stage: layers.viewRoot, world: layers.world }, layers.world,
            { platformLayer: layers.platforms, backgroundLayer: layers.background, cache: this.cache }, scene => ads.attach(scene));
        this.look = look;
        placeMarksLayer(layers);
        this.cleanups.push(connectGameEvents({
            state: () => o.state.current, localId: () => o.localId.current, muted: o.muted, shake: this.shake,
            onKill: o.hud.killFeed, onFlag: o.hud.flagBanner,
        }));
        // Online, the map arrives from the room on join (ClientSession.setupWorld)
        if (!this.online) this.buildLevel();

        const hud = new HudBridge(o.hud, o.t);
        const stepper = new FixedStepper();
        const stickAim = o.mobile ? createStickAim(layers.aimLine, this.touchAim, this.input.mouse) : null;
        app.ticker.add(() => runFrame({
            state: () => o.state.current, localId: () => o.localId.current, view: () => this.view(),
            layers, cache: this.cache, shake: this.shake, input: this.input, jumpLatch: () => this.controls?.jumpLatch ?? null,
            stepper, online: this.online?.session ?? null,
            offline: { physics: this.physics, input: this.input, range: o.range, spawn: team => spawnPointIn(o.state.current, o.mode)(team) },
            range: o.range, hud, store: o.hud.store, debugVisible: () => this.debugVisible, stickAim,
            restartRound: () => this.restartRound(),
        }, app.ticker.deltaMS));

        this.redrawMap();
        // Map look follows the camera after the frame's simulation and rendering
        app.ticker.add(() => {
            const now = Date.now();
            const view = this.view();
            look.update(o.state.current.camera, now, view.w, view.h, o.state.current);
            ads.update(o.state.current, now, view.w, view.h, view.zoom);
            // Fire burning in place (splash fire, burning fighters) crackles
            playFlameCrackle(this.cache.flameFx?.burning ?? 0, app.ticker.deltaMS, o.muted());
        });

        const textures = await generateAssets();
        if (this.disposed) return; // left while assets were loading: no listeners
        this.cache.textures = textures;
        look.texturesReady(o.state.current); // tunnel tiles switch to the real sprites
        upgradePickupSprites(this.cache, o.state.current, textures);
        this.controls = attachMatchControls(o, {
            input: this.input, touchAim: this.touchAim, canvas: app.canvas,
            localFighter: () => this.localFighter(),
            selectWeapon: index => this.selectWeapon(index),
            toggleDebug: () => (this.debugVisible = !this.debugVisible),
        });
    }

    dispose(): void {
        const { o } = this;
        this.disposed = true;
        stopCombat();
        muteEffects(true);
        this.cleanups.splice(0).forEach(cleanup => cleanup());
        gameEvents.clear();
        this.look?.destroy(); // frees the baked map textures before the app goes away
        this.ads?.destroy();
        this.layers?.rangeOverlay?.destroy();
        this.controls?.dispose();
        if (this.appReady) destroyApp(this.app); // keep textures: shared and reused next game
        o.state.current = makeInitialState(o.mode, o.selectedMap);
        clearMarks();
        resetVisualCache(this.cache); // its views went with the app's stage
        this.online?.session.dispose();
        this.online?.host?.dispose();
        o.localId.current = 'player';
    }

    private view() { return viewportOf(this.app.screen.width, this.app.screen.height); }

    private localFighter() { return this.o.state.current.players.find(p => p.id === this.o.localId.current); }

    private redrawMap(): void {
        if (!this.look) return;
        const view = this.view();
        this.look.redraw(this.o.state.current, view.w, view.h);
    }

    /** Offline: build the level here (online the room sends it on join). */
    private buildLevel(): void {
        const { o } = this;
        initLevel(o.state.current, this.physics, {
            mode: o.mode, selectedMap: o.selectedMap, local: o.local,
            // The test range's dummies, no bots
            afterLocalPlayer: o.mode === GameMode.RANGE ? state => o.hud.rangeLegend(o.range.setup(state, 'player')) : undefined,
        });
        o.hud.levelBuilt(o.mode);
    }

    /** Offline only: a finished round or match starts over (online the room resets itself). */
    private restartRound(): void {
        stopCombat();
        resetVisualCache(this.cache); // the layers are emptied below; fresh views come next frame
        if (this.layers) clearRoundLayers(this.layers);
        clearMarks();
        this.o.state.current = makeInitialState(this.o.mode, this.o.selectedMap);
        this.buildLevel();
        this.redrawMap();
    }
}
