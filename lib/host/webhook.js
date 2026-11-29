import { createHmac, randomUUID } from 'node:crypto';
import { validateWebhookUrl } from '../config.js';
const REASON_TITLES = {
    HUMAN_APPROVAL_REQUIRED: 'Approval required in DeepSeek Harness',
    HUMAN_QUESTION_PENDING: 'Question waiting for your answer',
    HOST_UNREACHABLE: 'DeepSeek Harness host unreachable',
    HOST_SUSPECTED_STALL: 'Long-running task appears stalled',
    TOOL_FAILURE_LOOP: 'Repeated tool failure loop detected',
    NO_MEANINGFUL_PROGRESS: 'Task made no meaningful progress',
    SUBAGENT_PRESSURE: 'High subagent concurrency',
    CONTEXT_PRESSURE: 'Session context pressure elevated',
    COMPACTION_OCCURRED: 'Session context compacted',
    TASK_COMPLETED: 'Task completed',
    TASK_FAILED: 'Task failed',
    TASK_ABORTED: 'Task aborted',
    COMPLETION_SUSPICIOUS: 'Task completed with unresolved checks',
    HOST_STALL_RECOVERED: 'Task resumed after stall',
    WEBHOOK_TEST: 'DeepCanary webhook test notification',
};
/** Build a strictly metadata-only payload formatted for the target channel. */
export function formatWebhookBody(format, meta) {
    const headline = `[DeepCanary ${meta.level}] ${meta.title}`;
    const detailLine = meta.waitingMinutes > 0
        ? `${meta.summary} (waiting ${meta.waitingMinutes}m)`
        : meta.summary;
    switch (format) {
        case 'feishu':
            return {
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify({
                    msg_type: 'text',
                    content: { text: `${headline}\n${detailLine}` },
                }),
            };
        case 'dingtalk':
            return {
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify({
                    msgtype: 'text',
                    text: { content: `${headline}\n${detailLine}` },
                }),
            };
        case 'wecom':
            return {
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify({
                    msgtype: 'text',
                    text: { content: `${headline}\n${detailLine}` },
                }),
            };
        case 'bark':
            return {
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify({
                    title: headline,
                    body: detailLine,
                    group: 'DeepCanary',
                    level: meta.level === 'C3' ? 'timeSensitive' : 'active',
                }),
            };
        case 'ntfy':
            return {
                contentType: 'text/plain; charset=utf-8',
                body: detailLine,
                extraHeaders: {
                    Title: headline,
                    Priority: meta.level === 'C3' ? 'high' : 'default',
                    Tags: meta.level === 'C3' ? 'rotating_light,robot' : 'warning,robot',
                },
            };
        case 'generic':
        default:
            return {
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify({
                    schemaVersion: 1,
                    source: 'dsh-deepcanary',
                    ...meta,
                }),
            };
    }
}
export function signWebhookPayload(body, secret) {
    return `sha256=${createHmac('sha256', secret).update(body, 'utf8').digest('hex')}`;
}
export function metadataForItem(item, now = Date.now()) {
    const occurred = Date.parse(item.occurredAt);
    const waitingMinutes = Number.isFinite(occurred) ? Math.max(0, Math.round((now - occurred) / 60_000)) : 0;
    const toolPart = typeof item.messageParams?.toolName === 'string' ? ` | tool: ${item.messageParams.toolName}` : '';
    const countPart = typeof item.messageParams?.failureCount === 'number' ? ` | failures: ${item.messageParams.failureCount}` : '';
    return {
        event: 'attention.alert',
        level: item.level,
        reasonCode: item.reasonCode,
        title: REASON_TITLES[item.reasonCode],
        summary: `Code: ${item.reasonCode}${toolPart}${countPart}`,
        itemId: item.id,
        ...(item.sessionRef ? { sessionRef: item.sessionRef } : {}),
        waitingMinutes,
        occurredAt: item.occurredAt,
        sentAt: new Date(now).toISOString(),
    };
}
export class WebhookDispatcher {
    timers = new Map();
    fetchImpl;
    lastSentAt;
    lastOutcome;
    lastStatusCode;
    disposed = false;
    constructor(fetchImpl = (input, init) => fetch(input, init)) {
        this.fetchImpl = fetchImpl;
    }
    status(config) {
        return {
            enabled: config.enabled,
            configured: config.url.trim().length > 0,
            pendingEscalations: this.timers.size,
            ...(this.lastSentAt === undefined ? {} : { lastSentAt: this.lastSentAt }),
            ...(this.lastOutcome === undefined ? {} : { lastOutcome: this.lastOutcome }),
            ...(this.lastStatusCode === undefined ? {} : { lastStatusCode: this.lastStatusCode }),
        };
    }
    isEligible(config, item) {
        if (!config.enabled || config.url.trim() === '')
            return false;
        if (item.status !== 'open' && item.status !== 'seen')
            return false;
        if (item.mutedUntil !== undefined && Date.parse(item.mutedUntil) > Date.now())
            return false;
        if (config.levels === 'C3')
            return item.level === 'C3';
        return item.level === 'C3' || item.level === 'C2';
    }
    schedule(key, config, delayMs, readItem, onResult) {
        if (this.disposed || !config.enabled || config.url.trim() === '')
            return;
        if (this.timers.has(key))
            return;
        const boundedDelay = Math.max(0, Math.min(60 * 60_000, delayMs));
        const timer = setTimeout(() => {
            this.timers.delete(key);
            if (this.disposed)
                return;
            const current = readItem();
            if (current === undefined || !this.isEligible(config, current))
                return;
            const attemptId = randomUUID().replace(/-/g, '').slice(0, 16);
            void this.deliver(config, metadataForItem(current)).then(result => {
                onResult(result.ok, attemptId);
            });
        }, boundedDelay);
        timer.unref?.();
        this.timers.set(key, timer);
    }
    cancel(key) {
        const timer = this.timers.get(key);
        if (timer === undefined)
            return;
        clearTimeout(timer);
        this.timers.delete(key);
    }
    cancelAll() {
        for (const timer of this.timers.values())
            clearTimeout(timer);
        this.timers.clear();
    }
    dispose() {
        this.disposed = true;
        this.cancelAll();
    }
    async sendTest(config) {
        const testedAt = new Date().toISOString();
        let url;
        try {
            url = validateWebhookUrl(config.url);
        }
        catch (error) {
            return { ok: false, error: error instanceof Error ? error.message : 'invalid webhook URL', testedAt };
        }
        if (!url)
            return { ok: false, error: 'webhook URL is empty', testedAt };
        const meta = {
            event: 'attention.test',
            level: 'C3',
            reasonCode: 'WEBHOOK_TEST',
            title: REASON_TITLES.WEBHOOK_TEST,
            summary: 'Metadata-only connectivity check from DeepCanary. No prompts or transcripts are sent.',
            itemId: 'webhook-test',
            waitingMinutes: 0,
            occurredAt: testedAt,
            sentAt: testedAt,
        };
        const result = await this.deliver({ ...config, url }, meta);
        return {
            ok: result.ok,
            ...(result.statusCode === undefined ? {} : { statusCode: result.statusCode }),
            ...(result.error === undefined ? {} : { error: result.error }),
            testedAt,
        };
    }
    async deliver(config, meta) {
        let url;
        try {
            url = validateWebhookUrl(config.url);
        }
        catch (error) {
            this.recordOutcome(false);
            return { ok: false, error: error instanceof Error ? error.message : 'invalid webhook URL' };
        }
        if (!url)
            return { ok: false, error: 'webhook URL is empty' };
        const formatted = formatWebhookBody(config.format, meta);
        const headers = {
            'content-type': formatted.contentType,
            'user-agent': 'dsh-deepcanary-webhook',
            ...(formatted.extraHeaders ?? {}),
        };
        if (config.secret)
            headers['x-deepcanary-signature-256'] = signWebhookPayload(formatted.body, config.secret);
        for (let attempt = 0; attempt < 2; attempt += 1) {
            try {
                const response = await this.fetchImpl(url, {
                    method: 'POST',
                    headers,
                    body: formatted.body,
                    signal: AbortSignal.timeout(5_000),
                });
                this.recordOutcome(response.ok, response.status);
                if (response.ok)
                    return { ok: true, statusCode: response.status };
                if (response.status >= 400 && response.status < 500 && response.status !== 429) {
                    return { ok: false, statusCode: response.status, error: `HTTP ${response.status}` };
                }
            }
            catch (error) {
                this.recordOutcome(false);
                if (attempt === 1) {
                    return { ok: false, error: error instanceof Error ? error.name : 'network-error' };
                }
            }
            await new Promise(resolve => setTimeout(resolve, 600));
        }
        return { ok: false, ...(this.lastStatusCode === undefined ? {} : { statusCode: this.lastStatusCode }), error: 'delivery-failed' };
    }
    recordOutcome(ok, statusCode) {
        this.lastSentAt = new Date().toISOString();
        this.lastOutcome = ok ? 'ok' : 'error';
        this.lastStatusCode = statusCode;
    }
}
