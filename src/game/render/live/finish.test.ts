import { readFileSync } from 'node:fs';
import { Color, MeshStandardMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { Team } from '../../../types';
import { JETPACKS, PATTERNS } from '../../build/buildParts';
import { presetBuild } from '../../build/buildPresets';
import { BODY_PRESETS } from '../../build/characterBases';
import { lookFromSetup } from '../fighter/fighterLook';
import { createFinish, paintZone } from './finish';

describe('3D fitting', () => {
    it('ships a carbine and a named attachment for each alternative pack', () => {
        const bytes = readFileSync('public/assets/combat/fitting.glb');
        const file = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12))) as {
            nodes: { name: string }[];
            scenes: { nodes: number[] }[];
        };
        const items = file.scenes[0].nodes.map(index => file.nodes[index].name);
        expect(items.sort()).toEqual(['carbine', ...JETPACKS.filter(id => id !== 'pack')].sort());
    });

    it('keeps eyes, optics, trim and pack hardware in the original paint', () => {
        for (const name of ['gaze', 'optic', 'irisGold']) expect(paintZone('Portrait', name, 1)).toBe('plain');
        expect(paintZone('Kit', 'brass', 1)).toBe('plain');
        expect(paintZone('Jetpack', 'iron', 1)).toBe('plain');
        expect(paintZone('Body', 'flight', 1)).toBe('torso');
        expect(paintZone('Body', 'flight', 3)).toBe('arm');
    });

    for (const preset of BODY_PRESETS) {
        it(preset.name + ' resets all tints and markings between consecutive draws', () => {
            const finish = createFinish(preset.body);
            const look = lookFromSetup(preset.palette, presetBuild(preset.id));
            const parts = [
                ['Portrait', 'skin'],
                ['Kit', 'ivory'],
                ['Motors', 'red'],
                ['Feet', 'hide'],
                ['Jetpack', 'red'],
            ].map(([slot, name]) => finish.material(new MeshStandardMaterial({ name }), slot));
            const colors = [0x1183af, 0xefa821, 0x0dcfee, 0xaaded2, 0xbaf367];
            const [head, torso, arm, leg, jet] = colors;
            for (const [index, pattern] of PATTERNS.entries()) {
                const build = { ...look.build, pattern };
                finish.update({ ...look, head, torso, arm, leg, jet, build, pattern: 0x144abe }, Team.BLUE);
                expect(parts.map(part => (part.uniforms.dye.value as Color).getHex())).toEqual(colors);
                expect(parts[1].uniforms.pattern.value).toBe(index);
                expect(parts[1].uniforms.marking.value).toEqual(new Color(0x144abe));
            }
            finish.update(look, Team.NONE);
            expect(parts[1].uniforms.pattern.value).toBe(0);
            expect(parts[1].uniforms.accent.value).toEqual(new Color(0));
            for (const part of parts) {
                expect(part.uniforms.dye.value).toEqual(new Color(-1, -1, -1));
                part.dispose();
            }
        });
    }
});
