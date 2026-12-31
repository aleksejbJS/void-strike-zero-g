// Whole bodies drawn in 3D: who gets a place and what a resting body keeps.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Container, Texture } from 'pixi.js';
import { createMockPlayer } from '../../../test/mocks';
import { Team } from '../../../types';
import { createCorpse } from '../../systems/ragdoll/corpseBody';
import { death, drawnIds, move, picture, setup } from './corpseLiveTestKit';
import type { CorpseView } from './corpseView';
import { syncCorpseViews } from './syncCorpses';

vi.mock('../effects/glowTextures', () => ({ glowTexture: () => Texture.WHITE, stripTexture: () => Texture.WHITE }));

const stage = vi.hoisted(() => ({ batch: undefined as unknown }));
vi.mock('../live/batch', () => ({ createBatch: () => stage.batch })); // no WebGL in jsdom

let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => { vi.stubGlobal('WebGL2RenderingContext', class {}); errors = vi.spyOn(console, 'error').mockImplementation(() => undefined); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('a whole body in 3D', () => {
    it('a whole body with a place is 3D, gib and cut are not', async () => {
        const t = await setup(stage);
        const [fall, thrown, gib, cut] = (['fall', 'thrown', 'gib', 'cut'] as const).map(kind => createCorpse(death({ kind })));
        t.sync([fall, thrown, gib, cut]);
        expect(drawnIds(t.batch).sort()).toEqual([fall.id, thrown.id].sort());
        expect(t.view(fall).live?.body.visible).toBe(true);
        expect(t.view(fall).fighter).toBeUndefined();
        expect(t.view(gib).live).toBeUndefined();
        expect(t.view(cut).live).toBeUndefined();
    });

    it('without a batch, a model or a 3D body the body is illustrated', async () => {
        const t = await setup(stage);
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
        const t = await setup(stage);
        const c = createCorpse(death());
        t.sync([c], 9);
        expect(t.view(c).fighter).toBeDefined();
        const far = createCorpse(death());
        syncCorpseViews(t.layer, [c, far], t.cache, {}, { players: Array.from({ length: 9 }, (_, i) =>
            Object.assign(createMockPlayer(`q${i}`, Team.NONE), { pos: { x: 4000, y: 500 } })), camera: { x: 100, y: 500 }, w: 1500, h: 900 });
        expect(t.view(far).live).toBeDefined();
    });

    it('a body off screen takes no place and is drawn once it comes into view', async () => {
        const t = await setup(stage);
        const c = createCorpse(death({ x: 5000 }));
        t.sync([c]);
        expect(t.batch.drawCorpse).not.toHaveBeenCalled();
        expect(t.view(c).live).toBeDefined();
        move(c, -4900);
        t.sync([c]);
        expect(drawnIds(t.batch)).toEqual([c.id]);
    });

    it('is placed at its hip, the picture around the middle of its torso, mirrored when it faces left', async () => {
        const t = await setup(stage);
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
        const t = await setup(stage);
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
        const t = await setup(stage);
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
        const t = await setup(stage);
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
        const t = await setup(stage);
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
