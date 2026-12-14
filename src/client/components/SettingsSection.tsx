import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { ConfigForm, ConfigFormSnapshot } from '@deepseek-ai/dsh-client-ui-settings/client'
import { SettingsDraft, type DraftOperation } from '../../settings-draft.js'
import type { DeepCanaryConfig, WebhookFormat, WebhookLevelScope, WebhookTestResult } from '../../types.js'
import type { CanaryController } from '../store/canary-controller.js'

type EditableSettings = Omit<DeepCanaryConfig, 'stateDir'>

const EDITABLE_KEYS: readonly (keyof EditableSettings & string)[] = [
  'notificationLevel',
  'openOnCritical',
  'soundEnabled',
  'tabTitleBadge',
  'maxInterruptsPerHour',
  'dedupeWindowMinutes',
  'bundleWindowSeconds',
  'longRunThresholdMinutes',
  'milestoneCompletionMinutes',
  'subagentPressure',
  'quietHours',
  'webhook',
  'workspacePolicies',
  'privacySafeSummary',
  'healthPollSeconds',
  'maxInboxItems',
]

const DEFAULT_EDITABLE: EditableSettings = {
  notificationLevel: 'C2',
  openOnCritical: false,
  soundEnabled: false,
  tabTitleBadge: true,
  maxInterruptsPerHour: 3,
  dedupeWindowMinutes: 10,
  bundleWindowSeconds: 60,
  longRunThresholdMinutes: 5,
  milestoneCompletionMinutes: 0,
  subagentPressure: 'standard',
  quietHours: { enabled: false, start: '22:00', end: '08:00', timeZone: '' },
  webhook: {
    enabled: false,
    url: '',
    format: 'generic',
    secret: '',
    escalationDelayMinutes: 3,
    secondEscalationMinutes: 0,
    levels: 'C3',
    includeWorkspaceLabel: false,
  },
  workspacePolicies: {},
  privacySafeSummary: true,
  healthPollSeconds: 15,
  maxInboxItems: 500,
}

type PresetId = 'focus' | 'balanced' | 'watch'

function detectPreset(v: EditableSettings): PresetId | undefined {
  if (v.notificationLevel === 'C3' && v.maxInterruptsPerHour === 0) return 'focus'
  if (v.notificationLevel === 'C2' && v.maxInterruptsPerHour === 3 && v.longRunThresholdMinutes === 5 && !v.webhook.enabled) return 'balanced'
  if (v.notificationLevel === 'C2' && v.longRunThresholdMinutes <= 3 && v.webhook.enabled) return 'watch'
  return undefined
}

function normalizeEditable(raw: unknown): EditableSettings {
  const obj = raw && typeof raw === 'object' ? (raw as Partial<EditableSettings>) : {}
  return {
    ...DEFAULT_EDITABLE,
    ...obj,
    quietHours: { ...DEFAULT_EDITABLE.quietHours, ...(obj.quietHours ?? {}) },
    webhook: { ...DEFAULT_EDITABLE.webhook, ...(obj.webhook ?? {}) },
    workspacePolicies: { ...(obj.workspacePolicies ?? {}) },
  }
}

interface SettingsSectionProps {
  controller: CanaryController
  configForm: ConfigForm<unknown> | undefined
}

/** Outer guard ensures SettingsForm Hooks always run unconditionally when form is ready. */
export function SettingsSection({ controller, configForm }: SettingsSectionProps): React.ReactElement | null {
  if (configForm === undefined) return null
  return <SettingsFormInner controller={controller} configForm={configForm} />
}

