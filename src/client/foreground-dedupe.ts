import type { PublicInboxItem } from '../types.js'

export interface PendingInteractionFact {
  readonly key?: string | undefined
  readonly kind?: string | undefined
  readonly sessionId?: string | undefined
  readonly callId?: string | undefined
  readonly approvalId?: string | undefined
  readonly humanActionRef?: string | undefined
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
  /** Optional count of concurrent active C3 human waits in this session (prevents suppressing sibling request B when only A is shown). */
  readonly activeC3CountForSession?: (sessionId: string) => number
}

const approvalInteractionPattern = /approval|permission|confirm/i
const questionInteractionPattern = /question|ask|clarif/i

function matchesHumanInteraction(
  item: PublicInboxItem,
  pending: PendingInteractionFact | undefined,
  concurrentC3Count: number,
): boolean {
  if (pending === undefined) return false
  if (pending.sessionId !== undefined && item.sessionId !== undefined && pending.sessionId !== item.sessionId) return false
  const kind = pending.kind ?? ''
  const kindMatches = item.reasonCode === 'HUMAN_APPROVAL_REQUIRED'
    ? approvalInteractionPattern.test(kind)
    : item.reasonCode === 'HUMAN_QUESTION_PENDING'
      ? questionInteractionPattern.test(kind)
      : false
  if (!kindMatches) return false
  // If an explicit correlated humanActionRef is available on the pending interaction, require exact match.
  if (pending.humanActionRef !== undefined && item.task?.humanActionRef !== undefined) {
    return pending.humanActionRef === item.task.humanActionRef
  }
  // When multiple concurrent C3 requests exist in the same session and the host exposes only an opaque key,
  // we cannot prove which request is currently shown; refuse to suppress sibling requests.
  if (concurrentC3Count > 1) return false
  return true
}

/**
 * Suppress a redundant local browser popup BEFORE claiming delivery only when:
 * - this tab (or another same-origin tab via BroadcastChannel presence) is actively
 *   visible and focused on the Conversation view (not a plugin or review panel),
 * - the open Conversation matches the item's Session, and
 * - for C3 waits, the displayed request matches this alert (never suppressing a sibling
 *   concurrent C3 request in the same session without request-level correlation).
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
    const concurrentC3Count = fg.activeC3CountForSession?.(item.sessionId) ?? 1
    // Cross-tab focus alone does not confirm which concurrent C3 request the other tab is handling.
    if (peerFocusedOnSession && concurrentC3Count > 1) return false
    return matchesHumanInteraction(item, fg.getPendingInteraction(item.sessionId), concurrentC3Count)
  }
  return item.level === 'C2'
}
