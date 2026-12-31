import { describe, expect, it } from 'vitest';
import type { Vector2 } from '../../../types';
import { BODY_IDS } from '../../build/bodyTypes';
import { corpseTile } from './corpseTile';
import { rigJoints } from './joints';
import { createPoser } from './poser';
import { frameFor, loadSkeleton } from './skeletonTestKit';
import { TILE } from './tile';

/** Room for what sticks out of the joints: horns, ears, boots, the pack (rig units). */
const ROOM = 25;
const turn = (p: Vector2, a: number) => ({ x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) });

describe('corpseTile', () => {
    it.each(BODY_IDS)('every body point of a stretched %s at 16 angles lies at least 25 rig units inside the picture', async id => {
        const { scene, animations } = await loadSkeleton(id);
        const poser = createPoser(scene, animations[0]);
        const f = frameFor(id);
        const j = rigJoints(poser.rig, f, poser.pose(f, 1));
        const len = (a: Vector2, b: Vector2) => Math.hypot(a.x - b.x, a.y - b.y);
        // Arms straight up over the head, legs straight down: the farthest a body reaches from its middle
        const from = (p: Vector2, d: number) => ({ x: p.x, y: p.y + d });
        const points = [j.head, from(j.shF, -len(j.shF, j.elF) - len(j.elF, j.haF)), from(j.shB, -len(j.shB, j.elB) - len(j.elB, j.haB)),
            from(j.hip, len(j.hip, j.knF) + len(j.knF, j.anF)), from(j.hip, len(j.hip, j.knB) + len(j.knB, j.anB))]
            .map(p => ({ x: p.x - j.hip.x, y: p.y - j.hip.y }));
        const neck = { x: j.neck.x - j.hip.x, y: j.neck.y - j.hip.y };
        for (let i = 0; i < 16; i++) {
            const a = i * Math.PI / 8;
            const tile = corpseTile({ x: 0, y: 0 }, turn(neck, a));
            for (const p of points.map(q => turn(q, a))) {
                expect(p.x - tile.x).toBeGreaterThan(ROOM);
                expect(p.y - tile.y).toBeGreaterThan(ROOM);
                expect(tile.x + TILE.width - p.x).toBeGreaterThan(ROOM);
                expect(tile.y + TILE.height - p.y).toBeGreaterThan(ROOM);
            }
        }
    });

    it('is centred between the hip and the neck, wherever the hip is', () => {
        const tile = corpseTile({ x: 10, y: -26 }, { x: 4, y: -20 });
        expect(tile).toEqual({ x: 10 + 2 - TILE.width / 2, y: -26 - 10 - TILE.height / 2 });
    });
});
