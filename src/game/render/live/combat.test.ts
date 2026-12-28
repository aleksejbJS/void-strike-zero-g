import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createMockPlayer, createMockState } from '../../../test/mocks';
import { GameMode, Team, WeaponType } from '../../../types';
import { BODY_IDS } from '../../build/bodyTypes';
import { FighterAnimator } from '../fighter/fighterAnimator';
import { muzzlePoint } from '../fighter/muzzleFlash';
import { combatAsset } from './model';
import { hinge } from './rig';
import { carryWeapon, stanceAt, transition } from './stride';
import { weaponPoint } from './aim';

interface CombatFile {
    skins: { joints: number[] }[];
    nodes: { name: string }[];
    meshes: { name: string }[];
    animations: { channels: unknown[] }[];
}

describe('live combat exports', () => {
    it.each(BODY_IDS)('%s keeps a separate skeleton, sliding pack and two grips', id => {
        const bytes = readFileSync('public/' + combatAsset(id).replace(/^\.?\//, ''));
        expect(bytes.toString('ascii', 0, 4)).toBe('glTF');
        const json = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12))) as CombatFile;
        const names = json.skins[0].joints.map((i: number) => json.nodes[i].name.replaceAll('.', ''));
        expect(names).toContain('Pack');
        expect(names).toEqual(expect.arrayContaining(['Head', 'PalmR', 'PalmL', 'ThighL', 'FootR']));
        expect(json.animations[0].channels.length).toBeGreaterThan(10);
        expect(json.meshes.some((mesh: { name: string }) => mesh.name.endsWith('Carbine'))).toBe(false);
        if (id === 'robot') {
            const parts = json.nodes.map(node => node.name);
            expect(parts).toEqual(expect.arrayContaining(['StockOptics', 'StockJaw', 'Antenna']));
        }
    });

    it('can reverse a drop before the fighter reaches the floor', () => {
        const idle = transition(undefined, 'idle', 0);
        const mid = transition(idle, 'prone', 120);
        expect(mid.frame).toBeGreaterThan(44);
        expect(mid.frame).toBeLessThan(105);
        expect(transition(mid, 'crouch', 200).frame).toBe(44);
        expect(transition(mid, 'idle', 320).frame).toBe(1);
        expect(transition(undefined, 'prone', 20).frame).toBe(105);
    });

    it('keeps the gun with the body on recovery, leaving the firing pose untouched', () => {
        const player = createMockPlayer('rising', Team.NONE);
        player.isGrounded = true;
        const f = new FighterAnimator().frame(player, 0, 1000, {}, createMockState(GameMode.DEATHMATCH));
        const standing = f.pose.gunTopLeft.y;
        expect(carryWeapon(f, 105).pose.gunTopLeft.y).toBeCloseTo(standing + 33);
        expect(carryWeapon(f, 44).pose.gunTopLeft.y).toBeCloseTo(standing + 21);
        expect(carryWeapon(f, 1)).toBe(f);
        expect(f.pose.gunTopLeft.y).toBe(standing);
    });

    it('keeps thigh and calf lengths under a bent knee', () => {
        const hip = new Vector3(0.1, 1.7, -0.3),
            ankle = new Vector3(-0.25, 0.25, -0.3);
        const knee = hinge(hip, ankle, new Vector3(1, 0, 0), 0.9, 0.85);
        expect(knee.x).toBeGreaterThan(hip.x);
        expect(knee.distanceTo(hip)).toBeCloseTo(0.9);
        expect(knee.distanceTo(ankle)).toBeCloseTo(0.85);
    });

    it.each(Object.values(WeaponType))('projects %s on its original muzzle line', type => {
        const player = createMockPlayer('aim', Team.NONE);
        const game = createMockState(GameMode.DEATHMATCH);
        player.weapon.type = type;
        player.isGrounded = true;
        for (const key of [1, 44, 105]) {
            player.isCrouching = key === 44;
            player.isProne = key === 105;
            const basis = stanceAt(key);
            for (const angle of [-0.5, 0.1, Math.PI - 0.3]) {
                const f = new FighterAnimator().frame(player, angle, 2000, {}, game);
                const muzzle = muzzlePoint(f.pose, f.grip);
                const tip = weaponPoint(f, basis, f.grip.length + 2, f.grip.axisY);
                expect((tip.x * basis.scale + basis.origin) * f.facing).toBeCloseTo(muzzle.x * f.facing);
                expect(-tip.y * basis.scale).toBeCloseTo(muzzle.y);
            }
        }
    });
});
