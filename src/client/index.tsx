import React, { useSyncExternalStore } from 'react'
import type { Context } from '@deepseek-ai/cordis'
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client'
import type { ContextMenus } from '@deepseek-ai/dsh-client-ui-context-menu/client'
import type { SessionPanelActivities } from '@deepseek-ai/dsh-client-ui-session-panel/client'
import { DEFAULT_SETTINGS_NAMESPACE } from '../protocol.js'
import { CanaryController, type HostClientContext, type UiSessionLike } from './store/canary-controller.js'
import { InboxWorkspace } from './components/InboxWorkspace.js'
import { QuickPeekDrawer, QuickPeekTrigger } from './components/QuickPeekDrawer.js'
import { SessionRowTrailingIndicator, SessionRowHoverSummary } from './components/SessionRowIndicators.js'
import { SettingsSection } from './components/SettingsSection.js'
import { CanaryMarkIcon } from './components/Icons.js'
import { createSessionPanelObservable, SessionPanelItemActions } from './session-panel.js'
import { zh } from './locales/zh.js'
import { en } from './locales/en.js'

const LOCALE_NS = 'deepcanary'

export const name = 'dsh-deepcanary'
export const inject = ['slots', 'locale', 'configForms', 'sessions', 'layout']

interface ClientRuntimeContext extends HostClientContext {
  slots: {
    inject: (slot: string, setup: () => unknown) => () => void
    register: (descriptor: Record<string, unknown>, component: React.ComponentType<any>) => () => void
  }
  configForms: {
    get: (namespace: string) => ConfigForm<unknown>
    whileServed?: (namespaces: readonly string[], setup: () => () => void) => () => void
  }
  inject?: (services: string[], callback: (scoped: ClientRuntimeContext & {
    contextMenus?: ContextMenus
    sessionPanelActivities?: SessionPanelActivities
    uiSession?: UiSessionLike
  }) => void) => void
  effect: (setup: () => (() => void) | void, label?: string) => void
  fiber?: { entry?: { options?: { id?: string } } }
}

function SidebarPanelIcon({ controller, size = 16 }: { controller: CanaryController; size?: number }): React.ReactElement {
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  const pending = (state.snapshot?.inbox ?? []).filter(item => item.level === 'C3' || item.level === 'C2')
  const c3 = pending.some(item => item.level === 'C3')
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      <CanaryMarkIcon size={size} />
      {pending.length > 0 && (
        <span
          className={`dc-row-dot-ambient ${c3 ? 'is-C3' : 'is-C2'}`}
          style={{ position: 'absolute', top: -2, right: -3, width: 6, height: 6 }}
        />
      )}
    </span>
  )
}

function MainWorkspaceEntry({
  controller,
  useDocumentViewport,
  useMobile,
}: {
  controller: CanaryController
  useDocumentViewport?: () => { readonly width: number; readonly height: number }
  useMobile?: () => boolean
}): React.ReactElement {
  return (
    <InboxWorkspace
      controller={controller}
      variant="main"
      {...(useDocumentViewport === undefined ? {} : { useDocumentViewport })}
      {...(useMobile === undefined ? {} : { useMobile })}
    />
  )
}

function SettingsIconEntry({ size = 16 }: { size?: number }): React.ReactElement {
  return <CanaryMarkIcon size={size} />
}

