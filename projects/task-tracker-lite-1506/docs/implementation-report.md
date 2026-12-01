# Implementation report: Task Tracker Lite

| Field | Value |
| --- | --- |
| Project id | task-tracker-lite-1506 |
| Derived from feature issues | docs/feature-issues.md, merge commit 6a199c31a7a1ee997bc9995bf9a0d2968a553650 |
| Derived from architecture | docs/architecture.md, merge commit d3c94233104c82a5e1fb609e86493f08ceeec2eb |
| Build branch | impl/task-tracker-lite-1506/20261201T041756Z |
| Test command | `node --test` (Node 24.22.1, build sandbox, no network, no installed packages) |

## Layout

The build tooling allows the implementation to write only under `src/` and `tests/`, plus `package.json` and `ci.json`. The architecture's paths therefore sit under `src/`, which Next.js supports natively as its `src` directory:

| Architecture path | Implemented at |
| --- | --- |
| `lib/` | `src/lib/` |
| `app-server/` | `src/app-server/` |
| `app/` | `src/app/` |
| `scripts/migrate.mjs` | `src/scripts/migrate.mjs` |
| `lib/**/*.test.mjs` (feature-issues note) | `tests/*.test.js` |

Unit tests import `src/lib/` modules and Node built-ins only. Thin-layer modules (`src/app-server/`, `src/app/`) are also unit-tested: `tests/helpers/stubs.mjs` registers Node module hooks (`module.registerHooks`) that resolve `react`, `next/*`, `pg` and `@vercel/edge-config` to small stubs in `tests/stubs/`, because the sandbox has no installed packages. App files use `createElement` rather than JSX so that Node can load them in these tests; Next.js compiles them the same way.

Browser tests (Chromium, Firefox, WebKit) and the walk-through of SC-001 to SC-003 run in the GitHub project check, not in the sandbox. Hosting checks (Vercel, Neon, Google) are carried out by the owner and are recorded in the UAT report or the release verification.

## Issues

<!-- issues-end -->
