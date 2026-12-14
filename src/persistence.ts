import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import os from 'node:os'
import path from 'node:path'
import { ATTENTION_POLICY_VERSION, ATTENTION_PROTOCOL_VERSION, SUPPRESSIBLE_REASON_CODES } from './types.js'
import type {
  AttentionAction,
  AttentionLevel,
  EvidenceAuthority,
  EvidenceType,
  FeedbackValue,
  InboxItem,
  InboxStatus,
  MessageParams,
  PolicyDecisionTrace,
  ReasonCode,
  SuppressibleReasonCode,
  TaskContext,
  TaskState,
  TimelineEntry,
} from './types.js'
import { isAutomationRun } from './adapters/automation.js'
import type { AutomationRun } from './adapters/automation.js'
import { copyBackgroundWatch, isBackgroundWatch, MAX_BACKGROUND_WATCHES } from './adapters/background-jobs.js'
import type { BackgroundWatch } from './adapters/background-jobs.js'
import { DeliveryLedger } from './core/delivery.js'
import type { PersistedDeliveryEntry } from './core/delivery.js'
import type { PersistedDedupeEntry } from './core/dedupe.js'
import { MAX_NOTIFICATION_GENERATION } from './core/reminders.js'

interface PersistedEvidence {
  type: EvidenceType
  authority: EvidenceAuthority
  code: string
  summary: string
}

type PersistedDecisionTrace = PolicyDecisionTrace

interface PersistedItem {
  id: string
  task?: TaskContext
  sessionId?: string
  sessionRef?: string
  workspaceRef?: string
  workspaceKey?: string
  firstOccurredAt?: string
  occurredAt: string
  level: AttentionLevel
  action: AttentionAction
  confidence: number
  reasonCode: ReasonCode
  messageKey?: string
  messageParams?: MessageParams
  suggestionKey?: string
  policyVersion?: string
  why: string
  suggestedAction?: string
  evidence: PersistedEvidence[]
  decisionTrace?: PersistedDecisionTrace
  status: InboxStatus
  snoozedUntil?: string
  notificationGeneration?: number
  reminderPending?: boolean
  lastReminderAt?: string
  seenAt?: string
  acknowledgedAt?: string
  recoveredAt?: string
  expiredAt?: string
  orphanedAt?: string
  mutedUntil?: string
  targetAvailable?: boolean
  taskState?: TaskState
  questionState?: 'open' | 'continued'
  feedback?: { useful: boolean; value?: FeedbackValue; at: string }
  bundleKey?: string
  bundleCount?: number
  reasonCodes?: ReasonCode[]
  timeline?: TimelineEntry[]
}

interface PersistedState {
  schemaVersion: 1 | 2
  items: PersistedItem[]
  backgroundWatches?: BackgroundWatch[]
  runtime?: AttentionRuntimeState
}

export interface AttentionRuntimeState {
  policyVersion: string
  dedupe: PersistedDedupeEntry[]
  interruptConsumedAt: string[]
  deliveryLedger: PersistedDeliveryEntry[]
  revision?: number
  automationRuns?: AutomationRun[]
  deferredSources?: Array<{ sessionRef: string; sourceSeq: number }>
  rescanAll?: boolean
}

