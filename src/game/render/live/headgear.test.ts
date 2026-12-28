import { readFileSync } from 'node:fs';
import { Bone, Color, Group, MeshStandardMaterial, Skeleton } from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it, vi } from 'vitest';
import { Team } from '../../../types';
import { HELMETS, VISORS } from '../../build/buildParts';
import { presetBuild } from '../../build/buildPresets';
import { BODY_PRESETS } from '../../build/characterBases';
import { lookFromSetup } from '../fighter/fighterLook';
import { createFinish, paintZone } from './finish';
import { headgearAsset, fitHeadgear, headgearForRig } from './headgear';

const parts = [...HELMETS.slice(1).map(id => 'helmet_' + id), ...VISORS.slice(1).map(id => 'visor_' + id)];

interface Kit {
    nodes: { name: string; mesh: number }[];
    meshes: { primitives: { attributes: { POSITION: number }; material: number }[] }[];
    materials: { name: string }[];
    accessors: { min: number[]; max: number[] }[];
}

describe('3D headgear', () => {
    for (const preset of BODY_PRESETS) {
        it(preset.name + ' ships one fitted model for each head option', () => {
            const bytes = readFileSync('public/' + headgearAsset(preset.body).replace(/^\.?\//, ''));
            const kit = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12))) as Kit;
            expect(kit.nodes.map(n => n.name).sort()).toEqual([...parts].sort());
            for (const node of kit.nodes) {
                const mesh = kit.meshes[node.mesh];
                const paints = mesh.primitives.map(p => kit.materials[p.material].name);
                if (node.name.startsWith('visor_')) expect(paints).toContain('lens');
                if (node.name === 'helmet_dome') {
                    const identity = {
                        human: 'sunlamp',
                        'human-female': 'bubble',
                        robot: 'sunlamp',
                        cat: 'turquoise',
                        toxic: 'reef',
                    };
                    expect(paints).toContain(identity[preset.body]);
                }
                for (const primitive of mesh.primitives) {
                    const { min, max } = kit.accessors[primitive.attributes.POSITION];
                    // Export at the sculpt's actual head, before spacing objects out for Blender inspection.
                    expect(min[1]).toBeGreaterThan(3);
                    expect(max[1]).toBeLessThan(5.2);
                    expect(Math.max(-min[0], max[0])).toBeLessThan(1.2);
                }
            }
        });
    }

    it('updates both slots independently and clears them for pack-only tiles and the next fighter', async () => {
        const scene = new Group();
        for (const name of parts) {
            const child = new Group();
            child.name = name;
            scene.add(child);
        }
        const loader = vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockResolvedValueOnce({ scene } as GLTF);
        const head = new Bone();
        head.position.y = 3.7;
        head.updateMatrixWorld();
        const rig = new Skeleton([head]);
        try {
            const gear = await fitHeadgear('human', head, rig, createFinish('human'));
            head.position.y = 1.7;
            head.updateMatrixWorld(true);
            expect(scene.matrixWorld.elements[13]).toBeCloseTo(-2);
            const base = presetBuild('base-human');
            for (const helmet of HELMETS) {
                for (const visor of VISORS) {
                    gear.show({ ...base, helmet, visor }, false);
                    const visible = scene.children.filter(n => n.visible).map(n => n.name);
                    expect(visible).toEqual(parts.filter(n => n === 'helmet_' + helmet || n === 'visor_' + visor));
                }
            }
            gear.show({ ...base, helmet: 'round', visor: 'eyes' }, true);
            expect(scene.visible).toBe(false);
            gear.show(base, false);
            expect(scene.visible).toBe(false);
            gear.dispose();
            expect(scene.parent).toBeNull();
        } finally {
            loader.mockRestore();
            rig.dispose();
        }
    });

    it('defers unused kits and releases a late download after the match exits', async () => {
        const gear = { show: vi.fn(), dispose: vi.fn() };
        const load = vi.fn(() => Promise.resolve(gear));
        const rig = headgearForRig(load);
        const base = presetBuild('base-human');
        rig.show(base, false);
        expect(load).not.toHaveBeenCalled();
        rig.show({ ...base, visor: 'strip' }, false);
        rig.show({ ...base, helmet: 'dome' }, false);
        rig.dispose();
        await rig.prepare();
        expect(load).toHaveBeenCalledTimes(1);
        expect(gear.dispose).toHaveBeenCalledTimes(1);
        expect(gear.show).not.toHaveBeenCalled();
    });

    it('restores hair and changes lens tint without recolouring the hardware', () => {
        const finish = createFinish('human-female');
        const look = lookFromSetup(BODY_PRESETS[1].palette, presetBuild('base-female'));
        const lens = finish.material(new MeshStandardMaterial({ name: 'lens' }), 'visor_glass', 0, false);
        const hair = finish.material(new MeshStandardMaterial({ name: 'mane' }), '02 Hair');
        finish.update({ ...look, visor: 0xff1155, build: { ...look.build, helmet: 'box', visor: 'glass' } }, Team.NONE);
        expect(lens.uniforms.dye.value).toEqual(new Color(0xff1155));
        expect(hair.uniforms.helmetOn.value).toBe(true);
        expect(paintZone('visor_glass', 'brass', 0)).toEqual('plain');
        finish.update(look, Team.NONE);
        expect(hair.uniforms.helmetOn.value).toBe(false);
        hair.dispose();
        lens.dispose();
    });

    it('keeps the eye finish independent of the jaw across all illustrated combinations', () => {
        const preset = BODY_PRESETS.find(p => p.body === 'robot');
        if (!preset) throw Error('Missing Robot preset');
        const finish = createFinish('robot');
        const base = presetBuild(preset.id);
        const lens = finish.material(new MeshStandardMaterial({ name: 'lens' }), 'visor_glass', 0, false);
        for (const visor of VISORS.slice(1)) {
            const expected = {
                none: 0,
                strip: 0xff9504,
                glass: 0x07dfe9,
                slit: 0xffad00,
                t: 0xff2307,
                eyes: 0x7fd3ff,
            };
            for (const helmet of HELMETS) {
                const build = { ...base, helmet, visor };
                finish.update(lookFromSetup(preset.palette, build), Team.NONE);
                expect(lens.uniforms.dye.value).toEqual(new Color(expected[visor]));
                finish.update(lookFromSetup(preset.palette, { ...build, visorColor: '#22c55e' }), Team.NONE);
                expect(lens.uniforms.dye.value).toEqual(new Color(0x22c55e));
            }
        }
        lens.dispose();
    });
});
