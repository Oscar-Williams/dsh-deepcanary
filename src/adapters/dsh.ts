import type { Context } from '@deepseek-ai/cordis'
import { humanActionRef, isMeaningfulSessionEvent, recordToolResult, toolCallIdOf, toolClassForName, toolClassForActiveTools } from '../providers.js'
import type { SessionEventLike, SessionLike, ToolClass, ToolFailureState, TurnState } from '../providers.js'
import type { ReconciliationStatus } from '../types.js'
import { readUserQuestionFacts } from './user-questions.js'
import type { UserQuestionFacts } from './user-questions.js'

export interface Disposable {
  dispose(): void
}

export interface DeepCanaryEvent {
  type: 'session/created' | 'session/event' | 'session/disposed'
  session: unknown
  event?: unknown
  /** Authoritative state attached to startup/reconciliation and live events. */
  snapshot?: SessionSnapshot
}

export interface SessionSnapshot {
  sessionId: string
  active: boolean
  cwd?: string
  startedAt: number
  executionStartSeq?: number
  currentTurn?: number
  lastEventAt: number
  lastMeaningfulAt?: number
  lastEventSeq?: number
  eventCount?: number
  running?: boolean
  turnState?: TurnState
  waitingForHuman?: boolean
  activeToolCount?: number
  toolClass?: ToolClass
  humanNeededReason?: 'approval' | 'question'
  humanNeededSeq?: number
  humanWaits?: Array<{ humanActionRef: string; reason: 'approval' | 'question'; seq?: number; time: number }>
  userQuestions?: UserQuestionFacts
  toolFailures?: number
  sameToolFailures?: number
  lastFailedToolName?: string
  contextCompactions?: number
  contextPrunes?: number
  /** Sequence number of the latest newly settled automatic compaction (undefined if none settled on latest event). */
  confirmedAutoCompactionSeq?: number
  lastToolName?: string
}

export interface RuntimeHealth {
  status: 'healthy' | 'degraded' | 'unreachable' | 'unknown'
  authoritative: boolean
  checkedAt: string
  detail?: string
}

export interface DshAdapter {
  hostVersion: string
  start(): Promise<void>
  reconcile(): Promise<ReconciliationStatus>
  getReconciliationStatus(): ReconciliationStatus
  subscribe(listener: (event: DeepCanaryEvent) => void): Disposable
  getSessionSnapshot(sessionId: string): Promise<SessionSnapshot | null>
  getRuntimeHealth(): Promise<RuntimeHealth>
}

interface ContextLike {
  on?: (event: string, listener: (...args: any[]) => any) => unknown
  sessions?: SessionStoreLike
  get?: (name: string) => unknown
  sessionProjections?: unknown
}

interface DshAdapterOptions {
  hostVersion?: string
  runtimeHealth?: () => Promise<RuntimeHealth>
  sessionStore?: SessionStoreLike
}

interface SessionStoreLike {
  list?: () => readonly unknown[] | Promise<readonly unknown[]>
}

interface SessionEventRecord {
  type?: unknown
  seq?: unknown
  time?: unknown
  ignorable?: unknown
  data?: unknown
}

/** Mutable fold accumulator enabling O(1) incremental session/event processing. */
interface SessionFoldState {
  sessionId: string
  active: boolean
  cwd?: string
  createdAt: number
  startedAt: number
  executionStartSeq?: number
  currentTurn?: number
  lastEventAt: number
  lastMeaningfulAt?: number
  lastEventSeq?: number
  eventCount?: number
  running: boolean
  turnState: TurnState
  waitingForHuman: boolean
  humanNeededReason?: 'approval' | 'question'
  humanNeededSeq?: number
  humanWaits: Map<string, NonNullable<SessionSnapshot['humanWaits']>[number]>
  failures: ToolFailureState
  contextCompactions: number
  contextPrunes: number
  confirmedAutoCompactionSeq?: number
  compactionStarts: Map<string, { manual: boolean }>
  settledCompactionIds: Set<string>
  prunedSeqs: Set<number>
  teamTaskRevisions: Map<string, number>
  lastToolName?: string
  activeToolCount: number
  toolClass: ToolClass
  activeTools: Map<string, string | undefined>
}

