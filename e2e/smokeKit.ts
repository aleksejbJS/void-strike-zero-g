// Helpers for the browser smoke test: start a match through the real menu, read the live match
// through the dev-only window handle (src/game/session/testHook.ts), and collect page errors.

import { expect, type Page } from '@playwright/test';

/** Page errors and console errors; console warnings are not failures. `ignore` skips matching console errors. */
export const watchErrors = (page: Page, ignore?: RegExp): string[] => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(`page: ${error.message}`));
    page.on('console', message => {
        if (message.type() === 'error' && !ignore?.test(message.text())) errors.push(`console: ${message.text()}`);
    });
    return errors;
};

/** Menu → (mode tile) → Play vs bots → fighter setup → Start match. */
export const startOfflineMatch = async (page: Page, modeTile?: string) => {
    await page.goto('/');
    if (modeTile) await page.getByRole('button', { name: modeTile }).click();
    await page.getByText('PLAY VS BOTS').click();
    await page.getByRole('button', { name: 'START MATCH' }).click();
    await expectMatchRunning(page);
};

/** Menu → Create game and get a link → fighter setup → Create game: this browser hosts the room. */
export const startHostedMatch = async (page: Page) => {
    await page.goto('/');
    await page.getByText('CREATE GAME AND GET A LINK').click();
    await page.getByRole('button', { name: /^create game$/i }).click();
    await expectMatchRunning(page);
};

/** The canvas is up, the match handle is published and the local fighter exists. */
export const expectMatchRunning = async (page: Page) => {
    await expect(page.locator('canvas').first()).toBeVisible();
    await expect.poll(() => page.evaluate(() => {
        const handle = window.__voidStrikeTest;
        return !!handle && handle.state().players.some(p => p.id === handle.localId());
    }), { message: 'match handle with the local fighter' }).toBe(true);
};

/**
 * Simulation ticks: the F3 overlay reports physics ticks per second. This checks the simulation is alive,
 * not its speed: software WebGL on a busy CI runner can drop to ~1.5 frames/s, and a frame runs at most
 * 10 catch-up ticks (fixedStep.ts), so ~15 ticks/s there is normal; a stalled loop reports 0.
 */
export const expectSimulationTicking = async (page: Page) => {
    // Keys are wired only after the textures load, so an early F3 can go unheard: press until the overlay shows
    const overlay = page.getByText(/physics \d+\/s/);
    await expect(async () => {
        if (!(await overlay.isVisible())) await page.keyboard.press('F3');
        await expect(overlay).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 20_000 });
    await expect.poll(async () => {
        const text = await page.locator('body').innerText();
        const match = /physics (\d+)\/s/.exec(text);
        return match ? Number(match[1]) : 0;
    }, { message: 'physics ticks per second', timeout: 10_000 }).toBeGreaterThan(5);
    await page.keyboard.press('F3');
};

const localX = (page: Page) => page.evaluate(() => {
    const handle = window.__voidStrikeTest!;
    const me = handle.state().players.find(p => p.id === handle.localId());
    return me && !me.dead ? me.pos.x : null;
});

/**
 * Holding a movement key moves the local fighter. Retried, because bots can kill it mid-attempt: a respawn
 * takes 3 s of game time, plus slow frames on a CI runner, and it can die again before the next attempt.
 */
export const expectKeyMovesFighter = async (page: Page, key = 'KeyD') => {
    await expect(async () => {
        const before = await localX(page);
        expect(before).not.toBeNull();
        await page.keyboard.down(key);
        await page.waitForTimeout(700);
        await page.keyboard.up(key);
        const after = await localX(page);
        expect(after).not.toBeNull();
        expect(Math.abs(after! - before!)).toBeGreaterThan(15);
    }).toPass({ timeout: 40_000 });
};

/** Escape leaves the match: the menu is back (it has a canvas of its own) and the match handle is withdrawn. */
export const leaveMatch = async (page: Page) => {
    // Like F3 above: keys are wired only after the textures load, so an early Escape can go unheard
    const menu = page.getByText('PLAY VS BOTS');
    await expect(async () => {
        if (!(await menu.isVisible())) await page.keyboard.press('Escape');
        await expect(menu).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 20_000 });
    expect(await page.evaluate(() => window.__voidStrikeTest === undefined)).toBe(true);
};
