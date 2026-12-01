<h1 align="center">DeepCanary</h1>

<p align="center">Task inbox, real-time local notifications, and away-from-desk webhook alerts for DeepSeek Harness.</p>

<p align="center">
  <a href="https://www.npmjs.com/package/dsh-deepcanary"><img src="https://img.shields.io/npm/v/dsh-deepcanary/latest?label=npm&amp;color=2563eb" alt="npm version"></a>
  <a href="https://github.com/Oscar-Williams/dsh-deepcanary/actions/workflows/ci.yml"><img src="https://github.com/Oscar-Williams/dsh-deepcanary/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI"></a>
  <a href="docs/compatibility.md"><img src="https://img.shields.io/badge/DSH-%3E%3D0.2.2--rc.5-2563eb" alt="DSH compatibility"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563eb" alt="MIT License"></a>
</p>

<p align="center"><a href="README.zh-CN.md">简体中文</a> · <a href="docs/README.md">Documentation</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://github.com/Oscar-Williams/dsh-deepcanary/releases">Releases</a></p>

DeepCanary organizes DeepSeek Harness task updates into **Pending**, **Scheduled**, and **Activity**. When a running session needs an approval or an answer, DeepCanary highlights the session in the sidebar, surfaces the item in a native DSH workspace view, delivers a local browser or desktop notification, and can escalate unhandled blocking alerts to your webhook channel after a configurable delay.

<p align="center"><img src="assets/deepcanary-panel-en.png" width="880" alt="DeepCanary native workspace showing task list and details"></p>

