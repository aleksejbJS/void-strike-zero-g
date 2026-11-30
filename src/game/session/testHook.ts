// A dev-only window handle for the browser smoke test (e2e/): it reads the live match without
// scraping pixels. Production builds drop it (import.meta.env.DEV is false there).

import type { GameState } from '../../types';

export interface MatchTestHandle {
    /** The live game state of the running match. */
    state(): GameState;
    /** The id of the player this browser controls. */
    localId(): string;
}

declare global {
    interface Window { __voidStrikeTest?: MatchTestHandle }
}

/** Publishes the handle in development; returns the function that withdraws it again. */
export const exposeForTests = (handle: MatchTestHandle): (() => void) => {
    if (!import.meta.env.DEV) return () => undefined;
    window.__voidStrikeTest = handle;
    return () => {
        if (window.__voidStrikeTest === handle) delete window.__voidStrikeTest;
    };
};
