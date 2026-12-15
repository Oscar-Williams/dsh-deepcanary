import React, { useEffect, useRef, useState } from 'react'
import type { PublicInboxItem } from '../../types.js'
import type { CanaryController, SessionCatalogMeta } from '../store/canary-controller.js'
import type { LocaleKey } from '../locales/zh.js'
import { formatRelativeTime } from './TaskList.js'
import { BellOffIcon, CheckIcon, ChevronLeftIcon, ClockIcon, ExternalIcon } from './Icons.js'

interface TaskDetailProps {
  item: PublicInboxItem | undefined
  sessionMeta: Record<string, SessionCatalogMeta>
  controller: CanaryController
  showBack?: boolean
  onBack?: () => void
  snoozeMenuOpen: boolean
  setSnoozeMenuOpen: (open: boolean) => void
}

function primaryActionLabel(item: PublicInboxItem, controller: CanaryController): string {
  switch (item.reasonCode) {
    case 'HUMAN_APPROVAL_REQUIRED': return controller.t('action.handleApproval')
    case 'HUMAN_QUESTION_PENDING': return controller.t('action.answerQuestion')
    case 'TASK_FAILED':
    case 'TOOL_FAILURE_LOOP':
    case 'TOOL_SPIN_LOOP':
    case 'COMPACTION_CHURN':
    case 'TASK_ABORTED':
    case 'HOST_SUSPECTED_STALL':
    case 'NO_MEANINGFUL_PROGRESS':
      return controller.t('action.inspectFailure')
    case 'TASK_COMPLETED':
    case 'COMPLETION_SUSPICIOUS':
      return controller.t('action.viewResult')
    default:
      return controller.t('action.openSession')
  }
}

function minutesUntilTomorrowMorning(): number {
  const now = new Date()
  const target = new Date(now)
  target.setDate(target.getDate() + 1)
  target.setHours(9, 0, 0, 0)
  return Math.max(30, Math.min(24 * 60, Math.round((target.getTime() - now.getTime()) / 60_000)))
}

