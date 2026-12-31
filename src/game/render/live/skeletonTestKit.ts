// The real combat skeletons for tests: the bones and the stance clip of a GLB, without its meshes and textures.

import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createMockPlayer, createMockState } from '../../../test/mocks';
import { GameMode, Team } from '../../../types';
import type { Entity } from '../../../types';
import type { BodyId } from '../../build/bodyTypes';
import { presetBuild } from '../../build/buildPresets';
import { FighterAnimator } from '../fighter/fighterAnimator';

interface GlbJson {
    nodes: { mesh?: number; skin?: number }[];
    meshes?: unknown; materials?: unknown; textures?: unknown; images?: unknown;
}
const HEADER = 12, CHUNK_HEADER = 8;

export const loadSkeleton = async (id: BodyId) => {
    const file = id === 'human-female' ? 'female' : id;
    const bytes = readFileSync(`public/assets/combat/${file}.glb`);
    const jsonLength = bytes.readUInt32LE(HEADER);
    const start = HEADER + CHUNK_HEADER;
    const json = JSON.parse(bytes.toString('utf8', start, start + jsonLength)) as GlbJson;
    for (const node of json.nodes) { delete node.mesh; delete node.skin; } // json.skins still marks the bones
    delete json.meshes; delete json.materials; delete json.textures; delete json.images;
    let text = Buffer.from(JSON.stringify(json));
    text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, ' ')]);
    const rest = bytes.subarray(start + jsonLength);
    const head = Buffer.from(bytes.subarray(0, start));
    head.writeUInt32LE(start + text.length + rest.length, 8);
    head.writeUInt32LE(text.length, HEADER);
    const glb = new Uint8Array(Buffer.concat([head, text, rest])).buffer;
    const { scene, animations } = await new GLTFLoader().parseAsync(glb, '');
    return { scene, animations };
};

/** What the game asks the 3D stage to draw for a fighter of this body, standing and aiming ahead unless `extra` says otherwise. */
export const frameFor = (id: BodyId, extra: Partial<Entity> = {}, aim = 0) => {
    const p = Object.assign(createMockPlayer('shown', Team.NONE), { isGrounded: true, build: { ...presetBuild('base-human'), body: id } }, extra);
    return new FighterAnimator().frame(p, aim, 2000, {}, createMockState(GameMode.DEATHMATCH));
};
