import type { CanarySignal, DryRunRequest, DryRunSignalInput } from '../types.js';
export declare function normalizeDryRunRequest(input: DryRunRequest): DryRunRequest;
export declare function buildDryRunSignal(input: DryRunSignalInput, now: number): CanarySignal;
