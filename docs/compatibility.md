# Compatibility

[简体中文](compatibility.zh-CN.md) · [Installation](../README.md#install)

DeepCanary **0.2.0-rc.3** uses one package across WebUI and Windows Desktop.

| DSH version | WebUI | Windows Desktop | Node.js for WebUI |
| --- | --- | --- | --- |
| `0.2.2-rc.5` | Tested | Official application tested | `>=24.9.0` |
| `>=0.2.3-alpha.3` | Forward-compatible API surface | Planned after `0.2.3-rc.1` desktop release | `>=24.19.0` |

The package declares `engines.dsh = ">=0.2.2-rc.5"` and `engines.node = ">=24.9.0"`. Earlier DSH versions such as `0.2.1-rc.5` and `0.2.2-alpha.3` are no longer supported starting with `0.2.0-rc.1`.

To keep future DSH upgrades smooth, DeepCanary omits `@deepseek-ai/dsh-client-ui-settings-plugins`, which was removed in DSH `0.2.3-alpha.3`, and uses `@deepseek-ai/schemastery` `^3.19.0`.

## Interface

DeepCanary integrates directly into the DSH 0.2.2+ client shell:

- Native `sidebar.panellist` and `main` workspace panel for two-column task triage.
- Lightweight `sidebar.footer.action` and `shell.overlay` quick-peek drawer for inspecting items without leaving an active chat.
- Ambient `sidebar.session.row.leading` status dots, `sidebar.session.row.hover` summaries, and unified `contextMenus` session actions.
- Native `settings.section` and `settings.section.icon` settings panel backed by `ConfigForm` transactions.

Visual checks cover light and dark themes, narrow viewports, keyboard navigation, and 200% browser zoom on Microsoft Edge.

## Notifications and Webhook

Web notifications require browser permission for the DSH origin and a running page. Desktop notifications require a running Windows Desktop process. Fully quitting Desktop stops the local host and renderer.

When you step away from your desk, optional Webhook escalation forwards metadata-only C3 or C2+ alerts over HTTPS to Generic JSON, Feishu, DingTalk, WeCom, Bark, or ntfy endpoints.

## Host updates

Optional services are resolved by capability and disposed cleanly with their Cordis owner. See [Public DSH interfaces](dsh-surface-audit.md) for the exact integration contract.