export function apply(rawCtx: Context): void {
  const ctx = rawCtx as unknown as ClientRuntimeContext
  const controller = new CanaryController(ctx)
  const namespace = DEFAULT_SETTINGS_NAMESPACE
  const configForm = ctx.configForms.get(namespace)

  ctx.effect(() => {
    controller.start()
    return () => controller.dispose()
  }, 'deepcanary: client controller')
  ctx.effect(() => ctx.locale?.register?.(LOCALE_NS, { zh, en }), 'deepcanary: locales')

  // Optional DSH 0.3.0 session status wiring for foreground deduplication.
  ctx.inject?.(['uiSession'], scoped => {
    controller.attachUiSession(scoped.uiSession)
    scoped.effect(() => () => controller.attachUiSession(undefined), 'deepcanary: uiSession ref')
  })
  ctx.inject?.(['uiSession.sessionStatus'], scoped => {
    controller.attachUiSession(scoped.uiSession)
  })

  // 1. Native global panel in DSH left navigation + main content area.
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist',
    id: 'deepcanary',
    order: 45,
    locale: LOCALE_NS,
    label: () => controller.t('nav.panelLabel'),
    inject: () => ({ controller }),
  }, SidebarPanelIcon))

  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: 'deepcanary',
    locale: LOCALE_NS,
    inject: () => ({ controller }),
  }, MainWorkspaceEntry))

  // 2. Streamlined cross-session quick-peek trigger + slide-over triage drawer.
  ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
    name: 'sidebar.footer.action',
    id: 'deepcanary-trigger',
    order: 40,
    locale: LOCALE_NS,
    inject: () => ({ controller }),
  }, QuickPeekTrigger))

  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'deepcanary-drawer',
    locale: LOCALE_NS,
    inject: () => ({ controller }),
  }, QuickPeekDrawer))

  // 3. Non-interactive trailing C3/C2 indicator (avoids native leading dot replacement) + hover summary.
  ctx.slots.inject('sidebar.session.row.trailing', () => ctx.slots.register({
    name: 'sidebar.session.row.trailing',
    id: 'deepcanary-row-trailing',
    order: 20,
    locale: LOCALE_NS,
    inject: () => ({ controller }),
  }, SessionRowTrailingIndicator))

  ctx.slots.inject('sidebar.session.row.hover', () => ctx.slots.register({
    name: 'sidebar.session.row.hover',
    id: 'deepcanary-row-hover',
    order: 40,
    locale: LOCALE_NS,
    inject: () => ({ controller }),
  }, SessionRowHoverSummary))

  // 4. Optional native DSH 0.3.0 Session Panel activity for the current session (C3/C2 or muted only).
  ctx.inject?.(['sessionPanelActivities'], scoped => {
    const activities = scoped.sessionPanelActivities
    if (typeof activities?.register !== 'function') return
    scoped.effect(() => activities.register({
      id: 'deepcanary',
      title: () => controller.t('brand.name'),
      order: 120,
      showOnIsland: false,
      observe: sessionId => createSessionPanelObservable(controller, sessionId),
    }), 'deepcanary: session panel activity')
  })

  ctx.slots.inject('conversation.session.panel.activity.item.actions', () => ctx.slots.register({
    name: 'conversation.session.panel.activity.item.actions',
    key: 'deepcanary',
    locale: LOCALE_NS,
    inject: () => ({ controller }),
  }, SessionPanelItemActions))

  // 5. Native settings page & navigation icon (uses @deepseek-ai/dsh-client-ui-settings only).
  if (typeof ctx.configForms.whileServed === 'function') {
    ctx.effect(() => ctx.configForms.whileServed!([namespace], () => ctx.slots.inject('settings.section', () => ctx.slots.register({
      name: 'settings.section',
      id: namespace,
      order: 65,
      label: () => 'DeepCanary',
      locale: LOCALE_NS,
      inject: () => ({ controller, configForm }),
    }, SettingsSection)) as unknown as () => void), 'deepcanary: settings section')
  } else {
    ctx.slots.inject('settings.section', () => ctx.slots.register({
      name: 'settings.section',
      id: namespace,
      order: 65,
      label: () => 'DeepCanary',
      locale: LOCALE_NS,
      inject: () => ({ controller, configForm }),
    }, SettingsSection))
  }

  ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
    name: 'settings.section.icon',
    id: namespace,
  }, SettingsIconEntry))

  // 6. Unified DSH session context menu.
  ctx.inject?.(['contextMenus'], scoped => {
    const menus = scoped.contextMenus
    if (typeof menus?.register !== 'function') return
    scoped.effect(() => menus.register({
      id: 'deepcanary.session',
      target: 'session',
      order: 60,
      resolve: (target, signal) => signal?.aborted ? [] : [{
        id: 'deepcanary.inspect',
        label: controller.t('contextMenu.openInbox'),
        run: () => {
          const sid = (target as { sessionId?: string } | undefined)?.sessionId
          const match = sid ? controller.highestPendingForSession(sid) : undefined
          controller.openMainPanel(match?.id)
        },
      }],
    }), 'deepcanary: session context menu')
  })
}

export { CanaryController }
