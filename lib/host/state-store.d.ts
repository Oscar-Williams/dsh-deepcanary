/** Serialized persistence pump with optional coalescing debounce for non-critical writes. */
export declare class StateWritePump {
    private readonly ready;
    private readonly write;
    private readonly onFailureChange;
    private readonly onWarn;
    private readonly debounceMs;
    private chain;
    private running;
    private epoch;
    private debounceTimer;
    private readonly waiters;
    private writeFailed;
    constructor(ready: () => Promise<void>, write: () => Promise<void>, onFailureChange: (failed: boolean) => void, onWarn: (message: string) => void, debounceMs?: number);
    get failed(): boolean;
    enqueue(immediate?: boolean): Promise<boolean>;
    flush(): Promise<void>;
    private pump;
}
