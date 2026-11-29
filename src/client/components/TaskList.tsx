import React from 'react'
import type { PublicInboxItem } from '../../types.js'
import type { CanaryController, SessionCatalogMeta } from '../store/canary-controller.js'
import { CheckIcon, ClockIcon } from './Icons.js'

interface TaskListProps {
  items: readonly PublicInboxItem[]
  selectedId: string | undefined
  sessionMeta: Record<string, SessionCatalogMeta>
  controller: CanaryController
  onSelect: (id: string) => void
  isScheduledTab?: boolean
}

export function formatRelativeTime(iso: string, controller: CanaryController, waitingMode = false): string {
  const ts = Date.parse(iso)
  if (!Number.isFinite(ts)) return ''
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60_000))
  if (diffMin < 1) return controller.t('time.justNow')
  if (diffMin < 60) return controller.t(waitingMode ? 'time.waitingMinutes' : 'time.minutesAgo', { n: diffMin })
  const diffHours = Math.floor(diffMin / 60)
  if (diffHours < 24) return controller.t(waitingMode ? 'time.waitingHours' : 'time.hoursAgo', { n: diffHours })
  return controller.t('time.daysAgo', { n: Math.floor(diffHours / 24) })
}

function sourceLabel(item: PublicInboxItem, controller: CanaryController): string {
  const kind = item.task?.kind ?? 'session'
  if (kind === 'subagent') return controller.t('source.subagent')
  if (kind === 'fork') return controller.t('source.fork')
  if (kind === 'job') return controller.t('source.job')
  if (kind === 'automation') return controller.t('source.automation')
  return controller.t('source.session')
}

interface ListEntry {
  kind: 'single' | 'group'
  groupKey: string
  groupLabel: string
  items: PublicInboxItem[]
}

function buildEntries(items: readonly PublicInboxItem[], sessionMeta: Record<string, SessionCatalogMeta>): ListEntry[] {
  const counts = new Map<string, number>()
  for (const item of items) {
    if (!item.sessionId) continue
    counts.set(item.sessionId, (counts.get(item.sessionId) ?? 0) + 1)
  }
  const entries: ListEntry[] = []
  const groupedIndex = new Map<string, ListEntry>()

  for (const item of items) {
    const sid = item.sessionId
    const multi = sid !== undefined && (counts.get(sid) ?? 0) >= 2
    if (!multi || sid === undefined) {
      entries.push({ kind: 'single', groupKey: item.id, groupLabel: '', items: [item] })
      continue
    }
    let group = groupedIndex.get(sid)
    if (group === undefined) {
      const meta = sessionMeta[sid]
      const label = [meta?.workspaceLabel, meta?.title].filter(Boolean).join(' · ') || sid.slice(0, 10)
      group = { kind: 'group', groupKey: sid, groupLabel: label, items: [] }
      groupedIndex.set(sid, group)
      entries.push(group)
    }
    group.items.push(item)
  }
  return entries
}

export function TaskList({ items, selectedId, sessionMeta, controller, onSelect, isScheduledTab = false }: TaskListProps): React.ReactElement {
  const entries = buildEntries(items, sessionMeta)

  const renderRow = (item: PublicInboxItem, grouped: boolean): React.ReactElement => {
    const selected = item.id === selectedId
    const meta = item.sessionId ? sessionMeta[item.sessionId] : undefined
    const contextLabel = [meta?.workspaceLabel, meta?.title].filter(Boolean).join(' · ')
      || (item.sessionId ? item.sessionId.slice(0, 12) : 'DSH Host')
    const waiting = item.level === 'C3' && (item.status === 'open' || item.status === 'seen')
    const timeText = isScheduledTab && item.snoozedUntil
      ? controller.t('time.snoozedUntil', { time: new Date(item.snoozedUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) })
      : formatRelativeTime(item.lastReminderAt ?? item.occurredAt, controller, waiting)

    return (
      <div
        key={item.id}
        role="option"
        tabIndex={0}
        aria-selected={selected}
        data-deepcanary-item={item.id}
        className={`dc-row${grouped ? ' is-grouped' : ''}`}
        onClick={() => onSelect(item.id)}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onSelect(item.id)
          }
        }}
      >
        <span className={`dc-dot is-${item.level}`} aria-hidden="true" />
        <div className="dc-row-main">
          <div className="dc-row-top">
            <span className="dc-row-title">{controller.formatReason(item)}</span>
            <span className={`dc-row-time${waiting ? ' is-urgent' : ''}`} title={new Date(item.occurredAt).toLocaleString()}>
              {timeText}
            </span>
          </div>
          <div className="dc-row-sub">
            {!grouped && <span className="dc-row-session">{contextLabel}</span>}
            <span className="dc-source-tag">{sourceLabel(item, controller)}</span>
            {item.bundleCount > 1 && <span className="dc-source-tag">×{item.bundleCount}</span>}
          </div>
        </div>
        {(item.status === 'open' || item.status === 'seen') && (
          <div className="dc-row-quick" onClick={e => e.stopPropagation()}>
            <button
              type="button"
              className="dc-icon-btn"
              title={controller.t('action.acknowledge')}
              aria-label={controller.t('action.acknowledge')}
              onClick={() => { void controller.performAction(item.id, 'acknowledge') }}
            >
              <CheckIcon size={13} />
            </button>
            <button
              type="button"
              className="dc-icon-btn"
              title={`${controller.t('action.snooze')} 15m`}
              aria-label={`${controller.t('action.snooze')} 15m`}
              onClick={() => { void controller.performAction(item.id, 'snooze', { minutes: 15 }) }}
            >
              <ClockIcon size={13} />
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div role="listbox" aria-label={controller.t('brand.name')}>
      {entries.map(entry => {
        if (entry.kind === 'single') return renderRow(entry.items[0]!, false)
        return (
          <div key={entry.groupKey}>
            <div className="dc-group-header">
              <span>{entry.groupLabel}</span>
              <span>{entry.items.length}</span>
            </div>
            {entry.items.map(item => renderRow(item, true))}
          </div>
        )
      })}
    </div>
  )
}
