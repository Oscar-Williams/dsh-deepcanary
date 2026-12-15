# Changelog

[简体中文](CHANGELOG.zh-CN.md)

## 0.2.2-rc.2 — 2026-12-16

Desktop UX & visual polish pass following live Windows Desktop (`0.3.0-rc.2`) inspection:

- **Consistent Close & Return Affordances**:
  - Added a top-right return-to-conversation (`×`) button in the DeepCanary main panel (`ctx.layout.selectPanel(null)`), paired with layered `Esc` dismissal (popovers → search → detail → conversation).
  - Added outside-click dismissal for the quick-peek popover, status popover, shortcuts popover, and snooze menu so no overlay gets stuck open.
- **Desktop Titlebar Clearance for Quick Peek**:
  - Re-anchored the sidebar bell quick-peek from the top-right corner (where it overlapped Windows Desktop frameless `- ☐ ×` window controls) to a compact, auto-height floating popover directly above the bottom-left bell button, dynamically clamped below DSH's `--dsh-frame-top-clearance` / `--dsh-windows-titlebar-height`.
- **User-First UI & Copy Polish (Bilingual)**:
  - Replaced dual competing empty states with a single calm centered empty state; hid `0` tab count badges; removed the permanent bottom tagline/shortcut footer and moved keyboard shortcuts into an optional header popover with `<kbd>` keycaps.
  - Replaced internal `C3`/`C2` codes in primary filters, badges, and summaries with clear human labels (`Needs Input` / `Issues` / `需确认` / `异常`), keeping technical rule/level details inside the collapsed **Technical details** disclosure.
  - Upgraded Settings with custom accessible toggle switches, progressive disclosure for Quiet Hours and Webhook sub-fields, aligned 2-column grids with per-field hints, desktop-accurate title badge wording, and full localization for all channel formats and subagent thresholds.

## 0.2.2-rc.1 — 2026-12-15

First public pre-release targeting DeepSeek Harness `>=0.3.0-rc.2` on WebUI and Windows Desktop (consolidating internal transition candidates `0.2.1-rc.1` through `0.2.1-rc.3`, plus full P0 privacy, authority, delivery, and build hardening):

- **Privacy & Trust Boundaries (P0-1)**:
  - Enforced closed-enum reason summaries unconditionally across `judgeSignal`, `safeVerdict`, persistence, `ctx.deepcanary`, and outbound Webhooks so free text (including non-keyword prose and legacy `feedback.note`) never enters local state, HTTP responses, or webhooks.
  - Masked `webhook.url` in public `/state` and `/settings` responses (`configured` + origin-only `maskedTarget`), blocked private/link-local/metadata SSRF hosts, prevented saved secrets from leaking to overridden test URLs, restricted outbound workspace labels strictly to user-authorized `workspaceAlias`, and removed raw session titles/directory names from OS notification bodies.
  - Hardened `ctx.deepcanary`: removed external `HOST_STALL_RECOVERED`, required known `sessionId`, enforced a per-source active item quota, returned deep-cloned read-only snapshots/receipts, and isolated throwing subscribers.
- **Authoritative C3 Gate & Request-Scoped Dedupe (P0-2)**:
  - Restricted runtime C3 strictly to `approval/asked` (even when `toolName === 'ask_user_question'`) and authoritative `userQuestions` projection (`state === 'open'`), eliminating C3 false positives from generic `humanNeeded` flags or bare tool calls.
  - Added request-scoped C3 verification across live and restored reminders and prevented foreground dedupe from suppressing concurrent sibling C3 requests in the same session when only an opaque pending key is exposed.
- **Real DSH `0.3.0-rc.2` Compaction & Team Contracts (P0-3)**:
  - Unified compaction counting in `ContextDshAdapter` by `compactionId`: one `compaction/start` + `summary` + successful `end` counts once (excluding manual `turn: null`, failed compactions, replays, and separate `compaction/prune` events), fixing false `COMPACTION_CHURN` alerts.
  - Removed speculative event strings and validated `team/task` v2 metadata without accessing forbidden prose/owner fields; ignored historical `team/member.failed` records.
