import type { CanarySignal, TaskContext } from '../types.js';
export interface AutomationRun {
    runRef: string;
    scheduleRef: string;
    executionGeneration: string;
    sessionId: string;
    messageRef: string;
    scheduledAt: string;
    deliveredAt: string;
    phase: 'delivered' | 'running' | 'completed' | 'failed' | 'aborted' | 'unknown';
    triggerSeq?: number;
    turn?: number;
    lastSeq?: number;
}
/** Select receipt metadata from public catalog; never copy title, prompt or failure text. */
export declare function selectAutomationDelivery(value: unknown): AutomationRun | undefined;
export declare function isAutomationRun(value: unknown): value is AutomationRun;
export declare class AutomationTracker {
    private readonly runs;
    private readonly bySession;
    limited: boolean;
    restore(values: readonly AutomationRun[]): void;
    snapshot(): AutomationRun[];
    /** Fast O(1) lookup used by live session/event listeners to skip unrelated sessions. */
    hasActiveRunsForSession(sessionId: string): boolean;
    observeCatalog(values: readonly unknown[]): boolean;
    observeSession(sessionId: string, events: readonly unknown[]): boolean;
    taskForEvent(sessionId: string, seq: number): TaskContext | undefined;
    contextualize(signal: CanarySignal, seq: number): CanarySignal;
    private insertRun;
    private deleteRun;
}
