import { isValidTimeZone } from '../core/time.js';
const dryRunReasons = new Set([
    'HUMAN_APPROVAL_REQUIRED',
    'HUMAN_QUESTION_PENDING',
    'HOST_UNREACHABLE',
    'HOST_SUSPECTED_STALL',
    'TOOL_FAILURE_LOOP',
    'NO_MEANINGFUL_PROGRESS',
    'SUBAGENT_PRESSURE',
    'CONTEXT_PRESSURE',
    'COMPACTION_OCCURRED',
    'TASK_COMPLETED',
    'TASK_FAILED',
    'TASK_ABORTED',
    'COMPLETION_SUSPICIOUS',
    'HOST_STALL_RECOVERED',
]);
const dryRunAuthorities = new Set(['host', 'runtime', 'derived', 'heuristic']);
export function normalizeDryRunRequest(input) {
    if (input === null || typeof input !== 'object' || input.signal === null || typeof input.signal !== 'object') {
        throw new TypeError('dry-run.signal is required');
    }
    const candidate = input.candidate;
    if (candidate !== undefined && (candidate === null || typeof candidate !== 'object')) {
        throw new TypeError('dry-run.candidate must be an object');
    }
    const raw = input.signal;
    if (!dryRunReasons.has(raw.kind))
        throw new TypeError('dry-run.signal.kind is unsupported');
    if (!dryRunAuthorities.has(raw.authority))
        throw new TypeError('dry-run.signal.authority is unsupported');
    if (raw.severityHint !== undefined && (!Number.isSafeInteger(raw.severityHint) || raw.severityHint < 0 || raw.severityHint > 3)) {
        throw new TypeError('dry-run.signal.severityHint must be 0-3');
    }
    if (raw.id !== undefined && (typeof raw.id !== 'string' || raw.id.length === 0 || raw.id.length > 128 || /[\u0000-\u001f]/.test(raw.id))) {
        throw new TypeError('dry-run.signal.id must be a printable string of 1-128 characters');
    }
    for (const key of ['healthy', 'userViewing']) {
        const value = raw[key];
        if (value !== undefined && typeof value !== 'boolean')
            throw new TypeError(`dry-run.signal.${key} must be boolean`);
    }
    const scalarKeys = ['threshold', 'failureCount', 'activeSubagents', 'idleMs'];
    for (const key of scalarKeys) {
        const value = raw[key];
        if (value !== undefined && (typeof value !== 'number' || !Number.isFinite(value) || value < 0)) {
            throw new TypeError(`dry-run.signal.${key} must be a finite non-negative number`);
        }
    }
    let normalizedCandidate;
    if (candidate !== undefined) {
        const candidateRecord = candidate;
        for (const key of Object.keys(candidateRecord)) {
            if (key !== 'notificationLevel' && key !== 'quietHours')
                throw new TypeError(`unsupported dry-run candidate setting: ${key}`);
        }
        if (candidateRecord.notificationLevel !== undefined && candidateRecord.notificationLevel !== 'C1' && candidateRecord.notificationLevel !== 'C2' && candidateRecord.notificationLevel !== 'C3') {
            throw new TypeError('dry-run candidate notificationLevel must be C1, C2, or C3');
        }
        if (candidateRecord.quietHours !== undefined) {
            const quietHours = candidateRecord.quietHours;
            if (quietHours === null || typeof quietHours !== 'object')
                throw new TypeError('dry-run candidate quietHours must be an object');
            const quietRecord = quietHours;
            for (const key of Object.keys(quietRecord)) {
                if (!['enabled', 'start', 'end', 'timeZone'].includes(key)) {
                    throw new TypeError(`unsupported dry-run quiet-hours setting: ${key}`);
                }
            }
            if (quietRecord.enabled !== undefined && typeof quietRecord.enabled !== 'boolean') {
                throw new TypeError('dry-run candidate quietHours.enabled must be boolean');
            }
            for (const key of ['start', 'end']) {
                const value = quietRecord[key];
                if (value !== undefined && (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value))) {
                    throw new TypeError(`dry-run candidate quietHours.${key} must use HH:MM format`);
                }
            }
            if (quietRecord.timeZone !== undefined && (typeof quietRecord.timeZone !== 'string' || !isValidTimeZone(quietRecord.timeZone))) {
                throw new TypeError('dry-run candidate quietHours.timeZone must be a valid IANA time zone');
            }
            normalizedCandidate = {
                ...(candidateRecord.notificationLevel === undefined ? {} : { notificationLevel: candidateRecord.notificationLevel }),
                quietHours: {
                    ...(quietRecord.enabled === undefined ? {} : { enabled: quietRecord.enabled }),
                    ...(quietRecord.start === undefined ? {} : { start: quietRecord.start }),
                    ...(quietRecord.end === undefined ? {} : { end: quietRecord.end }),
                    ...(quietRecord.timeZone === undefined ? {} : { timeZone: quietRecord.timeZone }),
                },
            };
        }
        else if (candidateRecord.notificationLevel !== undefined) {
            normalizedCandidate = { notificationLevel: candidateRecord.notificationLevel };
        }
        else {
            normalizedCandidate = {};
        }
    }
    return {
        signal: {
            ...(raw.id === undefined ? {} : { id: raw.id }),
            kind: raw.kind,
            authority: raw.authority,
            ...(raw.severityHint === undefined ? {} : { severityHint: raw.severityHint }),
            ...(raw.healthy === undefined ? {} : { healthy: raw.healthy }),
            ...(raw.userViewing === undefined ? {} : { userViewing: raw.userViewing }),
            ...(raw.threshold === undefined ? {} : { threshold: raw.threshold }),
            ...(raw.failureCount === undefined ? {} : { failureCount: raw.failureCount }),
            ...(raw.activeSubagents === undefined ? {} : { activeSubagents: raw.activeSubagents }),
            ...(raw.idleMs === undefined ? {} : { idleMs: raw.idleMs }),
        },
        ...(normalizedCandidate === undefined ? {} : { candidate: normalizedCandidate }),
    };
}
export function buildDryRunSignal(input, now) {
    const data = {};
    for (const key of ['healthy', 'userViewing', 'threshold', 'failureCount', 'activeSubagents', 'idleMs']) {
        const value = input[key];
        if (value !== undefined)
            data[key] = value;
    }
    const source = input.kind === 'SUBAGENT_PRESSURE'
        ? 'subagent'
        : input.kind.startsWith('HOST_')
            ? 'host'
            : input.kind === 'TOOL_FAILURE_LOOP'
                ? 'tool'
                : 'session';
    return {
        schemaVersion: 1,
        id: input.id ?? 'dry-run-event',
        occurredAt: new Date(now).toISOString(),
        source,
        kind: input.kind,
        ...(input.severityHint === undefined ? {} : { severityHint: input.severityHint }),
        evidence: [{
                type: input.authority === 'host' ? 'http-probe' : input.authority === 'runtime' ? 'runtime-probe' : 'model-judgment',
                authority: input.authority,
                ref: 'dry-run',
                summary: `Structured ${input.kind} signal with ${input.authority} evidence.`,
            }],
        data,
    };
}
