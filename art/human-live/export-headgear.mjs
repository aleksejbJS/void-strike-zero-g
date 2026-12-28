// Publish lightweight copies of a complete Blender export, keeping every anchor in rest space.
import { NodeIO } from '@gltf-transform/core';
import { KHRMeshQuantization } from '@gltf-transform/extensions';
import { prune, quantize, simplify, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { writeFile } from 'node:fs/promises';

const out = fileURLToPath(new URL('../../public/assets/combat/', import.meta.url));
const input = process.argv[2];
if (!input || resolve(input) === resolve(out))
    throw Error('Provide a separate directory of full-size Blender exports.');
const io = new NodeIO().registerExtensions([KHRMeshQuantization]);
const kits = [];
await MeshoptSimplifier.ready;
for (const name of ['human', 'human-female', 'robot', 'toxic', 'cat']) {
    const file = 'head-' + name + '.glb';
    const document = await io.read(join(input, file));
    const meshes = document.getRoot().listMeshes();
    if (meshes.length !== 9) throw Error('Incomplete head kit ' + name);
    const triangles = () =>
        meshes.flatMap(m => m.listPrimitives()).reduce((n, p) => n + p.getIndices().getCount() / 3, 0);
    const before = triangles();
    // Positions must stay in the rig's space. The surface shader reads them before skinning.
    await document.transform(
        weld(),
        simplify({ simplifier: MeshoptSimplifier, ratio: 0.39, error: 0.003 }),
        quantize({
            pattern: /^(NORMAL|TEXCOORD_0|COLOR_0)$/,
            quantizeNormal: 8,
            quantizeTexcoord: 14,
            quantizeColor: 8,
        }),
        prune()
    );
    for (const mesh of meshes) {
        if (!mesh.listPrimitives().length) throw Error('Empty accessory in ' + name);
        for (const primitive of mesh.listPrimitives()) {
            if (!primitive.getAttribute('COLOR_0')) throw Error('Contact shadow missing from ' + file);
        }
    }
    const bytes = await io.writeBinary(document);
    console.log(file, before, 'to', triangles(), 'triangles,', bytes.length, 'bytes');
    kits.push({ file, bytes });
}
for (const { file, bytes } of kits) await writeFile(join(out, file), bytes);
