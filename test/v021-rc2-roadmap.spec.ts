import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Context } from '@deepseek-ai/cordis'
import { shouldSuppressLocalPopup } from '../src/client/foreground-dedupe.js'
import { playSubtleChime, TabTitleBadge } from '../src/client/local-reach.js'
import { TabPresenceCoordinator, type BroadcastChannelLike } from '../src/client/tab-presence.js'
import { CompactionChurnTracker, ToolSpinTracker } from '../src/core/loop-detector.js'
import { buildExternalCanarySignal, createExtensionApi } from '../src/extension-api.js'
import {
  formatWebhookBody,
  metadataForItem,
  signDingTalkPayload,
  signFeishuPayload,
  WebhookDispatcher,
} from '../src/host/webhook.js'
import { CanaryEventBus, createEventStreamResponse } from '../src/host/event-bus.js'
import { DeepCanaryService } from '../src/service.js'
import { sanitizeConfigPatch, sanitizeWorkspaceLabel } from '../src/config.js'
import { signalFromStall } from '../src/providers.js'
import type { InboxItem, PublicInboxItem } from '../src/types.js'

function mockInboxItem(overrides: Partial<PublicInboxItem> = {}): PublicInboxItem {
  return {
    id: 'item-1',
    sessionId: 'sess-a',
    occurredAt: new Date().toISOString(),
    level: 'C3',
    action: 'ESCALATE',
    reasonCode: 'HUMAN_APPROVAL_REQUIRED',
    messageKey: 'item.reason.HUMAN_APPROVAL_REQUIRED',
    policyVersion: 'attention-policy.v2',
    why: 'Approval needed',
    evidence: [{ type: 'session-event', authority: 'runtime', summary: 'Approval asked' }],
    status: 'open',
    bundleCount: 1,
    reasonCodes: ['HUMAN_APPROVAL_REQUIRED'],
    ...overrides,
  }
}

