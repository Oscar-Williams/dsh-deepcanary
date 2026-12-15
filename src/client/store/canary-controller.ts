import { API_BASE_PATH, ATTENTION_PROTOCOL_VERSION, DEFAULT_SETTINGS_NAMESPACE } from '../../protocol.js'
import type { PublicInboxItem, PublicSnapshot, WebhookTestResult } from '../../types.js'
import { notificationGeneration, notificationKey } from '../../core/reminders.js'
import { detectBrowserCapabilities, type BrowserCapabilities } from '../capabilities.js'
import { shouldSuppressLocalPopup, type PendingInteractionFact } from '../foreground-dedupe.js'
import { playSubtleChime, TabTitleBadge } from '../local-reach.js'
import { claimNotificationBatch, type NotificationClaim } from '../notification-dispatch.js'
import { handleNotificationClick } from '../attention-navigation.js'
import { hasCatalogSession, openAttentionSession, type SessionNavigationContext } from '../session-navigation.js'
import { TabPresenceCoordinator } from '../tab-presence.js'
import { formatMessageText } from '../message-text.js'
import { zh, type LocaleKey } from '../locales/zh.js'
import { en } from '../locales/en.js'

export type InboxTab = 'pending' | 'scheduled' | 'activity'
export type LevelFilter = 'all' | 'C3' | 'C2'

export interface SessionCatalogMeta {
  title?: string
  workspaceLabel?: string
}

export interface ClientState {
  snapshot: PublicSnapshot | undefined
  loading: boolean
  error: string | undefined
  sseConnected: boolean
  drawerOpen: boolean
  activeTab: InboxTab
  levelFilter: LevelFilter
  workspaceFilter: string
  search: string
  selectedId: string | undefined
  capabilities: BrowserCapabilities
  locale: 'zh' | 'en'
  sessionMeta: Record<string, SessionCatalogMeta>
}

export interface UiSessionLike {
  readonly pendingInteractions?: {
    getSnapshot?: () => ReadonlyMap<string, PendingInteractionFact>
  }
  readonly sessionStatus?: {
    getSnapshot?: () => ReadonlyMap<string, { readonly pendingInteraction?: PendingInteractionFact | undefined }>
  }
}

export interface HostClientContext extends SessionNavigationContext {
  layout?: {
    selectPanel?: (id: string | null) => void
    panelInfo?: { getSnapshot?: () => { readonly activePanelId?: string | null } }
  }
  locale?: {
    register?: (ns: string, dicts: Record<string, Record<string, string>>) => () => void
    current?: { getSnapshot?: () => string; subscribe?: (fn: () => void) => () => void }
  }
  uiSession?: UiSessionLike
  on?: (event: string, listener: () => void) => (() => void) | undefined
}

function shortWorkspaceLabel(cwd: string | undefined): string | undefined {
  if (!cwd) return undefined
  const parts = cwd.replace(/\\/g, '/').replace(/\/+$/, '').split('/').filter(Boolean)
  return parts[parts.length - 1]
}

async function sha256Hex16(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
    return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16)
  }
  let h = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(2)
}

function randomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `dc-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`
}

const MAX_SSE_BUFFER_CHARS = 65_536
const SSE_FIRST_FRAME_TIMEOUT_MS = 4_000
const SSE_READ_STALL_TIMEOUT_MS = 8_000
const STATE_FETCH_TIMEOUT_MS = 8_000
const MAX_TRACKED_KEYS = 512

function addBounded(set: Set<string>, value: string): void {
  if (set.has(value)) return
  if (set.size >= MAX_TRACKED_KEYS) {
    const oldest = set.values().next().value
    if (oldest !== undefined) set.delete(oldest)
  }
  set.add(value)
}

function parseRetryAfterMs(headerValue: string | null): number | undefined {
  if (!headerValue) return undefined
  const seconds = Number(headerValue.trim())
  if (Number.isFinite(seconds) && seconds >= 0) return Math.min(30_000, Math.round(seconds * 1_000))
  const dateMs = Date.parse(headerValue)
  if (Number.isFinite(dateMs)) return Math.max(0, Math.min(30_000, dateMs - Date.now()))
  return undefined
}

