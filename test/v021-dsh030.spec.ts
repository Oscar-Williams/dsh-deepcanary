import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import vm from 'node:vm'
import { afterEach, describe, expect, it, vi } from 'vitest'

const require = createRequire(import.meta.url)
const semver = require('semver') as { satisfies: (version: string, range: string, options?: { includePrerelease?: boolean }) => boolean }
import { extractStructuredErrorMeta, recordToolResult, signalFromStall, signalsFromSessionEvent, toolClassForName } from '../src/providers.js'
import { shouldSuppressLocalPopup } from '../src/client/foreground-dedupe.js'
import { pickSessionRowAlert } from '../src/client/components/SessionRowIndicators.js'
import { selectQuickPeekItems } from '../src/client/components/QuickPeekDrawer.js'
import { buildSessionPanelItems, createSessionPanelObservable } from '../src/client/session-panel.js'
import { deepcanaryCss } from '../src/client/styles/inbox.css.js'
import { DeepCanaryService } from '../src/service.js'
import type { PublicInboxItem, PublicSnapshot } from '../src/types.js'
import type { CanaryController } from '../src/client/store/canary-controller.js'

const services: DeepCanaryService[] = []
const dirs: string[] = []

afterEach(async () => {
  for (const s of services.splice(0)) await s.dispose()
  for (const d of dirs.splice(0)) await rm(d, { recursive: true, force: true })
  vi.useRealTimers()
})

function makeItem(overrides: Partial<PublicInboxItem> = {}): PublicInboxItem {
  return {
    id: 'item-1',
    level: 'C3',
    action: 'ESCALATE',
    reasonCode: 'HUMAN_APPROVAL_REQUIRED',
    messageKey: 'item.reason.HUMAN_APPROVAL_REQUIRED',
    policyVersion: 'attention-policy.v2',
    why: 'Approval required',
    evidence: [],
    occurredAt: '2026-12-12T10:00:00.000Z',
    status: 'open',
    bundleCount: 1,
    reasonCodes: ['HUMAN_APPROVAL_REQUIRED'],
    sessionId: 'sess-a',
    ...overrides,
  }
}