function runtimeState(value: unknown): AttentionRuntimeState | undefined {
  if (value === null || typeof value !== 'object') return undefined
  const raw = value as Partial<AttentionRuntimeState>
  if (raw.policyVersion !== ATTENTION_POLICY_VERSION && raw.policyVersion !== 'attention-policy.v1') return undefined
  const ledger = new DeliveryLedger()
  ledger.restore(Array.isArray(raw.deliveryLedger) ? raw.deliveryLedger.slice(-512) : [])
  return {
    policyVersion: ATTENTION_POLICY_VERSION,
    ...(raw.rescanAll === true ? { rescanAll: true } : {}),
    ...(Array.isArray(raw.deferredSources) ? { deferredSources: raw.deferredSources.filter(item => item
      && /^[a-f0-9]{16}$/.test(item.sessionRef) && Number.isSafeInteger(item.sourceSeq) && item.sourceSeq >= 0)
      .slice(0, 256).map(item => ({ sessionRef: item.sessionRef, sourceSeq: item.sourceSeq })) } : {}),
    ...(Array.isArray(raw.automationRuns) ? { automationRuns: raw.automationRuns.filter(isAutomationRun).slice(-256).map(run => ({ ...run })) } : {}),
    ...(Number.isSafeInteger(raw.revision) && raw.revision! >= 0 ? { revision: raw.revision! } : {}),
    dedupe: Array.isArray(raw.dedupe) ? raw.dedupe.filter(entry => entry !== null && typeof entry === 'object'
      && typeof entry.keyHash === 'string' && /^[a-f0-9]{16}$/.test(entry.keyHash)
      && typeof entry.acceptedAt === 'string' && Number.isFinite(Date.parse(entry.acceptedAt))).slice(-512)
      .map(entry => ({ keyHash: entry.keyHash, acceptedAt: entry.acceptedAt })) : [],
    interruptConsumedAt: Array.isArray(raw.interruptConsumedAt) ? raw.interruptConsumedAt
      .filter(item => typeof item === 'string' && Number.isFinite(Date.parse(item))).slice(-256) : [],
    deliveryLedger: ledger.snapshot(),
  }
}

function reminderMetadata(item: Pick<PersistedItem, 'notificationGeneration' | 'reminderPending' | 'lastReminderAt'>) {
  return {
    ...(Number.isSafeInteger(item.notificationGeneration) && item.notificationGeneration! >= 0 && item.notificationGeneration! <= MAX_NOTIFICATION_GENERATION
      ? { notificationGeneration: item.notificationGeneration! } : {}),
    ...(item.reminderPending === true ? { reminderPending: true } : {}),
    ...(typeof item.lastReminderAt === 'string' && Number.isFinite(Date.parse(item.lastReminderAt)) ? { lastReminderAt: item.lastReminderAt } : {}),
  }
}

function sanitizeTimeline(entries: readonly TimelineEntry[] | undefined): TimelineEntry[] | undefined {
  if (!Array.isArray(entries) || entries.length === 0) return undefined
  const valid = entries.filter(entry => entry !== null && typeof entry === 'object'
    && typeof entry.at === 'string' && Number.isFinite(Date.parse(entry.at))
    && typeof entry.reasonCode === 'string' && isReasonCode(entry.reasonCode)
    && (entry.level === 'C0' || entry.level === 'C1' || entry.level === 'C2' || entry.level === 'C3')
    && typeof entry.summaryKey === 'string' && entry.summaryKey.length > 0 && entry.summaryKey.length <= 128)
    .slice(-5)
    .map(entry => ({ at: entry.at, reasonCode: entry.reasonCode, level: entry.level, summaryKey: entry.summaryKey }))
  return valid.length > 0 ? valid : undefined
}

export function hashMetadata(value: string): string {
  return createHash('sha256').update(value).digest('hex').slice(0, 16)
}

export function resolveStateDir(value: string): string {
  if (value === '~') return os.homedir()
  if (value.startsWith('~/') || value.startsWith('~\\')) return path.join(os.homedir(), value.slice(2))
  return path.resolve(value)
}

const SAFE_TOOL_PARAM = /^[A-Za-z][A-Za-z0-9_.:/-]{0,63}$/
const SAFE_WORKSPACE_KEY = /^[A-Za-z0-9._\u4e00-\u9fff-]{1,48}$/

