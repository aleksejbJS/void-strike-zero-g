import { Container, Texture, Rectangle } from 'pixi.js';
import { OrthographicCamera, WebGLRenderer } from 'three';
import type { BodyId } from '../../build/bodyTypes';
import type { FighterFrame } from '../fighter/fighterView';
import type { Team, Vector2 } from '../../../types';
import type { Joints } from '../../systems/ragdoll/lastPose';
import { HeldWeapon } from './aim';
import { loadModel } from './model';
import { carryWeapon, transition, Step } from './stride';
import { corpseTile } from './corpseTile';
import type { ShownFighter } from './joints';
import type { Basis } from './poser';
import { copyPicture } from './restPictures';

import { TILE } from './tile';
const columns = 3;
type Model = Awaited<ReturnType<typeof loadModel>>;

// One transparent canvas for all visible fighters. Each scissor rect is a Pixi sprite.
export function createBatch() {
    const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
    camera.position.z = 12;
    const { width, height, left, top } = TILE;
    const w = width * 2,
        h = height * 2;
    renderer.setSize(columns * w, columns * h, false);
    renderer.setScissorTest(true);
    const atlas = Texture.from(renderer.domElement, true);
    const slots = Array.from({ length: columns ** 2 }, (_, i) => {
        const x = (i % columns) * w,
            y = Math.floor(i / columns) * h;
        const texture = new Texture({ source: atlas.source, frame: new Rectangle(x, y, w, h) });
        return { texture, x, y: columns * h - y - h, area: { x, y, w, h } };
    });
    const models = new Map<BodyId, Model | null>();
    const loading = new Map<BodyId, Promise<void>>();
    const steps = new WeakMap<Container, Step>();
    const weapon = new HeldWeapon();
    // Which slot each corpse was drawn into, this frame and the one before
    let drawn = new Map<string, number>(),
        before = new Map<string, number>();
    let next = 0,
        disposed = false;

    function request(id: BodyId) {
        if (!models.has(id)) {
            models.set(id, null);
            const load = loadModel(id, 'combat')
                .then(model => {
                    if (disposed) model.dispose();
                    else models.set(id, model);
                })
                .catch(error => console.error('Using illustrated fighter for ' + id, error));
            loading.set(id, load);
        }
        return models.get(id);
    }

    /** Draws the posed model into the next free slot; `corner`: the picture's top-left corner in rig units. */
    function paint(model: Model, { origin, scale }: Basis, corner: Vector2) {
        camera.left = (corner.x - origin) / scale;
        camera.right = (corner.x + width - origin) / scale;
        camera.top = -corner.y / scale;
        camera.bottom = -(corner.y + height) / scale;
        camera.updateProjectionMatrix();
        const slot = slots[next++];
        renderer.setViewport(slot.x, slot.y, w, h);
        renderer.setScissor(slot.x, slot.y, w, h);
        renderer.render(model.scene, camera);
        return slot.texture;
    }
    const full = () => next >= slots.length || renderer.getContext().isContextLost();

    return {
        /** Settles when these models are loaded or have failed (a failed one stays illustrated). */
        async preload(ids: BodyId[]) {
            ids.forEach(request);
            await Promise.all(ids.map(id => loading.get(id) ?? Promise.resolve()));
        },
        begin() {
            next = 0;
            before = drawn;
            drawn = new Map();
        },
        /** Is this body's model loaded? Asks for it when it is not. */
        ready: (id: BodyId) => !!request(id),
        /** The picture of corpse `key`, its joints on `target` (rig units around the hip); see corpseTile for where it goes. */
        drawCorpse(key: string, id: BodyId, shown: ShownFighter, target: Joints) {
            const model = request(id);
            if (!model || full()) return;
            const basis = model.corpse(shown, target);
            weapon.plane.visible = false; // it dropped its gun
            drawn.set(key, next);
            return paint(model, basis, corpseTile(basis.hip, target.neck));
        },
        /** A copy of the picture corpse `key` had last frame. Only before anything is drawn in this one: the canvas still holds it. */
        captureCorpse(key: string) {
            const slot = before.get(key);
            if (slot === undefined || next || renderer.getContext().isContextLost()) return;
            return copyPicture(renderer.domElement, slots[slot].area);
        },
        draw(owner: Container, id: BodyId, f: FighterFrame, now: number, team: Team) {
            const model = request(id);
            if (!model || !f.weapon?.source.resource || full()) return;
            const step = transition(steps.get(owner), f.pose.state, now);
            steps.set(owner, step);
            const carried = carryWeapon(f, step.frame);
            const basis = model.pose(carried, step.frame, team);
            weapon.fit(carried, basis);
            if (weapon.plane.parent !== model.scene) model.scene.add(weapon.plane);
            const texture = paint(model, basis, { x: -left, y: -top });
            return { texture, nozzle: basis.nozzle, joints: basis.joints, step: step.frame, carried };
        },
        finish() {
            if (!disposed && next) atlas.source.update();
        },
        dispose() {
            if (disposed) return;
            disposed = true;
            weapon.dispose();
            for (const model of models.values()) model?.dispose();
            models.clear();
            slots.forEach(s => s.texture.destroy(false));
            atlas.destroy(true);
            renderer.dispose();
            renderer.forceContextLoss();
        },
    };
}
