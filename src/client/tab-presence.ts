/**
 * Lightweight same-origin multi-tab foreground presence coordinator.
 * Prevents a background tab from firing a duplicate OS notification while another
 * tab is actively focused on the same DSH session conversation.
 * Never persists content, never dismisses inbox items, and never cancels webhooks.
 */

export interface TabPresenceMessage {
  readonly type: 'presence' | 'leave' | 'milestone-chime'
  readonly tabId: string
  readonly focused: boolean
  readonly activePanelId: string | null | undefined
  readonly sessionId: string | undefined
  readonly itemId?: string
  readonly at: number
}

export interface PeerPresenceEntry {
  readonly focused: boolean
  readonly activePanelId: string | null | undefined
  readonly sessionId: string | undefined
  readonly at: number
}

export const TAB_PRESENCE_CHANNEL = 'dsh-deepcanary:presence'
export const TAB_PRESENCE_TTL_MS = 6_000

export interface BroadcastChannelLike {
  postMessage: (message: unknown) => void
  close: () => void
  onmessage: ((event: { data: unknown }) => void) | null
}

export class TabPresenceCoordinator {
  private readonly peers = new Map<string, PeerPresenceEntry>()
  private readonly announcedMilestones = new Set<string>()
  private readonly channel: BroadcastChannelLike | undefined
  private disposed = false

  constructor(
    private readonly tabId: string,
    createChannel?: () => BroadcastChannelLike | undefined,
  ) {
    try {
      this.channel = createChannel
        ? createChannel()
        : typeof BroadcastChannel !== 'undefined'
          ? (new BroadcastChannel(TAB_PRESENCE_CHANNEL) as unknown as BroadcastChannelLike)
          : undefined
      if (this.channel) {
        this.channel.onmessage = event => { this.handleMessage(event.data) }
      }
    } catch {
      this.channel = undefined
    }
  }

  publish(state: { focused: boolean; activePanelId: string | null | undefined; sessionId: string | undefined }, now = Date.now()): void {
    if (this.disposed || !this.channel) return
    const message: TabPresenceMessage = {
      type: 'presence',
      tabId: this.tabId,
      focused: state.focused,
      activePanelId: state.activePanelId,
      sessionId: state.sessionId,
      at: now,
    }
    try { this.channel.postMessage(message) } catch { /* ignore closed channel */ }
  }

  handleMessage(raw: unknown): void {
    if (this.disposed || raw === null || typeof raw !== 'object') return
    const msg = raw as Partial<TabPresenceMessage>
    if (typeof msg.tabId !== 'string' || msg.tabId === this.tabId) return
    if (msg.type === 'leave') {
      this.peers.delete(msg.tabId)
      return
    }
    if (msg.type === 'milestone-chime' && typeof msg.itemId === 'string' && msg.itemId.length > 0) {
      if (this.announcedMilestones.size >= 256) {
        const oldest = this.announcedMilestones.values().next().value
        if (oldest !== undefined) this.announcedMilestones.delete(oldest)
      }
      this.announcedMilestones.add(msg.itemId)
      return
    }
    if (msg.type !== 'presence' || typeof msg.at !== 'number' || !Number.isFinite(msg.at)) return
    this.peers.set(msg.tabId, {
      focused: msg.focused === true,
      activePanelId: msg.activePanelId,
      sessionId: typeof msg.sessionId === 'string' && msg.sessionId.length > 0 ? msg.sessionId : undefined,
      at: msg.at,
    })
  }

  /** Whether another same-origin tab is actively viewing this session's Conversation view right now. */
  isSessionFocusedElsewhere(sessionId: string, now = Date.now()): boolean {
    if (!sessionId) return false
    for (const [peerId, entry] of this.peers) {
      if (now - entry.at > TAB_PRESENCE_TTL_MS) {
        this.peers.delete(peerId)
        continue
      }
      if (entry.focused && entry.activePanelId === null && entry.sessionId === sessionId) {
        return true
      }
    }
    return false
  }

  /** Claim/broadcast a milestone chime across same-origin tabs so only one tab plays it. */
  claimMilestoneChime(itemId: string): boolean {
    if (!itemId || this.announcedMilestones.has(itemId)) return false
    if (this.announcedMilestones.size >= 256) {
      const oldest = this.announcedMilestones.values().next().value
      if (oldest !== undefined) this.announcedMilestones.delete(oldest)
    }
    this.announcedMilestones.add(itemId)
    if (!this.disposed && this.channel) {
      try {
        this.channel.postMessage({
          type: 'milestone-chime',
          tabId: this.tabId,
          focused: false,
          activePanelId: undefined,
          sessionId: undefined,
          itemId,
          at: Date.now(),
        } satisfies TabPresenceMessage)
      } catch { /* ignore */ }
    }
    return true
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    if (this.channel) {
      try {
        this.channel.postMessage({
          type: 'leave',
          tabId: this.tabId,
          focused: false,
          activePanelId: undefined,
          sessionId: undefined,
          at: Date.now(),
        } satisfies TabPresenceMessage)
      } catch { /* ignore */ }
      try { this.channel.close() } catch { /* ignore */ }
    }
    this.peers.clear()
  }
}