export function TaskDetail({
  item,
  sessionMeta,
  controller,
  showBack = false,
  onBack,
  snoozeMenuOpen,
  setSnoozeMenuOpen,
}: TaskDetailProps): React.ReactElement {
  const [navNote, setNavNote] = useState<string | undefined>(undefined)
  const snoozeWrapRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!snoozeMenuOpen || typeof document === 'undefined') return
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as Node | null
      if (target && !snoozeWrapRef.current?.contains(target)) {
        setSnoozeMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [snoozeMenuOpen, setSnoozeMenuOpen])

  if (!item) {
    return (
      <div className="dc-empty">
        <h3>{controller.t('detail.emptyTitle')}</h3>
        <p>{controller.t('detail.emptyBody')}</p>
      </div>
    )
  }

  const meta = item.sessionId ? sessionMeta[item.sessionId] : undefined
  const wsDisplay = item.workspaceLabel ?? meta?.workspaceLabel
  const sourceKey = (`source.${item.task?.kind ?? 'session'}`) as LocaleKey
  const stateKey = (`state.${item.status}`) as LocaleKey
  const suggestion = controller.formatSuggestion(item)
  const toolInfo = typeof item.messageParams?.toolName === 'string'
    ? `${item.messageParams.toolName}${typeof item.messageParams?.failureCount === 'number' ? ` · ×${item.messageParams.failureCount}` : ''}`
    : item.bundleCount > 1
      ? controller.t('detail.bundleCount', { n: item.bundleCount })
      : controller.t('detail.noToolDetail')

  const isPending = item.status === 'open' || item.status === 'seen'
  const isSnoozed = item.status === 'snoozed'
  const isMuted = item.mutedUntil !== undefined && Date.parse(item.mutedUntil) > Date.now()
  const canOpen = controller.canOpenItem(item)

  const handleOpen = (): void => {
    setNavNote(undefined)
    if (!controller.openItemInDsh(item)) {
      setNavNote(controller.t('action.targetUnavailable'))
    }
  }

  const handleSnooze = (minutes: number): void => {
    setSnoozeMenuOpen(false)
    void controller.performAction(item.id, 'snooze', { minutes })
  }

  return (
    <div>
      {showBack && onBack && (
        <div style={{ marginBottom: 10 }}>
          <button type="button" className="dc-btn is-ghost is-sm" onClick={onBack}>
            <ChevronLeftIcon size={14} />
            <span>{controller.t('tabs.pending')}</span>
          </button>
        </div>
      )}

      <div className="dc-detail-head">
        <span className={`dc-level-badge is-${item.level}`}>
          <span>{controller.t(`level.${item.level}` as LocaleKey)}</span>
        </span>
        <span className="dc-row-time" title={new Date(item.firstOccurredAt ?? item.occurredAt).toLocaleString()}>
          {formatRelativeTime(isPending ? (item.firstOccurredAt ?? item.occurredAt) : (item.lastReminderAt ?? item.occurredAt), controller, item.level === 'C3' && isPending)}
        </span>
      </div>

      <div className="dc-breadcrumb">
        {wsDisplay && (
          <>
            <span>{wsDisplay}</span>
            <span>›</span>
          </>
        )}
        {item.sessionId ? (
          <button type="button" className="dc-breadcrumb-btn" onClick={handleOpen} disabled={!canOpen}>
            {meta?.title ?? item.sessionId.slice(0, 14)}
          </button>
        ) : (
          <span>DSH Host</span>
        )}
        {item.task?.kind && item.task.kind !== 'session' && (
          <>
            <span>›</span>
            <span>{controller.t(sourceKey)}</span>
          </>
        )}
      </div>

      {(item.parentSessionId || item.milestone) && (
        <div className="dc-briefing-strip">
          {item.parentSessionId && (
            <span className="dc-source-tag">{controller.t('detail.briefingParentRollup')}</span>
          )}
          {item.milestone && (
            <span className="dc-source-tag">{controller.t('detail.briefingMilestone')}</span>
          )}
        </div>
      )}

      <h2 className="dc-detail-title">{controller.formatReason(item)}</h2>
      {suggestion && <p className="dc-detail-suggestion">{suggestion}</p>}

      <div className="dc-meta-grid">
        <div className="dc-meta-cell">
          <div className="dc-meta-label">{controller.t('detail.metaSource')}</div>
          <div className="dc-meta-value">{controller.t(sourceKey)}</div>
        </div>
        <div className="dc-meta-cell">
          <div className="dc-meta-label">{controller.t('detail.metaState')}</div>
          <div className="dc-meta-value">{controller.t(stateKey)}</div>
        </div>
        <div className="dc-meta-cell">
          <div className="dc-meta-label">{controller.t('detail.metaTool')}</div>
          <div className="dc-meta-value dc-mono">{toolInfo}</div>
        </div>
        <div className="dc-meta-cell">
          <div className="dc-meta-label">{controller.t('detail.metaTime')}</div>
          <div className="dc-meta-value">{new Date(item.occurredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div>
        </div>
      </div>

      <div className="dc-actions">
        {item.sessionId && (
          <button type="button" className="dc-btn is-primary" disabled={!canOpen} onClick={handleOpen}>
            <ExternalIcon size={14} />
            <span>{primaryActionLabel(item, controller)}</span>
          </button>
        )}

        {isPending && (
          <>
            <button
              type="button"
              className="dc-btn"
              onClick={() => { void controller.performAction(item.id, 'acknowledge') }}
            >
              <CheckIcon size={14} />
              <span>{controller.t('action.acknowledge')}</span>
            </button>

            <div className="dc-menu-wrap" ref={snoozeWrapRef}>
              <button
                type="button"
                className="dc-btn"
                aria-haspopup="menu"
                aria-expanded={snoozeMenuOpen}
                onClick={() => setSnoozeMenuOpen(!snoozeMenuOpen)}
              >
                <ClockIcon size={14} />
                <span>{controller.t('action.snooze')}</span>
              </button>
              {snoozeMenuOpen && (
                <div role="menu" className="dc-popover">
                  <button type="button" role="menuitem" className="dc-popover-item" onClick={() => handleSnooze(5)}>{controller.t('snooze.5m')}</button>
                  <button type="button" role="menuitem" className="dc-popover-item" onClick={() => handleSnooze(15)}>{controller.t('snooze.15m')}</button>
                  <button type="button" role="menuitem" className="dc-popover-item" onClick={() => handleSnooze(30)}>{controller.t('snooze.30m')}</button>
                  <button type="button" role="menuitem" className="dc-popover-item" onClick={() => handleSnooze(60)}>{controller.t('snooze.60m')}</button>
                  <button type="button" role="menuitem" className="dc-popover-item" onClick={() => handleSnooze(minutesUntilTomorrowMorning())}>{controller.t('snooze.tomorrow')}</button>
                </div>
              )}
            </div>

            <button
              type="button"
              className="dc-btn is-ghost"
              onClick={() => { void controller.performAction(item.id, isMuted ? 'unmute' : 'mute') }}
            >
              <BellOffIcon size={14} />
              <span>{controller.t(isMuted ? 'action.unmute' : 'action.mute1h')}</span>
            </button>
          </>
        )}

        {isSnoozed && (
          <button
            type="button"
            className="dc-btn"
            onClick={() => { void controller.performAction(item.id, 'unsnooze') }}
          >
            <ClockIcon size={14} />
            <span>{controller.t('action.unsnooze')}</span>
          </button>
        )}

        {item.level === 'C1' && ['TASK_COMPLETED', 'COMPACTION_OCCURRED', 'SUBAGENT_PRESSURE'].includes(item.reasonCode) && (
          <button
            type="button"
            className="dc-btn is-ghost is-sm"
            onClick={() => { void controller.performAction(item.id, 'suppress') }}
          >
            {controller.t('action.suppressType')}
          </button>
        )}
      </div>

      {navNote && <div className="dc-banner is-warn" style={{ marginBottom: 14 }}>{navNote}</div>}
      {!canOpen && item.sessionId && (
        <div className="dc-banner" style={{ marginBottom: 14 }}>{controller.t('action.targetUnavailable')}</div>
      )}

      {item.timeline && item.timeline.length > 0 && (
        <div>
          <h3 className="dc-section-title">{controller.t('detail.timelineTitle')}</h3>
          <ul className="dc-timeline">
            {item.timeline.map((entry, idx) => (
              <li key={`${entry.at}-${idx}`}>
                <span className="dc-timeline-time">
                  {new Date(entry.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span>{controller.formatReason({ messageKey: entry.summaryKey, why: entry.reasonCode })}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <details className="dc-disclosure">
        <summary>{controller.t('detail.evidenceDisclosure')}</summary>
        <div className="dc-disclosure-body">
          <div className="dc-health-row">
            <span>{controller.t('detail.evidenceLevel')}</span>
            <strong className="dc-mono">{item.level}</strong>
          </div>
          <div className="dc-health-row">
            <span>{controller.t('detail.evidenceRule')}</span>
            <strong className="dc-mono">{item.decisionTrace?.matchedRules.join(', ') || item.reasonCode}</strong>
          </div>
          <div className="dc-health-row">
            <span>{controller.t('detail.evidenceAuthority')}</span>
            <strong className="dc-mono">{item.decisionTrace?.authoritySummary.strongest ?? item.evidence[0]?.authority ?? 'runtime'}</strong>
          </div>
          <div className="dc-health-row">
            <span>{controller.t('detail.evidenceDelivery')}</span>
            <strong className="dc-mono">{item.action}</strong>
          </div>
        </div>
      </details>
    </div>
  )
}
