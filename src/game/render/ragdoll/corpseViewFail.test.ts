// 3D bodies when the 3D stage fails, and what hangs on them: a stump, a lit tank.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Texture } from 'pixi.js';
import { createMockState } from '../../../test/mocks';
import { GameMode } from '../../../types';
import { createCorpse } from '../../systems/ragdoll/corpseBody';
import type { Corpse } from '../../systems/ragdoll/corpseBody';
import { addCorpse } from '../../systems/ragdoll/corpses';
import { gibTankCorpse } from '../../systems/ragdoll/corpseTank';
import { death, move, setup } from './corpseLiveTestKit';

vi.mock('../effects/glowTextures', () => ({ glowTexture: () => Texture.WHITE, stripTexture: () => Texture.WHITE }));

const stage = vi.hoisted(() => ({ batch: undefined as unknown }));
vi.mock('../live/batch', () => ({ createBatch: () => stage.batch })); // no WebGL in jsdom

let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => { vi.stubGlobal('WebGL2RenderingContext', class {}); errors = vi.spyOn(console, 'error').mockImplementation(() => undefined); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('when the 3D stage fails', () => {
    it('all bodies become illustrated and the error is logged', async () => {
        const t = await setup(stage);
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
        const t = await setup(stage);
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
        const t = await setup(stage);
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
        const t = await setup(stage);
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
