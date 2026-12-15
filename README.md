<div align="center">

# DeepCanary

**Task inbox, real-time local alerts, and away-from-desk webhook notifications for DeepSeek Harness.**

<p>
  <a href="https://www.npmjs.com/package/dsh-deepcanary"><img src="https://img.shields.io/npm/v/dsh-deepcanary/latest?label=npm&amp;style=flat&amp;color=2563eb" alt="npm version"></a>
  <a href="https://github.com/Oscar-Williams/dsh-deepcanary/actions/workflows/ci.yml"><img src="https://github.com/Oscar-Williams/dsh-deepcanary/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="docs/compatibility.md"><img src="https://img.shields.io/badge/DSH-%3E%3D0.3.0--rc.2-2563eb?style=flat" alt="DSH compatibility"></a>
  <a href="docs/compatibility.md"><img src="https://img.shields.io/badge/Node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-2563eb?style=flat" alt="Node.js requirement"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-16a34a?style=flat" alt="MIT License"></a>
</p>

<p>
  <strong>English</strong> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="docs/README.md">Documentation</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="https://github.com/Oscar-Williams/dsh-deepcanary/releases">Releases</a> ·
  <a href="https://www.npmjs.com/package/dsh-deepcanary">npm</a>
</p>

</div>

DeepCanary watches your DeepSeek Harness sessions, subagents, approval/question prompts, and background jobs so you do not have to switch tabs to check whether a run is stuck. When a session needs your input or hits repeated failures, DeepCanary collects it in a native DSH workspace, marks the session row in the sidebar, sends local alerts (with foreground deduplication), and can forward metadata-only notices to an external webhook when you step away—while keeping prompts, chat content, and credentials strictly on your machine.

<p align="center">
  <img src="https://raw.githubusercontent.com/Oscar-Williams/dsh-deepcanary/main/assets/deepcanary-panel-en.png" width="900" alt="DeepCanary native workspace view showing Pending tasks, session jump action, and details">
</p>

<p align="center">
  <a href="#key-capabilities">Capabilities</a> ·
  <a href="#install">Install</a> ·
  <a href="#workflow">Workflow</a> ·
  <a href="#notifications-and-webhooks">Notifications &amp; Webhooks</a> ·
  <a href="#for-developers">For Developers</a> ·
  <a href="#update-and-uninstall">Update</a> ·
  <a href="#compatibility">Compatibility</a> ·
  <a href="#troubleshooting">Troubleshooting</a> ·
  <a href="#privacy-and-security">Privacy &amp; Security</a>
</p>

---

## Key Capabilities

| Area | What DeepCanary Does |
| --- | --- |
| **Clear Signal Triage** | Separates authoritative blocking waits (**Needs Input / C3**), repeated failures or stalls (**Issues / C2**), routine completions (**History / C1**), and healthy runs (**C0**) using public DSH runtime facts. |
| **Native DSH Integration** | Fits cleanly into DSH `0.3.0+` with a two-column main panel (with top-right `×` / `Esc` return to chat), a compact bottom-left quick-peek popover, optional Session Panel items, trailing sidebar row icons, hover summaries, and host-managed `@scope` styles. |
| **Low-Noise Multi-Tab Sync** | Streams revision updates over bounded 5-second SSE (`GET /api/dsh-deepcanary/events`) with ETag fallback, foreground visibility deduplication, and same-origin multi-tab coordination. |
| **Quiet Hours & Caps** | Supports time-zone quiet hours and rolling hourly issue caps so non-critical alerts stay quiet while blocking approvals and questions still reach you immediately. |
| **Away-from-Desk Webhooks** | Forwards unhandled alerts after a configurable delay to Generic JSON, Feishu/Lark, DingTalk, WeCom, Bark, ntfy, Slack, Discord, Telegram, or Pushover with optional signing and stage-2 follow-up. |
| **Metadata-Only Privacy** | Never persists or sends prompts, chat transcripts, tool arguments, raw error logs, local paths, or credentials. |

---

## Install