export class CanaryController {
  private state: ClientState
  private readonly listeners = new Set<() => void>()
  private readonly clientInstance = randomId()
  private readonly attemptedNotifications = new Set<string>()
  private readonly inFlightClaims = new Set<string>()
  private readonly playedAlertSounds = new Set<string>()
  private readonly playedMilestoneSounds = new Set<string>()
  private readonly activeNotifications = new Map<string, { itemId: string; notification: Notification }>()
  private readonly tabTitleBadge = new TabTitleBadge()
  private readonly tabPresence: TabPresenceCoordinator
  private presenceTimer: ReturnType<typeof setInterval> | undefined
  private etag: string | undefined
  private pollTimer: ReturnType<typeof setTimeout> | undefined
  private sseAbort: AbortController | undefined
  private sseReconnectTimer: ReturnType<typeof setTimeout> | undefined
  private sseBackoffMs = 1_500
  private sseEpoch = 0
  private sseStreamActive = false
  private refreshAbort: AbortController | undefined
  private refreshEpoch = 0
  private fetchInFlight = false
  private refreshQueued = false
  private refreshQueuedForce = false
  private disposed = false
  private readonly cleanups: Array<() => void> = []
  private uiSessionRef: UiSessionLike | undefined

  constructor(private readonly ctx: HostClientContext) {
    // Do not read optional Cordis 4.2 services directly on `ctx`; they attach via `ctx.inject(...)`.
    this.tabPresence = new TabPresenceCoordinator(this.clientInstance)
    const initialLocale = this.detectLocale()
    this.state = {
      snapshot: undefined,
      loading: true,
      error: undefined,
      sseConnected: false,
      drawerOpen: false,
      activeTab: 'pending',
      levelFilter: 'all',
      workspaceFilter: 'all',
      search: '',
      selectedId: undefined,
      capabilities: detectBrowserCapabilities(),
      locale: initialLocale,
      sessionMeta: this.readSessionMeta(),
    }
  }

  start(): void {
    this.syncSessionCatalog()
    const unsubSessions = this.ctx.sessions?.list?.subscribe?.(() => {
      this.syncSessionCatalog()
    })
    if (typeof unsubSessions === 'function') this.cleanups.push(unsubSessions)

    const unsubLocale = this.ctx.locale?.current?.subscribe?.(() => {
      const next = this.detectLocale()
      if (next !== this.state.locale) this.patchState({ locale: next })
    })
    if (typeof unsubLocale === 'function') this.cleanups.push(unsubLocale)

    const unsubReset = this.ctx.on?.('connection/reset', () => {
      this.restartEventStream()
      void this.refresh(true)
    })
    if (typeof unsubReset === 'function') this.cleanups.push(unsubReset)

    if (typeof document !== 'undefined') {
      const onVisibility = (): void => {
        this.patchState({ capabilities: detectBrowserCapabilities() })
        this.publishTabPresence()
        if (document.visibilityState === 'visible') {
          void this.refresh(false)
          if (this.sseReconnectTimer !== undefined || !this.sseStreamActive) {
            this.restartEventStream()
          }
        }
      }
      document.addEventListener('visibilitychange', onVisibility)
      this.cleanups.push(() => document.removeEventListener('visibilitychange', onVisibility))
    }

    if (typeof window !== 'undefined') {
      const onFocusChange = (): void => { this.publishTabPresence() }
      const onResumeSignal = (): void => {
        if (this.disposed) return
        void this.refresh(true)
        if (!this.sseStreamActive) this.restartEventStream()
      }
      window.addEventListener('focus', onFocusChange)
      window.addEventListener('blur', onFocusChange)
      window.addEventListener('online', onResumeSignal)
      window.addEventListener('pageshow', onResumeSignal)
      this.cleanups.push(() => {
        window.removeEventListener('focus', onFocusChange)
        window.removeEventListener('blur', onFocusChange)
        window.removeEventListener('online', onResumeSignal)
        window.removeEventListener('pageshow', onResumeSignal)
      })
      this.publishTabPresence()
      this.presenceTimer = setInterval(() => {
        if (typeof document !== 'undefined' && document.visibilityState === 'visible' && document.hasFocus?.()) {
          this.publishTabPresence()
        }
      }, 2_500)
    }

    void this.refresh(true)
    this.connectEventStream()
    this.scheduleFallbackPoll()
  }

