// Who is drawn in 3D this frame. The stage has nine places: living fighters come first, bodies share the rest.

export const STAGE_PLACES = 9;

export interface PlaceSeeker { id: string; age: number; moving: boolean }

/** The bodies that get a place: the newest moving ones, as many as `living` fighters leave. */
export const sharePlaces = (bodies: PlaceSeeker[], living: number, places = STAGE_PLACES): Set<string> =>
    new Set(bodies.filter(b => b.moving).sort((a, b) => a.age - b.age).slice(0, Math.max(0, places - living)).map(b => b.id));
