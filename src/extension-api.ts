import { createHash } from 'node:crypto'
import type { AttentionVerdict, CanarySignal, PublicSnapshot, ReasonCode, RuntimeStatus } from './types.js'
import { PLUGIN_VERSION } from './protocol.js'
import { sanitizeWorkspaceLabel } from './config.js'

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
  'HOST_STALL_RECOVERED',
])

const SENSITIVE_PATTERN = /prompt|transcript|assistant\/(?:message|output)|user\/(?:message|prompt)|tool\s*(?:argument|input|payload)|api[-_ ]?key|access[-_ ]?token|bearer|password|secret|credential|authorization|private\s+key|```/i
const SAFE_PLUGIN_NAME = /^[a-z0-9@._/-]{2,64}$/i

export interface ExternalSignalInput {
  readonly sourcePlugin: string
  readonly kind: ReasonCode
  readonly summary: string
  readonly sessionId?: string
  readonly workspaceLabel?: string
  readonly toolName?: string
  readonly dedupeKey?: string
}

export interface DeepCanaryExtensionApi {
  readonly version: string
  reportSignal(input: ExternalSignalInput): Promise<AttentionVerdict | undefined>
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
 * - Rejects sensitive content patterns, raw prompts, credentials, or disallowed reason codes.
 */
export function buildExternalCanarySignal(input: ExternalSignalInput, now = Date.now()): CanarySignal {
  if (!input || typeof input !== 'object') throw new TypeError('external signal must be an object')
  if (typeof input.sourcePlugin !== 'string' || !SAFE_PLUGIN_NAME.test(input.sourcePlugin.trim())) {
    throw new TypeError('sourcePlugin must be a valid package identifier')
  }
  if (!ALLOWED_EXTERNAL_REASONS.has(input.kind)) {
    throw new TypeError(`unsupported external reasonCode: ${String(input.kind)}`)
  }
  const summary = typeof input.summary === 'string'
    ? input.summary.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180)
    : ''
  if (!summary || SENSITIVE_PATTERN.test(summary)) {
    throw new TypeError('external signal summary must be concise and metadata-only')
  }
  const sourcePlugin = input.sourcePlugin.trim()
  const sessionId = typeof input.sessionId === 'string' && input.sessionId.trim().length > 0
    ? input.sessionId.trim().slice(0, 128)
    : undefined
  const workspaceLabel = sanitizeWorkspaceLabel(input.workspaceLabel)
  const toolName = typeof input.toolName === 'string'
    ? input.toolName.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 64)
    : undefined
  const dedupeKey = typeof input.dedupeKey === 'string' && input.dedupeKey.trim().length > 0
    ? `ext:${sourcePlugin}:${input.dedupeKey.trim().slice(0, 96)}`
    : `ext:${sourcePlugin}:${input.kind}:${sessionId ?? 'global'}`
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
    data: {
      externalSource: sourcePlugin,
      ...(workspaceLabel ? { workspaceLabel } : {}),
      ...(toolName ? { toolName } : {}),
    },
  }
}

export function createExtensionApi(service: {
  ingest(signal: CanarySignal): Promise<AttentionVerdict | undefined>
  snapshot(): PublicSnapshot
  status(): RuntimeStatus
  events: { subscribe(listener: (delta: { revision: number; reason: string }) => void): () => void }
}): DeepCanaryExtensionApi {
  return {
    version: PLUGIN_VERSION,
    async reportSignal(input: ExternalSignalInput): Promise<AttentionVerdict | undefined> {
      const signal = buildExternalCanarySignal(input)
      return service.ingest(signal)
    },
    getSnapshot(): PublicSnapshot {
      return service.snapshot()
    },
    getStatus(): RuntimeStatus {
      return service.status()
    },
    subscribe(listener: (delta: { revision: number; reason: string }) => void): () => void {
      return service.events.subscribe(delta => {
        listener({ revision: delta.revision, reason: delta.reason })
      })
    },
  }
}