function SettingsFormInner({ controller, configForm }: { controller: CanaryController; configForm: ConfigForm<unknown> }): React.ReactElement {
  const clientState = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  const subscribeForm = useCallback((listener: () => void) => configForm.subscribe(listener), [configForm])
  const getFormSnap = useCallback(() => configForm.getSnapshot(), [configForm])
  const formSnap: ConfigFormSnapshot<unknown> = useSyncExternalStore(subscribeForm, getFormSnap, getFormSnap)
  const [, setTick] = useState(0)
  const [savedNotice, setSavedNotice] = useState(false)
  const [testingWebhook, setTestingWebhook] = useState(false)
  const [webhookTest, setWebhookTest] = useState<WebhookTestResult | undefined>(undefined)

  const formSnapRef = useRef(formSnap)
  formSnapRef.current = formSnap

  const draft = useMemo(() => new SettingsDraft<EditableSettings>(
    EDITABLE_KEYS,
    () => {
      const s = formSnapRef.current as unknown as {
        value?: unknown
        base?: unknown
        revision?: number
        writable?: boolean
      }
      return {
        value: s.value === undefined ? DEFAULT_EDITABLE : normalizeEditable(s.value),
        base: s.base === undefined ? DEFAULT_EDITABLE : normalizeEditable(s.base),
        revision: s.revision,
        writable: s.writable !== false,
      }
    },
    async (operations: readonly DraftOperation[], revision: number) => {
      const formApi = configForm as unknown as {
        mutate: (ops: readonly DraftOperation[], expectedRevision: number) => Promise<boolean | { ok?: boolean; accepted?: boolean }>
      }
      const res = await formApi.mutate(operations, revision)
      if (typeof res === 'boolean') return res
      return res?.ok === true || res?.accepted === true
    },
  ), [configForm])

  useEffect(() => {
    draft.refresh()
    setTick(n => n + 1)
  }, [draft, formSnap])

  const value = draft.value ?? DEFAULT_EDITABLE
  const formReady = (formSnap as unknown as { status?: string }).status === 'ready'
  const writable = formReady && (formSnap as unknown as { writable?: boolean }).writable !== false
  const activePreset = detectPreset(value)

  const edit = <K extends keyof EditableSettings>(key: K, next: EditableSettings[K]): void => {
    setSavedNotice(false)
    draft.edit(key, next)
    setTick(n => n + 1)
  }

  const applyPreset = (preset: PresetId): void => {
    setSavedNotice(false)
    if (preset === 'focus') {
      draft.edit('notificationLevel', 'C3')
      draft.edit('maxInterruptsPerHour', 0)
      draft.edit('longRunThresholdMinutes', 8)
    } else if (preset === 'balanced') {
      draft.edit('notificationLevel', 'C2')
      draft.edit('maxInterruptsPerHour', 3)
      draft.edit('longRunThresholdMinutes', 5)
    } else {
      draft.edit('notificationLevel', 'C2')
      draft.edit('maxInterruptsPerHour', 6)
      draft.edit('longRunThresholdMinutes', 3)
      draft.edit('webhook', { ...value.webhook, enabled: true, escalationDelayMinutes: Math.min(value.webhook.escalationDelayMinutes, 3) })
    }
    setTick(n => n + 1)
  }

  const handleSave = async (): Promise<void> => {
    setSavedNotice(false)
    const ok = await draft.save()
    setTick(n => n + 1)
    if (ok) {
      setSavedNotice(true)
      void controller.refresh(true)
    }
  }

  const handleTestWebhook = async (): Promise<void> => {
    setTestingWebhook(true)
    setWebhookTest(undefined)
    try {
      const result = await controller.testWebhook({
        url: value.webhook.url,
        format: value.webhook.format,
        secret: value.webhook.secret,
      })
      setWebhookTest(result)
    } finally {
      setTestingWebhook(false)
    }
  }

  void clientState.locale

  return (
    <div className="dc-root dc-settings" data-deepcanary-settings="">
      <div className="dc-settings-head">
        <h2>{controller.t('settings.title')}</h2>
        <p>{controller.t('settings.subtitle')}</p>
      </div>

      {formReady && !writable && <div className="dc-banner is-warn">{controller.t('settings.readOnly')}</div>}
      {draft.failure === 'conflict' && <div className="dc-banner is-warn">{controller.t('settings.conflict')}</div>}
      {draft.failure === 'transport' && <div className="dc-banner is-error">{controller.t('settings.transportError')}</div>}
      {savedNotice && <div className="dc-banner is-ok">{controller.t('settings.saved')}</div>}

      <section className="dc-card">
        <h3 className="dc-card-title">{controller.t('settings.presetsTitle')}</h3>
        <div className="dc-presets">
          {([
            ['focus', 'settings.presetFocus', 'settings.presetFocusDesc'],
            ['balanced', 'settings.presetBalanced', 'settings.presetBalancedDesc'],
            ['watch', 'settings.presetWatch', 'settings.presetWatchDesc'],
          ] as const).map(([id, titleKey, descKey]) => (
            <button
              key={id}
              type="button"
              className="dc-preset-card"
              aria-pressed={activePreset === id}
              disabled={!writable}
              onClick={() => applyPreset(id)}
            >
              <strong>{controller.t(titleKey)}</strong>
              <span>{controller.t(descKey)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="dc-card">
        <h3 className="dc-card-title">{controller.t('settings.localGroup')}</h3>
        <div className="dc-field">
          <label htmlFor="dc-level">{controller.t('settings.notificationLevel')}</label>
          <select
            id="dc-level"
            className="dc-select"
            disabled={!writable}
            value={value.notificationLevel}
            onChange={e => edit('notificationLevel', e.target.value as EditableSettings['notificationLevel'])}
          >
            <option value="C3">{controller.t('settings.levelC3')}</option>
            <option value="C2">{controller.t('settings.levelC2')}</option>
            <option value="C1">{controller.t('settings.levelC1')}</option>
          </select>
        </div>

        <div className="dc-grid-2">
          <div className="dc-field-stack">
            <label htmlFor="dc-budget">{controller.t('settings.maxInterruptsPerHour')}</label>
            <input
              id="dc-budget"
              type="number"
              className="dc-input"
              min={0}
              max={10}
              disabled={!writable}
              value={value.maxInterruptsPerHour}
              onChange={e => edit('maxInterruptsPerHour', Math.max(0, Math.min(10, Number(e.target.value) || 0)))}
            />
          </div>
          <div className="dc-field-stack">
            <label htmlFor="dc-stall">{controller.t('settings.longRunThreshold')}</label>
            <input
              id="dc-stall"
              type="number"
              className="dc-input"
              min={1}
              max={120}
              disabled={!writable}
              value={value.longRunThresholdMinutes}
              onChange={e => edit('longRunThresholdMinutes', Math.max(1, Math.min(120, Number(e.target.value) || 1)))}
            />
          </div>
        </div>

        <div className="dc-field">
          <label htmlFor="dc-open-c3">{controller.t('settings.openOnCritical')}</label>
          <input
            id="dc-open-c3"
            type="checkbox"
            disabled={!writable}
            checked={value.openOnCritical}
            onChange={e => edit('openOnCritical', e.target.checked)}
          />
        </div>

        <div className="dc-field">
          <label htmlFor="dc-sound-on">{controller.t('settings.soundEnabled')}</label>
          <input
            id="dc-sound-on"
            type="checkbox"
            disabled={!writable}
            checked={value.soundEnabled}
            onChange={e => edit('soundEnabled', e.target.checked)}
          />
        </div>

        <div className="dc-field">
          <label htmlFor="dc-title-badge">{controller.t('settings.tabTitleBadge')}</label>
          <input
            id="dc-title-badge"
            type="checkbox"
            disabled={!writable}
            checked={value.tabTitleBadge}
            onChange={e => edit('tabTitleBadge', e.target.checked)}
          />
        </div>

        <div className="dc-field-stack">
          <label htmlFor="dc-milestone">{controller.t('settings.milestoneCompletion')}</label>
          <input
            id="dc-milestone"
            type="number"
            className="dc-input"
            min={0}
            max={240}
            disabled={!writable}
            value={value.milestoneCompletionMinutes}
            onChange={e => edit('milestoneCompletionMinutes', Math.max(0, Math.min(240, Number(e.target.value) || 0)))}
          />
        </div>
      </section>

      <section className="dc-card">
        <h3 className="dc-card-title">{controller.t('settings.quietGroup')}</h3>
        <div className="dc-field">
          <label htmlFor="dc-quiet-on">{controller.t('settings.quietEnabled')}</label>
          <input
            id="dc-quiet-on"
            type="checkbox"
            disabled={!writable}
            checked={value.quietHours.enabled}
            onChange={e => edit('quietHours', { ...value.quietHours, enabled: e.target.checked })}
          />
        </div>
        <div className="dc-grid-2">
          <div className="dc-field-stack">
            <label htmlFor="dc-quiet-start">{controller.t('settings.quietStart')}</label>
            <input
              id="dc-quiet-start"
              type="time"
              className="dc-input"
              disabled={!writable || !value.quietHours.enabled}
              value={value.quietHours.start}
              onChange={e => edit('quietHours', { ...value.quietHours, start: e.target.value })}
            />
          </div>
          <div className="dc-field-stack">
            <label htmlFor="dc-quiet-end">{controller.t('settings.quietEnd')}</label>
            <input
              id="dc-quiet-end"
              type="time"
              className="dc-input"
              disabled={!writable || !value.quietHours.enabled}
              value={value.quietHours.end}
              onChange={e => edit('quietHours', { ...value.quietHours, end: e.target.value })}
            />
          </div>
        </div>
        <div className="dc-field-stack">
          <label htmlFor="dc-quiet-tz">{controller.t('settings.quietTimeZone')}</label>
          <input
            id="dc-quiet-tz"
            type="text"
            className="dc-input dc-mono"
            placeholder="Asia/Shanghai"
            disabled={!writable || !value.quietHours.enabled}
            value={value.quietHours.timeZone ?? ''}
            onChange={e => edit('quietHours', { ...value.quietHours, timeZone: e.target.value.trim() })}
          />
        </div>
      </section>

      <section className="dc-card">
        <h3 className="dc-card-title">{controller.t('settings.webhookGroup')}</h3>
        <p className="dc-card-desc">{controller.t('settings.webhookDesc')}</p>
        {clientState.snapshot?.status.delivery.webhook.lastOutcome === 'error' && (
          <div className="dc-banner is-error">
            {controller.t('health.webhookError', {
              error: clientState.snapshot.status.delivery.webhook.lastError
                ?? (clientState.snapshot.status.delivery.webhook.lastStatusCode
                  ? `HTTP ${clientState.snapshot.status.delivery.webhook.lastStatusCode}`
                  : 'error'),
            })}
          </div>
        )}

        <div className="dc-field">
          <label htmlFor="dc-wh-on">{controller.t('settings.webhookEnabled')}</label>
          <input
            id="dc-wh-on"
            type="checkbox"
            disabled={!writable}
            checked={value.webhook.enabled}
            onChange={e => edit('webhook', { ...value.webhook, enabled: e.target.checked })}
          />
        </div>

        <div className="dc-grid-2">
          <div className="dc-field-stack">
            <label htmlFor="dc-wh-fmt">{controller.t('settings.webhookFormat')}</label>
            <select
              id="dc-wh-fmt"
              className="dc-select"
              disabled={!writable}
              value={value.webhook.format}
              onChange={e => edit('webhook', { ...value.webhook, format: e.target.value as WebhookFormat })}
            >
              <option value="generic">Generic JSON</option>
              <option value="feishu">Feishu / Lark</option>
              <option value="dingtalk">DingTalk</option>
              <option value="wecom">WeCom</option>
              <option value="bark">Bark</option>
              <option value="ntfy">ntfy</option>
              <option value="slack">Slack</option>
              <option value="discord">Discord</option>
              <option value="telegram">Telegram</option>
              <option value="pushover">Pushover</option>
            </select>
          </div>
          <div className="dc-field-stack">
            <label htmlFor="dc-wh-levels">{controller.t('settings.webhookLevels')}</label>
            <select
              id="dc-wh-levels"
              className="dc-select"
              disabled={!writable}
              value={value.webhook.levels}
              onChange={e => edit('webhook', { ...value.webhook, levels: e.target.value as WebhookLevelScope })}
            >
              <option value="C3">{controller.t('settings.webhookLevelsC3')}</option>
              <option value="C2+">{controller.t('settings.webhookLevelsC2')}</option>
            </select>
          </div>
        </div>

        <div className="dc-field-stack">
          <label htmlFor="dc-wh-url">{controller.t('settings.webhookUrl')}</label>
          <input
            id="dc-wh-url"
            type="url"
            className="dc-input dc-mono"
            placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/..."
            disabled={!writable}
            value={value.webhook.url}
            onChange={e => {
              const nextUrl = e.target.value.trim()
              const urlChanged = nextUrl !== value.webhook.url
              edit('webhook', { ...value.webhook, url: nextUrl, ...(urlChanged ? { secret: '' } : {}) })
            }}
          />
        </div>

        <div className="dc-grid-2">
          <div className="dc-field-stack">
            <label htmlFor="dc-wh-secret">{controller.t('settings.webhookSecret')}</label>
            <input
              id="dc-wh-secret"
              type="password"
              className="dc-input dc-mono"
              disabled={!writable}
              value={value.webhook.secret}
              onChange={e => edit('webhook', { ...value.webhook, secret: e.target.value })}
            />
          </div>
          <div className="dc-field-stack">
            <label htmlFor="dc-wh-delay">{controller.t('settings.webhookDelay')}</label>
            <input
              id="dc-wh-delay"
              type="number"
              className="dc-input"
              min={0}
              max={60}
              disabled={!writable}
              value={value.webhook.escalationDelayMinutes}
              onChange={e => edit('webhook', { ...value.webhook, escalationDelayMinutes: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })}
            />
          </div>
        </div>

        <div className="dc-grid-2">
          <div className="dc-field-stack">
            <label htmlFor="dc-wh-second-delay">{controller.t('settings.webhookSecondDelay')}</label>
            <input
              id="dc-wh-second-delay"
              type="number"
              className="dc-input"
              min={0}
              max={120}
              disabled={!writable}
              value={value.webhook.secondEscalationMinutes}
              onChange={e => edit('webhook', { ...value.webhook, secondEscalationMinutes: Math.max(0, Math.min(120, Number(e.target.value) || 0)) })}
            />
          </div>
          <div className="dc-field" style={{ alignSelf: 'end', minHeight: 32 }}>
            <label htmlFor="dc-wh-ws-label">{controller.t('settings.webhookIncludeWorkspace')}</label>
            <input
              id="dc-wh-ws-label"
              type="checkbox"
              disabled={!writable}
              checked={value.webhook.includeWorkspaceLabel}
              onChange={e => edit('webhook', { ...value.webhook, includeWorkspaceLabel: e.target.checked })}
            />
          </div>
        </div>

        <div className="dc-actions" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className="dc-btn is-sm"
            disabled={testingWebhook || !value.webhook.url}
            onClick={() => { void handleTestWebhook() }}
          >
            {controller.t(testingWebhook ? 'settings.webhookTesting' : 'settings.webhookTest')}
          </button>
          {webhookTest && (
            <span className={`dc-banner ${webhookTest.ok ? 'is-ok' : 'is-error'}`} style={{ padding: '4px 10px' }}>
              {webhookTest.ok
                ? controller.t('settings.webhookTestOk')
                : controller.t('settings.webhookTestFail', { error: webhookTest.error ?? 'error' })}
            </span>
          )}
        </div>
      </section>

      <details className="dc-card">
        <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>{controller.t('settings.advancedGroup')}</summary>
        <div className="dc-grid-2" style={{ marginTop: 12 }}>
          <div className="dc-field-stack">
            <label htmlFor="dc-dedupe">{controller.t('settings.dedupeWindow')}</label>
            <input
              id="dc-dedupe"
              type="number"
              className="dc-input"
              min={0}
              max={120}
              disabled={!writable}
              value={value.dedupeWindowMinutes}
              onChange={e => edit('dedupeWindowMinutes', Math.max(0, Math.min(120, Number(e.target.value) || 0)))}
            />
          </div>
          <div className="dc-field-stack">
            <label htmlFor="dc-bundle">{controller.t('settings.bundleWindow')}</label>
            <input
              id="dc-bundle"
              type="number"
              className="dc-input"
              min={0}
              max={900}
              disabled={!writable}
              value={value.bundleWindowSeconds}
              onChange={e => edit('bundleWindowSeconds', Math.max(0, Math.min(900, Number(e.target.value) || 0)))}
            />
          </div>
          <div className="dc-field-stack">
            <label htmlFor="dc-subagent">{controller.t('settings.subagentPressure')}</label>
            <select
              id="dc-subagent"
              className="dc-select"
              disabled={!writable}
              value={value.subagentPressure}
              onChange={e => edit('subagentPressure', e.target.value as EditableSettings['subagentPressure'])}
            >
              <option value="relaxed">relaxed</option>
              <option value="standard">standard</option>
              <option value="strict">strict</option>
            </select>
          </div>
          <div className="dc-field-stack">
            <label htmlFor="dc-max-items">{controller.t('settings.maxInboxItems')}</label>
            <input
              id="dc-max-items"
              type="number"
              className="dc-input"
              min={50}
              max={500}
              disabled={!writable}
              value={value.maxInboxItems}
              onChange={e => edit('maxInboxItems', Math.max(50, Math.min(500, Number(e.target.value) || 50)))}
            />
          </div>
        </div>
      </details>

      <div className="dc-actions" style={{ marginBottom: 0 }}>
        <button
          type="button"
          className="dc-btn is-primary"
          disabled={!writable || !draft.dirty || draft.saving}
          onClick={() => { void handleSave() }}
        >
          {controller.t(draft.saving ? 'settings.saving' : 'settings.save')}
        </button>
        <button
          type="button"
          className="dc-btn"
          disabled={!draft.dirty || draft.saving}
          onClick={() => { draft.discard(); setTick(n => n + 1) }}
        >
          {controller.t('settings.discard')}
        </button>
        <button
          type="button"
          className="dc-btn is-ghost"
          disabled={!writable || draft.saving}
          onClick={() => { draft.reset(); setTick(n => n + 1) }}
        >
          {controller.t('settings.reset')}
        </button>
      </div>
    </div>
  )
}
