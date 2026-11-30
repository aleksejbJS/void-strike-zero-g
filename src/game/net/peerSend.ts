// PeerJS sends large messages in chunks and then returns a promise, which rejects when the link
// drops mid-send. A dropped link is already reported through its 'close' / 'error' events, so a
// failed send is only logged here instead of surfacing as an unhandled rejection.

import type { DataConnection } from 'peerjs';

export const sendOverPeer = (conn: DataConnection, payload: unknown): void => {
    const sent = conn.send(payload);
    if (sent instanceof Promise) sent.catch(err => console.warn('Peer send failed (the link is closing):', err));
};
