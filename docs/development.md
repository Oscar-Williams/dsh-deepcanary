# Development

[简体中文](development.zh-CN.md) · [Contributing](../CONTRIBUTING.md)

Use Node.js `^24.22.3 || >=26.13.1`, npm, and the committed `package-lock.json`. Development and host verification target DeepSeek Harness `>=0.3.0-rc.2`.

## Prepare the source

```sh
git clone https://github.com/Oscar-Williams/dsh-deepcanary.git
cd dsh-deepcanary
npm ci
```

Keep host runtimes, test data homes, and credentials outside the repository. Use separate profiles for development and daily work.

## Test and build

Run targeted tests while iterating, and the full suite before committing:

```sh
npm exec -- vitest run test/v020-features.spec.ts
npm test
npm run build
```

`npm run build` compiles TypeScript with zero source maps in `lib/` and bundles `src/client/index.tsx` into `lib/client.js`. Commit generated `lib/` files together with source changes.

## Run host contracts

Point `DSH_RUNTIME` to a directory containing `node_modules/@deepseek-ai/dsh` (`0.3.0-rc.2` or newer) and run the aggregate candidate verifier:

```sh
npm run verify:candidate -- --no-cache --runtime /absolute/path/to/dsh-0.3.0-rc.2
```

To run a single host contract on PowerShell:

```powershell
$env:DSH_RUNTIME = "<absolute path to the DSH runtime directory>"
npm run settings:host
```

Install the built package into an isolated test profile to verify the real WebUI and Windows Desktop applications. See [Web and Desktop testing](dual-host-acceptance.md).

## Prepare a package

Verify documentation and package metadata after final changes:

```sh
npm run verify:docs
npm run verify:distribution
```

Commit reviewed source, documentation, and `lib/`, then freeze the version declared in `package.json`:

```sh
node scripts/freeze-local-candidate.mjs 0.2.2-rc.2
```

The generated archive and checksums are written under `output/releases/<version>/` and kept outside Git. See [Release guide](release-checklist.md).