  dispose(): void {
    this.disposed = true
    this.sseEpoch += 1
    this.refreshEpoch += 1
    this.sseStreamActive = false
    if (this.pollTimer !== undefined) {
      clearTimeout(this.pollTimer)
      this.pollTimer = undefined
    }
    if (this.sseReconnectTimer !== undefined) {
      clearTimeout(this.sseReconnectTimer)
      this.sseReconnectTimer = undefined
    }
    if (this.presenceTimer !== undefined) {
      clearInterval(this.presenceTimer)
      this.presenceTimer = undefined
    }
    this.sseAbort?.abort()
    this.refreshAbort?.abort()
    this.tabPresence.dispose()
    this.tabTitleBadge.restore()
    for (const cleanup of this.cleanups.splice(0)) {
      try { cleanup() } catch { /* ignore */ }
    }
    for (const entry of this.activeNotifications.values()) {
      try { entry.notification.close() } catch { /* ignore */ }
    }
    this.activeNotifications.clear()
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  getSnapshot = (): ClientState => this.state

  t(key: LocaleKey, params?: Record<string, string | number | boolean>): string {
    const dict = this.state.locale === 'zh' ? zh : en
    const template = dict[key] ?? en[key] ?? key
    return formatMessageText(template, params)
  }

  formatReason(item: Pick<PublicInboxItem, 'messageKey' | 'messageParams' | 'why'>): string {
    const dict = this.state.locale === 'zh' ? zh : en
    const template = (dict as Record<string, string>)[item.messageKey]
    if (template !== undefined) return formatMessageText(template, item.messageParams)
    return item.why.replace(/[。.]$/, '')
  }

  formatSuggestion(item: Pick<PublicInboxItem, 'suggestionKey' | 'suggestedAction'>): string | undefined {
    const dict = this.state.locale === 'zh' ? zh : en
    if (item.suggestionKey && (dict as Record<string, string>)[item.suggestionKey]) {
      return (dict as Record<string, string>)[item.suggestionKey]
    }
    return item.suggestedAction
  }

  settingsNamespace(): string {
    return this.state.snapshot?.settingsNamespace ?? DEFAULT_SETTINGS_NAMESPACE
  }

  setDrawerOpen(open: boolean): void {
    if (this.state.drawerOpen === open) return
    this.patchState({ drawerOpen: open })
    if (open) void this.refresh(false)
  }

  toggleDrawer(): void {
    this.setDrawerOpen(!this.state.drawerOpen)
  }

  openMainPanel(selectId?: string): void {
    this.patchState({
      drawerOpen: false,
      ...(selectId === undefined ? {} : { selectedId: selectId }),
    })
    this.ctx.layout?.selectPanel?.('deepcanary')
  }

  closeMainPanel(): void {
    this.patchState({ drawerOpen: false })
    try {
      this.ctx.layout?.selectPanel?.(null)
    } catch { /* ignore */ }
  }

  attachUiSession(uiSession: UiSessionLike | undefined): void {
    this.uiSessionRef = uiSession
  }

  openSettings(): void {
    this.patchState({ drawerOpen: false })
    if (typeof document !== 'undefined') {
      const selectDeepCanarySection = (): void => {
        setTimeout(() => {
          const dialog = document.querySelector<HTMLElement>('[role="dialog"]')
          if (!dialog) return
          const buttons = dialog.querySelectorAll<HTMLButtonElement>('button')
          for (const btn of buttons) {
            if (btn.textContent?.trim() === 'DeepCanary') {
              btn.click()
              return
            }
          }
        }, 60)
      }
      const trigger = document.querySelector<HTMLElement>('[data-settings-trigger], [aria-label="Settings"], [aria-label="设置"]')
      if (trigger) {
        trigger.click()
        selectDeepCanarySection()
        return
      }
      const isMac = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform ?? '')
      const isDesktop = typeof location !== 'undefined' && location.protocol === 'dsh-app:'
      window.dispatchEvent(new KeyboardEvent('keydown', {
        key: ',',
        code: 'Comma',
        ctrlKey: !isMac,
        metaKey: isMac,
        altKey: !isDesktop,
        bubbles: true,
        cancelable: true,
      }))
      selectDeepCanarySection()
    }
  }

  setTab(tab: InboxTab): void {
    this.patchState({ activeTab: tab, selectedId: undefined })
  }

  setLevelFilter(levelFilter: LevelFilter): void {
    this.patchState({ levelFilter })
  }

  setWorkspaceFilter(workspaceFilter: string): void {
    this.patchState({ workspaceFilter })
  }

  setSearch(search: string): void {
    this.patchState({ search })
  }

  selectItem(id: string | undefined): void {
    this.patchState({ selectedId: id })
    if (id !== undefined) {
      const found = this.findItem(id)
      if (found && found.status === 'open') void this.performAction(id, 'seen')
    }
  }

  canOpenItem(item: Pick<PublicInboxItem, 'sessionId' | 'targetAvailable'>): boolean {
    if (!item.sessionId) return false
    if (item.targetAvailable !== false) return true
    return hasCatalogSession(this.ctx, item.sessionId)
  }

  openSession(sessionId: string): boolean {
    return openAttentionSession(this.ctx, sessionId)
  }

