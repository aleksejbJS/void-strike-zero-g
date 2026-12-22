// @vitest-environment node
// End-to-end: real server + two real ClientSessions with prediction and interpolation.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createServer, Server as HttpServer } from 'http';
import { AddressInfo } from 'net';
import { Server } from 'socket.io';
import { GameRoom } from '../../src/game/net/room';
import { ClientSession, TickControls } from '../../src/game/net/clientSession';
import { createRoomState } from '../../src/game/net/roomSetup';
import { MatterPhysicsEngine } from '../../src/game/physics/MatterEngine';
import { GameMode, GameState, MapId } from '../../src/types';
import { DEFAULT_BUILD } from '../../src/game/build/buildParts';
import { startGameServer } from './gameServer';
import { io as connect } from 'socket.io-client';

const join = (name: string) => ({ name, color: '#ff0000', headColor: '#ff0000', torsoColor: '#ff0000', armColor: '#ff0000', legColor: '#ff0000', jetpackColor: '#ff0000', skinId: 'classic', build: DEFAULT_BUILD });
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

interface TestClient { session: ClientSession; state: GameState; joined: Promise<void> }

const makeClient = (url: string, name: string): TestClient => {
    const state = createRoomState(GameMode.DEATHMATCH, MapId.DEFAULT);
    state.platforms = [];
    const physics = new MatterPhysicsEngine();
    let resolveJoined!: () => void;
    const joined = new Promise<void>(r => { resolveJoined = r; });
    const session: ClientSession = new ClientSession(connect(url, { reconnection: false }), join(name), physics, {
        onJoined: info => { session.setupWorld(state, info); resolveJoined(); },
        onRejected: reason => { throw new Error(`rejected: ${reason}`); },
        onConnectionError: message => { throw new Error(`connection error: ${message}`); },
        onEvents: () => {},
        onDisconnected: () => {},
    });
    return { session, state, joined };
};

/**
 * Joins with a fixed random value, which decides the spawn (getSpawnPoint: x = value * 2000). A random spawn could
 * put Alice right against a crate: she ran into it at once and the test failed though the netcode was fine.
 */
const joinWithRandom = async (value: number, url: string, name: string): Promise<TestClient> => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(value);
    try {
        const client = makeClient(url, name);
        await client.joined;
        return client;
    } finally {
        random.mockRestore();
    }
};
const ALICE_SPAWN = 0.9; // x = 1800: nothing in the way to the right for 700 px
const BOB_SPAWN = 0.05; // x = 100: far from Alice's run

const idle: TickControls = { keys: {}, aim: { x: 0, y: 0 }, mousePressed: false, hookPressed: false };

describe('online session end-to-end', () => {
    let http: HttpServer;
    let io: Server;
    let room: GameRoom;
    let stop: () => void;
    let url: string;
    const clients: TestClient[] = [];

    beforeEach(async () => {
        http = createServer();
        io = new Server(http);
        room = new GameRoom({ mode: GameMode.DEATHMATCH, map: MapId.DEFAULT, maxPlayers: 4 });
        // The room starts with bots that hunt the players: one that shot Alice while she ran made this test
        // fail about once in 150 runs (spawns are random too), and it is about movement, not combat
        room.state.players.filter(p => p.type === 'bot').forEach(bot => room.leave(bot.id));
        stop = startGameServer(io, room);
        await new Promise<void>(r => http.listen(0, r));
        url = `http://localhost:${(http.address() as AddressInfo).port}`;
    });

    afterEach(async () => {
        clients.splice(0).forEach(c => c.session.dispose());
        stop();
        room.dispose();
        await new Promise<void>(r => io.close(() => r()));
    });

    it('predicts own movement close to the server and shows it to the other player', async () => {
        const a = await joinWithRandom(ALICE_SPAWN, url, 'Alice');
        clients.push(a);
        const b = await joinWithRandom(BOB_SPAWN, url, 'Bob');
        clients.push(b);
        const aliceId = a.session.localId!;

        // Let both players land, then Alice runs right for ~1.5s while Bob idles
        const runTicks = async (ticks: number, aliceControls: TickControls) => {
            for (let i = 0; i < ticks; i++) {
                const now = performance.now();
                a.session.tick(a.state, aliceControls, now);
                b.session.tick(b.state, idle, now);
                await sleep(8);
            }
        };
        await runTicks(120, idle);
        const startX = room.state.players.find(p => p.id === aliceId)!.pos.x;
        await runTicks(180, { ...idle, keys: { KeyD: true } });

        const xs = () => ({
            server: room.state.players.find(p => p.id === aliceId)!.pos.x,
            predicted: a.state.players.find(p => p.id === aliceId)!.pos.x,
            seenByBob: b.state.players.find(p => p.id === aliceId)!.pos.x,
        });
        const converged = () => {
            const x = xs();
            return Math.abs(x.predicted - x.server) < 15 && Math.abs(x.seenByBob - x.server) < 15;
        };
        // Keep ticking idle until snapshots and corrections settle (bounded, load-tolerant)
        for (let i = 0; i < 400 && !converged(); i += 20) await runTicks(20, idle);

        const x = xs();
        expect(x.server).toBeGreaterThan(startX + 50);
        expect(Math.abs(x.predicted - x.server)).toBeLessThan(15);
        expect(Math.abs(x.seenByBob - x.server)).toBeLessThan(15);
    }, 20000);
});
