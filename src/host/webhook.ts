import { createHmac, randomUUID } from 'node:crypto'
import type {
  AttentionLevel,
  InboxItem,
  ReasonCode,
  WebhookConfig,
  WebhookDeliveryStatus,
  WebhookFormat,
  WebhookTestResult,
} from '../types.js'
import { sanitizeWorkspaceLabel, validateWebhookUrl } from '../config.js'

export interface WebhookPayloadMetadata {
  event: 'attention.alert' | 'attention.test'
  level: AttentionLevel
  reasonCode: ReasonCode | 'WEBHOOK_TEST'
  title: string
  summary: string
  itemId: string
  sessionRef?: string
  workspaceLabel?: string
  escalationStage?: 1 | 2
  waitingMinutes: number
  occurredAt: string
  sentAt: string
}

export interface WebhookFetchLike {
  (input: string, init?: RequestInit): Promise<{ ok: boolean; status: number }>
}

export interface WebhookDispatcherOptions {
  retryDelaysMs?: readonly number[]
}

const REASON_TITLES: Record<ReasonCode | 'WEBHOOK_TEST', string> = {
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
}

/** Official Feishu/Lark bot custom webhook v2 signature: base64(HMAC-SHA256(key = `${ts}\n${secret}`, msg = '')). */
export function signFeishuPayload(timestampSec: string, secret: string): string {
  return createHmac('sha256', `${timestampSec}\n${secret}`).update('', 'utf8').digest('base64')
}

/** Official DingTalk bot signature: base64(HMAC-SHA256(key = secret, msg = `${tsMs}\n${secret}`)). */
export function signDingTalkPayload(timestampMs: string, secret: string): string {
  return createHmac('sha256', secret).update(`${timestampMs}\n${secret}`, 'utf8').digest('base64')
}

/** Build a strictly metadata-only payload formatted for the target channel. */
export function formatWebhookBody(
  format: WebhookFormat,
  meta: WebhookPayloadMetadata,
  options: { secret?: string; nowMs?: number } = {},
): {
  contentType: string
  body: string
  extraHeaders?: Record<string, string>
  urlQuery?: Record<string, string>
} {
  const stagePrefix = meta.escalationStage === 2 ? '[Reminder #2] ' : ''
  const wsPrefix = meta.workspaceLabel ? `[${meta.workspaceLabel}] ` : ''
  const headline = `${stagePrefix}[DeepCanary ${meta.level}] ${wsPrefix}${meta.title}`
  const detailLine = meta.waitingMinutes > 0
    ? `${meta.summary} (waiting ${meta.waitingMinutes}m)`
    : meta.summary
  const nowMs = options.nowMs ?? Date.now()
  const secret = options.secret?.trim() ?? ''

  switch (format) {
    case 'feishu': {
      const payload: Record<string, unknown> = {
        msg_type: 'text',
        content: { text: `${headline}\n${detailLine}` },
      }
      if (secret) {
        const ts = String(Math.floor(nowMs / 1000))
        payload.timestamp = ts
        payload.sign = signFeishuPayload(ts, secret)
      }
      return {
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify(payload),
      }
    }
    case 'dingtalk': {
      const urlQuery: Record<string, string> | undefined = secret
        ? (() => {
            const ts = String(nowMs)
            return { timestamp: ts, sign: signDingTalkPayload(ts, secret) }
          })()
        : undefined
      return {
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({
          msgtype: 'text',
          text: { content: `${headline}\n${detailLine}` },
        }),
        ...(urlQuery ? { urlQuery } : {}),
      }
    }
    case 'wecom':
      return {
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({
          msgtype: 'text',
          text: { content: `${headline}\n${detailLine}` },
        }),
      }
    case 'bark':
      return {
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({
          title: headline,
          body: detailLine,
          group: 'DeepCanary',
          level: meta.level === 'C3' || meta.escalationStage === 2 ? 'timeSensitive' : 'active',
        }),
      }
    case 'ntfy':
      return {
        contentType: 'text/plain; charset=utf-8',
        body: detailLine,
        extraHeaders: {
          Title: headline,
          Priority: meta.escalationStage === 2 ? 'urgent' : meta.level === 'C3' ? 'high' : 'default',
          Tags: meta.level === 'C3' ? 'rotating_light,robot' : 'warning,robot',
        },
      }
    case 'slack':
      return {
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({
          text: `${headline}\n${detailLine}`,
        }),
      }
    case 'discord':
      return {
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({
          content: `${headline}\n${detailLine}`,
        }),
      }
    case 'telegram':
      return {
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({
          text: `${headline}\n${detailLine}`,
          disable_web_page_preview: true,
        }),
      }
    case 'pushover':
      return {
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({
          title: headline,
          message: detailLine,
          priority: meta.escalationStage === 2 ? 1 : meta.level === 'C3' ? 1 : 0,
        }),
      }
    case 'generic':
    default:
      return {
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({
          schemaVersion: 1,
          source: 'dsh-deepcanary',
          ...meta,
        }),
      }
  }
}

