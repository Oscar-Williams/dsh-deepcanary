import type { AutomationRun } from './adapters/automation.js';
import { ATTENTION_POLICY_VERSION, ATTENTION_PROTOCOL_VERSION } from './protocol.js';
export { ATTENTION_POLICY_VERSION, ATTENTION_PROTOCOL_VERSION };
/** Stable reason codes emitted by DeepCanary providers. */
export type ReasonCode = 'HUMAN_APPROVAL_REQUIRED' | 'HUMAN_QUESTION_PENDING' | 'HOST_UNREACHABLE' | 'HOST_SUSPECTED_STALL' | 'TOOL_FAILURE_LOOP' | 'TOOL_SPIN_LOOP' | 'COMPACTION_CHURN' | 'NO_MEANINGFUL_PROGRESS' | 'SUBAGENT_PRESSURE' | 'CONTEXT_PRESSURE' | 'COMPACTION_OCCURRED' | 'TASK_COMPLETED' | 'TASK_FAILED' | 'TASK_ABORTED' | 'COMPLETION_SUSPICIOUS' | 'HOST_STALL_RECOVERED';
/** Low-risk event classes that a user may silence persistently from the Inbox. */
export type SuppressibleReasonCode = 'TASK_COMPLETED' | 'COMPACTION_OCCURRED' | 'SUBAGENT_PRESSURE';
export declare const SUPPRESSIBLE_REASON_CODES: readonly SuppressibleReasonCode[];
/** Values safe to expose as interpolation parameters in localized copy. */
export type MessageParams = Record<string, string | number | boolean>;
export type FeedbackValue = 'useful' | 'not-relevant' | 'wrong-level' | 'already-resolved';
export type AttentionLevel = 'C0' | 'C1' | 'C2' | 'C3';
export type AttentionAction = 'IGNORE' | 'INBOX' | 'DIGEST' | 'INTERRUPT' | 'ESCALATE';
export type EvidenceType = 'session-event' | 'runtime-probe' | 'tool-history' | 'subagent-state' | 'http-probe' | 'process-probe' | 'user-policy' | 'model-judgment';
export type EvidenceAuthority = 'host' | 'runtime' | 'derived' | 'heuristic';
export interface EvidenceRef {
    type: EvidenceType;
    authority: EvidenceAuthority;
    ref: string;
    summary: string;
}
/** A privacy-safe explanation of how one deterministic policy decision was reached. */
export interface PolicyDecisionTrace {
    schemaVersion: 1;
    policyVersion: string;
    verdictId: string;
    matchedRules: string[];
    appliedScopes: string[];
    suppressedBy: string[];
    bundledWith?: {
        eventCount: number;
        reasonCodes: ReasonCode[];
    };
    authoritySummary: {
        strongest: EvidenceAuthority;
        counts: Record<EvidenceAuthority, number>;
    };
    finalLevel: AttentionLevel;
    finalAction: AttentionAction;
    recoveryRule?: string;
}
/** The normalized metadata-only signal exchanged inside the plugin. */
export interface CanarySignal {
    schemaVersion: 1;
    id: string;
    occurredAt: string;
    source: 'session' | 'agent' | 'subagent' | 'tool' | 'host' | 'windows' | 'usage' | 'external';
    kind: ReasonCode;
    sessionId?: string;
    workspaceId?: string;
    severityHint?: 0 | 1 | 2 | 3;
    evidence: EvidenceRef[];
    dedupeKey?: string;
    bundleKey?: string;
    task?: TaskContext;
    data: Record<string, string | number | boolean | undefined>;
}
export interface AttentionVerdict {
    schemaVersion: typeof ATTENTION_PROTOCOL_VERSION;
    eventId: string;
    level: AttentionLevel;
    action: AttentionAction;
    confidence: number;
    reasonCode: ReasonCode;
    messageKey: string;
    messageParams?: MessageParams;
    suggestionKey?: string;
    policyVersion: string;
    why: string;
    suggestedAction?: string;
    evidence: EvidenceRef[];
    decisionTrace?: PolicyDecisionTrace;
}
export type InboxStatus = 'open' | 'seen' | 'acknowledged' | 'snoozed' | 'muted' | 'recovered' | 'expired';
export type TaskState = 'running' | 'waiting-human' | 'completed' | 'failed' | 'aborted' | 'disposed' | 'unknown';
export interface TaskContext {
    taskRef: string;
    executionGeneration: string;
    kind: 'session' | 'subagent' | 'fork' | 'job' | 'automation';
    parentTaskRef?: string;
    runRef?: string;
    humanActionRef?: string;
    sourceSeq?: number;
}
export interface TimelineEntry {
    at: string;
    reasonCode: ReasonCode;
    level: AttentionLevel;
    summaryKey: string;
}
export interface InboxItem extends AttentionVerdict {
    id: string;
    task?: TaskContext;
    sessionId?: string;
    parentSessionId?: string;
    workspaceId?: string;
    workspaceLabel?: string;
    /** Stable sanitized workspace key used for policy lookup independent of display alias. */
    workspaceKey?: string;
    /** Source package identifier when originated from ctx.deepcanary external API. */
    externalSource?: string;
    sessionRef?: string;
    workspaceRef?: string;
    milestone?: boolean;
    /** First blocking timestamp for active items; never reset by reminder reschedules. */
    firstOccurredAt?: string;
    occurredAt: string;
    status: InboxStatus;
    snoozedUntil?: string;
    notificationGeneration?: number;
    reminderPending?: boolean;
    lastReminderAt?: string;
    seenAt?: string;
    acknowledgedAt?: string;
    recoveredAt?: string;
    expiredAt?: string;
    orphanedAt?: string;
    mutedUntil?: string;
    targetAvailable?: boolean;
    taskState?: TaskState;
    questionState?: 'open' | 'continued';
    feedback?: {
        useful: boolean;
        value?: FeedbackValue;
        at: string;
    };
    bundleKey?: string;
    bundleCount: number;
    reasonCodes: ReasonCode[];
    timeline?: TimelineEntry[];
}
export interface QuietHours {
    enabled: boolean;
    start: string;
    end: string;
    /** Empty string uses the Host local time zone. */
    timeZone?: string;
}
export type WebhookFormat = 'generic' | 'feishu' | 'dingtalk' | 'wecom' | 'bark' | 'ntfy' | 'slack' | 'discord' | 'telegram' | 'pushover';
export type WebhookLevelScope = 'C3' | 'C2+';
export type WorkspacePolicyMode = 'normal' | 'priority' | 'quiet';
export interface WorkspacePolicyOverride {
    alias?: string;
    mode?: WorkspacePolicyMode;
}
export interface WebhookConfig {
    enabled: boolean;
    url: string;
    format: WebhookFormat;
    secret: string;
    /** Wait N minutes before escalating an unhandled C3 alert away from desk; 0 sends immediately. */
    escalationDelayMinutes: number;
    /** Optional stage-2 escalation delay after stage-1 webhook; 0 disables second escalation. */
    secondEscalationMinutes: number;
    levels: WebhookLevelScope;
    /** Opt-in: include safe workspace basename/alias (never full paths) in metadata-only webhooks. */
    includeWorkspaceLabel: boolean;
}
export interface PublicWebhookSettings {
    enabled: boolean;
    configured: boolean;
    maskedTarget?: string;
    format: WebhookFormat;
    hasSecret: boolean;
    escalationDelayMinutes: number;
    secondEscalationMinutes: number;
    levels: WebhookLevelScope;
    includeWorkspaceLabel: boolean;
}
export interface WebhookDeliveryStatus {
    enabled: boolean;
    configured: boolean;
    pendingEscalations: number;
    lastSentAt?: string;
    lastOutcome?: 'ok' | 'error';
    lastStatusCode?: number;
    lastError?: string;
}
export interface WebhookTestResult {
    ok: boolean;
    statusCode?: number;
    error?: string;
    testedAt: string;
}
export interface DeepCanaryConfig {
    stateDir: string;
    notificationLevel: 'C1' | 'C2' | 'C3';
    openOnCritical: boolean;
    soundEnabled: boolean;
    tabTitleBadge: boolean;
    maxInterruptsPerHour: number;
    dedupeWindowMinutes: number;
    bundleWindowSeconds: number;
    longRunThresholdMinutes: number;
    milestoneCompletionMinutes: number;
    subagentPressure: 'relaxed' | 'standard' | 'strict';
    quietHours: QuietHours;
    webhook: WebhookConfig;
    workspacePolicies: Record<string, WorkspacePolicyOverride>;
    privacySafeSummary: boolean;
    healthPollSeconds: number;
    maxInboxItems: number;
}
export interface WorkspaceIdentity {
    canonicalId: string;
    hostPath?: string;
    wslPath?: string;
    platform: 'windows' | 'wsl' | 'other';
    windowsInterop: 'available' | 'unavailable' | 'unknown';
    nativeToast: 'available' | 'unavailable';
}
export interface PublicSettings {
    notificationLevel: 'C1' | 'C2' | 'C3';
    openOnCritical: boolean;
    soundEnabled: boolean;
    tabTitleBadge: boolean;
    maxInterruptsPerHour: number;
    dedupeWindowMinutes: number;
    bundleWindowSeconds: number;
    longRunThresholdMinutes: number;
    milestoneCompletionMinutes: number;
    subagentPressure: 'relaxed' | 'standard' | 'strict';
    quietHours: QuietHours;
    webhook: PublicWebhookSettings;
    workspacePolicies: Record<string, WorkspacePolicyOverride>;
    privacySafeSummary: boolean;
    healthPollSeconds: number;
    maxInboxItems: number;
    suppressedReasonCodes: SuppressibleReasonCode[];
}
export interface DeliveryStatus {
    interruptBudget: {
        limit: number;
        used: number;
        remaining: number;
    };
    quietHours: QuietHours & {
        active: boolean;
    };
    dedupeWindowMinutes: number;
    bundleWindowSeconds: number;
    webhook: WebhookDeliveryStatus;
    hostProbe: {
        port?: number;
        healthy: boolean;
        consecutiveFailures: number;
        state: 'healthy' | 'outage-open' | 'recovered' | 'recovery-continued';
        outageId?: string;
        lastCheckedAt?: string;
        recoveredAt?: string;
    };
}
export type ReconciliationPhase = 'unavailable' | 'reconciling' | 'ready';
export interface ReconciliationStatus {
    epoch: number;
    phase: ReconciliationPhase;
    authoritative: boolean;
    verified: boolean;
    listedSessions: number;
    bufferedEvents: number;
    skippedBufferedEvents: number;
    detail?: string;
}
export interface RuntimeStatus {
    persistence?: {
        state: 'ready' | 'write-failed';
    };
    plugin: {
        name: string;
        version: string;
        state: 'ready' | 'loading' | 'degraded';
        settingsNamespace: string;
    };
    process: {
        platform: string;
        node: string;
    };
    workspace: Pick<WorkspaceIdentity, 'platform' | 'windowsInterop' | 'nativeToast'>;
    sessions: number;
    background?: {
        available: boolean;
        running: number;
        unknown: number;
        limited: boolean;
    };
    tools: string[];
    openInbox: number;
    revision: number;
    indicator: 'gray' | 'yellow' | 'orange' | 'red';
    capabilities: {
        browserNotification: boolean;
        nativeToast: boolean;
        webhook: boolean;
        sse: boolean;
        windowsInterop: 'available' | 'unavailable' | 'unknown';
        destructiveActions: false;
    };
    delivery: DeliveryStatus;
    reconciliation: ReconciliationStatus;
}
export interface PublicInboxItem {
    id: string;
    task?: TaskContext;
    sessionId?: string;
    parentSessionId?: string;
    workspaceLabel?: string;
    milestone?: boolean;
    firstOccurredAt?: string;
    occurredAt: string;
    level: AttentionLevel;
    action: AttentionAction;
    reasonCode: ReasonCode;
    messageKey: string;
    messageParams?: MessageParams;
    suggestionKey?: string;
    policyVersion: string;
    why: string;
    suggestedAction?: string;
    evidence: Array<Pick<EvidenceRef, 'type' | 'authority' | 'summary'>>;
    decisionTrace?: PolicyDecisionTrace;
    status: InboxStatus;
    snoozedUntil?: string;
    notificationGeneration?: number;
    notificationEligible?: boolean;
    notificationExhausted?: boolean;
    reminderPending?: boolean;
    lastReminderAt?: string;
    seenAt?: string;
    acknowledgedAt?: string;
    recoveredAt?: string;
    expiredAt?: string;
    mutedUntil?: string;
    targetAvailable?: boolean;
    taskState?: TaskState;
    questionState?: 'open' | 'continued';
    feedback?: {
        useful: boolean;
        value?: FeedbackValue;
        at: string;
    };
    bundleCount: number;
    reasonCodes: ReasonCode[];
    timeline?: TimelineEntry[];
}
export interface DryRunSignalInput {
    id?: string;
    kind: ReasonCode;
    authority: EvidenceAuthority;
    severityHint?: 0 | 1 | 2 | 3;
    healthy?: boolean;
    userViewing?: boolean;
    threshold?: number;
    failureCount?: number;
    activeSubagents?: number;
    idleMs?: number;
}
export interface DryRunPolicyInput {
    notificationLevel?: 'C1' | 'C2' | 'C3';
    quietHours?: Partial<QuietHours>;
}
export interface DryRunRequest {
    signal: DryRunSignalInput;
    candidate?: DryRunPolicyInput;
}
export interface DryRunDifference {
    field: 'level' | 'action' | 'reasonCode';
    current: string;
    candidate: string;
}
export interface DryRunResult {
    schemaVersion: 1;
    mode: 'dry-run';
    readOnly: true;
    generatedAt: string;
    input: DryRunSignalInput;
    current: AttentionVerdict;
    candidate: AttentionVerdict;
    differences: DryRunDifference[];
    changed: boolean;
}
export interface PublicSnapshot {
    schemaVersion: typeof ATTENTION_PROTOCOL_VERSION;
    revision: number;
    generatedAt: string;
    settingsNamespace: string;
    status: RuntimeStatus;
    settings: PublicSettings;
    inbox: PublicInboxItem[];
    scheduled?: PublicInboxItem[];
    activity?: PublicInboxItem[];
    automation?: {
        runs: AutomationRun[];
        limited: boolean;
    };
    retention?: {
        limit: number;
        limited: boolean;
        deferredSessions: number;
    };
}