- **Delivery Cancellation, Bounded Sync Test & SSE Hardening (P0-4)**:
  - Propagated `AbortController` cancellation and per-attempt fresh config/eligibility re-checks across scheduled webhook timers and retries; prohibited policy-downgraded C2 (`INBOX`/`DIGEST`) items from bypassing into webhooks; enforced `redirect: 'error'` and platform JSON response checks; made `POST /webhook/test` strictly single-attempt within a bounded deadline (`<= 4.5s`) and bounded POST body reads (`<= 2s`) to stay well inside Desktop's 10s update drain lock.
  - Hardened bounded 5s SSE rotation with explicit `event: rotate` frames, abort-listener cleanup, active eviction/disposal closing, backpressure coalescing, client content-type/frame validation, jittered backoff (`503` `Retry-After` aware), 150ms visible / 2s hidden rotation with immediate visibility wake, claim-race serialization, and bounded client tracking Sets.
- **Client Duplicate-Load Safety, DSH `0.3.0-rc.2` Baseline & Gates (P0-5)**:
  - Wrapped `lib/client.js` in an IIFE so duplicate classic-script execution never throws duplicate `const` declaration errors; paired `uiSession` + `uiSession.sessionStatus` cleanly; fixed `TabTitleBadge` foreign numeric prefix preservation; displayed active item waiting time from `firstOccurredAt`; surfaced webhook delivery failure banner with Settings shortcut in `InboxWorkspace`.
  - Upgraded all 20 `@deepseek-ai/dsh-*` devDependencies, `engines.dsh` (`>=0.3.0-rc.2`), CI workflows, and candidate verification scripts to `0.3.0-rc.2`, added `--no-cache` cold verification, explicit package file checks, and duplicate-eval audit.

## 0.2.1-rc.3 — 2026-12-15 (Internal Transition Candidate)

- Fixed an interaction with DeepSeek Harness Desktop's in-app updater (`installDesktopUpdateTaskControl` 10-second `connection/request` drain lock): `GET /api/dsh-deepcanary/events` now rotates SSE connections cleanly after 5 seconds (`maxLifetimeMs = 5000`) while `CanaryController` seamlessly reconnects on clean EOF and syncs revision drift via the `connected` frame, preventing `desktop update: task inspection timed out` during future Desktop upgrades.
- Verified full 12/12 candidate checks and live host compatibility against DSH `0.3.0-rc.2`.

## 0.2.1-rc.2 — 2026-12-13

- **Short-Term P0 Closures**:
  - Fixed `handleNotificationClick` focus-stealing when clicking a system notification for a live session: navigation now lands cleanly on the target Conversation view (`layout.selectPanel(null)` + `seen`) instead of switching back to DeepCanary's main Inbox panel.
  - Added automatic stale OS notification dismissal (`notif.close()`) whenever an alert leaves `open`/`seen` state on live SSE/state updates.
  - Added `BroadcastChannel`-based multi-tab foreground presence (`TabPresenceCoordinator`) so background tabs suppress redundant OS popups while another same-origin tab is actively viewing that session's conversation.
  - Added three-tier progressive local reachability: browser tab title unread count prefix (`tabTitleBadge`, auto-restoring), optional pure Web Audio subtle synthesized chime (`soundEnabled`, zero external audio files, respects quiet hours & foreground dedupe), and `[workspaceLabel]` context in browser notification bodies.
  - Hardened away-from-desk Webhooks: native Feishu/Lark (`timestamp` + `sign` in JSON body) and DingTalk (`timestamp` + `sign` query params) official signing, new `slack`, `discord`, `telegram`, and `pushover` channel presets, opt-in safe workspace basename/alias (`webhook.includeWorkspaceLabel`), stage-2 escalation ladder (`webhook.secondEscalationMinutes`), restart remaining-delay rescheduling, exponential backoff retries, and explicit UI delivery-failure surfacing.