const MAX_RECONCILE_BUFFER = 4096

/** Context-backed adapter used by the plugin host; folds live events in O(1). */
export class ContextDshAdapter implements DshAdapter {
  readonly hostVersion: string
  private readonly ctx: ContextLike
  private readonly listeners = new Set<(event: DeepCanaryEvent) => void>()
  private readonly folds = new Map<string, SessionFoldState>()
  private readonly snapshots = new Map<string, SessionSnapshot>()
  private readonly runtimeHealth: () => Promise<RuntimeHealth>
  private readonly sessionStore: SessionStoreLike | undefined
  private started = false
  private reconciling = false
  private reconcileEpoch = 0
  private bufferedEvents: DeepCanaryEvent[] = []
  private reconciliationEventKeys = new Set<string>()
  private bufferOverflowed = false
  private reconciliationPromise: Promise<ReconciliationStatus> | undefined
  private startPromise: Promise<void> | undefined
  private reconciliationStatus: ReconciliationStatus = {
    epoch: 0,
    phase: 'unavailable',
    authoritative: false,
    verified: false,
    listedSessions: 0,
    bufferedEvents: 0,
    skippedBufferedEvents: 0,
    detail: 'The composed DSH runtime does not expose ctx.sessions.list().',
  }

  constructor(ctx: Context, options: DshAdapterOptions = {}) {
    this.ctx = ctx as unknown as ContextLike
    this.hostVersion = options.hostVersion ?? process.env.DSH_VERSION ?? 'unknown'
    this.sessionStore = options.sessionStore ?? this.ctx.sessions ?? (this.ctx.get?.('sessions') as SessionStoreLike | undefined)
    this.runtimeHealth = options.runtimeHealth ?? (async () => ({
      status: typeof this.sessionStore?.list === 'function' ? 'healthy' : 'unknown',
      authoritative: typeof this.sessionStore?.list === 'function',
      checkedAt: new Date().toISOString(),
      ...(typeof this.sessionStore?.list === 'function' ? {} : { detail: 'Session store is unavailable in this host composition.' }),
    }))
  }

  async start(): Promise<void> {
    if (this.startPromise !== undefined) return this.startPromise
    if (this.started) return
    this.started = true
    const on = this.ctx.on
    if (typeof on === 'function') {
      on.call(this.ctx, 'session/created', (session: unknown) => {
        try { this.publish({ type: 'session/created', session }) } catch { /* isolate listener failure for Cordis 4.2 */ }
      })
      on.call(this.ctx, 'session/event', (session: unknown, event: unknown) => {
        try { this.publish({ type: 'session/event', session, event }) } catch { /* isolate listener failure for Cordis 4.2 */ }
      })
      on.call(this.ctx, 'session/disposed', (session: unknown) => {
        try { this.publish({ type: 'session/disposed', session }) } catch { /* isolate listener failure for Cordis 4.2 */ }
      })
    }
    this.startPromise = this.reconcile().then(() => undefined)
    try {
      await this.startPromise
    } finally {
      this.startPromise = undefined
    }
  }

  async reconcile(): Promise<ReconciliationStatus> {
    if (this.reconciliationPromise !== undefined) return this.reconciliationPromise
    if (typeof this.sessionStore?.list !== 'function') return this.reconciliationStatus
    this.reconciliationPromise = this.performReconcile()
    try {
      return await this.reconciliationPromise
    } finally {
      this.reconciliationPromise = undefined
    }
  }

  getReconciliationStatus(): ReconciliationStatus {
    return { ...this.reconciliationStatus }
  }

