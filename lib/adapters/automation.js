import { createHash } from 'node:crypto';
const hash = (value) => createHash('sha256').update(value).digest('hex').slice(0, 16);
const record = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const id = (value) => typeof value === 'string' && value.length > 0 && value.length <= 256 && !/[\u0000-\u001f\u007f]/.test(value);
const ref = (value) => typeof value === 'string' && /^[a-f0-9]{16}$/.test(value);
const time = (value) => typeof value === 'string' && Number.isFinite(Date.parse(value));
/** Select receipt metadata from public catalog; never copy title, prompt or failure text. */
export function selectAutomationDelivery(value) {
    if (!record(value) || !id(value.id) || !record(value.lastDelivery))
        return undefined;
    const delivery = value.lastDelivery;
    const target = delivery.targetSessionId ?? value.sessionId;
    if (!id(target) || !id(delivery.messageId) || !time(delivery.scheduledAt) || !time(delivery.deliveredAt))
        return undefined;
    const runRef = hash(`schedule:${value.id}:${delivery.scheduledAt}:${target}:${delivery.messageId}`);
    return {
        runRef,
        scheduleRef: hash(value.id),
        executionGeneration: runRef,
        sessionId: target,
        messageRef: hash(delivery.messageId),
        scheduledAt: delivery.scheduledAt,
        deliveredAt: delivery.deliveredAt,
        phase: 'delivered',
    };
}
export function isAutomationRun(value) {
    if (!record(value))
        return false;
    return ref(value.runRef) && ref(value.scheduleRef) && ref(value.executionGeneration) && id(value.sessionId)
        && ref(value.messageRef) && time(value.scheduledAt) && time(value.deliveredAt)
        && ['delivered', 'running', 'completed', 'failed', 'aborted', 'unknown'].includes(String(value.phase))
        && ['triggerSeq', 'lastSeq', 'turn'].every(key => value[key] === undefined || (Number.isSafeInteger(value[key]) && value[key] >= 0))
        && Object.keys(value).every(key => ['runRef', 'scheduleRef', 'executionGeneration', 'sessionId', 'messageRef', 'scheduledAt', 'deliveredAt', 'phase', 'triggerSeq', 'lastSeq', 'turn'].includes(key));
}
export class AutomationTracker {
    runs = new Map();
    bySession = new Map();
    limited = false;
    restore(values) {
        this.runs.clear();
        this.bySession.clear();
        for (const run of values.filter(isAutomationRun).slice(-256)) {
            this.insertRun({ ...run });
        }
    }
    snapshot() {
        return [...this.runs.values()].map(run => ({ ...run }));
    }
    /** Fast O(1) lookup used by live session/event listeners to skip unrelated sessions. */
    hasActiveRunsForSession(sessionId) {
        const refs = this.bySession.get(sessionId);
        if (refs === undefined || refs.size === 0)
            return false;
        for (const runRef of refs) {
            const run = this.runs.get(runRef);
            if (run !== undefined && (run.phase === 'delivered' || run.phase === 'running'))
                return true;
        }
        return false;
    }
    observeCatalog(values) {
        let changed = false;
        for (const value of values) {
            const run = selectAutomationDelivery(value);
            if (!run || this.runs.has(run.runRef))
                continue;
            if (this.runs.size >= 256) {
                const settled = [...this.runs.values()].find(item => item.phase !== 'running' && item.phase !== 'delivered');
                if (settled)
                    this.deleteRun(settled);
                else {
                    this.limited = true;
                    continue;
                }
            }
            this.insertRun(run);
            changed = true;
        }
        return changed;
    }
    observeSession(sessionId, events) {
        const refs = this.bySession.get(sessionId);
        if (refs === undefined || refs.size === 0)
            return false;
        let changed = false;
        for (const runRef of refs) {
            const run = this.runs.get(runRef);
            if (run === undefined || (run.phase !== 'delivered' && run.phase !== 'running'))
                continue;
            let turn;
            for (const value of events) {
                if (!record(value) || !Number.isSafeInteger(value.seq) || !record(value.data))
                    continue;
                const seq = value.seq;
                const data = value.data;
                if (value.type === 'turn/start' && Number.isSafeInteger(data.turn)) {
                    turn = data.turn;
                    if (run.triggerSeq !== undefined && seq > (run.lastSeq ?? run.triggerSeq) && run.turn !== undefined && turn !== run.turn) {
                        run.phase = 'unknown';
                        changed = true;
                        break;
                    }
                }
                if (value.type === 'user/message' && id(data.id) && hash(data.id) === run.messageRef && run.triggerSeq === undefined) {
                    run.triggerSeq = seq;
                    if (turn !== undefined)
                        run.turn = turn;
                    run.phase = 'running';
                    changed = true;
                }
                if (run.triggerSeq === undefined || seq <= run.triggerSeq || seq <= (run.lastSeq ?? -1))
                    continue;
                if (value.type === 'turn/end' && run.turn !== undefined && data.turn === run.turn) {
                    const reason = record(data.reason) ? data.reason.kind : data.reason;
                    if (reason === 'completed') {
                        run.phase = 'completed';
                        changed = true;
                    }
                    else if (reason === 'error' || reason === 'max-tokens') {
                        run.phase = 'failed';
                        changed = true;
                    }
                    else if (reason === 'aborted' || reason === 'interrupted') {
                        run.phase = 'aborted';
                        changed = true;
                    }
                }
                if (run.lastSeq !== seq) {
                    run.lastSeq = seq;
                    changed = true;
                }
            }
        }
        return changed;
    }
    taskForEvent(sessionId, seq) {
        const refs = this.bySession.get(sessionId);
        if (refs === undefined || refs.size === 0)
            return undefined;
        const matched = [...refs]
            .reverse()
            .map(runRef => this.runs.get(runRef))
            .find(run => run !== undefined && run.triggerSeq !== undefined
            && run.triggerSeq <= seq && (run.phase === 'running' || (run.lastSeq !== undefined && run.lastSeq >= seq)));
        return matched ? {
            taskRef: hash(`session:${sessionId}`),
            kind: 'automation',
            executionGeneration: matched.executionGeneration,
            runRef: matched.runRef,
            sourceSeq: seq,
        } : undefined;
    }
    contextualize(signal, seq) {
        const task = signal.sessionId === undefined ? undefined : this.taskForEvent(signal.sessionId, seq);
        return task === undefined ? signal : {
            ...signal,
            task: { ...signal.task, ...task },
            dedupeKey: `${signal.dedupeKey ?? signal.id}:${task.runRef}`,
        };
    }
    insertRun(run) {
        this.runs.set(run.runRef, run);
        let set = this.bySession.get(run.sessionId);
        if (set === undefined) {
            set = new Set();
            this.bySession.set(run.sessionId, set);
        }
        set.add(run.runRef);
    }
    deleteRun(run) {
        this.runs.delete(run.runRef);
        const set = this.bySession.get(run.sessionId);
        if (set !== undefined) {
            set.delete(run.runRef);
            if (set.size === 0)
                this.bySession.delete(run.sessionId);
        }
    }
}
