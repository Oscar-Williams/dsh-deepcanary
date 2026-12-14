/** Lightweight SSE pub/sub hub pushing revision deltas without polling delay. */
export interface DeltaEvent {
    type: 'delta' | 'connected';
    revision: number;
    reason: string;
    at: string;
}
type Subscriber = (event: DeltaEvent) => void;
export declare class CanaryEventBus {
    private readonly subscribers;
    private readonly maxSubscribers;
    subscribe(listener: Subscriber): () => void;
    publish(revision: number, reason: string): void;
    clear(): void;
    size(): number;
}
/**
 * Build an SSE Response stream bound to the request abort signal with bounded lifetime.
 * Rotating each stream cleanly within `maxLifetimeMs` (default 5s) guarantees DSH Desktop's
 * 10s `update-tasks` request-drain lock completes instead of timing out on an unbounded HTTP stream.
 */
export declare function createEventStreamResponse(bus: CanaryEventBus, initialRevision: number, signal?: AbortSignal, heartbeatMs?: number, maxLifetimeMs?: number): Response;
export {};
