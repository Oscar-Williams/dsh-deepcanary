import type { Context } from '@deepseek-ai/cordis';
import type { SessionEventLike, SessionLike, ToolClass, TurnState } from '../providers.js';
import type { ReconciliationStatus } from '../types.js';
import type { UserQuestionFacts } from './user-questions.js';
export interface Disposable {
    dispose(): void;
}
export interface DeepCanaryEvent {
    type: 'session/created' | 'session/event' | 'session/disposed';
    session: unknown;
    event?: unknown;
    /** Authoritative state attached to startup/reconciliation and live events. */
    snapshot?: SessionSnapshot;
}
export interface SessionSnapshot {
    sessionId: string;
    active: boolean;
    cwd?: string;
    startedAt: number;
    executionStartSeq?: number;
    currentTurn?: number;
    lastEventAt: number;
    lastMeaningfulAt?: number;
    lastEventSeq?: number;
    eventCount?: number;
    running?: boolean;
    turnState?: TurnState;
    waitingForHuman?: boolean;
    activeToolCount?: number;
    toolClass?: ToolClass;
    humanNeededReason?: 'approval' | 'question';
    humanNeededSeq?: number;
    humanWaits?: Array<{
        humanActionRef: string;
        reason: 'approval' | 'question';
        seq?: number;
        time: number;
    }>;
    userQuestions?: UserQuestionFacts;
    toolFailures?: number;
    sameToolFailures?: number;
    lastFailedToolName?: string;
    contextCompactions?: number;
    contextPrunes?: number;
    /** Sequence number of the latest newly settled automatic compaction (undefined if none settled on latest event). */
    confirmedAutoCompactionSeq?: number;
    lastToolName?: string;
}
export interface RuntimeHealth {
    status: 'healthy' | 'degraded' | 'unreachable' | 'unknown';
    authoritative: boolean;
    checkedAt: string;
    detail?: string;
}
export interface DshAdapter {
    hostVersion: string;
    start(): Promise<void>;
    reconcile(): Promise<ReconciliationStatus>;
    getReconciliationStatus(): ReconciliationStatus;
    subscribe(listener: (event: DeepCanaryEvent) => void): Disposable;
    getSessionSnapshot(sessionId: string): Promise<SessionSnapshot | null>;
    getRuntimeHealth(): Promise<RuntimeHealth>;
}
interface DshAdapterOptions {
    hostVersion?: string;
    runtimeHealth?: () => Promise<RuntimeHealth>;
    sessionStore?: SessionStoreLike;
}
interface SessionStoreLike {
    list?: () => readonly unknown[] | Promise<readonly unknown[]>;
}
/** Context-backed adapter used by the plugin host; folds live events in O(1). */
export declare class ContextDshAdapter implements DshAdapter {
    readonly hostVersion: string;
    private readonly ctx;
    private readonly listeners;
    private readonly folds;
    private readonly snapshots;
    private readonly runtimeHealth;
    private readonly sessionStore;
    private started;
    private reconciling;
    private reconcileEpoch;
    private bufferedEvents;
    private reconciliationEventKeys;
    private bufferOverflowed;
    private reconciliationPromise;
    private startPromise;
    private reconciliationStatus;
    constructor(ctx: Context, options?: DshAdapterOptions);
    start(): Promise<void>;
    reconcile(): Promise<ReconciliationStatus>;
    getReconciliationStatus(): ReconciliationStatus;
    subscribe(listener: (event: DeepCanaryEvent) => void): Disposable;
    getSessionSnapshot(sessionId: string): Promise<SessionSnapshot | null>;
    getRuntimeHealth(): Promise<RuntimeHealth>;
    private publish;
    private publishLive;
    private attachQuestionFacts;
    private performReconcile;
    private emit;
    private drainBuffered;
}
export type { SessionEventLike, SessionLike };
