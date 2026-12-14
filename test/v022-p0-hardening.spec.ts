import { describe, expect, it, vi } from 'vitest'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import vm from 'node:vm'
import type { Context } from '@deepseek-ai/cordis'
import { DeepCanaryService } from '../src/service.js'
import { ContextDshAdapter } from '../src/adapters/dsh.js'
import { buildExternalCanarySignal, createExtensionApi } from '../src/extension-api.js'
import { signalsFromSessionEvent } from '../src/providers.js'
import { judgeSignal } from '../src/core/judge.js'
import { maskWebhookTarget, normalizeConfig, validateWebhookUrl } from '../src/config.js'
import { WebhookDispatcher, metadataForItem } from '../src/host/webhook.js'
import { CanaryEventBus, createEventStreamResponse } from '../src/host/event-bus.js'
import { shouldSuppressLocalPopup } from '../src/client/foreground-dedupe.js'
import { TabTitleBadge } from '../src/client/local-reach.js'
import type { InboxItem, PublicInboxItem } from '../src/types.js'

describe('0.2.2-rc.1 P0-1 privacy, URL masking, and extension API isolation', () => {
  it('blocks non-keyword sentinel prose from external signals, feedback, ledger, snapshots, and webhooks even with privacySafeSummary=false', async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), 'dc-p01-sentinel-'))
    const listeners = new Map<string, (...args: any[]) => void>()
    const deliveredBodies: string[] = []
    try {
      const service = new DeepCanaryService({
        on: (name: string, fn: (...args: any[]) => void) => { listeners.set(name, fn) },
      } as unknown as Context, {
        stateDir: tmp,
        privacySafeSummary: false,
        webhook: {
          enabled: true,
          url: 'http://127.0.0.1:19991/secret-path-token?sig=supersecret',
          format: 'generic',
          secret: 'my-hmac-secret',
          escalationDelayMinutes: 0,
          secondEscalationMinutes: 0,
          levels: 'C2+',
          includeWorkspaceLabel: true,
        },
        workspacePolicies: {
          'real-dir-name': { alias: 'safe-alias', mode: 'normal' },
        },
      }, {
        webhookFetch: async (_url, init) => {
          deliveredBodies.push(String(init?.body ?? ''))
          return { ok: true, status: 200 }
        },
      })
      await service.ready
      service.start()
      listeners.get('session/created')?.({ id: 'sess-known-1', header: { cwd: 'F:\\private\\real-dir-name' } })

      const ext = createExtensionApi(service)
      const receipt = await ext.reportSignal({
        sourcePlugin: 'third-party-watcher',
        kind: 'TASK_FAILED',
        summary: 'SYNTHETIC_SENTINEL_ALPHA_9991',
        sessionId: 'sess-known-1',
        toolCategory: 'shell',
      })
      expect(receipt).toMatchObject({ level: 'C2', reasonCode: 'TASK_FAILED' })
      service.feedback(receipt!.eventId, true, 'SYNTHETIC_SENTINEL_BETA_8882', 'useful')
      await new Promise(resolve => setTimeout(resolve, 60))

      const snap = ext.getSnapshot()
      const snapJson = JSON.stringify(snap)
      expect(snapJson).not.toContain('SYNTHETIC_SENTINEL_ALPHA_9991')
      expect(snapJson).not.toContain('SYNTHETIC_SENTINEL_BETA_8882')
      // Raw webhook URL must NEVER appear in public settings or snapshot.
      expect(snapJson).not.toContain('secret-path-token')
      expect(snapJson).not.toContain('supersecret')
      expect(snap.settings.webhook.configured).toBe(true)
      expect(snap.settings.webhook.maskedTarget).toBe('http://127.0.0.1:19991/…')
      expect('url' in snap.settings.webhook).toBe(false)

      // Mutating returned snapshot must never mutate service internal state.
      snap.inbox[0]!.level = 'C3'
      snap.settings.workspacePolicies['injected'] = { alias: 'pwn', mode: 'priority' }
      expect(service.snapshot().inbox[0]?.level).toBe('C2')
      expect(service.settings().workspacePolicies['injected']).toBeUndefined()

      // Webhook body must contain only authorized alias and zero sentinel prose.
      expect(deliveredBodies.length).toBe(1)
      expect(deliveredBodies[0]).not.toContain('SYNTHETIC_SENTINEL_ALPHA_9991')
      expect(deliveredBodies[0]).not.toContain('real-dir-name')
      expect(deliveredBodies[0]).toContain('safe-alias')

      await service.dispose()
      const persisted = await readFile(service.store.file, 'utf8')
      expect(persisted).not.toContain('SYNTHETIC_SENTINEL_ALPHA_9991')
      expect(persisted).not.toContain('SYNTHETIC_SENTINEL_BETA_8882')
    } finally {
      await rm(tmp, { recursive: true, force: true })
    }
  })

  it('rejects external HOST_STALL_RECOVERED, spoofed sessionId, per-source floods, and isolates throwing subscribers', async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), 'dc-p01-ext-guard-'))
    try {
      const service = new DeepCanaryService({ on: () => () => undefined } as unknown as Context, {
        stateDir: tmp,
        dedupeWindowMinutes: 0,
        bundleWindowSeconds: 0,
      })
      await service.ready
      const ext = createExtensionApi(service)

      expect(() => buildExternalCanarySignal({
        sourcePlugin: 'rogue-plugin',
        kind: 'HOST_STALL_RECOVERED',
      })).toThrow(/unsupported external reasonCode/)

      await expect(ext.reportSignal({
        sourcePlugin: 'rogue-plugin',
        kind: 'TASK_FAILED',
        sessionId: 'unknown-spoofed-session',
      })).rejects.toThrow(/known session/)

      // Throwing subscriber must not prevent healthy sibling subscriber from receiving deltas.
      const healthyDeltas: number[] = []
      const unsubBad = ext.subscribe(() => { throw new Error('boom') })
      const unsubGood = ext.subscribe(delta => { healthyDeltas.push(delta.revision) })

      // Per-source active item quota capped at 20.
      let accepted = 0
      for (let i = 0; i < 25; i += 1) {
        const res = await ext.reportSignal({
          sourcePlugin: 'noisy-plugin',
          kind: 'TASK_FAILED',
          dedupeKey: `item-${i}`,
        })
        if (res) accepted += 1
      }
      unsubBad()
      unsubGood()
      expect(accepted).toBe(20)
      expect(healthyDeltas.length).toBeGreaterThan(0)
      await service.dispose()
    } finally {
      await rm(tmp, { recursive: true, force: true })
    }
  })

  it('enforces SSRF private-host rejection, origin-only masking, and never leaks saved secrets to overridden test URLs', async () => {
    expect(() => validateWebhookUrl('https://169.254.169.254/latest/meta-data')).toThrow()
    expect(() => validateWebhookUrl('https://192.168.1.20/hook')).toThrow()
    expect(() => validateWebhookUrl('https://10.0.0.5/hook')).toThrow()
    expect(() => validateWebhookUrl('https://service.internal/hook')).toThrow()
    expect(validateWebhookUrl('https://open.feishu.cn/open-apis/bot/v2/hook/abc')).toContain('open.feishu.cn')
    expect(validateWebhookUrl('http://127.0.0.1:18080/test')).toBe('http://127.0.0.1:18080/test')
    expect(maskWebhookTarget('https://open.feishu.cn/open-apis/bot/v2/hook/secret-id?k=v')).toBe('https://open.feishu.cn/…')

    const tmp = await mkdtemp(path.join(os.tmpdir(), 'dc-p01-secret-'))
    const capturedHeaders: Array<Record<string, string>> = []
    try {
      const service = new DeepCanaryService({ on: () => () => undefined } as unknown as Context, {
        stateDir: tmp,
        webhook: {
          enabled: true,
          url: 'https://hooks.example.com/original',
          format: 'generic',
          secret: 'saved-secret-value',
          escalationDelayMinutes: 3,
          secondEscalationMinutes: 0,
          levels: 'C3',
          includeWorkspaceLabel: false,
        },
      }, {
        webhookFetch: async (_url, init) => {
          capturedHeaders.push((init?.headers ?? {}) as Record<string, string>)
          return { ok: true, status: 200 }
        },
      })
      await service.ready
      await service.testWebhook({ url: 'https://attacker.example.com/override' })
      expect(capturedHeaders).toHaveLength(1)
      expect(capturedHeaders[0]?.['x-deepcanary-signature-256']).toBeUndefined()
      await service.dispose()
    } finally {
      await rm(tmp, { recursive: true, force: true })
    }
  })
})

