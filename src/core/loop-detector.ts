/**
 * Zero-body deterministic loop & compaction-churn detection.
 * Inspects ONLY public tool names and event timestamps — never prompts, arguments, or tool outputs.
 */

export interface SpinLoopDetection {
  readonly pattern: 'single' | 'alternating'
  readonly toolName: string
  readonly cycleLength: number
}

const MAX_TOOL_RING = 16
const SPIN_MIN_RUN = 6
const CHURN_WINDOW_MS = 10 * 60_000
const CHURN_THRESHOLD = 3

/** Detect repetitive 1-cycle (A,A,A,A,A,A) or 2-cycle (A,B,A,B,A,B) tool name spins. */
export class ToolSpinTracker {
  private readonly ring: string[] = []
  private alertedForCurrentRun = false

  record(rawToolName: string | undefined): SpinLoopDetection | undefined {
    if (typeof rawToolName !== 'string') return undefined
    const name = rawToolName.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 64)
    if (!name) return undefined
    this.ring.push(name)
    if (this.ring.length > MAX_TOOL_RING) this.ring.shift()
    if (this.ring.length < SPIN_MIN_RUN) return undefined

    const tail = this.ring.slice(-SPIN_MIN_RUN)
    const first = tail[0]!
    const second = tail[1]!
    const allSame = tail.every(entry => entry === first)
    if (allSame) {
      if (this.alertedForCurrentRun) return undefined
      this.alertedForCurrentRun = true
      return { pattern: 'single', toolName: first, cycleLength: SPIN_MIN_RUN }
    }
    const alternating = first !== second && tail.every((entry, idx) => entry === (idx % 2 === 0 ? first : second))
    if (alternating) {
      if (this.alertedForCurrentRun) return undefined
      this.alertedForCurrentRun = true
      return { pattern: 'alternating', toolName: `${first} / ${second}`, cycleLength: SPIN_MIN_RUN }
    }
    this.alertedForCurrentRun = false
    return undefined
  }

  reset(): void {
    this.ring.length = 0
    this.alertedForCurrentRun = false
  }
}

/** Detect repeated context compaction churn within a rolling 10-minute window without turn completion. */
export class CompactionChurnTracker {
  private readonly timestamps: number[] = []
  private alerted = false

  record(now = Date.now()): number | undefined {
    const cutoff = now - CHURN_WINDOW_MS
    while (this.timestamps.length > 0 && this.timestamps[0]! < cutoff) {
      this.timestamps.shift()
    }
    this.timestamps.push(now)
    if (this.timestamps.length >= CHURN_THRESHOLD && !this.alerted) {
      this.alerted = true
      return this.timestamps.length
    }
    return undefined
  }

  reset(): void {
    this.timestamps.length = 0
    this.alerted = false
  }
}
