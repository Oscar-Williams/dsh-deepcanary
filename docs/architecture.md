# Architecture

[简体中文](architecture.zh-CN.md) · [Documentation](README.md)

Public DSH facts flow through adapters, providers, a deterministic attention core, delivery policy, and the client workspace. Adapters observe host state, the core classifies urgency and action, and the client renders state over authenticated routes and SSE.

```mermaid
flowchart LR
  Host["DSH Host Runtime"] --> Adapters["Adapters (Session, Subagent, Jobs, Questions)"]
  Adapters --> Core["Deterministic Core (Judge, Dedupe, Policy)"]
  Core --> Store["MetadataStore (Atomic JSON + Lock)"]
  Core --> Bus["CanaryEventBus (SSE /events)"]
  Core --> Webhook["WebhookDispatcher (Delayed Escalation)"]
  Store --> Routes["Authenticated API (/api/dsh-deepcanary/*)"]
  Bus --> Client["CanaryController + Native React TSX Workspace"]
  Routes --> Client
```

## Task identity

Each tracked task carries a `taskRef` and an `executionGeneration`. Native subagent parentage and local job ownership group related work, while forked sessions maintain independent identity. Each human wait has a unique `humanActionRef` so resolving one approval cannot close another.

Sequence watermarks separate executions and reject stale callbacks. Inherited fork history cannot generate new alerts.

`ContextDshAdapter` folds contiguous `session/event` streams incrementally in O(1) time per event and falls back to full `snapshotEvents()` reconstruction only on first sight or sequence gaps. `AutomationTracker` indexes scheduled runs by session ID so unrelated sessions are skipped in constant time.

## Attention levels

| Level | Criteria |
| --- | --- |
| C3 | A current authoritative question or approval blocks progress |
| C2 | An observed failure, stall, or abnormal state requires inspection |
| C1 | Routine informational activity such as normal completion or compaction |
| C0 | Healthy ongoing work requiring no alert |

Timed questions rely on DSH's user-question projection. A blocking question starts at C3 and downgrades to a continued C1 item after a foreground timeout. An explicit `turn/end` user cancellation enters Activity quietly without triggering an interrupt.

## Persistence, protocol, and delivery

`MetadataStore` writes schema 2 atomically and migrates schema 1 state. It preserves schedules, notification generations, deduplication windows, interrupt budgets, delivery ledgers, and timeline history.

State is isolated per profile and plugin instance with a single lifetime writer lock. `StateWritePump` serializes disk persistence and coalesces non-critical bursts while flushing critical updates immediately.

Protocol 4 actions require a `requestId`, `schemaVersion`, and `expectedRevision`. Replayed requests return cached receipts, and stale revisions return HTTP 409 so the client refreshes without discarding unsaved drafts.

Delivery policy enforces `quietHours.timeZone` via IANA time zones and rolling hourly C2 interrupt caps. `CanaryEventBus` streams revision deltas over `GET /api/dsh-deepcanary/events` so open views update immediately without polling. `WebhookDispatcher` schedules delayed away-from-desk escalations for unhandled C3 or C2+ items and cancels timers automatically when the user acts in DSH.

## Client architecture

The frontend is built as modular React TSX components styled with DSH's native theme tokens (`--dsw-alias-*` and `--dsh-font-*`). `CanaryController` owns SSE synchronization, ETag fallback, single-generation browser notification claims, and in-memory session title enrichment without persisting session titles to disk.

See [Public DSH interfaces](dsh-surface-audit.md) for the exact slot and service surface.
