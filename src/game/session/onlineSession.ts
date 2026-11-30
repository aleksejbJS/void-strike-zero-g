// Opens the connection of an online match: a tournament duel, a room this browser hosts, or a room
// joined by link (PeerJS) or address (Socket.IO). The room owns the simulation; ClientSession
// predicts the local fighter and applies snapshots.

import { io } from 'socket.io-client';
import { GameMode, MapId, NetworkMode } from '../../types';
import { ClientSession } from '../net/clientSession';
import type { JoinAccepted, JoinRequest } from '../net/protocol';
import { parseJoinTarget, inviteLink } from '../net/serverAddress';
import { HostSession, BROWSER_HOST_MAX_PLAYERS } from '../net/hostSession';
import { PeerSocket } from '../net/peerSocket';
import type { SessionSocket } from '../net/sessionSocket';
import type { MatterPhysicsEngine } from '../physics/MatterEngine';
import { gameEvents } from '../systems/events';
import type { TournamentMatchRun } from '../../store/uiStore';
import type { TournamentMatchSignals } from '../../components/hud/useTournamentMatch';
import { openTournamentNet } from '../../components/hud/tournamentNet';
import { withTournamentSignals } from '../../components/hud/tournamentSessionCallbacks';
import { effectiveMapFor } from './initLevel';
import type { Translate } from '../../components/menu/types';


export interface OnlineSetup {
    networkMode: NetworkMode;
    gameId: string | null;
    mode: GameMode;
    selectedMap: MapId;
    tournament: { run: TournamentMatchRun; signals: TournamentMatchSignals } | null;
    join: JoinRequest;
    physics: MatterPhysicsEngine;
    t: Translate;
    /** Shown over the match; null clears it. */
    onNetError(message: string | null): void;
    onInviteLink(link: string): void;
    onJoined(info: JoinAccepted, session: ClientSession): void;
}

export interface OnlineSession {
    session: ClientSession;
    /** The room this browser runs (host mode or the host seat of a duel). */
    host: HostSession | null;
}

const connect = (o: OnlineSetup): { socket: SessionSocket; host: HostSession | null; label: string } => {
    const { t } = o;
    if (o.tournament) {
        // The host seat runs the duel's room here; the guest joins the host's published peer id
        const { run, signals } = o.tournament;
        const net = openTournamentNet(run, {
            onInviteReady: signals.inviteReady,
            onError: message => o.onNetError(`${t('net.hostError')} (${message})`),
            onSnapshot: signals.snapshot,
            onRejoinReady: signals.rejoinReady,
            onRejoinFailed: signals.disconnected,
        });
        return { socket: net.socket, host: net.host, label: t(run.role === 'host' ? 'net.yourGame' : 'net.hostedGame') };
    }
    if (o.networkMode === NetworkMode.HOST) {
        // This browser runs the room; we join it like everyone else, minus the network
        const host = new HostSession(
            { mode: o.mode, map: effectiveMapFor(o.mode, o.selectedMap), maxPlayers: BROWSER_HOST_MAX_PLAYERS },
            {
                onInviteReady: peerId => o.onInviteLink(inviteLink(peerId, window.location)),
                onError: message => o.onNetError(`${t('net.hostError')} (${message})`),
            },
        );
        return { socket: host.localSocket, host, label: t('net.yourGame') };
    }
    const target = parseJoinTarget(o.gameId, window.location.hostname);
    return target.kind === 'peer'
        ? { socket: new PeerSocket(target.peerId), host: null, label: t('net.hostedGame') }
        : { socket: io(target.url, { reconnection: false }), host: null, label: target.url };
};

export const openOnlineSession = (o: OnlineSetup): OnlineSession => {
    const { t } = o;
    o.onNetError(null);
    const { socket, host, label } = connect(o);
    console.log('Connecting to:', label);

    const session: ClientSession = new ClientSession(socket, o.join, o.physics, withTournamentSignals({
        onJoined: info => o.onJoined(info, session),
        onRejected: reason => o.onNetError(
            reason === 'full' ? t('net.serverFull') : reason === 'invalid' ? t('net.joinInvalid') : t('net.alreadyJoined'),
        ),
        onConnectionError: message => o.onNetError(`${t('net.cannotConnect')} ${label} (${message})`),
        onDisconnected: () => o.onNetError(t('net.disconnected')),
        onEvents: events => events.forEach(e => gameEvents.emit(e)),
    }, o.tournament?.signals ?? null));
    return { session, host };
};
