# Roadmap

[简体中文](roadmap.zh-CN.md)

DeepCanary helps developers run long-lived DeepSeek Harness sessions reliably, recover unresolved items after restarts, suppress duplicate or stale interruptions, and return to the exact task with clear evidence.

## Release Status Overview

- **Current DSH `0.3.0-rc.2` release**: `0.2.2-rc.2` (consolidates internal unpublished transition candidates `0.2.1-rc.1` – `0.2.2-rc.1` with full privacy, authority, delivery, build hardening, and Windows Desktop UX polish).
- **Published legacy DSH `0.2.2-rc.5` line**: `0.2.0-rc.3` (remains installable via `dsh-deepcanary@0.2.0-rc.3` for users who have not upgraded to DSH `0.3.0-rc.2`).

## Delivered in `0.2.2-rc.2` (DSH `>=0.3.0-rc.2`)

- Aligned baseline with DeepSeek Harness `>=0.3.0-rc.2`, Node.js `^24.22.3 || >=26.13.1`, Cordis `~4.2.0`, and React `19.3.x`.
- Delivered client styles through standard `meta().stylesheets` for host-managed `@scope` isolation, wrapped in an IIFE for safe duplicate classic-script loading.
- Added consistent close/return affordances across every surface (top-right `×` and layered `Esc` return-to-chat in the main panel, outside-click dismissal on popovers), re-anchored the quick-peek view as a compact bottom-left popover below Desktop's titlebar, and redesigned Settings with custom toggle switches, progressive disclosure, and clear bilingual copy.
- Migrated sidebar indicators to `sidebar.session.row.trailing` (C3/C2 only, C3 priority), integrated optional `sessionPanelActivities`, and added foreground visibility deduplication with request-scoped C3 protection and same-origin `BroadcastChannel` presence.
- Enforced strict zero-prose privacy boundaries across `judgeSignal`, persistence, public `/state` & `/settings` (masked webhook target only), OS notifications, outbound webhooks (authorized workspace alias only, SSRF host guard, `redirect: 'error'`, single-attempt bounded test), and the read-only `ctx.deepcanary` extension API.
- Tightened C3 authority strictly to `approval/asked` and authoritative open `userQuestions` projections; unified `compaction/start` + `summary` + `end` counting per `compactionId` (excluding manual/failed compactions and separate `compaction/prune`); added zero-body `TOOL_SPIN_LOOP` / `COMPACTION_CHURN`, post-background hang attribution, parent-session subagent failure rollup, and bounded 5-second SSE rotation compatible with Desktop's 10-second update drain lock.

## Delivered in `0.2.0-rc.1` – `0.2.0-rc.3` (DSH `0.2.2-rc.5`)

- Modular React TSX native UI (`sidebar.panellist`, `main`, quick-peek drawer, hover summaries, context menus, native settings).
- Real-time SSE delta sync (`GET /api/dsh-deepcanary/events`) and away-from-desk metadata-only Webhooks with HMAC-SHA256 signing.
- IANA time-zone quiet hours, rolling hourly interrupt budgets, O(1) incremental session folding, and host WebServer probe tracking.

## Core Focus and Boundaries

- **Durable decision inbox**: Recovers pending C3 approvals, C3 questions, and C2 repeated failures or stalls across parallel sessions and host restarts.
- **Deterministic noise governance**: Same-cause coalescing, rolling hourly budgets, authority-upgrade re-alerting, quiet hours, muting, and snooze lifecycles with explainable policy traces.
- **Metadata-only privacy**: Never persists or transmits prompts, transcripts, tool arguments, credentials, or raw error logs.
- **Strict read-only boundaries**: Never injects prompts, auto-approves permissions, executes shell commands, or patches host binaries.

## Planned Next (`0.2.3` – `0.3.x`)

Planned work focuses on verifiable user outcomes rather than fixed calendar dates:

| Priority | Planned User Outcome |
| --- | --- |
| `0.2.3` Reliability foundation | Strengthen restart recovery, delivery cancellation consistency, and low-noise regression coverage while decomposing internal host service responsibilities without changing public contracts |
| `0.2.3` Autonomous-run noise reduction | Distinguish automatic session continuation and intermediate autonomous goal rounds from real human waits so long-running sessions stop firing repetitive completion alerts |
| `0.3.x` Multi-agent aggregation | Consolidate repeated sibling subagent/team failures under their lead session while keeping independent human approval/question requests distinct and directly jumpable |
| `0.3.x` Desktop focus restraint | Reduce non-critical local popup interruptions during active desktop work while keeping reliable C3 human channels intact |

## Long-Term Goals (`0.4.0` – `1.0.0`)

- **Privacy, compatibility, and long-soak stability**: Maintain clean continuity across at least two DSH minor releases with extended soak verification, deterministic recovery, and zero-prose guarantees before freezing `1.0.0`.
- **Host-gated ecosystem integration**: Adopt official native desktop notification/focus IPC, official IM connector notification contracts, multi-instance read-only overview, and a frozen `ctx.deepcanary` v1 contract only as upstream DSH exposes stable public APIs and full platform verification is completed.

See [Changelog](../CHANGELOG.md) for delivered changes and [Development](development.md) for contributor instructions.
