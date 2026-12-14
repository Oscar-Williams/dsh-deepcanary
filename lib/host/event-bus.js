/** Lightweight SSE pub/sub hub pushing revision deltas without polling delay. */
export class CanaryEventBus {
    subscribers = new Set();
    maxSubscribers = 64;
    subscribe(listener) {
        if (this.subscribers.size >= this.maxSubscribers) {
            const oldest = this.subscribers.values().next().value;
            if (oldest !== undefined)
                this.subscribers.delete(oldest);
        }
        this.subscribers.add(listener);
        return () => { this.subscribers.delete(listener); };
    }
    publish(revision, reason) {
        if (this.subscribers.size === 0)
            return;
        const event = { type: 'delta', revision, reason, at: new Date().toISOString() };
        for (const listener of [...this.subscribers]) {
            try {
                listener(event);
            }
            catch {
                this.subscribers.delete(listener);
            }
        }
    }
    clear() {
        this.subscribers.clear();
    }
    size() {
        return this.subscribers.size;
    }
}
/**
 * Build an SSE Response stream bound to the request abort signal with bounded lifetime.
 * Rotating each stream cleanly within `maxLifetimeMs` (default 5s) guarantees DSH Desktop's
 * 10s `update-tasks` request-drain lock completes instead of timing out on an unbounded HTTP stream.
 */
export function createEventStreamResponse(bus, initialRevision, signal, heartbeatMs = 25_000, maxLifetimeMs = 5_000) {
    const encoder = new TextEncoder();
    let unsubscribe;
    let heartbeat;
    let lifetimeTimer;
    let closed = false;
    const cleanup = () => {
        if (closed)
            return;
        closed = true;
        unsubscribe?.();
        unsubscribe = undefined;
        if (heartbeat !== undefined) {
            clearInterval(heartbeat);
            heartbeat = undefined;
        }
        if (lifetimeTimer !== undefined) {
            clearTimeout(lifetimeTimer);
            lifetimeTimer = undefined;
        }
    };
    const stream = new ReadableStream({
        start(controller) {
            const send = (chunk) => {
                if (closed)
                    return;
                try {
                    controller.enqueue(encoder.encode(chunk));
                }
                catch {
                    cleanup();
                }
            };
            const initial = {
                type: 'connected',
                revision: initialRevision,
                reason: 'connected',
                at: new Date().toISOString(),
            };
            send(`event: connected\ndata: ${JSON.stringify(initial)}\n\n`);
            unsubscribe = bus.subscribe(event => {
                send(`event: delta\ndata: ${JSON.stringify(event)}\n\n`);
            });
            if (heartbeatMs > 0 && (maxLifetimeMs <= 0 || heartbeatMs < maxLifetimeMs)) {
                heartbeat = setInterval(() => {
                    send(': keep-alive\n\n');
                }, heartbeatMs);
                heartbeat.unref?.();
            }
            if (maxLifetimeMs > 0) {
                lifetimeTimer = setTimeout(() => {
                    send(': rotate\n\n');
                    cleanup();
                    try {
                        controller.close();
                    }
                    catch { /* already closed */ }
                }, maxLifetimeMs);
                lifetimeTimer.unref?.();
            }
            if (signal !== undefined) {
                if (signal.aborted) {
                    cleanup();
                    try {
                        controller.close();
                    }
                    catch { /* already closed */ }
                }
                else {
                    signal.addEventListener('abort', () => {
                        cleanup();
                        try {
                            controller.close();
                        }
                        catch { /* already closed */ }
                    }, { once: true });
                }
            }
        },
        cancel() {
            cleanup();
        },
    });
    return new Response(stream, {
        status: 200,
        headers: {
            'content-type': 'text/event-stream; charset=utf-8',
            'cache-control': 'no-cache, no-transform',
            'x-accel-buffering': 'no',
        },
    });
}
