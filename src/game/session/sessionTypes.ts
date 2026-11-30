// What a GameSession needs from its host (the GameCanvas React component), and what it reports back.

import type { GameMode, GameState, KillMessage, MapId, NetworkMode } from '../../types';
import type { TournamentMatchRun } from '../../store/uiStore';
import type { TournamentMatchSignals } from '../../components/hud/useTournamentMatch';
import type { FlagBannerEvent } from '../../components/hud/flagBannerText';
import type { TouchSticksState } from '../input/touchSticks';
import type { RangeLoop } from '../range/rangeLoop';
import type { RangeState } from '../range/rangeState';
import type { LocalLook } from './initLevel';
import type { HudSink } from './hudBridge';
import type { StoreHud } from './frameLoop';
import type { Translate } from '../../components/menu/types';

/** Everything the session tells the React HUD. */
export interface SessionHud extends HudSink {
    /** Store setters refreshed by the renderer (stats, inventory, weapon, scores, scoreboard). */
    store: StoreHud;
    killFeed(entry: KillMessage): void;
    flagBanner(banner: FlagBannerEvent): void;
    netError(message: string | null): void;
    /** Online: the room's mode, once joined. */
    onlineMode(mode: GameMode): void;
    inviteLink(link: string): void;
    rangeLegend(range: RangeState | null): void;
    touchSticks(sticks: TouchSticksState): void;
    /** An offline level was (re)built: per-round HUD state starts over. */
    levelBuilt(mode: GameMode): void;
    /** Escape: leave (with the local score), or the tournament's forfeit prompt. */
    escape(localScore: number): void;
}

export interface GameSessionOptions {
    container: HTMLDivElement;
    mode: GameMode;
    selectedMap: MapId;
    networkMode: NetworkMode;
    gameId: string | null;
    local: LocalLook;
    tournament: { run: TournamentMatchRun; signals: TournamentMatchSignals } | null;
    mobile: boolean;
    t: Translate;
    muted(): boolean;
    /** Shared with the React hooks that read the match (rewards, stats, tournament). */
    state: { current: GameState };
    localId: { current: string };
    range: RangeLoop;
    hud: SessionHud;
}
