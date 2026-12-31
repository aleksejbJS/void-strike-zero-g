// The tempo of bodies: how fast their time runs. A slower one flies the same arcs, only longer, so it looks heavier.

/** Chosen by the owner on the range (2026-12-31): at 1 bodies fall with the snappy gravity of the living, twice too fast. */
export const BODY_TEMPO = 0.55;
/** Ticks (0.1 s) in which a fresh body eases from full speed to that tempo, so nobody stops short at death. */
const EASE_TICKS = 12;

/** How much of a tick passes for a body of this age in one tick: 1 is real time. */
export const tickShare = (age: number): number =>
    BODY_TEMPO + (1 - BODY_TEMPO) * Math.max(0, 1 - age / EASE_TICKS);
