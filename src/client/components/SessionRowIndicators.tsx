import React, { useSyncExternalStore } from 'react'
import type { PublicInboxItem } from '../../types.js'
import type { CanaryController } from '../store/canary-controller.js'
import { AttentionMarkIcon, BlockingMarkIcon } from './Icons.js'

interface SessionRowProps {
  sessionId?: string | undefined
  controller: CanaryController
}

/** Pick the highest-priority actionable alert for one session (C3 strictly outranks C2). */
export function pickSessionRowAlert(inbox: readonly PublicInboxItem[] | undefined, sessionId: string | undefined): PublicInboxItem | undefined {
  if (!sessionId || !inbox || inbox.length === 0) return undefined
  let c2Match: PublicInboxItem | undefined
  for (const item of inbox) {
    if (item.sessionId !== sessionId) continue
    if (item.status !== 'open' && item.status !== 'seen') continue
    if (item.level === 'C3') return item
    if (item.level === 'C2' && c2Match === undefined) c2Match = item
  }
  return c2Match
}

/**
 * Non-interactive trailing icon in `sidebar.session.row.trailing`.
 * Reads only by `sessionId` from shared controller state; never retains or binds the Session.
 * C3 and C2 use distinct shapes and accessible labels and yield automatically to host row actions.
 */
export function SessionRowTrailingIndicator({ sessionId, controller }: SessionRowProps): React.ReactElement | null {
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  const pending = pickSessionRowAlert(state.snapshot?.inbox, sessionId)
  if (!pending) return null

  const reason = controller.formatReason(pending)
  const label = controller.t(pending.level === 'C3' ? 'row.indicatorC3' : 'row.indicatorC2', { reason })

  return (
    <span
      className={`dc-row-trailing-icon is-${pending.level}`}
      role="img"
      data-deepcanary-session-indicator={pending.level}
      title={label}
      aria-label={label}
    >
      {pending.level === 'C3' ? <BlockingMarkIcon size={12} /> : <AttentionMarkIcon size={12} />}
    </span>
  )
}

export function SessionRowHoverSummary({ sessionId, controller }: SessionRowProps): React.ReactElement | null {
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  const pending = pickSessionRowAlert(state.snapshot?.inbox, sessionId)
  if (!pending) return null

  return (
    <div className="dc-hover-line">
      <span className={`dc-row-dot-ambient is-${pending.level}`} aria-hidden="true" />
      <span>{controller.formatReason(pending)}</span>
    </div>
  )
}
