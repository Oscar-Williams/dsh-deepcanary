# Web and Desktop testing

[简体中文](dual-host-acceptance.zh-CN.md) · [Development](development.md)

Use an isolated `DSH_HOME` with separate `web` and `desktop` profiles for testing. Keep daily conversations and settings outside test profiles. Install the exact same frozen `.tgz` on both WebUI and Windows Desktop running DeepSeek Harness `0.2.2-rc.5`.

## Installation and cold start

Confirm that the host installs the tarball cleanly, activates DeepCanary after a cold start, and reports the matching version from `GET /api/dsh-deepcanary/health` and the client interface. Verify that installed `lib/` files match the frozen `.tgz` digest.

## Verification checklist

| Area | Checks |
| --- | --- |
| Native workspace and drawer | Open the `sidebar.panellist` main panel and the `sidebar.footer.action` quick-peek drawer; verify tabs, search, level filters, and keyboard navigation |
| Sidebar indicators | Confirm pending C3/C2 status dots, hover summaries, and the right-click context menu entry |
| Real-time SSE updates | Confirm `GET /api/dsh-deepcanary/events` connects and pushes state updates immediately without manual reload |
| Human waits and recovery | Verify blocking approval/question creation, timeout downgrade, answer settlement, and session jump |
| Settings and Webhook | Test presets, `quietHours.timeZone`, optimistic concurrency conflict handling, and `POST /api/dsh-deepcanary/webhook/test` against a local loopback receiver |
| Themes and zoom | Check light theme, dark theme, narrow viewports, and 200% zoom in Microsoft Edge |
| Authentication | Confirm unauthenticated `/api/dsh-deepcanary/*` requests return HTTP 401 and untrusted origins return HTTP 403 |

## Keep test artifacts local

Store local receipts, screenshots, host logs, and temporary data directories outside Git. Strip any private identifiers before attaching diagnostics to an issue.
