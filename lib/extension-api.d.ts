import type { AttentionVerdict, CanarySignal, PublicSnapshot, ReasonCode, RuntimeStatus } from './types.js';
export interface ExternalSignalInput {
    readonly sourcePlugin: string;
    readonly kind: ReasonCode;
    readonly summary: string;
    readonly sessionId?: string;
    readonly workspaceLabel?: string;
    readonly toolName?: string;
    readonly dedupeKey?: string;
}
export interface DeepCanaryExtensionApi {
    readonly version: string;
    reportSignal(input: ExternalSignalInput): Promise<AttentionVerdict | undefined>;
    getSnapshot(): PublicSnapshot;
    getStatus(): RuntimeStatus;
    subscribe(listener: (delta: {
        revision: number;
        reason: string;
    }) => void): () => void;
}
declare module '@deepseek-ai/cordis' {
    interface Context {
        deepcanary?: DeepCanaryExtensionApi;
    }
}
/**
 * Validate and normalize an external plugin signal under strict privacy & authority boundaries:
 * - Authority is strictly capped at `derived` (external plugins can NEVER forge C3).
 * - Rejects sensitive content patterns, raw prompts, credentials, or disallowed reason codes.
 */
export declare function buildExternalCanarySignal(input: ExternalSignalInput, now?: number): CanarySignal;
export declare function createExtensionApi(service: {
    ingest(signal: CanarySignal): Promise<AttentionVerdict | undefined>;
    snapshot(): PublicSnapshot;
    status(): RuntimeStatus;
    events: {
        subscribe(listener: (delta: {
            revision: number;
            reason: string;
        }) => void): () => void;
    };
}): DeepCanaryExtensionApi;