- **Mid-Term Stop-Loss, Rollup & Decision UX**:
  - Added zero-body deterministic `TOOL_SPIN_LOOP` (1-cycle & 2-cycle repetitive tool-name patterns) and `COMPACTION_CHURN` (3+ compactions in 10m) detection, plus post-background-job silent hang attribution.
  - Folded sibling subagent C2 failures/spins under their parent session (`parentSessionId`) and cascaded automatic recovery of inactive child C2 items when the parent session completes or disposes.
  - Added optional long-run milestone completion notifications (`milestoneCompletionMinutes`), per-workspace safe policy overrides (`workspacePolicies`: `normal`/`priority`/`quiet` + alias), main-inbox workspace filter selector, briefing tags, and mobile (`remote-connection`) narrow-screen touch polish.
- **Long-Term Host-Ready Extensibility**:
  - Exposed controlled read-only `ctx.deepcanary` extension API (`reportSignal`, `getSnapshot`, `getStatus`, `subscribe`) so community plugins can share DeepCanary's noise governance and escalation pipeline while capping external authority at `derived` (never forging C3) and rejecting sensitive content.
  - Added passive read-only recognition for DSH `0.3.0` `auto-resume/*`, `timeline/phase`, and `team/task-*` structured session events.

## 0.2.1-rc.1 — 2026-12-12

- Upgraded the host baseline to DeepSeek Harness `>=0.3.0-rc.1`, Node.js `^24.22.3 || >=26.13.1`, Cordis `~4.2.0`, and React `19.3.x`. Users remaining on DSH `0.2.2-rc.5` stay pinned on `dsh-deepcanary@0.2.0-rc.3`.
- Switched `lib/client.js` stylesheet delivery from manual DOM injection to standard module metadata (`meta().stylesheets`), enabling DSH `0.3.0` host-managed `@scope` style isolation without invoking the module factory.
- Migrated the sidebar session indicator from `sidebar.session.row.leading` (replaced by DSH native dots during approvals/running/unread) to `sidebar.session.row.trailing` with distinct C3/C2 shapes and accessible labels (C3 takes priority).
- Integrated optional DSH `0.3.0` `sessionPanelActivities` and `conversation.session.panel.activity.item.actions` so the native Session Panel surfaces current-session active C3/C2 or muted items with mute/unmute and jump-to-inbox actions (`showOnIsland: false`, read-only without `onStop`), while streamlining `QuickPeekDrawer` into a cross-session C3/C2 triage drawer independent of main-inbox tab and search state.
- Added foreground visibility deduplication via `layout.panelInfo`, `sessions.retainInfo`, and optional `uiSession` / `uiSession.sessionStatus`: suppresses redundant local browser popups before claiming only when the tab is visible and focused on the exact Conversation displaying the matching interaction, while preserving alerts when viewing plugin/review panels and never allowing shared read marks to dismiss items or cancel away-from-desk escalation.
- Upgraded `readUserQuestionFacts` to `getProjections(session, ['userQuestions'])` with strict `meta.userQuestions` registration, error, and watermark verification so stopped or stale projection units never trigger spurious C3 alerts or premature closure.
- Extended long-running tool classification to cover DSH `0.3.0` `run_code`, `cua_run_code`, `cua_*`, and `document_*` tools, added privacy-safe structured `errorCode`/`errorName` extraction so single transient `INVALID_TOOL_ARGUMENTS` errors do not escalate, isolated all Cordis 4.2 event listeners, and hardened pre-send away-from-desk webhook re-verification.
- Migrated all five host contract scripts to `@deepseek-ai/dsh-session-store`, `@deepseek-ai/dsh-session-data-persisted`, and `@deepseek-ai/dsh-host-authentication-token` (including authenticated SSE stream checks).

## 0.2.0-rc.3 — 2026-12-01

- Rewrote `README.md` and `README.zh-CN.md` with structured capability tables, workflow guides, keyboard shortcut tables, webhook payload examples, authenticated API reference tables, and fresh bilingual light/dark/settings screenshots hosted for both GitHub and npm rendering.
- Reorganized `docs/README.md` and `docs/README.zh-CN.md` by user vs developer audience and added Mermaid data-flow diagrams to `docs/architecture.md` and `docs/architecture.zh-CN.md`.
- Fixed CI `npm pack --dry-run` environment inheritance in `scripts/distribution-audit.mjs` and hardened fresh-profile DSH onboarding modal dismissal in `scripts/ci-browser-smoke.mjs`.

