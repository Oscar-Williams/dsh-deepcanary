import type { AttentionLevel, InboxItem, ReasonCode, WebhookConfig, WebhookDeliveryStatus, WebhookFormat, WebhookTestResult } from '../types.js';
export interface WebhookPayloadMetadata {
    event: 'attention.alert' | 'attention.test';
    level: AttentionLevel;
    reasonCode: ReasonCode | 'WEBHOOK_TEST';
    title: string;
    summary: string;
    itemId: string;
    sessionRef?: string;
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
/** Build a strictly metadata-only payload formatted for the target channel. */
export declare function formatWebhookBody(format: WebhookFormat, meta: WebhookPayloadMetadata): {
    contentType: string;
    body: string;
    extraHeaders?: Record<string, string>;
};
export declare function signWebhookPayload(body: string, secret: string): string;
export declare function metadataForItem(item: InboxItem, now?: number): WebhookPayloadMetadata;
export declare class WebhookDispatcher {
    private readonly timers;
    private readonly fetchImpl;
    private lastSentAt;
    private lastOutcome;
    private lastStatusCode;
    private disposed;
    constructor(fetchImpl?: WebhookFetchLike);
    status(config: WebhookConfig): WebhookDeliveryStatus;
    isEligible(config: WebhookConfig, item: InboxItem): boolean;
    schedule(key: string, config: WebhookConfig, delayMs: number, readItem: () => InboxItem | undefined, onResult: (ok: boolean, attemptId: string) => void): void;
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
