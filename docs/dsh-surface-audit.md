# Public DSH interfaces

[简体中文](dsh-surface-audit.zh-CN.md) · [Architecture](architecture.md)

DeepCanary targets DeepSeek Harness `>=0.2.2-rc.5` on WebUI and Windows Desktop. Host contract scripts select an installed runtime through `DSH_RUNTIME`.

| Interface | DeepCanary usage |
| --- | --- |
| Session store and lifecycle | Incremental `session/event` folding, startup `snapshotEvents()` reconciliation, turn outcomes, and retained session IDs |
| Question and approval projections | Authoritative tracking of blocking human requests and exact settlement |
| Job Registry | Native background job ownership, lifecycle, output activity timestamps, and settlement |
| Agent and subagent events | Parent-child grouping and terminal execution error handling |
| Automation schedule catalog | Session-indexed mapping from scheduled deliveries to admitted turns |
| Settings and ConfigForm | Reading volatile plugin config and submitting revision-checked mutations |
| Connection Fetch | Authenticated `/api/dsh-deepcanary/*` routes and SSE stream with 32,000-byte write limit |
| Session navigation | Validating catalog targets and focusing the corresponding DSH session |
| Native UI slots | `sidebar.panellist`, `main`, `sidebar.footer.action`, `shell.overlay`, `sidebar.session.row.leading`, `sidebar.session.row.hover`, `settings.section`, `settings.section.icon` |
| Unified context menu | `contextMenus.register` session entry opening the matching alert in DeepCanary |
| Cordis effects | Scoped disposal of subscriptions, timers, and pending disk flushes |

`@deepseek-ai/dsh-client-ui-settings-plugins` is intentionally omitted because it was removed in DSH `0.2.3-alpha.3`.

## HTTP and SSE transport

Routes under `/api/dsh-deepcanary/` register on DSH's authenticated `connection.fetch.register` surface:

- `GET /api/dsh-deepcanary/state` with weak ETag support
- `GET /api/dsh-deepcanary/events` for live SSE revision deltas
- `GET /api/dsh-deepcanary/settings` and `GET /api/dsh-deepcanary/health`
- `GET /api/dsh-deepcanary/explain` and `POST /api/dsh-deepcanary/dry-run`
- `POST /api/dsh-deepcanary/action` using protocol version 4
- `POST /api/dsh-deepcanary/webhook/test` for metadata-only webhook verification

Windows Desktop forwards the same authenticated routes via its `dsh-app://app` origin.
