import Schema from '@deepseek-ai/schemastery'
import type { Volatile } from '@deepseek-ai/cordis'
import { isValidTimeZone } from './core/time.js'
import type {
  DeepCanaryConfig,
  QuietHours,
  WebhookConfig,
  WebhookFormat,
  WebhookLevelScope,
  WorkspacePolicyMode,
  WorkspacePolicyOverride,
} from './types.js'

export interface DeepCanaryConfigInput extends Partial<Omit<DeepCanaryConfig, 'quietHours' | 'webhook' | 'workspacePolicies'>> {
  quietHours?: Partial<QuietHours>
  webhook?: Partial<WebhookConfig>
  workspacePolicies?: Record<string, WorkspacePolicyOverride>
}

/** Loader-resolved live fields; standalone callers may still supply plain inputs. */
export type DeepCanaryRuntimeConfig = { [K in keyof DeepCanaryConfig]: K extends 'stateDir' ? string : Volatile<DeepCanaryConfig[K]> }

const WEBHOOK_FORMATS: readonly WebhookFormat[] = [
  'generic', 'feishu', 'dingtalk', 'wecom', 'bark', 'ntfy', 'slack', 'discord', 'telegram', 'pushover',
]
const WEBHOOK_LEVELS: readonly WebhookLevelScope[] = ['C3', 'C2+']
const WORKSPACE_MODES: readonly WorkspacePolicyMode[] = ['normal', 'priority', 'quiet']
const SAFE_WORKSPACE_KEY = /^[A-Za-z0-9._\u4e00-\u9fff-]{1,48}$/

/** Sanitize a workspace basename or user alias so full paths and secrets never enter metadata. */
export function sanitizeWorkspaceLabel(value: string | undefined): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const base = trimmed.replace(/\\/g, '/').replace(/\/+$/, '').split('/').filter(Boolean).pop() ?? ''
  const cleaned = base.replace(/[^\w.\u4e00-\u9fff-]/g, '-').slice(0, 48)
  return cleaned.length > 0 && SAFE_WORKSPACE_KEY.test(cleaned) ? cleaned : undefined
}

function normalizeWorkspacePolicies(raw: unknown): Record<string, WorkspacePolicyOverride> {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out: Record<string, WorkspacePolicyOverride> = {}
  const entries = Object.entries(raw as Record<string, unknown>).slice(0, 32)
  for (const [key, val] of entries) {
    const safeKey = sanitizeWorkspaceLabel(key)
    if (!safeKey || val === null || typeof val !== 'object' || Array.isArray(val)) continue
    const rec = val as Record<string, unknown>
    const alias = sanitizeWorkspaceLabel(typeof rec.alias === 'string' ? rec.alias : undefined)
    const mode = typeof rec.mode === 'string' && WORKSPACE_MODES.includes(rec.mode as WorkspacePolicyMode)
      ? (rec.mode as WorkspacePolicyMode)
      : undefined
    if (alias !== undefined || mode !== undefined) {
      out[safeKey] = {
        ...(alias === undefined ? {} : { alias }),
        ...(mode === undefined ? {} : { mode }),
      }
    }
  }
  return out
}

function isLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase()
  return lower === '127.0.0.1' || lower === 'localhost' || lower === '[::1]' || lower === '::1'
}

function isBlockedPrivateHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (lower === '0.0.0.0' || lower === '::' || lower.endsWith('.local') || lower.endsWith('.internal') || lower.endsWith('.localhost')) {
    return true
  }
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower)
  if (ipv4) {
    const a = Number(ipv4[1])
    const b = Number(ipv4[2])
    if (a === 10 || a === 0 || a === 127) return true
    if (a === 169 && b === 254) return true
    if (a === 172 && b >= 16 && b <= 31) return true
    if (a === 192 && b === 168) return true
    if (a === 100 && b >= 64 && b <= 127) return true
    return false
  }
  if (lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('::ffff:')) {
    return true
  }
  return false
}

/** Return an origin-only masked display target (never exposing secret path tokens or query strings). */
export function maskWebhookTarget(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  try {
    const parsed = new URL(trimmed)
    return `${parsed.protocol}//${parsed.host}/…`
  } catch {
    return undefined
  }
}