## 0.2.0-rc.2 — 2026-12-01

- Replaced closure-capturing `Schema.transform` definitions on `quietHours.timeZone` and `webhook.url` with JSON-serializable Schemastery patterns so `dsh-client-ui-settings` decodes persisted settings reliably across reloads in both WebUI and Electron Desktop without `eval` or `ReferenceError`.
- Fixed `scripts/build-client.mjs` line-indentation post-processing that corrupted esbuild multi-line template literals (`\n\n` SSE frame separators), and added refresh coalescing in `CanaryController` so concurrent SSE delta events synchronize across tabs immediately without drops.
- Declared `layout` in the client plugin `inject` list and fixed the session context menu action callback (no longer guarded by the menu-dismissal `AbortSignal`) so opening the native main panel from the quick-peek drawer and session context menu works reliably.
- Enabled primary session jump buttons for retained historical sessions present in DSH's session catalog and ensured jumping from the native main panel switches back to the conversation view.
- Added single automatic retry on transient HTTP 409 revision conflicts when background notification claims overlap user clicks on Snooze, Mark Done, Mute, or Unmute.
- Fixed the DeepCanary header settings button shortcut for WebUI (`Ctrl+Alt+,` / `Cmd+Alt+,`) alongside Desktop (`Ctrl+,` / `Cmd+,`).
- Isolated inbox keyboard shortcuts from open modal dialogs and `<select>` controls, and made narrow single-column layout respond dynamically to window resizes.
- Updated `scripts/verify-installed-candidate.mjs` to accept candidate manifest schema version 3.

## 0.2.0-rc.1 — 2026-11-30

- Baseline updated to DeepSeek Harness `>=0.2.2-rc.5` and Node.js `>=24.9.0`, dropping legacy compatibility paths for `0.2.1-rc.5` and `0.2.2-alpha.3` and removing `@deepseek-ai/dsh-client-ui-settings-plugins` for forward compatibility with `0.2.3+`.
- Rebuilt the frontend in modular React TSX using DSH native theme tokens (`--dsw-alias-*` and `--dsh-font-*`), adding a native `sidebar.panellist` + `main` workspace view, a lightweight quick-peek slide-over drawer, ambient sidebar session row indicators, hover summaries, and a right-click context menu action.
- Added real-time SSE delta streaming on `GET /api/dsh-deepcanary/events` with ETag fallback, eliminating the 3-second polling lag.
- Added away-from-desk metadata-only Webhook escalation supporting Generic JSON, Feishu, DingTalk, WeCom, Bark, and ntfy with optional HMAC-SHA256 signatures, delay timers that cancel when handled locally, and a live `POST /api/dsh-deepcanary/webhook/test` verification endpoint.
- Fixed time-zone enforcement in `quietHours.timeZone`, pure-read snapshot semantics without redundant disk writes, dynamic settings namespace resolution, and real host WebServer outage detection.
- Upgraded `ContextDshAdapter` to O(1) incremental event folding on contiguous `session/event` sequences and indexed `AutomationTracker` lookups by session ID.
- Removed experimental persistent supervisor scaffolding, dogfood/outcome telemetry subsystems, legacy YAML migration, and shipped source maps, reducing `lib/` footprint by more than 70%.

## 0.1.9-rc.1 — 2026-11-04

- Install the current package through npm from Windows Desktop or WebUI. GitHub provides a downloadable package and checksum.
- Clarify DSH and Node.js requirements, custom data directories, notification settings, and how to recover from a failed save.
- Update the contribution and security guides, add package search terms, and remove redundant screenshot and README files.

## 0.1.8-rc.4 — 2026-11-04

