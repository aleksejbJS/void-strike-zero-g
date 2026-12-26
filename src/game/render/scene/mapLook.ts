// Picks how a map is drawn: the station (default map), the asteroid mine (Tunnels), the
// show arena (Hunger Games), The Pit (tournament duels) or the bare test range.

import { Container, Graphics } from 'pixi.js';
import { GameMode, GameState, MapId } from '../../../types';
import { drawBackground, drawStaticMap } from '../../systems/renderer';
import { createThemedScene, MapScene, SceneHosts, SceneOptions } from './themedScene';
import { SceneTheme } from './sceneTheme';
import { dockArt, loadDock } from './station/assets';
import { dockTheme } from './station/dockTheme';
import { stationTheme } from './themes/stationTheme';
import { shaftImages } from './tunnels/assets';
import { shaftTheme } from './tunnels/shaftTheme';
import { mineTheme } from './themes/mineTheme';
import { crownImages } from './hunger/assets';
import { crownTheme } from './hunger/crownTheme';
import { arenaTheme } from './themes/arenaTheme';
import { pitTheme } from './themes/pitTheme';
import { createLastStopScene } from './lastStopScene';
import { isLastStop } from '../../data/lastStop/layout';
import { rangeTheme } from './themes/rangeTheme';

export type MapTheme = 'station' | 'mine' | 'arena' | 'pit' | 'range' | 'last-stop';

export const themeFor = (mode: GameMode, map: MapId): MapTheme =>
    mode === GameMode.RANGE ? 'range' : mode === GameMode.DUEL ? 'pit' : mode === GameMode.HUNGER_GAMES ? 'arena'
        : isLastStop(mode, map) ? 'last-stop' : map === MapId.TUNNELS ? 'mine' : 'station';

const THEMES: Record<Exclude<MapTheme, 'last-stop'>, () => SceneTheme> = {
    station: () => { const art = dockArt(); return art ? dockTheme(art) : stationTheme(); },
    mine: () => { const art = shaftImages.current(); return art ? shaftTheme(art) : mineTheme(); },
    arena: () => { const art = crownImages.current(); return art ? crownTheme(art) : arenaTheme(); },
    pit: pitTheme, range: rangeTheme,
};

export const prepareMapArt = (theme: MapTheme) => {
    if (theme === 'arena' && !crownImages.current()) return crownImages.load();
    if (theme === 'mine' && !shaftImages.current()) return shaftImages.load();
    if (theme === 'station' && !dockArt()) return loadDock();
    return undefined;
};

interface LegacyLayers {
    platformLayer: Graphics;
    backgroundLayer: Graphics;
    cache: unknown;
}

export interface MapLook {
    /** Rebuild for the state's map (new match, new round, joined a server). */
    redraw(state: GameState, screenW: number, screenH: number): void;
    /** Item/tile textures finished loading: the old look draws tunnel tiles with them. */
    texturesReady(state: GameState): void;
    update: MapScene['update'];
    readonly scene: MapScene | null;
    destroy(): void;
}

export const createMapLook = (
    hosts: Omit<SceneHosts, 'platformHost'>, world: Container, legacy: LegacyLayers,
    onRedraw: (scene: MapScene | null) => void = () => {},
    sceneOptions: SceneOptions = {},
): MapLook => {
    // Station platform art sits right above the old platform layer, behind the fighters
    const platformHost = new Container();
    world.addChildAt(platformHost, world.getChildIndex(legacy.platformLayer) + 1);
    let scene: MapScene | null = null;

    const drawLegacy = (state: GameState, w: number, h: number) => {
        drawStaticMap(legacy.platformLayer, state.platforms, state.currentMap, legacy.cache);
        drawBackground(legacy.backgroundLayer, w, h);
    };

    let upgrade: GameState | undefined;
    const look: MapLook = {
        get scene() { return scene; },
        redraw(state, w, h) {
            upgrade = undefined;
            scene?.destroy();
            scene = null;
            legacy.platformLayer.clear();
            legacy.backgroundLayer.clear();
            try {
                const theme = themeFor(state.mode, state.currentMap);
                scene = theme === 'last-stop' ? createLastStopScene(world, world.getChildIndex(legacy.backgroundLayer) + 1, state.platforms)
                    : createThemedScene({ ...hosts, platformHost }, state.platforms, THEMES[theme](), sceneOptions);
                const loading = prepareMapArt(theme);
                if (loading) {
                    const initial = scene;
                    void loading.then(art => {
                        if (art && scene === initial) upgrade = state;
                    });
                }
                scene.update(state.camera, Date.now(), w, h);
            } catch (err) {
                // Never leave the player without a map: fall back to the plain look
                console.error('Map art failed to build, using the plain look:', err);
                scene?.destroy();
                scene = null;
                drawLegacy(state, w, h);
            }
            onRedraw(scene);
        },
        texturesReady(state) {
            if (!scene) drawStaticMap(legacy.platformLayer, state.platforms, state.currentMap, legacy.cache);
        },
        update(camera, now, w, h, state) {
            if (upgrade) look.redraw(upgrade, w, h);
            scene?.update(camera, now, w, h, state);
        },
        destroy() {
            upgrade = undefined;
            scene?.destroy();
            scene = null;
            platformHost.parent?.removeChild(platformHost);
            platformHost.destroy({ children: true });
        },
    };
    return look;
};