  subscribe(listener: (event: DeepCanaryEvent) => void): Disposable {
    this.listeners.add(listener)
    return { dispose: () => this.listeners.delete(listener) }
  }

  async getSessionSnapshot(sessionId: string): Promise<SessionSnapshot | null> {
    return this.snapshots.get(sessionId) ?? null
  }

  getRuntimeHealth(): Promise<RuntimeHealth> {
    return this.runtimeHealth()
  }

  private publish(event: DeepCanaryEvent): void {
    if (this.reconciling) {
      if (this.bufferedEvents.length < MAX_RECONCILE_BUFFER) this.bufferedEvents.push(event)
      else this.bufferOverflowed = true
      return
    }
    this.publishLive(event)
  }

  private publishLive(event: DeepCanaryEvent): void {
    const snapshot = applyEventIncremental(this.folds, this.snapshots, event)
    if (snapshot !== undefined && event.type !== 'session/disposed') this.attachQuestionFacts(event.session, snapshot)
    const delivered: DeepCanaryEvent = snapshot === undefined ? event : { ...event, snapshot }
    for (const listener of [...this.listeners]) {
      try { listener(delivered) } catch { /* isolate listener errors */ }
    }
  }

  private attachQuestionFacts(session: unknown, snapshot: SessionSnapshot): void {
    delete snapshot.userQuestions
    let registry: unknown
    try { registry = this.ctx.get?.('sessionProjections') ?? this.ctx.sessionProjections } catch { return }
    const facts = readUserQuestionFacts(registry, session, snapshot.lastEventSeq)
    if (facts === undefined) return
    snapshot.userQuestions = facts
    if (facts.active.some(question => question.state === 'open')) {
      snapshot.waitingForHuman = true
      if (snapshot.humanNeededReason === undefined) snapshot.humanNeededReason = 'question'
    }
  }

  private async performReconcile(): Promise<ReconciliationStatus> {
    const epoch = ++this.reconcileEpoch
    this.reconciling = true
    this.bufferedEvents = []
    this.reconciliationEventKeys.clear()
    this.bufferOverflowed = false
    let listedSessions: readonly unknown[]
    let skippedBufferedEvents = 0
    try {
      this.reconciliationStatus = {
        epoch,
        phase: 'reconciling',
        authoritative: true,
        verified: false,
        listedSessions: 0,
        bufferedEvents: 0,
        skippedBufferedEvents: 0,
      }
      listedSessions = normalizeSessionList(await this.sessionStore!.list!())
      const baseline = new Map<string, number | undefined>()
      const authoritative = new Map<string, { session: unknown; fold: SessionFoldState; snapshot: SessionSnapshot }>()
      const previouslyActive = new Set([...this.snapshots.values()]
        .filter(snapshot => snapshot.active)
        .map(snapshot => snapshot.sessionId))
      for (const session of listedSessions) {
        const folded = foldSessionFromScratch(session, true)
        if (folded === undefined || folded.snapshot.eventCount === undefined) {
          throw new TypeError('A listed session has no readable, contiguous public snapshotEvents() history.')
        }
        this.attachQuestionFacts(session, folded.snapshot)
        authoritative.set(folded.snapshot.sessionId, { session, fold: folded.fold, snapshot: folded.snapshot })
        baseline.set(folded.snapshot.sessionId, folded.snapshot.eventCount)
      }
      for (const { fold, snapshot } of authoritative.values()) {
        this.folds.set(snapshot.sessionId, fold)
        this.snapshots.set(snapshot.sessionId, snapshot)
      }

      for (const sessionId of previouslyActive) {
        if (authoritative.has(sessionId)) continue
        const previous = this.snapshots.get(sessionId)
        if (previous === undefined || !previous.active) continue
        const disposed = { ...previous, active: false }
        this.snapshots.set(sessionId, disposed)
        const fold = this.folds.get(sessionId)
        if (fold !== undefined) fold.active = false
        this.emit({ type: 'session/disposed', session: { id: sessionId }, snapshot: disposed })
      }

      for (const { session, snapshot } of authoritative.values()) {
        this.emit({ type: 'session/created', session, snapshot })
      }

      skippedBufferedEvents += this.drainBuffered(baseline)

      const verifiedSessions = normalizeSessionList(await this.sessionStore!.list!())
      skippedBufferedEvents += this.drainBuffered(baseline)
      const verified = sameAuthoritativeSessionSet(verifiedSessions, authoritative.keys(), this.snapshots)
      this.reconciling = false
      const trailing = this.bufferedEvents.splice(0)
      for (const event of trailing) this.publishLive(event)
      const status: ReconciliationStatus = {
        epoch,
        phase: 'ready',
        authoritative: true,
        verified: verified && trailing.length === 0 && !this.bufferOverflowed,
        listedSessions: authoritative.size,
        bufferedEvents: 0,
        skippedBufferedEvents,
        ...(!this.bufferOverflowed && verified && trailing.length === 0
          ? {}
          : { detail: this.bufferOverflowed
              ? 'The bounded incremental event buffer overflowed during reconciliation.'
              : 'The post-reconcile session set changed while the boundary was closing.' }),
      }
      this.reconciliationStatus = status
      return { ...status }
    } catch {
      this.reconciling = false
      const buffered = this.bufferedEvents.splice(0)
      for (const event of buffered) this.publishLive(event)
      const status: ReconciliationStatus = {
        epoch,
        phase: 'unavailable',
        authoritative: false,
        verified: false,
        listedSessions: 0,
        bufferedEvents: buffered.length,
        skippedBufferedEvents,
        detail: 'Authoritative session reconciliation failed; inspect the Host diagnostics.',
      }
      this.reconciliationStatus = status
      return { ...status }
    }
  }

