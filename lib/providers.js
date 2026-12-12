import { createHash } from 'node:crypto';
const structuredErrorToken = /^[A-Za-z][A-Za-z0-9_.-]{0,63}$/;
function safeErrorToken(value) {
    if (typeof value !== 'string')
        return undefined;
    const trimmed = value.trim();
    return structuredErrorToken.test(trimmed) ? trimmed : undefined;
}
/** Extract only structured error identifiers without touching raw error messages or tool payloads. */
export function extractStructuredErrorMeta(data) {
    const err = data.error !== null && typeof data.error === 'object' ? data.error : undefined;
    const message = data.message !== null && typeof data.message === 'object' ? data.message : undefined;
    const msgErr = message !== undefined && message.error !== null && typeof message.error === 'object'
        ? message.error
        : undefined;
    const errorCode = safeErrorToken(data.errorCode) ?? safeErrorToken(err?.code) ?? safeErrorToken(msgErr?.code);
    const errorName = safeErrorToken(data.errorName) ?? safeErrorToken(err?.name) ?? safeErrorToken(msgErr?.name);
    return {
        ...(errorCode === undefined ? {} : { errorCode }),
        ...(errorName === undefined ? {} : { errorName }),
    };
}
/** Read public outcome metadata without touching tool arguments or result blocks. */
export function toolResultFailed(data) {
    const message = data.message;
    if (message !== null && typeof message === 'object' && 'role' in message && message.role === 'tool'
        && 'isError' in message && typeof message.isError === 'boolean')
        return message.isError;
    return data.error !== undefined && data.error !== null;
}
/** Keep the failure identity independent from tools started in parallel or between failures. */
export function recordToolResult(state, data, name) {
    if (!toolResultFailed(data)) {
        state.toolFailures = 0;
        state.sameToolFailures = 0;
        delete state.lastFailedToolName;
        delete state.lastErrorCode;
        delete state.lastErrorName;
        return;
    }
    const meta = extractStructuredErrorMeta(data);
    state.toolFailures += 1;
    state.sameToolFailures = name !== undefined && name === state.lastFailedToolName ? state.sameToolFailures + 1 : 1;
    if (name === undefined)
        delete state.lastFailedToolName;
    else
        state.lastFailedToolName = name;
    if (meta.errorCode === undefined)
        delete state.lastErrorCode;
    else
        state.lastErrorCode = meta.errorCode;
    if (meta.errorName === undefined)
        delete state.lastErrorName;
    else
        state.lastErrorName = meta.errorName;
}
const approvalPattern = /approval|approve|ask[-_ ]?user|permission|confirm|clarif|question/i;
const explicitQuestionTool = /^ask[_-]user[_-]question$/i;
const longRunningToolPattern = /^(?:bash|shell|terminal|pwsh|powershell|python|node|npm|pnpm|yarn|cargo|make|gradle|mvn|git|web[_-]?(?:fetch|search)|browser|http|run[_-]?code|cua[_-]|document[_-])/i;
/** Classify only the public tool name; arguments and result content are never inspected. */
export function toolClassForName(name) {
    if (name === undefined || name.trim().length === 0)
        return 'unknown';
    return longRunningToolPattern.test(name.trim()) ? 'long-running' : 'ordinary';
}
/** Classify the tools still executing, rather than the most recently started one. */
export function toolClassForActiveTools(names) {
    const classes = [...names].map(toolClassForName);
    if (classes.includes('long-running'))
        return 'long-running';
    if (classes.length === 0 || classes.includes('unknown'))
        return 'unknown';
    return 'ordinary';
}
/** Read the public tool identity, never the model-facing result content. */
export function toolCallIdOf(data) {
    if (typeof data.callId === 'string')
        return data.callId;
    if (typeof data.toolCallId === 'string')
        return data.toolCallId;
    const message = data.message;
    if (message !== null && typeof message === 'object') {
        if ('source' in message && message.source !== null && typeof message.source === 'object'
            && 'kind' in message.source && message.source.kind === 'tool'
            && 'callId' in message.source && typeof message.source.callId === 'string')
            return message.source.callId;
        // Legacy public shape used before Session v2.
        if ('toolCallId' in message && typeof message.toolCallId === 'string')
            return message.toolCallId;
    }
    return typeof data.id === 'string' ? data.id : undefined;
}
/** Whether an event is a bounded, structured progress boundary for liveness. */
export function isMeaningfulSessionEvent(eventType, data = {}) {
    if (data.progress === true || data.meaningfulProgress === true)
        return true;
    if (data.progress === false || data.meaningfulProgress === false)
        return false;
    return eventType === 'turn/start'
        || eventType === 'turn/end'
        || eventType === 'tool/call'
        || eventType === 'tool/result'
        || eventType === 'approval/asked'
        || eventType === 'approval/decided'
        || eventType === 'user-questions/request'
        || eventType === 'user-questions/response'
        || eventType === 'user-questions/answered'
        || eventType === 'assistant/attempt'
        || eventType === 'assistant/message'
        || eventType === 'agent/error'
        || eventType === 'subagent/start'
        || eventType === 'subagent/end'
        || eventType === 'auto-resume/started'
        || eventType === 'auto-resume/resumed'
        || eventType === 'timeline/phase';
}
function shortHash(value) {
    return createHash('sha256').update(value).digest('hex').slice(0, 12);
}
function evidence(type, authority, ref, summary) {
    return { type, authority, ref, summary };
}
function signal(source, kind, session, event, facts, item, data = {}, severityHint, bundleKey) {
    const sessionId = session?.id;
    const task = sessionId === undefined ? undefined : {
        taskRef: metadataRef(`session:${sessionId}`),
        executionGeneration: metadataRef(`execution:${sessionId}:${facts?.executionStartSeq ?? facts?.startedAt ?? session?.header?.createdAt ?? 0}`),
        kind: session?.header?.origin === 'subagent' ? 'subagent' : session?.header?.isSeeded ? 'fork' : 'session',
        ...(session?.header?.origin === 'subagent' && session.header.parentSession !== undefined
            ? { parentTaskRef: metadataRef(`session:${session.header.parentSession}`) } : {}),
        ...(event?.seq === undefined ? {} : { sourceSeq: event.seq }),
    };
    const human = kind === 'HUMAN_QUESTION_PENDING' || kind === 'HUMAN_APPROVAL_REQUIRED';
    if (human && task !== undefined) {
        task.humanActionRef = humanActionRef(sessionId, kind, event?.data ?? {}, event?.seq);
        bundleKey = `${sessionId}:human:${task.humanActionRef}`;
    }
    const eventRef = event?.type ? `${event.type}:${event.seq ?? 'na'}` : kind;
    const id = `${kind.toLowerCase()}-${shortHash(`${sessionId ?? 'host'}:${eventRef}:${event?.time ?? Date.now()}`)}`;
    return {
        schemaVersion: 1,
        id,
        occurredAt: new Date(event?.time ?? Date.now()).toISOString(),
        source,
        kind,
        ...(sessionId ? { sessionId } : {}),
        ...(session?.header?.cwd ? { workspaceId: shortHash(session.header.cwd) } : {}),
        ...(severityHint !== undefined ? { severityHint } : {}),
        evidence: [item],
        dedupeKey: `${kind}:${sessionId ?? 'host'}:${task?.executionGeneration ?? 'host'}:${event?.type ?? 'probe'}:${String(data.toolName ?? '')}${(kind === 'HUMAN_QUESTION_PENDING' || kind === 'HUMAN_APPROVAL_REQUIRED') && event?.seq !== undefined ? `:${event.seq}` : ''}`,
        ...(bundleKey ? { bundleKey } : {}),
        ...(task === undefined ? {} : { task }),
        data: {
            ...data,
            ...(facts ? {
                activeSubagents: facts.activeSubagents,
                ...(facts.contextCompactions === undefined ? {} : { contextCompactions: facts.contextCompactions }),
                ...(facts.lastToolName === undefined ? {} : { lastToolName: facts.lastToolName }),
                ...(facts.toolFailures === undefined ? {} : { toolFailures: facts.toolFailures }),
            } : {}),
        },
    };
}
function turnEndReason(event) {
    const reason = event.data?.reason;
    if (typeof reason === 'string')
        return reason;
    if (reason !== null && typeof reason === 'object' && 'kind' in reason) {
        const kind = reason.kind;
        return typeof kind === 'string' ? kind : undefined;
    }
    return undefined;
}
export function signalsFromSessionEvent(session, event, facts) {
    if (event.ignorable === true)
        return [];
    const eventType = event.type;
    const data = event.data ?? {};
    const ref = `session-event:${eventType}`;
    const result = [];
    const toolName = typeof data.name === 'string' ? data.name : typeof data.toolName === 'string' ? data.toolName : 'unknown-tool';
    const humanMarker = `${eventType} ${toolName} ${typeof data.kind === 'string' ? data.kind : ''}`;
    const visibilityData = data.userViewing === true || data.dshVisible === true ? { userViewing: true } : {};
    if (eventType === 'turn/end') {
        const reason = turnEndReason(event);
        if (reason === 'completed') {
            const suspicious = data.completionSuspicious === true
                || data.unresolvedApproval === true
                || data.failedAcceptanceProbe === true
                || data.waitingHumanAcceptance === true
                || data.verificationPassed === false;
            if (suspicious) {
                result.push(signal('session', 'COMPLETION_SUSPICIOUS', session, event, facts, evidence('session-event', 'runtime', ref, 'DSH reported completion while a structured acceptance or human-needed condition remained unresolved.'), visibilityData, 2, `${session.id}:completion`));
            }
            else {
                const completion = signal('session', 'TASK_COMPLETED', session, event, facts, evidence('session-event', 'runtime', ref, 'DSH reported a normal turn completion.'), { ...visibilityData, backgroundJobs: facts.backgroundJobs ?? 0 }, 1);
                // Keep the child-derived identity for dedupe, but collect ordinary
                // short-lived child results at their parent's navigation target.
                const parentId = session.header?.origin === 'subagent' ? session.header.parentSession : undefined;
                result.push(parentId === undefined ? completion : {
                    ...completion,
                    sessionId: parentId,
                    bundleKey: `${parentId}:subagent-completion`,
                    data: { ...completion.data, childCompletion: true },
                });
            }
        }
        else if (reason === 'aborted' || reason === 'interrupted') {
            const terminal = data.reason;
            const origin = terminal !== null && typeof terminal === 'object' && 'reason' in terminal ? terminal.reason : undefined;
            const userCancelled = reason === 'aborted' && origin !== null && typeof origin === 'object' && 'kind' in origin && origin.kind === 'user';
            result.push(signal('session', 'TASK_ABORTED', session, event, facts, evidence('session-event', 'runtime', ref, userCancelled ? 'DSH reported that the user stopped this turn.' : `DSH reported a ${reason} turn.`), { ...visibilityData, ...(userCancelled ? { userCancelled: true } : {}) }, userCancelled ? 1 : 2, `${session.id}:human-needed`));
        }
        else if (reason === 'blocked') {
            result.push(signal('session', 'HUMAN_QUESTION_PENDING', session, event, facts, evidence('session-event', 'runtime', ref, 'DSH reported a blocked turn that may require human input.'), visibilityData, 2, `${session.id}:human-needed`));
        }
        else if (reason === 'error' || reason === 'max-tokens') {
            const parentId = session.header?.origin === 'subagent' ? session.header.parentSession : undefined;
            const bundle = parentId !== undefined ? `${parentId}:subagent-issues` : `${session.id}:failure`;
            result.push(signal('session', 'TASK_FAILED', session, event, facts, evidence('session-event', 'runtime', ref, `DSH reported a terminal turn reason: ${reason}.`), {
                ...visibilityData,
                ...(parentId !== undefined ? { parentSessionId: parentId } : {}),
            }, 2, bundle));
        }
    }
    // `approval/asked` is emitted by DSH immediately before its scoped
    // answerer waterfall waits for a decision. `approval/decided` is the
    // terminal audit event and must stay silent. The exact `ask_user_question`
    // tool is likewise a runtime-backed wait for an answer; approval-like tool
    // names remain a useful C2 heuristic until DSH supplies an authoritative
    // approval boundary for them.
    const authoritativeHumanWait = eventType === 'approval/asked'
        || data.humanNeeded === true
        || data.requiresApproval === true
        || (eventType === 'tool/call' && explicitQuestionTool.test(toolName))
        || eventType === 'user-questions/request';
    const heuristicHumanWait = eventType === 'tool/call' && approvalPattern.test(toolName);
    if (authoritativeHumanWait || heuristicHumanWait) {
        const question = /ask[-_ ]?user|question|clarif|human[-_ ]?input/i.test(humanMarker);
        const reasonCode = question ? 'HUMAN_QUESTION_PENDING' : 'HUMAN_APPROVAL_REQUIRED';
        const evidenceType = eventType === 'approval/asked' ? 'session-event' : 'tool-history';
        const evidenceAuthority = authoritativeHumanWait ? 'runtime' : 'heuristic';
        const evidenceSummary = authoritativeHumanWait
            ? 'DSH reported an active human interaction boundary and the session may be waiting for a decision.'
            : 'A tool boundary suggests that human input may be required.';
        result.push(signal('tool', reasonCode, session, event, facts, evidence(evidenceType, evidenceAuthority, ref, evidenceSummary), { ...visibilityData, toolName }, authoritativeHumanWait ? 3 : 2, `${session.id}:human-needed`));
    }
    const failureCount = facts.sameToolFailures ?? facts.toolFailures;
    if (eventType === 'tool/result' && toolResultFailed(data) && failureCount >= 3) {
        const errMeta = extractStructuredErrorMeta(data);
        const parentId = session.header?.origin === 'subagent' ? session.header.parentSession : undefined;
        const bundle = parentId !== undefined ? `${parentId}:subagent-issues` : `${session.id}:tool-failure-loop`;
        result.push(signal('tool', 'TOOL_FAILURE_LOOP', session, event, facts, evidence('tool-history', 'derived', ref, 'The same tool has produced repeated structured failures.'), {
            ...visibilityData,
            failureCount,
            toolName: facts.lastFailedToolName ?? facts.lastToolName ?? toolName,
            ...(parentId !== undefined ? { parentSessionId: parentId } : {}),
            ...(errMeta.errorCode === undefined ? {} : { errorCode: errMeta.errorCode }),
            ...(errMeta.errorName === undefined ? {} : { errorName: errMeta.errorName }),
        }, 2, bundle));
    }
    if (eventType === 'team/task-failed' || eventType === 'team/task-blocked') {
        const blocked = eventType === 'team/task-blocked';
        result.push(signal('subagent', blocked ? 'NO_MEANINGFUL_PROGRESS' : 'TASK_FAILED', session, event, facts, evidence('session-event', 'runtime', ref, blocked
            ? 'DSH agent team reported a blocked shared task.'
            : 'DSH agent team reported a failed shared task.'), visibilityData, 2, `${session.id}:team`));
    }
    const contextMarker = `${eventType} ${typeof data.kind === 'string' ? data.kind : ''}`;
    if (/compaction|context[-_/]?(pressure|overflow)|token[-_/]?limit/i.test(contextMarker)) {
        const pressure = /pressure|overflow|token[-_/]?limit/i.test(contextMarker)
            || ((facts.contextCompactions ?? 0) >= 2 && /compaction/i.test(contextMarker));
        result.push(signal('session', pressure ? 'CONTEXT_PRESSURE' : 'COMPACTION_OCCURRED', session, event, facts, evidence('session-event', 'runtime', ref, 'DSH reported a context lifecycle event.'), visibilityData, pressure ? 2 : 1, `${session.id}:context`));
    }
    if (data.healthy !== true && (data.progress === false || data.meaningfulProgress === false || /no[-_/]?progress|stuck|idle/i.test(eventType))) {
        result.push(signal('session', 'NO_MEANINGFUL_PROGRESS', session, event, facts, evidence('runtime-probe', 'derived', ref, 'The session reported no meaningful progress during an active run.'), visibilityData, 2, `${session.id}:progress`));
    }
    return result;
}
function metadataRef(value) {
    return createHash('sha256').update(value).digest('hex').slice(0, 16);
}
export function humanActionRef(sessionId, kind, data, seq) {
    const identity = kind === 'HUMAN_APPROVAL_REQUIRED' && typeof data.id === 'string' ? data.id
        : toolCallIdOf(data) ?? data.requestId ?? seq ?? 'snapshot';
    return metadataRef(`${sessionId}:${kind}:${identity}`);
}
/**
 * Recreate a Human Needed observation from an authoritative startup snapshot.
 * The event sequence remains an opaque evidence join key; no event payload is
 * copied into the signal or its persistence path.
 */
