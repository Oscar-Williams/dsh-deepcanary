import { createHash } from 'node:crypto'
import type { AttentionAction, AttentionLevel, CanarySignal, PublicSnapshot, ReasonCode, RuntimeStatus } from './types.js'
import { PLUGIN_VERSION } from './protocol.js'

const ALLOWED_EXTERNAL_REASONS = new Set<ReasonCode>([
  'HOST_SUSPECTED_STALL',
  'TOOL_FAILURE_LOOP',
  'TOOL_SPIN_LOOP',
  'COMPACTION_CHURN',
  'NO_MEANINGFUL_PROGRESS',
  'SUBAGENT_PRESSURE',
  'CONTEXT_PRESSURE',
  'COMPACTION_OCCURRED',
  'TASK_COMPLETED',
  'TASK_FAILED',
  'TASK_ABORTED',
  'COMPLETION_SUSPICIOUS',
])

const CLOSED_EXTERNAL_SUMMARIES: Readonly<Partial<Record<ReasonCode, string>>> = {
  HOST_SUSPECTED_STALL: 'An external plugin reported a derived stall condition.',
  TOOL_FAILURE_LOOP: 'An external plugin reported repeated tool failures.',
  TOOL_SPIN_LOOP: 'An external plugin reported a repetitive tool pattern.',
  COMPACTION_CHURN: 'An external plugin reported repeated context compactions.',
  NO_MEANINGFUL_PROGRESS: 'An external plugin reported no meaningful progress.',
  SUBAGENT_PRESSURE: 'An external plugin reported elevated subagent activity.',
  CONTEXT_PRESSURE: 'An external plugin reported elevated context pressure.',
  COMPACTION_OCCURRED: 'An external plugin reported a context compaction.',
  TASK_COMPLETED: 'An external plugin reported task completion.',
  TASK_FAILED: 'An external plugin reported a task failure.',
  TASK_ABORTED: 'An external plugin reported a task abort.',
  COMPLETION_SUSPICIOUS: 'An external plugin reported completion with unresolved checks.',
}