export function signWebhookPayload(body: string, secret: string): string {
  return `sha256=${createHmac('sha256', secret).update(body, 'utf8').digest('hex')}`
}

export function metadataForItem(
  item: InboxItem,
  now = Date.now(),
  options: { includeWorkspaceLabel?: boolean; workspaceAlias?: string; escalationStage?: 1 | 2 } = {},
): WebhookPayloadMetadata {
  const occurred = Date.parse(item.occurredAt)
  const waitingMinutes = Number.isFinite(occurred) ? Math.max(0, Math.round((now - occurred) / 60_000)) : 0
  const toolPart = typeof item.messageParams?.toolName === 'string' ? ` | tool: ${item.messageParams.toolName}` : ''
  const countPart = typeof item.messageParams?.failureCount === 'number' ? ` | failures: ${item.messageParams.failureCount}` : ''
  const safeWorkspace = options.includeWorkspaceLabel === true
    ? sanitizeWorkspaceLabel(options.workspaceAlias ?? item.workspaceLabel)
    : undefined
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
    occurredAt: item.occurredAt,
    sentAt: new Date(now).toISOString(),
  }
}

export class WebhookDispatcher {
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>()
  private readonly fetchImpl: WebhookFetchLike
  private readonly retryDelaysMs: readonly number[]
  private lastSentAt: string | undefined
  private lastOutcome: 'ok' | 'error' | undefined
  private lastStatusCode: number | undefined
  private lastError: string | undefined
  private disposed = false

  constructor(
    fetchImpl: WebhookFetchLike = (input, init) => fetch(input, init),
    options: WebhookDispatcherOptions = {},
  ) {
    this.fetchImpl = fetchImpl
    this.retryDelaysMs = options.retryDelaysMs ?? [500, 2_000]
  }

  status(config: WebhookConfig): WebhookDeliveryStatus {
    return {
      enabled: config.enabled,
      configured: config.url.trim().length > 0,
      pendingEscalations: this.timers.size,
      ...(this.lastSentAt === undefined ? {} : { lastSentAt: this.lastSentAt }),
      ...(this.lastOutcome === undefined ? {} : { lastOutcome: this.lastOutcome }),
      ...(this.lastStatusCode === undefined ? {} : { lastStatusCode: this.lastStatusCode }),
      ...(this.lastError === undefined ? {} : { lastError: this.lastError }),
    }
  }

  isEligible(config: WebhookConfig, item: InboxItem): boolean {
    if (!config.enabled || config.url.trim() === '') return false
    if (item.status !== 'open' && item.status !== 'seen') return false
    if (item.mutedUntil !== undefined && Date.parse(item.mutedUntil) > Date.now()) return false
    if (config.levels === 'C3') return item.level === 'C3'
    return item.level === 'C3' || item.level === 'C2'
  }

  schedule(
    key: string,
    config: WebhookConfig,
    delayMs: number,
    readItem: () => InboxItem | undefined,
    onResult: (ok: boolean, attemptId: string) => void,
    options: { workspaceAlias?: string; escalationStage?: 1 | 2 } = {},
  ): void {
    if (this.disposed || !config.enabled || config.url.trim() === '') return
    if (this.timers.has(key)) return
    const boundedDelay = Math.max(0, Math.min(180 * 60_000, delayMs))
    const timer = setTimeout(() => {
      this.timers.delete(key)
      if (this.disposed) return
      const current = readItem()
      if (current === undefined || !this.isEligible(config, current)) return
      const attemptId = randomUUID().replace(/-/g, '').slice(0, 16)
      const meta = metadataForItem(current, Date.now(), {
        includeWorkspaceLabel: config.includeWorkspaceLabel,
        ...(options.workspaceAlias ? { workspaceAlias: options.workspaceAlias } : {}),
        ...(options.escalationStage ? { escalationStage: options.escalationStage } : {}),
      })
      void this.deliver(config, meta).then(result => {
        onResult(result.ok, attemptId)
      })
    }, boundedDelay)
    timer.unref?.()
    this.timers.set(key, timer)
  }

