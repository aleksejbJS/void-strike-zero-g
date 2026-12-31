// One view per corpse, every frame. Whole bodies are drawn by the 3D stage while they move; it has few places
// (corpsePlaces.ts), so a body at rest, or one that lost its place, goes on with a copy of its last picture.

import type { Container, Texture } from 'pixi.js';
import type { Entity, Vector2 } from '../../../types';
import { isBodyId } from '../../build/bodyTypes';
import type { Corpse } from '../../systems/ragdoll/corpseBody';
import { carryStill, keepStill, showCorpse } from '../live/corpseSprite';
import type { CorpseSprite } from '../live/corpseSprite';
import { combatStage, dropCombatStage, stageCulls } from '../live/layer';
import type { CombatBatch } from '../live/layer';
import { isOffscreen } from '../offscreen';
import { rigPoints } from './corpsePose';
import { sharePlaces } from './corpsePlaces';
import { shownOf } from './corpseShown';
import { createCorpseView, CorpseView, destroyCorpseView, toIllustrated, updateCorpseView } from './corpseView';

/** What the player sees this frame: decides who needs a 3D place. */
export interface Eye { players: Entity[]; camera: Vector2; w: number; h: number }

/** A body whose every point stayed within this (world units)... */
const STILL = 0.05;
/** ...for this many ticks lies at rest. */
const REST_TICKS = 30;

/** Is the corpse moving, or not at rest for long enough yet? */
const isMoving = (v: CorpseView, c: Corpse): boolean => {
    const at = Object.values(c.points).flatMap(p => [p.x, p.y]);
    if (!v.restAt || at.some((n, i) => Math.abs(n - v.restAt![i]) >= STILL)) {
        v.restAt = at;
        v.restSince = c.age;
    }
    return c.age - (v.restSince ?? c.age) < REST_TICKS;
};

const wants3D = (c: Corpse, stage: CombatBatch): boolean => {
    const body = c.colors?.build?.body;
    return (c.kind === 'fall' || c.kind === 'thrown') && isBodyId(body) && stage.ready(body);
};

/** Draws the 3D bodies that have a place; throws when the stage fails. */
const drawBodies = (stage: CombatBatch, corpses: Corpse[], views: Map<string, CorpseView>, seen: (p: Vector2) => boolean, living: number) => {
    const bodies = corpses.flatMap(c => {
        const v = views.get(c.id);
        return v?.live ? [{ id: c.id, c, v, live: v.live, onScreen: seen(c.points.hip) }] : [];
    });
    // Copies come first: drawing overwrites the canvas they are taken from
    const keep = ({ id, live }: { id: string; live: CorpseSprite }) => {
        const still = stage.captureCorpse(id);
        if (still) keepStill(live, still);
    };
    const places = sharePlaces(bodies.map(b => {
        const moving = isMoving(b.v, b.c); // asked every frame: it keeps count
        if (!moving && !b.live.still) keep(b);
        return { id: b.id, age: b.c.age, moving: b.onScreen && (moving || !b.live.still) };
    }), living);
    for (const b of bodies) {
        if (!places.has(b.id) && !b.live.still) keep(b);
    }
    for (const { id, c, v, live, onScreen } of bodies) {
        const body = c.colors?.build?.body;
        const image = places.has(id) && isBodyId(body) ? stage.drawCorpse(id, body, shownOf(c), rigPoints(c)) : undefined;
        if (image) showCorpse(live, c, image);
        else if (live.still) carryStill(live, c);
        else if (onScreen) toIllustrated(v, c); // no picture to show: never leave it blank
    }
};

/**
 * One view per corpse in `corpses`, kept in `cache.corpses` (created here on first use): new corpses get a
 * view at the back of `layer`, behind the living fighters; views of removed corpses are destroyed.
 * Call it before the living fighters are drawn.
 */
export const syncCorpseViews = (
    layer: Container, corpses: Corpse[], cache: { corpses?: Map<string, CorpseView> }, textures: Record<string, Texture | undefined>, eye?: Eye,
): void => {
    const views = (cache.corpses ??= new Map());
    const lying = new Set(corpses.map(c => c.id));
    for (const [id, v] of views) {
        if (lying.has(id)) continue;
        destroyCorpseView(v);
        views.delete(id);
    }
    const stage = combatStage(layer);
    for (const c of corpses) {
        if (views.has(c.id)) continue;
        const created = createCorpseView(c, textures, !!stage && wants3D(c, stage));
        layer.addChildAt(created.root, 0);
        views.set(c.id, created);
    }
    const seen = (p: Vector2) => !eye || !stageCulls(layer) || !isOffscreen(p, eye.camera, eye.w, eye.h);
    const living = eye?.players.filter(p => !p.dead && seen(p.pos)).length ?? 0;
    try {
        if (stage) drawBodies(stage, corpses, views, seen, living);
    } catch (error) {
        dropCombatStage(layer, error);
    }
    const lost = !combatStage(layer);
    for (const c of corpses) {
        const v = views.get(c.id);
        if (!v) continue;
        if (lost && v.live) toIllustrated(v, c);
        updateCorpseView(v, c);
    }
};