describe('0.2.2-rc.1 P0-2 authoritative C3 gate & request-scoped dedupe', () => {
  it('never upgrades unrelated humanNeeded=true or bare ask_user_question tool/call to C3, and keeps approval/asked with ask_user_question as approval', () => {
    const session = { id: 'sess-c3-gate', header: { cwd: 'F:\\work\\repo' } }
    const facts = { toolFailures: 0, activeSubagents: 0, lastEventAt: 1_000, startedAt: 1_000 }

    const unrelated = signalsFromSessionEvent(session, { type: 'custom/ping', seq: 1, data: { humanNeeded: true, requiresApproval: true } }, facts)
    expect(unrelated).toEqual([])

    const bareQuestion = signalsFromSessionEvent(session, { type: 'tool/call', seq: 2, data: { name: 'ask_user_question', callId: 'q-1' } }, facts)
    expect(bareQuestion).toHaveLength(1)
    expect(judgeSignal(bareQuestion[0]!).level).toBe('C2')

    const approvalOnAsk = signalsFromSessionEvent(session, { type: 'approval/asked', seq: 3, data: { id: 'appr-99', toolName: 'ask_user_question' } }, facts)
    expect(approvalOnAsk).toHaveLength(1)
    expect(approvalOnAsk[0]?.kind).toBe('HUMAN_APPROVAL_REQUIRED')
    expect(judgeSignal(approvalOnAsk[0]!).level).toBe('C3')
  })

  it('does not suppress concurrent sibling C3 request B when tab A only proves session focus with an opaque pending key', () => {
    const itemA = {
      id: 'item-a',
      sessionId: 'sess-dual',
      level: 'C3',
      action: 'ESCALATE',
      reasonCode: 'HUMAN_APPROVAL_REQUIRED',
      status: 'open',
      task: { taskRef: 't', executionGeneration: 'g', kind: 'session', humanActionRef: 'ref-A' },
    } as PublicInboxItem
    const itemB = {
      ...itemA,
      id: 'item-b',
      task: { taskRef: 't', executionGeneration: 'g', kind: 'session', humanActionRef: 'ref-B' },
    } as PublicInboxItem

    const fg = {
      visibilityState: 'visible',
      hasFocus: true,
      activePanelId: null,
      isMainViewSession: (sid: string) => sid === 'sess-dual',
      getPendingInteraction: () => ({ key: 'opaque-host-key', kind: 'approval', sessionId: 'sess-dual' }),
      activeC3CountForSession: () => 2,
    }
    expect(shouldSuppressLocalPopup(itemA, fg)).toBe(false)
    expect(shouldSuppressLocalPopup(itemB, fg)).toBe(false)

    // With explicit request-level humanActionRef match, only A is suppressed while B still delivers.
    const fgCorrelated = {
      ...fg,
      getPendingInteraction: () => ({ key: 'opaque-host-key', kind: 'approval', sessionId: 'sess-dual', humanActionRef: 'ref-A' }),
    }
    expect(shouldSuppressLocalPopup(itemA, fgCorrelated)).toBe(true)
    expect(shouldSuppressLocalPopup(itemB, fgCorrelated)).toBe(false)
  })
})

