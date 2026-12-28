// Build lighter, independently skinned combat copies without modifying the source studies.
import { NodeIO } from '@gltf-transform/core';
import { prune, resample, simplify, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const path = name => fileURLToPath(new URL(name, import.meta.url));
const out = path('../../public/assets/combat/');
await mkdir(out, { recursive: true });
const io = new NodeIO();
await MeshoptSimplifier.ready;
const roster = ['Human', 'female', 'robot', 'toxic', 'cat'];
const requested = process.argv.slice(2);
for (const name of requested.length ? requested : roster) {
    if (!roster.includes(name)) throw Error('Unknown fighter ' + name);
    const source = path((name === 'Human' ? '' : 'roster/') + name + '.glb');
    const doc = await io.read(source);
    const root = doc.getRoot();
    const carbine = root.listNodes().find(n => n.getName().endsWith('Carbine'));
    if (!carbine?.getMesh()) throw Error('Missing demonstration weapon on ' + name);
    carbine.dispose();
    await doc.transform(
        prune(),
        resample(),
        weld(),
        simplify({ simplifier: MeshoptSimplifier, ratio: 0.32, error: 0.012 }),
        prune()
    );
    for (const texture of root.listTextures()) {
        const bytes = await sharp(texture.getImage())
            .resize(384, 384, { fit: 'inside', withoutEnlargement: true })
            .removeAlpha()
            .jpeg({ quality: 90, chromaSubsampling: '4:4:4' })
            .toBuffer();
        texture.setImage(bytes).setMimeType('image/jpeg');
    }
    const count = root
        .listMeshes()
        .flatMap(m => m.listPrimitives())
        .reduce((n, p) => n + p.getIndices().getCount() / 3, 0);
    console.log(name, count, 'triangles');
    await io.write(out + name.toLowerCase() + '.glb', doc);
}
