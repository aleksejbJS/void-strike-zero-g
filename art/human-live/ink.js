import * as T from 'three';

import { vertexShader, fragmentShader } from './light.js';

function paint(material, width) {
    return new T.ShaderMaterial({
        vertexColors: true,
        uniforms: {
            hair: {value: material.name === 'mane' ? 1 : 0},
            pigment: {value: material.color},
            glow: {value: material.emissive.clone().multiplyScalar(material.emissiveIntensity)},
            metal: {value: material.metalness},
            gloss: {value: /black|lip|umber|iris|gaze/.test(material.name) ? .08 : 1},
            paintMap: {value: material.map},
            painted: {value: !!material.map},
            edge: {value: width},
        },
        side: width ? T.BackSide : T.FrontSide,
        vertexShader, fragmentShader,
    });
}

export function paintModel(root) {
    const meshes = [];
    root.traverse(node => { if (node.isSkinnedMesh) meshes.push(node); });
    if (!meshes.length) throw Error('Missing deformable meshes');
    for (const mesh of meshes) {
        const base = mesh.material;
        if (!mesh.geometry.hasAttribute('color')) throw Error('Missing contact shading on '+mesh.name);
        mesh.frustumCulled = false;
        mesh.material = paint(base,0);
        const stroke = mesh.clone(false);
        const width = /visage|mane|jeans|arms|cloth/.test(base.name) ? .009 :
            /Portrait|Hair|Gloves|continuous/.test(mesh.parent.name) ? .004 : .011;
        stroke.material = paint(base,width);
        stroke.renderOrder = 1;
        mesh.parent.add(stroke);
    }
}
