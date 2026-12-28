import type { BodyId } from '../game/build/bodyTypes';
import type { HelmetId, Slot, VisorId } from '../game/build/buildParts';
import type { Language } from '../types';

// The save and level track use the same four slots across families. These
// names describe the actual 3D item shown on the currently selected fighter.
type Label = Record<Language, string>;
type Collection<Key extends string> = {
    title: Label;
    options: Record<Exclude<Key, 'none'>, Label>;
};
const name = (en: string, ru: string): Label => ({ en, ru });
const helmets: Record<BodyId, Collection<HelmetId>> = {
    human: {
        title: name('Helmet', 'Шлем'),
        options: {
            round: name('Infantry', 'Пехотный'),
            box: name('Siege', 'Осадный'),
            dome: name('Rescue', 'Спасатель'),
            angular: name('Centurion', 'Центурион'),
        },
    },
    'human-female': {
        title: name('Flight helmet', 'Лётный шлем'),
        options: {
            round: name('Pilot', 'Пилот'),
            box: name('Aviator', 'Авиатор'),
            dome: name('Orbital', 'Орбита'),
            angular: name('Interceptor', 'Перехватчик'),
        },
    },
    robot: {
        title: name('Jaw', 'Челюсть'),
        options: {
            round: name('Clenched', 'Стиснутые зубы'),
            box: name('Grille', 'Решётка'),
            dome: name('Grin', 'Ухмылка'),
            angular: name('Tusks', 'Клыки'),
        },
    },
    toxic: {
        title: name('Crests & horns', 'Гребни и рога'),
        options: {
            round: name('Mohawk', 'Ирокез'),
            box: name('Ram horns', 'Бараньи рога'),
            dome: name('Fin', 'Плавник'),
            angular: name('Dragon horns', 'Рога дракона'),
        },
    },
    cat: {
        title: name('Headwear', 'Головные уборы'),
        options: {
            round: name('Bandana', 'Бандана'),
            box: name('Headset', 'Гарнитура'),
            dome: name('Goggles', 'Очки пилота'),
            angular: name('Wingband', 'Крылья'),
        },
    },
};
const optics: Collection<VisorId> = {
    title: name('Eyes', 'Глаза'),
    options: {
        strip: name('Scowl', 'Прищур'),
        glass: name('Cyclops', 'Циклоп'),
        slit: name('Wink', 'Хитрец'),
        t: name('Fury', 'Ярость'),
        eyes: name('Twin lenses', 'Две линзы'),
    },
};

export function headgearName(body: BodyId | undefined, lang: Language, slot: Slot, id?: string) {
    if (!body) return undefined;
    const collection = slot === 'helmet' ? helmets[body] : slot === 'visor' && body === 'robot' ? optics : undefined;
    if (!collection) return undefined;
    if (id === 'none')
        return body === 'robot' ? name('Stock', slot === 'visor' ? 'Заводские' : 'Заводская')[lang] : undefined;
    if (!id) return collection.title[lang];
    const labels: Partial<Record<string, Label>> = collection.options;
    return labels[id]?.[lang];
}