/** Allow public HTTPS endpoints globally and explicit loopback HTTP/HTTPS endpoints for local verification. */
export function validateWebhookUrl(value: string): string {
  const trimmed = value.trim()
  if (trimmed === '') return ''
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    throw new TypeError('webhook.url must be a valid URL')
  }
  if (parsed.username || parsed.password) throw new TypeError('webhook.url must not embed credentials')
  if (isLoopbackHost(parsed.hostname)) {
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.toString()
    throw new TypeError('webhook.url must use https:// (or loopback http:// for local testing)')
  }
  if (parsed.protocol !== 'https:') {
    throw new TypeError('webhook.url must use https:// (or loopback http:// for local testing)')
  }
  if (isBlockedPrivateHost(parsed.hostname)) {
    throw new TypeError('webhook.url must target a public HTTPS host (or explicit loopback for local testing)')
  }
  return parsed.toString()
}

export const Config = Schema.object({
  stateDir: Schema.string().default('').description('Empty selects profile/instance-isolated metadata state'),
  notificationLevel: Schema.union(['C1', 'C2', 'C3'] as const).default('C2').volatile().description('Minimum alert level allowed to trigger local notifications'),
  openOnCritical: Schema.boolean().default(false).volatile().description('Focus the DeepCanary view on allowlisted C3 events'),
  soundEnabled: Schema.boolean().default(false).volatile().description('Play subtle Web Audio chime on eligible local alerts'),
  tabTitleBadge: Schema.boolean().default(true).volatile().description('Prefix the browser tab title with urgent alert count'),
  maxInterruptsPerHour: Schema.natural().min(0).max(10).default(3).volatile().description('C2 interrupt budget per rolling hour'),
  dedupeWindowMinutes: Schema.natural().min(0).max(120).default(10).volatile().description('Dedupe window for equivalent signals'),
  bundleWindowSeconds: Schema.natural().min(0).max(900).default(60).volatile().description('Window for bundling adjacent attention items'),
  longRunThresholdMinutes: Schema.natural().min(1).max(120).default(5).volatile().description('Idle threshold before a running session is checked for a stall'),
  milestoneCompletionMinutes: Schema.natural().min(0).max(240).default(0).volatile().description('Notify softly when a root session finishes after running at least N minutes (0 disables)'),
  subagentPressure: Schema.union(['relaxed', 'standard', 'strict'] as const).default('standard').volatile().description('Subagent pressure thresholds'),
  quietHours: Schema.object({
    enabled: Schema.boolean().default(false),
    start: Schema.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).default('22:00'),
    end: Schema.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).default('08:00'),
    timeZone: Schema.string().pattern(/^(|[A-Za-z0-9_+-]+(?:\/[A-Za-z0-9_+-]+){0,2})$/).default('').description('IANA time zone; empty uses the Host time zone'),
  }).default({ enabled: false, start: '22:00', end: '08:00', timeZone: '' }).volatile(),
  webhook: Schema.object({
    enabled: Schema.boolean().default(false),
    url: Schema.string().pattern(/^(|https:\/\/[^\s@]+|http:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?(?:\/[^\s]*)?)$/).default('').description('HTTPS webhook endpoint or loopback HTTP endpoint for local testing'),
    format: Schema.union(['generic', 'feishu', 'dingtalk', 'wecom', 'bark', 'ntfy', 'slack', 'discord', 'telegram', 'pushover'] as const).default('generic'),
    secret: Schema.string().default(''),
    escalationDelayMinutes: Schema.natural().min(0).max(60).default(3),
    secondEscalationMinutes: Schema.natural().min(0).max(120).default(0),
    levels: Schema.union(['C3', 'C2+'] as const).default('C3'),
    includeWorkspaceLabel: Schema.boolean().default(false),
  }).default({
    enabled: false,
    url: '',
    format: 'generic',
    secret: '',
    escalationDelayMinutes: 3,
    secondEscalationMinutes: 0,
    levels: 'C3',
    includeWorkspaceLabel: false,
  }).volatile(),
  workspacePolicies: Schema.dict(Schema.object({
    alias: Schema.string(),
    mode: Schema.union(['normal', 'priority', 'quiet'] as const),
  })).default({}).volatile().description('Per-workspace safe alias and attention priority overrides'),
  privacySafeSummary: Schema.boolean().default(true).volatile().description('Keep content and prompts out of plugin state and notifications'),
  healthPollSeconds: Schema.natural().min(5).max(300).default(15).volatile().description('Local liveness check interval'),
  maxInboxItems: Schema.natural().min(50).max(500).default(500).volatile().description('Maximum retained metadata inbox items'),
})