describe('0.2.2-rc.1 P0-3 real compaction counting & rc.2 team contracts', () => {
  it('counts one compaction (start+summary+end) as 1, excludes manual/failed/prune, and triggers churn only on 3 distinct auto-compactions', async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), 'dc-p03-compaction-'))
    const listeners = new Map<string, (...args: any[]) => void>()
    try {
      const service = new DeepCanaryService({
        on: (name: string, fn: (...args: any[]) => void) => { listeners.set(name, fn) },
      } as unknown as Context, { stateDir: tmp })
      await service.ready
      service.start()
      const session = { id: 'sess-compaction', header: { cwd: 'F:\\work\\repo' } }
      listeners.get('session/created')?.(session)
      let seq = 0
      const emit = async (type: string, data: Record<string, unknown> = {}) => {
        listeners.get('session/event')?.(session, { type, seq: seq++, time: Date.now(), data })
        await new Promise(resolve => setImmediate(resolve))
      }

      await emit('turn/start', { turn: 1 })
      // Single auto compaction across 3 lifecycle events -> count 1, ZERO churn!
      await emit('compaction/start', { compactionId: 'c1', turn: 1 })
      await emit('compaction/summary', { compactionId: 'c1', shadowedTokenCount: 1000 })
      await emit('compaction/end', { compactionId: 'c1', turn: 1 })
      expect((await service.adapter.getSessionSnapshot(session.id))?.contextCompactions).toBe(1)
      expect(service.inbox(20).some(item => item.reasonCode === 'COMPACTION_CHURN')).toBe(false)

      // Manual compaction (turn: null) and failed compaction (error present) and 5 prune events -> STILL count 1, ZERO churn!
      await emit('compaction/start', { compactionId: 'c-manual', turn: null })
      await emit('compaction/end', { compactionId: 'c-manual', turn: null })
      await emit('compaction/start', { compactionId: 'c-fail', turn: 1 })
      await emit('compaction/end', { compactionId: 'c-fail', turn: 1, error: { code: 'E_COMPACT' } })
      for (let i = 0; i < 5; i += 1) {
        await emit('compaction/prune', { shadowedTokenCount: 500 })
      }
      const snapMid = await service.adapter.getSessionSnapshot(session.id)
      expect(snapMid?.contextCompactions).toBe(1)
      expect(snapMid?.contextPrunes).toBe(5)
      expect(service.inbox(20).some(item => item.reasonCode === 'COMPACTION_CHURN')).toBe(false)

      // 2nd and 3rd distinct auto compactions -> count 3 -> triggers COMPACTION_CHURN once!
      await emit('compaction/start', { compactionId: 'c2', turn: 1 })
      await emit('compaction/end', { compactionId: 'c2', turn: 1 })
      await emit('compaction/start', { compactionId: 'c3', turn: 1 })
      await emit('compaction/end', { compactionId: 'c3', turn: 1 })
      expect((await service.adapter.getSessionSnapshot(session.id))?.contextCompactions).toBe(3)
      expect(service.inbox(20).filter(item => item.reasonCode === 'COMPACTION_CHURN')).toHaveLength(1)
      await service.dispose()
    } finally {
      await rm(tmp, { recursive: true, force: true })
    }
  })

  it('validates real rc.2 team/task v2 and ignores historical team/member.failed without accessing forbidden fields', async () => {
    const forbiddenTask = {
      id: 'task-1',
      revision: 2,
      status: 'pending',
      blockedBy: ['task-0'],
      get subject(): never { throw new Error('subject must never be accessed') },
      get description(): never { throw new Error('description must never be accessed') },
      get ownerName(): never { throw new Error('ownerName must never be accessed') },
      get writeScopes(): never { throw new Error('writeScopes must never be accessed') },
    }
    const forbiddenMember = {
      phase: 'failed',
      get name(): never { throw new Error('member.name must never be accessed') },
      get description(): never { throw new Error('member.description must never be accessed') },
      get error(): never { throw new Error('member.error must never be accessed') },
    }
    const events = [
      { type: 'turn/start', seq: 0, time: 1_000, data: {} },
      { type: 'team/task', seq: 1, time: 1_001, data: { version: 2, teamId: 'team-1', task: forbiddenTask } },
      { type: 'team/member', seq: 2, time: 1_002, data: { teamId: 'team-1', member: forbiddenMember } },
    ]
    const session = { id: 'lead-session', snapshotEvents: () => events }
    const adapter = new ContextDshAdapter({ sessions: { list: () => [session] } } as never)
    await adapter.start()
    expect(adapter.getReconciliationStatus().verified).toBe(true)
    const sigs1 = signalsFromSessionEvent(session, events[1]!, { toolFailures: 0, activeSubagents: 0, lastEventAt: 1_001, startedAt: 1_000 })
    const sigs2 = signalsFromSessionEvent(session, events[2]!, { toolFailures: 0, activeSubagents: 0, lastEventAt: 1_002, startedAt: 1_000 })
    expect(sigs1).toEqual([])
    expect(sigs2).toEqual([])
  })
})

