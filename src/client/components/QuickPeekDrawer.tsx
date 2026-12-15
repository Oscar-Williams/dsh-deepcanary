import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { PublicInboxItem } from '../../types.js'
import type { CanaryController } from '../store/canary-controller.js'
import type { LocaleKey } from '../locales/zh.js'
import { formatRelativeTime } from './TaskList.js'
import { CanaryMarkIcon, CheckCircleIcon, ClockIcon, CloseIcon, ExpandPanelIcon, ExternalIcon } from './Icons.js'

interface DrawerProps {
  controller: CanaryController
}

interface AnchorPosition {
  left: number
  bottom: number
  maxHeight: number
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

function readTitlebarClearancePx(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0
  const rootStyle = window.getComputedStyle(document.documentElement)
  const raw = rootStyle.getPropertyValue('--dsh-frame-top-clearance').trim()
    || rootStyle.getPropertyValue('--dsh-windows-titlebar-height').trim()
  const parsed = Number.parseFloat(raw)
  if (Number.isFinite(parsed) && parsed > 0) return parsed
  if (document.documentElement.hasAttribute('data-windows-titlebar')) return 44
  if (document.documentElement.getAttribute('data-platform') === 'darwin') return 48
  return 0
}

/**
 * Anchor the quick-peek popover cleanly above the bottom-left sidebar bell button,
 * clamped inside the viewport and strictly below the native Desktop titlebar.
 */
export function computeQuickPeekAnchor(): AnchorPosition | undefined {
  if (typeof window === 'undefined' || typeof document === 'undefined') return undefined
  const margin = 12
  const vw = window.innerWidth
  const vh = window.innerHeight
  const panelWidth = Math.min(376, Math.max(240, vw - margin * 2))
  const topClearance = readTitlebarClearancePx()
  const trigger = document.querySelector<HTMLElement>('[data-deepcanary-trigger]')
  const rect = trigger?.getBoundingClientRect()

  let left = margin
  let bottom = 76
  if (rect && rect.width > 0 && rect.height > 0) {
    left = Math.max(margin, Math.min(Math.round(rect.left), vw - panelWidth - margin))
    bottom = Math.max(margin, Math.round(vh - rect.top + 8))
  }

  const availableHeight = vh - topClearance - bottom - 16
  if (availableHeight < 220) {
    // Fallback if viewport is extremely short: sit cleanly near the bottom without entering titlebar.
    bottom = margin
  }
  const maxHeight = Math.max(180, Math.min(520, vh - topClearance - bottom - 16))
  return { left, bottom, maxHeight }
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
  const panelRef = useRef<HTMLDivElement | null>(null)
  const [anchor, setAnchor] = useState<AnchorPosition | undefined>(undefined)

  const closeAndRestoreFocus = useCallback((restoreFocus = true): void => {
    controller.setDrawerOpen(false)
    if (restoreFocus && typeof document !== 'undefined') {
      document.querySelector<HTMLElement>('[data-deepcanary-trigger]')?.focus()
    }
  }, [controller])

  useLayoutEffect(() => {
    if (!state.drawerOpen) return
    const updateAnchor = (): void => { setAnchor(computeQuickPeekAnchor()) }
    updateAnchor()
    window.addEventListener('resize', updateAnchor)
    return () => window.removeEventListener('resize', updateAnchor)
  }, [state.drawerOpen])

  useEffect(() => {
    if (!state.drawerOpen || typeof window === 'undefined' || typeof document === 'undefined') return
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeAndRestoreFocus(true)
      }
    }
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as HTMLElement | null
      if (!target) return
      if (panelRef.current?.contains(target)) return
      if (target.closest('[data-deepcanary-trigger]')) return
      closeAndRestoreFocus(false)
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [state.drawerOpen, closeAndRestoreFocus])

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

  const summaryText = c3Count > 0 && c2Count > 0
    ? controller.t('peek.summaryBoth', { c3: c3Count, c2: c2Count })
    : c3Count > 0
      ? controller.t('peek.summaryC3Only', { c3: c3Count })
      : c2Count > 0
        ? controller.t('peek.summaryC2Only', { c2: c2Count })
        : undefined

  const handleJump = (item: PublicInboxItem): void => {
    if (!controller.openItemInDsh(item)) {
      controller.openMainPanel(item.id)
    }
  }

  const inlinePos: React.CSSProperties | undefined = anchor
    ? {
        left: anchor.left,
        bottom: anchor.bottom,
        maxHeight: anchor.maxHeight,
      }
    : undefined

  return (
    <div className="dc-drawer-backdrop">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="false"
        aria-label={controller.t('brand.name')}
        data-deepcanary-panel=""
        className="dc-root dc-drawer"
        style={inlinePos}
      >
        <header className="dc-header dc-peek-header">
          <div className="dc-header-title">
            <CanaryMarkIcon size={15} />
            <h2>{controller.t('peek.title')}</h2>
            {urgentItems.length > 0 && (
              <span className={`dc-tab-count${c3Count > 0 ? ' is-c3' : ''}`}>{urgentItems.length}</span>
            )}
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
              <ExpandPanelIcon size={14} />
            </button>
            <button
              type="button"
              className="dc-icon-btn"
              data-deepcanary-close=""
              title={controller.t('nav.closeDrawer')}
              aria-label={controller.t('nav.closeDrawer')}
              onClick={() => closeAndRestoreFocus(true)}
            >
              <CloseIcon size={14} />
            </button>
          </div>
        </header>

        {summaryText && (
          <div className="dc-peek-summary-bar">
            <span>{summaryText}</span>
          </div>
        )}

        <div className="dc-peek-list">
          {urgentItems.length === 0 ? (
            <div className="dc-empty dc-peek-empty">
              <span className="dc-empty-icon"><CheckCircleIcon size={18} /></span>
              <h3>{controller.t('peek.emptyTitle')}</h3>
              <p>{controller.t('peek.emptyBody')}</p>
            </div>
          ) : (
            urgentItems.map(item => {
              const meta = item.sessionId ? state.sessionMeta[item.sessionId] : undefined
              const contextLabel = [meta?.workspaceLabel, meta?.title].filter(Boolean).join(' · ')
                || (item.sessionId ? item.sessionId.slice(0, 12) : 'DSH Host')
              const sourceKey = (`source.${item.task?.kind ?? 'session'}`) as LocaleKey
              const levelKey = (`level.${item.level}`) as LocaleKey
              const waitText = formatRelativeTime(item.occurredAt, controller, true)
              const canOpen = controller.canOpenItem(item)

              return (
                <article key={item.id} className="dc-peek-card" data-deepcanary-peek-item={item.id}>
                  <div className="dc-peek-card-top">
                    <span className={`dc-level-badge is-${item.level}`}>{controller.t(levelKey)}</span>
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
            className="dc-btn is-ghost is-sm dc-peek-open-all"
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
