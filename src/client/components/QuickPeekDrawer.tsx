import React, { useSyncExternalStore } from 'react'
import type { CanaryController } from '../store/canary-controller.js'
import { InboxWorkspace } from './InboxWorkspace.js'
import { CanaryMarkIcon } from './Icons.js'

interface DrawerProps {
  controller: CanaryController
}

export function QuickPeekTrigger({ controller }: DrawerProps): React.ReactElement {
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  const pending = state.snapshot?.inbox ?? []
  const c3Count = pending.filter(item => item.level === 'C3').length
  const total = pending.length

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
  if (!state.drawerOpen) return null

  const closeAndRestoreFocus = (): void => {
    controller.setDrawerOpen(false)
    if (typeof document !== 'undefined') {
      document.querySelector<HTMLElement>('[data-deepcanary-trigger]')?.focus()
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
        <InboxWorkspace controller={controller} variant="drawer" onCloseDrawer={closeAndRestoreFocus} />
      </div>
    </div>
  )
}
