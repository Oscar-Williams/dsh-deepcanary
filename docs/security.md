# Data and privacy

[简体中文](security.zh-CN.md) · [Security policy](../SECURITY.md) · [Documentation](README.md)

## Where data is stored

By default, DeepCanary stores metadata in `profiles/<profile>/state/deepcanary/` inside your DSH data directory (`~/.dsh` or your configured `DSH_HOME`):

- `inbox.json` stores alert states, timestamps, opaque session references, task references, snooze schedules, interrupt budgets, delivery ledger records, and compact recent timeline entries.
- `suppressions.json` stores the C1 reason codes you have muted.
- Session titles and short workspace folder labels are read from DSH in browser memory only and are never written to `inbox.json`. Prompts, conversation text, tool arguments, model replies, credentials, and raw error strings never enter plugin state or notifications.

Keep the DSH data directory private because opaque session identifiers and timestamps still reflect local activity timing.

## Access, SSE, and Webhook boundaries

All `/api/dsh-deepcanary/*` HTTP and SSE endpoints register through DSH's authenticated `connection.fetch.register` surface with same-origin enforcement. JSON write bodies are capped at 32,000 bytes, and state mutations verify `schemaVersion` and `expectedRevision`.

When away-from-desk Webhook escalation is enabled:

- Only `https://` URLs and loopback `http://` testing endpoints are accepted; URLs with embedded credentials are rejected.
- Outbound payloads include only structured metadata: alert level, reason code, localized standard title, wait duration, and opaque IDs.
- Signing secrets are stored in DSH's user settings layer and are never echoed back in `GET /api/dsh-deepcanary/settings` or outbound payloads.

If a local disk write fails, check directory write permissions and click **Refresh**. DeepCanary pauses local notification authorization while persistence is unhealthy.

Report security vulnerabilities privately through the channels listed in [Security policy](../SECURITY.md).