describe('0.2.2-rc.1 P0-4 webhook cancellation, single-attempt test deadline, and bounded SSE hardening', () => {
  it('runs sendTest as a single attempt with redirect=error, detects platform rejection, and aborts retries immediately on dispose', async () => {
    let testAttempts = 0
    let capturedRedirect: RequestRedirect | undefined
    const dispatcher = new WebhookDispatcher(async (_url, init) => {
      testAttempts += 1
      capturedRedirect = init?.redirect
      return { ok: false, status: 503 }
    }, { retryDelaysMs: [50, 100], testDeadlineMs: 2_000 })
    const cfg = normalizeConfig({
      webhook: { enabled: true, url: 'https://hooks.example.com/t', format: 'generic' },
    }).webhook

    const res = await dispatcher.sendTest(cfg)
    expect(res.ok).toBe(false)
    expect(testAttempts).toBe(1)
    expect(capturedRedirect).toBe('error')

    // Platform JSON rejection (Feishu code !== 0) even with HTTP 200
    const feishuDisp = new WebhookDispatcher(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ code: 19021, msg: 'sign match fail' }),
    }))
    const feishuRes = await feishuDisp.sendTest({ ...cfg, format: 'feishu' })
    expect(feishuRes.ok).toBe(false)
    expect(feishuRes.error).toBe('platform-rejected')

    // Cancel / dispose during retry wait produces ZERO subsequent attempts.
    let retryAttempts = 0
    const cancelDisp = new WebhookDispatcher(async () => {
      retryAttempts += 1
      return { ok: false, status: 503 }
    }, { retryDelaysMs: [200, 200] })
    const item = {
      id: 'cancel-item',
      eventId: 'cancel-item',
      schemaVersion: 4,
      level: 'C3',
      action: 'ESCALATE',
      confidence: 0.98,
      reasonCode: 'HUMAN_APPROVAL_REQUIRED',
      messageKey: 'item.reason.HUMAN_APPROVAL_REQUIRED',
      policyVersion: 'attention-policy.v2',
      why: 'Approval required',
      evidence: [],
      occurredAt: new Date().toISOString(),
      status: 'open',
      bundleCount: 1,
      reasonCodes: ['HUMAN_APPROVAL_REQUIRED'],
    } as InboxItem
    cancelDisp.schedule(item.id, 0, () => ({ config: cfg, item, escalationStage: 1, targetVersion: 'v1' }), () => undefined)
    await new Promise(resolve => setTimeout(resolve, 40))
    expect(retryAttempts).toBe(1)
    cancelDisp.dispose()
    await new Promise(resolve => setTimeout(resolve, 300))
    expect(retryAttempts).toBe(1)
  })

  it('prohibits downgraded C2 items (INBOX/DIGEST) from bypassing into webhook escalation', () => {
    const disp = new WebhookDispatcher()
    const cfg = normalizeConfig({
      webhook: { enabled: true, url: 'https://hooks.example.com/c2', format: 'generic', levels: 'C2+' },
    }).webhook
    const baseItem = {
      id: 'c2-item',
      level: 'C2',
      status: 'open',
    } as InboxItem
    expect(disp.isEligible(cfg, { ...baseItem, action: 'INTERRUPT' })).toBe(true)
    expect(disp.isEligible(cfg, { ...baseItem, action: 'DIGEST' })).toBe(false)
    expect(disp.isEligible(cfg, { ...baseItem, action: 'INBOX' })).toBe(false)
  })

  it('emits explicit rotate frame, cleans abort listeners, and actively closes streams on bus.clear() and capacity overflow', async () => {
    const bus = new CanaryEventBus()
    const ac = new AbortController()
    let removedAbort = false
    const origRemove = ac.signal.removeEventListener.bind(ac.signal)
    ac.signal.removeEventListener = ((type: string, listener: EventListenerOrEventListenerObject) => {
      if (type === 'abort') removedAbort = true
      return origRemove(type, listener)
    }) as typeof ac.signal.removeEventListener

    const response = createEventStreamResponse(bus, 10, ac.signal, 25_000, 60)
    const text = await response.text()
    expect(text).toContain('event: connected')
    expect(text).toContain('event: rotate')
    expect(bus.size()).toBe(0)
    expect(removedAbort).toBe(true)

    // Capacity overflow actively closes the oldest stream.
    const oldest = createEventStreamResponse(bus, 1, undefined, 0, 0)
    const oldestDone = oldest.text()
    const extras: Response[] = []
    for (let i = 0; i < 64; i += 1) {
      extras.push(createEventStreamResponse(bus, i + 2, undefined, 0, 0))
    }
    expect(bus.size()).toBe(64)
    await expect(oldestDone).resolves.toContain('event: connected')

    // bus.clear() actively closes all remaining streams.
    bus.clear()
    expect(bus.size()).toBe(0)
    await Promise.all(extras.map(r => r.body?.cancel().catch(() => undefined)))
  })
})

