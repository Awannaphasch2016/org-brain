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

### ISS-001 Safe logger, `safe()` wrapper and error boundary pages

- Requirements: NFR-007, NFR-008 (C-010)
- Commit: caf2e0cc5e55a5772f5922dd9297ea2ef6f3d135 (this entry was added to the report with the ISS-002 commit)
- Paths: `src/lib/log.mjs`, `src/lib/safe-core.mjs`, `src/lib/messages.mjs` (fixed server message; completed in ISS-002), `src/app-server/safe.mjs`, `src/app/error.js`, `src/app/global-error.js`, `tests/iss-001-safe-logger.test.js`, `tests/helpers/stubs.mjs`, `tests/stubs/*.mjs`
- Delivered: `logEvent(fields, write = console.log)` writes one JSON line with only `event`, `operation`, `taskId`, `reason`, `errorCode`, `errorName`, `time`; non-string values (error objects) are dropped, so no message or stack is written. `safe(operation, fn, onError)` re-throws Next.js control signals through `unstable_rethrow` (and, as a second line, by digest), logs other errors as `server_error` with `operation`, `errorName`, `errorCode`, and returns the caller's error outcome. `error.js` and `global-error.js` render the fixed message only and do not log.
- Test result: `node --test` passed (11 tests in this issue's file).

### ISS-002 Task rules and fixed messages

- Requirements: FR-002, FR-003, FR-005, FR-009 (C-001)
- Paths: `src/lib/task-rules.mjs`, `src/lib/messages.mjs`, `tests/iss-002-task-rules.test.js`
- Delivered: `validateTaskInput` trims the title (1 to 200 code points), keeps the description untrimmed (0 to 5,000 code points), counts code points with `[...s].length`, and returns the fixed field messages; `STATUSES` (`todo` "To do", `in_progress` "In progress", `done` "Done"), `INITIAL_STATUS = 'todo'`, `isAllowedStatus`; `MESSAGES` holds the nine fixed messages of C-001 verbatim.
- Test result: `node --test` passed (19 tests in total, 8 in this issue's file).

<!-- issues-end -->
