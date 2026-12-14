import type { AttentionLevel, InboxItem, ReasonCode, WebhookConfig, WebhookDeliveryStatus, WebhookFormat, WebhookTestResult } from '../types.js';
export interface WebhookPayloadMetadata {
    event: 'attention.alert' | 'attention.test';
    level: AttentionLevel;
    reasonCode: ReasonCode | 'WEBHOOK_TEST';
    title: string;
    summary: string;
    itemId: string;
    sessionRef?: string;
    workspaceLabel?: string;
    escalationStage?: 1 | 2;
    waitingMinutes: number;
    occurredAt: string;
    sentAt: string;
}
export interface WebhookResponseLike {
    ok: boolean;
    status: number;
    text?: () => Promise<string>;
    body?: {
        cancel?: () => Promise<unknown>;
    } | null;
}
export interface WebhookFetchLike {
    (input: string, init?: RequestInit): Promise<WebhookResponseLike>;
}
export interface WebhookDispatcherOptions {
    retryDelaysMs?: readonly number[];
    attemptTimeoutMs?: number;
    testDeadlineMs?: number;
}
export interface ScheduledWebhookContext {
    config: WebhookConfig;
    item: InboxItem;
    workspaceAlias?: string;
    escalationStage: 1 | 2;
    targetVersion: string;
}
/** Official Feishu/Lark bot custom webhook v2 signature: base64(HMAC-SHA256(key = `${ts}\n${secret}`, msg = '')). */
export declare function signFeishuPayload(timestampSec: string, secret: string): string;
/** Official DingTalk bot signature: base64(HMAC-SHA256(key = secret, msg = `${tsMs}\n${secret}`)). */
export declare function signDingTalkPayload(timestampMs: string, secret: string): string;
/** Build a strictly metadata-only payload formatted for the target channel. */
export declare function formatWebhookBody(format: WebhookFormat, meta: WebhookPayloadMetadata, options?: {
    secret?: string;
    nowMs?: number;
}): {
    contentType: string;
    body: string;
    extraHeaders?: Record<string, string>;
    urlQuery?: Record<string, string>;
};
export declare function signWebhookPayload(body: string, secret: string): string;
/**
 * Build strictly metadata-only outbound webhook payload:
 * - Never includes raw session titles, prompts, or free text.
 * - Outbound workspaceLabel ONLY emits an explicitly user-authorized workspaceAlias (never falls back to raw directory name).
 */
export declare function metadataForItem(item: InboxItem, now?: number, options?: {
    includeWorkspaceLabel?: boolean;
    workspaceAlias?: string;
    escalationStage?: 1 | 2;
}): WebhookPayloadMetadata;
export declare class WebhookDispatcher {
    private readonly timers;
    private readonly inFlight;
    private readonly keyGeneration;
    private readonly fetchImpl;
    private readonly retryDelaysMs;
    private readonly attemptTimeoutMs;
    private readonly testDeadlineMs;
    private lastSentAt;
    private lastOutcome;
    private lastStatusCode;
    private lastError;
    private disposed;
    constructor(fetchImpl?: WebhookFetchLike, options?: WebhookDispatcherOptions);
    status(config: WebhookConfig): WebhookDeliveryStatus;
    isEligible(config: WebhookConfig, item: InboxItem): boolean;
    schedule(key: string, delayMs: number, readContext: () => ScheduledWebhookContext | undefined, onResult: (ok: boolean, attemptId: string) => void): void;
    cancel(key: string): void;
    cancelAll(): void;
    dispose(): void;
    /**
     * Synchronous user-initiated webhook test:
     * - Single attempt only (zero retries) so it NEVER stalls Desktop's 10s update drain lock.
     * - Bounded total deadline propagated via AbortSignal into fetch.
     */
    sendTest(config: WebhookConfig, callerSignal?: AbortSignal): Promise<WebhookTestResult>;
    deliver(config: WebhookConfig, meta: WebhookPayloadMetadata, options?: {
        signal?: AbortSignal;
        maxAttempts?: number;
    }): Promise<{
        ok: boolean;
        statusCode?: number;
        error?: string;
        aborted?: boolean;
    }>;
    private deliverScheduled;
    private deliverSingle;
    private recordOutcome;
}
