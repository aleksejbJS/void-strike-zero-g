import type { Container } from 'pixi.js';
import type { createBatch } from './batch';
import { isBodyId } from '../../build/bodyTypes';
import type { FighterFrame } from '../fighter/fighterView';
import type { Entity, GameState } from '../../../types';
import { rememberPose } from '../../systems/ragdoll/lastPose';
import { shownJoints } from './joints';
import type { ShownFighter } from './joints';
import { showCombatSprite, hideCombatSprite } from './sprite';

export type CombatBatch = ReturnType<typeof createBatch>;
const layers = new WeakMap<Container, CombatBatch | null>();
// Layers drawn with someone else's batch (menu previews). Their camera is pre-scaled, so the match's culling does not apply.
const borrowed = new WeakSet<Container>();

/** Starts a frame on a batch the caller owns and frees; the caller also calls its finish(). */
export function beginSharedCombatFrame(layer: Container, batch: CombatBatch) {
    borrowed.add(layer);
    layers.set(layer, batch);
    batch.begin();
}

/** The 3D stage of this layer, once it runs; undefined when it is loading, unavailable or has failed. */
export const combatStage = (layer: Container): CombatBatch | undefined => layers.get(layer) ?? undefined;

/** Does this layer leave out what is outside the camera's view? */
export const stageCulls = (layer: Container): boolean => !borrowed.has(layer);

/** The stage failed: this layer goes on illustrated. */
export function dropCombatStage(layer: Container, error: unknown) {
    console.error('3D render failed, reverting to illustrated fighters', error);
    const batch = layers.get(layer);
    layers.set(layer, null);
    // After this frame: sprites drawn earlier in it still show the stage's pictures
    if (batch) setTimeout(() => batch.dispose());
}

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

/** Draws fighter `p` of `game` in 3D and remembers the pose for its corpse; false: it has to be drawn illustrated. */
export function drawCombatant(c: Container, f: FighterFrame, now: number, p: Entity, game: GameState, offscreen: boolean) {
    if (!c.parent) return false;
    const batch = layers.get(c.parent);
    const id = f.look.build.body;
    if (batch && offscreen && !borrowed.has(c.parent)) {
        hideCombatSprite(c);
        return true;
    }
    if (batch && isBodyId(id)) {
        try {
            const image = batch.draw(c, id, f, now, p.team);
            if (image) {
                showCombatSprite(c, image.texture, image.carried, image.nozzle);
                const shown: ShownFighter = { frame: image.carried, step: image.step, team: p.team };
                const facing = f.facing < 0 ? -1 : 1;
                rememberPose(game, p.id, { joints: () => shownJoints(image.joints(shown), image.carried), feet: { ...p.pos }, facing, at: now, shown });
                return true;
            }
        } catch (error) {
            dropCombatStage(c.parent, error);
        }
    }
    hideCombatSprite(c);
    return false;
}
