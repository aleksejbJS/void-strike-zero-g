// XP earned in the match that just ended, plus the level reached and any parts it opened.
// Shown on every end screen (score/time-limited result, Hunger Games round, Gun Game winner).

import React, { useState } from 'react';
import { loadBuild } from '../../game/build/buildStorage';
import { useTranslation } from '../../i18n/useTranslation';
import { headgearName } from '../../i18n/headgearNames';
import type { Reward } from '../../game/build/progress';
import type { UnlockItem } from '../../game/build/unlocks';
import type { TranslationKeys } from '../../i18n/locales';
import type { Translate } from '../menu/types';

export const RewardPanel: React.FC<{ t: Translate; reward: Reward }> = ({ t, reward }) => {
    const { language } = useTranslation();
    const [body] = useState(() => loadBuild().body);
    const partLabel = ({ slot, id }: UnlockItem) =>
        t(
            'rw.unlocked',
            headgearName(body, language, slot) ?? t(`cs.slot.${slot}`),
            headgearName(body, language, slot, id) ?? t(`cs.part.${slot}.${id}` as keyof TranslationKeys)
        );
    return (
        <div role="status" className="flex w-full flex-col items-center gap-1 border-y border-bay-plate px-7 py-3">
            <span className="font-display text-3xl font-black text-bay-hazard">{t('rw.gained', reward.gained)}</span>
            {reward.levelAfter > reward.levelBefore && (
                <span className="font-display text-lg font-extrabold">{t('rw.level', reward.levelAfter)}</span>
            )}
            {reward.unlocked.map(item => (
                <span key={`${item.slot}:${item.id}`} className="text-center text-sm font-semibold text-lime-300">
                    {partLabel(item)}
                </span>
            ))}
        </div>
    );
};