  private emit(event: DeepCanaryEvent): void {
    for (const listener of [...this.listeners]) {
      try { listener(event) } catch { /* isolate listener errors */ }
    }
  }

  private drainBuffered(baseline: ReadonlyMap<string, number | undefined>): number {
    let skipped = 0
    while (this.bufferedEvents.length > 0) {
      const batch = this.bufferedEvents.splice(0)
      for (const event of batch) {
        if (isBaselineEvent(event, baseline)) {
          applyEventIncremental(this.folds, this.snapshots, event)
          skipped += 1
          continue
        }
        const key = reconciliationEventKey(event)
        if (key !== undefined && this.reconciliationEventKeys.has(key)) {
          skipped += 1
          continue
        }
        if (key !== undefined) this.reconciliationEventKeys.add(key)
        this.publishLive(event)
      }
    }
    return skipped
  }
}

function reconciliationEventKey(event: DeepCanaryEvent): string | undefined {
  const id = idOf(event.session)
  if (id === undefined) return undefined
  if (event.type === 'session/event' && isRecord(event.event)) {
    const seq = safeInteger(event.event.seq)
    return seq === undefined ? undefined : `${id}:event:${seq}`
  }
  if (event.type === 'session/disposed') return `${id}:disposed`
  if (event.type === 'session/created') return `${id}:created`
  return undefined
}

