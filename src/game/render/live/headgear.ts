import { Bone, Group, Mesh, MeshStandardMaterial, ShaderMaterial, Skeleton } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { assetUrl } from '../../../assetUrl';
import type { BodyId } from '../../build/bodyTypes';
import { HELMETS, VISORS, type FighterBuild } from '../../build/buildParts';
import type { createFinish } from './finish';

export const headgearAsset = (id: BodyId) => assetUrl('assets/combat/head-' + id + '.glb');

// The meshes use the same rest coordinates as their character. Apply the full
// inverse bind transform before parenting the rigid shells to the animated skull.
export async function fitHeadgear(id: BodyId, head: Bone, skeleton: Skeleton, finish: ReturnType<typeof createFinish>) {
    const index = skeleton.bones.indexOf(head);
    if (index < 0) throw Error('Missing head socket on ' + id);
    const { scene } = await new GLTFLoader().loadAsync(headgearAsset(id));
    const originals = new Set<MeshStandardMaterial>();
    const meshes: Mesh[] = [];
    const items = new Map<string, Group | Mesh>();
    for (const piece of scene.children) {
        if (!(piece instanceof Mesh || piece instanceof Group)) continue;
        items.set(piece.name, piece);
        piece.traverse(node => {
            if (!(node instanceof Mesh)) return;
            const source = node.material as MeshStandardMaterial;
            originals.add(source);
            node.material = finish.material(source, piece.name, 0, false);
            meshes.push(node as Mesh);
        });
    }
    function dispose() {
        scene.removeFromParent();
        for (const mesh of meshes) {
            mesh.geometry.dispose();
            (mesh.material as ShaderMaterial).dispose();
        }
        for (const material of originals) {
            material.dispose();
            material.map?.dispose();
            const image: unknown = material.map?.image;
            if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) image.close();
        }
    }
    for (const [slot, ids] of [
        ['helmet', HELMETS],
        ['visor', VISORS],
    ] as const) {
        for (const choice of ids) {
            if (choice !== 'none' && !items.has(slot + '_' + choice)) {
                dispose();
                throw Error('Missing ' + choice + ' on ' + id);
            }
        }
    }
    scene.matrixAutoUpdate = false;
    scene.matrix.copy(skeleton.boneInverses[index]);
    scene.visible = false;
    head.add(scene);
    return {
        show(build: FighterBuild, packOnly: boolean) {
            scene.visible = !packOnly && (build.helmet !== 'none' || build.visor !== 'none');
            for (const [key, object] of items) {
                object.visible = key === 'helmet_' + build.helmet || key === 'visor_' + build.visor;
            }
        },
        dispose,
    };
}

// A combat rig can be shared by several players. Load its kit at most once,
// even when the first fighter is bareheaded and another equips a visor later.
export function headgearForRig(load: () => ReturnType<typeof fitHeadgear>) {
    let kit: Awaited<ReturnType<typeof fitHeadgear>> | undefined;
    let pending: Promise<void> | undefined;
    let disposed = false;
    function prepare() {
        pending ??= load()
            .then(result => {
                if (disposed) result.dispose();
                else kit = result;
            })
            .catch(error => {
                console.error('Unable to load 3D headgear. Keeping the original head.', error);
            });
        return pending;
    }
    return {
        prepare,
        show(build: FighterBuild, packOnly: boolean) {
            if (!pending && (build.helmet !== 'none' || build.visor !== 'none')) void prepare();
            kit?.show(build, packOnly);
            return !!kit;
        },
        dispose() {
            disposed = true;
            kit?.dispose();
        },
    };
}