DeepCanary **0.2.2-rc.2** targets DeepSeek Harness `>=0.3.0-rc.2` (Node.js `^24.22.3 || >=26.13.1` for WebUI). If you are still on DSH `0.2.2-rc.5`, pin `dsh-deepcanary@0.2.0-rc.3`. See the [DeepSeek Harness installation guide](https://github.com/deepseek-ai/deepseek-harness#readme) if you have not installed DSH yet.

### Windows Desktop

1. Open **Plugins → Add Plugin → Install Third-Party Plugin**.
2. Enter `dsh-deepcanary` (or `dsh-deepcanary@0.2.2-rc.2` for DSH `>=0.3.0-rc.2`; use `dsh-deepcanary@0.2.0-rc.3` on DSH `0.2.2-rc.5`) and click **Install**.
3. Restart DeepSeek Harness when prompted, then open **DeepCanary** from the left sidebar or click the bell icon at the bottom-left.

### WebUI

Stop any running DSH WebUI process, install the plugin, and start WebUI:

```sh
dsh plugin --profile web add dsh-deepcanary@0.2.2-rc.2 --registry=https://registry.npmjs.org/
dsh web
```

After WebUI opens, click **DeepCanary** in the left navigation bar.

<details>
<summary>Custom DSH_HOME or non-default profile name</summary>

Replace `web` with your profile name if you use a custom profile. When running DSH with a custom `DSH_HOME`, set the same `DSH_HOME` variable in your shell before running `dsh plugin` commands.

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
<summary>Offline install from a GitHub Release archive</summary>

Download `dsh-deepcanary-0.2.2-rc.2.tgz` and `SHA256SUMS` from the [GitHub Release page](https://github.com/Oscar-Williams/dsh-deepcanary/releases/tag/v0.2.2-rc.2), then verify the checksum before installing:

```powershell
Get-FileHash ./dsh-deepcanary-0.2.2-rc.2.tgz -Algorithm SHA256
```

```sh
shasum -a 256 ./dsh-deepcanary-0.2.2-rc.2.tgz
```

For WebUI, stop DSH and run:

```sh
dsh plugin --profile web add ./dsh-deepcanary-0.2.2-rc.2.tgz --registry=https://registry.npmjs.org/
dsh web
```

For Windows Desktop, launch the app once to initialize its profile and quit cleanly via **App → Quit**. Open PowerShell in `resources/runtime/cli/bin` under your DSH installation directory, set `DSH_HOME` if customized, and run:

```powershell
.\dsh.cmd plugin --profile desktop add "<full path to dsh-deepcanary-0.2.2-rc.2.tgz>" --registry=https://registry.npmjs.org/
```

</details>

---

## Workflow

### Inbox Views & Alert Levels

DeepCanary keeps actionable items separate from routine history using three tabs and four deterministic levels:

| Tab | Contents |
| --- | --- |
| **Pending** | Blocking approvals, unanswered questions, repeated tool failures, spin loops, stalled runs, and unhandled execution errors |
| **Snoozed** | Items you snoozed for a later reminder |
| **History** | Routine completions, context compactions, and tasks stopped by you |

| Level | Trigger Criteria | Default Delivery |
| --- | --- | --- |
| **Needs Input (`C3`)** | Authoritative pending approval or open blocking question from DSH | Immediate inbox highlight, local notification (with foreground dedupe), optional webhook escalation |
| **Issue (`C2`)** | Repeated tool failure loop, spin loop, compaction churn, stalled active turn, or unexpected failure | Inbox highlight, governed by hourly issue cap and quiet hours |
| **Notice (`C1`)** | Normal completion, context compaction, timed question continuation, or manual stop | Quietly recorded in History without interrupting |
| **Silent (`C0`)** | Healthy active execution | No alert created |

### Sidebar Indicators & Quick-Peek Popover

Monitor background sessions without leaving your current conversation:

- **Quick-peek popover**: Click the bell icon at the bottom-left of the sidebar to open a compact floating card right above the button. Close it by clicking outside, clicking `×`, clicking the bell again, or pressing `Esc`.
- **Trailing session indicators**: Sessions with pending Needs Input or Issue alerts show a subtle trailing icon on the sidebar row (Needs Input takes priority), a hover summary, and a **View in DeepCanary** context menu entry.
- **Direct jump & easy return**: Click the primary action on any alert to jump straight to that DSH session, or click the top-right `×` (or press `Esc`) in the DeepCanary panel to return to your conversation.

<p align="center">
  <img src="https://raw.githubusercontent.com/Oscar-Williams/dsh-deepcanary/main/assets/deepcanary-drawer-dark-en.png" width="900" alt="DeepCanary quick-peek view in dark theme over a DSH workspace">
</p>

### Keyboard Shortcuts

Single-key shortcuts work in the main DeepCanary panel and pause automatically while typing or when a modal dialog is open. Click the keyboard icon in the panel header anytime to review them:

| Key | Action |
| --- | --- |
| `J` / `K` | Move to the next or previous item |
| `Enter` | Open the associated DSH session |
| `E` | Mark the selected item done |
| `S` | Snooze the selected item |
| `M` | Mute or unmute the selected item for 1 hour |
| `/` | Focus the search box |
| `Esc` | Close open popovers, clear search, or return to your conversation |

---

## Notifications and Webhooks

Open **Settings → DeepCanary** or click the gear icon in the DeepCanary header to pick an alert mode or configure delivery rules. Settings save atomically through DSH's native `ConfigForm` with optimistic concurrency protection across windows.

<p align="center">
  <img src="https://raw.githubusercontent.com/Oscar-Williams/dsh-deepcanary/main/assets/deepcanary-settings-en.png" width="900" alt="DeepCanary native settings panel showing alert modes, quiet hours, and webhook escalation">
</p>

### Built-in Alert Modes

| Mode | Alert Scope | Hourly Issue Cap | Stall Check | Intended Use |
| --- | --- | --- | --- | --- |
| **Focus** | Needs Input only | `0` | 8 min | Deep work where only blocking approvals and questions should interrupt |
| **Balanced** | Input & Issues | `3` | 5 min | Everyday multi-session work with bounded failure alerts |
| **Unattended** | Input & Issues | `6` | 3 min | Long background runs paired with away-from-desk webhook push |

### Quiet Hours

Enable **Quiet Hours** in Settings to set a start time, end time, and optional time zone (such as `Asia/Shanghai` or `America/New_York`; leave blank to follow system local time). Routine issue popups pause during quiet hours while blocking approvals and questions stay active.

### Away-from-Desk Webhook Push

When an eligible alert stays unhandled past your configured delay, DeepCanary sends a metadata-only notification to your chosen channel. If you open, acknowledge, snooze, or resolve the task in DSH first, the pending push is cancelled automatically. Optional stage-2 follow-up can remind up to twice if a blocking item remains unhandled.

| Channel | Delivery Notes |
| --- | --- |
| **Generic JSON** | Structured JSON payload for custom endpoints or automation bridges |
| **Feishu / Lark** | Custom bot webhook URL (`msg_type: "text"`) with optional timestamp/HMAC signing |
| **DingTalk** | Custom robot webhook URL with optional signed query parameters |
| **WeCom** | Group bot webhook URL |
| **Bark** | iOS push notifications via Bark server endpoints |
| **ntfy** | Self-hosted or public ntfy topic notifications |
| **Slack** | Incoming webhook URL |
| **Discord** | Discord webhook URL |
| **Telegram** | Bot API `sendMessage` endpoint |
| **Pushover** | Pushover API endpoint |

Optional **HMAC-SHA256** signing adds an `X-DeepCanary-Signature-256: sha256=<hex>` header on generic endpoints (and native signing on supported platforms). Use **Send Test Message** in Settings to verify connectivity immediately.

<details>
<summary>Example metadata-only Generic JSON webhook payload</summary>

```json
{
  "schemaVersion": 4,
  "source": "dsh-deepcanary",
  "event": "attention.escalation",
  "level": "C3",
  "reasonCode": "HUMAN_APPROVAL_REQUIRED",
  "title": "DeepCanary · Approval required",
  "summary": "A session requires explicit approval before continuing.",
  "waitSeconds": 180,
  "itemId": "att-9f4c2a1b",
  "occurredAt": "2026-12-16T10:15:00.000Z"
}
```

Prompts, chat messages, tool arguments, raw error output, local directory paths, and credentials are never included.

</details>

---

## For Developers

### Authenticated Host API Surface

All endpoints register through DSH's authenticated `connection.fetch` host boundary with same-origin enforcement and protocol version 4 fencing:

| Method & Path | Purpose |
| --- | --- |
| `GET /api/dsh-deepcanary/state` | Returns the current inbox snapshot with weak `ETag` support (`304 Not Modified`) and masked webhook targets |
| `GET /api/dsh-deepcanary/events` | Bounded 5-second rotating SSE stream emitting `connected`, `delta`, and `rotate` events (Desktop update-lock safe) |
| `POST /api/dsh-deepcanary/action` | Executes idempotent state transitions (`seen`, `acknowledge`, `snooze`, `unsnooze`, `mute`, `unmute`, `clear-activity`, `notification-claim`) with `expectedRevision` checks |
| `GET /api/dsh-deepcanary/settings` | Returns effective normalized settings with `webhook.url` masked to origin-only and signing secrets redacted |
| `POST /api/dsh-deepcanary/webhook/test` | Sends a single-attempt metadata-only test message (`<= 4.5s`, no redirects, private/metadata SSRF hosts blocked) |
| `GET /api/dsh-deepcanary/health` | Returns plugin version, revision, and host adapter health status |
| `GET /api/dsh-deepcanary/explain?id=...` | Returns the structured decision trace for a specific inbox item |
| `POST /api/dsh-deepcanary/dry-run` | Evaluates attention classification rules without mutating persisted state |

### Local Development & Verification

```sh
git clone https://github.com/Oscar-Williams/dsh-deepcanary.git
cd dsh-deepcanary
npm ci
npm test
npm run build
npm run verify:docs
npm run verify:distribution
```

To run the complete 12-check cold candidate verifier including all six real DSH `0.3.0-rc.2` host contracts:

```sh
npm run verify:candidate -- --no-cache --runtime /absolute/path/to/dsh-0.3.0-rc.2
```

See the full developer guides in [docs/README.md](docs/README.md): [Architecture](docs/architecture.md), [Public DSH Interfaces](docs/dsh-surface-audit.md), [Development Guide](docs/development.md), [Web & Desktop Testing](docs/dual-host-acceptance.md), and [Contributing](CONTRIBUTING.md).

---

## Update and Uninstall

- **Update in Windows Desktop**: Open **Plugins → Add Plugin → Install Third-Party Plugin**, enter `dsh-deepcanary@0.2.2-rc.2` (for DSH `>=0.3.0-rc.2`), install, and restart DSH.
- **Update in WebUI**:

```sh
dsh plugin --profile web add dsh-deepcanary@0.2.2-rc.2 --registry=https://registry.npmjs.org/
```

- **Uninstall in WebUI**:

```sh
dsh plugin --profile web remove dsh-deepcanary
```

- **Uninstall in Windows Desktop**: Open **Plugins**, select **DeepCanary**, and click **Uninstall**.

---

## Compatibility

| DSH Version | DeepCanary Version | WebUI | Windows Desktop | Node.js for WebUI |
| --- | --- | --- | --- | --- |
| `0.3.0-rc.2` | `0.2.2-rc.2` | Verified | Official Windows Desktop verified | `^24.22.3 \|\| >=26.13.1` |
| `0.2.2-rc.5` | `0.2.0-rc.3` (pinned) | Verified | Official app verified | `>=24.9.0` |

DeepCanary `0.2.2-rc.2` declares `engines.dsh = ">=0.3.0-rc.2"` and `engines.node = "^24.22.3 || >=26.13.1"`. See [Compatibility](docs/compatibility.md) and [Roadmap](docs/roadmap.md).

---

## Troubleshooting

| Symptom | Cause & Fix |
| --- | --- |
| **No local notifications appear** | Check browser or OS notification permission for DSH, verify system Do Not Disturb is off, and check whether Quiet Hours, foreground deduplication, or the hourly issue cap kept the alert inside the inbox. |
| **Settings show a conflict banner** | Another window or process updated settings concurrently. Your unsaved draft is preserved; review your edits and click **Save Changes** again or **Discard**. |
| **Persistence warning appears** | Confirm the user account running DSH can write to `profiles/<profile>/state/deepcanary/`, then click **Refresh**. Local notification claims pause while disk writes fail. |
| **Webhook test fails** | Ensure the URL uses public `https://` (or explicit loopback `http://` for local testing), has no embedded credentials, does not target private/metadata IPs or redirects, and responds within 4.5 seconds. |

---

## Privacy and Security

DeepCanary stores only compact operational metadata under `profiles/<profile>/state/deepcanary/` inside your DSH data directory. Session titles and workspace labels are read in browser memory only and never written to `inbox.json`. Prompts, replies, tool arguments, raw errors, local paths, and secrets never enter plugin state, OS notifications, or outbound webhooks.

Read [Data and Privacy](docs/security.md) for storage details and [Security Policy](SECURITY.md) for vulnerability reporting.

---

## Acknowledgments

Built for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) and the [Cordis](https://github.com/shigma/cordis) plugin ecosystem.

## License

[MIT](LICENSE)
