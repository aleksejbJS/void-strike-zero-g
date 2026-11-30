// The Pixi objects the renderer keeps per entity between frames, and their reset
// (a restarted offline round and an unmounted canvas both start from an empty cache).

import type { Container, Graphics, Text, Texture } from 'pixi.js';
import type { ParticleView } from '../render/effects/particleView';
import type { FlameFx } from '../render/flame/flameFx';
import type { ProjectileView } from '../render/projectiles/projectileView';
import type { BeamView } from '../render/projectiles/beamView';
import type { SmokeView } from '../render/effects/smokeView';
import type { CoverView } from '../render/cover/coverView';
import type { CorpseView } from '../render/ragdoll/corpseView';

export interface VisualCache {
    players: Map<string, Container>;
    projectileView: ProjectileView | null;
    particleView: ParticleView | null;
    flameFx: FlameFx | null;
    flameQuality: 'medium' | 'high';
    pickups: Map<string, Container>;
    decals: Map<string, Graphics>;
    floatingTexts: Map<string, Text>;
    beamView: BeamView | null;
    smokeView: SmokeView | null;
    coverView: CoverView | null;
    corpses: Map<string, CorpseView>;
    textures: Record<string, Texture>;
}

export const createVisualCache = (mobile: boolean): VisualCache => ({
    players: new Map(),
    projectileView: null,
    particleView: null,
    flameFx: null,
    flameQuality: mobile ? 'medium' : 'high',
    pickups: new Map(),
    decals: new Map(),
    floatingTexts: new Map(),
    beamView: null,
    smokeView: null,
    coverView: null,
    corpses: new Map(),
    textures: {},
});

/**
 * Forgets every per-entity view so the renderer builds fresh ones next frame. The display objects
 * themselves go with their layers (cleared by the caller) or with the app's stage. Textures stay:
 * they are shared through the generateAssets() cache.
 */
export const resetVisualCache = (cache: VisualCache): void => {
    cache.players.clear();
    cache.projectileView?.clear();
    cache.projectileView = null;
    cache.particleView?.clear();
    cache.particleView = null;
    cache.flameFx?.clear();
    cache.flameFx = null;
    cache.beamView?.clear();
    cache.beamView = null;
    cache.smokeView?.clear();
    cache.smokeView = null;
    cache.coverView?.clear();
    cache.coverView = null;
    cache.pickups.clear();
    cache.decals.clear();
    cache.floatingTexts.clear();
    cache.corpses.clear();
};
