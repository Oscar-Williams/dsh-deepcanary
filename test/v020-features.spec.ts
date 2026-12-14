import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { isQuietHoursAt } from '../src/core/time.js'
import { applyDeliveryPolicy } from '../src/core/policy.js'
import { normalizeConfig } from '../src/config.js'
import { CanaryEventBus, createEventStreamResponse } from '../src/host/event-bus.js'
import { formatWebhookBody, signWebhookPayload, WebhookDispatcher } from '../src/host/webhook.js'
import { ContextDshAdapter } from '../src/adapters/dsh.js'
import { AutomationTracker } from '../src/adapters/automation.js'
import { DeepCanaryService } from '../src/service.js'
import type { AttentionVerdict, CanarySignal, InboxItem, WebhookFormat } from '../src/types.js'

const services: DeepCanaryService[] = []
const dirs: string[] = []

afterEach(async () => {
  for (const s of services.splice(0)) await s.dispose()
  for (const d of dirs.splice(0)) await rm(d, { recursive: true, force: true })
  vi.useRealTimers()
})

async function tempDir(prefix: string): Promise<string> {
  const dir = await mkdtemp(path.join(os.tmpdir(), prefix))
  dirs.push(dir)
  return dir
}

function makeSignal(overrides: Partial<CanarySignal> = {}): CanarySignal {
  return {
    schemaVersion: 1,
    id: 'sig-1',
    occurredAt: new Date().toISOString(),
    source: 'tool',
    kind: 'HUMAN_APPROVAL_REQUIRED',
    sessionId: 'sess-alpha',
    evidence: [{ type: 'tool-history', authority: 'runtime', ref: 'tool', summary: 'approval boundary' }],
    data: {},
    ...overrides,
  }
}

