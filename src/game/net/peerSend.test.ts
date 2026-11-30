import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DataConnection } from 'peerjs';
import { sendOverPeer } from './peerSend';

const conn = (send: () => void | Promise<void>) => ({ send: vi.fn(send) }) as unknown as DataConnection;

afterEach(() => vi.restoreAllMocks());

describe('sendOverPeer', () => {
    it('sends the payload', () => {
        const c = conn(() => undefined);
        sendOverPeer(c, { event: 'input', data: 1 });
        expect(c.send).toHaveBeenCalledWith({ event: 'input', data: 1 });
    });

    it('logs a chunked send that fails instead of leaving the rejection unhandled', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        sendOverPeer(conn(() => Promise.reject(new Error('closed'))), { event: 'snapshot' });
        await Promise.resolve();
        await Promise.resolve();
        expect(warn).toHaveBeenCalledWith('Peer send failed (the link is closing):', expect.any(Error));
    });
});
