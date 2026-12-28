import { DEFAULT_BUILD, type VisorId } from './buildParts';

// The original visor default acts as the "factory finish" for each robot lens.
export const lampColors: Record<VisorId, string> = {
    strip: '#ff9504',
    glass: '#07dfe9',
    slit: '#ffad00',
    t: '#ff2307',
    eyes: DEFAULT_BUILD.visorColor,
    none: '#ffad00',
};
