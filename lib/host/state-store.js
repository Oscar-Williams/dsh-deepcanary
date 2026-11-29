/** Serialized persistence pump with optional coalescing debounce for non-critical writes. */
export class StateWritePump {
    ready;
    write;
    onFailureChange;
    onWarn;
    debounceMs;
    chain = Promise.resolve();
    running = false;
    epoch = 0;
    debounceTimer;
    waiters = [];
    writeFailed = false;
    constructor(ready, write, onFailureChange, onWarn, debounceMs = 150) {
        this.ready = ready;
        this.write = write;
        this.onFailureChange = onFailureChange;
        this.onWarn = onWarn;
        this.debounceMs = debounceMs;
    }
    get failed() {
        return this.writeFailed;
    }
    enqueue(immediate = true) {
        const targetEpoch = ++this.epoch;
        const promise = new Promise(resolve => {
            this.waiters.push({ epoch: targetEpoch, resolve });
        });
        if (immediate) {
            if (this.debounceTimer !== undefined) {
                clearTimeout(this.debounceTimer);
                this.debounceTimer = undefined;
            }
            this.pump();
        }
        else if (!this.running && this.debounceTimer === undefined) {
            this.debounceTimer = setTimeout(() => {
                this.debounceTimer = undefined;
                this.pump();
            }, this.debounceMs);
        }
        return promise;
    }
    async flush() {
        if (this.debounceTimer !== undefined) {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = undefined;
            this.pump();
        }
        await this.chain;
    }
    pump() {
        if (this.running || this.waiters.length === 0)
            return;
        this.running = true;
        this.chain = this.chain
            .then(() => this.ready())
            .then(async () => {
            while (this.waiters.length > 0) {
                const snapshotEpoch = this.epoch;
                let saved = true;
                try {
                    await this.write();
                }
                catch {
                    saved = false;
                    this.onWarn('metadata write failed; delivery authorization withheld');
                }
                const failed = !saved;
                if (this.writeFailed !== failed) {
                    this.writeFailed = failed;
                    this.onFailureChange(failed);
                }
                for (let index = this.waiters.length - 1; index >= 0; index -= 1) {
                    const waiter = this.waiters[index];
                    if (waiter.epoch <= snapshotEpoch) {
                        this.waiters.splice(index, 1);
                        waiter.resolve(saved);
                    }
                }
            }
        })
            .catch(() => {
            for (const waiter of this.waiters.splice(0))
                waiter.resolve(false);
        })
            .finally(() => {
            this.running = false;
            if (this.waiters.length > 0 && this.debounceTimer === undefined)
                this.pump();
        });
    }
}
