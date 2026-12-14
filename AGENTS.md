# Contributor notes

## Scope

Development targets DeepSeek Harness `>=0.3.0-rc.2` on WebUI and Windows Desktop with Node.js `^24.22.3 || >=26.13.1`, React 19, and Cordis 4.2. Existing DSH `0.2.2-rc.5` users remain pinned on `dsh-deepcanary@0.2.0-rc.3`. Use `DSH_RUNTIME` for targeted host contracts and `verify:candidate -- --no-cache` for cold aggregate verification against the `0.3.0-rc.2` runtime. Install the same frozen tgz across verified hosts. Follow the user's explicit publication instructions before pushing tags or publishing to npm.

`dsh-deepcanary` is a standalone DeepSeek Harness external bundle. Keep its DSH package conventions separate from Codex plugin manifests: this repository intentionally does not add `.codex-plugin/plugin.json`.

The implementation must preserve these boundaries:

- DSH runtime facts belong in providers and adapters; attention interpretation belongs in the deterministic core.
- A provider or webhook payload may summarize structured facts, but it must never copy prompts, model output, tool arguments, credentials, or transcript content into local state or outbound payloads.
- C3 requires current authoritative blocking human-interaction evidence. Connection loss, counts, and tool failures cannot independently produce C3.
- Background observation reads only public owner, lifecycle, and count metadata. Labels, progress text, output, and terminal detail remain with DSH. The Job Registry subscription declares both `jobs` and `sessions` dependencies.
- User actions are limited to local metadata and navigation hints. Never add an automatic terminate, restart, approval, rejection, shell, or destructive tool.
- Scheduled follow-up preserves the existing verdict and evidence. Persist generation-scoped claims before authorizing notification construction; retain current authority checks, bounded retries, and runtime metadata in the existing Inbox file.
- Keep test reports, host profiles, credentials, and process records outside Git and the published package.

## Commands

```sh
npm ci
npm test
npm run build
```

Run targeted Vitest files during development, then run `npm run verify:candidate -- --no-cache` against the `0.3.0-rc.2` runtime before freezing a release. `scripts/ci-browser-smoke.mjs` runs the browser smoke flow used by CI and reads the expected version from `package.json`.

The `/api/dsh-deepcanary/*` routes require host authentication through `connection.fetch.register`.

The repository tracks the built `lib/` output because DSH installs from Git tags without running this repository's TypeScript toolchain. Every source change must be followed by `npm run build`, and CI must fail if the committed `lib/` output is stale.

## Documentation

Use `docs/workspace-layout.md` for directory and artifact identities. Verification consumes a frozen tgz from `output/releases/<version>/` or an explicit path; never repack a published version.

Keep English and Chinese documents aligned and run `npm run verify:docs` after editing links or examples. Keep published behavior distinct from internal transition candidates and planned `0.2.3+` work.