- Publish the 0.1.8 interface and reliability improvements as a GitHub prerelease, with one package for RC5 and alpha.3 on WebUI and Windows Desktop.
- Rewrite the current English and Chinese user and contributor documentation. Add a security policy, privacy guidance, clear release installation commands, and project acknowledgments.
- Update `js-yaml` to 4.3.2 to fix denial-of-service vulnerabilities affecting legacy YAML parsing.
- Keep local acceptance records and evaluation reports outside public documentation and package contents. Preserve regression fixtures in the source repository.

## 0.1.8-rc.3 — release preparation

- Rewrite the English and Chinese installation guides with profile-specific WebUI and Desktop commands, first-use steps, notification settings, updates, and troubleshooting.
- Update compatibility, public-interface, acceptance, and roadmap documents for the implemented 0.1.8 behavior. Replace outdated Desktop notification limitations with the observed running-application scope.
- Record actual Edge browser zoom at 200% and a real background Web notification, click return, and question closure. Task and reminder behavior is unchanged from rc.2.

## 0.1.8-rc.2 — local candidate

- Keep an explicit Host `aborted → user` outcome in Activity without an interrupt or resume prompt. Unknown aborts and interruptions remain C2; execution failures carrying an `ABORTED` error code remain failures.
- Preserve the original rc.1 artifact. This candidate includes the same dual-host Inbox, durable reminders and native navigation.

## 0.1.8-rc.1 — local candidate

- Use one package and UI on DSH 0.2.2-alpha.3 and 0.2.1-rc.5, with an open range for later Host releases and no older-version fallback.
- Add Pending, Snoozed and Activity views, list/detail layout, free title-bar dragging, eight-direction resizing, docking, split adjustment and keyboard/touch controls. Keep geometry on the device.
- Track task execution generations, independent human actions, native subagent/job ownership and automation occurrence/admission boundaries. Exclude inherited fork history and old execution callbacks.
- Preserve individual approvals through restart. Timed questions distinguish blocking waits, continued questions and accepted replies. Connection loss and ordinary failures remain C2.
- Migrate to state schema 2 and client protocol 3 while retaining schedules, budgets and claims. Fence stale actions, hold one lifetime writer, coalesce saves and withhold notification authorization after failed writes.
- Preserve protected work at Inbox capacity and retain unread Host watermarks. Keep raw failed-tool text out of metadata and notification summaries.
- Add one aggregate verification and one immutable local freeze with a shared file manifest and content/hash checks. No GitHub or npm publication accompanies this local candidate.

## 0.1.6-rc.4 — readable settings actions across themes

- Use a blue Save button with white text in both themes. This preserves readable contrast when the Host's dark-theme label and background tokens resolve to similar colors.
- Include the historical-message repair and the background supervision, scheduled follow-up and durable delivery capabilities below.

## 0.1.6-rc.3 — local candidate with complete historical and grouped copy

- Show factual summary text when historical reminder metadata lacks duration, tool or count parameters. Grouped notification reasons use the same readable summaries; known values retain their detail.
- Retain the scheduled follow-up, durable state, authoritative escalation and background supervision capabilities below.

## 0.1.6-rc.2 — local candidate with scheduled follow-up and durable continuity

- Add scheduled work inside Inbox with due times, 5/15/30/60-minute rescheduling and restore-to-pending actions. Preserve the schedule while the user inspects its session.
- Give each explicit arrangement a delivery generation. Rearm due reminders under current quiet hours, budget and authoritative task state; reject stale claims and callbacks from earlier generations.
- Give an authoritative level escalation a fresh notification opportunity, including C2-to-C3 transitions after an earlier notification or snooze.
- Persist bounded dedupe, rolling budget and delivery claims in the existing atomic Inbox state during ordinary operation. Save a claim before authorizing notification construction.
- Continue dispatch beyond completed or exhausted claims, bound each pass and retry claim takeover through normal refreshes. Show exhausted delivery attempts while retaining the pending item. Recheck the current item before construction and keep stale clicks within Inbox.
- Retain human waits and scheduled work ahead of routine updates when Inbox reaches capacity. Keep C3 classification and task ownership in the existing deterministic core.

