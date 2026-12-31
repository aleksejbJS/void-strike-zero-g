// Whole bodies drawn in 3D: who gets a place, what a resting body keeps, and what happens when the 3D stage fails.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Container, Texture, TextureSource } from 'pixi.js';
import { createMockPlayer, createMockState } from '../../../test/mocks';
import { GameMode, Team, WeaponType } from '../../../types';
import type { Entity } from '../../../types';
import { presetBuild } from '../../build/buildPresets';
import type { DeathEvent } from '../../systems/events';
import { createCorpse } from '../../systems/ragdoll/corpseBody';
import type { Corpse } from '../../systems/ragdoll/corpseBody';
import { addCorpse } from '../../systems/ragdoll/corpses';
import { gibTankCorpse } from '../../systems/ragdoll/corpseTank';
import { beginCombatFrame, combatStage } from '../live/layer';
import type { CorpseView } from './corpseView';
import { syncCorpseViews } from './syncCorpses';

vi.mock('../effects/glowTextures', () => ({ glowTexture: () => Texture.WHITE, stripTexture: () => Texture.WHITE }));

const stage = vi.hoisted(() => ({ batch: undefined as unknown }));
vi.mock('../live/batch', () => ({ createBatch: () => stage.batch })); // no WebGL in jsdom

const death = (extra: Partial<DeathEvent> = {}): DeathEvent => ({
    type: 'DEATH', x: 100, y: 500, color: '#fff', height: 72, vel: { x: 0, y: 0 }, facing: 1, weapon: WeaponType.MACHINE_GUN,
    parts: { head: '#aa3322', torso: '#3366aa', arm: '#22aa66', leg: '#475569', build: presetBuild('base-human') }, ...extra,
});
const picture = () => new Texture({ source: new TextureSource({ width: 4, height: 4 }) });

const drawnIds = (batch: { drawCorpse: ReturnType<typeof vi.fn> }) => batch.drawCorpse.mock.calls.map(args => (args as unknown[])[0]);

