import { Color, MeshStandardMaterial, ShaderMaterial, Vector3 } from 'three';
import { vertexShader, fragmentShader } from '../../../../art/human-live/light.js';
import { surface } from './surface';
import { BODY_PALETTES } from '../../build/characterBases';
import { PATTERNS } from '../../build/buildParts';
import type { BodyId } from '../../build/bodyTypes';
import type { FighterLook } from '../fighter/fighterLook';
import { Team } from '../../../types';

type Channel = 'head' | 'torso' | 'arm' | 'leg' | 'jet' | 'plain';

// Keep details such as eyes, muzzle hardware, buckles and seams in their original paint.
export function paintZone(slot: string, name: string, width: number): Channel {
    if (/Jetpack/.test(slot)) return /^(ruby|red)$/.test(name) ? 'jet' : 'plain';
    if (/Portrait|Crest/.test(slot))
        return /^(visage|skin|peach|blush|snout|moss|throat|chassis|fascia|fur|earFur|tabby)$/.test(name)
            ? 'head'
            : 'plain';
    if (/continuous|Body/.test(slot)) {
        if (/^(jeans|denim|canvas|twill)$/.test(name)) return 'leg';
        if (width > 2 || name === 'arms') return 'arm';
        return name === 'skin' ? 'head' : 'torso';
    }
    if (/Motors|Gloves/.test(slot) && /^(red|skin|peach|lime|cream|ivory|bearing)$/.test(name)) return 'arm';
    if (
        /Greaves|Feet|Boots|Knees|Struts/.test(slot) &&
        /^(hide|green|lime|steel|lacquer|scale|socks|ivory|ash|teal)$/.test(name)
    )
        return 'leg';
    if (/Kit|Pauldron/.test(slot) && /^(enamelSun|red|ivory|chassis|breastplate|tan|lacquer)$/.test(name))
        return 'torso';
    return 'plain';
}

export function createFinish(id: BodyId) {
    const original = { ...BODY_PALETTES[id], jet: 0xef4444 };
    const dye = {
        head: new Color(),
        torso: new Color(),
        arm: new Color(),
        leg: new Color(),
        jet: new Color(),
        plain: new Color(-1, -1, -1),
    };
    const flash = new Vector3(),
        teamPaint = new Color(0),
        plain = new Color(0),
        marking = new Color();
    const wounded = { value: false },
        pattern = { value: 0 };
    const zones = ['head', 'torso', 'arm', 'leg', 'jet'] as const;
    return {
        update(look: FighterLook, team: Team, hit = 0, injured = false) {
            for (const zone of zones) {
                if (look[zone] === original[zone]) dye[zone].setRGB(-1, -1, -1);
                else dye[zone].setHex(look[zone]);
            }
            pattern.value = PATTERNS.indexOf(look.build.pattern);
            marking.setHex(look.pattern);
            flash.setScalar(hit * 0.16);
            wounded.value = injured;
            if (team === Team.BLUE) teamPaint.setRGB(0.05, 0.4, 1.8);
            else if (team === Team.RED) teamPaint.setRGB(1.7, 0.08, 0.05);
            else teamPaint.setRGB(0, 0, 0);
        },
        material(base: MeshStandardMaterial, slot: string, width = 0, skinned = true) {
            const zone = paintZone(slot, base.name, width);
            const team = /Jetpack|Pauldron|Kit/.test(slot);
            return new ShaderMaterial({
                vertexColors: true,
                vertexShader,
                fragmentShader: surface + fragmentShader,
                defines: skinned ? { COMBAT: 1, FITTING: 1 } : { FITTING: 1 },
                uniforms: {
                    pigment: { value: base.color },
                    glow: { value: base.emissive.clone().multiplyScalar(base.emissiveIntensity) },
                    metal: { value: base.metalness },
                    hair: { value: +(base.name === 'mane') },
                    gloss: { value: /black|lip|umber|iris|gaze/.test(base.name) ? 0.08 : 1 },
                    paintMap: { value: base.map },
                    painted: { value: !!base.map },
                    edge: { value: 0 },
                    accent: { value: team ? teamPaint : plain },
                    flash: { value: flash },
                    wounded,
                    dye: { value: dye[zone] },
                    legDye: { value: dye.leg },
                    mixedScale: { value: base.name === 'scale' && zone === 'arm' },
                    marking: { value: marking },
                    pattern,
                    panel: { value: zone === 'torso' ? 1 : zone === 'arm' ? 2 : 0 },
                },
            });
        },
    };
}
