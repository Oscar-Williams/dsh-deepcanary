/** Single source of truth for plugin identity, protocol version, and HTTP routes. */
export declare const PLUGIN_NAME = "dsh-deepcanary";
export declare const PLUGIN_VERSION = "0.2.0-rc.1";
export declare const DEFAULT_SETTINGS_NAMESPACE = "deepcanary";
/** Version of the browser-facing state and action contract. */
export declare const ATTENTION_PROTOCOL_VERSION: 4;
/** Version of the deterministic attention policy used to create verdicts. */
export declare const ATTENTION_POLICY_VERSION = "attention-policy.v2";
/** Authenticated shared API base path admitted by DSH host connection. */
export declare const API_BASE_PATH = "/api/dsh-deepcanary";
export declare const API_ROUTES: readonly ["state", "events", "settings", "health", "action", "explain", "dry-run", "webhook/test"];
export type ApiRouteSuffix = (typeof API_ROUTES)[number];