const setup = async () => {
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
const move = (c: Corpse, dx = 3) => { for (const p of Object.values(c.points)) { p.x += dx; p.px += dx; } };

let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => { vi.stubGlobal('WebGL2RenderingContext', class {}); errors = vi.spyOn(console, 'error').mockImplementation(() => undefined); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('a whole body in 3D', () => {
    it('a whole body with a place is 3D, gib and cut are not', async () => {
        const t = await setup();
        const [fall, thrown, gib, cut] = (['fall', 'thrown', 'gib', 'cut'] as const).map(kind => createCorpse(death({ kind })));
        t.sync([fall, thrown, gib, cut]);
        expect(drawnIds(t.batch).sort()).toEqual([fall.id, thrown.id].sort());
        expect(t.view(fall).live?.body.visible).toBe(true);
        expect(t.view(fall).fighter).toBeUndefined();
        expect(t.view(gib).live).toBeUndefined();
        expect(t.view(cut).live).toBeUndefined();
    });

    it('without a batch, a model or a 3D body the body is illustrated', async () => {
        const t = await setup();
        t.batch.ready.mockReturnValue(false);
        const c = createCorpse(death()), old = createCorpse(death({ parts: undefined }));
        t.sync([c]);
        expect(t.view(c).fighter).toBeDefined();
        t.batch.ready.mockReturnValue(true);
        t.sync([c, old]);
        expect(t.view(c).live).toBeUndefined(); // illustrated for its whole life
        expect(t.view(old).fighter).toBeDefined();

        const plain: { corpses?: Map<string, CorpseView> } = {};
        syncCorpseViews(new Container(), [c], plain, {});
        expect(plain.corpses!.get(c.id)!.fighter).toBeDefined();
    });

    it('with nine living on screen a new body is illustrated, and those off screen do not count', async () => {
        const t = await setup();
        const c = createCorpse(death());
        t.sync([c], 9);
        expect(t.view(c).fighter).toBeDefined();
        const far = createCorpse(death());
        syncCorpseViews(t.layer, [c, far], t.cache, {}, { players: Array.from({ length: 9 }, (_, i) =>
            Object.assign(createMockPlayer(`q${i}`, Team.NONE), { pos: { x: 4000, y: 500 } })), camera: { x: 100, y: 500 }, w: 1500, h: 900 });
        expect(t.view(far).live).toBeDefined();
    });

    it('a body off screen takes no place and is drawn once it comes into view', async () => {
        const t = await setup();
        const c = createCorpse(death({ x: 5000 }));
        t.sync([c]);
        expect(t.batch.drawCorpse).not.toHaveBeenCalled();
        expect(t.view(c).live).toBeDefined();
        move(c, -4900);
        t.sync([c]);
        expect(drawnIds(t.batch)).toEqual([c.id]);
    });

    it('is placed at its hip, the picture around the middle of its torso, mirrored when it faces left', async () => {
        const t = await setup();
        const c = createCorpse(death({ facing: -1 }));
        t.sync([c]);
        const { live } = t.view(c);
        expect(live!.root.position).toMatchObject({ x: c.points.hip.x, y: c.points.hip.y });
        expect(live!.root.scale.x).toBeLessThan(0);
        const middle = live!.root.toGlobal(live!.body.position);
        expect(middle.x).toBeCloseTo((c.points.hip.x + c.points.neck.x) / 2);
        expect(middle.y).toBeCloseTo((c.points.hip.y + c.points.neck.y) / 2);
    });
});

describe('a resting body', () => {
    it('is not drawn again until a blast moves it', async () => {
        const t = await setup();
        const c = createCorpse(death());
        t.sync([c]);
        t.rest([c]);
        expect(t.stills).toHaveLength(1);
        expect(t.batch.drawCorpse).not.toHaveBeenCalled();
        expect(t.view(c).live!.body.texture).toBe(t.stills[0]);
        move(c);
        t.sync([c]);
        expect(drawnIds(t.batch)).toEqual([c.id]);
        expect(t.stills[0].destroyed).toBe(true);
    });

    it('a moving body that loses its place keeps its picture and turns with its torso', async () => {
        const t = await setup();
        const c = createCorpse(death());
        t.sync([c]);
        move(c);
        t.sync([c], 9);
        expect(t.batch.captureCorpse).toHaveBeenCalledWith(c.id);
        const body = t.view(c).live!.body;
        expect(body.texture).toBe(t.stills[0]);
        expect(body.rotation).toBeCloseTo(0);
        const { hip, neck } = c.points;
        Object.assign(neck, { x: hip.x + (hip.y - neck.y), y: hip.y + (neck.x - hip.x) }); // a quarter turn clockwise
        t.sync([c], 9);
        expect(body.rotation).toBeCloseTo(Math.PI / 2);
        const middle = body.parent!.toGlobal(body.position);
        expect(middle.x).toBeCloseTo((hip.x + neck.x) / 2);
        expect(middle.y).toBeCloseTo((hip.y + neck.y) / 2);
        t.sync([c]);
        expect(drawnIds(t.batch)).toEqual([c.id]);
        expect(body.rotation).toBe(0);
    });

    it('pictures are captured before anything is drawn in the frame', async () => {
        const t = await setup();
        const a = createCorpse(death());
        t.sync([a]);
        const order: string[] = [];
        t.batch.captureCorpse.mockImplementation(() => { order.push('capture'); return picture(); });
        t.batch.drawCorpse.mockImplementation(() => { order.push('draw'); return picture(); });
        a.age = 50;
        move(a);
        const b = createCorpse(death());
        t.sync([b, a], 8);
        expect(order).toEqual(['capture', 'draw']);
    });

    it('removing a body or destroying the layer frees its picture', async () => {
        const t = await setup();
        const a = createCorpse(death()), b = createCorpse(death());
        t.sync([a, b]);
        t.rest([a, b]);
        expect(t.stills).toHaveLength(2);
        t.sync([b]);
        expect(t.stills.filter(s => s.destroyed)).toHaveLength(1);
        t.layer.destroy({ children: true, context: true });
        expect(t.stills.every(s => s.destroyed)).toBe(true);
    });
});

describe('when the 3D stage fails', () => {
    it('all bodies become illustrated and the error is logged', async () => {
        const t = await setup();
        const a = createCorpse(death()), b = createCorpse(death());
        t.sync([a, b]);
        t.batch.drawCorpse.mockImplementation(() => { throw new Error('lost'); });
        move(a); move(b);
        t.sync([a, b]);
        for (const c of [a, b]) {
            expect(t.view(c).live).toBeUndefined();
            expect(t.view(c).fighter?.root.visible).toBe(true);
        }
        expect(errors).toHaveBeenCalledTimes(1);
        expect(() => t.sync([a, b])).not.toThrow();
    });

    it('a body the stage cannot draw (context lost) becomes illustrated, not blank', async () => {
        const t = await setup();
        const c = createCorpse(death());
        t.sync([c]);
        t.batch.drawCorpse.mockReturnValue(undefined);
        move(c);
        t.sync([c]);
        expect(t.view(c).live).toBeUndefined();
        expect(t.view(c).fighter).toBeDefined();
    });
});

describe('what hangs on the body', () => {
    it('a lost leg shows a stump and a lit tank hangs on the back, both under the picture', async () => {
        const t = await setup();
        const bare = createCorpse(death()), stump = createCorpse(death({ oneLeg: true })), tank = createCorpse(death());
        tank.tankId = 'tank_1';
        t.sync([bare, stump, tank]);
        const under = (c: Corpse) => t.view(c).live!.under.context.instructions.length;
        expect(under(bare)).toBe(0);
        expect(under(stump)).toBeGreaterThan(0);
        expect(under(tank)).toBeGreaterThan(0);
        const { root, under: g, body } = t.view(tank).live!;
        expect(root.getChildIndex(g)).toBeLessThan(root.getChildIndex(body));
    });

    it('a tank blast replaces the 3D body with torn pieces', async () => {
        const t = await setup();
        const game = createMockState(GameMode.DEATHMATCH);
        const c = addCorpse(game, death({ tank: 'tank_1' }));
        t.sync(game.corpses);
        const old = t.view(c);
        gibTankCorpse(game, 'tank_1', { x: 90, y: 480 });
        t.sync(game.corpses);
        expect(old.root.destroyed).toBe(true);
        expect(game.corpses).toHaveLength(1);
        expect(t.view(game.corpses[0]).live).toBeUndefined();
    });
});