describe('DSH 0.3.0-rc.2 compatibility & P0 behaviors', () => {
  it('enforces engines.dsh >=0.3.0-rc.2 admission gate and rejects 0.2.2-rc.5 and 0.3.0-rc.1', async () => {
    const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8')) as {
      version: string
      engines: { dsh: string; node: string }
    }
    expect(pkg.version).toBe('0.2.2-rc.2')
    expect(pkg.engines.dsh).toBe('>=0.3.0-rc.2')
    expect(pkg.engines.node).toBe('^24.22.3 || >=26.13.1')

    for (const rejected of ['0.2.2-rc.5', '0.2.2', '0.2.3-alpha.4', '0.3.0-beta.1', '0.3.0-rc.1']) {
      expect(semver.satisfies(rejected, pkg.engines.dsh, { includePrerelease: true })).toBe(false)
    }
    for (const accepted of ['0.3.0-rc.2', '0.3.0', '0.3.1-alpha.1', '0.4.0-rc.1']) {
      expect(semver.satisfies(accepted, pkg.engines.dsh, { includePrerelease: true })).toBe(true)
    }
  })

  it('classifies DSH 0.3.0 PTC/CUA/document tools as long-running and extracts safe structured error metadata', () => {
    for (const name of ['run_code', 'cua_run_code', 'cua_click', 'document_render', 'document_parse']) {
      expect(toolClassForName(name)).toBe('long-running')
    }
    expect(toolClassForName('apply_patch')).toBe('ordinary')

    const stallTooEarly = signalFromStall({ id: 'sess-ptc' }, {
      toolFailures: 0,
      activeSubagents: 0,
      startedAt: 1_000,
      lastEventAt: 1_000,
      lastMeaningfulAt: 1_000,
      activeToolCount: 1,
      toolClass: toolClassForName('cua_run_code'),
      turnState: 'running',
    }, 300_000, 301_000)
    expect(stallTooEarly).toBeUndefined()

    const meta = extractStructuredErrorMeta({
      error: { code: 'INVALID_TOOL_ARGUMENTS', name: 'HarnessError', message: 'SECRET PROMPT ARGS MUST NOT LEAK' },
    })
    expect(meta).toEqual({ errorCode: 'INVALID_TOOL_ARGUMENTS', errorName: 'HarnessError' })
    expect(extractStructuredErrorMeta({ error: { code: 'invalid with spaces and secret' } })).toEqual({})

    // Single INVALID_TOOL_ARGUMENTS does not escalate; 3 repeated failures produce one C2 signal with errorCode.
    const state = { toolFailures: 0, sameToolFailures: 0 }
    recordToolResult(state, { error: { code: 'INVALID_TOOL_ARGUMENTS' } }, 'apply_patch')
    expect(signalsFromSessionEvent({ id: 'sess-err' }, {
      type: 'tool/result',
      seq: 2,
      data: { error: { code: 'INVALID_TOOL_ARGUMENTS' } },
    }, {
      toolFailures: state.toolFailures,
      sameToolFailures: state.sameToolFailures,
      lastFailedToolName: 'apply_patch',
      activeSubagents: 0,
      startedAt: 1_000,
      lastEventAt: 2_000,
    })).toEqual([])

    recordToolResult(state, { error: { code: 'INVALID_TOOL_ARGUMENTS' } }, 'apply_patch')
    recordToolResult(state, { error: { code: 'INVALID_TOOL_ARGUMENTS' } }, 'apply_patch')
    const repeated = signalsFromSessionEvent({ id: 'sess-err' }, {
      type: 'tool/result',
      seq: 4,
      data: { error: { code: 'INVALID_TOOL_ARGUMENTS', name: 'HarnessError' } },
    }, {
      toolFailures: state.toolFailures,
      sameToolFailures: state.sameToolFailures,
      lastFailedToolName: 'apply_patch',
      activeSubagents: 0,
      startedAt: 1_000,
      lastEventAt: 4_000,
    })
    expect(repeated).toHaveLength(1)
    expect(repeated[0]).toMatchObject({
      kind: 'TOOL_FAILURE_LOOP',
      data: { toolName: 'apply_patch', failureCount: 3, errorCode: 'INVALID_TOOL_ARGUMENTS', errorName: 'HarnessError' },
    })
  })

  it('suppresses single transient INVALID_TOOL_ARGUMENTS agent/error while keeping terminal errors', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'deepcanary-021-argerr-'))
    dirs.push(dir)
    const listeners = new Map<string, (...args: any[]) => void>()
    const service = new DeepCanaryService({
      logger: {},
      inject: (names: string[], cb: (scoped: any) => void) => {
        if (names.includes('agents')) {
          cb({ on: (event: string, fn: (...args: any[]) => void) => { listeners.set(event, fn) } })
        }
      },
    } as never, { stateDir: dir })
    services.push(service)
    await service.ready
    service.start()

    listeners.get('agent/error')?.({ agent: { id: 'sess-1' }, error: { code: 'INVALID_TOOL_ARGUMENTS' } })
    await new Promise(resolve => setTimeout(resolve, 20))
    expect(service.inbox(20)).toHaveLength(0)

    listeners.get('agent/error')?.({ agent: { id: 'sess-1' }, error: { code: 'SERVER' } })
    await vi.waitFor(() => expect(service.inbox(20)).toHaveLength(1))
    expect(service.inbox(20)[0]?.reasonCode).toBe('TASK_FAILED')
  })

  it('suppresses local popup only when focused on the exact conversation and matching interaction', () => {
    const approvalA = makeItem({ id: 'a1', sessionId: 'sess-a', reasonCode: 'HUMAN_APPROVAL_REQUIRED', level: 'C3' })
    const questionA = makeItem({ id: 'q1', sessionId: 'sess-a', reasonCode: 'HUMAN_QUESTION_PENDING', level: 'C3' })
    const approvalB = makeItem({ id: 'b1', sessionId: 'sess-b', reasonCode: 'HUMAN_APPROVAL_REQUIRED', level: 'C3' })
    const failureA = makeItem({ id: 'f1', sessionId: 'sess-a', reasonCode: 'TOOL_FAILURE_LOOP', level: 'C2' })

    const baseFg = {
      visibilityState: 'visible',
      hasFocus: true,
      activePanelId: null as string | null | undefined,
      isMainViewSession: (sid: string) => sid === 'sess-a',
      getPendingInteraction: (sid: string) => sid === 'sess-a'
        ? { key: 'req-1', kind: 'approval', sessionId: 'sess-a' }
        : undefined,
    }

    // Exact match on focused conversation A -> suppress redundant local popup.
    expect(shouldSuppressLocalPopup(approvalA, baseFg)).toBe(true)
    expect(shouldSuppressLocalPopup(failureA, baseFg)).toBe(true)

    // Mismatched pending interaction kind (question vs approval) -> DO NOT suppress.
    expect(shouldSuppressLocalPopup(questionA, baseFg)).toBe(false)

    // Different session B waiting -> DO NOT suppress.
    expect(shouldSuppressLocalPopup(approvalB, baseFg)).toBe(false)

    // Switched to plugin/review/inbox panel (dsh-notify-me #79) -> DO NOT suppress.
    expect(shouldSuppressLocalPopup(approvalA, { ...baseFg, activePanelId: 'deepcanary' })).toBe(false)
    expect(shouldSuppressLocalPopup(approvalA, { ...baseFg, activePanelId: 'plugins' })).toBe(false)
    expect(shouldSuppressLocalPopup(approvalA, { ...baseFg, activePanelId: undefined })).toBe(false)

    // Window unfocused or hidden -> DO NOT suppress.
    expect(shouldSuppressLocalPopup(approvalA, { ...baseFg, hasFocus: false })).toBe(false)
    expect(shouldSuppressLocalPopup(approvalA, { ...baseFg, visibilityState: 'hidden' })).toBe(false)

    // Pending interaction service absent -> fail open (DO NOT suppress C3).
    expect(shouldSuppressLocalPopup(approvalA, { ...baseFg, getPendingInteraction: () => undefined })).toBe(false)
  })

  it('prioritizes C3 over C2 on session row trailing indicator and orders QuickPeekDrawer by level then wait time', () => {
    const c2Old = makeItem({ id: 'c2-old', sessionId: 'sess-a', level: 'C2', occurredAt: '2026-12-12T09:00:00.000Z' })
    const c3New = makeItem({ id: 'c3-new', sessionId: 'sess-a', level: 'C3', occurredAt: '2026-12-12T10:05:00.000Z' })
    const c3Old = makeItem({ id: 'c3-old', sessionId: 'sess-b', level: 'C3', occurredAt: '2026-12-12T10:00:00.000Z' })
    const c1Info = makeItem({ id: 'c1-info', sessionId: 'sess-c', level: 'C1', occurredAt: '2026-12-12T08:00:00.000Z' })

    expect(pickSessionRowAlert([c2Old, c3New], 'sess-a')?.id).toBe('c3-new')
    expect(pickSessionRowAlert([c2Old], 'sess-a')?.id).toBe('c2-old')
    expect(pickSessionRowAlert([c1Info], 'sess-c')).toBeUndefined()

    const quickPeek = selectQuickPeekItems([c2Old, c3New, c3Old, c1Info])
    expect(quickPeek.map(i => i.id)).toEqual(['c3-old', 'c3-new', 'c2-old'])
  })

  it('exposes sessionPanelActivities only for active C3/C2 or muted items without onStop', () => {
    const opened: string[] = []
    let currentSnapshot: PublicSnapshot | undefined
    const subs = new Set<() => void>()
    const fakeController = {
      subscribe: (fn: () => void) => { subs.add(fn); return () => subs.delete(fn) },
      getSnapshot: () => ({ snapshot: currentSnapshot, locale: 'en' as const }),
      formatReason: (item: PublicInboxItem) => item.why,
      formatSuggestion: (item: PublicInboxItem) => item.suggestedAction,
      t: (key: string) => key,
      openMainPanel: (id?: string) => { if (id) opened.push(id) },
    } as unknown as CanaryController

    const observable = createSessionPanelObservable(fakeController, 'sess-a')
    expect(observable.getSnapshot()).toEqual([])

    const notifications: number[] = []
    const unsub = observable.subscribe(() => { notifications.push(observable.getSnapshot().length) })

    currentSnapshot = {
      schemaVersion: 4,
      revision: 1,
      generatedAt: '2026-12-12T10:10:00.000Z',
      settingsNamespace: 'deepcanary',
      status: {} as PublicSnapshot['status'],
      settings: {} as PublicSnapshot['settings'],
      inbox: [
        makeItem({ id: 'c3-a', sessionId: 'sess-a', level: 'C3', why: 'Approval waiting' }),
        makeItem({ id: 'c3-b', sessionId: 'sess-b', level: 'C3', why: 'Other session' }),
      ],
      scheduled: [],
      activity: [
        makeItem({ id: 'muted-a', sessionId: 'sess-a', level: 'C2', status: 'muted', mutedUntil: new Date(Date.now() + 3600_000).toISOString(), why: 'Muted failure' }),
      ],
      automation: { runs: [], limited: false },
      retention: { limit: 500, limited: false, deferredSessions: 0 },
    }
    for (const fn of subs) fn()

    const items = buildSessionPanelItems(currentSnapshot, 'sess-a', fakeController)
    expect(items).toHaveLength(2)
    expect(items[0]).toMatchObject({ id: 'c3-a', status: 'attention', text: 'Approval waiting' })
    expect(items[0]?.onStop).toBeUndefined()
    expect(items[0]?.action?.kind).toBe('goto')
    if (items[0]?.action?.kind === 'goto') items[0].action.onClick()
    expect(opened).toEqual(['c3-a'])
    expect(items[1]).toMatchObject({ id: 'muted-a', status: 'inactive' })
    expect(notifications).toEqual([2])

    unsub()
  })

  it('keeps stylesheet compatible with CSS @scope isolation without @import or @namespace', () => {
    expect(deepcanaryCss.length).toBeGreaterThan(15_000)
    expect(deepcanaryCss).not.toMatch(/@(?:import|namespace)\b/i)
    expect(deepcanaryCss).toContain('.dc-row-trailing-icon')
    expect(deepcanaryCss).toContain('.dc-peek-card')
  })

  it('delivers stylesheets via meta() in lib/client.js without invoking module factory', async () => {
    const clientCode = await readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
    let loaded: { id?: string; meta?: () => { stylesheets?: Record<string, { text: (ctx: unknown) => string }> }; factory?: unknown } | undefined
    let factoryInvoked = false
    const sandbox = {
      window: {
        __ModuleLoader__: {
          load(entry: { id?: string; meta?: () => { stylesheets?: Record<string, { text: (ctx: unknown) => string }> }; factory?: () => unknown }) {
            loaded = entry
            const orig = entry.factory
            entry.factory = () => { factoryInvoked = true; return orig?.() }
          },
        },
      },
    }
    vm.runInNewContext(clientCode, sandbox)
    expect(loaded?.id).toBe('dsh-deepcanary')
    expect(typeof loaded?.meta).toBe('function')
    const sheets = loaded!.meta!().stylesheets
    expect(sheets).toBeDefined()
    const extracted = sheets?.['inbox.css']?.text({})
    expect(extracted).toBe(deepcanaryCss)
    expect(factoryInvoked).toBe(false)
  })
})
