import React, { useSyncExternalStore } from 'react'
import type { SessionPanelActivityItem, SessionPanelActivityItemStatus } from '@deepseek-ai/dsh-client-ui-session-panel/client'
import type { PublicInboxItem, PublicSnapshot } from '../types.js'
import type { CanaryController } from './store/canary-controller.js'
import { BellOffIcon, BellIcon } from './components/Icons.js'

export interface ObservableSnapshotLike<T> {
  getSnapshot: () => T
  subscribe: (listener: () => void) => () => void
}

function isItemMuted(item: PublicInboxItem, now: number): boolean {
  if (item.status === 'muted') return true
  if (item.mutedUntil === undefined) return false
  const until = Date.parse(item.mutedUntil)
  return Number.isFinite(until) && until > now
}

export function selectSessionPanelSourceItems(
  snapshot: PublicSnapshot | undefined,
  sessionId: string,
  now = Date.now(),
): PublicInboxItem[] {
  if (!snapshot || !sessionId) return []
  const seen = new Set<string>()
  const result: PublicInboxItem[] = []
  const consider = (item: PublicInboxItem): void => {
    if (item.sessionId !== sessionId || seen.has(item.id)) return
    const muted = isItemMuted(item, now)
    const activeActionable = (item.status === 'open' || item.status === 'seen') && (item.level === 'C3' || item.level === 'C2')
    if (!activeActionable && !muted) return
    seen.add(item.id)
    result.push(item)
  }
  for (const item of snapshot.inbox) consider(item)
  for (const item of snapshot.activity ?? []) consider(item)
  return result.sort((a, b) => {
    const aMuted = isItemMuted(a, now) ? 1 : 0
    const bMuted = isItemMuted(b, now) ? 1 : 0
    if (aMuted !== bMuted) return aMuted - bMuted
    const levelDiff = Number(b.level.slice(1)) - Number(a.level.slice(1))
    if (levelDiff !== 0) return levelDiff
    return Date.parse(a.occurredAt) - Date.parse(b.occurredAt)
  })
}

function panelStatusForItem(item: PublicInboxItem, muted: boolean): SessionPanelActivityItemStatus {
  if (muted) return 'inactive'
  if (item.level === 'C3') return 'attention'
  return 'failed'
}

export function buildSessionPanelItems(
  snapshot: PublicSnapshot | undefined,
  sessionId: string,
  controller: CanaryController,
  now = Date.now(),
): readonly SessionPanelActivityItem[] {
  const source = selectSessionPanelSourceItems(snapshot, sessionId, now)
  if (source.length === 0) return []
  return source.map(item => {
    const muted = isItemMuted(item, now)
    const reason = controller.formatReason(item)
    const parsedTime = Date.parse(item.lastReminderAt ?? item.occurredAt)
    const suggestion = controller.formatSuggestion(item)
    return {
      id: item.id,
      status: panelStatusForItem(item, muted),
      text: muted ? `${controller.t('panel.mutedPrefix')} · ${reason}` : reason,
      time: Number.isFinite(parsedTime) ? parsedTime : null,
      action: {
        kind: 'goto',
        onClick: () => controller.openMainPanel(item.id),
      },
      details: {
        title: reason,
        statusText: muted
          ? controller.t('state.muted')
          : `${item.level} · ${controller.t(item.level === 'C3' ? 'level.C3' : 'level.C2')}`,
        ...(suggestion ? { description: [suggestion] } : {}),
      },
      weight: item.level === 'C3' ? 3 : 2,
    }
  })
}

const EMPTY_ITEMS: readonly SessionPanelActivityItem[] = Object.freeze([])

/** Identity-stable observable snapshot for DSH 0.3.0 `sessionPanelActivities.observe(sessionId)`. */
export function createSessionPanelObservable(
  controller: CanaryController,
  sessionId: string,
): ObservableSnapshotLike<readonly SessionPanelActivityItem[]> {
  let lastRevision: number | undefined
  let lastLocale: 'zh' | 'en' | undefined
  let cached: readonly SessionPanelActivityItem[] = EMPTY_ITEMS

  const compute = (): readonly SessionPanelActivityItem[] => {
    const state = controller.getSnapshot()
    const rev = state.snapshot?.revision
    if (rev === lastRevision && state.locale === lastLocale) return cached
    lastRevision = rev
    lastLocale = state.locale
    const next = buildSessionPanelItems(state.snapshot, sessionId, controller)
    cached = next.length === 0 ? EMPTY_ITEMS : next
    return cached
  }

  return {
    getSnapshot: compute,
    subscribe: listener => {
      let prevSig = JSON.stringify(compute().map(i => [i.id, i.status, i.text, i.time]))
      return controller.subscribe(() => {
        const nextItems = compute()
        const nextSig = JSON.stringify(nextItems.map(i => [i.id, i.status, i.text, i.time]))
        if (nextSig !== prevSig) {
          prevSig = nextSig
          listener()
        }
      })
    },
  }
}

interface SessionPanelActionsProps {
  itemId?: string
  controller: CanaryController
}

/** Row-end mute/unmute control inside DSH's native Session Panel for DeepCanary items. */
export function SessionPanelItemActions({ itemId, controller }: SessionPanelActionsProps): React.ReactElement | null {
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  if (!itemId || !state.snapshot) return null
  const all = [...state.snapshot.inbox, ...(state.snapshot.activity ?? [])]
  const item = all.find(entry => entry.id === itemId)
  if (!item) return null
  const muted = isItemMuted(item, Date.now())
  const label = controller.t(muted ? 'action.unmute' : 'action.mute1h')

  return (
    <button
      type="button"
      className="dc-panel-action-btn"
      data-deepcanary-panel-mute={muted ? 'unmute' : 'mute'}
      aria-label={label}
      title={label}
      onClick={event => {
        event.stopPropagation()
        void controller.performAction(item.id, muted ? 'unmute' : 'mute')
      }}
    >
      {muted ? <BellIcon size={13} /> : <BellOffIcon size={13} />}
    </button>
  )
}
