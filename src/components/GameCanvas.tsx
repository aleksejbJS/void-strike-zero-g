// The match screen: starts a GameSession (Pixi, simulation, network, input) on mount, disposes it on
// unmount, and draws the React HUD from what the session reports.

import React, { useEffect, useRef, useState } from 'react';
import { GameMode, GameState, NetworkMode, Team } from '../types';
import { GUN_GAME_KILLS_PER_LEVEL } from '../constants';
import { useUIStore } from '../store/uiStore';
import { useTranslation } from '../i18n/useTranslation';
import { GameHud } from './hud/GameHud';
import { formatClock } from './hud/format';
import { useMatchRewards } from './hud/useMatchRewards';
import { useStatsCollector } from './hud/useStatsCollector';
import { useTournamentMatch } from './hud/useTournamentMatch';
import { RangeLegend } from './range/RangeLegend';
import { isTouchDevice } from './fullscreen';
import { useHungerHud } from './game/useHungerHud';
import { useMatchHud } from './game/useMatchHud';
import { useAchievementToast } from './game/useAchievementToast';
import { useIsMobile } from './game/useIsMobile';
import type { TouchSticksState } from '../game/input/touchSticks';
import { RangeLoop } from '../game/range/rangeLoop';
import type { RangeState } from '../game/range/rangeState';
import { makeInitialState } from '../game/session/initialState';
import { muteEffects } from '../game/systems/audio';
import { stopCombat } from '../game/sound/mixer';
import { GameSession } from '../game/session/gameSession';

