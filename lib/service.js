import { DedupeLedger, InterruptBudget } from './core/dedupe.js';
import { DeliveryLedger } from './core/delivery.js';
import { judgeSignal } from './core/judge.js';
import { compareInboxPriority } from './core/inbox-order.js';
import { isProtectedItem, retainInboxItems } from './core/inbox-retention.js';
import { MAX_NOTIFICATION_GENERATION, notificationCondition, notificationGeneration, notificationKey, reminderVerdict } from './core/reminders.js';
import { applyDeliveryPolicy, mergeBundleTrace, withRecoveryTrace } from './core/policy.js';
import { isQuietHoursAt } from './core/time.js';
import { maskWebhookTarget, normalizeConfig, sanitizeConfigPatch, sanitizeWorkspaceLabel } from './config.js';
import { CompactionChurnTracker, ToolSpinTracker } from './core/loop-detector.js';
import { resolveStateIdentity, claimStateDirectory, claimStateWriter } from './state-identity.js';
import { ContextDshAdapter } from './adapters/dsh.js';
import { AutomationTracker } from './adapters/automation.js';
import { BackgroundJobTracker, countRunningBackgroundJobs, selectBackgroundEvent, signalFromBackgroundSettlement } from './adapters/background-jobs.js';
import { getWorkspaceIdentity } from './adapters/windows.js';
import { hashMetadata, MetadataStore, SuppressionStore } from './persistence.js';
import { HostProbeEpoch } from './hostHealth.js';
import { CanaryEventBus } from './host/event-bus.js';
import { StateWritePump } from './host/state-store.js';
import { WebhookDispatcher } from './host/webhook.js';
import { buildDryRunSignal, normalizeDryRunRequest } from './host/dry-run.js';
import { extractStructuredErrorMeta, signalFromAgentError, signalFromCompactionChurn, signalFromHostRecovery, signalFromHostProbe, signalFromSpinLoop, signalFromStall, signalFromStallRecovery, signalFromSubagentPressure, signalFromAuthoritativeHumanWait, isMeaningfulSessionEvent, toolCallIdOf, signalsFromSessionEvent, humanActionRef, } from './providers.js';
import { ATTENTION_POLICY_VERSION, ATTENTION_PROTOCOL_VERSION as PROTOCOL_VERSION, DEFAULT_SETTINGS_NAMESPACE, PLUGIN_NAME, PLUGIN_VERSION, } from './protocol.js';
import { SUPPRESSIBLE_REASON_CODES } from './types.js';
const DEFAULT_MUTE_MINUTES = 60;
const ORPHAN_GRACE_MS = 30_000;
const MAX_EXTERNAL_ITEMS_PER_SOURCE = 20;
const levelValue = { C0: 0, C1: 1, C2: 2, C3: 3 };
const sensitiveSummaryPattern = /prompt|transcript|assistant\/(?:message|output)|user\/(?:message|prompt)|tool\s*(?:argument|input|payload)|api[-_ ]?key|access[-_ ]?token|bearer|password|secret|credential|authorization|private\s+key|```/i;
const opaqueRefPattern = /^[a-f0-9]{16}$/;
const notificationTitlePattern = /^notification\.title\.([A-Z0-9_]+)$/;
function idOf(value) {
    if (typeof value === 'string' && value.length > 0)
        return value;
    if (typeof value === 'number' && Number.isSafeInteger(value))
        return String(value);
    if (value !== null && typeof value === 'object' && 'id' in value)
        return idOf(value.id);
    return undefined;
}
function nowIso() {
    return new Date().toISOString();
}
function isActiveInboxStatus(status) {
    return status === 'open' || status === 'seen' || status === 'snoozed' || status === 'muted';
}
function taskStateForReason(reasonCode) {
    switch (reasonCode) {
        case 'HUMAN_APPROVAL_REQUIRED':
        case 'HUMAN_QUESTION_PENDING':
            return 'waiting-human';
        case 'TASK_COMPLETED':
        case 'COMPLETION_SUSPICIOUS':
            return 'completed';
        case 'TASK_FAILED':
            return 'failed';
        case 'TASK_ABORTED':
            return 'aborted';
        default:
            return undefined;
    }
}
function appendTimeline(existing, entry) {
    const list = [...(existing ?? [])];
    const last = list[list.length - 1];
    if (last && last.reasonCode === entry.reasonCode && last.at === entry.at)
        return list;
    list.push(entry);
    return list.slice(-5);
}
export class DeepCanaryService {
    automation = new AutomationTracker();
    automationChain = Promise.resolve();
    background = new BackgroundJobTracker();
    backgroundRegistry;
    refreshBackground;
    backgroundChain = Promise.resolve();
    backgroundDisposers = new Set();
    config;
    settingsNamespace;
    store;
    suppressionStore;
    workspace = getWorkspaceIdentity();
    adapter;
    events = new CanaryEventBus();
    webhook;
    ready;
    ctx;
    sessions = new Map();
    items = [];
    suppressedReasons = new Set();
    dedupe;
    budget;
    deliveryLedger = new DeliveryLedger();
    restoredAttention = new Set();
    deferredSources = new Map();
    rescanAll = false;
    rescanning = false;
    pressureSeen = new Set();
    logger;
    adapterSubscription;
    activeSubagents = 0;
    registeredTools = [];
    interval;
    hostProbeInterval;
    hostProbePort;
    hostProbeInFlight = false;
    hostServicePort;
    hostProbe = new HostProbeEpoch(2, 'dsh-host');
    settingsProvider;
    settingsSubscription;
    writePump;
    questionChain = Promise.resolve();
    hydrated = false;
    disposed = false;
    disposePromise;
    started = false;
    revision = Date.now();
    releaseWriter;
    actionReceipts = new Map();
    suppressionSaveChain = Promise.resolve();
    stateIdentity;
    constructor(ctx, input, options = {}) {
        this.ctx = ctx;
        this.settingsNamespace = this.ctx.fiber?.entry?.options?.id ?? DEFAULT_SETTINGS_NAMESPACE;
        this.config = normalizeConfig(input);
        this.stateIdentity = resolveStateIdentity(this.ctx.profileContext, this.settingsNamespace, this.config.stateDir);
        this.config.stateDir = this.stateIdentity.directory;
        this.store = new MetadataStore(this.config.stateDir);
        this.suppressionStore = new SuppressionStore(this.config.stateDir);
        this.webhook = new WebhookDispatcher(options.webhookFetch);
        this.adapter = new ContextDshAdapter(ctx, {
            runtimeHealth: async () => {
                const probe = this.hostProbe.status();
                const recon = this.adapter.getReconciliationStatus();
                const ok = probe.healthy && recon.phase !== 'unavailable';
                return {
                    status: !probe.healthy ? 'unreachable' : ok ? 'healthy' : 'degraded',
                    authoritative: true,
                    checkedAt: probe.lastCheckedAt,
                };
            },
        });
        this.dedupe = new DedupeLedger(this.config.dedupeWindowMinutes * 60 * 1000);
        this.budget = new InterruptBudget(this.config.maxInterruptsPerHour);
        this.logger = this.ctx.logger ?? {};
        this.writePump = new StateWritePump(() => this.ready, () => this.store.save(this.items, this.background.snapshot(), {
            policyVersion: ATTENTION_POLICY_VERSION,
            dedupe: this.dedupe.snapshot(),
            interruptConsumedAt: this.budget.snapshot(),
            deliveryLedger: this.deliveryLedger.snapshot(),
            revision: this.revision,
            automationRuns: this.automation.snapshot(),
            deferredSources: [...this.deferredSources].map(([sessionRef, sourceSeq]) => ({ sessionRef, sourceSeq })),
            rescanAll: this.rescanAll,
        }), () => { this.bumpRevision('persistence'); }, message => { this.logger.warn?.(`${PLUGIN_NAME}: ${message}`); });
        this.ready = this.hydrate();
        this.ctx.on?.('loader/volatile-update', () => {
            try {
                this.applySettings(normalizeConfig(input));
            }
            catch { /* isolate Cordis 4.2 listener */ }
        });
    }
    start() {
        if (this.started || this.disposed)
            return;
        this.started = true;
        this.adapterSubscription = this.adapter.subscribe(event => {
            if (event.type === 'session/created')
                this.onSessionCreated(event.session, event.snapshot);
            else if (event.type === 'session/event')
                this.onSessionEvent(event.session, event.event, event.snapshot);
            else
                this.onSessionDisposed(event.session);
        });
        void this.adapter.start().then(() => {
            const now = Date.now();
            this.normalizeLifecycle(now);
            this.rescheduleRestoredWebhooks(now);
        }).catch(() => {
            this.disposed = true;
            this.logger.error?.(`${PLUGIN_NAME}: initialization failed; state access refused`);
            this.adapterSubscription?.dispose();
        });
        void this.ready.catch(() => {
            this.disposed = true;
            this.adapterSubscription?.dispose();
            if (this.interval)
                clearInterval(this.interval);
            if (this.hostProbeInterval)
                clearInterval(this.hostProbeInterval);
            this.logger.error?.(`${PLUGIN_NAME}: state ownership validation failed; writes refused`);
        });
        this.ctx.effect?.(() => () => this.dispose(), 'deepcanary: pending state and timers');
        this.ctx.inject?.(['agents'], (agentCtx) => {
            agentCtx.on?.('agent/error', (payload) => {
                try {
                    const record = asRecord(payload);
                    const live = this.sessions.get(idOf(asRecord(record.agent)) ?? '');
                    if (live?.currentTurn !== undefined && typeof record.turn === 'number' && record.turn < live.currentTurn)
                        return;
                    const errMeta = extractStructuredErrorMeta(record);
                    // Single transient argument-format errors retry in DSH without escalating to a terminal failure alert.
                    if (errMeta.errorCode === 'INVALID_TOOL_ARGUMENTS' && record.terminal !== true)
                        return;
                    this.onAgentError(record);
                    const signal = signalFromAgentError(record);
                    if (signal.task && live)
                        signal.task.executionGeneration = hashMetadata(`execution:${live.id}:${live.executionStartSeq ?? live.startedAt}`);
                    void this.ingest(signal).catch(() => { this.logger.warn?.(`${PLUGIN_NAME}: agent-error-ingest-failed`); });
                }
                catch { /* isolate Cordis 4.2 listener */ }
            });
        });
        this.ctx.inject?.(['subagents'], (subagentCtx) => {
            subagentCtx.on?.('subagent/start', () => {
                try {
                    this.onSubagentDelta(1);
                }
                catch { /* isolate Cordis 4.2 listener */ }
            });
            subagentCtx.on?.('subagent/end', () => {
                try {
                    this.onSubagentDelta(-1);
                }
                catch { /* isolate Cordis 4.2 listener */ }
            });
        });
        this.ctx.inject?.(['jobs', 'sessions'], (jobCtx) => {
            const registry = jobCtx.jobs;
            if (typeof registry?.list !== 'function' || typeof registry.events?.subscribe !== 'function')
                return;
            this.backgroundRegistry = registry;
            let attached = true;
            const enqueue = (work) => {
                this.backgroundChain = this.backgroundChain.then(() => this.ready).then(async () => {
                    if (this.disposed || !attached)
                        return;
                    await work();
                }).catch(() => { this.logger.warn?.('DeepCanary could not reconcile background task metadata.'); });
            };
            const reconcile = async () => {
                const sessions = await jobCtx.sessions?.list?.();
                if (!Array.isArray(sessions)) {
                    this.background.unavailable();
                    return;
                }
                for (const settlement of this.background.reconcile(registry, sessions))
                    await this.ingestBackground(settlement);
                this.bumpRevision('background');
                this.queueSave(false);
            };
            let reconciling = false;
            const refresh = () => {
                if (reconciling || !attached || this.disposed)
                    return;
                reconciling = true;
                enqueue(async () => { try {
                    await reconcile();
                }
                finally {
                    reconciling = false;
                } });
            };
            this.refreshBackground = refresh;
            refresh();
            const off = registry.events.subscribe({ owners: 'scope' }, (event) => {
                const selected = selectBackgroundEvent(event);
                if (selected === undefined)
                    return;
                if (selected.type === 'output') {
                    if (!this.disposed && attached) {
                        const owner = selected.owner;
                        const before = this.background.lastActivityFor(owner);
                        this.background.observe(selected);
                        const after = this.background.lastActivityFor(owner);
                        if (after !== undefined && after > (before ?? 0))
                            this.onBackgroundProgress(owner, after, false);
                    }
                    return;
                }
                enqueue(async () => {
                    const settlement = this.background.observe(selected);
                    if (selected.type === 'registered' || selected.type === 'settled') {
                        const owner = asRecord(selected.job).owner;
                        if (typeof owner === 'string')
                            this.onBackgroundProgress(owner, Date.now());
                    }
                    if (settlement !== undefined)
                        await this.ingestBackground(settlement);
                    this.bumpRevision('background');
                    this.queueSave(settlement !== undefined);
                });
            });
            const detach = () => {
                if (!attached)
                    return;
                attached = false;
                off();
                if (this.backgroundRegistry === registry)
                    this.backgroundRegistry = undefined;
                if (this.refreshBackground === refresh)
                    this.refreshBackground = undefined;
                this.backgroundDisposers.delete(detach);
                this.background.unavailable();
                this.bumpRevision('background');
                this.queueSave(false);
            };
            this.backgroundDisposers.add(detach);
            jobCtx.effect?.(() => detach, 'deepcanary: background task observation');
        });
        // Indexed automation observation: only inspect sessions that actually have active scheduled runs.
        this.ctx.inject?.(['schedule', 'sessions'], (scheduleCtx) => {
            let attached = true;
            let queued = false;
            let catalogDirty = true;
            const dirtySessions = new Set();
            const runSync = () => {
                if (queued || !attached || this.disposed)
                    return;
                queued = true;
                this.automationChain = this.automationChain.then(() => this.ready).then(async () => {
                    while ((catalogDirty || dirtySessions.size > 0) && attached && !this.disposed) {
                        const needCatalog = catalogDirty;
                        catalogDirty = false;
                        const targeted = [...dirtySessions];
                        dirtySessions.clear();
                        let changed = false;
                        if (needCatalog) {
                            const catalog = await scheduleCtx.schedule.catalog();
                            if (!Array.isArray(catalog))
                                throw new TypeError('Invalid public schedule catalog');
                            if (!attached || this.disposed)
                                return;
                            if (this.automation.observeCatalog(catalog))
                                changed = true;
                        }
                        const sessions = await scheduleCtx.sessions.list();
                        if (!attached || this.disposed)
                            return;
                        if (Array.isArray(sessions)) {
                            for (const value of sessions) {
                                const session = asRecord(value);
                                const sid = typeof session.id === 'string' ? session.id : undefined;
                                if (!sid || typeof session.snapshotEvents !== 'function')
                                    continue;
                                if (!needCatalog && !targeted.includes(sid))
                                    continue;
                                if (!this.automation.hasActiveRunsForSession(sid))
                                    continue;
                                if (this.automation.observeSession(sid, session.snapshotEvents()))
                                    changed = true;
                            }
                        }
                        let relinked = false;
                        for (const item of this.items) {
                            if (!item.sessionId || item.task?.sourceSeq === undefined)
                                continue;
                            const task = this.automation.taskForEvent(item.sessionId, item.task.sourceSeq);
                            if (task && item.task.runRef !== task.runRef) {
                                item.task = { ...item.task, ...task };
                                relinked = true;
                            }
                        }
                        if (relinked || changed) {
                            this.bumpRevision('automation');
                            this.queueSave(false);
                        }
                    }
                }).catch(() => {
                    this.logger.warn?.('DeepCanary could not reconcile automation receipt metadata.');
                }).finally(() => { queued = false; });
            };
            scheduleCtx.on?.('schedule/changed', () => {
                try {
                    catalogDirty = true;
                    runSync();
                }
                catch { /* isolate Cordis 4.2 listener */ }
            });
            scheduleCtx.on?.('session/event', (session, event) => {
                try {
                    if (!['turn/start', 'user/message', 'turn/end'].includes(event?.type ?? ''))
                        return;
                    const sid = idOf(session);
                    if (sid === undefined || !this.automation.hasActiveRunsForSession(sid))
                        return;
                    dirtySessions.add(sid);
                    runSync();
                }
                catch { /* isolate Cordis 4.2 listener */ }
            });
            scheduleCtx.effect?.(() => () => { attached = false; }, 'deepcanary: automation observation');
            runSync();
        });
        this.ctx.inject?.(['settings'], (settingsCtx) => {
            const settings = settingsCtx.settings;
            if (!settings)
                return;
            this.settingsProvider = settings;
            this.settingsSubscription = settings.configure({ auto: false }, this.ctx.fiber);
            const descriptor = settings.describe().find(row => row.ns === this.settingsNamespace);
            if (descriptor)
                this.applySettings(descriptor.value);
        });
        this.ctx.inject?.(['webServer'], (webCtx) => {
            this.hostServicePort = () => webCtx.webServer?.port;
            const port = webCtx.webServer?.port;
            if (typeof port === 'number' && port > 0)
                this.hostProbePort = port;
            this.resetHostProbeTimer();
            void this.probeHost();
        });
        this.resetLivenessTimer();
        this.logger.info?.(`${PLUGIN_NAME}@${PLUGIN_VERSION} mounted; local attention service enabled`);
    }
    setRegisteredTools(names) {
        this.registeredTools = [...names];
    }
    hasKnownSession(sessionId) {
        if (this.sessions.has(sessionId))
            return true;
        return this.items.some(item => item.sessionId === sessionId);
    }
    async ingest(signal) {
        await this.ready;
        if (this.disposed || signal.schemaVersion !== 1)
            return undefined;
        const now = Number.isFinite(Date.parse(signal.occurredAt)) ? Date.parse(signal.occurredAt) : Date.now();
        this.normalizeLifecycle(now);
        if (signal.source === 'external') {
            if (signal.kind === 'HOST_STALL_RECOVERED')
                return undefined;
            if (signal.sessionId !== undefined && !this.hasKnownSession(signal.sessionId))
                return undefined;
        }
        let verdict = this.safeVerdict(judgeSignal(signal));
        if (verdict.level === 'C0')
            return undefined;
        if (verdict.level === 'C1' && this.suppressedReasons.has(verdict.reasonCode))
            return undefined;
        const dedupeKey = signal.dedupeKey ?? `${signal.kind}:${signal.sessionId ?? 'host'}`;
        if (signal.kind !== 'HOST_STALL_RECOVERED' && !this.dedupe.accept(dedupeKey, now))
            return undefined;
        if (signal.kind === 'HOST_STALL_RECOVERED') {
            const recovered = this.recover(signal, verdict, now);
            if (recovered === undefined)
                return undefined;
            this.webhook.cancel(recovered.id);
            this.queueSave(true);
            return recovered;
        }
        const externalSource = signal.source === 'external' && typeof signal.data.externalSource === 'string'
            ? signal.data.externalSource
            : undefined;
        if (externalSource !== undefined) {
            const existingFromSource = this.items.filter(item => item.externalSource === externalSource && isActiveInboxStatus(item.status)).length;
            if (existingFromSource >= MAX_EXTERNAL_ITEMS_PER_SOURCE)
                return undefined;
        }
        const bundleKey = signal.bundleKey ? hashMetadata(signal.bundleKey) : undefined;
        const candidate = bundleKey ? this.findBundle(bundleKey, now) : undefined;
        const ordinaryChildSummary = signal.kind === 'TASK_COMPLETED' && signal.data.childCompletion === true
            && candidate?.reasonCode === 'TASK_COMPLETED' && candidate.task?.parentTaskRef !== undefined
            && candidate.task.parentTaskRef === signal.task?.parentTaskRef;
        const subagentIssueRollup = typeof signal.data.parentSessionId === 'string'
            && candidate !== undefined
            && (candidate.parentSessionId === signal.data.parentSessionId
                || (candidate.task?.parentTaskRef !== undefined && candidate.task.parentTaskRef === signal.task?.parentTaskRef))
            && (signal.kind === 'TOOL_FAILURE_LOOP' || signal.kind === 'TOOL_SPIN_LOOP' || signal.kind === 'TASK_FAILED');
        const existing = !ordinaryChildSummary && !subagentIssueRollup && candidate?.task !== undefined && signal.task !== undefined
            && candidate.task.executionGeneration !== signal.task.executionGeneration ? undefined : candidate;
        if (existing) {
            if (externalSource !== undefined && existing.externalSource !== externalSource)
                return undefined;
            const escalates = levelValue[verdict.level] > levelValue[existing.level];
            const bundledVerdict = escalates
                ? this.applyPolicy(verdict, now, existing.action === 'INTERRUPT')
                : verdict;
            this.mergeBundle(existing, bundledVerdict, signal);
            if (escalates)
                this.maybeScheduleWebhook(existing);
            this.bumpRevision('ingest');
            this.queueSave(existing.level === 'C3');
            return existing;
        }
        if (this.items.filter(isProtectedItem).length >= this.config.maxInboxItems) {
            this.dedupe.forget(dedupeKey);
            if (signal.sessionId !== undefined) {
                const ref = hashMetadata(signal.sessionId);
                if (this.deferredSources.has(ref) || this.deferredSources.size < 256) {
                    this.deferredSources.set(ref, Math.min(this.deferredSources.get(ref) ?? Number.MAX_SAFE_INTEGER, signal.task?.sourceSeq ?? 0));
                }
                else
                    this.rescanAll = true;
            }
            else
                this.rescanAll = true;
            this.bumpRevision('retention');
            this.queueSave(true);
            return undefined;
        }
        const rawWorkspaceKey = typeof signal.data.workspaceLabel === 'string'
            ? sanitizeWorkspaceLabel(signal.data.workspaceLabel)
            : (signal.sessionId ? sanitizeWorkspaceLabel(this.sessions.get(signal.sessionId)?.cwd) : undefined);
        const parentSessionId = typeof signal.data.parentSessionId === 'string' && signal.data.parentSessionId.length > 0
            ? signal.data.parentSessionId
            : (signal.sessionId ? this.sessions.get(signal.sessionId)?.parentSessionId : undefined);
        const wsPolicy = rawWorkspaceKey ? this.config.workspacePolicies[rawWorkspaceKey] : undefined;
        const effectiveWorkspaceLabel = wsPolicy?.alias ?? rawWorkspaceKey;
        const isMilestone = signal.data.milestone === true;
        verdict = this.applyPolicy(verdict, now);
        if (wsPolicy?.mode === 'quiet' && (verdict.action === 'INTERRUPT' || verdict.action === 'ESCALATE')) {
            verdict = {
                ...verdict,
                action: 'INBOX',
                ...(verdict.decisionTrace ? {
                    decisionTrace: {
                        ...verdict.decisionTrace,
                        appliedScopes: [...verdict.decisionTrace.appliedScopes, `workspace:${rawWorkspaceKey}:quiet`],
                        suppressedBy: [...verdict.decisionTrace.suppressedBy, 'workspace-policy-quiet'],
                        finalAction: 'INBOX',
                    },
                } : {}),
            };
        }
        const taskState = taskStateForReason(signal.kind);
        const item = {
            ...verdict,
            id: verdict.eventId,
            ...(signal.task === undefined ? {} : { task: { ...signal.task } }),
            ...(signal.sessionId ? { sessionId: signal.sessionId } : {}),
            ...(parentSessionId ? { parentSessionId } : {}),
            ...(signal.workspaceId ? { workspaceId: signal.workspaceId } : {}),
            ...(rawWorkspaceKey ? { workspaceKey: rawWorkspaceKey } : {}),
            ...(effectiveWorkspaceLabel ? { workspaceLabel: effectiveWorkspaceLabel } : {}),
            ...(externalSource ? { externalSource } : {}),
            ...(signal.sessionId ? { sessionRef: hashMetadata(signal.sessionId) } : {}),
            ...(signal.workspaceId ? { workspaceRef: hashMetadata(signal.workspaceId) } : {}),
            ...(isMilestone ? { milestone: true } : {}),
            firstOccurredAt: signal.occurredAt,
            occurredAt: signal.occurredAt,
            action: verdict.action,
            status: 'open',
            ...(signal.sessionId === undefined ? {} : { targetAvailable: true }),
            ...(taskState === undefined ? {} : { taskState }),
            ...(bundleKey ? { bundleKey } : {}),
            bundleCount: 1,
            reasonCodes: [signal.kind],
            timeline: [{ at: signal.occurredAt, reasonCode: signal.kind, level: verdict.level, summaryKey: verdict.messageKey }],
        };
        this.items.unshift(item);
        if (this.items.length > this.config.maxInboxItems) {
            this.items.splice(0, this.items.length, ...retainInboxItems(this.items, this.config.maxInboxItems));
        }
        if (!this.items.includes(item)) {
            this.queueSave(false);
            return undefined;
        }
        this.maybeScheduleWebhook(item);
        this.bumpRevision('ingest');
        this.queueSave(item.level === 'C3' || item.action === 'INTERRUPT');
        return item;
    }
    /** Read snapshot; only mutates if a scheduled reminder or mute actually becomes due. */
    snapshot() {
        const now = Date.now();
        this.normalizeLifecycle(now);
        const status = this.buildStatus(now);
        return {
            schemaVersion: PROTOCOL_VERSION,
            revision: this.revision,
            generatedAt: new Date(now).toISOString(),
            settingsNamespace: this.settingsNamespace,
            status,
            settings: this.publicSettings(),
            inbox: this.items
                .filter(item => this.isPending(item, now))
                .sort(compareInboxPriority)
                .map(item => this.toPublic(item, now)),
            scheduled: this.items
                .filter(item => item.status === 'snoozed' && item.snoozedUntil !== undefined && Date.parse(item.snoozedUntil) > now)
                .sort((left, right) => Date.parse(left.snoozedUntil) - Date.parse(right.snoozedUntil))
                .map(item => this.toPublic(item, now)),
            activity: this.items
                .filter(item => !this.isPending(item, now) && item.status !== 'snoozed')
                .sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt))
                .map(item => this.toPublic(item, now)),
            automation: { runs: this.automation.snapshot(), limited: this.automation.limited },
            retention: {
                limit: this.config.maxInboxItems,
                limited: this.rescanAll || this.deferredSources.size > 0 || this.rescanning,
                deferredSessions: this.deferredSources.size,
            },
        };
    }
    /** Pure read status without side effects. */
    status() {
        return this.buildStatus(Date.now());
    }
    buildStatus(now) {
        const open = this.items.filter(item => this.isPending(item, now)).map(item => item.level);
        const highest = open.reduce((current, level) => levelValue[level] > levelValue[current] ? level : current, 'C0');
        return {
            plugin: {
                name: PLUGIN_NAME,
                version: PLUGIN_VERSION,
                state: this.hydrated ? 'ready' : 'loading',
                settingsNamespace: this.settingsNamespace,
            },
            persistence: { state: this.writePump.failed ? 'write-failed' : 'ready' },
            process: { platform: process.platform, node: process.version },
            workspace: { platform: this.workspace.platform, windowsInterop: this.workspace.windowsInterop, nativeToast: this.workspace.nativeToast },
            sessions: [...this.sessions.values()].filter(session => session.active).length,
            background: this.background.summary(),
            tools: [...this.registeredTools],
            openInbox: open.length,
            revision: this.revision,
            indicator: highest === 'C0' ? 'gray' : highest === 'C1' ? 'yellow' : highest === 'C2' ? 'orange' : 'red',
            capabilities: {
                browserNotification: true,
                nativeToast: false,
                webhook: true,
                sse: true,
                windowsInterop: this.workspace.windowsInterop,
                destructiveActions: false,
            },
            delivery: {
                interruptBudget: {
                    limit: this.budget.limit(),
                    used: this.budget.used(now),
                    remaining: this.budget.remaining(now),
                },
                quietHours: {
                    ...this.config.quietHours,
                    active: isQuietHoursAt(this.config.quietHours, now),
                },
                dedupeWindowMinutes: this.config.dedupeWindowMinutes,
                bundleWindowSeconds: this.config.bundleWindowSeconds,
                webhook: this.webhook.status(this.config.webhook),
                hostProbe: {
                    ...(this.hostProbePort === undefined ? {} : { port: this.hostProbePort }),
                    ...this.hostProbeStatus(),
                },
            },
            reconciliation: this.adapter.getReconciliationStatus(),
        };
    }
    settings() {
        return this.publicSettings();
    }
    async updateSettings(input) {
        const patch = sanitizeConfigPatch(input);
        const provider = this.settingsProvider;
        const descriptor = provider?.describe().find(row => row.ns === this.settingsNamespace);
        if (!provider || !descriptor)
            throw new Error('Host settings are unavailable; no configuration was persisted');
        await provider.update(this.settingsNamespace, patch, descriptor.revision);
        const accepted = provider.describe().find(row => row.ns === this.settingsNamespace);
        if (!accepted)
            throw new Error('Host settings disappeared after mutation');
        this.applySettings(accepted.value);
        return this.publicSettings();
    }
    async testWebhook(override = {}, signal) {
        await this.ready;
        const base = this.config.webhook;
        const overrideUrl = typeof override.url === 'string' && override.url.trim().length > 0 ? override.url.trim() : undefined;
        const targetChanged = overrideUrl !== undefined && overrideUrl !== base.url;
        const overrideSecret = typeof override.secret === 'string' ? override.secret : undefined;
        const candidate = {
            ...base,
            ...(overrideUrl !== undefined ? { url: overrideUrl } : {}),
            ...(typeof override.format === 'string' ? { format: override.format } : {}),
            // Never leak the previously saved secret to a newly overridden webhook target URL.
            secret: targetChanged ? (overrideSecret ?? '') : (overrideSecret !== undefined && overrideSecret.length > 0 ? overrideSecret : base.secret),
        };
        const result = await this.webhook.sendTest(candidate, signal);
        this.bumpRevision('webhook');
        return result;
    }
    inbox(limit = 20) {
        const now = Date.now();
        const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.min(100, Math.trunc(limit))) : 20;
        return this.items.slice(0, safeLimit).map(item => this.toPublic(item, now));
    }
    seen(id) {
        const item = this.find(id);
        if (!item || item.status === 'acknowledged' || item.status === 'muted' || item.status === 'recovered' || item.status === 'expired')
            return false;
        if (item.status === 'seen')
            return false;
        if (item.status !== 'snoozed') {
            item.status = 'seen';
            delete item.reminderPending;
        }
        item.seenAt = nowIso();
        this.webhook.cancel(item.id);
        this.bumpRevision('action');
        this.queueSave(false);
        return true;
    }
    acknowledge(id) {
        const item = this.find(id);
        if (!item || item.status === 'acknowledged' || item.status === 'muted' || item.status === 'recovered' || item.status === 'expired')
            return false;
        item.status = 'acknowledged';
        delete item.reminderPending;
        item.acknowledgedAt = nowIso();
        delete item.snoozedUntil;
        delete item.mutedUntil;
        this.webhook.cancel(item.id);
        this.bumpRevision('action');
        this.queueSave(true);
        return true;
    }
    clearActivity() {
        const now = Date.now();
        const before = this.items.length;
        const retained = this.items.filter(item => this.isPending(item, now) || item.status === 'snoozed');
        const removed = before - retained.length;
        if (removed > 0) {
            this.items.splice(0, this.items.length, ...retained);
            this.bumpRevision('clear-activity');
            this.queueSave(true);
        }
        return removed;
    }
    snooze(id, minutes = 30) {
        const item = this.find(id);
        if (!item || item.status === 'acknowledged' || item.status === 'muted' || item.status === 'recovered' || item.status === 'expired')
            return false;
        if (notificationGeneration(item) >= MAX_NOTIFICATION_GENERATION)
            return false;
        const bounded = Number.isFinite(minutes) ? Math.max(1, Math.min(24 * 60, Math.trunc(minutes))) : 30;
        item.status = 'snoozed';
        item.notificationGeneration = notificationGeneration(item) + 1;
        item.reminderPending = true;
        item.snoozedUntil = new Date(Date.now() + bounded * 60 * 1000).toISOString();
        delete item.mutedUntil;
        this.webhook.cancel(item.id);
        this.bumpRevision('action');
        this.queueSave(true);
        return true;
    }
    unsnooze(id) {
        const item = this.find(id);
        if (!item || item.status !== 'snoozed')
            return false;
        item.status = 'open';
        delete item.snoozedUntil;
        this.normalizeLifecycle(Date.now());
        this.bumpRevision('action');
        this.queueSave(true);
        return true;
    }
    mute(id) {
        const item = this.find(id);
        if (!item || item.status === 'muted' || item.status === 'recovered' || item.status === 'expired')
            return false;
        const now = Date.now();
        const currentMute = item.mutedUntil === undefined ? Number.NaN : Date.parse(item.mutedUntil);
        if (Number.isFinite(currentMute) && currentMute > now)
            return false;
        item.mutedUntil = new Date(now + DEFAULT_MUTE_MINUTES * 60 * 1000).toISOString();
        this.webhook.cancel(item.id);
        this.bumpRevision('action');
        this.queueSave(true);
        return true;
    }
    unmute(id) {
        const item = this.find(id);
        if (!item || item.status === 'recovered' || item.status === 'expired')
            return false;
        const until = item.mutedUntil === undefined ? Number.NaN : Date.parse(item.mutedUntil);
        if (item.status !== 'muted' && (!Number.isFinite(until) || until <= Date.now()))
            return false;
        if (item.status === 'muted')
            item.status = 'open';
        delete item.mutedUntil;
        this.bumpRevision('action');
        this.queueSave(true);
        return true;
    }
    suppress(id) {
        const item = this.find(id);
        if (!item || item.level !== 'C1' || !isSuppressibleReasonCode(item.reasonCode))
            return { updated: false };
        this.suppressedReasons.add(item.reasonCode);
        item.status = 'acknowledged';
        item.acknowledgedAt = nowIso();
        delete item.snoozedUntil;
        delete item.mutedUntil;
        this.bumpRevision('action');
        this.queueSave(true);
        this.queueSuppressionSave();
        return { updated: true, reasonCode: item.reasonCode };
    }
    unsuppress(reasonCode) {
        if (!isSuppressibleReasonCode(reasonCode) || !this.suppressedReasons.delete(reasonCode))
            return false;
        this.bumpRevision('action');
        this.queueSuppressionSave();
        return true;
    }
    feedback(id, useful, _note, value) {
        const item = this.find(id);
        if (!item)
            return false;
        item.feedback = {
            useful: Boolean(useful),
            value: value ?? (useful ? 'useful' : 'not-relevant'),
            at: nowIso(),
        };
        if (value === 'already-resolved')
            this.acknowledge(id);
        this.bumpRevision('action');
        this.queueSave(true);
        return true;
    }
    explain(id) {
        const item = this.find(id);
        return item ? this.toPublic(item, Date.now()) : undefined;
    }
    async dryRun(input) {
        await this.ready;
        const request = normalizeDryRunRequest(input);
        const now = Date.now();
        const signal = buildDryRunSignal(request.signal, now);
        const baseVerdict = this.safeVerdict(judgeSignal(signal));
        const budgetAvailable = this.budget.canInterrupt(now);
        const current = applyDeliveryPolicy(baseVerdict, this.config, now, { budgetAvailable });
        const candidateConfig = normalizeConfig({
            ...this.config,
            ...(request.candidate?.notificationLevel === undefined ? {} : { notificationLevel: request.candidate.notificationLevel }),
            quietHours: { ...this.config.quietHours, ...(request.candidate?.quietHours ?? {}) },
        });
        const candidate = applyDeliveryPolicy(baseVerdict, candidateConfig, now, { budgetAvailable, candidate: true });
        const differences = ['level', 'action', 'reasonCode']
            .filter(field => current[field] !== candidate[field])
            .map(field => ({ field, current: current[field], candidate: candidate[field] }));
        return {
            schemaVersion: 1,
            mode: 'dry-run',
            readOnly: true,
            generatedAt: new Date(now).toISOString(),
            input: request.signal,
            current,
            candidate,
            differences,
            changed: differences.length > 0,
        };
    }
    jump(id) {
        const item = this.find(id);
        if (!item?.sessionId)
            return { available: false, note: 'This item has no associated live session.' };
        if (item.targetAvailable === false) {
            return {
                sessionId: item.sessionId,
                available: false,
                note: 'The live session has ended; the client can verify retained history in the public DSH session catalog.',
            };
        }
        return {
            sessionId: item.sessionId,
            url: `/?session=${encodeURIComponent(item.sessionId)}`,
            available: true,
            note: 'Local DSH navigation hint.',
        };
    }
    async performAction(requestId, id, action, payload = {}) {
        await this.ready;
        if (this.disposed)
            return { status: 503, body: { error: 'DeepCanary is stopping; reload the page', schemaVersion: PROTOCOL_VERSION }, fingerprint: '' };
        if (typeof requestId !== 'string' || requestId.length === 0 || requestId.length > 128 || /[\u0000-\u001f]/.test(requestId)) {
            return { status: 400, body: { error: 'requestId must be a printable string of 1-128 characters' }, fingerprint: '' };
        }
        const knownActions = new Set([
            'seen', 'acknowledge', 'snooze', 'unsnooze', 'mute', 'unmute', 'suppress', 'unsuppress',
            'feedback', 'jump', 'retry', 'clear-activity', 'notification-claim', 'notification-delivery',
        ]);
        if (!knownActions.has(action)) {
            return { status: 400, body: { error: 'unsupported action', schemaVersion: PROTOCOL_VERSION }, fingerprint: '' };
        }
        if (action !== 'retry' && action !== 'unsuppress' && action !== 'clear-activity' && (typeof id !== 'string' || id.length === 0 || id.length > 256)) {
            return { status: 400, body: { error: 'id is required', schemaVersion: PROTOCOL_VERSION }, fingerprint: '' };
        }
        if (action === 'unsuppress' && typeof payload.reasonCode !== 'string' && (typeof id !== 'string' || id.length === 0)) {
            return { status: 400, body: { error: 'reasonCode is required', schemaVersion: PROTOCOL_VERSION }, fingerprint: '' };
        }
        if (action === 'feedback' && typeof payload.useful !== 'boolean') {
            return { status: 400, body: { error: 'feedback.useful must be boolean', schemaVersion: PROTOCOL_VERSION }, fingerprint: '' };
        }
        if (action === 'feedback' && payload.value !== undefined && !isFeedbackValue(payload.value)) {
            return { status: 400, body: { error: 'feedback.value is unsupported', schemaVersion: PROTOCOL_VERSION }, fingerprint: '' };
        }
        if (action === 'snooze' && payload.minutes !== undefined && (typeof payload.minutes !== 'number' || !Number.isFinite(payload.minutes))) {
            return { status: 400, body: { error: 'snooze.minutes must be a finite number', schemaVersion: PROTOCOL_VERSION }, fingerprint: '' };
        }
        if (action === 'notification-delivery' && !this.isNotificationDeliveryPayload(payload)) {
            return { status: 400, body: { error: 'notification delivery payload is invalid', schemaVersion: PROTOCOL_VERSION }, fingerprint: '' };
        }
        if (action === 'notification-claim' && !this.isNotificationClaimPayload(payload)) {
            return { status: 400, body: { error: 'notification claim payload is invalid', schemaVersion: PROTOCOL_VERSION }, fingerprint: '' };
        }
        if ((action === 'notification-claim' || action === 'notification-delivery') && payload.notificationGeneration !== undefined
            && (!Number.isSafeInteger(payload.notificationGeneration) || payload.notificationGeneration < 0 || payload.notificationGeneration > MAX_NOTIFICATION_GENERATION)) {
            return { status: 400, body: { error: 'notification generation is invalid', schemaVersion: PROTOCOL_VERSION }, fingerprint: '' };
        }
        const fingerprint = JSON.stringify({
            id, action, minutes: payload.minutes, useful: payload.useful, value: payload.value, note: payload.note,
            reasonCode: payload.reasonCode, notificationStage: payload.notificationStage, notificationAttemptId: payload.notificationAttemptId,
            notificationClientInstance: payload.notificationClientInstance, notificationExpiresAt: payload.notificationExpiresAt,
            notificationRef: payload.notificationRef, tagRef: payload.tagRef, titleKey: payload.titleKey, bodyFingerprint: payload.bodyFingerprint,
            observedAt: payload.observedAt, notificationGeneration: payload.notificationGeneration,
            expectedRevision: payload.expectedRevision, executionGeneration: payload.executionGeneration,
        });
        const previous = this.actionReceipts.get(requestId);
        if (previous !== undefined) {
            if (previous.fingerprint !== fingerprint) {
                return {
                    status: 409,
                    body: { error: 'requestId was already used for a different action', schemaVersion: PROTOCOL_VERSION, requestId, revision: this.revision },
                    fingerprint,
                };
            }
            return previous;
        }
        const currentItem = this.find(id);
        if (payload.expectedRevision !== undefined && payload.expectedRevision !== this.revision
            && action !== 'notification-claim' && action !== 'notification-delivery' && action !== 'clear-activity') {
            return { status: 409, body: { error: 'state changed; refresh before applying this action', schemaVersion: PROTOCOL_VERSION, requestId, revision: this.revision }, fingerprint };
        }
        if (payload.executionGeneration !== undefined && currentItem?.task?.executionGeneration !== payload.executionGeneration) {
            return { status: 409, body: { error: 'execution changed; refresh before applying this action', schemaVersion: PROTOCOL_VERSION, requestId, revision: this.revision }, fingerprint };
        }
        let status = 200;
        let body;
        let result;
        if (action === 'retry') {
            await this.probeHost();
            this.normalizeLifecycle(Date.now());
            const saved = await this.queueSave(true);
            const updated = saved || this.hostProbe.status().healthy;
            result = { kind: updated ? 'host-probe-complete' : 'host-probe-unavailable' };
            body = { schemaVersion: PROTOCOL_VERSION, requestId, revision: this.revision, updated, result };
        }
        else if (action === 'clear-activity') {
            const removed = this.clearActivity();
            result = { kind: 'activity-cleared', removed };
            body = { schemaVersion: PROTOCOL_VERSION, requestId, revision: this.revision, updated: removed > 0, result };
        }
        else if (action === 'notification-claim') {
            const outcome = await this.claimNotification(id, payload);
            result = { kind: 'notification-claim', outcome };
            body = { schemaVersion: PROTOCOL_VERSION, requestId, revision: this.revision, updated: outcome !== 'unavailable', result };
        }
        else if (action === 'notification-delivery') {
            const updated = await this.recordNotificationDelivery(id, payload);
            result = { kind: updated ? 'notification-delivery-recorded' : 'notification-delivery-unavailable' };
            body = { schemaVersion: PROTOCOL_VERSION, requestId, revision: this.revision, updated, result };
        }
        else if (action === 'unsuppress') {
            const reasonCode = typeof payload.reasonCode === 'string' ? payload.reasonCode : id;
            const updated = this.unsuppress(reasonCode);
            result = { kind: updated ? 'suppression-restored' : 'suppression-not-found', ...(isSuppressibleReasonCode(reasonCode) ? { reasonCode } : {}) };
            body = { schemaVersion: PROTOCOL_VERSION, requestId, revision: this.revision, updated, result };
        }
        else if (this.find(id) === undefined) {
            status = 404;
            body = { error: 'inbox item not found', schemaVersion: PROTOCOL_VERSION, requestId, revision: this.revision, updated: false };
        }
        else if (action === 'jump') {
            body = { schemaVersion: PROTOCOL_VERSION, requestId, revision: this.revision, result: this.jump(id) };
        }
        else {
            let updated;
            if (action === 'seen')
                updated = this.seen(id);
            else if (action === 'acknowledge')
                updated = this.acknowledge(id);
            else if (action === 'snooze')
                updated = this.snooze(id, typeof payload.minutes === 'number' ? payload.minutes : 30);
            else if (action === 'unsnooze')
                updated = this.unsnooze(id);
            else if (action === 'mute')
                updated = this.mute(id);
            else if (action === 'unmute')
                updated = this.unmute(id);
            else if (action === 'suppress') {
                const suppression = this.suppress(id);
                updated = suppression.updated;
                result = { kind: updated ? 'suppressed' : 'suppression-rejected', ...(suppression.reasonCode === undefined ? {} : { reasonCode: suppression.reasonCode }) };
            }
            else {
                updated = this.feedback(id, payload.useful === true, typeof payload.note === 'string' ? payload.note : undefined, isFeedbackValue(payload.value) ? payload.value : undefined);
                result = {
                    kind: updated ? 'feedback-recorded' : 'feedback-rejected',
                    useful: payload.useful === true,
                    value: isFeedbackValue(payload.value) ? payload.value : payload.useful === true ? 'useful' : 'not-relevant',
                };
            }
            if (result === undefined)
                result = { kind: updated ? `${action}-complete` : `${action}-not-applied` };
            const updatedItem = updated && this.find(id) ? this.toPublic(this.find(id), Date.now()) : undefined;
            body = {
                schemaVersion: PROTOCOL_VERSION,
                requestId,
                revision: this.revision,
                updated,
                result,
                ...(updatedItem === undefined ? {} : { item: updatedItem }),
            };
        }
        const receipt = { status, body, fingerprint };
        this.actionReceipts.set(requestId, receipt);
        while (this.actionReceipts.size > 512) {
            const oldest = this.actionReceipts.keys().next().value;
            if (oldest === undefined)
                break;
            this.actionReceipts.delete(oldest);
        }
        return receipt;
    }
    async claimNotification(id, payload) {
        this.normalizeLifecycle(Date.now());
        const item = this.find(id);
        if (item === undefined || (payload.notificationGeneration ?? 0) !== notificationGeneration(item))
            return 'unavailable';
        if (this.deliveryLedger.completed(item.id, notificationCondition(item)))
            return 'already-complete';
        if (this.deliveryLedger.exhausted(item.id, notificationCondition(item))) {
            this.bumpRevision('delivery');
            return 'exhausted';
        }
        if (!this.notificationEligible(item))
            return 'unavailable';
        const result = this.deliveryLedger.claim({
            verdictId: item.id,
            conditionGeneration: notificationCondition(item),
            sink: 'browser',
            clientInstance: payload.notificationClientInstance,
            expiresAt: payload.notificationExpiresAt,
            claimedAt: new Date(Date.now()).toISOString(),
        });
        this.bumpRevision('delivery');
        return await this.queueSave(true) ? result.outcome : 'unavailable';
    }
    async recordNotificationDelivery(id, payload) {
        const item = this.find(id);
        if (item === undefined || (payload.notificationGeneration ?? 0) !== notificationGeneration(item))
            return false;
        const stage = payload.notificationStage;
        const notificationAttemptId = payload.notificationAttemptId;
        const notificationRef = payload.notificationRef;
        const tagRef = payload.tagRef;
        const titleKey = payload.titleKey;
        if (notificationRef !== hashMetadata(`${notificationKey(item)}:notification`)
            || tagRef !== hashMetadata(`${notificationKey(item)}:tag`)
            || titleKey !== `notification.title.${item.reasonCode}`)
            return false;
        this.deliveryLedger.record({
            verdictId: item.id,
            conditionGeneration: notificationCondition(item),
            sink: 'browser',
            attemptId: notificationAttemptId,
            stage,
            observedAt: payload.observedAt,
        });
        if (stage === 'clicked')
            this.webhook.cancel(item.id);
        this.bumpRevision('delivery');
        return this.queueSave(true);
    }
    isNotificationDeliveryPayload(payload) {
        const stage = payload.notificationStage;
        if (stage !== 'attempted' && stage !== 'constructed' && stage !== 'click-handler-attached' && stage !== 'clicked' && stage !== 'error')
            return false;
        if (typeof payload.notificationAttemptId !== 'string' || !opaqueRefPattern.test(payload.notificationAttemptId))
            return false;
        if (typeof payload.notificationRef !== 'string' || !opaqueRefPattern.test(payload.notificationRef))
            return false;
        if (typeof payload.tagRef !== 'string' || !opaqueRefPattern.test(payload.tagRef))
            return false;
        if (typeof payload.titleKey !== 'string' || !notificationTitlePattern.test(payload.titleKey))
            return false;
        if (typeof payload.bodyFingerprint !== 'string' || !opaqueRefPattern.test(payload.bodyFingerprint))
            return false;
        if (typeof payload.observedAt !== 'string' || !Number.isFinite(Date.parse(payload.observedAt)))
            return false;
        return true;
    }
    isNotificationClaimPayload(payload) {
        const clientInstance = payload.notificationClientInstance;
        const expiresAt = payload.notificationExpiresAt;
        if (typeof clientInstance !== 'string' || clientInstance.length === 0 || clientInstance.length > 256 || /[\u0000-\u001f\u007f]/.test(clientInstance))
            return false;
        if (typeof expiresAt !== 'string' || !Number.isFinite(Date.parse(expiresAt)))
            return false;
        const expiresIn = Date.parse(expiresAt) - Date.now();
        return expiresIn > 0 && expiresIn <= 5 * 60 * 1000;
    }
    async recordHostProbe(ok, detail = 'The local DSH host probe did not succeed.') {
        const observation = this.hostProbe.observe(ok);
        if (observation.transition === 'outage-opened') {
            const signal = signalFromHostProbe(false, detail, Date.parse(observation.lastCheckedAt), observation.outageId);
            if (signal)
                await this.ingest(signal);
        }
        else if (observation.transition === 'recovered') {
            await this.ingest(signalFromHostRecovery(observation.outageId, Date.parse(observation.lastCheckedAt)));
        }
    }
    async probeHost() {
        if (this.disposed || this.hostProbeInFlight)
            return;
        this.hostProbeInFlight = true;
        try {
            const currentPort = this.hostServicePort?.();
            if (typeof currentPort === 'number' && currentPort > 0) {
                this.hostProbePort = currentPort;
                const observation = this.hostProbe.observe(true);
                if (observation.transition === 'recovered') {
                    await this.ingest(signalFromHostRecovery(observation.outageId, Date.parse(observation.lastCheckedAt)));
                }
            }
            else if (this.hostServicePort !== undefined) {
                // Mounted webServer lost its port: record failure so HostProbeEpoch can open an outage.
                const observation = this.hostProbe.observe(false);
                if (observation.transition === 'outage-opened') {
                    const signal = signalFromHostProbe(false, 'The local DSH WebServer port is no longer active.', Date.parse(observation.lastCheckedAt), observation.outageId);
                    if (signal)
                        await this.ingest(signal);
                }
            }
        }
        finally {
            this.hostProbeInFlight = false;
        }
    }
    hostProbeStatus() {
        const { transition: _transition, ...status } = this.hostProbe.status();
        return status;
    }
    dispose() {
        if (this.disposePromise !== undefined)
            return this.disposePromise;
        this.disposed = true;
        this.disposePromise = this.finishDispose();
        return this.disposePromise;
    }
    async finishDispose() {
        this.adapterSubscription?.dispose();
        for (const detach of [...this.backgroundDisposers])
            detach();
        this.settingsSubscription?.();
        if (this.interval !== undefined)
            clearInterval(this.interval);
        if (this.hostProbeInterval !== undefined)
            clearInterval(this.hostProbeInterval);
        this.webhook.dispose();
        this.events.clear();
        await this.ready.catch(() => undefined);
        await this.questionChain;
        await this.backgroundChain;
        await this.automationChain;
        await this.writePump.flush();
        await this.suppressionSaveChain;
        await this.releaseWriter?.();
        this.releaseWriter = undefined;
    }
    async hydrate() {
        await claimStateDirectory(this.stateIdentity);
        this.releaseWriter = await claimStateWriter(this.stateIdentity);
        try {
            const restored = await this.store.loadState();
            this.items.splice(0, this.items.length, ...retainInboxItems(restored.items, this.config.maxInboxItems));
            for (const item of this.items)
                this.restoredAttention.add(item.id);
            this.background.restore(restored.backgroundWatches);
            if (restored.runtime?.policyVersion === ATTENTION_POLICY_VERSION) {
                this.revision = Math.max(this.revision, (restored.runtime.revision ?? 0) + 1);
                this.dedupe.restore(restored.runtime.dedupe);
                this.budget.restore(restored.runtime.interruptConsumedAt);
                this.deliveryLedger.restore(restored.runtime.deliveryLedger);
                this.automation.restore(restored.runtime.automationRuns ?? []);
                for (const source of restored.runtime.deferredSources ?? [])
                    this.deferredSources.set(source.sessionRef, source.sourceSeq);
                this.rescanAll = restored.runtime.rescanAll === true;
            }
        }
        catch (error) {
            this.logger.error?.(`${PLUGIN_NAME}: metadata state could not be loaded; original ledger preserved`);
            throw error;
        }
        try {
            const restoredSuppressions = await this.suppressionStore.load();
            this.suppressedReasons.clear();
            for (const reasonCode of restoredSuppressions)
                this.suppressedReasons.add(reasonCode);
        }
        catch (error) {
            this.logger.warn?.(`${PLUGIN_NAME}: notification suppression preferences could not be loaded`, error);
        }
        this.hydrated = true;
    }
    syncSessionFromSnapshot(id, snapshot, header, now) {
        const existing = this.sessions.get(id);
        const cwd = snapshot?.cwd ?? (typeof header.cwd === 'string' ? header.cwd : existing?.cwd);
        const parentSessionId = typeof header.parentSession === 'string' ? header.parentSession : existing?.parentSessionId;
        const running = snapshot?.running ?? existing?.running ?? false;
        const live = {
            id,
            ...(cwd ? { cwd } : {}),
            ...(parentSessionId ? { parentSessionId } : {}),
            startedAt: snapshot?.startedAt ?? existing?.startedAt ?? now,
            ...(snapshot?.executionStartSeq === undefined
                ? (existing?.executionStartSeq === undefined ? {} : { executionStartSeq: existing.executionStartSeq })
                : { executionStartSeq: snapshot.executionStartSeq }),
            ...(snapshot?.lastEventSeq === undefined
                ? (existing?.lastEventSeq === undefined ? {} : { lastEventSeq: existing.lastEventSeq })
                : { lastEventSeq: snapshot.lastEventSeq }),
            ...(snapshot?.currentTurn === undefined
                ? (existing?.currentTurn === undefined ? {} : { currentTurn: existing.currentTurn })
                : { currentTurn: snapshot.currentTurn }),
            lastEventAt: snapshot?.lastEventAt ?? existing?.lastEventAt ?? now,
            lastMeaningfulAt: snapshot?.lastMeaningfulAt ?? existing?.lastMeaningfulAt ?? snapshot?.lastEventAt ?? existing?.lastEventAt ?? now,
            active: snapshot?.active ?? true,
            running,
            turnState: snapshot?.turnState ?? (running ? 'running' : existing?.turnState ?? 'unknown'),
            toolFailures: snapshot?.toolFailures ?? existing?.toolFailures ?? 0,
            activeSubagents: this.activeSubagents,
            activeToolCount: snapshot?.activeToolCount ?? existing?.activeToolCount ?? 0,
            toolClass: snapshot?.toolClass ?? existing?.toolClass ?? 'unknown',
            stalled: existing?.stalled ?? false,
            waitingForHuman: snapshot?.waitingForHuman ?? existing?.waitingForHuman ?? false,
            activeHumanWaits: snapshot?.humanWaits !== undefined
                ? new Set(snapshot.humanWaits.map(wait => wait.humanActionRef))
                : (existing?.activeHumanWaits ?? new Set()),
            activeOpenQuestionRefs: snapshot?.userQuestions !== undefined
                ? new Set(snapshot.userQuestions.active.filter(q => q.state === 'open').map(q => hashMetadata(`${id}:question:${q.callId}`)))
                : (existing?.activeOpenQuestionRefs ?? new Set()),
            contextCompactions: snapshot?.contextCompactions ?? existing?.contextCompactions ?? 0,
            sameToolFailures: snapshot?.sameToolFailures ?? existing?.sameToolFailures ?? 0,
            hadRunningBackgroundJobs: existing?.hadRunningBackgroundJobs ?? false,
            spinTracker: existing?.spinTracker ?? new ToolSpinTracker(),
            compactionTracker: existing?.compactionTracker ?? new CompactionChurnTracker(),
            ...(snapshot?.lastFailedToolName !== undefined
                ? { lastFailedToolName: snapshot.lastFailedToolName }
                : existing?.lastFailedToolName !== undefined ? { lastFailedToolName: existing.lastFailedToolName } : {}),
            ...(snapshot?.lastToolName !== undefined
                ? { lastToolName: snapshot.lastToolName }
                : existing?.lastToolName !== undefined ? { lastToolName: existing.lastToolName } : {}),
        };
        this.sessions.set(id, live);
        return live;
    }
    onSessionCreated(value, authoritativeSnapshot) {
        const session = asRecord(value);
        const id = idOf(session);
        if (!id)
            return;
        const header = asRecord(session.header);
        const now = Date.now();
        const live = this.syncSessionFromSnapshot(id, authoritativeSnapshot, header, now);
        live.stalled = false;
        const sessionRef = hashMetadata(id);
        let linkedHistoricalItem = false;
        for (const item of this.items) {
            if (item.sessionId === undefined && item.sessionRef === sessionRef) {
                item.sessionId = id;
                linkedHistoricalItem = true;
            }
            if (authoritativeSnapshot?.active === true && item.sessionId === id && item.orphanedAt !== undefined) {
                delete item.orphanedAt;
                linkedHistoricalItem = true;
            }
            if (item.sessionId === id && item.targetAvailable !== true) {
                item.targetAvailable = true;
                linkedHistoricalItem = true;
            }
        }
        if (linkedHistoricalItem)
            this.queueSave(false);
        if (authoritativeSnapshot?.humanWaits !== undefined) {
            const activeRefs = new Set(authoritativeSnapshot.humanWaits.map(wait => wait.humanActionRef));
            void this.ready.then(() => {
                if (!this.disposed)
                    this.resolveHumanWait(id, now, authoritativeSnapshot.running ? 'running' : 'unknown', undefined, activeRefs);
            }).catch(() => { this.logger.warn?.(`${PLUGIN_NAME}: human-wait-reconcile-failed`); });
        }
        if (authoritativeSnapshot?.eventCount !== undefined && authoritativeSnapshot.waitingForHuman === false
            && authoritativeSnapshot.turnState !== 'unknown') {
            void this.ready.then(() => {
                if (!this.disposed)
                    this.resolveHumanWait(id, now, authoritativeSnapshot.turnState === 'running' ? 'running' : 'unknown');
            }).catch(() => { this.logger.warn?.(`${PLUGIN_NAME}: human-wait-resolve-failed`); });
        }
        if (authoritativeSnapshot?.humanWaits !== undefined) {
            for (const wait of authoritativeSnapshot.humanWaits) {
                if (wait.reason === 'question' && authoritativeSnapshot.userQuestions?.active.some(question => question.state === 'open'))
                    continue;
                const signal = signalFromAuthoritativeHumanWait({ id, ...(live.cwd === undefined ? {} : { header: { cwd: live.cwd } }) }, wait.reason, wait.seq, wait.time, { humanActionRef: wait.humanActionRef,
                    ...(authoritativeSnapshot.executionStartSeq === undefined ? {} : { executionStartSeq: authoritativeSnapshot.executionStartSeq }) });
                const legacy = this.items.filter(item => item.sessionId === id && item.task?.humanActionRef === undefined
                    && item.reasonCode === signal.kind && isActiveInboxStatus(item.status));
                if (legacy.length === 1 && authoritativeSnapshot.humanWaits.filter(v => v.reason === wait.reason).length === 1) {
                    if (signal.task)
                        legacy[0].task = signal.task;
                    if (signal.bundleKey)
                        legacy[0].bundleKey = hashMetadata(signal.bundleKey);
                    this.queueSave(false);
                }
                const alreadyTracked = this.items.some(item => item.sessionId === id && item.task?.humanActionRef === wait.humanActionRef);
                if (!alreadyTracked)
                    void this.ingest(signal);
            }
        }
        else if (authoritativeSnapshot?.waitingForHuman && authoritativeSnapshot.humanNeededReason !== undefined
            && !(authoritativeSnapshot.humanNeededReason === 'question' && authoritativeSnapshot.userQuestions?.active.some(question => question.state === 'open'))) {
            const bundleKey = hashMetadata(`${id}:human-needed`);
            const alreadyTracked = this.items.some(item => item.sessionId === id && item.bundleKey === bundleKey
                && item.status !== 'recovered' && item.status !== 'expired');
            if (!alreadyTracked) {
                void this.ingest(signalFromAuthoritativeHumanWait({ id, ...(live.cwd === undefined ? {} : { header: { cwd: live.cwd } }) }, authoritativeSnapshot.humanNeededReason, authoritativeSnapshot.humanNeededSeq));
            }
        }
        this.queueQuestionSync(id, authoritativeSnapshot, now);
        this.bumpRevision('session-created');
    }
    onSessionDisposed(value) {
        const id = idOf(value);
        if (!id)
            return;
        const session = this.sessions.get(id);
        if (session) {
            session.active = false;
            session.running = false;
            session.turnState = 'terminal';
            session.activeToolCount = 0;
            session.toolClass = 'unknown';
            session.hadRunningBackgroundJobs = false;
            session.spinTracker.reset();
            session.compactionTracker.reset();
        }
        this.cascadeChildRecovery(id, Date.now());
        let itemChanged = false;
        for (const item of this.items) {
            if (item.sessionId !== id)
                continue;
            if (item.targetAvailable !== false) {
                item.targetAvailable = false;
                itemChanged = true;
            }
            const unfinished = item.taskState === undefined
                ? isActiveInboxStatus(item.status)
                : item.taskState === 'running' || item.taskState === 'waiting-human' || item.taskState === 'unknown';
            if (unfinished) {
                item.taskState = 'disposed';
                this.webhook.cancel(item.id);
                itemChanged = true;
            }
        }
        if (itemChanged)
            this.queueSave(false);
        if (session !== undefined || itemChanged)
            this.bumpRevision('session-disposed');
    }
    onSessionEvent(sessionValue, eventValue, authoritativeSnapshot) {
        const sessionRecord = asRecord(sessionValue);
        const event = asRecord(eventValue);
        const id = idOf(sessionRecord);
        if (!id || typeof event.type !== 'string')
            return;
        if (event.ignorable === true) {
            this.queueQuestionSync(id, authoritativeSnapshot, Date.now());
            return;
        }
        const existing = this.sessions.get(id);
        if (typeof event.seq === 'number' && existing?.lastEventSeq !== undefined && event.seq <= existing.lastEventSeq) {
            this.queueQuestionSync(id, authoritativeSnapshot, Date.now());
            return;
        }
        const now = Date.now();
        const eventData = asRecord(event.data);
        if (typeof eventData.turn === 'number' && existing?.currentTurn !== undefined && eventData.turn < existing.currentTurn) {
            this.queueQuestionSync(id, authoritativeSnapshot, now);
            return;
        }
        const wasStalled = existing?.stalled === true;
        const meaningful = isMeaningfulSessionEvent(event.type, eventData);
        // Consume the single O(1) folded snapshot from ContextDshAdapter instead of maintaining a duplicate FSM.
        const session = this.syncSessionFromSnapshot(id, authoritativeSnapshot, asRecord(sessionRecord.header), now);
        if (typeof event.seq === 'number')
            session.lastEventSeq = Math.max(session.lastEventSeq ?? -1, event.seq);
        session.lastEventAt = now;
        if (meaningful)
            session.lastMeaningfulAt = now;
        if (event.type === 'turn/start') {
            session.stalled = false;
            session.running = true;
            session.turnState = 'running';
            if (typeof event.seq === 'number')
                session.executionStartSeq = event.seq;
            if (typeof eventData.turn === 'number')
                session.currentTurn = eventData.turn;
        }
        if (wasStalled && meaningful)
            session.stalled = false;
        const parentSession = asRecord(sessionRecord.header).parentSession;
        const callId = toolCallIdOf(eventData);
        const observedToolName = typeof eventData.name === 'string'
            ? eventData.name
            : typeof eventData.toolName === 'string'
                ? eventData.toolName
                : session.lastToolName;
        const humanWaitResolved = event.type === 'approval/decided'
            || (existing?.waitingForHuman === true && authoritativeSnapshot?.waitingForHuman === false);
        const currentBgJobs = countRunningBackgroundJobs(this.backgroundRegistry, id) ?? this.background.runningFor(id);
        if (currentBgJobs > 0)
            session.hadRunningBackgroundJobs = true;
        const confirmedAutoCompaction = authoritativeSnapshot !== undefined
            ? (authoritativeSnapshot.confirmedAutoCompactionSeq !== undefined
                && (typeof event.seq !== 'number' || authoritativeSnapshot.confirmedAutoCompactionSeq === event.seq))
            : (event.type === 'compaction/end' && (eventData.error === undefined || eventData.error === null) && eventData.turn !== null);
        const facts = {
            toolFailures: session.toolFailures,
            activeSubagents: session.activeSubagents,
            lastEventAt: session.lastEventAt,
            lastMeaningfulAt: session.lastMeaningfulAt,
            startedAt: session.startedAt,
            ...(session.executionStartSeq === undefined ? {} : { executionStartSeq: session.executionStartSeq }),
            activeToolCount: session.activeToolCount,
            toolClass: session.toolClass,
            waitingForHuman: session.waitingForHuman,
            turnState: session.turnState,
            contextCompactions: session.contextCompactions,
            confirmedAutoCompaction,
            ...(session.lastToolName ? { lastToolName: session.lastToolName } : {}),
            sameToolFailures: session.sameToolFailures,
            ...(session.lastFailedToolName === undefined ? {} : { lastFailedToolName: session.lastFailedToolName }),
            backgroundJobs: currentBgJobs,
        };
        const sessionLike = {
            id,
            header: {
                ...(session.cwd ? { cwd: session.cwd } : {}),
                ...(typeof parentSession === 'string' ? { parentSession } : {}),
                ...(asRecord(sessionRecord.header).origin === 'subagent' ? { origin: 'subagent' } : {}),
                ...(asRecord(sessionRecord.header).isSeeded === true ? { isSeeded: true } : {}),
            },
        };
        const eventLike = {
            type: event.type,
            ...(typeof event.seq === 'number' ? { seq: event.seq } : {}),
            ...(typeof event.time === 'number' ? { time: event.time } : {}),
            data: eventData,
        };
        const signals = wasStalled && meaningful
            ? [signalFromStallRecovery({ id, ...(session.cwd ? { header: { cwd: session.cwd } } : {}) }, now)]
            : [];
        signals.push(...signalsFromSessionEvent(sessionLike, eventLike, facts));
        // Zero-body spin loop & compaction churn detection (strictly one count per confirmed auto-compaction).
        if (event.type === 'turn/start') {
            session.spinTracker.reset();
            session.compactionTracker.reset();
            session.activeHumanWaits.clear();
        }
        else if (event.type === 'tool/call') {
            const spin = session.spinTracker.record(observedToolName);
            if (spin)
                signals.push(signalFromSpinLoop(sessionLike, spin, eventLike, facts));
        }
        else if (event.type === 'approval/asked' || event.type === 'turn/end') {
            session.spinTracker.reset();
            if (event.type === 'turn/end') {
                session.compactionTracker.reset();
                session.activeHumanWaits.clear();
            }
        }
        if (confirmedAutoCompaction) {
            const churnCount = session.compactionTracker.record(now);
            if (churnCount !== undefined)
                signals.push(signalFromCompactionChurn(sessionLike, churnCount, eventLike, facts));
        }
        // Long-run milestone completion annotation for root sessions
        if (event.type === 'turn/end' && this.config.milestoneCompletionMinutes > 0 && asRecord(sessionRecord.header).origin !== 'subagent') {
            const runMs = Math.max(0, now - session.startedAt);
            if (runMs >= this.config.milestoneCompletionMinutes * 60_000) {
                for (const sig of signals) {
                    if (sig.kind === 'TASK_COMPLETED' && sig.data.childCompletion !== true) {
                        sig.data.milestone = true;
                        sig.data.runMinutes = Math.max(1, Math.round(runMs / 60_000));
                    }
                }
            }
        }
        const questionFacts = authoritativeSnapshot?.userQuestions;
        if (questionFacts !== undefined && callId !== undefined
            && (questionFacts.active.some(question => question.callId === callId) || questionFacts.settledCallIds.includes(callId))) {
            for (let index = signals.length - 1; index >= 0; index -= 1) {
                if (signals[index]?.kind === 'HUMAN_QUESTION_PENDING')
                    signals.splice(index, 1);
            }
        }
        this.queueQuestionSync(id, authoritativeSnapshot, now);
        for (const sig of signals) {
            if ((sig.kind === 'HUMAN_APPROVAL_REQUIRED' || sig.kind === 'HUMAN_QUESTION_PENDING')
                && sig.evidence.some(ev => ev.authority === 'runtime')) {
                session.waitingForHuman = true;
                if (sig.task?.humanActionRef)
                    session.activeHumanWaits.add(sig.task.humanActionRef);
            }
        }
        if (humanWaitResolved || event.type === 'turn/end' || event.type === 'turn/start') {
            const reason = asRecord(eventData.reason).kind ?? eventData.reason;
            const state = event.type !== 'turn/end' ? 'running'
                : reason === 'completed' ? 'completed'
                    : reason === 'aborted' || reason === 'interrupted' ? 'aborted'
                        : reason === 'error' || reason === 'max-tokens' ? 'failed' : 'unknown';
            const exactRef = event.type === 'approval/decided' ? humanActionRef(id, 'HUMAN_APPROVAL_REQUIRED', eventData)
                : undefined;
            if (exactRef !== undefined)
                session.activeHumanWaits.delete(exactRef);
            else if (event.type === 'approval/decided')
                session.activeHumanWaits.clear();
            void this.ready.then(() => { if (!this.disposed)
                this.resolveHumanWait(id, now, state, exactRef); })
                .catch(() => { this.logger.warn?.(`${PLUGIN_NAME}: human-wait-resolve-failed`); });
        }
        for (const sig of signals) {
            void this.ingest(typeof event.seq === 'number' ? this.automation.contextualize(sig, event.seq) : sig)
                .catch(() => { this.logger.warn?.(`${PLUGIN_NAME}: session-event-ingest-failed`); });
        }
        if (event.type === 'turn/end') {
            session.running = false;
            session.turnState = 'terminal';
            session.stalled = false;
            session.waitingForHuman = false;
            session.activeToolCount = 0;
            session.toolClass = 'unknown';
            session.hadRunningBackgroundJobs = false;
            this.cascadeChildRecovery(id, now);
        }
    }
    resolveHumanWait(sessionId, now, taskState, actionRef, activeRefs) {
        let changed = false;
        for (const item of this.items) {
            if (item.questionState !== undefined || item.sessionId !== sessionId || item.taskState !== 'waiting-human'
                || (item.status !== 'open' && item.status !== 'seen' && item.status !== 'snoozed')
                || Date.parse(item.occurredAt) > now)
                continue;
            if (actionRef !== undefined && item.task?.humanActionRef !== actionRef)
                continue;
            if (activeRefs?.has(item.task?.humanActionRef ?? ''))
                continue;
            if (!(item.reasonCodes ?? [item.reasonCode]).some(reason => reason === 'HUMAN_QUESTION_PENDING' || reason === 'HUMAN_APPROVAL_REQUIRED'))
                continue;
            item.status = 'recovered';
            item.recoveredAt = new Date(now).toISOString();
            item.taskState = taskState;
            delete item.snoozedUntil;
            this.webhook.cancel(item.id);
            const trace = withRecoveryTrace(item.decisionTrace, 'recovery.authoritative-human-wait-ended');
            if (trace !== undefined)
                item.decisionTrace = trace;
            changed = true;
        }
        if (changed) {
            this.bumpRevision('resolved');
            this.queueSave(false);
        }
    }
    queueQuestionSync(sessionId, snapshot, now) {
        if (snapshot?.userQuestions === undefined)
            return;
        this.questionChain = this.questionChain.then(async () => {
            await this.ready;
            if (!this.disposed)
                await this.syncQuestionFacts(sessionId, snapshot, now);
        }).catch(() => { this.logger.warn?.('DeepCanary could not reconcile question metadata.'); });
    }
    async syncQuestionFacts(sessionId, snapshot, now) {
        const active = snapshot.userQuestions.active;
        const keys = new Set(active.map(question => hashMetadata(`${sessionId}:question:${question.callId}`)));
        let changed = false;
        for (const item of this.items) {
            if (item.sessionId !== sessionId || item.questionState === undefined
                || (item.status !== 'open' && item.status !== 'seen' && item.status !== 'snoozed')
                || (item.bundleKey !== undefined && keys.has(item.bundleKey)))
                continue;
            item.status = 'recovered';
            item.recoveredAt = new Date(now).toISOString();
            item.taskState = snapshot.running ? 'running' : 'unknown';
            delete item.snoozedUntil;
            this.webhook.cancel(item.id);
            const trace = withRecoveryTrace(item.decisionTrace, 'recovery.authoritative-question-settled');
            if (trace !== undefined)
                item.decisionTrace = trace;
            changed = true;
        }
        for (const question of active) {
            const bundleKey = `${sessionId}:question:${question.callId}`;
            const hashedKey = hashMetadata(bundleKey);
            let item = this.items.find(candidate => candidate.sessionId === sessionId && candidate.bundleKey === hashedKey);
            if (item !== undefined && item.status !== 'open' && item.status !== 'seen' && item.status !== 'snoozed')
                continue;
            const taskState = question.state === 'open' ? 'waiting-human' : snapshot.running ? 'running' : 'unknown';
            if (item?.questionState === question.state) {
                if (item.taskState !== taskState) {
                    item.taskState = taskState;
                    changed = true;
                }
                continue;
            }
            const signal = signalFromAuthoritativeHumanWait({ id: sessionId }, 'question', snapshot.lastEventSeq, now, { humanActionRef: hashMetadata(bundleKey), ...(snapshot.executionStartSeq === undefined ? {} : { executionStartSeq: snapshot.executionStartSeq }) });
            signal.id += `:${hashedKey}:${question.state}`;
            signal.dedupeKey = `${bundleKey}:${question.state}`;
            signal.bundleKey = bundleKey;
            if (signal.task !== undefined)
                signal.task.humanActionRef = hashMetadata(bundleKey);
            signal.data = { questionState: question.state };
            signal.severityHint = question.state === 'open' ? 3 : 1;
            if (item === undefined)
                item = await this.ingest(signal);
            else {
                const verdict = this.applyPolicy(judgeSignal(signal), now);
                item.level = verdict.level;
                item.action = verdict.action;
                item.messageKey = verdict.messageKey;
                item.why = verdict.why;
                if (verdict.decisionTrace === undefined)
                    delete item.decisionTrace;
                else
                    item.decisionTrace = verdict.decisionTrace;
            }
            if (item === undefined)
                continue;
            item.questionState = question.state;
            item.taskState = taskState;
            changed = true;
        }
        if (changed) {
            this.bumpRevision('questions');
            this.queueSave(false);
        }
    }
    onSubagentDelta(delta) {
        this.activeSubagents = Math.max(0, this.activeSubagents + delta);
        const active = this.activeSubagents;
        for (const session of this.sessions.values())
            session.activeSubagents = active;
        for (const threshold of this.pressureThresholds()) {
            if (active >= threshold && !this.pressureSeen.has(threshold)) {
                this.pressureSeen.add(threshold);
                void this.ingest(signalFromSubagentPressure(active, threshold));
            }
            else if (active < threshold) {
                this.pressureSeen.delete(threshold);
            }
        }
    }
    onAgentError(payload) {
        const id = idOf(payload.agent);
        if (id === undefined)
            return;
        const session = this.sessions.get(id);
        if (session === undefined || !session.active)
            return;
        const now = Date.now();
        session.running = false;
        session.turnState = 'terminal';
        session.stalled = false;
        session.waitingForHuman = false;
        session.activeToolCount = 0;
        session.toolClass = 'unknown';
        session.lastEventAt = now;
        void this.ready.then(() => { if (!this.disposed)
            this.resolveHumanWait(id, now, 'failed'); });
        this.bumpRevision('agent-error');
    }
    checkStalls() {
        const now = Date.now();
        if ((this.rescanAll || this.deferredSources.size > 0) && !this.rescanning
            && this.items.filter(isProtectedItem).length < this.config.maxInboxItems) {
            this.rescanning = true;
            const before = new Map(this.deferredSources);
            const all = this.rescanAll;
            this.deferredSources.clear();
            this.rescanAll = false;
            void this.adapter.reconcile().then(result => {
                if (!result.verified) {
                    for (const [ref, seq] of before)
                        this.deferredSources.set(ref, Math.min(seq, this.deferredSources.get(ref) ?? seq));
                    this.rescanAll ||= all;
                }
            }).finally(() => { this.rescanning = false; this.bumpRevision('reconcile'); this.queueSave(false); });
        }
        const background = this.background.summary();
        if (background.unknown > 0 || background.limited)
            this.refreshBackground?.();
        this.normalizeLifecycle(now);
        const thresholdMs = this.config.longRunThresholdMinutes * 60 * 1000;
        for (const session of this.sessions.values()) {
            if (!session.active || !session.running || session.waitingForHuman)
                continue;
            const bgJobs = countRunningBackgroundJobs(this.backgroundRegistry, session.id) ?? this.background.runningFor(session.id);
            if (bgJobs > 0)
                session.hadRunningBackgroundJobs = true;
            const postBackgroundHang = session.hadRunningBackgroundJobs && bgJobs === 0;
            const signal = signalFromStall({ id: session.id, ...(session.cwd ? { header: { cwd: session.cwd } } : {}) }, {
                toolFailures: session.toolFailures,
                activeSubagents: session.activeSubagents,
                lastEventAt: session.lastEventAt,
                lastMeaningfulAt: Math.max(session.lastMeaningfulAt, this.background.lastActivityFor(session.id) ?? 0),
                startedAt: session.startedAt,
                activeToolCount: session.activeToolCount,
                toolClass: session.toolClass,
                backgroundJobs: bgJobs,
                postBackgroundHang,
                waitingForHuman: session.waitingForHuman,
                turnState: session.turnState,
            }, thresholdMs);
            if (signal) {
                session.stalled = true;
                void this.ingest(signal);
            }
        }
    }
    cascadeChildRecovery(parentSessionId, now) {
        const parentTaskRef = hashMetadata(`session:${parentSessionId}`);
        let changed = false;
        for (const item of this.items) {
            if (item.level === 'C3')
                continue;
            if (item.status !== 'open' && item.status !== 'seen' && item.status !== 'snoozed')
                continue;
            const isChild = item.parentSessionId === parentSessionId || item.task?.parentTaskRef === parentTaskRef;
            if (!isChild)
                continue;
            const childLive = item.sessionId ? this.sessions.get(item.sessionId) : undefined;
            if (childLive?.active && childLive.running)
                continue;
            item.status = 'recovered';
            item.recoveredAt = new Date(now).toISOString();
            delete item.snoozedUntil;
            this.webhook.cancel(item.id);
            changed = true;
        }
        if (changed) {
            this.bumpRevision('cascade-recovery');
            this.queueSave(false);
        }
    }
    rescheduleRestoredWebhooks(now) {
        for (const item of this.items) {
            if (item.status !== 'open' && item.status !== 'seen')
                continue;
            if (!this.reminderAuthorityReady(item))
                continue;
            this.maybeScheduleWebhook(item, now);
        }
    }
    webhookTargetVersion() {
        return hashMetadata(`${this.config.webhook.url}|${this.config.webhook.format}|${this.config.webhook.enabled}`);
    }
    workspacePolicyFor(item) {
        const key = item.workspaceKey
            ?? (item.sessionId ? sanitizeWorkspaceLabel(this.sessions.get(item.sessionId)?.cwd) : undefined)
            ?? item.workspaceLabel;
        const policy = key ? this.config.workspacePolicies[key] : undefined;
        return {
            ...(key === undefined ? {} : { key }),
            ...(policy === undefined ? {} : { policy }),
        };
    }
    maybeScheduleWebhook(item, now = Date.now()) {
        if (!this.webhook.isEligible(this.config.webhook, item))
            return;
        const { policy: wsPolicy } = this.workspacePolicyFor(item);
        if (wsPolicy?.mode === 'quiet')
            return;
        if (item.level === 'C2' && isQuietHoursAt(this.config.quietHours, now))
            return;
        const originalCondition = notificationCondition(item);
        if (this.deliveryLedger.completed(item.id, originalCondition, 'webhook'))
            return;
        const baseDelayMs = wsPolicy?.mode === 'priority' && item.level === 'C3'
            ? 0
            : this.config.webhook.escalationDelayMinutes * 60_000;
        const occurredMs = Date.parse(item.firstOccurredAt ?? item.occurredAt);
        const elapsedMs = Number.isFinite(occurredMs) ? Math.max(0, now - occurredMs) : 0;
        const delayMs = Math.max(0, baseDelayMs - elapsedMs);
        const scheduledTargetVersion = this.webhookTargetVersion();
        this.webhook.schedule(item.id, delayMs, () => {
            const checkNow = Date.now();
            this.normalizeLifecycle(checkNow);
            const current = this.find(item.id);
            if (current === undefined)
                return undefined;
            if (notificationCondition(current) !== originalCondition)
                return undefined;
            if (current.seenAt !== undefined)
                return undefined;
            if (!this.webhook.isEligible(this.config.webhook, current))
                return undefined;
            const { policy: freshWsPolicy } = this.workspacePolicyFor(current);
            if (freshWsPolicy?.mode === 'quiet')
                return undefined;
            if (current.level === 'C2' && isQuietHoursAt(this.config.quietHours, checkNow))
                return undefined;
            if (!this.reminderAuthorityReady(current))
                return undefined;
            if (this.deliveryLedger.completed(current.id, originalCondition, 'webhook'))
                return undefined;
            return {
                config: this.config.webhook,
                item: current,
                ...(freshWsPolicy?.alias ? { workspaceAlias: freshWsPolicy.alias } : {}),
                escalationStage: 1,
                targetVersion: scheduledTargetVersion,
            };
        }, (ok, attemptId) => {
            const current = this.find(item.id);
            if (current === undefined || notificationCondition(current) !== originalCondition)
                return;
            this.deliveryLedger.record({
                verdictId: current.id,
                conditionGeneration: originalCondition,
                sink: 'webhook',
                attemptId,
                stage: ok ? 'webhook-sent' : 'error',
                observedAt: nowIso(),
            });
            if (ok && current.level === 'C3' && this.config.webhook.secondEscalationMinutes > 0) {
                this.scheduleSecondEscalation(current, originalCondition);
            }
            this.bumpRevision('webhook');
            this.queueSave(false);
        });
    }
    scheduleSecondEscalation(item, originalCondition) {
        const stage2DelayMs = this.config.webhook.secondEscalationMinutes * 60_000;
        if (stage2DelayMs <= 0)
            return;
        const stage2Condition = `${originalCondition}:stage2`;
        if (this.deliveryLedger.completed(item.id, stage2Condition, 'webhook'))
            return;
        const scheduledTargetVersion = this.webhookTargetVersion();
        this.webhook.schedule(`${item.id}:stage2`, stage2DelayMs, () => {
            this.normalizeLifecycle(Date.now());
            const current = this.find(item.id);
            if (current === undefined || current.level !== 'C3')
                return undefined;
            if (notificationCondition(current) !== originalCondition)
                return undefined;
            if (current.seenAt !== undefined)
                return undefined;
            if (current.status !== 'open')
                return undefined;
            if (!this.webhook.isEligible(this.config.webhook, current))
                return undefined;
            const { policy: freshWsPolicy } = this.workspacePolicyFor(current);
            if (freshWsPolicy?.mode === 'quiet')
                return undefined;
            if (!this.reminderAuthorityReady(current))
                return undefined;
            if (this.deliveryLedger.completed(current.id, stage2Condition, 'webhook'))
                return undefined;
            return {
                config: this.config.webhook,
                item: current,
                ...(freshWsPolicy?.alias ? { workspaceAlias: freshWsPolicy.alias } : {}),
                escalationStage: 2,
                targetVersion: scheduledTargetVersion,
            };
        }, (ok, attemptId) => {
            const current = this.find(item.id);
            if (current === undefined || notificationCondition(current) !== originalCondition)
                return;
            this.deliveryLedger.record({
                verdictId: current.id,
                conditionGeneration: stage2Condition,
                sink: 'webhook',
                attemptId,
                stage: ok ? 'webhook-sent' : 'error',
                observedAt: nowIso(),
            });
            this.bumpRevision('webhook');
            this.queueSave(false);
        });
    }
    findBundle(bundleKey, now) {
        const windowMs = this.config.bundleWindowSeconds * 1000;
        if (windowMs <= 0)
            return undefined;
        return this.items.find(item => {
            if (item.bundleKey !== bundleKey || (item.status !== 'open' && item.status !== 'seen' && item.status !== 'snoozed'))
                return false;
            const occurredAt = Date.parse(item.occurredAt);
            return Number.isFinite(occurredAt) && Math.abs(now - occurredAt) <= windowMs;
        });
    }
    applyPolicy(verdict, now, budgetConsumed = false) {
        const first = applyDeliveryPolicy(verdict, this.config, now, {
            budgetAvailable: budgetConsumed || this.budget.canInterrupt(now),
            ...(budgetConsumed ? { budgetConsumed: true } : {}),
        });
        if (budgetConsumed || first.action !== 'INTERRUPT')
            return first;
        if (!this.budget.consume(now))
            return applyDeliveryPolicy(verdict, this.config, now, { budgetAvailable: false });
        return applyDeliveryPolicy(verdict, this.config, now, { budgetAvailable: true, budgetConsumed: true });
    }
    mergeBundle(item, verdict, signal) {
        const incomingIsHigher = levelValue[verdict.level] > levelValue[item.level];
        const sameReason = verdict.reasonCode === item.reasonCode;
        item.bundleCount += 1;
        item.reasonCodes = [...new Set([...item.reasonCodes, verdict.reasonCode])];
        item.timeline = appendTimeline(item.timeline, {
            at: signal.occurredAt,
            reasonCode: verdict.reasonCode,
            level: verdict.level,
            summaryKey: verdict.messageKey,
        });
        if (incomingIsHigher || sameReason) {
            item.messageKey = verdict.messageKey;
            if (verdict.messageParams !== undefined)
                item.messageParams = { ...verdict.messageParams };
            if (verdict.suggestionKey !== undefined)
                item.suggestionKey = verdict.suggestionKey;
            if (verdict.suggestedAction !== undefined)
                item.suggestedAction = verdict.suggestedAction;
        }
        item.policyVersion = verdict.policyVersion;
        item.evidence = [...item.evidence, ...verdict.evidence]
            .filter((candidate, index, all) => all.findIndex(v => v.type === candidate.type && v.authority === candidate.authority && v.ref === candidate.ref) === index)
            .slice(-8);
        if (verdict.why !== item.why && !item.why.includes(verdict.why))
            item.why = `${item.why} Related signal: ${verdict.why}`.slice(0, 500);
        if (incomingIsHigher) {
            item.notificationGeneration = Math.min(MAX_NOTIFICATION_GENERATION, notificationGeneration(item) + 1);
            item.lastReminderAt = nowIso();
            this.restoredAttention.delete(item.id);
            if (item.status === 'snoozed')
                item.status = 'open';
            delete item.snoozedUntil;
            delete item.reminderPending;
            item.level = verdict.level;
            item.reasonCode = verdict.reasonCode;
            item.action = verdict.action;
            delete item.mutedUntil;
        }
        item.confidence = Math.max(item.confidence, verdict.confidence);
        item.occurredAt = signal.occurredAt;
        const incomingTaskState = taskStateForReason(signal.kind);
        if (incomingTaskState !== undefined)
            item.taskState = incomingTaskState;
        if (signal.sessionId !== undefined && item.targetAvailable === undefined)
            item.targetAvailable = true;
        const bundleTrace = mergeBundleTrace(item.decisionTrace, verdict.decisionTrace, item.bundleCount, item.reasonCodes, item.level, item.action);
        if (bundleTrace === undefined)
            delete item.decisionTrace;
        else
            item.decisionTrace = bundleTrace;
    }
    recover(signal, verdict, now) {
        const bundleKey = signal.bundleKey ? hashMetadata(signal.bundleKey) : undefined;
        const item = this.items.find(candidate => {
            if (candidate.status !== 'open' && candidate.status !== 'seen' && candidate.status !== 'snoozed')
                return false;
            if (bundleKey !== undefined && candidate.bundleKey === bundleKey)
                return true;
            if (signal.sessionId === undefined && bundleKey === undefined && candidate.reasonCode === 'HOST_UNREACHABLE')
                return true;
            return signal.sessionId !== undefined && candidate.sessionId === signal.sessionId
                && (candidate.reasonCode === 'HOST_SUSPECTED_STALL' || candidate.reasonCode === 'HOST_UNREACHABLE');
        });
        if (item === undefined)
            return undefined;
        item.status = 'recovered';
        item.recoveredAt = new Date(now).toISOString();
        delete item.snoozedUntil;
        item.reasonCodes = [...new Set([...item.reasonCodes, verdict.reasonCode])];
        item.timeline = appendTimeline(item.timeline, {
            at: item.recoveredAt,
            reasonCode: verdict.reasonCode,
            level: 'C1',
            summaryKey: verdict.messageKey,
        });
        item.evidence = [...item.evidence, ...verdict.evidence]
            .filter((candidate, index, all) => all.findIndex(v => v.type === candidate.type && v.authority === candidate.authority && v.ref === candidate.ref) === index)
            .slice(-8);
        item.confidence = Math.max(item.confidence, verdict.confidence);
        const recoveryTrace = withRecoveryTrace(item.decisionTrace ?? verdict.decisionTrace, 'recovery.host-stall-closes-root-cause');
        if (recoveryTrace === undefined)
            delete item.decisionTrace;
        else
            item.decisionTrace = { ...recoveryTrace, finalLevel: item.level, finalAction: item.action };
        this.bumpRevision('recovered');
        return item;
    }
    pressureThresholds() {
        switch (this.config.subagentPressure) {
            case 'relaxed': return [12, 24, 48];
            case 'strict': return [3, 6, 12];
            default: return [6, 12, 24];
        }
    }
    applySettings(value) {
        if (value === null || typeof value !== 'object')
            return;
        const next = normalizeConfig(value);
        if (next.stateDir && next.stateDir !== this.config.stateDir) {
            this.logger.warn?.(`${PLUGIN_NAME}: stateDir changes take effect after restart`);
        }
        next.stateDir = this.config.stateDir;
        const previousWebhookUrl = this.config.webhook.url;
        const previousWebhookFormat = this.config.webhook.format;
        const changed = JSON.stringify(next) !== JSON.stringify(this.config);
        this.config = next;
        this.dedupe.setWindowMs(next.dedupeWindowMinutes * 60 * 1000);
        this.budget.setMaxPerHour(next.maxInterruptsPerHour);
        if (!next.webhook.enabled || next.webhook.url !== previousWebhookUrl || next.webhook.format !== previousWebhookFormat) {
            this.webhook.cancelAll();
        }
        if (this.items.length > next.maxInboxItems) {
            this.items.splice(0, this.items.length, ...retainInboxItems(this.items, next.maxInboxItems));
            this.bumpRevision('settings');
            this.queueSave(false);
        }
        if (changed)
            this.bumpRevision('settings');
        if (this.started) {
            this.resetLivenessTimer();
            this.resetHostProbeTimer();
        }
    }
    resetLivenessTimer() {
        if (this.interval !== undefined)
            clearInterval(this.interval);
        this.interval = setInterval(() => this.checkStalls(), this.config.healthPollSeconds * 1000);
        this.interval.unref?.();
    }
    resetHostProbeTimer() {
        if (this.hostProbeInterval !== undefined)
            clearInterval(this.hostProbeInterval);
        if (this.hostServicePort === undefined)
            return;
        this.hostProbeInterval = setInterval(() => { void this.probeHost(); }, this.config.healthPollSeconds * 1000);
        this.hostProbeInterval.unref?.();
    }
    publicSettings() {
        const maskedTarget = maskWebhookTarget(this.config.webhook.url);
        return {
            notificationLevel: this.config.notificationLevel,
            openOnCritical: this.config.openOnCritical,
            soundEnabled: this.config.soundEnabled,
            tabTitleBadge: this.config.tabTitleBadge,
            maxInterruptsPerHour: this.config.maxInterruptsPerHour,
            dedupeWindowMinutes: this.config.dedupeWindowMinutes,
            bundleWindowSeconds: this.config.bundleWindowSeconds,
            longRunThresholdMinutes: this.config.longRunThresholdMinutes,
            milestoneCompletionMinutes: this.config.milestoneCompletionMinutes,
            subagentPressure: this.config.subagentPressure,
            quietHours: { ...this.config.quietHours },
            webhook: {
                enabled: this.config.webhook.enabled,
                configured: this.config.webhook.url.trim().length > 0,
                ...(maskedTarget === undefined ? {} : { maskedTarget }),
                format: this.config.webhook.format,
                hasSecret: this.config.webhook.secret.length > 0,
                escalationDelayMinutes: this.config.webhook.escalationDelayMinutes,
                secondEscalationMinutes: this.config.webhook.secondEscalationMinutes,
                levels: this.config.webhook.levels,
                includeWorkspaceLabel: this.config.webhook.includeWorkspaceLabel,
            },
            workspacePolicies: structuredClone(this.config.workspacePolicies),
            privacySafeSummary: this.config.privacySafeSummary,
            healthPollSeconds: this.config.healthPollSeconds,
            maxInboxItems: this.config.maxInboxItems,
            suppressedReasonCodes: [...this.suppressedReasons],
        };
    }
    /** Enforce mandatory zero-prose metadata boundary unconditionally (even if privacySafeSummary is toggled off). */
    safeVerdict(verdict) {
        const fallback = `${verdict.reasonCode} was observed from structured runtime evidence.`;
        const safe = (value, limit) => {
            const normalized = value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
            if (!normalized || sensitiveSummaryPattern.test(normalized))
                return fallback;
            return normalized.slice(0, limit);
        };
        return {
            ...verdict,
            why: safe(verdict.why, 500),
            ...(verdict.suggestedAction ? { suggestedAction: safe(verdict.suggestedAction, 500) } : {}),
            evidence: verdict.evidence.map(ev => ({ ...ev, summary: safe(ev.summary, 240) })),
        };
    }
    toPublic(item, now) {
        return {
            id: item.id,
            ...(item.task === undefined ? {} : { task: { ...item.task } }),
            ...(item.sessionId ? { sessionId: item.sessionId } : {}),
            ...(item.parentSessionId ? { parentSessionId: item.parentSessionId } : {}),
            ...(item.workspaceLabel ? { workspaceLabel: item.workspaceLabel } : {}),
            ...(item.milestone ? { milestone: true } : {}),
            ...(item.firstOccurredAt ? { firstOccurredAt: item.firstOccurredAt } : {}),
            occurredAt: item.occurredAt,
            level: item.level,
            action: item.action,
            reasonCode: item.reasonCode,
            messageKey: item.messageKey,
            ...(item.messageParams === undefined ? {} : { messageParams: { ...item.messageParams } }),
            ...(item.suggestionKey === undefined ? {} : { suggestionKey: item.suggestionKey }),
            policyVersion: item.policyVersion,
            why: item.why,
            ...(item.suggestedAction ? { suggestedAction: item.suggestedAction } : {}),
            evidence: item.evidence.map(ev => ({ type: ev.type, authority: ev.authority, summary: ev.summary })),
            ...(item.decisionTrace === undefined ? {} : { decisionTrace: publicDecisionTrace(item.decisionTrace) }),
            status: item.status,
            notificationGeneration: notificationGeneration(item),
            notificationEligible: this.notificationEligible(item, now),
            notificationExhausted: this.deliveryLedger.exhausted(item.id, notificationCondition(item), now),
            ...(item.reminderPending ? { reminderPending: true } : {}),
            ...(item.lastReminderAt === undefined ? {} : { lastReminderAt: item.lastReminderAt }),
            ...(item.snoozedUntil ? { snoozedUntil: item.snoozedUntil } : {}),
            ...(item.seenAt ? { seenAt: item.seenAt } : {}),
            ...(item.acknowledgedAt ? { acknowledgedAt: item.acknowledgedAt } : {}),
            ...(item.recoveredAt ? { recoveredAt: item.recoveredAt } : {}),
            ...(item.expiredAt ? { expiredAt: item.expiredAt } : {}),
            ...(item.mutedUntil ? { mutedUntil: item.mutedUntil } : {}),
            ...(item.targetAvailable === undefined ? {} : { targetAvailable: item.targetAvailable }),
            ...(item.taskState === undefined ? {} : { taskState: item.taskState }),
            ...(item.questionState === undefined ? {} : { questionState: item.questionState }),
            ...(item.feedback ? { feedback: { useful: item.feedback.useful, ...(item.feedback.value === undefined ? {} : { value: item.feedback.value }), at: item.feedback.at } } : {}),
            bundleCount: item.bundleCount,
            reasonCodes: [...item.reasonCodes],
            ...(item.timeline === undefined ? {} : { timeline: item.timeline.map(entry => ({ ...entry })) }),
        };
    }
    isPending(item, now) {
        if (item.level === 'C1' && (item.reasonCode === 'TASK_COMPLETED' || item.reasonCode === 'COMPACTION_OCCURRED'
            || (item.reasonCode === 'TASK_ABORTED' && item.decisionTrace?.matchedRules.includes('task.user-cancelled-c1')))
            && notificationGeneration(item) === 0)
            return false;
        if (item.status === 'open' || item.status === 'seen')
            return true;
        if (item.status !== 'snoozed' || item.snoozedUntil === undefined)
            return false;
        const until = Date.parse(item.snoozedUntil);
        return Number.isFinite(until) && until <= now;
    }
    reminderAuthorityReady(item) {
        if (item.level !== 'C3')
            return true;
        if (item.reasonCode === 'HOST_UNREACHABLE') {
            return !this.restoredAttention.has(item.id) || this.hostProbe.status().state === 'outage-open';
        }
        const isRestored = this.restoredAttention.has(item.id);
        if (item.sessionId === undefined)
            return !isRestored;
        if (isRestored) {
            const reconciliation = this.adapter.getReconciliationStatus();
            if (!(reconciliation.phase === 'ready' && reconciliation.authoritative && reconciliation.verified))
                return false;
        }
        if (item.targetAvailable === false)
            return false;
        const session = this.sessions.get(item.sessionId);
        if (session === undefined)
            return !isRestored;
        if (!session.active)
            return false;
        // Request-scoped verification: verify the exact humanActionRef is still waiting when tracked.
        const actionRef = item.task?.humanActionRef;
        if (actionRef !== undefined) {
            if (item.questionState !== undefined) {
                return item.questionState === 'open' && (session.activeOpenQuestionRefs.size === 0 || session.activeOpenQuestionRefs.has(actionRef));
            }
            if (session.activeHumanWaits.size > 0) {
                return session.activeHumanWaits.has(actionRef);
            }
            return session.waitingForHuman === true && !isRestored;
        }
        return session.waitingForHuman === true;
    }
    notificationEligible(item, now = Date.now()) {
        if (!this.isPending(item, now) || !this.reminderAuthorityReady(item)
            || (item.action !== 'INTERRUPT' && item.action !== 'ESCALATE')
            || (item.mutedUntil !== undefined && Date.parse(item.mutedUntil) > now)
            || this.deliveryLedger.completed(item.id, notificationCondition(item)))
            return false;
        if (this.deliveryLedger.exhausted(item.id, notificationCondition(item), now))
            return false;
        const current = applyDeliveryPolicy(item, this.config, now, { budgetAvailable: true });
        return current.action === 'INTERRUPT' || current.action === 'ESCALATE';
    }
    /** Advance scheduled reminders, mutes, and orphan expiry on explicit timer/event ticks. */
    tickLifecycle(now = Date.now()) {
        this.normalizeLifecycle(now);
    }
    normalizeLifecycle(now) {
        let changed = this.reconcileOrphans(now);
        for (const item of this.items) {
            if (item.reminderPending && (item.status === 'acknowledged' || item.status === 'recovered' || item.status === 'expired')) {
                delete item.reminderPending;
                changed = true;
            }
            if (item.status === 'snoozed' && item.snoozedUntil !== undefined) {
                const until = Date.parse(item.snoozedUntil);
                if (Number.isFinite(until) && until <= now) {
                    item.status = 'open';
                    delete item.snoozedUntil;
                    item.lastReminderAt = new Date(now).toISOString();
                    changed = true;
                }
            }
            if (item.mutedUntil !== undefined) {
                const until = Date.parse(item.mutedUntil);
                if (!Number.isFinite(until) || until <= now) {
                    delete item.mutedUntil;
                    changed = true;
                }
            }
            if (item.reminderPending && item.status === 'open'
                && (item.mutedUntil === undefined || Date.parse(item.mutedUntil) <= now) && this.reminderAuthorityReady(item)) {
                const next = this.applyPolicy(reminderVerdict(item), now);
                if (item.action !== next.action || JSON.stringify(item.decisionTrace) !== JSON.stringify(next.decisionTrace))
                    changed = true;
                item.action = next.action;
                if (next.decisionTrace === undefined)
                    delete item.decisionTrace;
                else
                    item.decisionTrace = next.decisionTrace;
                if (next.action !== 'DIGEST') {
                    delete item.reminderPending;
                    item.lastReminderAt = new Date(now).toISOString();
                    this.maybeScheduleWebhook(item);
                    changed = true;
                }
            }
        }
        if (changed) {
            this.bumpRevision('lifecycle');
            this.queueSave(false);
        }
    }
    reconcileOrphans(now) {
        const status = this.adapter.getReconciliationStatus();
        if (status.phase !== 'ready' || !status.authoritative || !status.verified)
            return false;
        const liveSessionIds = new Set([...this.sessions.values()].filter(session => session.active).map(session => session.id));
        let changed = false;
        for (const item of this.items) {
            if (item.sessionId === undefined)
                continue;
            if (liveSessionIds.has(item.sessionId)) {
                if (item.orphanedAt !== undefined) {
                    delete item.orphanedAt;
                    changed = true;
                }
                if (item.targetAvailable === false) {
                    item.targetAvailable = true;
                    changed = true;
                }
                continue;
            }
            if (item.targetAvailable !== false) {
                item.targetAvailable = false;
                changed = true;
            }
            if (!isActiveInboxStatus(item.status))
                continue;
            if (item.taskState === 'completed' || item.taskState === 'failed' || item.taskState === 'aborted' || item.taskState === 'disposed') {
                if (item.orphanedAt !== undefined) {
                    delete item.orphanedAt;
                    changed = true;
                }
                continue;
            }
            if (item.orphanedAt === undefined) {
                item.orphanedAt = new Date(now).toISOString();
                changed = true;
                continue;
            }
            const orphanedAt = Date.parse(item.orphanedAt);
            if (!Number.isFinite(orphanedAt) || now - orphanedAt < ORPHAN_GRACE_MS)
                continue;
            item.status = 'expired';
            item.expiredAt = new Date(now).toISOString();
            delete item.orphanedAt;
            delete item.snoozedUntil;
            delete item.mutedUntil;
            this.webhook.cancel(item.id);
            changed = true;
        }
        return changed;
    }
    find(id) {
        return this.items.find(item => item.id === id);
    }
    bumpRevision(reason = 'update') {
        this.revision = this.revision >= Number.MAX_SAFE_INTEGER ? 1 : this.revision + 1;
        this.events.publish(this.revision, reason);
    }
    queueSave(immediate = true) {
        return this.writePump.enqueue(immediate);
    }
    async ingestBackground(settlement) {
        const signal = signalFromBackgroundSettlement(settlement);
        if (this.items.some(item => item.id === signal.id))
            return;
        await this.ingest(signal);
    }
    onBackgroundProgress(sessionId, now, meaningful = true) {
        const session = this.sessions.get(sessionId);
        if (session === undefined || !session.running)
            return;
        session.lastEventAt = Math.max(session.lastEventAt, now);
        if (!meaningful)
            return;
        session.lastMeaningfulAt = Math.max(session.lastMeaningfulAt, now);
        if (!session.stalled)
            return;
        session.stalled = false;
        void this.ingest(signalFromStallRecovery({ id: sessionId }, now));
    }
    queueSuppressionSave() {
        const snapshot = [...this.suppressedReasons];
        this.suppressionSaveChain = this.suppressionSaveChain
            .then(() => this.suppressionStore.save(snapshot))
            .catch(error => this.logger.warn?.(`${PLUGIN_NAME}: notification suppression preferences could not be saved`, error));
        return this.suppressionSaveChain;
    }
}
function publicDecisionTrace(trace) {
    return {
        ...trace,
        matchedRules: [...trace.matchedRules],
        appliedScopes: [...trace.appliedScopes],
        suppressedBy: [...trace.suppressedBy],
        ...(trace.bundledWith === undefined ? {} : { bundledWith: { eventCount: trace.bundledWith.eventCount, reasonCodes: [...trace.bundledWith.reasonCodes] } }),
        authoritySummary: { strongest: trace.authoritySummary.strongest, counts: { ...trace.authoritySummary.counts } },
    };
}
function isSuppressibleReasonCode(value) {
    return SUPPRESSIBLE_REASON_CODES.includes(value);
}
function isFeedbackValue(value) {
    return value === 'useful' || value === 'not-relevant' || value === 'wrong-level' || value === 'already-resolved';
}
function asRecord(value) {
    return value !== null && typeof value === 'object' ? value : {};
}
export { PLUGIN_NAME, PLUGIN_VERSION };
