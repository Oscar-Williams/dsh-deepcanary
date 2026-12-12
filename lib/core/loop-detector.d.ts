/**
 * Zero-body deterministic loop & compaction-churn detection.
 * Inspects ONLY public tool names and event timestamps — never prompts, arguments, or tool outputs.
 */
export interface SpinLoopDetection {
    readonly pattern: 'single' | 'alternating';
    readonly toolName: string;
    readonly cycleLength: number;
}
/** Detect repetitive 1-cycle (A,A,A,A,A,A) or 2-cycle (A,B,A,B,A,B) tool name spins. */
export declare class ToolSpinTracker {
    private readonly ring;
    private alertedForCurrentRun;
    record(rawToolName: string | undefined): SpinLoopDetection | undefined;
    reset(): void;
}
/** Detect repeated context compaction churn within a rolling 10-minute window without turn completion. */
export declare class CompactionChurnTracker {
    private readonly timestamps;
    private alerted;
    record(now?: number): number | undefined;
    reset(): void;
}
