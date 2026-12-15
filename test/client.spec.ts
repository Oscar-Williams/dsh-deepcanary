import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { handleNotificationClick, positionSelectedAttention } from '../src/client/attention-navigation.js'

describe('DeepCanary attention navigation', () => {
  it('returns a notification click to the selected alert in order', () => {
    const order: string[] = []
    handleNotificationClick(
      { close: () => { order.push('close') } },
      'alert-2',
      () => { order.push('focus') },
      id => { order.push(`open:${id}`) },
    )
    expect(order).toEqual(['focus', 'open:alert-2', 'close'])
  })

  it('positions only the matching alert with nearest alignment', () => {
    const calls: Array<{ id: string; options: unknown }> = []
    const elements = ['alert-1', 'alert-2'].map(id => ({
      dataset: { deepcanaryItem: id },
      scrollIntoView: (options?: unknown) => { calls.push({ id, options }) },
    }))
    expect(positionSelectedAttention(elements, 'alert-2')).toBe(true)
    expect(positionSelectedAttention(elements, 'missing')).toBe(false)
    expect(calls).toEqual([{ id: 'alert-2', options: { block: 'nearest', inline: 'nearest' } }])
  })

  it('keeps the Inbox visible when alpha5 rejects an older session id', () => {
    const order: string[] = []
    handleNotificationClick(
      { close: () => { order.push('close') } },
      'historical-alert',
      () => { order.push('focus') },
      id => { order.push(`open:${id}`) },
      () => false,
      url => { order.push(`navigate:${url}`) },
      '/?session=historical-session',
      'historical-session',
    )
    expect(order).toEqual(['focus', 'open:historical-alert', 'close'])
  })

  it('retains URL fallback for a host without the native Session API', () => {
    const order: string[] = []
    handleNotificationClick(
      { close: () => { order.push('close') } },
      'legacy-alert',
      () => { order.push('focus') },
      id => { order.push(`open:${id}`) },
      undefined,
      url => { order.push(`navigate:${url}`) },
      '/?session=legacy-session',
    )
    expect(order).toEqual(['focus', 'open:legacy-alert', 'navigate:/?session=legacy-session', 'close'])
  })

  it('prefers the public DSH Session API and stays on the session instead of hijacking back to Main Inbox', () => {
    const order: string[] = []
    handleNotificationClick(
      { close: () => { order.push('close') } },
      'historical-alert',
      () => { order.push('focus') },
      id => { order.push(`open:${id}`) },
      sessionId => { order.push(`session:${sessionId}`); return true },
      url => { order.push(`navigate:${url}`) },
      '/?session=historical-session',
      'historical-session',
      id => { order.push(`opened-session:${id}`) },
    )
    expect(order).toEqual(['focus', 'session:historical-session', 'opened-session:historical-alert', 'close'])
  })
})