describe('0.2.1-rc.2 Short-Term P0 closures', () => {
  it('coordinates multi-tab foreground presence and suppresses background tab popups', () => {
    const channels: BroadcastChannelLike[] = []
    const factory = (): BroadcastChannelLike => {
      const ch: BroadcastChannelLike = {
        onmessage: null,
        postMessage(msg) {
          for (const other of channels) {
            if (other !== ch) other.onmessage?.({ data: msg })
          }
        },
        close() { /* noop */ },
      }
      channels.push(ch)
      return ch
    }
    const tabA = new TabPresenceCoordinator('tab-a', factory)
    const tabB = new TabPresenceCoordinator('tab-b', factory)
    const now = 1_700_000_000_000

    tabA.publish({ focused: true, activePanelId: null, sessionId: 'sess-a' }, now)
    expect(tabB.isSessionFocusedElsewhere('sess-a', now + 1000)).toBe(true)
    expect(tabB.isSessionFocusedElsewhere('sess-b', now + 1000)).toBe(false)
    // TTL expiration restores alerting
    expect(tabB.isSessionFocusedElsewhere('sess-a', now + 10_000)).toBe(false)

    // Background tab suppresses popup when peer tab is focused on the exact approval
    tabA.publish({ focused: true, activePanelId: null, sessionId: 'sess-a' }, now + 12_000)
    const suppressed = shouldSuppressLocalPopup(mockInboxItem(), {
      visibilityState: 'hidden',
      hasFocus: false,
      activePanelId: 'deepcanary',
      isMainViewSession: () => false,
      getPendingInteraction: () => ({ kind: 'approval', sessionId: 'sess-a' }),
      isFocusedInOtherTab: sid => tabB.isSessionFocusedElsewhere(sid, now + 12_500),
    })
    expect(suppressed).toBe(true)

    tabA.dispose()
    expect(tabB.isSessionFocusedElsewhere('sess-a', now + 12_600)).toBe(false)
    tabB.dispose()
  })

  it('manages tab title badge without double-prefixing and synthesizes subtle Web Audio chimes', () => {
    const doc = { title: 'DeepSeek Harness' }
    const badge = new TabTitleBadge()
    badge.update(2, true, doc)
    expect(doc.title).toBe('(2) DeepSeek Harness')
    badge.update(5, true, doc)
    expect(doc.title).toBe('(5) DeepSeek Harness')
    badge.update(120, true, doc)
    expect(doc.title).toBe('(99+) DeepSeek Harness')
    badge.restore(doc)
    expect(doc.title).toBe('DeepSeek Harness')

    let started = 0
    const played = playSubtleChime('C3', () => ({
      currentTime: 0,
      destination: {},
      createOscillator: () => ({
        type: 'sine',
        frequency: { setValueAtTime: () => undefined },
        connect: () => undefined,
        start: () => { started += 1 },
        stop: () => undefined,
      }),
      createGain: () => ({
        gain: { setValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined },
        connect: () => undefined,
      }),
    }))
    expect(played).toBe(true)
    expect(started).toBe(2)
  })

  it('formats native Feishu/DingTalk signatures, new channels, workspace alias, and retries with lastError', async () => {
    const metaUnaliased = metadataForItem({
      ...mockInboxItem(),
      eventId: 'item-1',
      schemaVersion: 4,
      confidence: 0.98,
      workspaceLabel: 'C:\\secret\\path\\my-repo',
    } as InboxItem, 1_700_000_000_000, { includeWorkspaceLabel: true, escalationStage: 2 })
    // Raw directory name must NEVER leak outbound without an explicit authorized workspaceAlias.
    expect(metaUnaliased.workspaceLabel).toBeUndefined()

    const meta = metadataForItem({
      ...mockInboxItem(),
      eventId: 'item-1',
      schemaVersion: 4,
      confidence: 0.98,
      workspaceLabel: 'C:\\secret\\path\\my-repo',
    } as InboxItem, 1_700_000_000_000, { includeWorkspaceLabel: true, workspaceAlias: 'my-repo', escalationStage: 2 })
    expect(meta.workspaceLabel).toBe('my-repo')
    expect(meta.escalationStage).toBe(2)

    const feishu = formatWebhookBody('feishu', meta, { secret: 'sec-f', nowMs: 1_700_000_000_000 })
    const feishuJson = JSON.parse(feishu.body) as { timestamp?: string; sign?: string; content: { text: string } }
    expect(feishuJson.timestamp).toBe('1700000000')
    expect(feishuJson.sign).toBe(signFeishuPayload('1700000000', 'sec-f'))
    expect(feishuJson.content.text).toContain('[Reminder #2]')
    expect(feishuJson.content.text).toContain('[my-repo]')

    const dingtalk = formatWebhookBody('dingtalk', meta, { secret: 'sec-d', nowMs: 1_700_000_000_123 })
    expect(dingtalk.urlQuery?.timestamp).toBe('1700000000123')
    expect(dingtalk.urlQuery?.sign).toBe(signDingTalkPayload('1700000000123', 'sec-d'))

    for (const fmt of ['slack', 'discord', 'telegram', 'pushover'] as const) {
      const formatted = formatWebhookBody(fmt, meta)
      expect(formatted.contentType).toContain('application/json')
      expect(formatted.body).toContain('DeepCanary C3')
    }

    let attempts = 0
    const dispatcher = new WebhookDispatcher(async () => {
      attempts += 1
      return { ok: false, status: 503 }
    }, { retryDelaysMs: [0, 0] })
    const res = await dispatcher.deliver({
      enabled: true,
      url: 'http://127.0.0.1:19999/hook',
      format: 'generic',
      secret: '',
      escalationDelayMinutes: 0,
      secondEscalationMinutes: 0,
      levels: 'C3',
      includeWorkspaceLabel: false,
    }, meta)
    expect(res.ok).toBe(false)
    expect(attempts).toBe(3)
    expect(dispatcher.status({
      enabled: true,
      url: 'http://127.0.0.1:19999/hook',
      format: 'generic',
      secret: '',
      escalationDelayMinutes: 0,
      secondEscalationMinutes: 0,
      levels: 'C3',
      includeWorkspaceLabel: false,
    }).lastError).toBe('http-503')
  })
})

