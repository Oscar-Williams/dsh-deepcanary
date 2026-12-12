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
export interface WebhookFetchLike {
    (input: string, init?: RequestInit): Promise<{
        ok: boolean;
        status: number;
    }>;
}
export interface WebhookDispatcherOptions {
    retryDelaysMs?: readonly number[];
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
export declare function metadataForItem(item: InboxItem, now?: number, options?: {
    includeWorkspaceLabel?: boolean;
    workspaceAlias?: string;
    escalationStage?: 1 | 2;
}): WebhookPayloadMetadata;
export declare class WebhookDispatcher {
    private readonly timers;
    private readonly fetchImpl;
    private readonly retryDelaysMs;
    private lastSentAt;
    private lastOutcome;
    private lastStatusCode;
    private lastError;
    private disposed;
    constructor(fetchImpl?: WebhookFetchLike, options?: WebhookDispatcherOptions);
    status(config: WebhookConfig): WebhookDeliveryStatus;
    isEligible(config: WebhookConfig, item: InboxItem): boolean;
    schedule(key: string, config: WebhookConfig, delayMs: number, readItem: () => InboxItem | undefined, onResult: (ok: boolean, attemptId: string) => void, options?: {
        workspaceAlias?: string;
        escalationStage?: 1 | 2;
    }): void;
    cancel(key: string): void;
    cancelAll(): void;
    dispose(): void;
    sendTest(config: WebhookConfig): Promise<WebhookTestResult>;
    deliver(config: WebhookConfig, meta: WebhookPayloadMetadata): Promise<{
        ok: boolean;
        statusCode?: number;
        error?: string;
    }>;
    private recordOutcome;
}