export function signalFromAuthoritativeHumanWait(session, reason, eventSeq, occurredAt = Date.now(), identity) {
    const kind = reason === 'approval' ? 'HUMAN_APPROVAL_REQUIRED' : 'HUMAN_QUESTION_PENDING';
    const eventRef = `authoritative-human-wait:${eventSeq ?? 'snapshot'}`;
    const result = signal('session', kind, session, { type: eventRef, ...(eventSeq === undefined ? {} : { seq: eventSeq }), time: occurredAt }, identity?.executionStartSeq === undefined ? undefined : { toolFailures: 0, activeSubagents: 0,
        startedAt: occurredAt, lastEventAt: occurredAt, executionStartSeq: identity.executionStartSeq }, evidence('session-event', 'runtime', eventRef, 'DSH authoritative session history reports an unresolved human interaction boundary.'), {}, 3, `${session.id}:human-needed`);
    if (identity && result.task) {
        result.task.humanActionRef = identity.humanActionRef;
        result.bundleKey = `${session.id}:human:${identity.humanActionRef}`;
    }
    return result;
}
export function signalFromAgentError(payload) {
    const sessionId = payload.agent?.id;
    const errMeta = extractStructuredErrorMeta(payload);
    return signal('agent', 'TASK_FAILED', sessionId ? { id: sessionId } : undefined, undefined, undefined, evidence('runtime-probe', 'runtime', 'agent/error', 'DSH reported an agent error.'), {
        turn: payload.turn ?? -1,
        step: payload.step ?? -1,
        ...(errMeta.errorCode === undefined ? {} : { errorCode: errMeta.errorCode }),
        ...(errMeta.errorName === undefined ? {} : { errorName: errMeta.errorName }),
    }, 2, sessionId ? `${sessionId}:failure` : 'host:failure');
}
export function signalFromSubagentPressure(activeSubagents, threshold, now = Date.now()) {
    return signal('subagent', 'SUBAGENT_PRESSURE', undefined, { type: 'subagent/active', time: now }, undefined, evidence('subagent-state', 'runtime', `active:${threshold}`, `Active subagent count crossed the configured threshold (${threshold}).`), { activeSubagents, threshold }, threshold >= 24 ? 3 : threshold >= 12 ? 2 : 1, `host:subagent-pressure:${threshold}`);
}
export function signalFromHostProbe(ok, detail, now = Date.now(), outageId) {
    if (ok)
        return undefined;
    return signal('host', 'HOST_UNREACHABLE', undefined, { type: 'host/probe', time: now }, undefined, evidence('http-probe', 'host', `webserver/probe:${outageId ?? 'legacy'}`, detail), outageId === undefined ? {} : { outageId }, 3, outageId === undefined ? 'host:unreachable' : `host:unreachable:${outageId}`);
}
export function signalFromStall(session, facts, thresholdMs, now = Date.now()) {
    if (facts.turnState === 'terminal' || facts.turnState === 'unknown')
        return undefined;
    if (facts.waitingForHuman === true)
        return undefined;
    const lastMeaningfulAt = facts.lastMeaningfulAt ?? facts.lastEventAt;
    const meaningfulIdleMs = Math.max(0, now - lastMeaningfulAt);
    // A known long-running tool gets a scoped grace period. It is not exempt
    // forever: if it remains silent beyond the extended window, emit a C2
    // inspection hint with the same privacy-safe evidence shape.
    const effectiveThreshold = (facts.backgroundJobs ?? 0) > 0
        || (facts.activeToolCount !== undefined && facts.activeToolCount > 0 && facts.toolClass === 'long-running')
        ? thresholdMs * 2 : thresholdMs;
    if (meaningfulIdleMs < effectiveThreshold)
        return undefined;
    const summary = facts.postBackgroundHang === true
        ? 'Background jobs finished, but the running session produced no follow-up progress within the liveness window.'
        : facts.activeToolCount !== undefined && facts.activeToolCount > 0
            ? 'A running DSH turn has not reported meaningful progress within the tool-aware liveness window.'
            : 'No meaningful DSH session progress arrived within the configured liveness window.';
    return signal('host', 'HOST_SUSPECTED_STALL', session, { type: 'host/stall', time: now }, facts, evidence('runtime-probe', 'runtime', 'session/heartbeat', summary), {
        idleMs: meaningfulIdleMs,
        ...(facts.activeToolCount === undefined ? {} : { activeToolCount: facts.activeToolCount }),
        ...(facts.toolClass === undefined ? {} : { toolClass: facts.toolClass }),
        ...(facts.postBackgroundHang === true ? { postBackgroundHang: true } : {}),
    }, 2, `${session.id}:stall`);
}
export function signalFromSpinLoop(session, detection, event, facts) {
    const parentId = session.header?.origin === 'subagent' ? session.header.parentSession : undefined;
    return signal('tool', 'TOOL_SPIN_LOOP', session, event ?? { type: 'tool/spin-loop', time: Date.now() }, facts, evidence('tool-history', 'derived', `tool/spin:${detection.pattern}`, `Repeated ${detection.pattern} tool-name pattern (${detection.cycleLength} calls) without a turn or human boundary.`), {
        toolName: detection.toolName,
        cycleLength: detection.cycleLength,
        pattern: detection.pattern,
        ...(parentId !== undefined ? { parentSessionId: parentId } : {}),
    }, 2, parentId !== undefined ? `${parentId}:subagent-issues` : `${session.id}:tool-spin-loop`);
}
export function signalFromCompactionChurn(session, compactionCount, event, facts) {
    return signal('session', 'COMPACTION_CHURN', session, event ?? { type: 'context/compaction-churn', time: Date.now() }, facts, evidence('session-event', 'derived', 'context/compaction-churn', `Context compacted ${compactionCount} times within 10 minutes without turn completion.`), { contextCompactions: compactionCount }, 2, `${session.id}:compaction-churn`);
}
export function signalFromStallRecovery(session, now = Date.now()) {
    return signal('host', 'HOST_STALL_RECOVERED', session, { type: 'host/recovered', time: now }, undefined, evidence('runtime-probe', 'runtime', 'session/heartbeat', 'A new DSH session event arrived after a suspected stall.'), {}, 1, `${session.id}:stall`);
}
export function signalFromHostRecovery(outageId, now = Date.now()) {
    return signal('host', 'HOST_STALL_RECOVERED', undefined, { type: 'host/recovered', time: now }, undefined, evidence('http-probe', 'host', `webserver/probe:${outageId ?? 'legacy'}`, 'The local DSH WebServer responded after a failed probe.'), outageId === undefined ? {} : { outageId }, 1, outageId === undefined ? 'host:unreachable' : `host:unreachable:${outageId}`);
}
