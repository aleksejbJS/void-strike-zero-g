// Shared by the tests of 3D bodies: deaths, moves and a fake 3D stage (jsdom has no WebGL).
import { expect, vi } from 'vitest';
import { Container, Texture, TextureSource } from 'pixi.js';
import { createMockPlayer } from '../../../test/mocks';
import { Team, WeaponType } from '../../../types';
import type { Entity } from '../../../types';
import { presetBuild } from '../../build/buildPresets';
import type { DeathEvent } from '../../systems/events';
import type { Corpse } from '../../systems/ragdoll/corpseBody';
import { beginCombatFrame, combatStage } from '../live/layer';
import type { CorpseView } from './corpseView';
import { syncCorpseViews } from './syncCorpses';

export const death = (extra: Partial<DeathEvent> = {}): DeathEvent => ({
    type: 'DEATH', x: 100, y: 500, color: '#fff', height: 72, vel: { x: 0, y: 0 }, facing: 1, weapon: WeaponType.MACHINE_GUN,
    parts: { head: '#aa3322', torso: '#3366aa', arm: '#22aa66', leg: '#475569', build: presetBuild('base-human') }, ...extra,
});
export const picture = () => new Texture({ source: new TextureSource({ width: 4, height: 4 }) });

export const drawnIds = (batch: { drawCorpse: ReturnType<typeof vi.fn> }) => batch.drawCorpse.mock.calls.map(args => (args as unknown[])[0]);

/** A layer with a fake 3D stage; `stage` is what the test's mocked `../live/batch` hands out. */
export const setup = async (stage: { batch: unknown }) => {
    const layer = new Container(), cache: { corpses?: Map<string, CorpseView> } = {};
    const stills: Texture[] = [];
    let before = new Set<unknown>();
    const batch = {
        begin: vi.fn(), finish: vi.fn(), dispose: vi.fn(), ready: vi.fn(() => true),
        drawCorpse: vi.fn<(...args: unknown[]) => Texture | undefined>(() => picture()),
        // As the real stage: only what was drawn in the frame before can be copied
        captureCorpse: vi.fn<(id: string) => Texture | undefined>(id => {
            if (!before.has(id)) return undefined;
            const t = picture(); stills.push(t); return t;
        }),
    };
    stage.batch = batch;
    beginCombatFrame(layer);
    await vi.waitFor(() => expect(combatStage(layer)).toBeDefined());
    const sync = (corpses: Corpse[], living = 0) => {
        before = new Set(drawnIds(batch));
        batch.drawCorpse.mockClear(); batch.captureCorpse.mockClear();
        const players: Entity[] = Array.from({ length: living }, (_, i) => createMockPlayer(`p${i}`, Team.NONE));
        syncCorpseViews(layer, corpses, cache, {}, { players, camera: { x: 100, y: 500 }, w: 1500, h: 900 });
    };
    /** Lets the bodies lie for a second. */
    const rest = (corpses: Corpse[]) => { for (let i = 0; i < 60; i++) { corpses.forEach(c => { c.age += 2; }); sync(corpses); } };
    return { layer, batch, cache, stills, sync, rest, view: (c: Corpse) => cache.corpses!.get(c.id)! };
};
export const move = (c: Corpse, dx = 3) => { for (const p of Object.values(c.points)) { p.x += dx; p.px += dx; } };
