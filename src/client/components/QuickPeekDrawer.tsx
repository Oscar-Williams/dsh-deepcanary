import React, { useEffect, useMemo, useSyncExternalStore } from 'react'
import type { PublicInboxItem } from '../../types.js'
import type { CanaryController } from '../store/canary-controller.js'
import type { LocaleKey } from '../locales/zh.js'
import { formatRelativeTime } from './TaskList.js'
import { CanaryMarkIcon, ClockIcon, CloseIcon, ExpandPanelIcon, ExternalIcon } from './Icons.js'

interface DrawerProps {
  controller: CanaryController
}

/**
 * Select cross-session actionable alerts independently of main-inbox tab/search state.
 * C3 strictly precedes C2; within each level, longest-waiting items surface first.
 */
export function selectQuickPeekItems(inbox: readonly PublicInboxItem[] | undefined): PublicInboxItem[] {
  if (!inbox || inbox.length === 0) return []
  return inbox
    .filter(item => (item.level === 'C3' || item.level === 'C2') && (item.status === 'open' || item.status === 'seen'))
    .sort((left, right) => {
      const levelDiff = Number(right.level.slice(1)) - Number(left.level.slice(1))
      if (levelDiff !== 0) return levelDiff
      const leftTs = Date.parse(left.occurredAt)
      const rightTs = Date.parse(right.occurredAt)
      if (Number.isFinite(leftTs) && Number.isFinite(rightTs) && leftTs !== rightTs) {
        return leftTs - rightTs
      }
      return left.id.localeCompare(right.id)
    })
}

export function QuickPeekTrigger({ controller }: DrawerProps): React.ReactElement {
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  const urgent = useMemo(() => selectQuickPeekItems(state.snapshot?.inbox), [state.snapshot?.inbox])
  const c3Count = urgent.filter(item => item.level === 'C3').length
  const total = urgent.length

  return (
    <button
      type="button"
      className="dc-sidebar-trigger"
      data-deepcanary-trigger=""
      aria-expanded={state.drawerOpen}
      aria-label={controller.t('nav.quickPeek')}
      title={controller.t('nav.quickPeek')}
      onClick={() => controller.toggleDrawer()}
    >
      <CanaryMarkIcon size={15} />
      {total > 0 && (
        <span className={`dc-badge-mini${c3Count > 0 ? ' is-C3' : ' is-C2'}`}>
          {total > 99 ? '99+' : total}
        </span>
      )}
    </button>
  )
}

