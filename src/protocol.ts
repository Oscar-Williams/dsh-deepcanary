/** Single source of truth for plugin identity, protocol version, and HTTP routes. */
export const PLUGIN_NAME = 'dsh-deepcanary'
export const PLUGIN_VERSION = '0.2.0-rc.2'
export const DEFAULT_SETTINGS_NAMESPACE = 'deepcanary'

/** Version of the browser-facing state and action contract. */
export const ATTENTION_PROTOCOL_VERSION = 4 as const

/** Version of the deterministic attention policy used to create verdicts. */
export const ATTENTION_POLICY_VERSION = 'attention-policy.v2'

/** Authenticated shared API base path admitted by DSH host connection. */
export const API_BASE_PATH = '/api/dsh-deepcanary'

export const API_ROUTES = [
  'state',
  'events',
  'settings',
  'health',
  'action',
  'explain',
  'dry-run',
  'webhook/test',
] as const

export type ApiRouteSuffix = (typeof API_ROUTES)[number]
