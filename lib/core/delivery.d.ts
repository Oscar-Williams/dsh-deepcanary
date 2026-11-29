/** Delivery sinks implemented by the plugin. */
export type DeliverySink = 'browser' | 'webhook';
/** Monotonic delivery states shared across browser and webhook sinks. */
export type DeliveryState = 'planned' | 'attempted' | 'browser-constructed' | 'browser-shown' | 'os-observed' | 'clicked' | 'webhook-sent' | 'failed' | 'superseded';
export interface PersistedDeliveryEntry {
    logicalKeyHash: string;
    sink: DeliverySink;
    attemptHash?: string;
    attemptHashes: string[];
    state: DeliveryState;
    attempts: number;
    firstObservedAt: string;
    updatedAt: string;
    claimOwnerHash?: string;
    claimExpiresAt?: string;
    claimAttempts?: number;
}
export interface DeliveryRecordInput {
    verdictId: string;
    conditionGeneration: string;
    sink: DeliverySink;
    attemptId: string;
    stage: 'attempted' | 'constructed' | 'click-handler-attached' | 'clicked' | 'webhook-sent' | 'error';
    observedAt: string;
}
export type DeliveryClaimOutcome = 'granted' | 'already-claimed' | 'already-complete' | 'exhausted' | 'unavailable';
export interface DeliveryClaimInput {
    verdictId: string;
    conditionGeneration: string;
    sink: DeliverySink;
    clientInstance: string;
    expiresAt: string;
    claimedAt?: string;
}
export interface DeliveryClaimResult {
    outcome: DeliveryClaimOutcome;
    logicalKeyHash?: string;
    claimExpiresAt?: string;
}
/** Bounded, privacy-safe delivery ledger coordinating browser tabs and webhook escalation. */
export declare class DeliveryLedger {
    private readonly entries;
    completed(verdictId: string, conditionGeneration: string, sink?: DeliverySink): boolean;
    exhausted(verdictId: string, conditionGeneration: string, now?: number, sink?: DeliverySink): boolean;
    claim(input: DeliveryClaimInput): DeliveryClaimResult;
    record(input: DeliveryRecordInput): void;
    restore(entries: readonly PersistedDeliveryEntry[]): void;
    snapshot(): PersistedDeliveryEntry[];
    size(): number;
    private trim;
}
