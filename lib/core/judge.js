import { ATTENTION_POLICY_VERSION, ATTENTION_PROTOCOL_VERSION } from '../types.js';
const c2Reasons = new Set([
    'HUMAN_APPROVAL_REQUIRED',
    'HUMAN_QUESTION_PENDING',
    'HOST_SUSPECTED_STALL',
    'TOOL_FAILURE_LOOP',
    'TOOL_SPIN_LOOP',
    'COMPACTION_CHURN',
    'NO_MEANINGFUL_PROGRESS',
    'SUBAGENT_PRESSURE',
    'CONTEXT_PRESSURE',
    'TASK_FAILED',
    'TASK_ABORTED',
    'COMPLETION_SUSPICIOUS',
]);
function levelFor(signal) {
    const matchedRules = [];
    const authoritative = signal.evidence.some(item => item.authority === 'host' || item.authority === 'runtime');
    let level;
    if (signal.data.healthy === true) {
        matchedRules.push('signal.healthy-c0');
        level = 'C0';
    }
    else if (signal.kind === 'HOST_UNREACHABLE') {
        matchedRules.push('host.connection-c2');
        level = 'C2';
    }
    else if (signal.kind === 'SUBAGENT_PRESSURE') {
        matchedRules.push('subagent.pressure-threshold');
        // A count proves pressure, not an urgent blocking condition.
        level = signal.severityHint !== undefined && signal.severityHint >= 2 ? 'C2' : 'C1';
    }
    else if (signal.kind === 'HUMAN_APPROVAL_REQUIRED' && authoritative && signal.severityHint === 3) {
        matchedRules.push('human.approval-authoritative-c3');
        level = 'C3';
    }
    else if (signal.kind === 'HUMAN_QUESTION_PENDING' && authoritative && signal.data.questionState === 'continued') {
        matchedRules.push('human.question-continued-c1');
        level = 'C1';
    }
    else if (signal.kind === 'HUMAN_QUESTION_PENDING' && authoritative && signal.severityHint === 3) {
        matchedRules.push('human.question-blocking-c3');
        level = 'C3';
    }
    else if (signal.kind === 'TASK_ABORTED' && authoritative && signal.data.userCancelled === true) {
        matchedRules.push('task.user-cancelled-c1');
        level = 'C1';
    }
    else if (signal.data.userViewing === true && signal.severityHint !== 0) {
        matchedRules.push('context.user-viewing-downgrade');
        level = 'C1';
    }
    else if (c2Reasons.has(signal.kind)) {
        matchedRules.push('reason.default-c2');
        level = 'C2';
    }
    else if (signal.kind === 'TASK_COMPLETED' || signal.kind === 'COMPACTION_OCCURRED') {
        matchedRules.push('reason.status-c1');
        level = 'C1';
    }
    else {
        matchedRules.push(signal.severityHint === 0 ? 'severity.zero-c0' : 'severity.default-c1');
        level = signal.severityHint === 0 ? 'C0' : 'C1';
    }
    // This is the final safety boundary. No provider-specific branch, severity
    // hint, or resource count may manufacture a C3 without Host/Runtime fact.
    if (level === 'C3' && !authoritative) {
        matchedRules.push('authority.guard-c3-to-c2');
        level = 'C2';
    }
    return { level, matchedRules };
}
function actionFor(level) {
    switch (level) {
        case 'C0': return 'IGNORE';
        case 'C1': return 'INBOX';
        case 'C2': return 'INTERRUPT';
        case 'C3': return 'ESCALATE';
    }
}
function confidenceFor(signal, level) {
    const authoritative = signal.evidence.some(item => item.authority === 'host' || item.authority === 'runtime');
    if (level === 'C3')
        return authoritative ? 0.98 : 0.78;
    if (authoritative)
        return 0.94;
    if (signal.evidence.some(item => item.authority === 'derived'))
        return 0.82;
    return 0.68;
}
function suggestionFor(reason) {
    switch (reason) {
        case 'HUMAN_APPROVAL_REQUIRED': return 'Review the pending approval in DSH and approve or reject it.';
        case 'HUMAN_QUESTION_PENDING': return 'Answer the pending question in DSH when you are ready.';
        case 'HOST_UNREACHABLE': return 'Check the DSH host and browser connection before continuing.';
        case 'HOST_SUSPECTED_STALL': return 'Inspect the session before deciding whether to resume or stop it.';
        case 'TOOL_FAILURE_LOOP': return 'Review the repeated tool failure and adjust the task or environment.';
        case 'TOOL_SPIN_LOOP': return 'Inspect the session for a zero-progress repetitive tool loop before it burns more tokens.';
        case 'COMPACTION_CHURN': return 'Context is compacting repeatedly without progress; consider summarizing or starting a fresh session.';
        case 'NO_MEANINGFUL_PROGRESS': return 'Review the session and decide whether the task needs adjustment.';
        case 'SUBAGENT_PRESSURE': return 'Review active subagents and their budgets; no automatic cancellation is performed.';
        case 'CONTEXT_PRESSURE': return 'Review the context state and consider a concise continuation.';
        case 'COMPLETION_SUSPICIOUS': return 'Check the final evidence before accepting the task as complete.';
        case 'TASK_FAILED': return 'Inspect the failure evidence and decide whether to retry.';
        case 'TASK_ABORTED': return 'Confirm whether the aborted task should be resumed.';
        case 'HOST_STALL_RECOVERED': return 'The session is producing events again; review the recovered item if the interruption was unexpected.';
        default: return undefined;
    }
}
function messageKeyFor(reason) {
    return `item.reason.${reason}`;
}
function suggestionKeyFor(reason) {
    return `item.suggestion.${reason}`;
}
const SAFE_TOOL_TOKEN = /^[A-Za-z][A-Za-z0-9_.:/-]{0,63}$/;
const CLOSED_REASON_WHY = {
    HUMAN_APPROVAL_REQUIRED: 'DSH reported an active approval request waiting for a decision.',
    HUMAN_QUESTION_PENDING: 'DSH reported an open user question waiting for an answer.',
    HOST_UNREACHABLE: 'The local DSH host probe failed to confirm availability.',
    HOST_SUSPECTED_STALL: 'No meaningful DSH session progress arrived within the configured liveness window.',
    TOOL_FAILURE_LOOP: 'The same tool produced repeated structured failures.',
    TOOL_SPIN_LOOP: 'A repetitive tool-name cycle occurred without a turn or human boundary.',
    COMPACTION_CHURN: 'Context compacted repeatedly within the rolling window without turn completion.',
    NO_MEANINGFUL_PROGRESS: 'The session reported no meaningful progress during an active run.',
    SUBAGENT_PRESSURE: 'Active subagent pressure crossed the configured threshold.',
    CONTEXT_PRESSURE: 'DSH reported elevated context pressure.',
    COMPACTION_OCCURRED: 'DSH reported a context compaction event; recorded for status visibility.',
    TASK_COMPLETED: 'The session reported a normal turn completion.',
    TASK_FAILED: 'DSH reported a terminal task failure.',
    TASK_ABORTED: 'DSH reported that the turn stopped before completion.',
    COMPLETION_SUSPICIOUS: 'DSH reported completion while a structured check remained unresolved.',
    HOST_STALL_RECOVERED: 'A new DSH session event or host response arrived after an interruption.',
};
function closedWhyFor(signal, userCancelled) {
    if (userCancelled)
        return 'DSH reported that the user cancelled this turn.';
    if (signal.data.backgroundJob === true) {
        return signal.kind === 'TASK_FAILED'
            ? 'DSH reported that a background job failed.'
            : 'DSH reported that a background job completed.';
    }
    if (signal.kind === 'HUMAN_QUESTION_PENDING' && signal.data.questionState === 'continued') {
        return 'DSH reported a non-blocking user question that remained open while the turn continued.';
    }
    if (signal.kind === 'SUBAGENT_PRESSURE') {
        return `Active subagent pressure crossed the configured ${typeof signal.data.threshold === 'number' ? signal.data.threshold : 'standard'} threshold.`;
    }
    if (signal.kind === 'HOST_SUSPECTED_STALL' && signal.data.postBackgroundHang === true) {
        return 'Background jobs finished, but the running session produced no follow-up progress within the liveness window.';
    }
    if (signal.source === 'external') {
        return `An external plugin reported ${signal.kind} with derived authority.`;
    }
    return CLOSED_REASON_WHY[signal.kind] ?? 'A DeepCanary provider observed an attention-worthy runtime fact.';
}
function messageParamsFor(signal) {
    const params = {};
    for (const key of ['threshold', 'failureCount', 'activeSubagents', 'idleMs', 'contextCompactions', 'backgroundJobs', 'cycleLength', 'runMinutes']) {
        const value = signal.data[key];
        if (typeof value === 'number' && Number.isFinite(value))
            params[key] = value;
    }
    const idleMs = signal.data.idleMs;
    if (typeof idleMs === 'number' && Number.isFinite(idleMs)) {
        params.idleMinutes = Math.max(1, Math.round(idleMs / 60_000));
    }
    const toolName = signal.data.toolName;
    if (typeof toolName === 'string') {
        const trimmed = toolName.trim();
        if (SAFE_TOOL_TOKEN.test(trimmed))
            params.toolName = trimmed;
    }
    return Object.keys(params).length > 0 ? params : undefined;
}
function authoritySummary(signal) {
    const counts = { host: 0, runtime: 0, derived: 0, heuristic: 0 };
    for (const evidence of signal.evidence)
        counts[evidence.authority] += 1;
    const strongest = counts.host > 0
        ? 'host'
        : counts.runtime > 0
            ? 'runtime'
            : counts.derived > 0
                ? 'derived'
                : 'heuristic';
    return { strongest, counts };
}
export function judgeSignal(signal) {
    const classification = levelFor(signal);
    const level = classification.level;
    const userCancelled = classification.matchedRules.includes('task.user-cancelled-c1');
    const suggestedAction = userCancelled ? undefined : suggestionFor(signal.kind);
    const messageParams = messageParamsFor(signal);
    const why = closedWhyFor(signal, userCancelled);
    const action = actionFor(level);
    const decisionTrace = {
        schemaVersion: 1,
        policyVersion: ATTENTION_POLICY_VERSION,
        verdictId: signal.id,
        matchedRules: classification.matchedRules,
        appliedScopes: ['global'],
        suppressedBy: [],
        authoritySummary: authoritySummary(signal),
        finalLevel: level,
        finalAction: action,
        ...(signal.kind === 'HOST_STALL_RECOVERED' ? { recoveryRule: 'recovery.host-stall-closes-root-cause' } : {}),
    };
    return {
        schemaVersion: ATTENTION_PROTOCOL_VERSION,
        eventId: signal.id,
        level,
        action,
        confidence: confidenceFor(signal, level),
        reasonCode: signal.kind,
        messageKey: userCancelled ? 'item.reason.TASK_CANCELLED_BY_USER'
            : signal.data.backgroundJob === true && (signal.kind === 'TASK_COMPLETED' || signal.kind === 'TASK_FAILED')
                ? `item.reason.BACKGROUND_${signal.kind}${signal.data.catchup === true ? '_CATCHUP' : ''}`
                : signal.kind === 'TASK_COMPLETED' && typeof signal.data.backgroundJobs === 'number' && signal.data.backgroundJobs > 0
                    ? 'item.reason.TURN_COMPLETED_BACKGROUND'
                    : signal.kind === 'HUMAN_QUESTION_PENDING' && signal.data.questionState === 'continued'
                        ? 'item.reason.HUMAN_QUESTION_CONTINUED'
                        : signal.kind === 'TASK_COMPLETED' && signal.data.milestone === true
                            ? 'item.reason.LONG_TASK_COMPLETED'
                            : signal.kind === 'TASK_COMPLETED' && signal.data.childCompletion === true
                                ? 'item.reason.SUBTASK_COMPLETED' : messageKeyFor(signal.kind),
        ...(messageParams === undefined ? {} : { messageParams }),
        ...(suggestedAction === undefined ? {} : { suggestionKey: suggestionKeyFor(signal.kind) }),
        policyVersion: ATTENTION_POLICY_VERSION,
        why,
        ...(suggestedAction === undefined ? {} : { suggestedAction }),
        evidence: signal.evidence,
        decisionTrace,
    };
}