  cancel(key: string): void {
    for (const candidate of [key, `${key}:stage2`]) {
      const timer = this.timers.get(candidate)
      if (timer === undefined) continue
      clearTimeout(timer)
      this.timers.delete(candidate)
    }
  }

  cancelAll(): void {
    for (const timer of this.timers.values()) clearTimeout(timer)
    this.timers.clear()
  }

  dispose(): void {
    this.disposed = true
    this.cancelAll()
  }

  async sendTest(config: WebhookConfig): Promise<WebhookTestResult> {
    const testedAt = new Date().toISOString()
    let url: string
    try {
      url = validateWebhookUrl(config.url)
    } catch (error: unknown) {
      return { ok: false, error: error instanceof Error ? error.message : 'invalid webhook URL', testedAt }
    }
    if (!url) return { ok: false, error: 'webhook URL is empty', testedAt }
    const meta: WebhookPayloadMetadata = {
      event: 'attention.test',
      level: 'C3',
      reasonCode: 'WEBHOOK_TEST',
      title: REASON_TITLES.WEBHOOK_TEST,
      summary: 'Metadata-only connectivity check from DeepCanary. No prompts or transcripts are sent.',
      itemId: 'webhook-test',
      waitingMinutes: 0,
      occurredAt: testedAt,
      sentAt: testedAt,
    }
    const result = await this.deliver({ ...config, url }, meta)
    return {
      ok: result.ok,
      ...(result.statusCode === undefined ? {} : { statusCode: result.statusCode }),
      ...(result.error === undefined ? {} : { error: result.error }),
      testedAt,
    }
  }

  async deliver(config: WebhookConfig, meta: WebhookPayloadMetadata): Promise<{ ok: boolean; statusCode?: number; error?: string }> {
    let url: string
    try {
      url = validateWebhookUrl(config.url)
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'invalid webhook URL'
      this.recordOutcome(false, undefined, msg)
      return { ok: false, error: msg }
    }
    if (!url) return { ok: false, error: 'webhook URL is empty' }
    const formatted = formatWebhookBody(config.format, meta, { secret: config.secret })
    let targetUrl = url
    if (formatted.urlQuery) {
      const parsed = new URL(url)
      for (const [k, v] of Object.entries(formatted.urlQuery)) parsed.searchParams.set(k, v)
      targetUrl = parsed.toString()
    }
    const headers: Record<string, string> = {
      'content-type': formatted.contentType,
      'user-agent': 'dsh-deepcanary-webhook',
      ...(formatted.extraHeaders ?? {}),
    }
    if (config.secret) headers['x-deepcanary-signature-256'] = signWebhookPayload(formatted.body, config.secret)

    const maxAttempts = this.retryDelaysMs.length + 1
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        const response = await this.fetchImpl(targetUrl, {
          method: 'POST',
          headers,
          body: formatted.body,
          signal: AbortSignal.timeout(5_000),
        })
        if (response.ok) {
          this.recordOutcome(true, response.status)
          return { ok: true, statusCode: response.status }
        }
        const errText = `HTTP ${response.status}`
        this.recordOutcome(false, response.status, errText)
        if (response.status >= 400 && response.status < 500 && response.status !== 429) {
          return { ok: false, statusCode: response.status, error: errText }
        }
      } catch (error: unknown) {
        const errName = error instanceof Error ? error.name : 'network-error'
        this.recordOutcome(false, undefined, errName)
        if (attempt === maxAttempts - 1) {
          return { ok: false, error: errName }
        }
      }
      if (attempt < this.retryDelaysMs.length) {
        const waitMs = this.retryDelaysMs[attempt] ?? 500
        if (waitMs > 0) await new Promise(resolve => setTimeout(resolve, waitMs))
      }
    }
    return {
      ok: false,
      ...(this.lastStatusCode === undefined ? {} : { statusCode: this.lastStatusCode }),
      error: this.lastError ?? 'delivery-failed',
    }
  }

  private recordOutcome(ok: boolean, statusCode?: number, error?: string): void {
    this.lastSentAt = new Date().toISOString()
    this.lastOutcome = ok ? 'ok' : 'error'
    this.lastStatusCode = statusCode
    this.lastError = ok ? undefined : error
  }
}
