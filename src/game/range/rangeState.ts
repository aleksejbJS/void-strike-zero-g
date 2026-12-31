// Client-only settings of the offline test range (#range): what the keys change and what the
// range loop reads. Never sent over a network and never part of a saved match.

export type DummyStance = 'stand' | 'crouch' | 'prone';

/** What the dummies do: stand on their spots, run, jump, or fly with the jetpack. */
export type DummyMotion = 'still' | 'run' | 'jump' | 'jet';

export interface RangeState {
    stance: DummyStance;
    motion: DummyMotion;       // M; moving dummies ignore the stance
    armored: boolean;          // the dummy wears full armor (K)
    showHitZones: boolean;     // outlines of the hit zones are drawn (H)
    bodyTempo: number;         // how fast killed bodies fall, 1 = as in a match (B)
    resetRequested: boolean;   // R was pressed: the range loop resets the dummy and clears the readout
    diedAt: Record<string, number>; // dummy id -> timestamp of its death, for the delayed return
}

/** How long a dead dummy lies before it stands up again. */
export const DUMMY_RETURN_MS = 3000;

const STANCE_CYCLE: readonly DummyStance[] = ['stand', 'crouch', 'prone'];
const TEMPO_CYCLE: readonly number[] = [1, 0.7, 0.55];
const MOTION_CYCLE: readonly DummyMotion[] = ['still', 'run', 'jump', 'jet'];

export const createRangeState = (): RangeState => ({
    stance: 'stand',
    motion: 'still',
    armored: false,
    showHitZones: false,
    bodyTempo: 1,
    resetRequested: false,
    diedAt: {},
});

/** The stance after `stance` when C is pressed: stand, crouch, prone, then stand again. */
export const nextStance = (stance: DummyStance): DummyStance =>
    STANCE_CYCLE[(STANCE_CYCLE.indexOf(stance) + 1) % STANCE_CYCLE.length];

/** The motion after `motion` when M is pressed: still, run, jump, jet, then still again. */
export const nextMotion = (motion: DummyMotion): DummyMotion =>
    MOTION_CYCLE[(MOTION_CYCLE.indexOf(motion) + 1) % MOTION_CYCLE.length];

/** The tempo of killed bodies after `tempo` when B is pressed: as in a match, middle, slow, then again. */
export const nextTempo = (tempo: number): number =>
    TEMPO_CYCLE[(TEMPO_CYCLE.indexOf(tempo) + 1) % TEMPO_CYCLE.length];
