/** Bounded SSE pub/sub hub pushing revision deltas without polling delay. */
export interface DeltaEvent {
    type: 'delta' | 'connected' | 'rotate';
    revision: number;
    reason: string;
    at: string;
}
type Subscriber = (event: DeltaEvent) => void;
export declare class CanaryEventBus {
    private readonly entries;
    private readonly maxSubscribers;
    subscribe(listener: Subscriber, onClose?: () => void): () => void;
    publish(revision: number, reason: string): void;
    clear(): void;
    size(): number;
}
/**
 * Build an SSE Response stream bound to the request abort signal with bounded lifetime.
 * Rotating each stream cleanly within `maxLifetimeMs` (default 5s) keeps each request
 * well inside DSH Desktop's 10s `update-tasks` request-drain lock window while guaranteeing
 * deterministic cleanup on close, cancel, abort, backpressure stall, or service disposal.
 */
export declare function createEventStreamResponse(bus: CanaryEventBus, initialRevision: number, signal?: AbortSignal, heartbeatMs?: number, maxLifetimeMs?: number): Response;
export {};