## 0.1.6-rc.1 — local candidate with background supervision and Inbox follow-up

- Follow owned background jobs through the released Job Registry and durable Session lifecycle. Keep running work quiet, summarize uncollected completions at C1 and surface producer failures at C2 with their exact owning session.
- Restore background watches after plugin replacement, collect missed outcomes once and retain unknown state when authority is unavailable. Bound watch metadata and recent settlement identities to 256 records with a seven-day observation window.
- Recognize increasing output byte counts as background activity, distinguish reply completion from ongoing background work and release progress grace when jobs settle.
- Order pending Inbox items by urgency and make further pages accessible. Explicit already-resolved feedback also marks its reminder handled while preserving later Human Needed generations.
- Read public tool-result error metadata and keep consecutive failure identity independent of tools being started. Genuine repeated failures are detected; distinct-tool failures retain their own counts.
- Align WebUI, official Windows Desktop, development dependencies and Host contracts with released DSH 0.2.1-rc.2.

## 0.1.5-rc.2 — local candidate, not published

- Correct the Desktop settings instructions after device use confirmed the **Built-in plugins** page on both supported hosts.
- Retain the RC1 runtime adaptation and awaited unload repair. RC1's frozen bytes remain available as the first local candidate.

## 0.1.5-rc.1 — local candidate, unpublished

- Target released DSH 0.2.1-rc.1 for Web and the current official Windows Desktop build, 0.2.0-rc.2; declare supported hosts with engines.dsh.
- Await pending reminder persistence during plugin teardown using the public Cordis effect lifecycle. Repeated disposal shares its completion, so replacement reads settled state.
- Exercise stopped and forked turn semantics, settings revisions, question recovery and authenticated transport against the selected runtime.
- Refresh local-candidate installation, manager update guidance, development checks and workspace entry points.


## 0.1.4-rc.1

- Protect all HTTP contributions through DSH's public authenticated Connection API; remove the legacy direct routes. Bound streaming JSON writes at 32,000 bytes and sanitize error responses.
- Read in-process Host facts for self-checks and remove local paths from public runtime status.
- Preserve revision-fenced settings, authoritative question lifecycle, parallel long-tool progress and completion recovery from the local 0.2 migration.
- Unify source ownership, feedback aggregation and independent policy evaluation; preserve unknown data and explicit adoption/rollback identity. Live thresholds remain unchanged.
- Refine opaque light/dark Inbox presentation, clean conflicting styles and document the current installation/profile workflow.
- Return completion summaries to retained history using exact public session-catalog membership; refuse absent or unready targets.
- Pin DSH 0.2.0-rc.2 contracts and retain RC limits for OS delivery, hidden-window wake-up, Supervisor and selective Judge.

## 0.1.3-rc.1 — local development, unpublished

- Preserve capture provenance independently of task origin; bind natural live recording, feedback and export to hashed task ownership. Legacy unknown records stay unknown. Aggregate separate natural, controlled, replay and unknown cohorts.
- Repair candidate evaluation: independent task holdout, bound code/package/settings identity, scope-aware passing and explicit adoption/rollback records. Evaluation does not adopt policy.
- Add a sanitized source-hashed case audit, failure taxonomy, negative-opportunity review and Judge feasibility screening. No qualifying model case exists yet; no model or Desktop private bridge is added.
- Redesign Inbox with opaque light/dark surfaces, clearer cards, blue primary actions, compact policy details and less repeated text. Preserve navigation, evidence, recovery and existing deterministic safety boundaries.
- Retain the 0.1.2-rc.2 parallel-tool fix and all historical frozen packages. No publication is authorized.

## 0.1.2-rc.2 — local development, unpublished

- Fix parallel-tool liveness: classify the tools still executing in both live events and restored Session snapshots. A short call no longer removes a running long tool's bounded grace, and a finished long tool no longer delays checking an ordinary call.
- Preserve the existing notification policy, metadata boundaries and UI. No new Inbox/history interface or storage is introduced.
- Frozen 0.1.2-rc.1 bytes and its device receipts remain historical evidence; rc.2 has independent checks and is not yet installed or frozen.


