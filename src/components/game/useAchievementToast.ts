// The achievement just unlocked (shown for 5 s) and the achievements panel.

import { useCallback, useEffect, useState } from 'react';
import { achievementManager, Achievement } from '../../game/systems/achievements';

const TOAST_MS = 5000;

export function useAchievementToast() {
    const [recent, setRecent] = useState<Achievement | null>(null);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        let hideTimer: ReturnType<typeof setTimeout> | undefined;
        const unsubscribe = achievementManager.onAchievementUnlocked(achievement => {
            setRecent(achievement);
            clearTimeout(hideTimer);
            hideTimer = setTimeout(() => setRecent(null), TOAST_MS);
        });
        return () => {
            unsubscribe();
            clearTimeout(hideTimer);
        };
    }, []);

    const close = useCallback(() => setOpen(false), []);
    const show = useCallback(() => setOpen(true), []);
    return { recent, open, show, close };
}