function sanitizeMessageParams(params: MessageParams | undefined): MessageParams | undefined {
  if (params === undefined) return undefined
  const out: MessageParams = {}
  for (const key of ['threshold', 'failureCount', 'activeSubagents', 'idleMs', 'idleMinutes', 'contextCompactions', 'backgroundJobs', 'cycleLength', 'runMinutes'] as const) {
    const value = params[key]
    if (typeof value === 'number' && Number.isFinite(value)) out[key] = value
  }
  if (typeof params.toolName === 'string' && SAFE_TOOL_PARAM.test(params.toolName.trim())) {
    out.toolName = params.toolName.trim()
  }
  return Object.keys(out).length > 0 ? out : undefined
}

function toPersisted(item: InboxItem): PersistedItem {
  const timeline = sanitizeTimeline(item.timeline)
  const safeParams = sanitizeMessageParams(item.messageParams)
  const safeWsKey = typeof item.workspaceKey === 'string' && SAFE_WORKSPACE_KEY.test(item.workspaceKey) ? item.workspaceKey : undefined
  const firstOccurredAt = typeof item.firstOccurredAt === 'string' && Number.isFinite(Date.parse(item.firstOccurredAt)) ? item.firstOccurredAt : undefined
  return {
    id: item.id,
    ...(item.task === undefined ? {} : { task: { ...item.task } }),
    ...(item.sessionId ? { sessionId: item.sessionId } : {}),
    ...(item.sessionRef || item.sessionId ? { sessionRef: item.sessionRef ?? hashMetadata(item.sessionId as string) } : {}),
    ...(item.workspaceRef || item.workspaceId ? { workspaceRef: item.workspaceRef ?? hashMetadata(item.workspaceId as string) } : {}),
    ...(safeWsKey ? { workspaceKey: safeWsKey } : {}),
    ...(firstOccurredAt ? { firstOccurredAt } : {}),
    occurredAt: item.occurredAt,
    level: item.level,
    action: item.action,
    confidence: item.confidence,
    reasonCode: item.reasonCode,
    ...(item.messageKey === undefined ? {} : { messageKey: item.messageKey }),
    ...(safeParams === undefined ? {} : { messageParams: safeParams }),
    ...(item.suggestionKey === undefined ? {} : { suggestionKey: item.suggestionKey }),
    ...(item.policyVersion === undefined ? {} : { policyVersion: item.policyVersion }),
    why: item.why.slice(0, 500),
    ...(item.suggestedAction ? { suggestedAction: item.suggestedAction.slice(0, 500) } : {}),
    evidence: item.evidence.map(ev => ({
      type: ev.type,
      authority: ev.authority,
      code: hashMetadata(ev.ref),
      summary: ev.summary.slice(0, 240),
    })),
    ...(item.decisionTrace === undefined ? {} : { decisionTrace: persistDecisionTrace(item.decisionTrace) }),
    status: item.status,
    ...reminderMetadata(item),
    ...(item.snoozedUntil ? { snoozedUntil: item.snoozedUntil } : {}),
    ...(item.seenAt ? { seenAt: item.seenAt } : {}),
    ...(item.acknowledgedAt ? { acknowledgedAt: item.acknowledgedAt } : {}),
    ...(item.recoveredAt ? { recoveredAt: item.recoveredAt } : {}),
    ...(item.expiredAt ? { expiredAt: item.expiredAt } : {}),
    ...(item.orphanedAt ? { orphanedAt: item.orphanedAt } : {}),
    ...(item.mutedUntil ? { mutedUntil: item.mutedUntil } : {}),
    ...(item.targetAvailable === undefined ? {} : { targetAvailable: item.targetAvailable }),
    ...(item.taskState === undefined ? {} : { taskState: item.taskState }),
    ...(item.questionState === undefined ? {} : { questionState: item.questionState }),
    ...(item.feedback ? { feedback: { useful: item.feedback.useful, ...(item.feedback.value === undefined ? {} : { value: item.feedback.value }), at: item.feedback.at } } : {}),
    ...(item.bundleKey ? { bundleKey: item.bundleKey } : {}),
    bundleCount: item.bundleCount,
    reasonCodes: [...item.reasonCodes],
    ...(timeline === undefined ? {} : { timeline }),
  }
}

