import { describe, expect, it } from 'vitest';
import { sharePlaces } from './corpsePlaces';

const body = (id: string, age: number, moving = true) => ({ id, age, moving });

describe('sharePlaces', () => {
    it('seven living leave two places, for the two newest moving bodies', () => {
        const bodies = [body('old', 300), body('new', 5), body('mid', 90)];
        expect([...sharePlaces(bodies, 7)].sort()).toEqual(['mid', 'new']);
    });

    it('nine or more living leave none', () => {
        expect(sharePlaces([body('a', 1)], 9).size).toBe(0);
        expect(sharePlaces([body('a', 1)], 14).size).toBe(0);
    });

    it('resting bodies take no place', () => {
        expect([...sharePlaces([body('rests', 1, false), body('falls', 200)], 8)]).toEqual(['falls']);
    });

    it('everyone gets one while there is room', () => {
        expect(sharePlaces([body('a', 1), body('b', 2), body('c', 3)], 2).size).toBe(3);
    });
});
