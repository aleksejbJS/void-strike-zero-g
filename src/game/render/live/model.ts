import {
    AnimationMixer,
    Color,
    MeshStandardMaterial,
    ShaderMaterial,
    SkinnedMesh,
    Object3D,
    Float32BufferAttribute,
    LoopOnce,
    Texture,
    Vector3,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { vertexShader, fragmentShader } from '../../../../art/human-live/light.js';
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
const exhaust: Record<BodyId, number> = { human: 1.18, 'human-female': 1.055, cat: 1.15, toxic: 1.335, robot: 1.15 };

function ink(base: MeshStandardMaterial, accent: Color, flash: Vector3, wounded: { value: boolean }) {
    return new ShaderMaterial({
        vertexColors: true,
        vertexShader,
        fragmentShader,
        defines: { COMBAT: 1 },
        uniforms: {
            pigment: { value: base.color },
            glow: { value: base.emissive.clone().multiplyScalar(base.emissiveIntensity) },
            metal: { value: base.metalness },
            hair: { value: +(base.name === 'mane') },
            gloss: { value: /black|lip|umber|iris|gaze/.test(base.name) ? 0.08 : 1 },
            paintMap: { value: base.map },
            painted: { value: !!base.map },
            edge: { value: 0 },
            accent: { value: accent },
            flash: { value: flash },
            wounded,
        },
    });
}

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

export async function loadModel(id: BodyId) {
    const { scene, animations } = await new GLTFLoader().loadAsync(combatAsset(id));
    const rig = collectBones(scene);
    const mixer = new AnimationMixer(scene);
    const action = mixer.clipAction(animations[0]).setLoop(LoopOnce, 1).play();
    const flash = new Vector3(),
        accent = new Color(),
        plain = new Color(0),
        wounded = { value: false };
    const meshes: SkinnedMesh[] = [];
    const textures = new Set<Texture>();
    scene.traverse((child: Object3D) => {
        if (!(child instanceof SkinnedMesh)) return;
        const node = child as SkinnedMesh;
        const base = node.material as MeshStandardMaterial;
        if (base.map) textures.add(base.map);
        const slot = node.parent?.name ?? '';
        markLeg(node);
        node.material = ink(base, /Jetpack|Pauldron|Kit/.test(slot) ? accent : plain, flash, wounded);
        node.frustumCulled = false;
        meshes.push(node);
    });
    if (!meshes.length) throw Error('Empty combat model ' + id);
    // Sequential draws share the mesh buffers. Restore local transforms even when two
    // fighters sample exactly the same time and the mixer skips constant tracks.
    const saved = Object.values(rig).map(b => ({ b, p: b.position.clone(), q: b.quaternion.clone() }));
    return {
        scene,
        pose(f: FighterFrame, frame: number, team: Team) {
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
            const basis = stanceAt(frame);
            stride(rig, f, frame);
            aim(rig, f, basis);
            flash.setScalar((f.hitFlash ?? 0) * 0.16);
            wounded.value = !!f.oneLeg;
            if (team === Team.BLUE) accent.setRGB(0.05, 0.4, 1.8);
            else if (team === Team.RED) accent.setRGB(1.7, 0.08, 0.05);
            else accent.setRGB(0, 0, 0);
            const nozzle = point(rig.Pack).addScaledVector(axis(rig.Pack), exhaust[id]);
            return { ...basis, nozzle: { x: basis.origin + nozzle.x * basis.scale, y: -nozzle.y * basis.scale } };
        },
        dispose() {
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