The entries below retain their historical version and release context.

## 0.1.2-rc.1 — 2026-10-01, local candidate, not published

- Bind a dirty settings draft to its original Host revision. Mirror refreshes, conflicts and communication failures retain that draft; discard or an accepted save starts a new baseline. Inheritance reset uses the same revision fence and repeated submission is disabled while saving.
- Cap count-only subagent pressure at C2, including authoritative counts. C3 requires a distinct blocking or failure fact. Current gold expectations reflect this policy; historical release artifacts and reports retain their identities.
- Parameterize local freezing by exact candidate version and installed-file verification by its immutable receipt, manifest and hash. No GitHub or npm publication is authorized.

## 0.1.1-rc.7 — frozen failed local candidate, not published

Real Web acceptance found a stale-draft overwrite after a remote mirror refresh. Its frozen bytes are preserved; the corrected development line starts at 0.1.2-rc.1.

- Prefer the optional `uiWorkspace.openSession()` navigation owner, resolving it at click time, while retaining the alpha.5 `sessions.open()` path. A native rejection does not fall back to a guessed URL.
- Track timed questions separately using the watermark-checked public `userQuestions` projection: timeout downgrades to C1 Inbox; turn completion does not imply an answer; an admitted reply or removal from the authoritative active set resolves the reminder.
- Persist only an optional lifecycle enum and the hashed question bundle join, never question text, answers, tool arguments, or results. Missing/stale projections do not resolve managed questions.
- Require DSH `0.2.0-rc.2` or later; migrate settings to `deepcanary` ConfigForms / `settings.plugins.tab`, revision-fenced Host writes, and live volatile fields. Failed writes retain drafts, and HTTP writes never silently fall back to memory.
- Import recognized legacy settings once, preserving explicit target fields and source files; isolate metadata by profile/instance and refuse cross-profile custom state sharing. Legacy shared Inbox adoption is Desktop-only, with navigation disabled until Host reconciliation.
- Add real pinned Host settings/session checks and schema-v4 notification evidence that distinguishes Edge from Electron. Web and Desktop package/device acceptance are independent; no Stable or full dual-host claim follows from unit tests.

## 0.1.1-rc.6 — 2026-09-06

- Add README navigation, update/removal instructions, a concise FAQ, and acknowledgments; clarify the DSH-compatible Node.js range in user and contributor guidance.
- Include the updated English and Simplified Chinese guides in the npm package, with consistent default-channel and pinned-version installation instructions.
- Check all direct installed dependencies against the lockfile and document the different plugin, runtime, compiler, and package-manager versions.
- Use one version-specific frozen-artifact location, reject ambiguous or mismatched package bytes, and prevent ordinary repacking of published versions.
- Make compatibility checks explicit about their runtime/profile and artifact identity; stop verification from silently creating a replacement tarball.

Runtime behavior is unchanged from RC5; only its reported plugin version changes. This release packages the documentation and maintainer-tooling improvements made since RC5. Historical packages and evidence retain their original identities.

## 0.1.1-rc.5 — 2026-09-06

### Improved

- Make English the main README language, with a full Simplified Chinese guide and a compatibility link from the previous English path.
- Rewrite installation, usage, compatibility, privacy, and contribution guidance around user tasks and clearly scoped limitations.
- Simplify panel and settings wording in both languages.
- Describe suspected stalls as an absence of observed activity, not proof that a task has stopped.
- Include both README languages and the contribution guide in the package, and check documentation links during distribution validation.

### Fixed

- Use a platform-appropriate absolute path in the SessionStore integration test so it works on Linux as well as Windows.
- Wait for an in-flight Supervisor startup before completing shutdown, share concurrent startup/shutdown transactions, and make standby tests wait for observable state with reliable cleanup.
- Validate installed TypeScript and esbuild versions against the lockfile and include actual tool versions in the build cache identity.
- Regenerate distribution output with the locked toolchain and add publication-receipt validation for the current release line.

