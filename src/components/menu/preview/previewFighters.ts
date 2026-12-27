// The 3D fighters of the mode previews. One batch (a WebGL context plus the loaded models) serves every
// preview: clicking through modes reuses it, and it is freed shortly after the last preview closes.

import type { BodyId } from '../../../game/build/bodyTypes';
import type { CombatBatch } from '../../../game/render/live/layer';

const RELEASE_AFTER_MS = 3000; // switching modes closes one preview just before the next one opens
const READY_WITHIN_MS = 2500;  // then the scene starts illustrated and turns 3D when the models arrive

export interface PreviewFighters {
    /** The batch once it exists; null means illustrated fighters. */
    batch(): CombatBatch | null;
    /** Settles when the models are loaded, failed, or took too long. Never rejects. */
    ready: Promise<void>;
    release(): void;
}

let shared: Promise<CombatBatch | null> | null = null;
let users = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

/** The models are ~2 MB per body, too much for a menu backdrop on a slow or metered connection. */
const affordable = () => {
    if (typeof WebGL2RenderingContext === 'undefined') return false;
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
    return !connection?.saveData && !/^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? '');
};

const createShared = () => import('../../../game/render/live/batch')
    .then(({ createBatch }): CombatBatch => createBatch())
    .catch((error: unknown) => {
        console.error('3D preview unavailable, using illustrated fighters', error);
        return null;
    });

const freeShared = () => {
    const closing = shared;
    shared = null;
    void closing?.then(batch => batch?.dispose());
};

export const openPreviewFighters = (bodies: BodyId[]): PreviewFighters => {
    if (!affordable()) return { batch: () => null, ready: Promise.resolve(), release: () => {} };
    users++;
    clearTimeout(timer);
    let current: CombatBatch | null = null;
    let released = false;
    const loaded = (shared ??= createShared()).then(batch => {
        if (released) return;
        current = batch;
        return batch?.preload(bodies);
    });
    return {
        batch: () => current,
        ready: Promise.race([loaded, new Promise<void>(done => { setTimeout(done, READY_WITHIN_MS); })]),
        release() {
            if (released) return;
            released = true;
            current = null;
            if (--users === 0) timer = setTimeout(freeShared, RELEASE_AFTER_MS);
        },
    };
};
