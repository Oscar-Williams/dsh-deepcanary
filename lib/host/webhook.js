import { createHmac, randomUUID } from 'node:crypto';
import { sanitizeWorkspaceLabel, validateWebhookUrl } from '../config.js';
const SAFE_TOOL_TOKEN = /^[A-Za-z][A-Za-z0-9_.:/-]{0,63}$/;
const MAX_RESPONSE_BODY_BYTES = 4_096;
const REASON_TITLES = {
    HUMAN_APPROVAL_REQUIRED: 'Approval required in DeepSeek Harness',
    HUMAN_QUESTION_PENDING: 'Question waiting for your answer',
    HOST_UNREACHABLE: 'DeepSeek Harness host unreachable',
    HOST_SUSPECTED_STALL: 'Long-running task appears stalled',
    TOOL_FAILURE_LOOP: 'Repeated tool failure loop detected',
    TOOL_SPIN_LOOP: 'Possible zero-progress tool spin loop detected',
    COMPACTION_CHURN: 'Repeated context compaction churn detected',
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
/** Official Feishu/Lark bot custom webhook v2 signature: base64(HMAC-SHA256(key = `${ts}\n${secret}`, msg = '')). */
export function signFeishuPayload(timestampSec, secret) {
    return createHmac('sha256', `${timestampSec}\n${secret}`).update('', 'utf8').digest('base64');
}
/** Official DingTalk bot signature: base64(HMAC-SHA256(key = secret, msg = `${tsMs}\n${secret}`)). */
export function signDingTalkPayload(timestampMs, secret) {
    return createHmac('sha256', secret).update(`${timestampMs}\n${secret}`, 'utf8').digest('base64');
}
/** Build a strictly metadata-only payload formatted for the target channel. */
export function formatWebhookBody(format, meta, options = {}) {
    const stagePrefix = meta.escalationStage === 2 ? '[Reminder #2] ' : '';
    const wsPrefix = meta.workspaceLabel ? `[${meta.workspaceLabel}] ` : '';
    const headline = `${stagePrefix}[DeepCanary ${meta.level}] ${wsPrefix}${meta.title}`;
    const detailLine = meta.waitingMinutes > 0
        ? `${meta.summary} (waiting ${meta.waitingMinutes}m)`
        : meta.summary;
    const nowMs = options.nowMs ?? Date.now();
    const secret = options.secret?.trim() ?? '';
    switch (format) {
        case 'feishu': {
            const payload = {
                msg_type: 'text',
                content: { text: `${headline}\n${detailLine}` },
            };
            if (secret) {
                const ts = String(Math.floor(nowMs / 1000));
                payload.timestamp = ts;
                payload.sign = signFeishuPayload(ts, secret);
            }
            return {
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify(payload),
            };
        }
        case 'dingtalk': {
            const urlQuery = secret
                ? (() => {
                    const ts = String(nowMs);
                    return { timestamp: ts, sign: signDingTalkPayload(ts, secret) };
                })()
                : undefined;
            return {
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify({
                    msgtype: 'text',
                    text: { content: `${headline}\n${detailLine}` },
                }),
                ...(urlQuery ? { urlQuery } : {}),
            };
        }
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
                    level: meta.level === 'C3' || meta.escalationStage === 2 ? 'timeSensitive' : 'active',
                }),
            };
        case 'ntfy':
            return {
                contentType: 'text/plain; charset=utf-8',
                body: detailLine,
                extraHeaders: {
                    Title: headline,
                    Priority: meta.escalationStage === 2 ? 'urgent' : meta.level === 'C3' ? 'high' : 'default',
                    Tags: meta.level === 'C3' ? 'rotating_light,robot' : 'warning,robot',
                },
            };
        case 'slack':
            return {
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify({
                    text: `${headline}\n${detailLine}`,
                }),
            };
        case 'discord':
            return {
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify({
                    content: `${headline}\n${detailLine}`,
                }),
            };
        case 'telegram':
            return {
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify({
                    text: `${headline}\n${detailLine}`,
                    disable_web_page_preview: true,
                }),
            };
        case 'pushover':
            return {
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify({
                    title: headline,
                    message: detailLine,
                    priority: meta.escalationStage === 2 ? 1 : meta.level === 'C3' ? 1 : 0,
                }),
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
/**
 * Build strictly metadata-only outbound webhook payload:
 * - Never includes raw session titles, prompts, or free text.
 * - Outbound workspaceLabel ONLY emits an explicitly user-authorized workspaceAlias (never falls back to raw directory name).
 */
export function metadataForItem(item, now = Date.now(), options = {}) {
    const firstOccurred = Date.parse(item.firstOccurredAt ?? item.occurredAt);
    const waitingMinutes = Number.isFinite(firstOccurred) ? Math.max(0, Math.round((now - firstOccurred) / 60_000)) : 0;
    const rawTool = item.messageParams?.toolName;
    const safeTool = typeof rawTool === 'string' && SAFE_TOOL_TOKEN.test(rawTool.trim()) ? rawTool.trim() : undefined;
    const toolPart = safeTool ? ` | tool: ${safeTool}` : '';
    const countPart = typeof item.messageParams?.failureCount === 'number' ? ` | failures: ${item.messageParams.failureCount}` : '';
    // Privacy rule: outbound workspace label requires an explicit authorized workspaceAlias; never emit raw directory basename.
    const safeWorkspace = options.includeWorkspaceLabel === true && typeof options.workspaceAlias === 'string'
        ? sanitizeWorkspaceLabel(options.workspaceAlias)
        : undefined;
    return {
        event: 'attention.alert',
        level: item.level,
        reasonCode: item.reasonCode,
        title: REASON_TITLES[item.reasonCode],
        summary: `Code: ${item.reasonCode}${toolPart}${countPart}`,
        itemId: item.id,
        ...(item.sessionRef ? { sessionRef: item.sessionRef } : {}),
        ...(safeWorkspace ? { workspaceLabel: safeWorkspace } : {}),
        ...(options.escalationStage ? { escalationStage: options.escalationStage } : {}),
        waitingMinutes,
        occurredAt: item.firstOccurredAt ?? item.occurredAt,
        sentAt: new Date(now).toISOString(),
    };
}
async function verifyPlatformResponse(format, response) {
    if (!response.ok) {
        try {
            await response.body?.cancel?.();
        }
        catch { /* ignore */ }
        return { ok: false, error: `http-${response.status}` };
    }
    const needsJsonCheck = format === 'feishu' || format === 'dingtalk' || format === 'wecom' || format === 'telegram' || format === 'pushover';
    if (!needsJsonCheck || typeof response.text !== 'function') {
        try {
            await response.body?.cancel?.();
        }
        catch { /* ignore */ }
        return { ok: true };
    }
    try {
        const raw = (await response.text()).slice(0, MAX_RESPONSE_BODY_BYTES);
        if (!raw.trim())
            return { ok: true };
        const parsed = JSON.parse(raw);
        if (format === 'feishu' && typeof parsed.code === 'number' && parsed.code !== 0) {
            return { ok: false, error: 'platform-rejected' };
        }
        if ((format === 'dingtalk' || format === 'wecom') && typeof parsed.errcode === 'number' && parsed.errcode !== 0) {
            return { ok: false, error: 'platform-rejected' };
        }
        if (format === 'telegram' && parsed.ok === false) {
            return { ok: false, error: 'platform-rejected' };
        }
        if (format === 'pushover' && typeof parsed.status === 'number' && parsed.status !== 1) {
            return { ok: false, error: 'platform-rejected' };
        }
        return { ok: true };
    }
    catch {
        return { ok: true };
    }
}
function classifyErrorCode(error) {
    if (error instanceof Error) {
        if (error.name === 'AbortError' || error.name === 'TimeoutError')
            return 'timeout';
        if (error.name === 'TypeError')
            return 'invalid-target';
    }
    return 'network-error';
}
function sleepAbortable(ms, signal) {
    if (signal.aborted)
        return Promise.resolve(false);
    if (ms <= 0)
        return Promise.resolve(true);
    return new Promise(resolve => {
        const onAbort = () => {
            clearTimeout(timer);
            resolve(false);
        };
        const timer = setTimeout(() => {
            signal.removeEventListener('abort', onAbort);
            resolve(!signal.aborted);
        }, ms);
        timer.unref?.();
        signal.addEventListener('abort', onAbort, { once: true });
    });
}
export class WebhookDispatcher {
    timers = new Map();
    inFlight = new Map();
    keyGeneration = new Map();
    fetchImpl;
    retryDelaysMs;
    attemptTimeoutMs;
    testDeadlineMs;
    lastSentAt;
    lastOutcome;
    lastStatusCode;
    lastError;
    disposed = false;
    constructor(fetchImpl = (input, init) => fetch(input, init), options = {}) {
        this.fetchImpl = fetchImpl;
        this.retryDelaysMs = options.retryDelaysMs ?? [500, 2_000];
        this.attemptTimeoutMs = options.attemptTimeoutMs ?? 5_000;
        this.testDeadlineMs = options.testDeadlineMs ?? 4_500;
    }
    status(config) {
        return {
            enabled: config.enabled,
            configured: config.url.trim().length > 0,
            pendingEscalations: this.timers.size + this.inFlight.size,
            ...(this.lastSentAt === undefined ? {} : { lastSentAt: this.lastSentAt }),
            ...(this.lastOutcome === undefined ? {} : { lastOutcome: this.lastOutcome }),
            ...(this.lastStatusCode === undefined ? {} : { lastStatusCode: this.lastStatusCode }),
            ...(this.lastError === undefined ? {} : { lastError: this.lastError }),
        };
    }
    isEligible(config, item) {
        if (!config.enabled || config.url.trim() === '')
            return false;
        if (item.status !== 'open' && item.status !== 'seen')
            return false;
        if (item.mutedUntil !== undefined && Date.parse(item.mutedUntil) > Date.now())
            return false;
        // Respect policy downgrades: C2 items downgraded to INBOX/DIGEST must not bypass into webhook escalation.
        if (item.level === 'C2' && item.action !== 'INTERRUPT' && item.action !== 'ESCALATE')
            return false;
        if (config.levels === 'C3')
            return item.level === 'C3';
        return item.level === 'C3' || item.level === 'C2';
    }
    schedule(key, delayMs, readContext, onResult) {
        if (this.disposed)
            return;
        if (this.timers.has(key) || this.inFlight.has(key))
            return;
        const gen = (this.keyGeneration.get(key) ?? 0) + 1;
        this.keyGeneration.set(key, gen);
        const boundedDelay = Math.max(0, Math.min(180 * 60_000, delayMs));
        const timer = setTimeout(() => {
            this.timers.delete(key);
            if (this.disposed || this.keyGeneration.get(key) !== gen)
                return;
            const initial = readContext();
            if (initial === undefined || !this.isEligible(initial.config, initial.item))
                return;
            const attemptId = randomUUID().replace(/-/g, '').slice(0, 16);
            const controller = new AbortController();
            this.inFlight.set(key, controller);
            void this.deliverScheduled(key, gen, initial.targetVersion, readContext, controller.signal)
                .then(result => {
                if (this.disposed || this.keyGeneration.get(key) !== gen || result.aborted)
                    return;
                onResult(result.ok, attemptId);
            })
                .finally(() => {
                if (this.inFlight.get(key) === controller)
                    this.inFlight.delete(key);
            });
        }, boundedDelay);
        timer.unref?.();
        this.timers.set(key, timer);
    }
    cancel(key) {
        for (const candidate of [key, `${key}:stage2`]) {
            this.keyGeneration.set(candidate, (this.keyGeneration.get(candidate) ?? 0) + 1);
            const timer = this.timers.get(candidate);
            if (timer !== undefined) {
                clearTimeout(timer);
                this.timers.delete(candidate);
            }
            const controller = this.inFlight.get(candidate);
            if (controller !== undefined) {
                this.inFlight.delete(candidate);
                controller.abort();
            }
        }
    }
    cancelAll() {
        for (const key of new Set([...this.timers.keys(), ...this.inFlight.keys(), ...this.keyGeneration.keys()])) {
            this.keyGeneration.set(key, (this.keyGeneration.get(key) ?? 0) + 1);
        }
        for (const timer of this.timers.values())
            clearTimeout(timer);
        this.timers.clear();
        for (const controller of this.inFlight.values())
            controller.abort();
        this.inFlight.clear();
    }
    dispose() {
        this.disposed = true;
        this.cancelAll();
    }
    /**
     * Synchronous user-initiated webhook test:
     * - Single attempt only (zero retries) so it NEVER stalls Desktop's 10s update drain lock.
     * - Bounded total deadline propagated via AbortSignal into fetch.
     */
    async sendTest(config, callerSignal) {
        const testedAt = new Date().toISOString();
        let url;
        try {
            url = validateWebhookUrl(config.url);
        }
        catch {
            return { ok: false, error: 'invalid-target', testedAt };
        }
        if (!url)
            return { ok: false, error: 'empty-target', testedAt };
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
        const key = `test:${randomUUID().slice(0, 8)}`;
        const controller = new AbortController();
        const deadlineTimer = setTimeout(() => controller.abort(), this.testDeadlineMs);
        deadlineTimer.unref?.();
        const onCallerAbort = () => controller.abort();
        callerSignal?.addEventListener('abort', onCallerAbort, { once: true });
        if (callerSignal?.aborted || this.disposed)
            controller.abort();
        this.inFlight.set(key, controller);
        try {
            const result = await this.deliverSingle({ ...config, url }, meta, controller.signal, this.testDeadlineMs);
            return {
                ok: result.ok,
                ...(result.statusCode === undefined ? {} : { statusCode: result.statusCode }),
                ...(result.error === undefined ? {} : { error: result.error }),
                testedAt,
            };
        }
        finally {
            clearTimeout(deadlineTimer);
            callerSignal?.removeEventListener('abort', onCallerAbort);
            this.inFlight.delete(key);
        }
    }
    async deliver(config, meta, options = {}) {
        const controller = new AbortController();
        const onExternalAbort = () => controller.abort();
        options.signal?.addEventListener('abort', onExternalAbort, { once: true });
        if (options.signal?.aborted || this.disposed)
            controller.abort();
        const key = `direct:${randomUUID().slice(0, 8)}`;
        this.inFlight.set(key, controller);
        const maxAttempts = options.maxAttempts ?? (this.retryDelaysMs.length + 1);
        try {
            let lastResult = { ok: false, error: 'delivery-failed' };
            for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
                if (this.disposed || controller.signal.aborted)
                    return { ok: false, aborted: true, error: 'aborted' };
                lastResult = await this.deliverSingle(config, meta, controller.signal, this.attemptTimeoutMs);
                if (lastResult.ok || lastResult.aborted)
                    return lastResult;
                if (lastResult.statusCode !== undefined && lastResult.statusCode >= 400 && lastResult.statusCode < 500 && lastResult.statusCode !== 429) {
                    return lastResult;
                }
                if (lastResult.error === 'invalid-target' || lastResult.error === 'empty-target' || lastResult.error === 'platform-rejected') {
                    return lastResult;
                }
                if (attempt < maxAttempts - 1) {
                    const waitMs = this.retryDelaysMs[attempt] ?? 500;
                    const continued = await sleepAbortable(waitMs, controller.signal);
                    if (!continued || this.disposed)
                        return { ok: false, aborted: true, error: 'aborted' };
                }
            }
            return lastResult;
        }
        finally {
            options.signal?.removeEventListener('abort', onExternalAbort);
            this.inFlight.delete(key);
        }
    }
    async deliverScheduled(key, gen, initialTargetVersion, readContext, signal) {
        const maxAttempts = this.retryDelaysMs.length + 1;
        let lastResult = { ok: false, error: 'delivery-failed' };
        for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
            if (this.disposed || signal.aborted || this.keyGeneration.get(key) !== gen) {
                return { ok: false, aborted: true, error: 'aborted' };
            }
            const fresh = readContext();
            if (fresh === undefined || fresh.targetVersion !== initialTargetVersion || !this.isEligible(fresh.config, fresh.item)) {
                return { ok: false, aborted: true, error: 'aborted' };
            }
            const meta = metadataForItem(fresh.item, Date.now(), {
                includeWorkspaceLabel: fresh.config.includeWorkspaceLabel,
                ...(fresh.workspaceAlias ? { workspaceAlias: fresh.workspaceAlias } : {}),
                escalationStage: fresh.escalationStage,
            });
            lastResult = await this.deliverSingle(fresh.config, meta, signal, this.attemptTimeoutMs);
            if (lastResult.ok || lastResult.aborted)
                return lastResult;
            if (lastResult.statusCode !== undefined && lastResult.statusCode >= 400 && lastResult.statusCode < 500 && lastResult.statusCode !== 429) {
                return lastResult;
            }
            if (lastResult.error === 'invalid-target' || lastResult.error === 'empty-target' || lastResult.error === 'platform-rejected') {
                return lastResult;
            }
            if (attempt < maxAttempts - 1) {
                const waitMs = this.retryDelaysMs[attempt] ?? 500;
                const continued = await sleepAbortable(waitMs, signal);
                if (!continued || this.disposed || this.keyGeneration.get(key) !== gen) {
                    return { ok: false, aborted: true, error: 'aborted' };
                }
            }
        }
        return lastResult;
    }
    async deliverSingle(config, meta, parentSignal, timeoutMs) {
        if (this.disposed || parentSignal.aborted)
            return { ok: false, aborted: true, error: 'aborted' };
        let url;
        try {
            url = validateWebhookUrl(config.url);
        }
        catch {
            this.recordOutcome(false, undefined, 'invalid-target');
            return { ok: false, error: 'invalid-target' };
        }
        if (!url)
            return { ok: false, error: 'empty-target' };
        const formatted = formatWebhookBody(config.format, meta, { secret: config.secret });
        let targetUrl = url;
        if (formatted.urlQuery) {
            const parsed = new URL(url);
            for (const [k, v] of Object.entries(formatted.urlQuery))
                parsed.searchParams.set(k, v);
            targetUrl = parsed.toString();
        }
        const headers = {
            'content-type': formatted.contentType,
            'user-agent': 'dsh-deepcanary-webhook',
            ...(formatted.extraHeaders ?? {}),
        };
        if (config.secret)
            headers['x-deepcanary-signature-256'] = signWebhookPayload(formatted.body, config.secret);
        const attemptController = new AbortController();
        const onParentAbort = () => attemptController.abort();
        parentSignal.addEventListener('abort', onParentAbort, { once: true });
        const timer = setTimeout(() => attemptController.abort(), timeoutMs);
        timer.unref?.();
        try {
            const response = await this.fetchImpl(targetUrl, {
                method: 'POST',
                headers,
                body: formatted.body,
                redirect: 'error',
                signal: attemptController.signal,
            });
            const checked = await verifyPlatformResponse(config.format, response);
            if (checked.ok) {
                this.recordOutcome(true, response.status);
                return { ok: true, statusCode: response.status };
            }
            const errCode = checked.error ?? `http-${response.status}`;
            this.recordOutcome(false, response.status, errCode);
            return { ok: false, statusCode: response.status, error: errCode };
        }
        catch (error) {
            if (parentSignal.aborted || this.disposed) {
                return { ok: false, aborted: true, error: 'aborted' };
            }
            const errCode = classifyErrorCode(error);
            this.recordOutcome(false, undefined, errCode);
            return { ok: false, error: errCode };
        }
        finally {
            clearTimeout(timer);
            parentSignal.removeEventListener('abort', onParentAbort);
        }
    }
    recordOutcome(ok, statusCode, error) {
        this.lastSentAt = new Date().toISOString();
        this.lastOutcome = ok ? 'ok' : 'error';
        this.lastStatusCode = statusCode;
        this.lastError = ok ? undefined : error;
    }
}
