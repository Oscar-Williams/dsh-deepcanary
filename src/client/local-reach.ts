/**
 * Zero-permission local reachability fallbacks:
 * 1. Dynamic document.title unread prefix (preserves and restores host title cleanly).
 * 2. Pure Web Audio API subtle synthesized chime (zero external audio files, respects quiet hours & user opt-in).
 */

const TITLE_PREFIX_PATTERN = /^\(\d+\+?\)\s+/

export class TabTitleBadge {
  private lastManagedTitle: string | undefined
  private lastManagedPrefix: string | undefined

  /** Strip a DeepCanary count prefix only when stripping a managed title. */
  static stripPrefix(title: string): string {
    return title.replace(TITLE_PREFIX_PATTERN, '')
  }

  update(urgentCount: number, enabled: boolean, doc: { title: string } | undefined = typeof document !== 'undefined' ? document : undefined): void {
    if (!doc || typeof doc.title !== 'string') return
    const ownsCurrentPrefix = this.lastManagedPrefix !== undefined && doc.title.startsWith(this.lastManagedPrefix)
    const baseTitle = ownsCurrentPrefix ? doc.title.slice(this.lastManagedPrefix!.length) : doc.title
    if (!enabled || urgentCount <= 0) {
      if (this.lastManagedTitle !== undefined && doc.title === this.lastManagedTitle) {
        doc.title = baseTitle
      } else if (ownsCurrentPrefix) {
        doc.title = baseTitle
      }
      this.lastManagedTitle = undefined
      this.lastManagedPrefix = undefined
      return
    }
    const countLabel = urgentCount > 99 ? '99+' : String(urgentCount)
    const nextPrefix = `(${countLabel}) `
    const nextTitle = `${nextPrefix}${baseTitle}`
    if (doc.title !== nextTitle) {
      doc.title = nextTitle
    }
    this.lastManagedPrefix = nextPrefix
    this.lastManagedTitle = nextTitle
  }

  restore(doc: { title: string } | undefined = typeof document !== 'undefined' ? document : undefined): void {
    this.update(0, false, doc)
  }
}

interface AudioContextLike {
  currentTime: number
  destination: unknown
  state?: string
  resume?: () => Promise<void>
  close?: () => Promise<void>
  createOscillator: () => {
    type: string
    frequency: { setValueAtTime: (value: number, time: number) => void }
    connect: (node: unknown) => void
    start: (time: number) => void
    stop: (time: number) => void
  }
  createGain: () => {
    gain: {
      setValueAtTime: (value: number, time: number) => void
      exponentialRampToValueAtTime: (value: number, time: number) => void
    }
    connect: (node: unknown) => void
  }
}

/** Synthesize a restrained, non-startling chime using only Web Audio API. */
export function playSubtleChime(
  level: 'C3' | 'C2' | 'C1',
  createAudioContext?: () => AudioContextLike | undefined,
): boolean {
  let audioCtx: AudioContextLike | undefined
  try {
    if (createAudioContext) {
      audioCtx = createAudioContext()
    } else if (typeof window !== 'undefined') {
      const Ctor = (window as unknown as { AudioContext?: new () => AudioContextLike; webkitAudioContext?: new () => AudioContextLike }).AudioContext
        ?? (window as unknown as { webkitAudioContext?: new () => AudioContextLike }).webkitAudioContext
      if (Ctor) audioCtx = new Ctor()
    }
    if (!audioCtx) return false
    if (audioCtx.state === 'suspended') void audioCtx.resume?.().catch(() => undefined)

    const notes: Array<{ freq: number; offset: number; duration: number; peak: number }> = level === 'C3'
      ? [
          { freq: 659.25, offset: 0, duration: 0.14, peak: 0.08 },
          { freq: 880, offset: 0.16, duration: 0.18, peak: 0.09 },
        ]
      : level === 'C2'
        ? [{ freq: 523.25, offset: 0, duration: 0.18, peak: 0.07 }]
        : [
            { freq: 523.25, offset: 0, duration: 0.1, peak: 0.05 },
            { freq: 659.25, offset: 0.11, duration: 0.14, peak: 0.05 },
          ]

    const start = audioCtx.currentTime
    for (const note of notes) {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(note.freq, start + note.offset)
      gain.gain.setValueAtTime(0.0001, start + note.offset)
      gain.gain.exponentialRampToValueAtTime(note.peak, start + note.offset + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + note.offset + note.duration)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(start + note.offset)
      osc.stop(start + note.offset + note.duration + 0.02)
    }

    const totalMs = Math.ceil((notes[notes.length - 1]!.offset + notes[notes.length - 1]!.duration + 0.1) * 1000)
    const closeTimer = setTimeout(() => { void audioCtx?.close?.().catch(() => undefined) }, totalMs)
    if (typeof closeTimer === 'object' && 'unref' in closeTimer && typeof closeTimer.unref === 'function') {
      closeTimer.unref()
    }
    return true
  } catch {
    return false
  }
}
