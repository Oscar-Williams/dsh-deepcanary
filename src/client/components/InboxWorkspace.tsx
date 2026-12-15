import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { PublicInboxItem } from '../../types.js'
import type { CanaryController, InboxTab } from '../store/canary-controller.js'
import { TaskList } from './TaskList.js'
import { TaskDetail } from './TaskDetail.js'
import {
  CanaryMarkIcon,
  CheckCircleIcon,
  CloseIcon,
  ExpandPanelIcon,
  KeyboardIcon,
  RefreshIcon,
  SearchIcon,
  SettingsIcon,
} from './Icons.js'

interface InboxWorkspaceProps {
  controller: CanaryController
  variant: 'main' | 'drawer'
  onCloseDrawer?: () => void
  useDocumentViewport?: () => { readonly width: number; readonly height: number }
  useMobile?: () => boolean
}

export function InboxWorkspace({ controller, variant, onCloseDrawer, useDocumentViewport, useMobile }: InboxWorkspaceProps): React.ReactElement {
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const healthMenuRef = useRef<HTMLDivElement | null>(null)
  const shortcutsMenuRef = useRef<HTMLDivElement | null>(null)
  const [healthOpen, setHealthOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [snoozeOpen, setSnoozeOpen] = useState(false)
  const [narrowDetailMode, setNarrowDetailMode] = useState(false)
  const hostViewport = useDocumentViewport?.()
  const hostMobile = useMobile?.()
  const [fallbackNarrow, setFallbackNarrow] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 820 : false))

  useEffect(() => {
    if (useDocumentViewport !== undefined || useMobile !== undefined || typeof window === 'undefined') return
    const onResize = (): void => { setFallbackNarrow(window.innerWidth < 820) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [useDocumentViewport, useMobile])

  useEffect(() => {
    if (!healthOpen && !shortcutsOpen) return
    if (typeof document === 'undefined') return
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as Node | null
      if (!target) return
      if (healthOpen && !healthMenuRef.current?.contains(target)) setHealthOpen(false)
      if (shortcutsOpen && !shortcutsMenuRef.current?.contains(target)) setShortcutsOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [healthOpen, shortcutsOpen])

  const narrowViewport = hostMobile === true || (hostViewport !== undefined ? hostViewport.width < 820 : fallbackNarrow)

  const snapshot = state.snapshot
  const pendingItems = snapshot?.inbox ?? []
  const scheduledItems = snapshot?.scheduled ?? []
  const activityItems = snapshot?.activity ?? []
  const c3Count = pendingItems.filter(item => item.level === 'C3').length
  const webhookStatus = snapshot?.status.delivery.webhook

  const workspaceOptions = useMemo(() => {
    const names = new Set<string>()
    for (const item of [...pendingItems, ...scheduledItems, ...activityItems]) {
      const meta = item.sessionId ? state.sessionMeta[item.sessionId] : undefined
      const label = item.workspaceLabel ?? meta?.workspaceLabel
      if (label) names.add(label)
    }
    return [...names].sort((a, b) => a.localeCompare(b))
  }, [pendingItems, scheduledItems, activityItems, state.sessionMeta])

  const visibleItems = useMemo(() => {
    const raw: PublicInboxItem[] = state.activeTab === 'pending'
      ? pendingItems
      : state.activeTab === 'scheduled'
        ? scheduledItems
        : activityItems
    const query = state.search.trim().toLowerCase()
    return raw.filter(item => {
      if (state.activeTab === 'pending' && state.levelFilter !== 'all' && item.level !== state.levelFilter) return false
      const meta = item.sessionId ? state.sessionMeta[item.sessionId] : undefined
      const itemWs = item.workspaceLabel ?? meta?.workspaceLabel
      if (state.workspaceFilter !== 'all' && itemWs !== state.workspaceFilter) return false
      if (!query) return true
      const haystack = [
        controller.formatReason(item),
        item.reasonCode,
        meta?.title,
        itemWs,
        typeof item.messageParams?.toolName === 'string' ? item.messageParams.toolName : '',
      ].filter(Boolean).join(' ').toLowerCase()
      return haystack.includes(query)
    })
  }, [state.activeTab, state.levelFilter, state.workspaceFilter, state.search, pendingItems, scheduledItems, activityItems, state.sessionMeta, controller])

  const selectedItem = visibleItems.find(item => item.id === state.selectedId) ?? visibleItems[0]

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (variant === 'main' && typeof document !== 'undefined' && document.querySelector('[role="dialog"]')) return
      const target = event.target as HTMLElement | null
      const typing = target !== null && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
      if (event.key === 'Escape') {
        if (shortcutsOpen) { setShortcutsOpen(false); return }
        if (snoozeOpen) { setSnoozeOpen(false); return }
        if (healthOpen) { setHealthOpen(false); return }
        if (typing) { target.blur(); return }
        if (state.search) { controller.setSearch(''); return }
        if (narrowDetailMode) { setNarrowDetailMode(false); return }
        if (variant === 'drawer' && onCloseDrawer) { onCloseDrawer(); return }
        if (variant === 'main') {
          event.preventDefault()
          controller.closeMainPanel()
        }
        return
      }
      if (typing || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === '/') {
        event.preventDefault()
        searchInputRef.current?.focus()
        return
      }
      if (visibleItems.length === 0) return
      const currentIdx = Math.max(0, visibleItems.findIndex(item => item.id === selectedItem?.id))
      if (event.key === 'j' || event.key === 'ArrowDown') {
        event.preventDefault()
        const next = visibleItems[Math.min(visibleItems.length - 1, currentIdx + 1)]
        if (next) controller.selectItem(next.id)
      } else if (event.key === 'k' || event.key === 'ArrowUp') {
        event.preventDefault()
        const prev = visibleItems[Math.max(0, currentIdx - 1)]
        if (prev) controller.selectItem(prev.id)
      } else if (event.key === 'Enter' && selectedItem) {
        event.preventDefault()
        controller.openItemInDsh(selectedItem)
      } else if (event.key === 'e' && selectedItem && (selectedItem.status === 'open' || selectedItem.status === 'seen')) {
        event.preventDefault()
        void controller.performAction(selectedItem.id, 'acknowledge')
      } else if (event.key === 's' && selectedItem && (selectedItem.status === 'open' || selectedItem.status === 'seen')) {
        event.preventDefault()
        setSnoozeOpen(open => !open)
      } else if (event.key === 'm' && selectedItem && (selectedItem.status === 'open' || selectedItem.status === 'seen')) {
        event.preventDefault()
        void controller.performAction(selectedItem.id, 'mute')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [shortcutsOpen, snoozeOpen, healthOpen, state.search, narrowDetailMode, variant, onCloseDrawer, visibleItems, selectedItem, controller])

  const singleColumn = variant === 'drawer' || narrowViewport
  const writeFailed = snapshot?.status.persistence?.state === 'write-failed'
  const statusDotClass = writeFailed || state.error ? 'is-C3' : state.sseConnected ? 'is-ok' : 'is-C2'
  const statusLabel = writeFailed
    ? controller.t('health.writeFailed')
    : state.error
      ? controller.t('health.degraded')
      : state.sseConnected
        ? controller.t('health.ok')
        : controller.t('health.polling')

  const tabs: Array<{ id: InboxTab; label: string; count: number; urgent?: boolean }> = [
    { id: 'pending', label: controller.t('tabs.pending'), count: pendingItems.length, urgent: c3Count > 0 },
    { id: 'scheduled', label: controller.t('tabs.scheduled'), count: scheduledItems.length },
    { id: 'activity', label: controller.t('tabs.activity'), count: activityItems.length },
  ]

  const hasActiveFilters = state.search.trim().length > 0
    || (state.activeTab === 'pending' && state.levelFilter !== 'all')
    || state.workspaceFilter !== 'all'

  const emptyTitle = state.search.trim().length > 0
    ? controller.t('empty.searchTitle')
    : hasActiveFilters
      ? controller.t('empty.filteredTitle')
      : state.activeTab === 'pending'
        ? controller.t('empty.pendingTitle')
        : state.activeTab === 'scheduled'
          ? controller.t('empty.scheduledTitle')
          : controller.t('empty.activityTitle')

  const emptyBody = state.search.trim().length > 0
    ? controller.t('empty.searchBody')
    : hasActiveFilters
      ? controller.t('empty.filteredBody')
      : state.activeTab === 'pending'
        ? controller.t('empty.pendingBody')
        : state.activeTab === 'scheduled'
          ? controller.t('empty.scheduledBody')
          : controller.t('empty.activityBody')

  const notifStatusText = !state.capabilities.secureContext
    ? controller.t('health.notifInsecure')
    : state.capabilities.notificationPermission === 'granted'
      ? controller.t('health.notifGranted')
      : state.capabilities.notificationPermission === 'denied'
        ? controller.t('health.notifDenied')
        : controller.t('health.notifDefault')

  const clearFilters = (): void => {
    controller.setSearch('')
    controller.setLevelFilter('all')
    controller.setWorkspaceFilter('all')
  }

  return (
    <div className="dc-root dc-main-shell" data-deepcanary-workspace={variant}>
      <header className="dc-header">
        <div className="dc-header-title">
          <CanaryMarkIcon size={17} />
          {variant === 'main' ? <h1>{controller.t('brand.name')}</h1> : <h2>{controller.t('brand.name')}</h2>}
        </div>
        <div className="dc-header-actions">
          <div className="dc-menu-wrap" ref={healthMenuRef}>
            <button
              type="button"
              className="dc-health-pill"
              role="status"
              aria-expanded={healthOpen}
              onClick={() => { setShortcutsOpen(false); setHealthOpen(open => !open) }}
            >
              <span className={`dc-dot ${statusDotClass}`} style={{ marginTop: 0 }} />
              <span>{statusLabel}</span>
              {snapshot && snapshot.status.sessions > 0 && (
                <span>· {controller.t('health.sessionsCount', { n: snapshot.status.sessions })}</span>
              )}
            </button>
            {healthOpen && (
              <div className="dc-popover is-right dc-health-panel">
                <div className="dc-health-row">
                  <span>{controller.t('health.sseLabel')}</span>
                  <strong>{controller.t(state.sseConnected ? 'health.sseLive' : 'health.sseFallback')}</strong>
                </div>
                <div className="dc-health-row">
                  <span>{controller.t('health.notifLabel')}</span>
                  <strong>{notifStatusText}</strong>
                </div>
                <div className="dc-health-row">
                  <span>{controller.t('health.webhookLabel')}</span>
                  <strong>
                    {webhookStatus?.lastOutcome === 'error'
                      ? controller.t('health.webhookError', { error: webhookStatus.lastError ?? (webhookStatus.lastStatusCode ? `HTTP ${webhookStatus.lastStatusCode}` : 'error') })
                      : controller.t(snapshot?.settings.webhook.enabled ? 'health.webhookOn' : 'health.webhookOff')}
                  </strong>
                </div>
                {snapshot && (
                  <>
                    <div className="dc-health-row">
                      <span>{controller.t('health.budgetLabel')}</span>
                      <strong className="dc-mono">
                        {snapshot.status.delivery.interruptBudget.remaining}/{snapshot.status.delivery.interruptBudget.limit}
                      </strong>
                    </div>
                    <div className="dc-health-row">
                      <span>{controller.t('health.versionLabel')}</span>
                      <strong className="dc-mono">{snapshot.status.plugin.version}</strong>
                    </div>
                  </>
                )}
                {state.capabilities.notificationApi && state.capabilities.secureContext && state.capabilities.notificationPermission === 'default' && (
                  <button
                    type="button"
                    className="dc-btn is-primary is-sm"
                    onClick={() => { void controller.requestNotificationPermission() }}
                  >
                    {controller.t('action.enableBrowserNotif')}
                  </button>
                )}
                <button
                  type="button"
                  className="dc-btn is-sm"
                  onClick={() => { setHealthOpen(false); void controller.performAction('', 'retry') }}
                >
                  <RefreshIcon size={13} />
                  <span>{controller.t('action.refresh')}</span>
                </button>
              </div>
            )}
          </div>

          {variant === 'main' && !narrowViewport && (
            <div className="dc-menu-wrap" ref={shortcutsMenuRef}>
              <button
                type="button"
                className="dc-icon-btn"
                title={controller.t('nav.shortcuts')}
                aria-label={controller.t('nav.shortcuts')}
                aria-expanded={shortcutsOpen}
                onClick={() => { setHealthOpen(false); setShortcutsOpen(open => !open) }}
              >
                <KeyboardIcon size={15} />
              </button>
              {shortcutsOpen && (
                <div className="dc-popover is-right dc-shortcuts-panel">
                  <div className="dc-shortcuts-title">{controller.t('detail.shortcutsTitle')}</div>
                  <div className="dc-shortcut-row">
                    <span>{controller.t('detail.shortcutNav')}</span>
                    <span className="dc-kbd-group"><kbd className="dc-kbd">J</kbd><kbd className="dc-kbd">K</kbd></span>
                  </div>
                  <div className="dc-shortcut-row">
                    <span>{controller.t('detail.shortcutOpen')}</span>
                    <kbd className="dc-kbd">Enter</kbd>
                  </div>
                  <div className="dc-shortcut-row">
                    <span>{controller.t('detail.shortcutAck')}</span>
                    <kbd className="dc-kbd">E</kbd>
                  </div>
                  <div className="dc-shortcut-row">
                    <span>{controller.t('detail.shortcutSnooze')}</span>
                    <kbd className="dc-kbd">S</kbd>
                  </div>
                  <div className="dc-shortcut-row">
                    <span>{controller.t('detail.shortcutMute')}</span>
                    <kbd className="dc-kbd">M</kbd>
                  </div>
                  <div className="dc-shortcut-row">
                    <span>{controller.t('detail.shortcutSearch')}</span>
                    <kbd className="dc-kbd">/</kbd>
                  </div>
                  <div className="dc-shortcut-row">
                    <span>{controller.t('detail.shortcutClose')}</span>
                    <kbd className="dc-kbd">Esc</kbd>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className="dc-icon-btn"
            title={controller.t('nav.openSettings')}
            aria-label={controller.t('nav.openSettings')}
            onClick={() => controller.openSettings()}
          >
            <SettingsIcon size={15} />
          </button>

          {variant === 'main' && (
            <>
              <span className="dc-header-divider" aria-hidden="true" />
              <button
                type="button"
                className="dc-icon-btn"
                data-deepcanary-close-main=""
                title={controller.t('nav.closePanel')}
                aria-label={controller.t('nav.closePanel')}
                onClick={() => controller.closeMainPanel()}
              >
                <CloseIcon size={15} />
              </button>
            </>
          )}

          {variant === 'drawer' && (
            <>
              <button
                type="button"
                className="dc-icon-btn"
                title={controller.t('nav.openMainPanel')}
                aria-label={controller.t('nav.openMainPanel')}
                onClick={() => controller.openMainPanel(selectedItem?.id)}
              >
                <ExpandPanelIcon size={15} />
              </button>
              <button
                type="button"
                className="dc-icon-btn"
                data-deepcanary-close=""
                title={controller.t('nav.closeDrawer')}
                aria-label={controller.t('nav.closeDrawer')}
                onClick={onCloseDrawer}
              >
                <CloseIcon size={15} />
              </button>
            </>
          )}
        </div>
      </header>

      {webhookStatus?.lastOutcome === 'error' && (
        <div className="dc-banner is-error dc-inline-alert" role="alert">
          <span>
            {controller.t('health.webhookError', {
              error: webhookStatus.lastError ?? (webhookStatus.lastStatusCode ? `HTTP ${webhookStatus.lastStatusCode}` : 'error'),
            })}
          </span>
          <button type="button" className="dc-btn is-sm" onClick={() => controller.openSettings()}>
            {controller.t('nav.openSettings')}
          </button>
        </div>
      )}

      <div className="dc-toolbar">
        <div className="dc-tabs" role="tablist">
          {tabs.map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={state.activeTab === tab.id}
              className="dc-tab"
              onClick={() => { controller.setTab(tab.id); setNarrowDetailMode(false) }}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className={`dc-tab-count${tab.urgent ? ' is-c3' : ''}`}>{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        <div className="dc-toolbar-right">
          {state.activeTab === 'pending' && variant === 'main' && (
            <div className="dc-chips">
              {(['all', 'C3', 'C2'] as const).map(filter => (
                <button
                  key={filter}
                  type="button"
                  className="dc-chip"
                  aria-pressed={state.levelFilter === filter}
                  onClick={() => controller.setLevelFilter(filter)}
                >
                  {controller.t(filter === 'all' ? 'filter.all' : filter === 'C3' ? 'filter.c3' : 'filter.c2')}
                </button>
              ))}
            </div>
          )}

          {variant === 'main' && workspaceOptions.length >= 2 && (
            <select
              className="dc-ws-select"
              aria-label={controller.t('filter.allWorkspaces')}
              value={workspaceOptions.includes(state.workspaceFilter) ? state.workspaceFilter : 'all'}
              onChange={event => controller.setWorkspaceFilter(event.target.value)}
            >
              <option value="all">{controller.t('filter.allWorkspaces')}</option>
              {workspaceOptions.map(ws => (
                <option key={ws} value={ws}>{ws}</option>
              ))}
            </select>
          )}

          {state.activeTab === 'activity' && activityItems.length > 0 && (
            <button
              type="button"
              className="dc-btn is-ghost is-sm"
              onClick={() => { void controller.performAction('', 'clear-activity') }}
            >
              {controller.t('filter.clearActivity')}
            </button>
          )}

          <div className="dc-search">
            <span className="dc-search-icon"><SearchIcon size={13} /></span>
            <input
              ref={searchInputRef}
              type="search"
              value={state.search}
              placeholder={controller.t('filter.searchPlaceholder')}
              aria-label={controller.t('filter.searchPlaceholder')}
              onChange={event => controller.setSearch(event.target.value)}
            />
          </div>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="dc-body dc-body-empty">
          <div className="dc-empty">
            <span className="dc-empty-icon"><CheckCircleIcon size={20} /></span>
            <h3>{emptyTitle}</h3>
            <p>{emptyBody}</p>
            {hasActiveFilters && (
              <button type="button" className="dc-btn is-sm" style={{ marginTop: 6 }} onClick={clearFilters}>
                {controller.t('filter.clearFilters')}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className={`dc-body${singleColumn ? ' is-single' : ''}`}>
          {(!singleColumn || !narrowDetailMode) && (
            <div className="dc-list-pane">
              <TaskList
                items={visibleItems}
                selectedId={selectedItem?.id}
                sessionMeta={state.sessionMeta}
                controller={controller}
                isScheduledTab={state.activeTab === 'scheduled'}
                onSelect={id => {
                  controller.selectItem(id)
                  setSnoozeOpen(false)
                  if (singleColumn) setNarrowDetailMode(true)
                }}
              />
            </div>
          )}

          {(!singleColumn || narrowDetailMode) && (
            <div className="dc-detail-pane">
              <TaskDetail
                item={selectedItem}
                sessionMeta={state.sessionMeta}
                controller={controller}
                showBack={singleColumn}
                onBack={() => setNarrowDetailMode(false)}
                snoozeMenuOpen={snoozeOpen}
                setSnoozeMenuOpen={setSnoozeOpen}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