const defaults: DeepCanaryConfig = {
  stateDir: '',
  notificationLevel: 'C2',
  openOnCritical: false,
  soundEnabled: false,
  tabTitleBadge: true,
  maxInterruptsPerHour: 3,
  dedupeWindowMinutes: 10,
  bundleWindowSeconds: 60,
  longRunThresholdMinutes: 5,
  milestoneCompletionMinutes: 0,
  subagentPressure: 'standard',
  quietHours: { enabled: false, start: '22:00', end: '08:00', timeZone: '' },
  webhook: {
    enabled: false,
    url: '',
    format: 'generic',
    secret: '',
    escalationDelayMinutes: 3,
    secondEscalationMinutes: 0,
    levels: 'C3',
    includeWorkspaceLabel: false,
  },
  workspacePolicies: {},
  privacySafeSummary: true,
  healthPollSeconds: 15,
  maxInboxItems: 500,
}

export function normalizeConfig(input: DeepCanaryConfigInput | DeepCanaryRuntimeConfig | undefined): DeepCanaryConfig {
  const resolved = input === undefined ? undefined : Object.fromEntries(Object.entries(input).map(([key, value]) => [key,
    value !== null && typeof value === 'object' && 'get' in value && typeof value.get === 'function' ? value.get() : value])) as DeepCanaryConfigInput
  const quietHours = resolved?.quietHours
  const webhook = resolved?.webhook
  let safeUrl = defaults.webhook.url
  if (typeof webhook?.url === 'string') {
    try { safeUrl = validateWebhookUrl(webhook.url) } catch { safeUrl = '' }
  }
  const safeFormat = webhook?.format && WEBHOOK_FORMATS.includes(webhook.format) ? webhook.format : defaults.webhook.format
  const safeLevels = webhook?.levels && WEBHOOK_LEVELS.includes(webhook.levels) ? webhook.levels : defaults.webhook.levels
  const delay = typeof webhook?.escalationDelayMinutes === 'number' && Number.isFinite(webhook.escalationDelayMinutes)
    ? Math.max(0, Math.min(60, Math.trunc(webhook.escalationDelayMinutes)))
    : defaults.webhook.escalationDelayMinutes
  const secondDelay = typeof webhook?.secondEscalationMinutes === 'number' && Number.isFinite(webhook.secondEscalationMinutes)
    ? Math.max(0, Math.min(120, Math.trunc(webhook.secondEscalationMinutes)))
    : defaults.webhook.secondEscalationMinutes
  const milestoneMinutes = typeof resolved?.milestoneCompletionMinutes === 'number' && Number.isFinite(resolved.milestoneCompletionMinutes)
    ? Math.max(0, Math.min(240, Math.trunc(resolved.milestoneCompletionMinutes)))
    : defaults.milestoneCompletionMinutes
  return {
    ...defaults,
    ...resolved,
    soundEnabled: resolved?.soundEnabled === true,
    tabTitleBadge: resolved?.tabTitleBadge !== false,
    milestoneCompletionMinutes: milestoneMinutes,
    maxInboxItems: Math.max(50, Math.min(500, resolved?.maxInboxItems ?? defaults.maxInboxItems)),
    quietHours: {
      ...defaults.quietHours,
      ...quietHours,
      timeZone: typeof quietHours?.timeZone === 'string' && isValidTimeZone(quietHours.timeZone) ? quietHours.timeZone : '',
    },
    webhook: {
      enabled: webhook?.enabled === true,
      url: safeUrl,
      format: safeFormat,
      secret: typeof webhook?.secret === 'string' ? webhook.secret.slice(0, 256) : '',
      escalationDelayMinutes: delay,
      secondEscalationMinutes: secondDelay,
      levels: safeLevels,
      includeWorkspaceLabel: webhook?.includeWorkspaceLabel === true,
    },
    workspacePolicies: normalizeWorkspacePolicies(resolved?.workspacePolicies),
  }
}