function fromPersisted(item: PersistedItem): InboxItem {
  const feedback = isPersistedFeedback(item.feedback)
    ? { useful: item.feedback.useful, ...(item.feedback.value === undefined ? {} : { value: item.feedback.value }), at: item.feedback.at }
    : undefined
  const timeline = sanitizeTimeline(item.timeline)
  const safeParams = sanitizeMessageParams(item.messageParams)
  const safeWsKey = typeof item.workspaceKey === 'string' && SAFE_WORKSPACE_KEY.test(item.workspaceKey) ? item.workspaceKey : undefined
  const firstOccurredAt = typeof item.firstOccurredAt === 'string' && Number.isFinite(Date.parse(item.firstOccurredAt)) ? item.firstOccurredAt : undefined
  return {
    eventId: item.id,
    id: item.id,
    ...(isTaskContext(item.task) ? { task: { ...item.task } } : item.sessionRef || item.sessionId ? {
      task: { taskRef: item.sessionRef ?? hashMetadata(item.sessionId!), executionGeneration: hashMetadata(`legacy:${item.id}`), kind: 'session' as const },
    } : {}),
    ...(isSafeOpaqueId(item.sessionId) ? { sessionId: item.sessionId } : {}),
    ...(item.sessionRef ? { sessionRef: item.sessionRef } : {}),
    ...(item.workspaceRef ? { workspaceRef: item.workspaceRef } : {}),
    ...(safeWsKey ? { workspaceKey: safeWsKey } : {}),
    ...(firstOccurredAt ? { firstOccurredAt } : {}),
    occurredAt: item.occurredAt,
    level: item.level,
    action: item.action,
    confidence: item.confidence,
    reasonCode: item.reasonCode,
    schemaVersion: ATTENTION_PROTOCOL_VERSION,
    messageKey: item.messageKey ?? `item.reason.${item.reasonCode}`,
    ...(safeParams === undefined ? {} : { messageParams: safeParams }),
    ...(item.suggestionKey === undefined && item.suggestedAction === undefined
      ? {}
      : { suggestionKey: item.suggestionKey ?? `item.suggestion.${item.reasonCode}` }),
    policyVersion: item.policyVersion ?? ATTENTION_POLICY_VERSION,
    why: item.why,
    ...(item.suggestedAction ? { suggestedAction: item.suggestedAction } : {}),
    evidence: item.evidence.map(ev => ({
      type: ev.type,
      authority: ev.authority,
      ref: `metadata:${ev.code}`,
      summary: ev.summary,
    })),
    ...(item.decisionTrace === undefined || !isDecisionTrace(item.decisionTrace) ? {} : { decisionTrace: item.decisionTrace }),
    status: item.status,
    ...reminderMetadata(item),
    ...(item.snoozedUntil ? { snoozedUntil: item.snoozedUntil } : {}),
    ...(item.seenAt ? { seenAt: item.seenAt } : {}),
    ...(item.acknowledgedAt ? { acknowledgedAt: item.acknowledgedAt } : {}),
    ...(item.recoveredAt ? { recoveredAt: item.recoveredAt } : {}),
    ...(item.expiredAt ? { expiredAt: item.expiredAt } : {}),
    ...(item.orphanedAt ? { orphanedAt: item.orphanedAt } : {}),
    ...(item.mutedUntil ? { mutedUntil: item.mutedUntil } : {}),
    ...(item.targetAvailable === undefined ? {} : { targetAvailable: item.targetAvailable }),
    ...(item.taskState === undefined ? {} : { taskState: item.taskState }),
    ...(item.questionState === undefined ? {} : { questionState: item.questionState }),
    ...(feedback === undefined ? {} : { feedback }),
    ...(item.bundleKey ? { bundleKey: item.bundleKey } : {}),
    bundleCount: typeof item.bundleCount === 'number' && Number.isSafeInteger(item.bundleCount) && item.bundleCount > 0 ? item.bundleCount : 1,
    reasonCodes: Array.isArray(item.reasonCodes) && item.reasonCodes.length > 0 ? item.reasonCodes : [item.reasonCode],
    ...(timeline === undefined ? {} : { timeline }),
  }
}

