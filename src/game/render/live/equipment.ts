import { Bone, Group, Mesh, MeshStandardMaterial, ShaderMaterial, Skeleton } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { assetUrl } from '../../../assetUrl';
import type { JetpackId } from '../../build/buildParts';
import type { createFinish } from './finish';
import type { Rig } from './rig';

// Share the static geometry and maps. Colour uniforms and visibility belong to each rig.
let pending: Promise<Group> | undefined;
let users = 0;
async function acquire() {
    users++;
    try {
        pending ??= new GLTFLoader().loadAsync(assetUrl('assets/combat/fitting.glb')).then(gltf => gltf.scene);
        return await pending;
    } catch (error) {
        if (--users === 0) pending = undefined;
        throw error;
    }
}

function release(parts: Group) {
    if (--users) return;
    pending = undefined;
    const materials = new Set<MeshStandardMaterial>();
    parts.traverse(child => {
        if (!(child instanceof Mesh)) return;
        const mesh = child as Mesh;
        mesh.geometry.dispose();
        materials.add(mesh.material as MeshStandardMaterial);
    });
    for (const material of materials) {
        material.dispose();
        material.map?.dispose();
        const image: unknown = material.map?.image;
        if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) image.close();
    }
}

// Convert the Blender mount axes to the bone's local coordinates, retaining the pivot.
function socket(bone: Bone, skeleton: Skeleton, scale: number) {
    const index = skeleton.bones.indexOf(bone);
    if (index < 0) throw Error('Missing socket ' + bone.name);
    const anchor = new Group();
    anchor.quaternion.setFromRotationMatrix(skeleton.boneInverses[index]);
    anchor.scale.setScalar(scale);
    bone.add(anchor);
    return anchor;
}

export async function fitEquipment(
    rig: Rig,
    skeleton: Skeleton,
    finish: ReturnType<typeof createFinish>,
    size: number
) {
    const mount = socket(rig.Pack, skeleton, size);
    const grip = socket(rig.Weapon, skeleton, 1);
    const source = await acquire();
    const materials: ShaderMaterial[] = [];
    for (const item of source.children) {
        const part = item.clone();
        const gun = item.name === 'carbine';
        part.traverse(node => {
            if (!(node instanceof Mesh)) return;
            const material = finish.material(
                node.material as MeshStandardMaterial,
                gun ? 'Carbine' : 'Jetpack',
                0,
                false
            );
            node.material = material;
            materials.push(material);
        });
        (gun ? grip : mount).add(part);
    }
    return {
        mount,
        show(id: JetpackId, preview: boolean) {
            grip.visible = preview;
            let base = true;
            for (const item of mount.children) {
                item.visible = item.name === id;
                if (item.visible) base = false;
            }
            return base;
        },
        dispose() {
            grip.removeFromParent();
            mount.removeFromParent();
            materials.forEach(m => m.dispose());
            release(source);
        },
    };
}
