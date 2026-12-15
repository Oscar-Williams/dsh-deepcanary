# Release guide

[简体中文](release-checklist.zh-CN.md) · [Development](development.md)

Each release corresponds to one reviewed Git commit and one immutable frozen archive.

## Prepare

1. Finish code changes, fix regressions, and run `npm run build` so `lib/` is in sync.
2. Keep English and Chinese README, CHANGELOG, and `docs/` aligned with the current version.
3. Run `npm run verify:candidate -- --no-cache --runtime <path-to-0.3.0-rc.2>` and confirm typechecks, unit tests, docs, distribution audit, and all six host contracts pass.
4. Commit reviewed source, documentation, and `lib/`.
5. Run `node scripts/freeze-local-candidate.mjs <version>` once to create `output/releases/<version>/dsh-deepcanary-<version>.tgz` and its checksums.
6. Install the frozen archive into isolated WebUI and Windows Desktop `0.3.0-rc.2` profiles and complete real-host checks.

## Publish to GitHub

Push the reviewed commit and verify that CI passes before creating the Git tag `v<version>`. Publish a GitHub Release with concise bilingual notes, the frozen `.tgz`, and `SHA256SUMS`. Mark `-rc.*` versions as prereleases.

## Publish to npm

Publish the exact frozen tarball with an explicit dist-tag:

```sh
npm publish output/releases/<version>/dsh-deepcanary-<version>.tgz --tag next --access public
```

Verify the published registry tarball SHA-256 against the frozen local file. Promote to `latest` only when explicitly intended.

## Community plugin catalog

After a release is public on npm and GitHub, update the `dsh-deepcanary` entry in `dshworks/awesome-dsh-plugins` so `verifiedAgainst` and package metadata stay current.