export class MetadataStore {
  readonly directory: string
  readonly file: string
  private writable = true

  constructor(stateDir: string) {
    this.directory = resolveStateDir(stateDir)
    this.file = path.join(this.directory, 'inbox.json')
  }

  async load(): Promise<InboxItem[]> {
    return (await this.loadState()).items
  }

  async loadState(): Promise<{ items: InboxItem[]; backgroundWatches: BackgroundWatch[]; runtime?: AttentionRuntimeState }> {
    try {
      const raw = JSON.parse(await readFile(this.file, 'utf8')) as Partial<PersistedState>
      if ((raw.schemaVersion !== 1 && raw.schemaVersion !== 2) || !Array.isArray(raw.items)) {
        throw new TypeError('Unsupported DeepCanary ledger schema; original file preserved')
      }
      if (!raw.items.every(isPersistedItem)) throw new TypeError('Invalid DeepCanary ledger item; original file preserved')
      const runtime = runtimeState(raw.runtime)
      return {
        items: raw.items.map(fromPersisted),
        backgroundWatches: Array.isArray(raw.backgroundWatches)
          ? raw.backgroundWatches.filter(isBackgroundWatch).slice(-MAX_BACKGROUND_WATCHES).map(copyBackgroundWatch) : [],
        ...(runtime === undefined ? {} : { runtime }),
      }
    } catch (error: unknown) {
      if (isNodeError(error, 'ENOENT')) return { items: [], backgroundWatches: [] }
      this.writable = false
      throw error
    }
  }

  async save(items: readonly InboxItem[], backgroundWatches: readonly BackgroundWatch[] = [], runtime?: AttentionRuntimeState): Promise<void> {
    if (!this.writable) throw new Error('DeepCanary ledger is protected after a load failure; original file preserved')
    const sanitizedRuntime = runtimeState(runtime)
    const payload: PersistedState = {
      schemaVersion: 2,
      items: items.map(toPersisted),
      backgroundWatches: backgroundWatches.filter(isBackgroundWatch).slice(-MAX_BACKGROUND_WATCHES).map(copyBackgroundWatch),
      ...(sanitizedRuntime === undefined ? {} : { runtime: sanitizedRuntime }),
    }
    await mkdir(this.directory, { recursive: true })
    const temporary = `${this.file}.${process.pid}.tmp`
    await writeFile(temporary, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
    await rename(temporary, this.file)
  }
}

export function isTaskContext(value: unknown): value is TaskContext {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<TaskContext>
  const ref = (candidate: unknown): boolean => typeof candidate === 'string' && /^[a-f0-9]{16}$/.test(candidate)
  return ref(item.taskRef) && ref(item.executionGeneration)
    && ['session', 'subagent', 'fork', 'job', 'automation'].includes(item.kind!)
    && (item.parentTaskRef === undefined || ref(item.parentTaskRef))
    && (item.runRef === undefined || ref(item.runRef))
    && (item.humanActionRef === undefined || ref(item.humanActionRef))
    && (item.sourceSeq === undefined || (Number.isSafeInteger(item.sourceSeq) && item.sourceSeq >= 0))
    && Object.keys(item).every(key => ['taskRef', 'executionGeneration', 'kind', 'parentTaskRef', 'runRef', 'humanActionRef', 'sourceSeq'].includes(key))
}

interface PersistedSuppressionState {
  schemaVersion: 1
  reasonCodes: string[]
}

export class SuppressionStore {
  readonly directory: string
  readonly file: string

  constructor(stateDir: string) {
    this.directory = resolveStateDir(stateDir)
    this.file = path.join(this.directory, 'suppressions.json')
  }