function integerPatch(value: unknown, name: string, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) throw new TypeError(`${name} must be an integer`)
  if (value < min || value > max) throw new RangeError(`${name} must be between ${min} and ${max}`)
  return value
}

function clockPatch(value: unknown, name: string): string {
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new TypeError(`${name} must use HH:MM format`)
  return value
}

/** Validate the browser settings surface without exposing stateDir or unknown keys. */
export function sanitizeConfigPatch(input: Record<string, unknown>): DeepCanaryConfigInput {
  const patch: DeepCanaryConfigInput = {}
  const allowedKeys = [
    'notificationLevel', 'openOnCritical', 'soundEnabled', 'tabTitleBadge',
    'maxInterruptsPerHour', 'dedupeWindowMinutes', 'bundleWindowSeconds',
    'longRunThresholdMinutes', 'milestoneCompletionMinutes', 'subagentPressure',
    'quietHours', 'webhook', 'workspacePolicies',
    'privacySafeSummary', 'healthPollSeconds', 'maxInboxItems',
  ]
  for (const key of Object.keys(input)) {
    if (!allowedKeys.includes(key)) throw new TypeError(`unsupported setting: ${key}`)
  }
  if (input.notificationLevel !== undefined) {
    if (input.notificationLevel !== 'C1' && input.notificationLevel !== 'C2' && input.notificationLevel !== 'C3') {
      throw new TypeError('notificationLevel must be C1, C2, or C3')
    }
    patch.notificationLevel = input.notificationLevel
  }
  if (input.openOnCritical !== undefined) {
    if (typeof input.openOnCritical !== 'boolean') throw new TypeError('openOnCritical must be boolean')
    patch.openOnCritical = input.openOnCritical
  }
  if (input.soundEnabled !== undefined) {
    if (typeof input.soundEnabled !== 'boolean') throw new TypeError('soundEnabled must be boolean')
    patch.soundEnabled = input.soundEnabled
  }
  if (input.tabTitleBadge !== undefined) {
    if (typeof input.tabTitleBadge !== 'boolean') throw new TypeError('tabTitleBadge must be boolean')
    patch.tabTitleBadge = input.tabTitleBadge
  }
  if (input.maxInterruptsPerHour !== undefined) patch.maxInterruptsPerHour = integerPatch(input.maxInterruptsPerHour, 'maxInterruptsPerHour', 0, 10)
  if (input.dedupeWindowMinutes !== undefined) patch.dedupeWindowMinutes = integerPatch(input.dedupeWindowMinutes, 'dedupeWindowMinutes', 0, 120)
  if (input.bundleWindowSeconds !== undefined) patch.bundleWindowSeconds = integerPatch(input.bundleWindowSeconds, 'bundleWindowSeconds', 0, 900)
  if (input.longRunThresholdMinutes !== undefined) patch.longRunThresholdMinutes = integerPatch(input.longRunThresholdMinutes, 'longRunThresholdMinutes', 1, 120)
  if (input.milestoneCompletionMinutes !== undefined) {
    patch.milestoneCompletionMinutes = integerPatch(input.milestoneCompletionMinutes, 'milestoneCompletionMinutes', 0, 240)
  }
  if (input.subagentPressure !== undefined) {
    if (input.subagentPressure !== 'relaxed' && input.subagentPressure !== 'standard' && input.subagentPressure !== 'strict') {
      throw new TypeError('subagentPressure must be relaxed, standard, or strict')
    }
    patch.subagentPressure = input.subagentPressure
  }
  if (input.quietHours !== undefined) {
    if (input.quietHours === null || typeof input.quietHours !== 'object' || Array.isArray(input.quietHours)) {
      throw new TypeError('quietHours must be an object')
    }
    const quietHours = input.quietHours as Record<string, unknown>
    for (const key of Object.keys(quietHours)) {
      if (!['enabled', 'start', 'end', 'timeZone'].includes(key)) throw new TypeError(`unsupported quiet-hours setting: ${key}`)
    }
    if (quietHours.timeZone !== undefined) {
      if (typeof quietHours.timeZone !== 'string' || !isValidTimeZone(quietHours.timeZone)) {
        throw new TypeError('quietHours.timeZone must be an IANA time zone')
      }
    }
    if (quietHours.enabled !== undefined && typeof quietHours.enabled !== 'boolean') throw new TypeError('quietHours.enabled must be boolean')
    patch.quietHours = {
      ...(quietHours.enabled === undefined ? {} : { enabled: quietHours.enabled }),
      ...(quietHours.start === undefined ? {} : { start: clockPatch(quietHours.start, 'quietHours.start') }),
      ...(quietHours.end === undefined ? {} : { end: clockPatch(quietHours.end, 'quietHours.end') }),
      ...(quietHours.timeZone === undefined ? {} : { timeZone: quietHours.timeZone as string }),
    }
  }
  if (input.webhook !== undefined) {
    if (input.webhook === null || typeof input.webhook !== 'object' || Array.isArray(input.webhook)) {
      throw new TypeError('webhook must be an object')
    }
    const webhook = input.webhook as Record<string, unknown>
    for (const key of Object.keys(webhook)) {
      if (!['enabled', 'url', 'format', 'secret', 'escalationDelayMinutes', 'secondEscalationMinutes', 'levels', 'includeWorkspaceLabel'].includes(key)) {
        throw new TypeError(`unsupported webhook setting: ${key}`)
      }
    }
    if (webhook.enabled !== undefined && typeof webhook.enabled !== 'boolean') throw new TypeError('webhook.enabled must be boolean')
    if (webhook.url !== undefined && typeof webhook.url !== 'string') throw new TypeError('webhook.url must be a string')
    if (webhook.format !== undefined && !WEBHOOK_FORMATS.includes(webhook.format as WebhookFormat)) {
      throw new TypeError('webhook.format is unsupported')
    }
    if (webhook.secret !== undefined && (typeof webhook.secret !== 'string' || webhook.secret.length > 256)) {
      throw new TypeError('webhook.secret must be a string of at most 256 characters')
    }
    if (webhook.levels !== undefined && !WEBHOOK_LEVELS.includes(webhook.levels as WebhookLevelScope)) {
      throw new TypeError('webhook.levels must be C3 or C2+')
    }
    if (webhook.includeWorkspaceLabel !== undefined && typeof webhook.includeWorkspaceLabel !== 'boolean') {
      throw new TypeError('webhook.includeWorkspaceLabel must be boolean')
    }
    patch.webhook = {
      ...(webhook.enabled === undefined ? {} : { enabled: webhook.enabled }),
      ...(webhook.url === undefined ? {} : { url: validateWebhookUrl(webhook.url as string) }),
      ...(webhook.format === undefined ? {} : { format: webhook.format as WebhookFormat }),
      ...(webhook.secret === undefined ? {} : { secret: webhook.secret as string }),
      ...(webhook.escalationDelayMinutes === undefined ? {} : {
        escalationDelayMinutes: integerPatch(webhook.escalationDelayMinutes, 'webhook.escalationDelayMinutes', 0, 60),
      }),
      ...(webhook.secondEscalationMinutes === undefined ? {} : {
        secondEscalationMinutes: integerPatch(webhook.secondEscalationMinutes, 'webhook.secondEscalationMinutes', 0, 120),
      }),
      ...(webhook.levels === undefined ? {} : { levels: webhook.levels as WebhookLevelScope }),
      ...(webhook.includeWorkspaceLabel === undefined ? {} : { includeWorkspaceLabel: webhook.includeWorkspaceLabel }),
    }
  }
  if (input.workspacePolicies !== undefined) {
    if (input.workspacePolicies === null || typeof input.workspacePolicies !== 'object' || Array.isArray(input.workspacePolicies)) {
      throw new TypeError('workspacePolicies must be an object')
    }
    patch.workspacePolicies = normalizeWorkspacePolicies(input.workspacePolicies)
  }
  if (input.privacySafeSummary !== undefined) {
    if (typeof input.privacySafeSummary !== 'boolean') throw new TypeError('privacySafeSummary must be boolean')
    patch.privacySafeSummary = input.privacySafeSummary
  }
  if (input.healthPollSeconds !== undefined) patch.healthPollSeconds = integerPatch(input.healthPollSeconds, 'healthPollSeconds', 5, 300)
  if (input.maxInboxItems !== undefined) patch.maxInboxItems = integerPatch(input.maxInboxItems, 'maxInboxItems', 50, 500)
  return patch
}