export default function GameCanvas() {
    const containerRef = useRef<HTMLDivElement>(null);
    const sessionRef = useRef<GameSession | null>(null);
    const { state, actions } = useUIStore();
    const { t } = useTranslation();
    // Shared with the hooks that read the match; the session writes them
    const gameState = useRef<GameState>(makeInitialState(state.selectedMode, state.selectedMap));
    const localIdRef = useRef('player');
    const reward = useMatchRewards(gameState, localIdRef); // XP for the match that just ended
    useStatsCollector(gameState, localIdRef); // lifetime counters and play time for leaderboards
    const tournamentRun = state.tournamentMatch; // a tournament duel: always online, see useTournamentMatch
    const tourney = useTournamentMatch(gameState, localIdRef, tournamentRun);
    const [rangeLoop] = useState(() => new RangeLoop()); // the #range test range's hooks, no-ops in other modes
    const [rangeLegend, setRangeLegend] = useState<RangeState | null>(null); // the legend's copy of its settings
    const hud = useMatchHud();
    // Online, the room decides the mode; the HUD follows it once joined
    const gameMode = hud.onlineMode ?? state.selectedMode;
    const hunger = useHungerHud(gameState, gameMode === GameMode.HUNGER_GAMES);
    const achievements = useAchievementToast();
    const isMobile = useIsMobile();
    // Twin sticks: the session drives game input, this state only draws the sticks
    const [touchSticks, setTouchSticks] = useState<TouchSticksState>({ move: null, aim: null });
    const [hookDown, setHookDown] = useState(false);
    const isMutedRef = useRef(state.isMuted);

    useEffect(() => {
        isMutedRef.current = state.isMuted;
        muteEffects(state.isMuted);
        if (state.isMuted) stopCombat();
    }, [state.isMuted]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        console.log('GameCanvas mounting. Player:', state.playerName, state.playerColor, 'Mode:', state.selectedMode);
        const session = new GameSession({
            container,
            mode: state.selectedMode,
            selectedMap: state.selectedMap,
            networkMode: state.networkMode,
            gameId: state.gameId,
            local: {
                name: state.playerName, color: state.playerColor, skinId: state.selectedSkin, jetpackColor: state.jetpackColor,
                headColor: state.headColor, torsoColor: state.torsoColor, armColor: state.armColor, legColor: state.legColor,
            },
            tournament: tournamentRun ? { run: tournamentRun, signals: tourney.signals } : null,
            mobile: isTouchDevice(), // read once: the isMobile state is not a dependency here
            t,
            muted: () => isMutedRef.current,
            state: gameState,
            localId: localIdRef,
            range: rangeLoop,
            hud: {
                store: [actions.setStats, actions.setPlayerInventory, actions.setActiveWeaponType, actions.setScores, actions.setPlayerScores],
                killFeed: entry => actions.setKillFeed(prev => [...prev.slice(-4), entry]),
                flagBanner: hud.setFlagBanner,
                netError: hud.setNetError,
                onlineMode: hud.setOnlineMode,
                inviteLink: hud.setInviteLink,
                rangeLegend: setRangeLegend,
                touchSticks: setTouchSticks,
                levelBuilt: mode => (mode === GameMode.HUNGER_GAMES ? hunger.reset() : hunger.clearWinnerId()),
                // A tournament duel asks twice (forfeit)
                escape: score => (tournamentRun ? tourney.signals.escape() : actions.finishGame(score)),
                objective: hud.setObjective,
                matchHud: hud.setMatchHud,
                gunGameStatus: hud.setGunGameStatus,
                gunGameWinner: hud.setGunGameWinner,
                debugStats: hud.setDebugStats,
                hunger: hunger.apply,
            },
        });
        sessionRef.current = session;
        session.start().catch(err => console.error('Match failed to start:', err));
        return () => {
            session.dispose();
            sessionRef.current = null;
            hud.setInviteLink(null);
        };
    }, [actions, state.selectedMode, state.selectedSkin, state.playerColor, state.playerName, state.jetpackColor, state.headColor, state.armColor, state.legColor, state.torsoColor]);

    const objective = hud.objective;
    const objectiveText = objective
        ? t(objective.key, objective.team ? t(objective.team === Team.RED ? 'obj.red' : 'obj.blue')
            : objective.timeMs !== undefined ? formatClock(Math.ceil(objective.timeMs / 1000)) : undefined)
        : null;
    const selectWeapon = (index: number) => sessionRef.current?.selectWeapon(index);
    const leaveGame = () => actions.finishGame(sessionRef.current?.localScore() ?? 0);
    const connectionError = hud.netError ?? tourney.error;
    const waitingToJoin = (state.networkMode !== NetworkMode.OFFLINE || !!tournamentRun) && !hud.onlineMode;

    return (
        <div ref={containerRef} className="relative h-full w-full bg-black">
            <GameHud
                t={t}
                mode={gameMode}
                stats={state.stats}
                scores={state.scores}
                inventory={state.playerInventory}
                activeWeapon={state.activeWeaponType}
                killFeed={state.killFeed}
                playerScores={state.playerScores}
                muted={state.isMuted}
                onToggleMute={actions.toggleMute}
                objective={objectiveText}
                flagBanner={hud.flagBanner}
                match={hud.matchHud}
                onLeave={leaveGame}
                connection={{ visible: waitingToJoin || !!connectionError || tourney.reconnecting, error: connectionError }}
                debug={hud.debugStats}
                inviteLink={hud.inviteLink}
                recentAchievement={achievements.recent}
                achievementsOpen={achievements.open}
                onAchievementsOpen={achievements.show}
                onAchievementsClose={achievements.close}
                hunger={gameMode === GameMode.HUNGER_GAMES ? hunger.props : null}
                gunGame={gameMode === GameMode.GUN_GAME ? {
                    status: hud.gunGameStatus && { ...hud.gunGameStatus, perLevel: GUN_GAME_KILLS_PER_LEVEL },
                    winner: hud.gunGameWinner,
                } : null}
                reward={reward}
                tournament={tournamentRun ? { backInSec: tourney.backInSec, forfeitArmed: tourney.forfeitArmed, reconnecting: tourney.reconnecting } : null}
                mobile={isMobile ? {
                    sticks: touchSticks,
                    hookDown,
                    onHook: down => { if (sessionRef.current) sessionRef.current.input.hook.current = down; setHookDown(down); },
                    onSelectWeapon: selectWeapon,
                } : null}
            />
            {gameMode === GameMode.RANGE && rangeLegend && <RangeLegend range={rangeLegend} />}
        </div>
    );
}
