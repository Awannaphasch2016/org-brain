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

### ISS-003 Database migration in the build, and package scripts

- Requirements: FR-014, FR-021 (C-011)
- Paths: `src/lib/migrate-core.mjs`, `src/scripts/migrate.mjs`, `src/scripts/reset-db.mjs`, `package.json`, `ci.json`, `tests/iss-003-migration.test.js`
- Delivered: the migration creates `tasks` (with the Data-section checks), `tasks_created_at_idx` on `(created_at DESC, id DESC)` and `sessions`, all `IF NOT EXISTS`, under `pg_advisory_lock`, over `DATABASE_URL_UNPOOLED` or else `DATABASE_URL`; with neither set it exits 1. The script imports `pg` only after the configuration check. `package.json`: `"type": "module"`, `build` = `node src/scripts/migrate.mjs && next build` (the script sits under `src/`, see Layout; the acceptance line names `scripts/migrate.mjs`), `start` = `next start`, dependencies `next`, `react`, `react-dom`, `pg`, `@vercel/edge-config`. `ci.json` keeps every value written from the Technology decisions table unchanged and adds what the check needs and the architecture does not set: `port` 3000, `reset` (`node src/scripts/reset-db.mjs`: migrate, then empty `tasks` and `sessions`; refused when `VERCEL_ENV` is set), non-secret `env` for the UAT demo identity (`AUTH_MODE=demo`, `ALLOWED_GOOGLE_EMAIL=demo-owner@uat.invalid`) and `browsers`.
- Not verifiable in the sandbox: the run against a real Postgres (P-002) happens in the project check. **`npm ci` needs a `package-lock.json`, which the sandbox cannot produce (no network) and the build tooling cannot write.** Until a lockfile is committed, the project check's install step fails. Recorded in the open-items register.
- Test result: `node --test` passed (28 tests in total, 9 in this issue's file).

### ISS-006 Allowed-account source

- Requirements: FR-015, FR-020 (C-013)
- Paths: `src/lib/allowed-account-source.mjs`, `src/app-server/allowed-account.mjs`, `tests/iss-006-allowed-account.test.js`
- Delivered: `allowedAccountSource(env)` (`edge-config` for `VERCEL_ENV` `preview`/`production`, `env` otherwise), `envAllowedAccount(env)` (`ALLOWED_GOOGLE_EMAIL` or `demo-owner@uat.invalid`), and `readAllowedAccount()`, which calls Edge Config `get('allowedGoogleEmail')` at every call with no cache; a missing or empty item returns `null`; on Vercel a missing `EDGE_CONFIG` or a failed read throws an error with a `code` (no message is passed on) and the environment fallback is never used. Any other non-empty `VERCEL_ENV` value (for example `development`) also fails closed.
- Test result: `node --test` passed (7 tests in this issue's file).

### ISS-007 Access and session rules

- Requirements: FR-015, FR-016, FR-019, FR-020 (C-004)
- Paths: `src/lib/access.mjs`, `tests/iss-007-access.test.js`
- Delivered: `isAllowed` (verified e-mail, case-insensitive match, refuses all when no allowed account), `newSessionToken` (32 random bytes, base64url, with its SHA-256 hex hash), `hashToken`, `sessionState` (`none`, `expired` at `created_at` + 30 days and later, `account_changed`, `valid`), `SESSION_DAYS = 30`, cookie name `ttl_session`.
- Test result: `node --test` passed (5 tests in this issue's file).

### ISS-004 Postgres task store and in-memory task store

- Requirements: FR-014, NFR-009 (C-003)
- Paths: `src/app-server/db.mjs`, `src/app-server/pg-task-store.mjs`, `src/lib/memory-task-store.mjs`, `src/lib/ids.mjs`, `tests/iss-004-task-store.test.js`
- Delivered: `createPgTaskStore(pool)` implements `insert`, `list`, `get`, `update`, `updateStatus`, `remove` with parameterised single statements; `list()` orders by `created_at DESC, id DESC`; no row gives `null` / `false`; errors are not caught. `getPool()` creates one shared Pool on `DATABASE_URL` and reports its `error` event as `server_error` with operation `pool` and the code only. `createMemoryTaskStore()` has the same interface and `failWith(code)` to reject every call. `isUuid` screens ids.
- Not verifiable in the sandbox: AC-016 (task still listed after signing out and in) is a browser test in the project check; NFR-009 backup is a Neon setting checked in ISS-018.
- Test result: `node --test` passed (7 tests in this issue's file).

### ISS-005 Task service with typed outcomes

- Requirements: FR-001, FR-004, FR-008, FR-010, FR-011, FR-012, FR-013, FR-022, FR-023 (C-002)
- Paths: `src/lib/task-service.mjs`, `tests/iss-005-task-service.test.js`
- Delivered: `createTask`, `listTasks`, `getTask`, `editTask`, `setStatus`, `deleteTask` against an injected I-2 store; each returns `ok`, `invalid`, `invalid_status`, `not_found` or `error` and never throws (even if the store or the logger throws synchronously). New tasks get `todo`; `invalid` and `error` carry the submitted values; a missing or malformed id gives `not_found` before the store is called; each change is one store call with no retry; a store error logs `server_error` with the operation, `errorName` and `errorCode` only; edits overwrite, so the last saved wins.
- Test result: `node --test` passed (10 tests in this issue's file).

### ISS-008 Postgres session store

- Requirements: FR-018, FR-019, FR-020 (C-005)
- Paths: `src/app-server/pg-session-store.mjs`, `src/lib/memory-session-store.mjs` (test double with the I-3 interface), `tests/iss-008-session-store.test.js`
- Delivered: `create`, `find`, `remove`, `removeOlderThan(cutoff)` (`DELETE ... WHERE created_at < $1`, returns the row count) on the shared Pool; only the SHA-256 token hash is stored; storage errors are not caught.
- Not verifiable in the sandbox: AC-020 (after "Sign out" the row is gone and the old cookie no longer opens the list) is a browser test in the project check; the sign-out logic is unit-tested in ISS-012.
- Test result: `node --test` passed (5 tests in this issue's file).

### ISS-009 Request guard on every page and server action (fail closed)

- Requirements: FR-017, FR-019, FR-020, FR-023 (C-006)
- Paths: `src/lib/guard-rules.mjs`, `src/lib/cookies.mjs`, `src/app-server/guard.mjs`, `src/app/auth/end/route.js`, `tests/iss-009-guard.test.js`, `tests/helpers/fake-db.mjs`
- Delivered: `decideGuard` (`owner` only for `valid`; `signin` for no cookie, no row, `expired`, `account_changed`; `error` when the lookup or the allowed-account read fails). `runGuard` reads the session and, only when a row exists, the allowed account; on `signin` it deletes the row; on `error` it deletes nothing and logs `server_error` with operation `guard` and the code. `guardAction()` deletes the cookie and redirects to `/signin`; `guardPage()` redirects to `/signin`.
- Design note: a Next.js page render cannot change cookies, so `guardPage()` sends a browser that has a cookie to `GET /auth/end`, a helper route of the guard that runs the guard again, clears the cookie when the decision is `signin` and redirects to `/signin`; a valid session is left untouched (redirect to `/`). This route is not listed in I-1; it adds no capability.
- Not verifiable in the sandbox: AC-019, AC-021 and the P-009 page part as browser tests in the project check; the page rendering of the guard `error` is unit-tested in ISS-013.
- Test result: `node --test` passed (8 tests in this issue's file).

### ISS-010 Sign-in mode and UAT demo sign-in

- Requirements: FR-021, FR-015, FR-016 (C-008)
- Paths: `src/lib/auth-mode.mjs`, `src/lib/signin-flow.mjs`, `src/app/auth/demo/route.js`, `tests/iss-010-demo-signin.test.js`
- Delivered: `authMode(env)` with the four C-008 rules (production always `google`; preview without `AUTH_MODE` is `google`). `completeSignIn` is shared by the demo and the Google sign-in: allowed-account read, `isAllowed`, session insert, then removal of sessions older than 30 days (a failed clean-up is logged and does not undo the sign-in). `POST /auth/demo`: `identity=owner` (`demo-owner@uat.invalid`) starts a session; `identity=other` (`demo-other@uat.invalid`) is refused with a redirect to `/signin?refused=1`, no session and a `signin_refused` log event; a failed read or insert goes to `/signin?error=1`; in `google` mode the route answers 404 without touching the database. The cookie is `Secure` when `VERCEL_ENV` is set.
- Not verifiable in the sandbox: AC-023 and AC-024 as browser walk-throughs in the project check; P-007 on the production deployment (ISS-018).
- Test result: `node --test` passed (11 tests in this issue's file).

### ISS-011 Google sign-in (OpenID Connect code flow with state and PKCE)

- Requirements: FR-015, FR-016, NFR-008 (C-007)
- Paths: `src/lib/oidc.mjs`, `src/app/auth/google/route.js`, `src/app/auth/google/callback/route.js`, `tests/iss-011-google-signin.test.js`
- Delivered: `redirectUri(APP_BASE_URL)` = `APP_BASE_URL + "/auth/google/callback"` (never the request host); `authorizationUrl` with `state`, `code_challenge` (S256) and `scope=openid email`; `checkIdTokenClaims` refuses a wrong `iss`, wrong `aud`, expired `exp`, `email_verified` false or a missing e-mail. `/auth/google` sets `ttl_oauth_state` and `ttl_oauth_pkce` (HttpOnly, SameSite=Lax, Max-Age 600, Path `/auth/google`, Secure on Vercel) and redirects to Google. The callback compares `state` in constant time, exchanges the code with plain `fetch` and the PKCE verifier, reads the ID token payload received over TLS from Google's token endpoint, checks the claims and then runs the shared `completeSignIn` (ISS-010): allowed account → session and `/`; refused → `/signin?refused=1`, no session, `signin_refused`; `state_mismatch`, `token_exchange`, `invalid_token`, `config` → `signin_failed` with the reason and `/signin`; allowed-account read or session-insert failure → `server_error` and `/signin?error=1`. Both routes answer 404 in `demo` mode. Flow cookies are cleared on every callback outcome.
- Not verifiable in the sandbox: AC-017 and AC-018 on production and P-003 are the owner's hosting checks at release (ISS-018).
- Test result: `node --test` passed (10 tests in this issue's file).

### ISS-012 Sign-in page and sign-out

- Requirements: FR-018 (C-009)
- Paths: `src/app/layout.js`, `src/app/signin/page.js`, `src/app/signin/view.js`, `src/app/actions.js` (`signOutAction`), `src/app/sign-out-form.js`, `src/lib/actions-core.mjs` (`signOutCore`), `tests/iss-012-signin-signout.test.js`
- Delivered: `/signin` shows "Sign in with Google" (a link to `/auth/google`) in `google` mode and the "Demo owner" / "Demo not allowed" buttons (forms posting `identity` to `/auth/demo`) in `demo` mode; `?refused=1` and `?error=1` show their messages; the page reads no task data. "Sign out" is a form posting to `signOutAction`, which deletes the session row and the cookie and redirects to `/signin`; if the delete fails the cookie is still cleared and `server_error` (operation `signOut`) is logged. The root layout gives the single-column responsive layout used by every page. `signOut` does not call the guard first (I-1 lists it with the other actions); its documented behaviour (delete row and cookie, always show `/signin`) is the same for every guard outcome.
- Not verifiable in the sandbox: AC-020 as a browser walk-through in the project check (its logic is unit-tested here).
- Test result: `node --test` passed (7 tests in this issue's file).

### ISS-013 Task list and create form

- Requirements: FR-001, FR-004, FR-006, FR-007, FR-023, NFR-001, NFR-002, NFR-003, NFR-004 (C-009)
- Paths: `src/app/page.js`, `src/app/home-view.js`, `src/app/task-form.js`, `src/app/actions.js` (`createTaskAction`), `src/lib/actions-core.mjs` (`createCore`, form states), `src/lib/pages-core.mjs`, `src/lib/notices.mjs`, `tests/iss-013-list-create.test.js`, `tests/helpers/app.mjs`
- Delivered: `/` runs `guardPage()` and `listTasks` inside `safe()`; it shows the create form, the list newest first with title, description and status label, "No tasks yet" when empty, the I-1 `notice` message above the list (unknown values ignored), or the fixed message with no task data when the guard or the list fails. `createTaskAction` runs in `safe()`, calls the guard first and `createCore`: `ok` → redirect `/`; `invalid` → field messages and the typed values; `error` or guard `error` → the fixed message and the typed values. `TaskForm` (client) uses `useActionState`, renders `values` as `defaultValue`, field messages linked with `aria-describedby`, the fixed message above the fields, and remounts per submission; no `maxlength`/`required` attributes, so the server messages are what the owner sees. Every field has a `<label>`; controls are native forms, buttons and links; the layout is one column with no fixed widths.
- Not verifiable in the sandbox: the browser walk-throughs (AC-001 to AC-006, AC-026 to AC-028, P-008 with JavaScript off, AC-034 create part, Chromium/Firefox/WebKit at 390 and 1280 pixels) run in the project check; the unit tests here cover the same logic and markup.
- Test result: `node --test` passed (11 tests in this issue's file).

### ISS-014 Per-task status change

- Requirements: FR-008, FR-009, FR-012, FR-023 (C-009)
- Paths: `src/app/home-view.js` (`statusForm`), `src/app/actions.js` (`setStatusAction`), `src/lib/actions-core.mjs` (`statusCore`), `tests/iss-014-status.test.js`
- Delivered: every row has its own form with a `<select name="status">` labelled "Status" (preselected with the stored status, no change handler) and an "Update status" submit button. `setStatusAction` runs in `safe()`, calls the guard first and redirects: `ok` → `/`; `invalid_status` → `/?notice=status_not_allowed`; `not_found` → `/?notice=gone`; store `error` or guard `error` → `/?notice=error`; no session → `/signin`. The list is re-read, so the stored status is shown.
- Not verifiable in the sandbox: the browser walk-throughs of AC-007 to AC-009, AC-014 and AC-034 (status part) run in the project check.
- Test result: `node --test` passed (115 tests in total, 6 in this issue's file).

### ISS-015 Edit page

- Requirements: FR-010, FR-004, FR-012, FR-023 (C-009)
- Paths: `src/app/tasks/[id]/edit/page.js`, `src/app/tasks/[id]/edit/view.js`, `src/app/actions.js` (`editTaskAction`), `src/lib/actions-core.mjs` (`editCore`), `src/lib/pages-core.mjs` (`loadTaskPage`), `src/app/home-view.js` ("Edit" link per row), `tests/iss-015-edit.test.js`, `tests/helpers/stubs.mjs` (`findAll` also matches component elements)
- Delivered: `/tasks/[id]/edit` runs the guard, reads the task and shows the shared `TaskForm` with the stored title and description, "Save" and a "Cancel" link to `/` (a plain link: nothing is submitted or stored). A missing or malformed id redirects to `/?notice=gone`; a store or guard failure shows the fixed message with no task data. `editTaskAction`: `ok` → `/`; `invalid` → field messages and the typed values; `not_found` → `/?notice=gone`; `error` or guard `error` → the fixed message and the typed values; no session → `/signin`. Saves overwrite, so of two tabs the one saved last is kept.
- Not verifiable in the sandbox: the browser walk-throughs of AC-010, AC-011 (with JavaScript off, P-008), AC-014, AC-015, AC-035, AC-036 and AC-034 (edit part) run in the project check.
- Test result: `node --test` passed (123 tests in total, 8 in this issue's file).

### ISS-016 Delete confirmation and delete

- Requirements: FR-011, FR-012, FR-022, FR-023 (C-009)
- Paths: `src/app/tasks/[id]/delete/page.js`, `src/app/tasks/[id]/delete/view.js`, `src/app/actions.js` (`deleteTaskAction`), `src/lib/actions-core.mjs` (`deleteCore`), `src/app/home-view.js` ("Delete" link per row), `tests/iss-016-delete.test.js`
- Delivered: `/tasks/[id]/delete` runs the guard and shows the task title, "Delete this task? This cannot be undone.", a "Confirm" submit button (posts the id to `deleteTaskAction`) and a "Cancel" link to `/` that stores nothing; a missing task redirects to `/?notice=gone`. `deleteTaskAction`: `ok` → `/` (the row is deleted permanently); `not_found` → `/?notice=gone` with nothing else changed; store `error` or guard `error` → `/?notice=error` with nothing deleted; no session → `/signin`.
- Not verifiable in the sandbox: the browser walk-throughs of AC-012, AC-013, AC-033 and AC-034 (delete part) run in the project check.
- Test result: `node --test` passed (5 tests in this issue's file).

### ISS-017 UAT (Vercel preview) configuration and end-to-end scenarios

- Requirements: FR-021, NFR-006, FR-020 (C-012 preview part)
- Paths: `src/lib/deployment-config.mjs`, `tests/iss-017-uat-scenarios.test.js`
- Delivered in code: SC-001, SC-002 and SC-003 walked end to end through the demo route, the pages and the server actions over the stubbed thin layer; the AC-022 / P-010 sequence (allowed account changed → next request ends the session and the account is refused; set back → sign-in works and all tasks are there); `deployment-config.mjs` states the Preview and Production settings of C-012 as data, with `missingSettings(env)`.
- **Not delivered by the agent (owner's hosting actions, UAT phase):** the Vercel Preview environment settings (deployment protection on, Neon UAT database, `AUTH_MODE=demo`, Edge Config store "ttl-uat" with `allowedGoogleEmail = "demo-owner@uat.invalid"`), the two preview builds that show the migration changes nothing (P-002), the private-window check (AC-030, P-004), the UAT/production separation check (AC-025), the live Edge Config change (AC-022, P-010). The agent never deploys and has no network. The project check walks SC-001 to SC-003 in browsers on GitHub. OI-012 (the UAT link) remains open for the UAT phase.
- Test result: `node --test` passed (4 tests in this issue's file).

### ISS-018 Production (Vercel) configuration, HTTPS and logging checks

- Requirements: NFR-005, NFR-009, FR-020 (C-012 production part, C-010)
- Paths: `src/middleware.js`, `src/lib/security-headers.mjs`, `tests/iss-018-production.test.js`
- Delivered in code: `Strict-Transport-Security: max-age=63072000; includeSubDomains` on every response. **Deviation: the acceptance line names `next.config.mjs`; the build tooling refuses files outside `src/`, so the header is set in `src/middleware.js` (Next.js `src` directory).** The middleware makes no access decision. Unit tests show `POST /auth/demo` answers 404 with `VERCEL_ENV=production` even when `AUTH_MODE=demo` (P-007 unit part), and the automated part of AC-031 / P-006: create, edit, status change, delete, the list page and the edit page with a failing task store and with a failing session lookup, a Pool `error` event and a refused Google sign-in write only allowlisted JSON fields to standard output, never the task title or description, and nothing to the error output; `server_error` and `signin_refused` are recorded.
- **Not delivered by the agent (owner's hosting actions at release):** the Production environment settings (Neon production database, `AUTH_MODE=google`, `APP_BASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` for an OAuth client whose only redirect URI is `APP_BASE_URL/auth/google/callback`, Edge Config store "ttl-production" with the owner's e-mail), the HTTP-to-HTTPS check (AC-029, P-005), `POST /auth/demo` on the production URL (P-007), the Vercel log inspection (AC-031, AC-032), Neon backup and point-in-time restore (NFR-009, inspection), AC-017 / AC-018 (P-003). The production deployment is triggered by the gate approver after UAT is accepted (project plan section 4). OI-013 (the production link) remains open for closure.
- Test result: `node --test` passed (4 tests in this issue's file).

<!-- issues-end -->