The DSH adapter and notification policy are unchanged from RC4. DSH `0.1.2-alpha.5` remains the build/CI baseline; the separate alpha.13 and Windows desktop observations remain RC4 evidence. Persistent Supervisor stays experimental and off by default.

## 0.1.1-rc.4 — 2026-09-06

- Correlate Session v2 tool results with their public call identity.
- Close Human Needed reminders only when the matching authoritative condition is resolved.
- Route child-task completion summaries to the parent session.
- Reduce duplicate browser notifications with bounded server-side claims and finite retry opportunities.
- Add separate compatibility checks for official DSH `0.1.3-alpha.1`, while keeping `0.1.2-alpha.5` as the build baseline.
- Distinguish observed delivery, unknown visibility, review quality, and actual usefulness in local evaluation records.
- Add source/runtime-aware build caching and explicit artifact identity checks.

## 0.1.1-rc.3 — 2026-09-05

- Serialize Supervisor heartbeat renewal and snapshot writes to preserve ownership during concurrent persistence.
- Clear standby heartbeat timers and prevent duplicate timers after startup.
- Cover delayed persistence and lease release with a deterministic regression test.

Persistent Supervisor remains experimental and disabled by default.

## 0.1.1-rc.2 — 2026-09-04

Unpublished prerelease; its changes are included in subsequent versions.

- Reconcile existing sessions at startup through public Session APIs before releasing buffered live events.
- Restore unresolved Human Needed items and retain explicit degraded status when authoritative session state is unavailable.
- Add bounded orphan grace and recovery when a session returns.
- Persist a bounded browser-delivery ledger and restore notification policy state across Supervisor restarts.
- Add supplemental virtual-clock tests for ownership, restart continuity, and resource bounds.

## 0.1.1-rc.1 — 2026-09-02

- Update the compatibility baseline to official DSH `0.1.2-alpha.5`.
- Debounce host-health failures and recovery to avoid repeat alerts for one outage.
- Reduce unnecessary state polling and clean up timed-out requests.
- Add notification-attempt tracking, bounded policy persistence, and Supervisor standby retry.
- Publish the fixed artifact through npm and GitHub Releases.

## 0.1.0-rc.4 — 2026-09-01

- Update compatibility to official DSH `0.1.2-alpha.4`.
- Preserve authoritative approval/question boundaries and conservative severity rules.
- Retain a bounded local session handle for native DSH navigation.
- Improve feedback, mute/restore, suppression, and historical-session states.

Available as a historical GitHub prerelease; this version was not published to npm.

## 0.1.0-rc.3 — 2026-09-01

- Add inspectable decision traces and read-only policy previews.
- Focus DSH and open the target Inbox item when a browser notification is clicked.
- Add redacted outcome records and source-filtered reports.
- Expand classification, recovery, responsive-layout, forced-colors, and WebUI coverage for DSH `0.1.2-alpha.3`.
- Add bilingual screenshots and an ecosystem screenshot manifest.

The GitHub tag remains historical. This npm version was withdrawn and is not an installation target.

## 0.1.0-rc.2 — 2026-08-31

- Adopt the DSH `0.1.2-alpha.2` client-module system, sidebar entry, overlay panel, and plugin settings card.
- Keep the Inbox hidden until opened; add close/reopen, pointer/keyboard resize, and live language switching.
- Version Web state and action responses, with conditional reads and request replay protection.
- Add explicit reminder recovery and expiry states.

## 0.1.0-rc.1 — 2026-08-30

First public prerelease.

- Add deterministic attention policy for Human Needed, Host Health, Stuck/Progress, Subagent Pressure, Context Pressure, and Completion.
- Add deduplication, related-event grouping, quiet hours, and notification budgets.
- Store bounded local metadata with hashed references.
- Provide an Inbox, browser notifications, model-visible tools, local actions, and settings.
- Include Windows/WSL path normalization, capability detection, and prebuilt distribution files.

Model-assisted judgment, completion verification, independent tray persistence, and organization-wide policy are not included.

Historical validation and publication records are kept in the [benchmark directory](https://github.com/Oscar-Williams/dsh-deepcanary/tree/main/benchmark).