  openItemInDsh(item: PublicInboxItem): boolean {
    if (item.status === 'open') void this.performAction(item.id, 'seen')
    if (item.sessionId === undefined) return false
    const ok = openAttentionSession(this.ctx, item.sessionId)
    if (ok) {
      this.patchState({ drawerOpen: false })
      try { this.ctx.layout?.selectPanel?.(null) } catch { /* ignore */ }
    }
    return ok
  }

  async requestNotificationPermission(): Promise<void> {
    if (typeof window === 'undefined' || !('Notification' in window)) return
    try {
      await window.Notification.requestPermission()
    } finally {
      this.patchState({ capabilities: detectBrowserCapabilities() })
    }
  }

  async refresh(force = false): Promise<void> {
    if (this.disposed) return
    if (this.fetchInFlight) {
      this.refreshQueued = true
      if (force) this.refreshQueuedForce = true
      return
    }
    this.fetchInFlight = true
    const epoch = ++this.refreshEpoch
    const abort = new AbortController()
    this.refreshAbort = abort
    const timeout = setTimeout(() => abort.abort(), STATE_FETCH_TIMEOUT_MS)
    try {
      const headers: Record<string, string> = { accept: 'application/json' }
      if (!force && this.etag) headers['if-none-match'] = this.etag
      const response = await fetch(`${API_BASE_PATH}/state`, {
        method: 'GET',
        credentials: 'same-origin',
        headers,
        signal: abort.signal,
      })
      if (this.disposed || epoch !== this.refreshEpoch) return
      if (response.status === 304) {
        this.patchState({ loading: false, error: undefined })
        return
      }
      if (!response.ok) {
        this.patchState({ loading: false, error: `HTTP ${response.status}` })
        return
      }
      const nextEtag = response.headers.get('etag') ?? undefined
      const snapshot = (await response.json()) as PublicSnapshot
      if (this.disposed || epoch !== this.refreshEpoch) return
      this.etag = nextEtag
      const selectedStillExists = this.state.selectedId !== undefined && this.allItemsOf(snapshot).some(item => item.id === this.state.selectedId)
      this.patchState({
        snapshot,
        loading: false,
        error: undefined,
        capabilities: detectBrowserCapabilities(),
        ...(selectedStillExists ? {} : { selectedId: snapshot.inbox[0]?.id }),
      })
      this.reconcileActiveNotifications(snapshot)
      const urgentCount = snapshot.inbox.filter(item => (item.level === 'C3' || item.level === 'C2') && (item.status === 'open' || item.status === 'seen')).length
      this.tabTitleBadge.update(urgentCount, snapshot.settings.tabTitleBadge !== false)
      this.maybePlayMilestoneSound(snapshot)
      void this.dispatchNotifications(snapshot)
    } catch {
      if (!this.disposed && epoch === this.refreshEpoch) {
        this.patchState({ loading: false, error: 'network-error' })
      }
    } finally {
      clearTimeout(timeout)
      if (this.refreshAbort === abort) this.refreshAbort = undefined
      this.fetchInFlight = false
      if (!this.disposed && this.refreshQueued) {
        const queuedForce = this.refreshQueuedForce
        this.refreshQueued = false
        this.refreshQueuedForce = false
        void this.refresh(queuedForce)
      }
    }
  }

