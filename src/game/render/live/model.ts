import {
    AnimationMixer,
    MeshStandardMaterial,
    ShaderMaterial,
    SkinnedMesh,
    Object3D,
    Float32BufferAttribute,
    LoopOnce,
    Texture,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createFinish } from './finish';
import { fitHeadgear, headgearForRig } from './headgear';
import { fitEquipment } from './equipment';
import type { FighterLook } from '../fighter/fighterLook';
import { assetUrl } from '../../../assetUrl';
import { Team } from '../../../types';
import type { BodyId } from '../../build/bodyTypes';
import type { FighterFrame } from '../fighter/fighterView';
import { axis, collectBones, point } from './rig';
import { aim } from './aim';
import { stanceAt, stride } from './stride';

export const combatAsset = (id: BodyId) =>
    assetUrl('assets/combat/' + (id === 'human-female' ? 'female' : id) + '.glb');
// Distance from the sliding valve pivot to the bell rims, in Blender units.
const exhaust: Record<BodyId, number> = {
    human: 1.18,
    'human-female': 1.055,
    cat: 1.15,
    toxic: 1.335,
    robot: 1.15,
};

// Mask the back leg by skin weights, including the boot, cuff and kneepad.
function markLeg(mesh: SkinnedMesh) {
    const bones = mesh.skeleton.bones.map(b => /^(Thigh|Calf|Foot|Knee|Cuff)R$/.test(b.name));
    const { skinIndex, skinWeight } = mesh.geometry.attributes;
    const weights = new Float32Array(skinIndex.count);
    for (let v = 0; v < weights.length; v++) {
        for (let i = 0; i < 4; i++) {
            if (bones[skinIndex.getComponent(v, i)]) weights[v] += skinWeight.getComponent(v, i);
        }
    }
    mesh.geometry.setAttribute('rearWeight', new Float32BufferAttribute(weights, 1));
}

export async function loadModel(id: BodyId, mode: 'fitting' | 'combat' = 'fitting') {
    const { scene, animations } = await new GLTFLoader().loadAsync(combatAsset(id));
    const rig = collectBones(scene);
    const mixer = new AnimationMixer(scene);
    const action = mixer.clipAction(animations[0]).setLoop(LoopOnce, 1).play();
    const finish = createFinish(id);
    const stock: SkinnedMesh[] = [];
    const originals: { mesh: SkinnedMesh; slot: string }[] = [];
    const meshes: SkinnedMesh[] = [];
    const textures = new Set<Texture>();
    scene.traverse((child: Object3D) => {
        if (!(child instanceof SkinnedMesh)) return;
        const node = child as SkinnedMesh;
        const base = node.material as MeshStandardMaterial;
        if (base.map) textures.add(base.map);
        const slot = (node.parent?.name ?? '') + ' ' + node.name;
        if (
            (id === 'toxic' && slot.includes('Crest')) ||
            (id === 'robot' && /Antenna|StockOptics|StockJaw/.test(slot))
        ) {
            originals.push({ mesh: node, slot });
        }
        markLeg(node);
        if (slot.includes('Jetpack')) stock.push(node);
        if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
        const bounds = node.geometry.boundingBox;
        node.material = finish.material(base, slot, bounds ? bounds.max.z - bounds.min.z : 0);
        node.frustumCulled = false;
        meshes.push(node);
    });
    if (!meshes.length) throw Error('Empty combat model ' + id);
    const body = meshes.filter(mesh => !stock.includes(mesh));
    const equipment = await fitEquipment(rig, meshes[0].skeleton, finish, exhaust[id] / 1.18);
    const headgear = headgearForRig(() => fitHeadgear(id, rig.Head, meshes[0].skeleton, finish));
    if (mode !== 'combat') await headgear.prepare();
    function wear(look: FighterLook, team: Team, preview: boolean, hit = 0, injured = false, packOnly = false) {
        const hasGear = headgear.show(look.build, packOnly);
        finish.update(look, team, hit, injured, hasGear);
        const jaw = hasGear && look.build.helmet !== 'none';
        const eyes = hasGear && look.build.visor !== 'none';
        for (const { mesh, slot } of originals) {
            const replaced = slot.includes('StockOptics') ? eyes : slot.includes('Antenna') ? eyes || jaw : jaw;
            mesh.visible = !packOnly && !replaced;
        }
        const base = equipment.show(look.build.jetpack, preview);
        stock.forEach(mesh => {
            mesh.visible = base;
        });
    }
    // Sequential draws share the mesh buffers. Restore local transforms even when two
    // fighters sample exactly the same time and the mixer skips constant tracks.
    const saved = Object.values(rig).map(b => ({
        b,
        p: b.position.clone(),
        q: b.quaternion.clone(),
    }));
    function sample(frame: number) {
        for (const { b, p, q } of saved) {
            b.position.copy(p);
            b.quaternion.copy(q);
        }
        action.paused = false;
        mixer.setTime((frame - 1) / 30);
        for (const { b, p, q } of saved) {
            p.copy(b.position);
            q.copy(b.quaternion);
        }
        scene.updateMatrixWorld(true);
    }
    return {
        scene,
        head: rig.Head,
        mount: equipment.mount,
        preview(look: FighterLook, t: number, packOnly = false) {
            sample(7 + 5 * Math.sin(t * 1.6));
            for (const mesh of body) mesh.visible = !packOnly;
            wear(look, Team.NONE, !packOnly, 0, false, packOnly);
        },
        pose(f: FighterFrame, frame: number, team: Team) {
            sample(frame);
            const basis = stanceAt(frame);
            stride(rig, f, frame);
            aim(rig, f, basis);
            wear(f.look, team, false, f.hitFlash, f.oneLeg);
            const nozzle = point(rig.Pack).addScaledVector(axis(rig.Pack), exhaust[id]);
            return {
                ...basis,
                nozzle: { x: basis.origin + nozzle.x * basis.scale, y: -nozzle.y * basis.scale },
            };
        },
        dispose() {
            headgear.dispose();
            equipment.dispose();
            mixer.stopAllAction();
            mixer.uncacheRoot(scene);
            for (const mesh of meshes) {
                mesh.geometry.dispose();
                (mesh.material as ShaderMaterial).dispose();
            }
            new Set(meshes.map(m => m.skeleton)).forEach(s => s.dispose());
            for (const texture of textures) {
                texture.dispose();
                const image: unknown = texture.image;
                if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) image.close();
            }
        },
    };
}