  async load(): Promise<SuppressibleReasonCode[]> {
    try {
      const raw = JSON.parse(await readFile(this.file, 'utf8')) as Partial<PersistedSuppressionState>
      if (raw.schemaVersion !== 1 || !Array.isArray(raw.reasonCodes)) return []
      return [...new Set(raw.reasonCodes.filter(isSuppressibleReasonCode))]
    } catch (error: unknown) {
      if (isNodeError(error, 'ENOENT')) return []
      throw error
    }
  }

  async save(reasonCodes: readonly SuppressibleReasonCode[]): Promise<void> {
    const payload: PersistedSuppressionState = {
      schemaVersion: 1,
      reasonCodes: [...new Set(reasonCodes)].filter(isSuppressibleReasonCode),
    }
    await mkdir(this.directory, { recursive: true })
    const temporary = `${this.file}.${process.pid}.tmp`
    await writeFile(temporary, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
    await rename(temporary, this.file)
  }
}

function isNodeError(error: unknown, code: string): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error && (error as NodeJS.ErrnoException).code === code
}

function isPersistedItem(value: unknown): value is PersistedItem {
  if (value === null || typeof value !== 'object') return false
  const item = value as Partial<PersistedItem>
  return typeof item.id === 'string'
    && (item.task === undefined || isTaskContext(item.task))
    && (item.sessionId === undefined || isSafeOpaqueId(item.sessionId))
    && typeof item.occurredAt === 'string'
    && typeof item.level === 'string'
    && typeof item.action === 'string'
    && typeof item.confidence === 'number'
    && typeof item.reasonCode === 'string'
    && typeof item.why === 'string'
    && Array.isArray(item.evidence)
    && typeof item.status === 'string'
    && isInboxStatus(item.status)
    && (item.targetAvailable === undefined || typeof item.targetAvailable === 'boolean')
    && (item.taskState === undefined || isTaskState(item.taskState))
    && (item.questionState === undefined || item.questionState === 'open' || item.questionState === 'continued')
}

function isSafeOpaqueId(value: unknown): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= 256
    && !/[\u0000-\u001f\u007f]/.test(value)
}

function persistDecisionTrace(trace: PolicyDecisionTrace): PersistedDecisionTrace {
  return {
    ...trace,
    matchedRules: trace.matchedRules.slice(0, 32),
    appliedScopes: trace.appliedScopes.slice(0, 16),
    suppressedBy: trace.suppressedBy.slice(0, 16),
    ...(trace.bundledWith === undefined ? {} : {
      bundledWith: {
        eventCount: trace.bundledWith.eventCount,
        reasonCodes: [...new Set(trace.bundledWith.reasonCodes)].slice(0, 32),
      },
    }),
    authoritySummary: {
      strongest: trace.authoritySummary.strongest,
      counts: { ...trace.authoritySummary.counts },
    },
  }
}

