import { OrthographicCamera, Vector3, WebGLRenderer } from 'three';
import type { BodyId } from '../../../game/build/bodyTypes';
import { SLOTS, Slot } from '../../../game/build/buildParts';
import { lookFromSetup } from '../../../game/render/fighter/fighterLook';
import { loadModel } from '../../../game/render/live/model';
import type { TabId } from '../builder/builderSlots';
import type { CharacterLook } from '../characterArt';
import { attachPlumes } from './plumes';

export type Pictures = Partial<Record<Slot, Record<string, string>>>;
// Zero yaw is the combat profile. Positive yaw brings the face toward the camera.
const home = 0.24;
const maxYaw = (18 * Math.PI) / 180;

export async function fittingStage(host: HTMLElement, id: BodyId, first: CharacterLook, firstTab: TabId) {
    const model = await loadModel(id);
    const plumes = attachPlumes(model.mount);
    function release() {
        plumes.dispose();
        model.dispose();
    }
    const create = () => {
        try {
            return new WebGLRenderer({ antialias: true, alpha: true });
        } catch (error) {
            release();
            throw error;
        }
    };
    const renderer = create();
    const canvas = renderer.domElement;
    canvas.dataset.fighter = id;
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    host.appendChild(canvas);
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const focusHead = new Vector3();
    let look = first,
        tab = firstTab,
        angle = home,
        zoom = false;
    let current = 0,
        raf = 0,
        closed = false;
    function frame(yaw: number, center: number, height: number, aspect: number, x = 0, elevation = 0.65) {
        camera.position.set(x + Math.sin(yaw) * 12, center + elevation, Math.cos(yaw) * 12);
        camera.lookAt(x, center, 0);
        camera.left = -height * aspect * 0.5;
        camera.right = -camera.left;
        camera.top = height * 0.5;
        camera.bottom = -camera.top;
        camera.updateProjectionMatrix();
        renderer.render(model.scene, camera);
    }
    function draw(time = performance.now()) {
        if (closed || !canvas.width || !canvas.height) return;
        const t = reduced ? 0 : time * 0.001;
        const ratio = canvas.width / canvas.height;
        model.preview(lookFromSetup(look, look.build), t);
        plumes.update(look.build, t, tab === 'jetpack');
        renderer.setViewport(0, 0, canvas.width, canvas.height);
        // Keep tall crests and the stock aerial inside the frame.
        const margin = id === 'toxic' ? 0.28 : id === 'robot' ? 0.12 : 0;
        if (zoom && tab === 'head') {
            const head = model.head.getWorldPosition(focusHead);
            const x = head.x + (id === 'human-female' ? -0.21 : id === 'cat' ? -0.1 : 0.05);
            const height = id === 'robot' ? 1.94 : id === 'toxic' ? 2.36 : 2.16;
            frame(angle, head.y + (id.startsWith('human') ? 0.39 : 0.49), Math.max(height, 2.62 / ratio), ratio, x);
        } else {
            const height = zoom ? 3.18 : Math.max(5.04 + margin, 4.35 / ratio);
            frame(angle, zoom ? 3.2 + margin : 2.37 + margin / 2, height, ratio, zoom ? 0.17 : 0.06);
        }
    }
    function animate(time: number) {
        if (time - current > 32) {
            draw(time);
            current = time;
        }
        raf = requestAnimationFrame(animate);
    }
    function size() {
        const scale = Math.min(2, window.devicePixelRatio || 1);
        renderer.setSize(Math.max(1, host.clientWidth * scale), Math.max(1, host.clientHeight * scale), false);
        draw();
    }
    const watcher = new ResizeObserver(size);
    watcher.observe(host);
    size();
    if (!reduced) raf = requestAnimationFrame(animate);
    return {
        update(next: CharacterLook, section: TabId) {
            look = next;
            tab = section;
            draw();
        },
        rotate(delta: number) {
            angle = Math.min(maxYaw, Math.max(0, angle + delta));
            draw();
        },
        reset() {
            angle = home;
            zoom = false;
            draw();
        },
        focus(close: boolean) {
            zoom = close;
            draw();
        },
        // Use the same context and rig for the option tiles. Restore the main view before the browser paints.
        pictures(): Pictures {
            if (closed) return {};
            const out: Pictures = {};
            const tile = document.createElement('canvas');
            const side = Math.min(144, canvas.width, canvas.height);
            tile.width = tile.height = side;
            const ctx = tile.getContext('2d');
            if (!ctx) throw Error('Missing tile canvas context');
            const slots: Slot[] =
                tab === 'jetpack'
                    ? ['jetpack', 'flame']
                    : tab === 'body'
                      ? ['pattern']
                      : tab === 'head'
                        ? ['helmet', 'visor']
                        : [];
            renderer.setViewport(0, 0, side, side);
            try {
                for (const slot of slots) {
                    const pictures: Record<string, string> = {};
                    for (const choice of SLOTS[slot]) {
                        const build = { ...look.build, [slot]: choice };
                        model.preview(lookFromSetup(look, build), 0, slot === 'jetpack' || slot === 'flame');
                        plumes.update(build, 0, slot === 'flame');
                        if (slot === 'helmet' || slot === 'visor') {
                            const head = model.head.getWorldPosition(new Vector3());
                            frame(
                                maxYaw,
                                head.y + (id.startsWith('human') ? 0.41 : 0.54),
                                id === 'robot' ? 1.65 : id.startsWith('human') ? 1.8 : 2.14,
                                1,
                                head.x + 0.05
                            );
                        } else if (slot === 'pattern') {
                            frame(maxYaw, 2.8, 2.08, 1, 0.1);
                        } else {
                            // Only the equipment is visible. Centre the tile on this rig's sliding mount.
                            const flame = slot === 'flame';
                            const center = model.mount.localToWorld(new Vector3(-0.1, flame ? -1.14 : -0.51, 0));
                            const width = flame ? 2.25 : choice === 'wings' ? 2.78 : 1.65;
                            frame(-1.85, center.y, width * model.mount.scale.x, 1, center.x);
                        }
                        ctx.clearRect(0, 0, side, side);
                        ctx.drawImage(canvas, 0, canvas.height - side, side, side, 0, 0, side, side);
                        pictures[choice] = tile.toDataURL();
                    }
                    out[slot] = pictures;
                }
            } finally {
                draw();
            }
            return out;
        },
        dispose() {
            closed = true;
            cancelAnimationFrame(raf);
            watcher.disconnect();
            release();
            renderer.dispose();
            renderer.forceContextLoss();
            canvas.remove();
        },
    };
}
