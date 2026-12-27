import { Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Texture, Vector3 } from 'three';
import type { FighterFrame } from '../fighter/fighterView';
import { axis, bend, hinge, moveWorld, normal, point, Rig, rotateWorld } from './rig';
import type { stanceAt } from './stride';

type Basis = ReturnType<typeof stanceAt>;

// Project the same coordinates used by the muzzle flash, magazine and flame stream.
export function weaponPoint(f: FighterFrame, basis: Basis, x: number, y: number) {
    const { gunAngle: angle, gunTopLeft: corner } = f.pose;
    const c = Math.cos(angle),
        s = Math.sin(angle);
    // Swing the stock out in front of the cheek when raising the barrel.
    const depth = 0.34 + 0.55 * Math.min(1, Math.max(0, -s * 2.8));
    return new Vector3(
        (corner.x + c * x - s * y - basis.origin) / basis.scale,
        -(corner.y + s * x + c * y) / basis.scale,
        depth
    );
}

export class HeldWeapon {
    private readonly maps = new Map<unknown, Texture>();
    readonly plane = new Mesh(new PlaneGeometry(), new MeshBasicMaterial({ alphaTest: 0.38 }));

    fit(f: FighterFrame, basis: Basis) {
        const image = f.weapon?.source.resource as TexImageSource | undefined;
        if (!image) throw Error('Missing held weapon image');
        let map = this.maps.get(image);
        if (!map) {
            map = new Texture(image);
            map.colorSpace = SRGBColorSpace;
            map.needsUpdate = true;
            this.maps.set(image, map);
        }
        const { length, height } = f.grip;
        this.plane.material.map = map;
        this.plane.position.copy(weaponPoint(f, basis, length / 2, height / 2));
        this.plane.scale.set(length / basis.scale, height / basis.scale, 1);
        this.plane.rotation.z = -f.pose.gunAngle;
        this.plane.visible = !f.flipAngle;
    }

    dispose() {
        this.plane.geometry.dispose();
        this.plane.material.dispose();
        this.maps.forEach(map => map.dispose());
        this.maps.clear();
    }
}

export function aim(rig: Rig, f: FighterFrame, basis: Basis) {
    const angle = -f.pose.gunAngle;
    const barrel = axis(rig.Weapon);
    const turn = new Quaternion().setFromAxisAngle(normal, angle - Math.atan2(barrel.y, barrel.x));
    rotateWorld(rig.Weapon, turn);
    rotateWorld(
        rig.Head,
        new Quaternion().setFromAxisAngle(normal, Math.max(-0.24, Math.min(0.24, angle * 0.35)) + (f.headBob ?? 0))
    );
    const { grip, fore } = f.grip;
    for (const side of ['R', 'L']) {
        const near = side === 'R',
            sign = near ? 1 : -1;
        const upper = rig['Arm' + side],
            lower = rig['Forearm' + side];
        const start = point(upper),
            elbow = point(lower);
        const first = start.distanceTo(elbow);
        const wristOffset = new Vector3(-0.121, -0.048, sign * 0.153).applyAxisAngle(normal, angle);
        const y = near ? grip.y - 1 : fore.y + 0.5;
        let x = near ? grip.x : fore.x;
        const wrist = () => weaponPoint(f, basis, x, y).add(wristOffset);
        while (!near && x > grip.x + 4 && wrist().distanceTo(start) > first * 2) x -= 0.5;
        const target = wrist();
        const length = Math.max(first, target.distanceTo(start) * 0.505);
        const pole = new Vector3(-0.52, -1, sign * (0.7 + basis.flat));
        const joint = hinge(start, target, pole, length, length);
        joint.y = Math.max(0.15, joint.y);
        bend(upper, lower, rig['Elbow' + side], target, joint);
        // The source gloves share the demonstration gun pivot, 0.58 units apart.
        const palm = weaponPoint(f, basis, x, y);
        if (!near) palm.add(new Vector3(-0.58, 0, 0).applyAxisAngle(normal, angle));
        moveWorld(rig['Palm' + side], palm);
    }
}
