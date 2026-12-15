# Compatibility

[简体中文](compatibility.zh-CN.md) · [Installation](../README.md#install)

DeepCanary **0.2.2-rc.2** targets DeepSeek Harness `>=0.3.0-rc.2` on WebUI and Windows Desktop.

| DSH version | DeepCanary version | WebUI | Windows Desktop | Node.js for WebUI |
| --- | --- | --- | --- | --- |
| `0.3.0-rc.2` | `0.2.2-rc.2` | Tested | Official Windows Desktop tested | `^24.22.3 \|\| >=26.13.1` |
| `0.2.2-rc.5` | `0.2.0-rc.3` | Tested | Official application tested | `>=24.9.0` |

The package declares `engines.dsh = ">=0.3.0-rc.2"` and `engines.node = "^24.22.3 || >=26.13.1"`. Users on DSH `0.2.2-rc.5` should remain pinned on `dsh-deepcanary@0.2.0-rc.3`.

## Interface

DeepCanary integrates directly into the DSH 0.3.0+ client shell:

- Native `sidebar.panellist` and `main` workspace panel for two-column task triage, with top-right close (`×`) and `Esc` return to conversation.
- Compact bottom-left `sidebar.footer.action` + `shell.overlay` quick-peek popover anchored above the bell button (dynamically clamped below Desktop titlebar controls) and independent of main-panel tab/search state.
- Non-interactive `sidebar.session.row.trailing` C3/C2 indicators (C3 priority), `sidebar.session.row.hover` summaries, optional `sessionPanelActivities` for the active session, and unified `contextMenus` session actions.
- Native `settings.section` and `settings.section.icon` settings panel backed by `ConfigForm` transactions, plus host-managed `@scope` styles via `meta().stylesheets`.

Visual checks cover light and dark themes, narrow viewports, keyboard navigation, and 200% browser zoom on Microsoft Edge, as well as the official Windows Desktop client.

## Notifications and Webhook

Web notifications require browser permission for the DSH origin and a running page. Desktop notifications require a running Windows Desktop process. Fully quitting Desktop stops the local host and renderer.

When you step away from your desk, optional Webhook escalation forwards metadata-only C3 or C2+ alerts over public HTTPS (or explicit loopback for local testing) to Generic JSON, Feishu, DingTalk, WeCom, Bark, ntfy, Slack, Discord, Telegram, or Pushover endpoints, without following redirects or exposing prompts, transcripts, or raw directory paths.

## Host updates

Optional services are resolved by capability and disposed cleanly with their Cordis owner. Bounded 5-second SSE stream rotation and bounded sync request deadlines keep active HTTP requests compatible with Desktop's 10-second update drain lock. See [Public DSH interfaces](dsh-surface-audit.md) for the exact integration contract.
