import { describe, expect, it } from 'vitest';
import { BODY_IDS } from '../game/build/bodyTypes';
import { HELMETS, VISORS } from '../game/build/buildParts';
import { headgearName } from './headgearNames';

describe('headgear families', () => {
    it('names the equipment unlocked by the same level for each fighter', () => {
        for (const language of ['en', 'ru'] as const) {
            for (const body of BODY_IDS) {
                const names = HELMETS.slice(1).map(id => headgearName(body, language, 'helmet', id));
                expect(new Set(names).size).toBe(4);
                expect(names.every(Boolean)).toBe(true);
                if (body !== 'robot') expect(headgearName(body, language, 'helmet', 'none')).toBeUndefined();
            }
            for (const id of VISORS.slice(1)) expect(headgearName('robot', language, 'visor', id)).toBeTruthy();
        }
        expect(headgearName('toxic', 'ru', 'helmet', 'box')).toBe('Бараньи рога');
        expect(headgearName('robot', 'ru', 'helmet', 'dome')).toBe('Ухмылка');
        expect(headgearName('robot', 'ru', 'visor', 'glass')).toBe('Циклоп');
        expect(headgearName('cat', 'ru', 'helmet', 'round')).toBe('Бандана');
        expect(headgearName(undefined, 'ru', 'helmet', 'round')).toBeUndefined();
    });
});
