import { ConeGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import type { FighterBuild, JetpackId } from '../../../game/build/buildParts';
import { flameColors } from '../../../game/render/fighter/parts/flamePalette';

const offsets: Record<JetpackId, [number, number]> = {
    pack: [0, 0.199],
    tanks: [-0.062, 0.255],
    rocket: [-0.118, 0],
    wings: [-0.066, 0.143],
    scrap: [-0.083, 0.193],
};

export function attachPlumes(mount: Group) {
    const source = new ConeGeometry(1, 1, 16);
    const paints = [0.64, 0.85, 1].map(
        opacity => new MeshBasicMaterial({ transparent: true, opacity, depthWrite: false })
    );
    const jets = [-1, 1].map(() => {
        const jet = new Group();
        paints.forEach((paint, i) => {
            const tongue = new Mesh(source, paint);
            tongue.rotation.z = Math.PI;
            const r = 0.142 - i * 0.037,
                h = 0.88 - i * 0.23;
            tongue.scale.set(r, h, r);
            tongue.position.y = -h * 0.5;
            tongue.renderOrder = i + 1;
            jet.add(tongue);
        });
        mount.add(jet);
        return jet;
    });
    return {
        update(build: FighterBuild, time: number, on: boolean) {
            const [x, z] = offsets[build.jetpack];
            const colors = flameColors(build.flame);
            [colors.outer, colors.mid, colors.core].forEach((value, i) => paints[i].color.setHex(value));
            jets.forEach((jet, i) => {
                jet.visible = on && (i === 0 || z > 0);
                jet.position.set(x, -1.15, z * (i === 0 ? -1 : 1));
                jet.scale.set(z ? 1 : 1.55, 0.91 + 0.14 * Math.sin(time * 29 + i), z ? 1 : 1.55);
            });
        },
        dispose() {
            source.dispose();
            paints.forEach(m => m.dispose());
        },
    };
}