function normalizeSessionList(value: readonly unknown[] | unknown): readonly unknown[] {
  if (!Array.isArray(value)) throw new TypeError('Authoritative session list did not return an array.')
  return value
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function sessionEvents(value: unknown): readonly SessionEventRecord[] | undefined {
  if (!isRecord(value) || typeof value.snapshotEvents !== 'function') return undefined
  try {
    const events = (value.snapshotEvents as () => unknown)()
    return Array.isArray(events) && events.every((event, index) => isRecord(event)
      && event.seq === index && typeof event.type === 'string')
      ? events as SessionEventRecord[] : undefined
  } catch {
    return undefined
  }
}

function numberValue(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

function safeInteger(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : undefined
}

function toolNameOf(data: Record<string, unknown>): string | undefined {
  return typeof data.name === 'string' ? data.name : typeof data.toolName === 'string' ? data.toolName : undefined
}

function foldOneEvent(state: SessionFoldState, event: SessionEventRecord): void {
  const type = typeof event.type === 'string' ? event.type : undefined
  const time = numberValue(event.time)
  const seq = safeInteger(event.seq)
  if (time !== undefined) state.lastEventAt = time
  if (seq !== undefined) {
    state.lastEventSeq = Math.max(state.lastEventSeq ?? -1, seq)
    if (state.eventCount !== undefined) state.eventCount = Math.max(state.eventCount, seq + 1)
  }
  if (event.ignorable === true || type === undefined) return
  const data = isRecord(event.data) ? event.data : {}
  const eventTurn = safeInteger(data.turn)
  if (state.currentTurn !== undefined && eventTurn !== undefined && eventTurn < state.currentTurn) return
  if (time !== undefined && isMeaningfulSessionEvent(type, data)) state.lastMeaningfulAt = time
  if (type === 'turn/start') {
    state.running = true
    state.turnState = 'running'
    state.waitingForHuman = false
    delete state.humanNeededReason
    delete state.humanNeededSeq
    state.humanWaits.clear()
    if (seq !== undefined) state.executionStartSeq = seq
    if (eventTurn !== undefined) state.currentTurn = eventTurn
    if (time !== undefined) state.startedAt = time
    state.failures.toolFailures = 0
    state.failures.sameToolFailures = 0
    delete state.failures.lastFailedToolName
    delete state.failures.lastErrorCode
    delete state.failures.lastErrorName
    state.contextCompactions = 0
    state.contextPrunes = 0
    delete state.confirmedAutoCompactionSeq
    state.compactionStarts.clear()
    state.settledCompactionIds.clear()
    state.prunedSeqs.clear()
    delete state.lastToolName
    state.activeToolCount = 0
    state.toolClass = 'unknown'
    state.activeTools.clear()
  }
  const callId = toolCallIdOf(data)
  const observedToolName = toolNameOf(data) ?? (callId === undefined ? state.lastToolName : state.activeTools.get(callId))
  // Authoritative approval waits come strictly from approval/asked & approval/decided (userQuestions come from projection).
  if (type === 'approval/asked') {
    state.waitingForHuman = true
    state.humanNeededReason = 'approval'
    if (seq !== undefined) state.humanNeededSeq = seq
    const ref = humanActionRef(state.sessionId, 'HUMAN_APPROVAL_REQUIRED', data, seq)
    state.humanWaits.set(ref, { humanActionRef: ref, reason: 'approval', ...(seq === undefined ? {} : { seq }), time: time ?? state.createdAt })
  }
  if (type === 'approval/decided') {
    const deletedExact = typeof data.id === 'string' && data.id.length > 0
      ? state.humanWaits.delete(humanActionRef(state.sessionId, 'HUMAN_APPROVAL_REQUIRED', data))
      : false
    if (!deletedExact && (typeof data.id !== 'string' || data.id.length === 0)) {
      for (const [key, wait] of [...state.humanWaits.entries()]) {
        if (wait.reason === 'approval') state.humanWaits.delete(key)
      }
    }
    const remaining = [...state.humanWaits.values()].at(-1)
    state.waitingForHuman = remaining !== undefined
    if (remaining === undefined) {
      delete state.humanNeededReason
      delete state.humanNeededSeq
    } else {
      state.humanNeededReason = remaining.reason
      if (remaining.seq === undefined) delete state.humanNeededSeq
      else state.humanNeededSeq = remaining.seq
    }
  }
  if (type === 'tool/call') {
    if (callId === undefined || !state.activeTools.has(callId)) state.activeToolCount += 1
    if (callId !== undefined) state.activeTools.set(callId, observedToolName)
    state.toolClass = toolClassForName(observedToolName)
    if (observedToolName !== undefined) state.lastToolName = observedToolName
  }
  if (type === 'tool/result') {
    if (callId === undefined || state.activeTools.delete(callId)) state.activeToolCount = Math.max(0, state.activeToolCount - 1)
    recordToolResult(state.failures, data, observedToolName)
    if (state.activeToolCount === 0) state.toolClass = 'unknown'
  }
  if (state.activeToolCount === state.activeTools.size) state.toolClass = toolClassForActiveTools(state.activeTools.values())
  delete state.confirmedAutoCompactionSeq
  if (type === 'compaction/start') {
    const compactionId = typeof data.compactionId === 'string' && data.compactionId.length > 0 ? data.compactionId : undefined
    if (compactionId !== undefined && !state.settledCompactionIds.has(compactionId)) {
      if (state.compactionStarts.size >= 64) {
        const oldest = state.compactionStarts.keys().next().value
        if (oldest !== undefined) state.compactionStarts.delete(oldest)
      }
      state.compactionStarts.set(compactionId, { manual: data.turn === null })
    }
  } else if (type === 'compaction/end') {
    const compactionId = typeof data.compactionId === 'string' && data.compactionId.length > 0 ? data.compactionId : undefined
    const hasError = data.error !== undefined && data.error !== null
    if (compactionId !== undefined) {
      const started = state.compactionStarts.get(compactionId)
      state.compactionStarts.delete(compactionId)
      if (started !== undefined && !started.manual && data.turn !== null && !hasError && !state.settledCompactionIds.has(compactionId)) {
        if (state.settledCompactionIds.size >= 128) {
          const oldest = state.settledCompactionIds.values().next().value
          if (oldest !== undefined) state.settledCompactionIds.delete(oldest)
        }
        state.settledCompactionIds.add(compactionId)
        state.contextCompactions += 1
        state.confirmedAutoCompactionSeq = seq ?? -1
      }
    }
  } else if (type === 'compaction/prune') {
    if (seq !== undefined && !state.prunedSeqs.has(seq)) {
      if (state.prunedSeqs.size >= 256) {
        const oldest = state.prunedSeqs.values().next().value
        if (oldest !== undefined) state.prunedSeqs.delete(oldest)
      }
      state.prunedSeqs.add(seq)
      state.contextPrunes += 1
    }
  } else if (type === 'team/task') {
    // Validate DSH 0.3.0-rc.2 v2 schema strictly without accessing subject/description/ownerName/writeScopes/failure.
    if (data.version === 2 && typeof data.teamId === 'string' && isRecord(data.task)) {
      const taskId = typeof data.task.id === 'string' ? data.task.id : undefined
      const revision = safeInteger(data.task.revision)
      const status = data.task.status
      const validStatus = status === 'pending' || status === 'in_progress' || status === 'completed' || status === 'deleted'
      if (taskId !== undefined && revision !== undefined && validStatus) {
        const key = `${data.teamId}:${taskId}`
        const prevRev = state.teamTaskRevisions.get(key) ?? -1
        if (revision > prevRev) {
          if (state.teamTaskRevisions.size >= 256) {
            const oldest = state.teamTaskRevisions.keys().next().value
            if (oldest !== undefined) state.teamTaskRevisions.delete(oldest)
          }
          state.teamTaskRevisions.set(key, revision)
        }
      }
    }
  }
  if (type === 'turn/end') {
    state.running = false
    state.turnState = 'terminal'
    state.activeToolCount = 0
    state.toolClass = 'unknown'
    state.activeTools.clear()
    state.waitingForHuman = false
    delete state.humanNeededReason
    delete state.humanNeededSeq
    state.humanWaits.clear()
  }
}

function toSnapshot(state: SessionFoldState): SessionSnapshot {
  return {
    sessionId: state.sessionId,
    active: state.active,
    ...(state.cwd === undefined ? {} : { cwd: state.cwd }),
    startedAt: state.startedAt,
    ...(state.executionStartSeq === undefined ? {} : { executionStartSeq: state.executionStartSeq }),
    ...(state.currentTurn === undefined ? {} : { currentTurn: state.currentTurn }),
    lastEventAt: state.lastEventAt,
    ...(state.lastMeaningfulAt === undefined ? {} : { lastMeaningfulAt: state.lastMeaningfulAt }),
    ...(state.lastEventSeq === undefined ? {} : { lastEventSeq: state.lastEventSeq }),
    ...(state.eventCount === undefined ? {} : { eventCount: state.eventCount }),
    running: state.running,
    turnState: state.turnState,
    waitingForHuman: state.waitingForHuman,
    humanWaits: [...state.humanWaits.values()],
    activeToolCount: state.activeToolCount,
    toolClass: state.toolClass,
    ...(state.humanNeededReason === undefined ? {} : { humanNeededReason: state.humanNeededReason }),
    ...(state.humanNeededSeq === undefined ? {} : { humanNeededSeq: state.humanNeededSeq }),
    toolFailures: state.failures.toolFailures,
    sameToolFailures: state.failures.sameToolFailures,
    ...(state.failures.lastFailedToolName === undefined ? {} : { lastFailedToolName: state.failures.lastFailedToolName }),
    contextCompactions: state.contextCompactions,
    contextPrunes: state.contextPrunes,
    ...(state.confirmedAutoCompactionSeq === undefined ? {} : { confirmedAutoCompactionSeq: state.confirmedAutoCompactionSeq }),
    ...(state.lastToolName === undefined ? {} : { lastToolName: state.lastToolName }),
  }
}

function foldSessionFromScratch(value: unknown, active: boolean): { fold: SessionFoldState; snapshot: SessionSnapshot } | undefined {
  const id = idOf(value)
  if (id === undefined) return undefined
  const session = isRecord(value) ? value : {}
  const header = isRecord(session.header) ? session.header : {}
  const allEvents = sessionEvents(value)
  const inherited = header.isSeeded === true ? safeInteger(session.inheritedEventCount) ?? 0 : 0
  const events = allEvents?.slice(inherited)
  const now = Date.now()
  const createdAt = numberValue(header.createdAt) ?? now
  const cwd = typeof header.cwd === 'string' && header.cwd.length > 0 ? header.cwd : undefined
  const state: SessionFoldState = {
    sessionId: id,
    active,
    ...(cwd === undefined ? {} : { cwd }),
    createdAt,
    startedAt: createdAt,
    lastEventAt: createdAt,
    ...(allEvents === undefined ? {} : { eventCount: allEvents.length }),
    running: false,
    turnState: 'unknown',
    waitingForHuman: false,
    humanWaits: new Map(),
    failures: { toolFailures: 0, sameToolFailures: 0 },
    contextCompactions: 0,
    contextPrunes: 0,
    compactionStarts: new Map(),
    settledCompactionIds: new Set(),
    prunedSeqs: new Set(),
    teamTaskRevisions: new Map(),
    activeToolCount: 0,
    toolClass: 'unknown',
    activeTools: new Map(),
  }
  for (const event of events ?? []) foldOneEvent(state, event)
  if (state.lastEventSeq === undefined && allEvents?.length) state.lastEventSeq = allEvents.length - 1
  return { fold: state, snapshot: toSnapshot(state) }
}

/**
 * O(1) incremental fold on contiguous live session/event traffic.
 * Falls back to full foldSessionFromScratch only on first sight or a sequence gap.
 */
function applyEventIncremental(
  folds: Map<string, SessionFoldState>,
  snapshots: Map<string, SessionSnapshot>,
  event: DeepCanaryEvent,
): SessionSnapshot | undefined {
  const id = idOf(event.session)
  if (id === undefined) return undefined
  if (event.snapshot !== undefined) {
    snapshots.set(id, { ...event.snapshot })
    return event.snapshot
  }
  if (event.type === 'session/disposed') {
    const fold = folds.get(id)
    if (fold !== undefined) {
      fold.active = false
      const snapshot = toSnapshot(fold)
      snapshots.set(id, snapshot)
      return snapshot
    }
    const previous = snapshots.get(id)
    const snapshot = previous === undefined
      ? foldSessionFromScratch(event.session, false)?.snapshot
      : { ...previous, active: false }
    if (snapshot !== undefined) snapshots.set(id, snapshot)
    return snapshot
  }
  if (event.type === 'session/created') {
    const folded = foldSessionFromScratch(event.session, true)
    if (folded !== undefined) {
      folds.set(id, folded.fold)
      snapshots.set(id, folded.snapshot)
      return folded.snapshot
    }
    return snapshots.get(id)
  }

  // session/event path: attempt O(1) incremental update first.
  const existing = folds.get(id)
  const record = isRecord(event.event) ? (event.event as SessionEventRecord) : undefined
  const seq = record ? safeInteger(record.seq) : undefined
  const contiguous = existing !== undefined && record !== undefined && (
    seq === undefined
    || existing.lastEventSeq === undefined
    || seq === existing.lastEventSeq + 1
  )
  const duplicateOldSeq = existing !== undefined && seq !== undefined && existing.lastEventSeq !== undefined && seq <= existing.lastEventSeq
  if (duplicateOldSeq) {
    return snapshots.get(id)
  }
  if (contiguous && existing !== undefined && record !== undefined) {
    existing.active = true
    foldOneEvent(existing, record)
    const snapshot = toSnapshot(existing)
    snapshots.set(id, snapshot)
    return snapshot
  }

  // First sight or sequence gap: rebuild authoritatively from session history if available.
  const rebuilt = foldSessionFromScratch(event.session, true)
  if (rebuilt !== undefined) {
    if (record !== undefined && (seq === undefined || rebuilt.fold.lastEventSeq === undefined || seq > rebuilt.fold.lastEventSeq)) {
      foldOneEvent(rebuilt.fold, record)
    }
    const snapshot = toSnapshot(rebuilt.fold)
    folds.set(id, rebuilt.fold)
    snapshots.set(id, snapshot)
    return snapshot
  }
  return snapshots.get(id)
}

function isBaselineEvent(event: DeepCanaryEvent, baseline: ReadonlyMap<string, number | undefined>): boolean {
  const id = idOf(event.session)
  if (id === undefined) return false
  if (event.type === 'session/created') return baseline.has(id)
  if (event.type !== 'session/event') return false
  const count = baseline.get(id)
  const eventValue = isRecord(event.event) ? safeInteger(event.event.seq) : undefined
  return count !== undefined && eventValue !== undefined && eventValue < count
}

function sameAuthoritativeSessionSet(
  sessions: readonly unknown[],
  expectedIds: Iterable<string>,
  snapshots: ReadonlyMap<string, SessionSnapshot>,
): boolean {
  const listed = new Map<string, { eventCount: number; lastEventSeq?: number }>()
  for (const session of sessions) {
    const id = idOf(session)
    const events = sessionEvents(session)
    if (id === undefined || events === undefined) return false
    listed.set(id, { eventCount: events.length, ...(events.length > 0 ? { lastEventSeq: events.length - 1 } : {}) })
  }
  const expected = new Set(expectedIds)
  if (listed.size !== expected.size) return false
  for (const id of expected) if (!listed.has(id)) return false
  for (const [id, meta] of listed) {
    const current = snapshots.get(id)
    if (current === undefined || current.eventCount !== meta.eventCount || current.lastEventSeq !== meta.lastEventSeq) return false
  }
  return true
}

function idOf(value: unknown): string | undefined {
  if (typeof value === 'string' && value.length > 0) return value
  if (typeof value === 'number' && Number.isSafeInteger(value)) return String(value)
  if (value !== null && typeof value === 'object' && 'id' in value) return idOf((value as { id?: unknown }).id)
  return undefined
}

export type { SessionEventLike, SessionLike }
