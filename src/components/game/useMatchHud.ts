// The match HUD state a GameSession reports: connection, objective, match clock, flag banners,
// Gun Game progress and the F3 debug overlay.

import { useState } from 'react';
import type { GameMode } from '../../types';
import type { Objective } from '../hud/objective';
import type { MatchHud } from '../hud/matchHud';
import type { FlagBannerEvent } from '../hud/flagBannerText';
import type { DebugStats, GunGameStatus } from '../../game/session/hudBridge';

export function useMatchHud() {
    const [netError, setNetError] = useState<string | null>(null);
    // Online, the room decides the mode; the HUD follows it once joined
    const [onlineMode, setOnlineMode] = useState<GameMode | null>(null);
    const [inviteLink, setInviteLink] = useState<string | null>(null);
    const [matchHud, setMatchHud] = useState<MatchHud | null>(null);
    // Team-mode hint under the score ("Bring the flag to your base")
    const [objective, setObjective] = useState<Objective | null>(null);
    const [flagBanner, setFlagBanner] = useState<FlagBannerEvent | null>(null);
    const [gunGameStatus, setGunGameStatus] = useState<GunGameStatus | null>(null);
    const [gunGameWinner, setGunGameWinner] = useState<string | null>(null);
    // F3: frames/s (display refresh) vs physics ticks/s (should stay at PHYSICS_TICK_RATE)
    const [debugStats, setDebugStats] = useState<DebugStats | null>(null);

    return {
        netError, onlineMode, inviteLink, matchHud, objective, flagBanner, gunGameStatus, gunGameWinner, debugStats,
        setNetError, setOnlineMode, setInviteLink, setMatchHud, setObjective, setFlagBanner,
        setGunGameStatus, setGunGameWinner, setDebugStats,
    };
}
