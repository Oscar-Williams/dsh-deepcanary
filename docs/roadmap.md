# Roadmap

[简体中文](roadmap.zh-CN.md)

DeepCanary helps developers run long-lived DeepSeek Harness sessions reliably, surface blocking requests immediately, and return to the exact task without noise.

## Delivered in 0.2.1-rc.1 – 0.2.1-rc.2 (DSH 0.3.0-rc.1)

- Upgraded baseline to DeepSeek Harness `>=0.3.0-rc.1`, Node.js `^24.22.3 || >=26.13.1`, Cordis `~4.2.0`, and React `19.3.x` (while DSH `0.2.2-rc.5` users stay pinned on `0.2.0-rc.3`).
- Delivered client styles through standard `meta().stylesheets` for host-managed `@scope` isolation without manual DOM injection.
- Migrated sidebar indicators to `sidebar.session.row.trailing` (C3/C2 only, C3 priority), integrated optional native `sessionPanelActivities` for the current session, streamlined `QuickPeekDrawer` for cross-session triage independent of main-inbox filters, and added foreground visibility deduplication via `layout.panelInfo`, `sessions.retainInfo`, `uiSession.sessionStatus`, and multi-tab `BroadcastChannel` presence.
- Closed key local & remote UX gaps: live-session notification clicks stay on the target Conversation view, resolved alerts auto-close stale OS toasts, zero-permission tab title badges and optional Web Audio chimes back up system popups, and Webhooks add official Feishu/DingTalk signing, Slack/Discord/Telegram/Pushover presets, opt-in safe workspace labels, restart remaining-delay rescheduling, stage-2 escalation ladder, exponential retries, and UI failure diagnostics.
- Added zero-body `TOOL_SPIN_LOOP` & `COMPACTION_CHURN` stop-loss detection, post-background-job silent hang attribution, parent-session subagent failure rollup & termination cascade, long-run milestone completion notices, workspace filter & safe per-workspace policy overrides, mobile remote-connection touch polish, passive `auto-resume`/`timeline`/`agent-team` event handling, and the read-only `ctx.deepcanary` extension API.
- Upgraded user-question projection reads to `getProjections(session, ['userQuestions'])` with stopped-unit/watermark checks, added `run_code`/`cua_*`/`document_*` long-running tool classification and structured `errorCode` attribution, and migrated all five host contracts to `@deepseek-ai/dsh-session-store`, `@deepseek-ai/dsh-session-data-persisted`, and `@deepseek-ai/dsh-host-authentication-token`.

## Delivered in 0.2.0-rc.1 – 0.2.0-rc.3

- Upgraded baseline to DeepSeek Harness `>=0.2.2-rc.5` and Node.js `>=24.9.0` while remaining forward-compatible with `0.2.3-alpha.3+` client settings.
- Rebuilt the client in modular React TSX using DSH native theme tokens, adding a native `sidebar.panellist` + `main` workspace view, quick-peek drawer, sidebar session row status dots, hover summaries, and context menu integration.
- Added SSE real-time delta push on `GET /api/dsh-deepcanary/events`.
- Added away-from-desk metadata-only Webhook escalation for Generic JSON, Feishu, DingTalk, WeCom, Bark, and ntfy with HMAC-SHA256 signing and connectivity testing.
- Fixed `quietHours.timeZone` enforcement, O(1) incremental session folding, indexed automation lookups, and real host WebServer outage detection.

## Core Focus and Boundaries

DeepCanary is built as a durable, low-noise attention inbox rather than a stateless sound-and-toast notifier or a full-content IM chat bridge:

- **Durable decision inbox**: Persists actionable C3 approvals, C3 questions, and C2 repeated failures or stalls across parallel sessions, subagents, background automations, and host restarts.
- **Deterministic noise governance**: Prevents alert fatigue through same-cause coalescing, rolling hourly budgets, authority-upgrade re-alerting, IANA timezone quiet hours, per-session muting, and snooze lifecycles.
- **Metadata-only away-from-desk escalation**: Escalates to external webhooks only when blocking items go unanswered locally, without ever transmitting prompts, conversation transcripts, tool arguments, or raw command output.
- **Native integration and strict read-only boundaries**: Follows DSH native theme tokens and public extension contracts; never injects prompts into model turns, auto-approves permissions, or patches host binaries.

## Near-Term (`0.2.x`)

Planned work on the current `0.2.x` line, organized by item rather than fixed dates:

| Item | Scope |
| --- | --- |
| DSH `0.3.0` Desktop & `next` release readiness | Complete official Windows Desktop `0.3.0` acceptance with the same frozen archive once the desktop build ships, and publish via npm `next` before evaluating `latest` switch |
| Workspace-aware grouping & policies | Group and filter pending items by DSH workspace project identity, with per-workspace mute and escalation overrides |
| Multi-agent & background failure recovery | Subscribe to `@deepseek-ai/dsh-agent-team` public events, deepen tracking for named subagents, side sessions, `session-auto-resume`, and cron jobs |
| Away-from-desk routing & channel polish | Route escalations to different webhook targets by level or workspace, surface delivery-failure diagnostics, and evaluate Slack/Discord presets |

## Long-Term (`DSH 0.2.3-rc.1+` to `1.0.0`)

Once DeepSeek Harness `0.2.3-rc.1` ships as the mainstream channel alongside an official desktop build, DeepCanary plans to adopt new host capabilities and expand into an ecosystem-wide attention layer:

| Item | Scope |
| --- | --- |
| Native `0.2.3` UI & timeline cooperation | Subscribe to `ui-session-status` to suppress redundant alerts for actively viewed sessions, integrate `ui-session-panel` inline status controls, and consume structured `experimental/timeline` blocking states without storing conversation content |
| Host IM reuse & remote mobile triage | Reuse official DSH IM connectors for metadata-only escalation when configured, and optimize narrow-screen triage flows for `remote-connection` access |
| Official native desktop notification contract | Adopt first-party Electron notification and window-focus APIs once DSH exposes a public plugin IPC contract |
| Read-only `ctx.deepcanary` extension API | Expose a controlled metadata ingestion and subscription contract so other DSH plugins can route alerts through DeepCanary's prioritization, quiet hours, budgets, and escalation pipeline |
| Multi-instance read-only overview & `1.0.0` | Explore read-only metadata aggregation across desktop, WSL2, and remote Linux DSH instances, targeting `1.0.0` after clean continuity across at least two DSH minor releases and extended soak verification |

See [Changelog](../CHANGELOG.md) for delivered changes and [Development](development.md) for contributor instructions.
