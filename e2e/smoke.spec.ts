// Browser smoke test: the game boots, simulates, takes input and cleans up in each offline mode.
// It guards the GameCanvas split (docs/plans/2026-11-30-quality-gate-spec.md), so it checks behaviour
// a player would notice, not internals.

import { expect, test } from '@playwright/test';
import {
    expectKeyMovesFighter, expectMatchRunning, expectSimulationTicking, leaveMatch, startHostedMatch, startOfflineMatch, watchErrors,
} from './smokeKit';

const MODES = [
    { name: 'Deathmatch', tile: undefined },
    { name: 'Gun Game', tile: 'GUN GAME FREE FOR ALL' },
    { name: 'Hunger Games', tile: 'HUNGER GAMES LAST ONE STANDING' },
];

for (const mode of MODES) {
    test(`${mode.name}: boots, ticks, moves, leaves`, async ({ page }) => {
        const errors = watchErrors(page);
        await startOfflineMatch(page, mode.tile);
        // Movement first: in Hunger Games there is no respawn, and bots can kill an idle fighter after ~10 s
        await expectKeyMovesFighter(page);
        await expectSimulationTicking(page);
        await leaveMatch(page);
        expect(errors).toEqual([]);
    });
}

test('test range (#range): boots, ticks, moves', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/#range');
    await expectMatchRunning(page);
    await expectSimulationTicking(page);
    await expectKeyMovesFighter(page);
    expect(errors).toEqual([]);
});

test('a second match after leaving the first starts clean', async ({ page }) => {
    const errors = watchErrors(page);
    await startOfflineMatch(page);
    await leaveMatch(page);
    await page.getByText('PLAY VS BOTS').click();
    await page.getByRole('button', { name: 'START MATCH' }).click();
    await expectMatchRunning(page);
    await expectSimulationTicking(page);
    await expectKeyMovesFighter(page);
    expect(errors).toEqual([]);
});

test('hosted game: joins its own room, ticks, moves, leaves', async ({ page }) => {
    // The invite link needs the public PeerJS server: its connection errors are not this test's concern
    const errors = watchErrors(page, /peer/i);
    await startHostedMatch(page);
    expect(await page.evaluate(() => window.__voidStrikeTest!.localId())).not.toBe('player'); // joined the room
    await expectKeyMovesFighter(page);
    await expectSimulationTicking(page);
    await leaveMatch(page);
    expect(errors).toEqual([]);
});
