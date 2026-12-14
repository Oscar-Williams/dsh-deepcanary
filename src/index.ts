import type { Context } from '@deepseek-ai/cordis'
import { Config } from './config.js'
import { DeepCanaryService } from './service.js'
import { createExtensionApi } from './extension-api.js'
import { registerTools } from './tools.js'
import { installWebRoutes } from './web.js'
import type { DeepCanaryConfig } from './types.js'
import type { DeepCanaryConfigInput, DeepCanaryRuntimeConfig } from './config.js'

export const name = 'dsh-deepcanary'
export const inject = ['tools', 'sessions', 'profileContext']
export { Config }
export type { DeepCanaryConfig, DeepCanaryConfigInput, DeepCanaryRuntimeConfig }
export * from './protocol.js'
export * from './types.js'
export * from './providers.js'
export { DedupeLedger, InterruptBudget } from './core/dedupe.js'
export { DeliveryLedger } from './core/delivery.js'
export { CompactionChurnTracker, ToolSpinTracker } from './core/loop-detector.js'
export type { SpinLoopDetection } from './core/loop-detector.js'
export { judgeSignal } from './core/judge.js'
export { applyDeliveryPolicy, mergeBundleTrace, withBundleTrace, withRecoveryTrace } from './core/policy.js'
export { formatClockInTimeZone, isQuietHoursAt, isValidTimeZone } from './core/time.js'
export { getWorkspaceIdentity, probeWindowsInterop, windowsPathToWsl, wslPathToWindows } from './adapters/windows.js'
export { ContextDshAdapter } from './adapters/dsh.js'
export type { DeepCanaryEvent, DshAdapter, RuntimeHealth, SessionSnapshot } from './adapters/dsh.js'
export { HostProbeEpoch } from './hostHealth.js'
export type { HostProbeObservation, HostProbeState, HostProbeTransition } from './hostHealth.js'
export { CanaryEventBus, createEventStreamResponse } from './host/event-bus.js'
export {
  WebhookDispatcher,
  formatWebhookBody,
  signDingTalkPayload,
  signFeishuPayload,
  signWebhookPayload,
} from './host/webhook.js'
export { buildExternalCanarySignal, createExtensionApi } from './extension-api.js'
export type { DeepCanaryExtensionApi, ExternalReportReceipt, ExternalSignalInput, ExternalToolCategory } from './extension-api.js'
export { DeepCanaryService } from './service.js'

export async function apply(ctx: Context, config?: DeepCanaryConfigInput | DeepCanaryRuntimeConfig): Promise<void> {
  const service = new DeepCanaryService(ctx, config)
  service.start()
  try {
    await service.ready
  } catch (error) {
    await service.dispose()
    throw error
  }
  const extensionApi = createExtensionApi(service)
  try {
    const providerCtx = ctx as unknown as { provide?: (name: string, value: unknown) => void; set?: (name: string, value: unknown) => void }
    if (typeof providerCtx.provide === 'function') {
      providerCtx.provide('deepcanary', extensionApi)
    } else if (typeof providerCtx.set === 'function') {
      providerCtx.set('deepcanary', extensionApi)
    } else {
      ;(ctx as unknown as Record<string, unknown>).deepcanary = extensionApi
    }
  } catch {
    // Keep startup resilient if a minimal test Context does not support service provision.
  }
  service.setRegisteredTools(registerTools(ctx, service))
  installWebRoutes(ctx, service)
}