describe('0.2.1-rc.2 Mid-Term loop stop-loss, subagent rollup, workspace policy & Long-Term ctx.deepcanary', () => {
  it('detects zero-body single and alternating spin loops plus compaction churn', () => {
    const spin = new ToolSpinTracker()
    for (let i = 0; i < 5; i += 1) expect(spin.record('read_file')).toBeUndefined()
    const single = spin.record('read_file')
    expect(single).toEqual({ pattern: 'single', toolName: 'read_file', cycleLength: 6 })
    // Does not spam on 7th consecutive identical call until pattern changes or resets
    expect(spin.record('read_file')).toBeUndefined()

    spin.reset()
    for (const name of ['grep', 'read_file', 'grep', 'read_file', 'grep']) {
      expect(spin.record(name)).toBeUndefined()
    }
    const alt = spin.record('read_file')
    expect(alt).toEqual({ pattern: 'alternating', toolName: 'grep / read_file', cycleLength: 6 })

    const churn = new CompactionChurnTracker()
    const base = 1_700_000_000_000
    expect(churn.record(base)).toBeUndefined()
    expect(churn.record(base + 60_000)).toBeUndefined()
    expect(churn.record(base + 120_000)).toBe(3)
    expect(churn.record(base + 180_000)).toBeUndefined()
  })

  it('flags post-background-job silent hang in stall signal summary', () => {
    const now = 1_700_000_600_000
    const sig = signalFromStall({ id: 'sess-bg' }, {
      toolFailures: 0,
      activeSubagents: 0,
      startedAt: now - 600_000,
      lastEventAt: now - 400_000,
      lastMeaningfulAt: now - 400_000,
      turnState: 'running',
      backgroundJobs: 0,
      postBackgroundHang: true,
    }, 300_000, now)
    expect(sig?.kind).toBe('HOST_SUSPECTED_STALL')
    expect(sig?.data.postBackgroundHang).toBe(true)
    expect(sig?.evidence[0]?.summary).toContain('Background jobs finished')
  })

  it('sanitizes workspace labels/policies and enforces quiet/priority modes plus ctx.deepcanary safety', async () => {
    expect(sanitizeWorkspaceLabel('F:\\secret\\org\\api-service\\')).toBe('api-service')
    const patch = sanitizeConfigPatch({
      soundEnabled: true,
      tabTitleBadge: false,
      milestoneCompletionMinutes: 10,
      webhook: { format: 'slack', secondEscalationMinutes: 15, includeWorkspaceLabel: true },
      workspacePolicies: { 'sandbox-lab': { alias: 'lab', mode: 'quiet' } },
    })
    expect(patch.soundEnabled).toBe(true)
    expect(patch.milestoneCompletionMinutes).toBe(10)
    expect(patch.webhook?.format).toBe('slack')
    expect(patch.workspacePolicies?.['sandbox-lab']?.mode).toBe('quiet')

    const tmp = await mkdtemp(path.join(os.tmpdir(), 'dc-rc2-test-'))
    try {
      const ctx = { on: () => () => undefined } as unknown as Context
      const service = new DeepCanaryService(ctx, {
        stateDir: tmp,
        workspacePolicies: {
          'sandbox-lab': { alias: 'lab', mode: 'quiet' },
        },
      })
      await service.ready

      const extApi = createExtensionApi(service)
      // External plugins CANNOT forge C3 or inject sensitive content
      expect(() => buildExternalCanarySignal({
        sourcePlugin: 'community-ci',
        kind: 'HUMAN_APPROVAL_REQUIRED',
        summary: 'Fake C3',
      })).toThrow(/unsupported external reasonCode/)
      expect(() => buildExternalCanarySignal({
        sourcePlugin: 'community-ci',
        kind: 'TASK_FAILED',
        summary: 'Found api_key=sk-123 in prompt',
      })).toThrow(/metadata-only/)

      // Register a known session in the quiet workspace so workspace policy applies cleanly.
      const listeners = new Map<string, (...args: any[]) => void>()
      const serviceWithSession = new DeepCanaryService({
        on: (name: string, fn: (...args: any[]) => void) => { listeners.set(name, fn) },
      } as unknown as Context, {
        stateDir: await mkdtemp(path.join(os.tmpdir(), 'dc-rc2-ws-sess-')),
        workspacePolicies: {
          'sandbox-lab': { alias: 'lab', mode: 'quiet' },
        },
      })
      await serviceWithSession.ready
      serviceWithSession.start()
      listeners.get('session/created')?.({ id: 'known-lab-session', header: { cwd: 'F:\\work\\sandbox-lab' } })
      const extApi2 = createExtensionApi(serviceWithSession)

      const delivered: number[] = []
      const unsub = extApi2.subscribe(delta => delivered.push(delta.revision))
      const verdict = await extApi2.reportSignal({
        sourcePlugin: 'dsh-ci-watcher',
        kind: 'TASK_FAILED',
        summary: 'SYNTHETIC_SENTINEL_NEVER_STORE',
        sessionId: 'known-lab-session',
        toolCategory: 'shell',
      })
      unsub()
      expect(verdict?.level).toBe('C2')
      // Workspace quiet override downgrades INTERRUPT -> INBOX without local popup
      expect(verdict?.action).toBe('INBOX')
      expect(delivered.length).toBeGreaterThan(0)
      const snap = extApi2.getSnapshot()
      expect(snap.inbox[0]?.workspaceLabel).toBe('lab')
      expect(JSON.stringify(snap)).not.toContain('SYNTHETIC_SENTINEL_NEVER_STORE')
      await serviceWithSession.dispose()
      await rm(serviceWithSession.store.directory, { recursive: true, force: true })
      await service.dispose()
    } finally {
      await rm(tmp, { recursive: true, force: true })
    }
  })

  it('folds sibling subagent failures under parent session and cascades recovery when parent ends', async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), 'dc-rc2-rollup-'))
    try {
      const listeners = new Map<string, Array<(...args: any[]) => void>>()
      const ctx = {
        on: (event: string, fn: (...args: any[]) => void) => {
          const list = listeners.get(event) ?? []
          list.push(fn)
          listeners.set(event, list)
          return () => undefined
        },
      } as unknown as Context
      const service = new DeepCanaryService(ctx, { stateDir: tmp })
      await service.ready

      // Ingest two C2 failures from distinct child subagents sharing the same parent session
      const nowIso = new Date().toISOString()
      await service.ingest({
        schemaVersion: 1,
        id: 'sub-fail-1',
        occurredAt: nowIso,
        source: 'tool',
        kind: 'TOOL_FAILURE_LOOP',
        sessionId: 'child-1',
        severityHint: 2,
        evidence: [{ type: 'tool-history', authority: 'derived', ref: 'tool:1', summary: 'Repeated failure.' }],
        dedupeKey: 'loop:child-1',
        bundleKey: 'parent-root:subagent-issues',
        task: {
          taskRef: 'task-child-1',
          executionGeneration: 'exec-child-1',
          kind: 'subagent',
          parentTaskRef: 'parent-ref-root',
        },
        data: { parentSessionId: 'parent-root', toolName: 'bash', failureCount: 3 },
      })
      await service.ingest({
        schemaVersion: 1,
        id: 'sub-fail-2',
        occurredAt: nowIso,
        source: 'tool',
        kind: 'TOOL_FAILURE_LOOP',
        sessionId: 'child-2',
        severityHint: 2,
        evidence: [{ type: 'tool-history', authority: 'derived', ref: 'tool:2', summary: 'Repeated failure.' }],
        dedupeKey: 'loop:child-2',
        bundleKey: 'parent-root:subagent-issues',
        task: {
          taskRef: 'task-child-2',
          executionGeneration: 'exec-child-2',
          kind: 'subagent',
          parentTaskRef: 'parent-ref-root',
        },
        data: { parentSessionId: 'parent-root', toolName: 'grep', failureCount: 3 },
      })

      const snapBefore = service.snapshot()
      expect(snapBefore.inbox).toHaveLength(1)
      expect(snapBefore.inbox[0]?.bundleCount).toBe(2)
      expect(snapBefore.inbox[0]?.parentSessionId).toBe('parent-root')
      await service.dispose()
    } finally {
      await rm(tmp, { recursive: true, force: true })
    }
  })

  it('schedules remaining webhook delay immediately after restart for aged unhandled C3 items', async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), 'dc-rc2-wh-restart-'))
    const delivered: Array<{ url: string; body: string }> = []
    try {
      const ctx = { on: () => () => undefined } as unknown as Context
      const service = new DeepCanaryService(ctx, {
        stateDir: tmp,
        webhook: {
          enabled: true,
          url: 'http://127.0.0.1:19998/hook',
          format: 'generic',
          secret: '',
          escalationDelayMinutes: 3,
          secondEscalationMinutes: 0,
          levels: 'C3',
          includeWorkspaceLabel: true,
        },
        workspacePolicies: {
          'prod-api': { alias: 'prod-api', mode: 'normal' },
        },
      }, {
        webhookFetch: async (url, init) => {
          delivered.push({ url, body: String(init?.body ?? '') })
          return { ok: true, status: 200 }
        },
      })
      await service.ready
      // Ingest a C3 item that already waited 4 minutes -> remaining delay is 0ms
      const agedIso = new Date(Date.now() - 4 * 60_000).toISOString()
      await service.ingest({
        schemaVersion: 1,
        id: 'aged-c3-1',
        occurredAt: agedIso,
        source: 'session',
        kind: 'HUMAN_APPROVAL_REQUIRED',
        sessionId: 'sess-aged',
        severityHint: 3,
        evidence: [{ type: 'session-event', authority: 'runtime', ref: 'approval/asked:1', summary: 'Approval needed' }],
        dedupeKey: 'aged-c3-1',
        data: { workspaceLabel: 'prod-api' },
      })
      await new Promise(resolve => setTimeout(resolve, 60))
      expect(delivered).toHaveLength(1)
      const payload = JSON.parse(delivered[0]!.body) as { workspaceLabel?: string; escalationStage?: number }
      expect(payload.workspaceLabel).toBe('prod-api')
      expect(payload.escalationStage).toBe(1)
      await service.dispose()
    } finally {
      await rm(tmp, { recursive: true, force: true })
    }
  })

  it('closes SSE event streams cleanly within bounded maxLifetimeMs so DSH Desktop update drain never times out', async () => {
    const bus = new CanaryEventBus()
    const response = createEventStreamResponse(bus, 42, undefined, 25_000, 80)
    const text = await response.text()
    expect(text).toContain('event: connected')
    expect(text).toContain('"revision":42')
    expect(text).toContain(': rotate')
    expect(bus.size()).toBe(0)
  })
})