  async performAction(id: string, action: string, extra: Record<string, unknown> = {}, retried = false): Promise<boolean> {
    const revision = this.state.snapshot?.revision
    const item = id ? this.findItem(id) : undefined
    const body: Record<string, unknown> = {
      schemaVersion: ATTENTION_PROTOCOL_VERSION,
      requestId: randomId(),
      id,
      action,
      ...(revision === undefined ? {} : { expectedRevision: revision }),
      ...(item?.task?.executionGeneration && action !== 'clear-activity' ? { executionGeneration: item.task.executionGeneration } : {}),
      ...extra,
    }
    try {
      const response = await fetch(`${API_BASE_PATH}/action`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(body),
      })
      if (response.status === 409) {
        await this.refresh(true)
        if (!retried && id && action !== 'seen') {
          const fresh = this.findItem(id)
          const sameExecution = fresh !== undefined && fresh.task?.executionGeneration === item?.task?.executionGeneration
          const stillApplicable = fresh !== undefined && (
            ((action === 'acknowledge' || action === 'snooze' || action === 'mute' || action === 'unmute') && (fresh.status === 'open' || fresh.status === 'seen'))
            || (action === 'unsnooze' && fresh.status === 'snoozed')
          )
          if (sameExecution && stillApplicable) {
            return this.performAction(id, action, extra, true)
          }
        }
        return false
      }
      if (!response.ok) return false
      await this.refresh(true)
      return true
    } catch {
      return false
    }
  }

  async testWebhook(override: { url?: string; format?: string; secret?: string } = {}): Promise<WebhookTestResult> {
    try {
      const response = await fetch(`${API_BASE_PATH}/webhook/test`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(override),
      })
      const data = (await response.json()) as WebhookTestResult
      void this.refresh(true)
      return data
    } catch {
      return { ok: false, error: 'network-error', testedAt: new Date().toISOString() }
    }
  }

  highestPendingForSession(sessionId: string): PublicInboxItem | undefined {
    const pending = this.state.snapshot?.inbox ?? []
    return pending.find(item => item.sessionId === sessionId && (item.level === 'C3' || item.level === 'C2'))
  }

  private findItem(id: string): PublicInboxItem | undefined {
    return this.allItemsOf(this.state.snapshot).find(item => item.id === id)
  }

  private allItemsOf(snapshot: PublicSnapshot | undefined): PublicInboxItem[] {
    if (!snapshot) return []
    return [...snapshot.inbox, ...(snapshot.scheduled ?? []), ...(snapshot.activity ?? [])]
  }

  private connectEventStream(): void {
    if (this.disposed || typeof fetch !== 'function' || typeof ReadableStream === 'undefined') return
    if (this.sseReconnectTimer !== undefined) {
      clearTimeout(this.sseReconnectTimer)
      this.sseReconnectTimer = undefined
    }
    this.sseAbort?.abort()
    const controller = new AbortController()
    this.sseAbort = controller
    const epoch = ++this.sseEpoch
    this.sseStreamActive = true

    void (async () => {
      let sawConnected = false
      let sawRotate = false
      let retryAfterMs: number | undefined
      let reader: ReadableStreamDefaultReader<Uint8Array> | undefined
      let watchdog: ReturnType<typeof setTimeout> | undefined
      const resetWatchdog = (ms: number): void => {
        if (watchdog !== undefined) clearTimeout(watchdog)
        watchdog = setTimeout(() => controller.abort(), ms)
      }
      try {
        resetWatchdog(SSE_FIRST_FRAME_TIMEOUT_MS)
        const response = await fetch(`${API_BASE_PATH}/events`, {
          method: 'GET',
          credentials: 'same-origin',
          headers: { accept: 'text/event-stream' },
          signal: controller.signal,
        })
        if (response.status === 503) {
          retryAfterMs = parseRetryAfterMs(response.headers.get('retry-after'))
          throw new Error('SSE HTTP 503')
        }
        const contentType = response.headers.get('content-type')?.toLowerCase() ?? ''
        if (!response.ok || !response.body || !contentType.includes('text/event-stream')) {
          throw new Error(`SSE HTTP ${response.status}`)
        }
        reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        for (;;) {
          resetWatchdog(sawConnected ? SSE_READ_STALL_TIMEOUT_MS : SSE_FIRST_FRAME_TIMEOUT_MS)
          const { done, value } = await reader.read()
          if (done || this.disposed || epoch !== this.sseEpoch) break
          buffer += decoder.decode(value, { stream: true })
          if (buffer.length > MAX_SSE_BUFFER_CHARS) {
            throw new Error('SSE frame buffer limit exceeded')
          }
          let match = /\r?\n\r?\n/.exec(buffer)
          while (match !== null) {
            const frame = buffer.slice(0, match.index)
            buffer = buffer.slice(match.index + match[0].length)
            const kind = this.handleSseFrame(frame)
            if (kind === 'connected') {
              sawConnected = true
              this.sseBackoffMs = 1_500
              if (!this.state.sseConnected) {
                this.patchState({ sseConnected: true })
                this.rescheduleFallbackPoll()
              }
            } else if (kind === 'rotate') {
              sawRotate = true
            }
            match = /\r?\n\r?\n/.exec(buffer)
          }
        }
      } catch {
        // Reconnect below unless disposed or superseded by a newer epoch.
      } finally {
        if (watchdog !== undefined) clearTimeout(watchdog)
        if (reader !== undefined) {
          try { await reader.cancel() } catch { /* ignore */ }
          try { reader.releaseLock() } catch { /* ignore */ }
        }
        if (epoch === this.sseEpoch) {
          this.sseStreamActive = false
        }
        if (!this.disposed && epoch === this.sseEpoch && this.sseAbort === controller) {
          const cleanRotation = sawConnected && sawRotate
          if (cleanRotation) {
            const hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden'
            const nextDelay = hidden ? 2_000 : 150
            this.sseReconnectTimer = setTimeout(() => {
              this.sseReconnectTimer = undefined
              this.connectEventStream()
            }, nextDelay)
          } else {
            const wasConnected = this.state.sseConnected
            if (wasConnected) {
              this.patchState({ sseConnected: false })
              this.rescheduleFallbackPoll()
            }
            const jitter = 0.75 + Math.random() * 0.5
            const delay = retryAfterMs ?? Math.round(this.sseBackoffMs * jitter)
            this.sseBackoffMs = Math.min(30_000, this.sseBackoffMs * 2)
            this.sseReconnectTimer = setTimeout(() => {
              this.sseReconnectTimer = undefined
              this.connectEventStream()
            }, delay)
          }
        }
      }
    })()
  }

  private restartEventStream(): void {
    if (this.sseReconnectTimer !== undefined) {
      clearTimeout(this.sseReconnectTimer)
      this.sseReconnectTimer = undefined
    }
    this.sseBackoffMs = 1_500
    this.connectEventStream()
  }

  private handleSseFrame(frame: string): 'connected' | 'delta' | 'rotate' | 'ignored' {
    const lines = frame.split(/\r?\n/)
    let eventName = 'message'
    let data = ''
    for (const line of lines) {
      if (line.startsWith(':')) continue
      if (line.startsWith('event:')) eventName = line.slice(6).trim()
      else if (line.startsWith('data:')) data += line.slice(5).trim()
    }
    if (!data) return 'ignored'
    try {
      const parsed = JSON.parse(data) as { revision?: number }
      if (eventName === 'rotate') return 'rotate'
      if ((eventName === 'delta' || eventName === 'connected') && typeof parsed.revision === 'number' && Number.isFinite(parsed.revision)) {
        const currentRev = this.state.snapshot?.revision
        if (currentRev === undefined || parsed.revision < currentRev) {
          this.etag = undefined
          void this.refresh(true)
        } else if (parsed.revision !== currentRev) {
          void this.refresh(false)
        }
        return eventName
      }
    } catch { /* ignore malformed frame */ }
    return 'ignored'
  }

  private rescheduleFallbackPoll(): void {
    if (this.pollTimer !== undefined) {
      clearTimeout(this.pollTimer)
      this.pollTimer = undefined
    }
    this.scheduleFallbackPoll()
  }

  private scheduleFallbackPoll(): void {
    if (this.disposed) return
    const hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden'
    // When SSE is active, fallback poll is just a 60s safety net; when SSE is down, poll briskly.
    const delayMs = this.state.sseConnected ? 60_000 : hidden ? 20_000 : 5_000
    this.pollTimer = setTimeout(() => {
      void this.refresh(false).finally(() => this.scheduleFallbackPoll())
    }, delayMs)
  }

  private reconcileActiveNotifications(snapshot: PublicSnapshot): void {
    const activeIds = new Set(
      snapshot.inbox
        .filter(item => item.status === 'open' || item.status === 'seen')
        .map(item => item.id),
    )
    for (const [key, entry] of this.activeNotifications) {
      if (!activeIds.has(entry.itemId)) {
        try { entry.notification.close() } catch { /* ignore */ }
        this.activeNotifications.delete(key)
      }
    }
  }

  private maybePlayMilestoneSound(snapshot: PublicSnapshot): void {
    if (!snapshot.settings.soundEnabled || snapshot.status.delivery.quietHours.active) return
    const now = Date.now()
    for (const item of snapshot.activity ?? []) {
      if (!item.milestone || item.reasonCode !== 'TASK_COMPLETED') continue
      if (this.playedMilestoneSounds.has(item.id)) continue
      addBounded(this.playedMilestoneSounds, item.id)
      const occurred = Date.parse(item.occurredAt)
      if (Number.isFinite(occurred) && now - occurred <= 30_000 && this.tabPresence.claimMilestoneChime(item.id)) {
        playSubtleChime('C1')
      }
    }
  }

  private currentMainViewSessionId(): string | undefined {
    const ids = Object.keys(this.state.sessionMeta)
    for (const sid of ids) {
      if (this.isMainViewSession(sid)) return sid
    }
    return undefined
  }

  private publishTabPresence(): void {
    const visible = typeof document !== 'undefined' && document.visibilityState === 'visible'
    const focused = visible && typeof document !== 'undefined' && typeof document.hasFocus === 'function' && document.hasFocus()
    const activePanelId = this.readActivePanelId()
    const sessionId = focused && activePanelId === null ? this.currentMainViewSessionId() : undefined
    this.tabPresence.publish({ focused, activePanelId, sessionId })
  }

  private async dispatchNotifications(snapshot: PublicSnapshot): Promise<void> {
    if (typeof window === 'undefined') return
    const caps = detectBrowserCapabilities()
    const canPopup = 'Notification' in window && window.Notification.permission === 'granted' && caps.secureContext
    const canSound = snapshot.settings.soundEnabled === true && !snapshot.status.delivery.quietHours.active
    if (!canPopup && !canSound) return

    const claim = async (item: PublicInboxItem): Promise<NotificationClaim> => {
      try {
        const response = await fetch(`${API_BASE_PATH}/action`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({
            schemaVersion: ATTENTION_PROTOCOL_VERSION,
            requestId: randomId(),
            id: item.id,
            action: 'notification-claim',
            notificationGeneration: notificationGeneration(item),
            notificationClientInstance: this.clientInstance,
            notificationExpiresAt: new Date(Date.now() + 90_000).toISOString(),
          }),
        })
        if (!response.ok) return 'unavailable'
        const data = (await response.json()) as { result?: { outcome?: NotificationClaim } }
        return data.result?.outcome ?? 'unavailable'
      } catch {
        return 'unavailable'
      }
    }

    const fg = {
      visibilityState: typeof document !== 'undefined' ? document.visibilityState : 'hidden',
      hasFocus: typeof document !== 'undefined' && typeof document.hasFocus === 'function' ? document.hasFocus() : false,
      activePanelId: this.readActivePanelId(),
      isMainViewSession: (sessionId: string) => this.isMainViewSession(sessionId),
      getPendingInteraction: (sessionId: string) => this.readPendingInteraction(sessionId),
      isFocusedInOtherTab: (sessionId: string) => this.tabPresence.isSessionFocusedElsewhere(sessionId),
      activeC3CountForSession: (sessionId: string) => snapshot.inbox.filter(
        candidate => candidate.sessionId === sessionId
          && (candidate.reasonCode === 'HUMAN_APPROVAL_REQUIRED' || candidate.reasonCode === 'HUMAN_QUESTION_PENDING')
          && (candidate.status === 'open' || candidate.status === 'seen'),
      ).length,
    }
    const eligibleItems = snapshot.inbox.filter(item => !shouldSuppressLocalPopup(item, fg))

    // Sound-only fallback when browser popups are unavailable: do not burn popup claim leases without receipt.
    if (!canPopup) {
      if (canSound) {
        for (const item of eligibleItems) {
          if ((item.action !== 'INTERRUPT' && item.action !== 'ESCALATE') || item.notificationEligible === false) continue
          if (item.level !== 'C3' && item.level !== 'C2') continue
          const key = notificationKey(item)
          if (this.playedAlertSounds.has(key)) continue
          addBounded(this.playedAlertSounds, key)
          playSubtleChime(item.level)
        }
      }
      return
    }

    // Serialize per notificationKey BEFORE awaiting claim to eliminate concurrent duplicate-grant races.
    const guardedClaim = async (item: PublicInboxItem): Promise<NotificationClaim> => {
      const key = notificationKey(item)
      if (this.inFlightClaims.has(key) || this.attemptedNotifications.has(key)) return 'already-claimed'
      this.inFlightClaims.add(key)
      try {
        return await claim(item)
      } finally {
        this.inFlightClaims.delete(key)
      }
    }

    for await (const item of claimNotificationBatch(eligibleItems, this.attemptedNotifications, guardedClaim)) {
      if (this.disposed) break
      const key = notificationKey(item)
      addBounded(this.attemptedNotifications, key)
      // Re-verify latest generation after async claim to avoid firing stale generations.
      const latestItem = this.findItem(item.id)
      if (latestItem !== undefined && (notificationKey(latestItem) !== key || (latestItem.status !== 'open' && latestItem.status !== 'seen'))) {
        continue
      }
      if (canSound && (item.level === 'C3' || item.level === 'C2') && !this.playedAlertSounds.has(key)) {
        addBounded(this.playedAlertSounds, key)
        playSubtleChime(item.level)
      }
      const attemptId = await sha256Hex16(`${this.clientInstance}:${key}:${Date.now()}`)
      if (this.disposed) break
      const titleKey = `notification.title.${item.reasonCode}`
      const title = (this.state.locale === 'zh' ? zh : en)[titleKey as LocaleKey] ?? `DeepCanary · ${item.level}`
      // Privacy rule: OS notification body uses localized reason + non-prose short ref only (never raw session title prose or directory names).
      const shortRef = item.sessionId ? `#${item.sessionId.slice(0, 8)} · ` : ''
      const bodyText = `${shortRef}${this.formatReason(item)}`
      const tag = `dsh-deepcanary:${key}`
      const [notificationRef, tagRef, bodyFingerprint] = await Promise.all([
        sha256Hex16(`${key}:notification`),
        sha256Hex16(`${key}:tag`),
        sha256Hex16(bodyText),
      ])
      const reportStage = (stage: 'constructed' | 'clicked' | 'error'): void => {
        void fetch(`${API_BASE_PATH}/action`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({
            schemaVersion: ATTENTION_PROTOCOL_VERSION,
            requestId: randomId(),
            id: item.id,
            action: 'notification-delivery',
            notificationGeneration: notificationGeneration(item),
            notificationStage: stage,
            notificationAttemptId: attemptId,
            notificationRef,
            tagRef,
            titleKey,
            bodyFingerprint,
            observedAt: new Date().toISOString(),
          }),
        }).catch(() => undefined)
      }
      try {
        const notif = new window.Notification(title, {
          body: bodyText,
          tag,
          requireInteraction: item.level === 'C3',
        })
        this.activeNotifications.set(key, { itemId: item.id, notification: notif })
        reportStage('constructed')
        notif.onclick = () => {
          reportStage('clicked')
          handleNotificationClick(
            notif,
            item.id,
            () => { try { window.focus() } catch { /* ignore */ } },
            targetId => { this.openMainPanel(targetId) },
            item.sessionId ? sid => openAttentionSession(this.ctx, sid) : undefined,
            undefined,
            undefined,
            item.sessionId,
            targetId => {
              this.patchState({ drawerOpen: false })
              try { this.ctx.layout?.selectPanel?.(null) } catch { /* ignore */ }
              if (item.status === 'open') void this.performAction(targetId, 'seen')
            },
          )
          this.activeNotifications.delete(key)
        }
        notif.onerror = () => { reportStage('error') }
        notif.onclose = () => { this.activeNotifications.delete(key) }
        if (item.level === 'C3' && snapshot.settings.openOnCritical) {
          this.openMainPanel(item.id)
        }
      } catch {
        reportStage('error')
      }
    }
  }

  private readActivePanelId(): string | null | undefined {
    try {
      const panelInfo = this.ctx.layout?.panelInfo?.getSnapshot?.()
      if (panelInfo === undefined) return undefined
      return panelInfo.activePanelId ?? null
    } catch {
      return undefined
    }
  }

  private isMainViewSession(sessionId: string): boolean {
    try {
      const retain = this.ctx.sessions?.retainInfo?.(sessionId)?.getSnapshot?.()
      return (retain?.retainedBy?.mainView ?? 0) > 0
    } catch {
      return false
    }
  }

  private readPendingInteraction(sessionId: string): PendingInteractionFact | undefined {
    try {
      const uiSession = this.uiSessionRef ?? (typeof this.ctx.get === 'function' ? (this.ctx.get('uiSession') as UiSessionLike | undefined) : this.ctx.uiSession)
      const fromStatus = uiSession?.sessionStatus?.getSnapshot?.()?.get(sessionId)?.pendingInteraction
      if (fromStatus !== undefined) return fromStatus
      return uiSession?.pendingInteractions?.getSnapshot?.()?.get(sessionId)
    } catch {
      return undefined
    }
  }

  private detectLocale(): 'zh' | 'en' {
    try {
      const current = this.ctx.locale?.current?.getSnapshot?.()
      if (typeof current === 'string') return current.toLowerCase().startsWith('zh') ? 'zh' : 'en'
    } catch { /* ignore */ }
    if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('zh')) return 'zh'
    return 'en'
  }

  private readSessionMeta(): Record<string, SessionCatalogMeta> {
    const out: Record<string, SessionCatalogMeta> = {}
    try {
      const snap = this.ctx.sessions?.list?.getSnapshot?.() as {
        byId?: Record<string, { title?: string; cwd?: string; workspacePath?: string }>
      } | undefined
      if (!snap?.byId) return out
      for (const [sid, entry] of Object.entries(snap.byId)) {
        const ws = shortWorkspaceLabel(entry?.cwd ?? entry?.workspacePath)
        out[sid] = {
          ...(entry?.title ? { title: entry.title } : {}),
          ...(ws ? { workspaceLabel: ws } : {}),
        }
      }
    } catch { /* ignore */ }
    return out
  }

  private syncSessionCatalog(): void {
    const next = this.readSessionMeta()
    this.patchState({ sessionMeta: next })
  }

  private patchState(partial: Partial<ClientState>): void {
    this.state = { ...this.state, ...partial }
    for (const listener of this.listeners) listener()
  }
}
