import React, { useSyncExternalStore } from 'react'
import type { CanaryController } from '../store/canary-controller.js'

interface SessionRowProps {
  sessionId?: string | undefined
  controller: CanaryController
}

export function SessionRowDot({ sessionId, controller }: SessionRowProps): React.ReactElement | null {
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  if (!sessionId || !state.snapshot) return null
  const pending = state.snapshot.inbox.find(item => item.sessionId === sessionId && (item.level === 'C3' || item.level === 'C2'))
  if (!pending) return null

  return (
    <span
      className={`dc-row-dot-ambient is-${pending.level}`}
      data-deepcanary-session-dot={pending.level}
      title={`${pending.level} · ${controller.formatReason(pending)}`}
      aria-label={`${pending.level} · ${controller.formatReason(pending)}`}
    />
  )
}

export function SessionRowHoverSummary({ sessionId, controller }: SessionRowProps): React.ReactElement | null {
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  if (!sessionId || !state.snapshot) return null
  const pending = state.snapshot.inbox.find(item => item.sessionId === sessionId && (item.level === 'C3' || item.level === 'C2'))
  if (!pending) return null

  return (
    <div className="dc-hover-line">
      <span className={`dc-row-dot-ambient is-${pending.level}`} />
      <span>{controller.formatReason(pending)}</span>
    </div>
  )
}