describe('0.2.0-rc.1 features and bug fixes', () => {
  it('enforces quietHours.timeZone across different time zones and cross-midnight windows', () => {
    // 2026-11-30T15:30:00Z is 23:30 in Asia/Shanghai (inside 22:00-08:00) and 10:30 in America/New_York (outside)
    const instant = new Date('2026-11-30T15:30:00.000Z')
    expect(isQuietHoursAt({ enabled: true, start: '22:00', end: '08:00', timeZone: 'Asia/Shanghai' }, instant.getTime())).toBe(true)
    expect(isQuietHoursAt({ enabled: true, start: '22:00', end: '08:00', timeZone: 'America/New_York' }, instant.getTime())).toBe(false)

    const shanghaiConfig = normalizeConfig({
      quietHours: { enabled: true, start: '22:00', end: '08:00', timeZone: 'Asia/Shanghai' },
    })
    const nyConfig = normalizeConfig({
      quietHours: { enabled: true, start: '22:00', end: '08:00', timeZone: 'America/New_York' },
    })
    const verdict: AttentionVerdict = {
      schemaVersion: 4,
      eventId: 'evt-qh-1',
      level: 'C2',
      action: 'INTERRUPT',
      confidence: 0.9,
      reasonCode: 'HOST_SUSPECTED_STALL',
      messageKey: 'item.reason.HOST_SUSPECTED_STALL',
      policyVersion: 'attention-policy.v1',
      why: 'suspected stall',
      evidence: [],
      decisionTrace: {
        schemaVersion: 1,
        policyVersion: 'attention-policy.v1',
        verdictId: 'evt-qh-1',
        matchedRules: ['reason.default-c2'],
        appliedScopes: ['global'],
        suppressedBy: [],
        authoritySummary: { strongest: 'runtime', counts: { host: 0, runtime: 1, derived: 0, heuristic: 0 } },
        finalLevel: 'C2',
        finalAction: 'INTERRUPT',
      },
    }
    expect(applyDeliveryPolicy(verdict, shanghaiConfig, instant.getTime(), { budgetAvailable: true }).action).toBe('DIGEST')
    expect(applyDeliveryPolicy(verdict, nyConfig, instant.getTime(), { budgetAvailable: true }).action).toBe('INTERRUPT')
  })

  it('streams connected and delta events over SSE and cleans up on abort', async () => {
    const bus = new CanaryEventBus()
    const abort = new AbortController()
    const response = createEventStreamResponse(bus, 7, abort.signal, 60_000)
    expect(response.headers.get('content-type')).toContain('text/event-stream')
    expect(bus.size()).toBe(1)

    const reader = response.body!.getReader()
    const decoder = new TextDecoder()
    const first = await reader.read()
    const firstText = decoder.decode(first.value)
    expect(firstText).toContain('event: connected')
    expect(firstText).toContain('"revision":7')

    bus.publish(8, 'ingest')
    const second = await reader.read()
    const secondText = decoder.decode(second.value)
    expect(secondText).toContain('event: delta')
    expect(secondText).toContain('"revision":8')
    expect(secondText).toContain('"reason":"ingest"')

    abort.abort()
    expect(bus.size()).toBe(0)
    reader.releaseLock()
  })

  it('formats all six webhook channels with metadata-only payloads and HMAC signatures', async () => {
    const formats: WebhookFormat[] = ['generic', 'feishu', 'dingtalk', 'wecom', 'bark', 'ntfy']
    const meta = {
      event: 'attention.alert' as const,
      level: 'C3' as const,
      reasonCode: 'HUMAN_APPROVAL_REQUIRED' as const,
      title: 'Approval required in DeepSeek Harness',
      summary: 'Code: HUMAN_APPROVAL_REQUIRED',
      itemId: 'item-123',
      sessionRef: 'abcd1234',
      waitingMinutes: 3,
      occurredAt: '2026-11-30T00:00:00.000Z',
      sentAt: '2026-11-30T00:03:00.000Z',
    }
    for (const fmt of formats) {
      const formatted = formatWebhookBody(fmt, meta)
      expect(formatted.body.length).toBeGreaterThan(10)
      if (fmt === 'generic') {
        const parsed = JSON.parse(formatted.body) as { waitingMinutes: number }
        expect(parsed.waitingMinutes).toBe(3)
      } else {
        expect(formatted.body).toContain('waiting 3m')
      }
      if (fmt === 'ntfy') {
        expect(formatted.extraHeaders?.Title).toContain('C3')
        expect(formatted.contentType).toContain('text/plain')
      } else {
        expect(() => JSON.parse(formatted.body)).not.toThrow()
      }
    }

    const received: Array<{ url: string; headers: Record<string, string>; body: string }> = []
    const dispatcher = new WebhookDispatcher(async (url, init) => {
      received.push({
        url,
        headers: (init?.headers ?? {}) as Record<string, string>,
        body: String(init?.body ?? ''),
      })
      return { ok: true, status: 200 }
    })

    const cfg = normalizeConfig({
      webhook: {
        enabled: true,
        url: 'https://hooks.example.com/notify',
        format: 'generic',
        secret: 'top-secret-key',
        escalationDelayMinutes: 0,
        levels: 'C3',
      },
    }).webhook

    const testResult = await dispatcher.sendTest(cfg)
    expect(testResult.ok).toBe(true)
    expect(testResult.statusCode).toBe(200)
    expect(received).toHaveLength(1)
    expect(received[0]?.headers['x-deepcanary-signature-256']).toBe(
      signWebhookPayload(received[0]!.body, 'top-secret-key'),
    )
    expect(received[0]?.body).not.toContain('top-secret-key')
  })

  it('schedules C3 webhook escalation and cancels when the item is acknowledged before delay', async () => {
    vi.useFakeTimers()
    const calls: string[] = []
    const results: boolean[] = []
    const dispatcher = new WebhookDispatcher(async (_url, init) => {
      calls.push(String(init?.body ?? ''))
      return { ok: true, status: 200 }
    })

    const cfg = normalizeConfig({
      webhook: {
        enabled: true,
        url: 'https://hooks.example.com/c3',
        format: 'generic',
        escalationDelayMinutes: 2,
        levels: 'C3',
      },
    }).webhook

    const current: InboxItem = {
      id: 'c3-wait',
      eventId: 'c3-wait',
      schemaVersion: 4,
      level: 'C3',
      action: 'ESCALATE',
      confidence: 0.98,
      reasonCode: 'HUMAN_APPROVAL_REQUIRED',
      messageKey: 'item.reason.HUMAN_APPROVAL_REQUIRED',
      policyVersion: 'attention-policy.v1',
      why: 'Approval required',
      evidence: [],
      occurredAt: new Date().toISOString(),
      status: 'open',
      bundleCount: 1,
      reasonCodes: ['HUMAN_APPROVAL_REQUIRED'],
      sessionId: 'secret-session-id-never-in-webhook',
    }

    dispatcher.schedule(current.id, 120_000, () => ({ config: cfg, item: current, escalationStage: 1, targetVersion: 'v1' }), ok => { results.push(ok) })
    expect(dispatcher.status(cfg).pendingEscalations).toBe(1)

    // Acknowledge before timer fires -> cancel escalation
    dispatcher.cancel(current.id)
    expect(dispatcher.status(cfg).pendingEscalations).toBe(0)
    await vi.advanceTimersByTimeAsync(180_000)
    expect(calls).toHaveLength(0)

    // Schedule again and let timer fire while still open
    dispatcher.schedule(current.id, 120_000, () => ({ config: cfg, item: current, escalationStage: 1, targetVersion: 'v1' }), ok => { results.push(ok) })
    await vi.advanceTimersByTimeAsync(125_000)
    expect(calls).toHaveLength(1)
    expect(results).toEqual([true])
    expect(calls[0]).not.toContain('secret-session-id-never-in-webhook')
    expect(dispatcher.status(cfg).lastOutcome).toBe('ok')
    dispatcher.dispose()
  })

  it('folds contiguous session events incrementally without calling snapshotEvents on every event', async () => {
    const listeners = new Map<string, (...args: any[]) => void>()
    const receivedSnapshots: Array<{ waitingForHuman?: boolean | undefined; lastEventSeq?: number | undefined }> = []
    let snapshotCalls = 0
    const events: Array<{ type: string; seq: number; time: number; data: Record<string, unknown> }> = []
    const session = {
      id: 'inc-session',
      header: { cwd: 'C:\\repo' },
      snapshotEvents: () => {
        snapshotCalls += 1
        return [...events]
      },
    }
    const adapter = new ContextDshAdapter({
      on: (name: string, fn: (...args: any[]) => void) => { listeners.set(name, fn) },
      sessions: { list: () => [session] },
    } as never)
    const sub = adapter.subscribe(ev => {
      if (ev.snapshot) receivedSnapshots.push({
        waitingForHuman: ev.snapshot.waitingForHuman,
        lastEventSeq: ev.snapshot.lastEventSeq,
      })
    })
    await adapter.start()
    const initialCalls = snapshotCalls

    const emit = (type: string, seq: number, data: Record<string, unknown>) => {
      const ev = { type, seq, time: Date.now(), data }
      events.push(ev)
      listeners.get('session/event')?.(session, ev)
    }

    emit('turn/start', 0, { turn: 1 })
    emit('tool/call', 1, { name: 'read_file', callId: 'c1' })
    emit('tool/result', 2, { message: { source: { kind: 'tool', callId: 'c1' } } })
    emit('approval/asked', 3, {})

    // Contiguous events (seq 0,1,2,3) should fold incrementally without extra snapshotEvents scans
    expect(snapshotCalls).toBe(initialCalls)
    expect(receivedSnapshots.some(s => s.waitingForHuman === true && s.lastEventSeq === 3)).toBe(true)

    // Sequence gap triggers fallback re-fold via snapshotEvents
    emit('approval/replied', 10, {})
    expect(snapshotCalls).toBeGreaterThan(initialCalls)
    sub.dispose()
  })

  it('indexes automation runs by session for O(1) active checks', () => {
    const tracker = new AutomationTracker()
    const changed = tracker.observeCatalog([
      {
        id: 'auto-1',
        sessionId: 'sess-9',
        lastDelivery: {
          targetSessionId: 'sess-9',
          messageId: 'msg-1',
          scheduledAt: '2026-11-30T00:00:00.000Z',
          deliveredAt: '2026-11-30T00:00:01.000Z',
        },
      },
    ])
    expect(changed).toBe(true)
    expect(tracker.hasActiveRunsForSession('sess-9')).toBe(true)
    expect(tracker.hasActiveRunsForSession('sess-other')).toBe(false)
  })

  it('keeps snapshot() and status() pure reads, supports clear-activity, and detects host probe outage', async () => {
    const dir = await tempDir('deepcanary-v020-pure-')
    let injectWebServer: ((val: unknown) => void) | undefined
    const service = new DeepCanaryService({
      logger: {},
      inject: (servicesList: string[], cb: (val: unknown) => void) => {
        if (servicesList.includes('webServer')) injectWebServer = cb
      },
    } as never, { stateDir: dir, maxInboxItems: 50 })
    services.push(service)
    await service.ready
    service.start()

    await service.ingest(makeSignal({ id: 'done-1', kind: 'TASK_COMPLETED', severityHint: 1, dedupeKey: 'done-1' }))
    const revBefore = service.status().revision
    service.snapshot()
    service.snapshot()
    service.status()
    expect(service.status().revision).toBe(revBefore)
    expect(service.snapshot().activity).toHaveLength(1)

    const cleared = await service.performAction('clear-act-1', '', 'clear-activity')
    expect(cleared.status).toBe(200)
    expect(service.snapshot().activity).toHaveLength(0)

    // Real host probe failure observation when port disappears
    injectWebServer?.({ webServer: { port: 43173 } })
    const probe = (service as unknown as { probeHost: () => Promise<void> }).probeHost.bind(service)
    await probe()
    expect(service.status().delivery.hostProbe.healthy).toBe(true)

    // Simulate port becoming unavailable twice -> opens outage
    injectWebServer?.({ webServer: { port: undefined } })
    await probe()
    await probe()
    expect(service.status().delivery.hostProbe.healthy).toBe(false)
    expect(service.inbox(20).some(item => item.reasonCode === 'HOST_UNREACHABLE')).toBe(true)

    // Port recovers -> closes outage
    injectWebServer?.({ webServer: { port: 43173 } })
    await probe()
    expect(service.status().delivery.hostProbe.healthy).toBe(true)
  })
})
