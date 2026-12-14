import type { AttentionAction, AttentionLevel, CanarySignal, PublicSnapshot, ReasonCode, RuntimeStatus } from './types.js';
export type ExternalToolCategory = 'shell' | 'filesystem' | 'network' | 'browser' | 'mcp' | 'subagent' | 'other';
export interface ExternalSignalInput {
    readonly sourcePlugin: string;
    readonly kind: ReasonCode;
    /** Optional legacy caller field; ignored for storage/output to enforce zero-prose privacy. */
    readonly summary?: string;
    readonly sessionId?: string;
    /** Optional closed tool category; free-form tool names are never echoed from external callers. */
    readonly toolCategory?: ExternalToolCategory;
    readonly dedupeKey?: string;
}
export interface ExternalReportReceipt {
    readonly eventId: string;
    readonly level: AttentionLevel;
    readonly action: AttentionAction;
    readonly reasonCode: ReasonCode;
    readonly policyVersion: string;
}
export interface DeepCanaryExtensionApi {
    readonly version: string;
    reportSignal(input: ExternalSignalInput): Promise<ExternalReportReceipt | undefined>;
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
 * - External plugins can NEVER emit recovery signals (e.g. HOST_STALL_RECOVERED).
 * - Zero free prose: summary and evidence text are ALWAYS generated from closed internal enums.
 */
export declare function buildExternalCanarySignal(input: ExternalSignalInput, now?: number): CanarySignal;
export declare function createExtensionApi(service: {
    ingest(signal: CanarySignal): Promise<{
        eventId: string;
        level: AttentionLevel;
        action: AttentionAction;
        reasonCode: ReasonCode;
        policyVersion: string;
    } | undefined>;
    hasKnownSession?(sessionId: string): boolean;
    snapshot(): PublicSnapshot;
    status(): RuntimeStatus;
    events: {
        subscribe(listener: (delta: {
            revision: number;
            reason: string;
        }) => void): () => void;
    };
}): DeepCanaryExtensionApi;
