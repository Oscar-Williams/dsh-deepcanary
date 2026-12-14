/** Bounded SSE pub/sub hub pushing revision deltas without polling delay. */
export class CanaryEventBus {
    entries = new Set();
    maxSubscribers = 64;
    subscribe(listener, onClose) {
        if (this.entries.size >= this.maxSubscribers) {
            const oldest = this.entries.values().next().value;
            if (oldest !== undefined) {
                this.entries.delete(oldest);
                try {
                    oldest.close?.();
                }
                catch { /* ignore close error */ }
            }
        }
        const entry = onClose ? { listener, close: onClose } : { listener };
        this.entries.add(entry);
        return () => { this.entries.delete(entry); };
    }
    publish(revision, reason) {
        if (this.entries.size === 0)
            return;
        const event = { type: 'delta', revision, reason, at: new Date().toISOString() };
        for (const entry of [...this.entries]) {
            try {
                entry.listener(event);
            }
            catch {
                this.entries.delete(entry);
                try {
                    entry.close?.();
                }
                catch { /* ignore */ }
            }
        }
    }
    clear() {
        const active = [...this.entries];
        this.entries.clear();
        for (const entry of active) {
            try {
                entry.close?.();
            }
            catch { /* ignore */ }
        }
    }
    size() {
        return this.entries.size;
    }
}
const MAX_BACKPRESSURE_DROPS = 16;
/**
 * Build an SSE Response stream bound to the request abort signal with bounded lifetime.
 * Rotating each stream cleanly within `maxLifetimeMs` (default 5s) keeps each request
 * well inside DSH Desktop's 10s `update-tasks` request-drain lock window while guaranteeing
 * deterministic cleanup on close, cancel, abort, backpressure stall, or service disposal.
 */
export function createEventStreamResponse(bus, initialRevision, signal, heartbeatMs = 25_000, maxLifetimeMs = 5_000) {
    const encoder = new TextEncoder();
    let unsubscribe;
    let heartbeat;
    let lifetimeTimer;
    let streamController;
    let abortHandler;
    let closed = false;
    let latestRevision = initialRevision;
    let coalescedDelta;
    let backpressureDrops = 0;
    const cleanup = (closeController) => {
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
        if (signal !== undefined && abortHandler !== undefined) {
            try {
                signal.removeEventListener('abort', abortHandler);
            }
            catch { /* ignore */ }
            abortHandler = undefined;
        }
        coalescedDelta = undefined;
        if (closeController && streamController !== undefined) {
            const ctrl = streamController;
            streamController = undefined;
            try {
                ctrl.close();
            }
            catch { /* already closed */ }
        }
        else {
            streamController = undefined;
        }
    };
    const enqueueText = (chunk) => {
        if (closed || streamController === undefined)
            return false;
        try {
            streamController.enqueue(encoder.encode(chunk));
            return true;
        }
        catch {
            cleanup(false);
            return false;
        }
    };
    const flushCoalesced = () => {
        if (closed || streamController === undefined || coalescedDelta === undefined)
            return;
        if (streamController.desiredSize !== null && streamController.desiredSize <= 0)
            return;
        const next = coalescedDelta;
        coalescedDelta = undefined;
        backpressureDrops = 0;
        enqueueText(`event: delta\ndata: ${JSON.stringify(next)}\n\n`);
    };
    const stream = new ReadableStream({
        start(controller) {
            streamController = controller;
            if (signal?.aborted) {
                cleanup(true);
                return;
            }
            const initial = {
                type: 'connected',
                revision: initialRevision,
                reason: 'connected',
                at: new Date().toISOString(),
            };
            enqueueText(`event: connected\ndata: ${JSON.stringify(initial)}\n\n`);
            unsubscribe = bus.subscribe(event => {
                if (closed || streamController === undefined)
                    return;
                latestRevision = Math.max(latestRevision, event.revision);
                if (streamController.desiredSize !== null && streamController.desiredSize <= 0) {
                    coalescedDelta = event;
                    backpressureDrops += 1;
                    if (backpressureDrops >= MAX_BACKPRESSURE_DROPS) {
                        cleanup(true);
                    }
                    return;
                }
                coalescedDelta = undefined;
                backpressureDrops = 0;
                enqueueText(`event: delta\ndata: ${JSON.stringify(event)}\n\n`);
            }, () => cleanup(true));
            if (heartbeatMs > 0 && (maxLifetimeMs <= 0 || heartbeatMs < maxLifetimeMs)) {
                heartbeat = setInterval(() => {
                    if (closed || streamController === undefined)
                        return;
                    if (streamController.desiredSize !== null && streamController.desiredSize <= 0)
                        return;
                    enqueueText(': keep-alive\n\n');
                }, heartbeatMs);
                heartbeat.unref?.();
            }
            if (maxLifetimeMs > 0) {
                lifetimeTimer = setTimeout(() => {
                    if (closed)
                        return;
                    const rotate = {
                        type: 'rotate',
                        revision: latestRevision,
                        reason: 'rotate',
                        at: new Date().toISOString(),
                    };
                    enqueueText(`event: rotate\ndata: ${JSON.stringify(rotate)}\n\n`);
                    cleanup(true);
                }, maxLifetimeMs);
                lifetimeTimer.unref?.();
            }
            if (signal !== undefined) {
                abortHandler = () => cleanup(true);
                signal.addEventListener('abort', abortHandler, { once: true });
            }
        },
        pull() {
            flushCoalesced();
        },
        cancel() {
            cleanup(false);
        },
    }, { highWaterMark: 16 });
    return new Response(stream, {
        status: 200,
        headers: {
            'content-type': 'text/event-stream; charset=utf-8',
            'cache-control': 'no-cache, no-transform',
            'x-accel-buffering': 'no',
        },
    });
}
