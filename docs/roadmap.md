# Roadmap

[简体中文](roadmap.zh-CN.md)

DeepCanary helps developers run long-lived DeepSeek Harness sessions reliably, surface blocking requests immediately, and return to the exact task without noise.

## Delivered in 0.2.0-rc.1 – 0.2.0-rc.3

- Upgraded baseline to DeepSeek Harness `>=0.2.2-rc.5` and Node.js `>=24.9.0` while remaining forward-compatible with `0.2.3-alpha.3+` client settings.
- Rebuilt the client in modular React TSX using DSH native theme tokens, adding a native `sidebar.panellist` + `main` workspace view, quick-peek drawer, sidebar session row status dots, hover summaries, and context menu integration.
- Added SSE real-time delta push on `GET /api/dsh-deepcanary/events`.
- Added away-from-desk metadata-only Webhook escalation for Generic JSON, Feishu, DingTalk, WeCom, Bark, and ntfy with HMAC-SHA256 signing and connectivity testing.
- Fixed `quietHours.timeZone` enforcement, O(1) incremental session folding, indexed automation lookups, and real host WebServer outage detection.

## Planned after DSH 0.2.3-rc.1

Once DeepSeek Harness `0.2.3-rc.1` ships an official desktop build alongside its Node.js `>=24.19.0` runtime, DeepCanary plans to adopt the new 0.2.3 host capabilities incrementally:

| Milestone | Scope |
| --- | --- |
| Workspace-aware grouping | Group and filter pending items by DSH 0.2.3 workspace project identity |
| Background execution awareness | Surface unattended worktree, cron, and long-running background task attention |
| Richer runtime diagnostics | Integrate new structured 0.2.3 turn and tool metadata without storing conversation content |
| Native desktop capabilities | Adopt official Electron notification or window-focus APIs once DSH exposes a public plugin contract |
| Community catalog sync | Keep the `dsh.works` community plugin registry aligned with released versions |

See [Changelog](../CHANGELOG.md) for delivered changes and [Development](development.md) for contributor instructions.