export function QuickPeekDrawer({ controller }: DrawerProps): React.ReactElement | null {
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)

  const closeAndRestoreFocus = (): void => {
    controller.setDrawerOpen(false)
    if (typeof document !== 'undefined') {
      document.querySelector<HTMLElement>('[data-deepcanary-trigger]')?.focus()
    }
  }

  useEffect(() => {
    if (!state.drawerOpen || typeof window === 'undefined') return
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeAndRestoreFocus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [state.drawerOpen, controller])

  const urgentItems = useMemo(() => selectQuickPeekItems(state.snapshot?.inbox), [state.snapshot?.inbox])

  if (!state.drawerOpen) return null

  const c3Count = urgentItems.filter(item => item.level === 'C3').length
  const c2Count = urgentItems.length - c3Count
  const writeFailed = state.snapshot?.status.persistence?.state === 'write-failed'
  const statusDotClass = writeFailed || state.error ? 'is-C3' : state.sseConnected ? 'is-ok' : 'is-C2'
  const statusLabel = writeFailed
    ? controller.t('health.writeFailed')
    : state.error
      ? controller.t('health.degraded')
      : state.sseConnected
        ? controller.t('health.ok')
        : controller.t('health.polling')

  const handleJump = (item: PublicInboxItem): void => {
    if (!controller.openItemInDsh(item)) {
      controller.openMainPanel(item.id)
    }
  }

  return (
    <div className="dc-drawer-backdrop">
      <div
        role="dialog"
        aria-modal="false"
        aria-label={controller.t('brand.name')}
        data-deepcanary-panel=""
        className="dc-root dc-drawer"
      >
        <header className="dc-header">
          <div className="dc-header-title">
            <CanaryMarkIcon size={16} />
            <h2>{controller.t('peek.title')}</h2>
          </div>
          <div className="dc-header-actions">
            <span className="dc-peek-status" role="status">
              <span className={`dc-dot ${statusDotClass}`} style={{ marginTop: 0 }} aria-hidden="true" />
              <span>{statusLabel}</span>
            </span>
            <button
              type="button"
              className="dc-icon-btn"
              title={controller.t('nav.openMainPanel')}
              aria-label={controller.t('nav.openMainPanel')}
              onClick={() => controller.openMainPanel(urgentItems[0]?.id)}
            >
              <ExpandPanelIcon size={15} />
            </button>
            <button
              type="button"
              className="dc-icon-btn"
              data-deepcanary-close=""
              title={controller.t('nav.closeDrawer')}
              aria-label={controller.t('nav.closeDrawer')}
              onClick={closeAndRestoreFocus}
            >
              <CloseIcon size={15} />
            </button>
          </div>
        </header>

        <div className="dc-peek-summary-bar">
          <span>{controller.t('peek.summary', { total: urgentItems.length, c3: c3Count, c2: c2Count })}</span>
        </div>

        <div className="dc-peek-list">
          {urgentItems.length === 0 ? (
            <div className="dc-empty">
              <h3>{controller.t('peek.emptyTitle')}</h3>
              <p>{controller.t('peek.emptyBody')}</p>
            </div>
          ) : (
            urgentItems.map(item => {
              const meta = item.sessionId ? state.sessionMeta[item.sessionId] : undefined
              const contextLabel = [meta?.workspaceLabel, meta?.title].filter(Boolean).join(' · ')
                || (item.sessionId ? item.sessionId.slice(0, 12) : 'DSH Host')
              const sourceKey = (`source.${item.task?.kind ?? 'session'}`) as LocaleKey
              const waitText = formatRelativeTime(item.occurredAt, controller, true)
              const canOpen = controller.canOpenItem(item)

              return (
                <article key={item.id} className="dc-peek-card" data-deepcanary-peek-item={item.id}>
                  <div className="dc-peek-card-top">
                    <span className={`dc-level-badge is-${item.level}`}>{item.level}</span>
                    <span className="dc-source-tag">{controller.t(sourceKey)}</span>
                    <span className={`dc-row-time${item.level === 'C3' ? ' is-urgent' : ''}`}>{waitText}</span>
                  </div>
                  <div className="dc-peek-card-reason">{controller.formatReason(item)}</div>
                  <div className="dc-peek-card-origin">{contextLabel}</div>
                  <div className="dc-peek-card-actions">
                    {item.sessionId && (
                      <button
                        type="button"
                        className="dc-btn is-primary is-sm"
                        onClick={() => handleJump(item)}
                      >
                        <ExternalIcon size={12} />
                        <span>{canOpen ? controller.t('action.openSession') : controller.t('nav.openMainPanel')}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="dc-btn is-sm"
                      onClick={() => { void controller.performAction(item.id, 'snooze', { minutes: 15 }) }}
                    >
                      <ClockIcon size={12} />
                      <span>{controller.t('action.snooze')} 15m</span>
                    </button>
                  </div>
                </article>
              )
            })
          )}
        </div>

        <footer className="dc-peek-footer">
          <button
            type="button"
            className="dc-btn is-sm"
            style={{ width: '100%' }}
            onClick={() => controller.openMainPanel(urgentItems[0]?.id)}
          >
            <ExpandPanelIcon size={13} />
            <span>{controller.t('peek.openAll')}</span>
          </button>
        </footer>
      </div>
    </div>
  )
}