export type ExternalToolCategory = 'shell' | 'filesystem' | 'network' | 'browser' | 'mcp' | 'subagent' | 'other'
const ALLOWED_TOOL_CATEGORIES = new Set<ExternalToolCategory>(['shell', 'filesystem', 'network', 'browser', 'mcp', 'subagent', 'other'])
const SAFE_PLUGIN_NAME = /^[a-z0-9@._/-]{2,64}$/i
const SAFE_OPAQUE_ID = /^[A-Za-z0-9._:@/-]{1,128}$/
const SENSITIVE_PATTERN = /prompt|transcript|assistant\/(?:message|output)|user\/(?:message|prompt)|tool\s*(?:argument|input|payload)|api[-_ ]?key|access[-_ ]?token|bearer|password|secret|credential|authorization|private\s+key|```/i

export interface ExternalSignalInput {
  readonly sourcePlugin: string
  readonly kind: ReasonCode
  /** Optional legacy caller field; ignored for storage/output to enforce zero-prose privacy. */
  readonly summary?: string
  readonly sessionId?: string
  /** Optional closed tool category; free-form tool names are never echoed from external callers. */
  readonly toolCategory?: ExternalToolCategory
  readonly dedupeKey?: string
}

export interface ExternalReportReceipt {
  readonly eventId: string
  readonly level: AttentionLevel
  readonly action: AttentionAction
  readonly reasonCode: ReasonCode
  readonly policyVersion: string
}

export interface DeepCanaryExtensionApi {
  readonly version: string
  reportSignal(input: ExternalSignalInput): Promise<ExternalReportReceipt | undefined>
  getSnapshot(): PublicSnapshot
  getStatus(): RuntimeStatus
  subscribe(listener: (delta: { revision: number; reason: string }) => void): () => void
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    deepcanary?: DeepCanaryExtensionApi
  }
}

function shortHash(value: string): string {
  return createHash('sha256').update(value).digest('hex').slice(0, 12)
}

/**
 * Validate and normalize an external plugin signal under strict privacy & authority boundaries:
 * - Authority is strictly capped at `derived` (external plugins can NEVER forge C3).
 * - External plugins can NEVER emit recovery signals (e.g. HOST_STALL_RECOVERED).
 * - Zero free prose: summary and evidence text are ALWAYS generated from closed internal enums.
 */
export function buildExternalCanarySignal(input: ExternalSignalInput, now = Date.now()): CanarySignal {
  if (!input || typeof input !== 'object') throw new TypeError('external signal must be an object')
  if (typeof input.sourcePlugin !== 'string' || !SAFE_PLUGIN_NAME.test(input.sourcePlugin.trim())) {
    throw new TypeError('sourcePlugin must be a valid package identifier')
  }
  if (!ALLOWED_EXTERNAL_REASONS.has(input.kind)) {
    throw new TypeError(`unsupported external reasonCode: ${String(input.kind)}`)
  }
  if (typeof input.summary === 'string' && SENSITIVE_PATTERN.test(input.summary)) {
    throw new TypeError('external signal summary must be concise and metadata-only')
  }
  const sourcePlugin = input.sourcePlugin.trim()
  let sessionId: string | undefined
  if (input.sessionId !== undefined) {
    if (typeof input.sessionId !== 'string' || !SAFE_OPAQUE_ID.test(input.sessionId.trim())) {
      throw new TypeError('external sessionId must be a valid opaque session identifier')
    }
    sessionId = input.sessionId.trim()
  }
  let toolCategory: ExternalToolCategory | undefined
  if (input.toolCategory !== undefined) {
    if (!ALLOWED_TOOL_CATEGORIES.has(input.toolCategory)) {
      throw new TypeError('external toolCategory must be a supported closed category')
    }
    toolCategory = input.toolCategory
  }
  const safeDedupeSuffix = typeof input.dedupeKey === 'string' && SAFE_OPAQUE_ID.test(input.dedupeKey.trim())
    ? shortHash(input.dedupeKey.trim())
    : undefined
  const dedupeKey = safeDedupeSuffix
    ? `ext:${sourcePlugin}:${safeDedupeSuffix}`
    : `ext:${sourcePlugin}:${input.kind}:${sessionId ? shortHash(sessionId) : 'global'}`
  const summary = CLOSED_EXTERNAL_SUMMARIES[input.kind] ?? 'An external plugin reported a structured metadata signal.'
  return {
    schemaVersion: 1,
    id: `ext-${shortHash(`${sourcePlugin}:${input.kind}:${sessionId ?? 'global'}:${now}`)}`,
    occurredAt: new Date(now).toISOString(),
    source: 'external',
    kind: input.kind,
    ...(sessionId ? { sessionId } : {}),
    severityHint: input.kind === 'TASK_COMPLETED' || input.kind === 'COMPACTION_OCCURRED' ? 1 : 2,
    evidence: [{
      type: 'user-policy',
      authority: 'derived',
      ref: `external:${sourcePlugin}`,
      summary,
    }],
    dedupeKey,
    bundleKey: `ext:${sourcePlugin}:${input.kind}:${sessionId ?? 'global'}`,
    data: {
      externalSource: sourcePlugin,
      ...(toolCategory ? { toolName: toolCategory } : {}),
    },
  }
}

export function createExtensionApi(service: {
  ingest(signal: CanarySignal): Promise<{ eventId: string; level: AttentionLevel; action: AttentionAction; reasonCode: ReasonCode; policyVersion: string } | undefined>
  hasKnownSession?(sessionId: string): boolean
  snapshot(): PublicSnapshot
  status(): RuntimeStatus
  events: { subscribe(listener: (delta: { revision: number; reason: string }) => void): () => void }
}): DeepCanaryExtensionApi {
  return {
    version: PLUGIN_VERSION,
    async reportSignal(input: ExternalSignalInput): Promise<ExternalReportReceipt | undefined> {
      const signal = buildExternalCanarySignal(input)
      if (signal.sessionId !== undefined && typeof service.hasKnownSession === 'function' && !service.hasKnownSession(signal.sessionId)) {
        throw new TypeError('external sessionId does not match a known session')
      }
      const verdict = await service.ingest(signal)
      if (!verdict) return undefined
      return {
        eventId: verdict.eventId,
        level: verdict.level,
        action: verdict.action,
        reasonCode: verdict.reasonCode,
        policyVersion: verdict.policyVersion,
      }
    },
    getSnapshot(): PublicSnapshot {
      return structuredClone(service.snapshot())
    },
    getStatus(): RuntimeStatus {
      return structuredClone(service.status())
    },
    subscribe(listener: (delta: { revision: number; reason: string }) => void): () => void {
      if (typeof listener !== 'function') throw new TypeError('subscribe listener must be a function')
      return service.events.subscribe(delta => {
        try {
          listener({ revision: delta.revision, reason: delta.reason })
        } catch {
          /* isolate throwing third-party subscriber */
        }
      })
    },
  }
}