describe('DeepCanary DSH client surface', () => {
  it('declares the DSH 0.3.0+ native client slots and modular TSX architecture', async () => {
    const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8')) as {
      exports?: Record<string, unknown>
      dsh?: { client?: { platform?: string; inject?: string[] } }
      engines?: { dsh?: string; node?: string }
    }
    const indexSource = await readFile(new URL('../src/client/index.tsx', import.meta.url), 'utf8')
    const controllerSource = await readFile(new URL('../src/client/store/canary-controller.ts', import.meta.url), 'utf8')
    const settingsSource = await readFile(new URL('../src/client/components/SettingsSection.tsx', import.meta.url), 'utf8')
    const drawerSource = await readFile(new URL('../src/client/components/QuickPeekDrawer.tsx', import.meta.url), 'utf8')
    const workspaceSource = await readFile(new URL('../src/client/components/InboxWorkspace.tsx', import.meta.url), 'utf8')
    const enLocale = await readFile(new URL('../src/client/locales/en.ts', import.meta.url), 'utf8')

    expect(manifest.exports?.['./client']).toBe('./lib/client.js')
    expect(manifest.dsh?.client?.platform).toBe('web')
    expect(manifest.engines?.dsh).toBe('>=0.3.0-rc.2')
    expect(manifest.engines?.node).toBe('^24.22.3 || >=26.13.1')
    expect(manifest.dsh?.client?.inject).toEqual([
      '@deepseek-ai/dsh-client-locale',
      '@deepseek-ai/dsh-client-ui-layout',
      '@deepseek-ai/dsh-api-session-controller',
      '@deepseek-ai/dsh-client-ui-session',
      '@deepseek-ai/dsh-client-ui-sidebar',
      '@deepseek-ai/dsh-client-ui-renderer',
      '@deepseek-ai/dsh-client-ui-settings',
    ])
    expect(manifest.dsh?.client?.inject).not.toContain('@deepseek-ai/dsh-client-ui-settings-plugins')

    expect(indexSource).toContain("ctx.slots.inject('sidebar.panellist'")
    expect(indexSource).toContain("ctx.slots.inject('main'")
    expect(indexSource).toContain("ctx.slots.inject('sidebar.footer.action'")
    expect(indexSource).toContain("ctx.slots.inject('shell.overlay'")
    expect(indexSource).toContain("ctx.slots.inject('sidebar.session.row.trailing'")
    expect(indexSource).not.toContain("ctx.slots.inject('sidebar.session.row.leading'")
    expect(indexSource).toContain("ctx.slots.inject('sidebar.session.row.hover'")
    expect(indexSource).toContain("ctx.inject?.(['sessionPanelActivities']")
    expect(indexSource).toContain("ctx.slots.inject('conversation.session.panel.activity.item.actions'")
    expect(indexSource).toContain("ctx.slots.inject('settings.section'")
    expect(indexSource).toContain("ctx.slots.inject('settings.section.icon'")
    expect(indexSource).toContain('locale?.register')
    expect(indexSource).toContain('ctx.configForms.whileServed')
    expect(indexSource).not.toContain('ensureDeepCanaryStyles')
    expect(indexSource).not.toContain('innerHTML')

    expect(indexSource).toContain("export const inject = ['slots', 'locale', 'configForms', 'sessions', 'layout']")
    expect(controllerSource).toContain('text/event-stream')
    expect(controllerSource).toContain('hasCatalogSession')
    expect(controllerSource).toContain('selectPanel?.(null)')
    expect(controllerSource).toContain('shouldSuppressLocalPopup')
    expect(controllerSource).toContain('claimNotificationBatch')
    expect(controllerSource).toContain('handleNotificationClick')
    expect(controllerSource).toContain('sessions?.list?.subscribe')

    expect(settingsSource).toContain('new SettingsDraft')
    expect(settingsSource).toContain('webhook')
    expect(settingsSource).toContain('role="switch"')
    expect(settingsSource).toContain('value.quietHours.enabled &&')
    expect(settingsSource).toContain('value.webhook.enabled &&')
    expect(settingsSource).not.toContain('>Generic JSON<')
    expect(settingsSource).not.toContain('>standard<')
    expect(drawerSource).toContain('data-deepcanary-panel')
    expect(drawerSource).toContain('data-deepcanary-close')
    expect(drawerSource).toContain('--dsh-frame-top-clearance')
    expect(drawerSource).toContain('pointerdown')
    expect(workspaceSource).toContain("document.querySelector('[role=\"dialog\"]')")
    expect(workspaceSource).toContain('data-deepcanary-close-main')
    expect(workspaceSource).toContain('controller.closeMainPanel()')
    expect(workspaceSource).not.toContain('dc-footer')
    expect(enLocale).toContain('Record<LocaleKey, string>')
  })

  it('closes the main panel cleanly via layout.selectPanel(null) and keeps primary UI copy jargon-free', async () => {
    const { CanaryController } = await import('../src/client/store/canary-controller.js')
    const { zh } = await import('../src/client/locales/zh.js')
    const { en } = await import('../src/client/locales/en.js')

    const panelSelections: Array<string | null> = []
    const controller = new CanaryController({
      sessions: {},
      layout: { selectPanel: id => { panelSelections.push(id) } },
    })
    controller.openMainPanel()
    controller.closeMainPanel()
    expect(panelSelections).toEqual(['deepcanary', null])

    for (const key of ['filter.c3', 'filter.c2', 'level.C3', 'level.C2', 'peek.summaryBoth', 'settings.levelC3', 'settings.levelC2'] as const) {
      expect(zh[key]).not.toMatch(/\bC[23]\b/)
      expect(en[key]).not.toMatch(/\bC[23]\b/)
    }
    expect(zh['settings.soundEnabledHint']).not.toContain('Web Audio')
    expect(zh['settings.tabTitleBadge']).not.toContain('浏览器标签页')
  })
})
