import { WeaponType } from '../../types';
import type { Clip } from './clips';

export type Cue = { clip: Clip; level: number };
export const weapons: Record<WeaponType, Cue> = {
    MACHINE_GUN: { clip: 'rifleA', level: .59 },
    SHOTGUN: { clip: 'shotgun', level: .84 },
    RAILGUN: { clip: 'rail', level: .84 },
    PLASMA_GUN: { clip: 'plasma', level: .49 },
    ROCKET_LAUNCHER: { clip: 'rocket', level: .72 },
    SMOKE_LAUNCHER: { clip: 'smoke', level: .52 },
    GRENADE_LAUNCHER: { clip: 'grenade', level: .71 },
    CHAINSAW: { clip: 'saw', level: .34 },
    FLAMETHROWER: { clip: 'flame', level: .39 },
};

const cover: Record<string, Clip> = {
    'wood:hit': 'wood', 'wood:break': 'splinters',
    'metal:hit': 'metal', 'metal:break': 'crush',
    'glass:hit': 'glass', 'glass:break': 'shatter',
    'barrel:hit': 'metal', 'barrel:break': 'hiss',
    'fuel-pump:hit': 'metal', 'fuel-pump:break': 'hiss',
};

export const cueFor = (sound: string, subtype?: string): Cue | undefined => {
    switch (sound) {
        case 'shoot':
            return subtype && Object.hasOwn(weapons, subtype) ? weapons[subtype as WeaponType] : weapons.MACHINE_GUN;
        case 'flame':
            if (subtype === 'spray') return weapons.FLAMETHROWER;
            return undefined;
        case 'cover':
            if (!subtype || !Object.hasOwn(cover, subtype)) return undefined;
            return { clip: cover[subtype], level: subtype.endsWith(':break') ? .46 : .28 };
        case 'hit':
            if (subtype === 'smoke') return { clip: 'hiss', level: .38 };
            if (subtype === 'metal' || subtype === 'body') return { clip: subtype, level: .37 };
            return { clip: 'stone', level: .24 };
        case 'explosion': return { clip: 'blast', level: .95 };
        case 'reload': return { clip: 'reload', level: .4 };
        case 'shell': return { clip: 'brass', level: .12 };
        case 'pickup': return { clip: 'pickup', level: .28 };
        default: return undefined;
    }
};