describe('0.2.2-rc.1 P0-5 TabTitleBadge foreign prefix & client.js duplicate execution', () => {
  it('never strips a foreign host numeric title prefix when DeepCanary never owned the title', () => {
    const badge = new TabTitleBadge()
    const doc = { title: '(4) DeepSeek Harness' }
    badge.update(0, true, doc)
    expect(doc.title).toBe('(4) DeepSeek Harness')

    badge.update(2, true, doc)
    expect(doc.title).toBe('(2) (4) DeepSeek Harness')
    badge.restore(doc)
    expect(doc.title).toBe('(4) DeepSeek Harness')
  })

  it('executes built lib/client.js twice in the same classic script VM context without duplicate declaration errors', async () => {
    const clientPath = path.resolve(process.cwd(), 'lib/client.js')
    const code = await readFile(clientPath, 'utf8')
    const loads: string[] = []
    const sandbox = {
      window: {
        __ModuleLoader__: {
          load(entry: { id: string; meta: () => { stylesheets: Record<string, { text: () => string }> } }) {
            loads.push(entry.id)
            const css = entry.meta().stylesheets['inbox.css']?.text()
            expect(typeof css).toBe('string')
            expect(css!.length).toBeGreaterThan(1000)
          },
        },
      },
    }
    const context = vm.createContext(sandbox)
    vm.runInContext(code, context)
    vm.runInContext(code, context)
    expect(loads).toEqual(['dsh-deepcanary', 'dsh-deepcanary'])
  })
})