[Install](#install) · [Usage](#usage) · [Notifications & Webhook](#notifications--webhook) · [Update or Uninstall](#update-or-uninstall) · [Compatibility](#compatibility) · [Troubleshooting](#troubleshooting) · [Privacy & Security](#privacy--security) · [Contributing](#contributing) · [Acknowledgments](#acknowledgments) · [License](#license)

## Install

DeepCanary **0.2.0-rc.2** targets DeepSeek Harness `>=0.2.2-rc.5` across both WebUI and Windows Desktop. WebUI requires Node.js `>=24.9.0`. Windows Desktop bundles its own runtime. See the [DeepSeek Harness installation guide](https://github.com/deepseek-ai/deepseek-harness#readme).

### Windows Desktop

1. Open **Plugins → Add Plugin → Install Third-Party Plugin**.
2. Enter `dsh-deepcanary@0.2.0-rc.2` as the package name and click **Install**.
3. Restart DeepSeek Harness if prompted, then open **DeepCanary** from the sidebar navigation list or the quick-peek icon in the sidebar footer.

### WebUI

Stop any running DSH WebUI process, then install the plugin and start WebUI:

```sh
dsh plugin --profile web add dsh-deepcanary@0.2.0-rc.2 --registry=https://registry.npmjs.org/
dsh web
```

After WebUI starts, open **DeepCanary** from the sidebar navigation list.

<details>
<summary>Custom DSH data directory or profile name</summary>

If you use a different profile name, replace `web` with that profile name. If you launch DSH with a custom `DSH_HOME`, set `DSH_HOME` to the same path in your shell before installing, updating, or removing plugins.

PowerShell:

```powershell
$env:DSH_HOME = "<existing DSH data directory>"
```

Bash or Zsh:

```sh
export DSH_HOME="<existing DSH data directory>"
```

</details>

<details>
<summary>Install from a downloaded GitHub Release archive</summary>

Download the `.tgz` archive and `SHA256SUMS` from the [GitHub Release page](https://github.com/Oscar-Williams/dsh-deepcanary/releases/tag/v0.2.0-rc.2). Verify the archive checksum in the download directory:

```powershell
Get-FileHash ./dsh-deepcanary-0.2.0-rc.2.tgz -Algorithm SHA256
```

```sh
shasum -a 256 ./dsh-deepcanary-0.2.0-rc.2.tgz
```

For WebUI, stop DSH and install the local archive:

```sh
dsh plugin --profile web add ./dsh-deepcanary-0.2.0-rc.2.tgz --registry=https://registry.npmjs.org/
dsh web
```

For Windows Desktop, launch the app once to initialize its profile, then choose **App → Quit**. Open PowerShell inside `resources/runtime/cli/bin` under the installation folder, set `DSH_HOME` if customized, and run:

```powershell
.\dsh.cmd plugin --profile desktop add "<full path to dsh-deepcanary-0.2.0-rc.2.tgz>" --registry=https://registry.npmjs.org/
```

</details>

## Usage

| View | What appears here |
| --- | --- |
| **Pending** | Blocking approvals, unanswered questions, repeated tool failures, stalls, and unhandled execution errors |
| **Scheduled** | Items explicitly snoozed for a follow-up reminder |
| **Activity** | Routine completions, context compactions, and tasks cancelled by the user |

DeepCanary integrates directly into the DSH 0.2.2+ layout:

- **Native workspace view**: Open **DeepCanary** from the left sidebar navigation list for a full two-column master-detail inbox with level filters, search, timeline history, and collapsible decision evidence.
- **Quick-peek drawer**: Click the DeepCanary icon in the sidebar footer to inspect pending items without leaving your active chat session.
- **Sidebar session indicators**: Sessions with pending C3 or C2 alerts display a subtle colored dot in the sidebar row, along with a hover summary and a right-click **Inspect in DeepCanary** menu action.
- **Keyboard shortcuts**: Press `J` or `K` to move through the list, `Enter` to jump to the matching DSH session, `S` to snooze, `E` to mark done, `/` to focus search, and `Esc` to close the quick-peek drawer.

## Notifications & Webhook

Open **Settings → DeepCanary** to choose a preset or customize alert delivery:

- **Presets**: Choose **Focus** for blocking waits only, **Balanced** for blocking waits plus repeated failures and stalls, or **Unattended** for tighter stall checks and webhook escalation.
- **Local notifications**: Browser and Desktop notifications require origin notification permission and a running DSH host. Clicking a notification focuses DSH and jumps directly to the matching session and reminder.
- **Time-zone aware quiet hours**: Configure start time, end time, and an optional IANA time zone such as `Asia/Shanghai` or `America/New_York`. Quiet hours downgrade C2 alerts into the inbox digest while keeping C3 blocking waits active.
- **Away-from-desk Webhook escalation**: Forward unhandled C3 or C2+ alerts after a configurable delay to **Generic JSON**, **Feishu**, **DingTalk**, **WeCom**, **Bark**, or **ntfy**. Optional HMAC-SHA256 signing is supported via the `X-DeepCanary-Signature-256` header, and a built-in **Send Test Payload** button verifies connectivity immediately. Webhook payloads contain metadata only: alert level, reason code, wait duration, and opaque references. Prompts, conversation text, tool arguments, and credentials never leave DSH.

## Update or Uninstall

To update in Windows Desktop, install the newer version from **Plugins → Add Plugin → Install Third-Party Plugin** and restart DSH. To update in WebUI:

```sh
dsh plugin --profile web add dsh-deepcanary@0.2.0-rc.2 --registry=https://registry.npmjs.org/
```

To uninstall from WebUI:

```sh
dsh plugin --profile web remove dsh-deepcanary
```

In Windows Desktop, open **Plugins**, select **DeepCanary**, and choose **Uninstall**.

## Compatibility

DeepCanary **0.2.0-rc.2** requires DSH `>=0.2.2-rc.5` and Node.js `>=24.9.0`. It uses the same package on WebUI and Windows Desktop, and avoids the settings plugin API removed in DSH `0.2.3-alpha.3` so future upgrades remain smooth. See [Compatibility](docs/compatibility.md) and [Public DSH interfaces](docs/dsh-surface-audit.md) for verified builds and API contracts.

## Troubleshooting

- **No local notifications appear**: Confirm browser or OS notification permission for the DSH origin, check system Do Not Disturb settings, and verify that quiet hours or the hourly C2 interrupt cap are not downgrading the item.
- **Settings show a conflict notice**: Another browser tab or process updated settings concurrently. Your unsaved draft stays intact; review and click **Save Changes** again or click **Discard**.
- **Save warning banner**: Ensure the user account running DSH has write access to `profiles/<profile>/state/deepcanary/`, then click **Refresh**. DeepCanary pauses local notification authorization while disk persistence is failing.
- **Webhook test fails**: Verify that the endpoint uses `https://` or loopback `http://`, does not embed credentials in the URL, and responds within 5 seconds.

## Privacy & Security

DeepCanary stores metadata locally under `profiles/<profile>/state/deepcanary/` inside your DSH data directory. Prompts, model replies, tool arguments, raw error output, and credentials are never written to `inbox.json` or sent in notifications or webhooks. All `/api/dsh-deepcanary/*` endpoints require DSH host authentication and same-origin checks. See [Data and privacy](docs/security.md) and [Security policy](SECURITY.md).

## Contributing

Bug reports, translations, and focused pull requests are welcome. See [Contributing](CONTRIBUTING.md) and [Development guide](docs/development.md).

## Acknowledgments

Built for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) and the [Cordis](https://github.com/shigma/cordis) plugin ecosystem.

## License

[MIT](LICENSE)
