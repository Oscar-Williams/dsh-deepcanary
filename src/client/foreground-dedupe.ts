import type { PublicInboxItem } from '../types.js'

export interface PendingInteractionFact {
  readonly key?: string | undefined
  readonly kind?: string | undefined
  readonly sessionId?: string | undefined
}

export interface ForegroundVisibilityState {
  readonly visibilityState: string
  readonly hasFocus: boolean
  /** `null` when the central view shows Conversation; string for plugin/other panels; `undefined` when unknown. */
  readonly activePanelId: string | null | undefined
  readonly isMainViewSession: (sessionId: string) => boolean
  readonly getPendingInteraction: (sessionId: string) => PendingInteractionFact | undefined
  /** Optional multi-tab presence check: true when another same-origin tab is actively viewing this session. */
  readonly isFocusedInOtherTab?: (sessionId: string) => boolean
}

const approvalInteractionPattern = /approval|permission|confirm/i
const questionInteractionPattern = /question|ask|clarif/i

function matchesHumanInteraction(item: PublicInboxItem, pending: PendingInteractionFact | undefined): boolean {
  if (pending === undefined) return false
  if (pending.sessionId !== undefined && item.sessionId !== undefined && pending.sessionId !== item.sessionId) return false
  const kind = pending.kind ?? ''
  if (item.reasonCode === 'HUMAN_APPROVAL_REQUIRED') return approvalInteractionPattern.test(kind)
  if (item.reasonCode === 'HUMAN_QUESTION_PENDING') return questionInteractionPattern.test(kind)
  return false
}

/**
 * Suppress a redundant local browser popup BEFORE claiming delivery only when:
 * - this tab (or another same-origin tab via BroadcastChannel presence) is actively
 *   visible and focused on the Conversation view (not a plugin or review panel),
 * - the open Conversation matches the item's Session, and
 * - for C3 waits, the exact pending request is confirmed visible in DSH.
 * Shared read marks never dismiss items or suppress away-from-desk webhooks.
 */
export function shouldSuppressLocalPopup(item: PublicInboxItem, fg: ForegroundVisibilityState): boolean {
  if (!item.sessionId) return false
  const localFocusedOnSession = fg.visibilityState === 'visible'
    && fg.hasFocus
    && fg.activePanelId === null
    && fg.isMainViewSession(item.sessionId)
  const peerFocusedOnSession = !localFocusedOnSession && fg.isFocusedInOtherTab?.(item.sessionId) === true
  if (!localFocusedOnSession && !peerFocusedOnSession) return false

  if (item.reasonCode === 'HUMAN_APPROVAL_REQUIRED' || item.reasonCode === 'HUMAN_QUESTION_PENDING') {
    return matchesHumanInteraction(item, fg.getPendingInteraction(item.sessionId))
  }
  return item.level === 'C2'
}