function isDecisionTrace(value: unknown): value is PersistedDecisionTrace {
  if (value === null || typeof value !== 'object') return false
  const trace = value as Partial<PersistedDecisionTrace>
  const counts = trace.authoritySummary?.counts
  const bundle = trace.bundledWith
  return trace.schemaVersion === 1
    && typeof trace.policyVersion === 'string' && trace.policyVersion.length > 0 && trace.policyVersion.length <= 128
    && typeof trace.verdictId === 'string' && trace.verdictId.length > 0 && trace.verdictId.length <= 128
    && isBoundedStringArray(trace.matchedRules, 32)
    && isBoundedStringArray(trace.appliedScopes, 16)
    && isBoundedStringArray(trace.suppressedBy, 16)
    && (bundle === undefined || (
      typeof bundle === 'object' && bundle !== null
      && Number.isSafeInteger(bundle.eventCount) && bundle.eventCount > 0
      && isReasonCodeArray(bundle.reasonCodes)
    ))
    && (trace.recoveryRule === undefined || (typeof trace.recoveryRule === 'string' && trace.recoveryRule.length > 0 && trace.recoveryRule.length <= 128))
    && trace.authoritySummary !== undefined
    && (trace.authoritySummary.strongest === 'host' || trace.authoritySummary.strongest === 'runtime' || trace.authoritySummary.strongest === 'derived' || trace.authoritySummary.strongest === 'heuristic')
    && counts !== undefined
    && Number.isSafeInteger(counts.host) && counts.host >= 0
    && Number.isSafeInteger(counts.runtime) && counts.runtime >= 0
    && Number.isSafeInteger(counts.derived) && counts.derived >= 0
    && Number.isSafeInteger(counts.heuristic) && counts.heuristic >= 0
    && (trace.finalLevel === 'C0' || trace.finalLevel === 'C1' || trace.finalLevel === 'C2' || trace.finalLevel === 'C3')
    && (trace.finalAction === 'IGNORE' || trace.finalAction === 'INBOX' || trace.finalAction === 'DIGEST' || trace.finalAction === 'INTERRUPT' || trace.finalAction === 'ESCALATE')
}

function isBoundedStringArray(value: unknown, max: number): value is string[] {
  return Array.isArray(value)
    && value.length <= max
    && value.every(item => typeof item === 'string' && item.length > 0 && item.length <= 128 && !/[\u0000-\u001f]/.test(item))
}

function isReasonCodeArray(value: unknown): value is ReasonCode[] {
  return Array.isArray(value)
    && value.length > 0
    && value.length <= 32
    && value.every(item => typeof item === 'string' && isReasonCode(item))
}

function isReasonCode(value: string): value is ReasonCode {
  return value === 'HUMAN_APPROVAL_REQUIRED'
    || value === 'HUMAN_QUESTION_PENDING'
    || value === 'HOST_UNREACHABLE'
    || value === 'HOST_SUSPECTED_STALL'
    || value === 'TOOL_FAILURE_LOOP'
    || value === 'NO_MEANINGFUL_PROGRESS'
    || value === 'SUBAGENT_PRESSURE'
    || value === 'CONTEXT_PRESSURE'
    || value === 'COMPACTION_OCCURRED'
    || value === 'TASK_COMPLETED'
    || value === 'TASK_FAILED'
    || value === 'TASK_ABORTED'
    || value === 'COMPLETION_SUSPICIOUS'
    || value === 'HOST_STALL_RECOVERED'
}

function isSuppressibleReasonCode(value: unknown): value is SuppressibleReasonCode {
  return typeof value === 'string' && SUPPRESSIBLE_REASON_CODES.includes(value as SuppressibleReasonCode)
}

function isFeedbackValue(value: unknown): value is FeedbackValue {
  return value === 'useful'
    || value === 'not-relevant'
    || value === 'wrong-level'
    || value === 'already-resolved'
}

function isPersistedFeedback(value: unknown): value is NonNullable<PersistedItem['feedback']> {
  if (value === null || typeof value !== 'object') return false
  const feedback = value as Partial<NonNullable<PersistedItem['feedback']>> & { note?: unknown }
  return typeof feedback.useful === 'boolean'
    && typeof feedback.at === 'string'
    && feedback.at.length > 0
    && feedback.at.length <= 64
    && (feedback.value === undefined || isFeedbackValue(feedback.value))
    && (feedback.note === undefined || typeof feedback.note === 'string')
}

function isInboxStatus(value: string): value is InboxStatus {
  return value === 'open'
    || value === 'seen'
    || value === 'acknowledged'
    || value === 'snoozed'
    || value === 'muted'
    || value === 'recovered'
    || value === 'expired'
}

function isTaskState(value: unknown): value is TaskState {
  return value === 'running'
    || value === 'waiting-human'
    || value === 'completed'
    || value === 'failed'
    || value === 'aborted'
    || value === 'disposed'
    || value === 'unknown'
}
