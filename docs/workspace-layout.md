# Repository layout

[简体中文](workspace-layout.zh-CN.md) · [Development](development.md)

## Source and build outputs

| Directory | Contents |
| --- | --- |
| `src/` | Plugin service, adapters, providers, deterministic core, host SSE/Webhook dispatchers, and modular TSX client |
| `test/` | Unit tests, lifecycle regressions, and protocol checks |
| `scripts/` | Build, host contract, distribution audit, browser smoke, and release freeze scripts |
| `lib/` | Compiled output committed in sync with `src/`, with source maps excluded |
| `assets/` | Public light/dark screenshots referenced by README |
| `docs/` | Bilingual user, architecture, compatibility, and contributor documentation |
| `benchmark/` | Deterministic policy regression inputs |
| `output/` | Git-ignored frozen release archives and local verification reports |

Keep DSH runtimes, test profiles, credentials, and daily user data outside this repository.

## Runtime and package discipline

Development and host verification target DeepSeek Harness `>=0.2.2-rc.5` with Node.js `>=24.9.0`. npm and `package-lock.json` manage repository dependencies, while each DSH profile uses the host's own package manager and runtime installation.

Freeze each release once into `output/releases/<version>/` from a clean commit and verify installed files against the frozen archive checksums.
