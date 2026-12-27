import type { Container } from 'pixi.js';
import type { createBatch } from './batch';
import { isBodyId } from '../../build/bodyTypes';
import type { FighterFrame } from '../fighter/fighterView';
import type { Team } from '../../../types';
import { showCombatSprite, hideCombatSprite } from './sprite';

type Batch = ReturnType<typeof createBatch>;
const layers = new WeakMap<Container, Batch | null>();

export function beginCombatFrame(layer: Container) {
    if (!layer || typeof WebGL2RenderingContext === 'undefined') return;
    if (!layers.has(layer)) {
        layers.set(layer, null);
        layer.once('destroyed', () => {
            layers.get(layer)?.dispose();
            layers.delete(layer);
        });
        import('./batch')
            .then(({ createBatch }) => {
                if (!layer.destroyed) layers.set(layer, createBatch());
            })
            .catch(error => console.error('3D stage unavailable, using illustrated fighters', error));
    }
    const batch = layers.get(layer);
    batch?.begin();
    return batch;
}

export function drawCombatant(c: Container, f: FighterFrame, now: number, team: Team, offscreen: boolean) {
    if (!c.parent) return false;
    const batch = layers.get(c.parent);
    const id = f.look.build.body;
    if (batch && offscreen) {
        hideCombatSprite(c);
        return true;
    }
    if (batch && isBodyId(id)) {
        try {
            const image = batch.draw(c, id, f, now, team);
            if (image) {
                showCombatSprite(c, image.texture, image.carried, image.nozzle);
                return true;
            }
        } catch (error) {
            console.error('3D render failed, reverting to illustrated fighters', error);
            layers.set(c.parent, null);
            batch.dispose();
        }
    }
    hideCombatSprite(c);
    return false;
}
