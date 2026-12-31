import { Container, Texture, Rectangle } from 'pixi.js';
import { OrthographicCamera, WebGLRenderer } from 'three';
import type { BodyId } from '../../build/bodyTypes';
import type { FighterFrame } from '../fighter/fighterView';
import type { Team } from '../../../types';
import { HeldWeapon } from './aim';
import { loadModel } from './model';
import { carryWeapon, transition, Step } from './stride';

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
        return { texture, x, y: columns * h - y - h };
    });
    const models = new Map<BodyId, Model | null>();
    const loading = new Map<BodyId, Promise<void>>();
    const steps = new WeakMap<Container, Step>();
    const weapon = new HeldWeapon();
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

    return {
        /** Settles when these models are loaded or have failed (a failed one stays illustrated). */
        async preload(ids: BodyId[]) {
            ids.forEach(request);
            await Promise.all(ids.map(id => loading.get(id) ?? Promise.resolve()));
        },
        begin() {
            next = 0;
        },
        draw(owner: Container, id: BodyId, f: FighterFrame, now: number, team: Team) {
            const model = request(id);
            if (!model || !f.weapon?.source.resource || next >= slots.length || renderer.getContext().isContextLost())
                return;
            const step = transition(steps.get(owner), f.pose.state, now);
            steps.set(owner, step);
            const carried = carryWeapon(f, step.frame);
            const basis = model.pose(carried, step.frame, team);
            const { origin, scale } = basis;
            camera.left = (-left - origin) / scale;
            camera.right = (width - left - origin) / scale;
            camera.top = top / scale;
            camera.bottom = (top - height) / scale;
            camera.updateProjectionMatrix();
            weapon.fit(carried, basis);
            if (weapon.plane.parent !== model.scene) model.scene.add(weapon.plane);
            const slot = slots[next++];
            renderer.setViewport(slot.x, slot.y, w, h);
            renderer.setScissor(slot.x, slot.y, w, h);
            renderer.render(model.scene, camera);
            return { texture: slot.texture, nozzle: basis.nozzle, joints: basis.joints, step: step.frame, carried };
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
