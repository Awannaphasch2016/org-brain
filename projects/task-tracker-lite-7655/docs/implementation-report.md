# Task Tracker Lite — Implementation Report

| Field | Value |
| --- | --- |
| Project id | task-tracker-lite-7655 |
| Derived from feature issues | `docs/feature-issues.md`, merge commit 6fde9a30e74205a9d3bead233be17611b306c897 |
| Derived from architecture | `docs/architecture.md`, merge commit f460be2d20de6a17fd51c3d0cd2b8fd427f24421 |
| Build branch | `impl/task-tracker-lite-7655/20261130T160640Z` |
| Test command | `node --test` (run from `projects/task-tracker-lite-7655`) |

## Build approach (owner decision)

The build sandbox has no network and the project check has no install step, so `next`, `react` and the Postgres driver `pg` cannot be installed or run in tests. The owner chose (Slack thread 1796038729.527199, `ask_question`, responder U0CFRUV378D, 2026-11-30T16:09:39.239Z): **plain-Node core + thin Next.js layer**.

- All behaviour (migrations, provisioning, sign-in, sessions, the access guard, the task service, the action handlers and the UI view helpers) lives in dependency-free modules under `src/lib/` and `src/scripts/`. The tests exercise them with Node's built-in test runner against an in-memory fake of the SQL client (`tests/helpers/fake-db.js`), which runs the same SQL statements the application sends to Postgres.
- The Next.js App Router files (`src/app/`, `src/middleware.js`) and the `pg` wiring (`src/lib/db/pg.js`) are thin adapters that the tests do not load. Tests check their source statically. They are built and run for real on Vercel, which installs the dependencies in `package.json`. Open item OI-006 tracks the real build, the browser checks and the run against Postgres for the testing phase.
- Steps that only a person can do in the Vercel dashboard (Node version, scoped environment variables, Deployment Protection) and proofs P-001 and P-002 are tracked as open item OI-005, needed by UAT.

## Issues

### ISS-001 — Vercel project, Node.js 24, environment scopes and UAT Deployment Protection

- GitHub issue: #171
- Requirements: FR-021, FR-022, NFR-003
- Paths changed: `package.json`, `ci.json`, `src/lib/config.js`, `src/lib/http/https.js`, `src/middleware.js`, `src/app/layout.js`, `src/app/globals.css`, `tests/iss-001-hosting.test.js`
- Delivered:
  - `package.json` pins `engines.node` to `24.x`, so Vercel builds on Node.js 24. It declares Next.js (App Router), React and `pg`. The `build` script is `node src/scripts/provision.js && next build`, so provisioning runs before `next build` and a failed step fails the deploy.
  - `ci.json` for the project check: Node 24, no install, `node --test`.
  - `src/lib/config.js` names the four scoped variables (`DATABASE_URL`, `ACCOUNT_EMAIL`, `ACCOUNT_PASSWORD`, `ACCOUNT_REMOVE`) with no defaults, and maps `VERCEL_ENV` `preview` to UAT (Preview scope) and `production` to production (Production scope).
  - `src/middleware.js` (Node.js runtime) redirects any plain HTTP request to HTTPS with a 308 and sets `Strict-Transport-Security` on every response (AC-025), on top of Vercel's own HTTPS redirect.
  - The App Router root layout sets the device-width viewport; `globals.css` gives a single column with no sideways overflow.
- Operator checklist in the Vercel dashboard (OI-005): set Node.js version 24.x; set `DATABASE_URL` (UAT database), `ACCOUNT_EMAIL` and `ACCOUNT_PASSWORD` (demo identity) in the **Preview** scope only; set `DATABASE_URL` (production database), `ACCOUNT_EMAIL` and `ACCOUNT_PASSWORD` (real account) in the **Production** scope only; set `ACCOUNT_REMOVE` only when removing the account; turn on Deployment Protection → Vercel Authentication for preview deployments (AC-037, proof P-002).
- Test result: `node --test` — 7 tests, 7 pass, 0 fail.

### ISS-002 — Postgres schema, versioned migrations and the data-access module

- GitHub issue: #172
- Requirements: FR-018, FR-019, FR-023, NFR-005, NFR-006
- Paths changed: `src/lib/db/migrations.js`, `src/lib/db/statements.js`, `src/lib/db/migrate.js`, `src/lib/db/connection.js`, `src/lib/db/pg.js`, `src/lib/db/data.js`, `tests/helpers/fake-db.js`, `tests/iss-002-data-store.test.js`
- Delivered:
  - Migration 1 creates `account` (`CHECK (id = 1)`, unique `email`, `password_hash`, `created_at`), `session` (`token_hash` primary key, `account_id` → `account(id)` `ON DELETE CASCADE`, `created_at`, `last_seen_at`) and `task` (`uuid` id with `gen_random_uuid()`, title `CHECK` 1–200 characters, nullable description `CHECK` ≤ 2000, status `CHECK` in `todo`/`in_progress`/`done` default `todo`, `created_at` default `now()`). `task` has no foreign key to `account`.
  - `migrate()` records applied versions in `schema_migrations` and applies each pending migration with its bookkeeping row in one transaction. Migrations only add structure, so tasks survive every redeploy (AC-019, AC-020).
  - `statements.js` holds every SQL statement the application sends; all values are `$n` parameters. There is no task delete, no title or description update, no TTL and no scheduled deletion (AC-027). The only personal data column is `account.email` (AC-028).
  - `data.js` sends exactly one statement per call, so a failed write leaves no partial row (AC-021, AC-022). `connection.js` takes `DATABASE_URL` and requires TLS (`ssl.rejectUnauthorized = true`; `sslmode=disable|allow|prefer` refused). `pg.js` is the thin `pg` wiring, not loaded by tests.
  - `tests/helpers/fake-db.js` is the in-memory Postgres stand-in used by all tests. It answers only the reviewed statements, with the schema's CHECK, foreign-key-cascade, default and ordering semantics, and can be forced to fail.
- Test result: `node --test` — 19 tests, 19 pass, 0 fail.

### ISS-003 — Provisioning step at deploy: run migrations and reconcile the single account

- GitHub issue: #173
- Requirements: FR-001, FR-007, FR-020, FR-021, FR-023, FR-025, FR-026, NFR-004
- Paths changed: `src/lib/auth/password.js`, `src/lib/auth/credentials.js`, `src/lib/provision.js`, `src/scripts/provision.js`, `tests/iss-003-provisioning.test.js`
- Delivered:
  - `src/scripts/provision.js` is the build-command step (`node src/scripts/provision.js && next build`). It connects with `DATABASE_URL`, takes a Postgres advisory lock, applies migrations, reconciles the account, logs the outcome without any password, and exits non-zero on any failure, which fails the deploy.
  - Reconciliation: no account → create `id = 1` with a random 16-byte salt and an scrypt hash; same email and password → no write (AC-001); same email, new password → new hash and every session deleted in one statement (AC-031); different email → deploy fails, nothing changes; `ACCOUNT_REMOVE=true` → account deleted, sessions by cascade (AC-032); a later run re-creates the account and every task is still there with its latest status (AC-033).
  - The step sends no statement that touches `task` (AC-020). The plain password is never stored, sent as a SQL parameter or logged (AC-026). Separate scopes hold separate databases, so demo credentials fail in production (AC-036). No route or code path other than provisioning creates the account (AC-035).
  - Credentials are trimmed, and emails compared without regard to letter case, in the same way as sign-in (ISS-004).
- Proof P-001 (deploy logs and table snapshots from a trial preview deployment) needs a real Vercel deploy and is tracked as open item OI-005; the automated tests above cover the same sequence against the in-memory database.
- Test result: `node --test` — 29 tests, 29 pass, 0 fail.

### ISS-006 — Task service: create, list and detail

- GitHub issue: #176
- Requirements: FR-008, FR-009, FR-010, FR-011, FR-013, FR-019
- Paths changed: `src/lib/tasks/status.js`, `src/lib/tasks/task-service.js`, `tests/iss-006-task-create-list-detail.test.js`
- Delivered:
  - `create` trims the title and accepts 1–200 characters; accepts an empty description or one of at most 2000 characters (counted in Unicode characters like Postgres `char_length`, with CRLF line breaks counted once). A failing field returns its message and the typed values, and nothing is stored (AC-009, AC-010, AC-011). A valid task is one `INSERT`, taking status `todo` and `created_at = now()` from the column defaults (AC-008).
  - `list` returns every task ordered `created_at DESC, id DESC` (AC-012). `detail` returns title, description, status and creation date by id, or `null` (not found) for an unknown or malformed id (AC-014).
  - A database failure on create returns "Could not save. Please try again." with the typed values and stores nothing (AC-021, proof P-005).
  - The service exposes only `create`, `list` and `detail`: no title or description update and no delete. `status.js` holds the three statuses and their labels "To do", "In progress", "Done".
- Test result: `node --test` — 37 tests, 37 pass, 0 fail.

### ISS-004 — Authentication and session service: sign-in, sliding 8-hour session, sign-out

- GitHub issue: #174
- Requirements: FR-003, FR-004, FR-005, FR-006, FR-024, FR-025, NFR-004
- Paths changed: `src/lib/auth/auth-service.js`, `tests/helpers/cookie-jar.js`, `tests/iss-004-auth-session.test.js`
- Delivered:
  - Sign-in trims the email and password. A blank one returns "Email or password is incorrect" without any database query (AC-034). Otherwise the single account is read, and the password is checked against the scrypt hash with `timingSafeEqual`; a dummy hash is verified when no account exists, so timing gives nothing away.
  - On success a random 256-bit token is set in the `ttl_session` cookie with `HttpOnly; Secure; SameSite=Lax; Path=/`, and only its SHA-256 hash is stored in `session` (AC-003).
  - A wrong email, wrong password or removed account returns the same message, creates no session, writes nothing and keeps no attempt counter, so there is no lockout (AC-004, AC-032). After a password change the old password fails and old sessions are gone (AC-031).
  - `currentSession` accepts a session only while its account exists and `now − last_seen_at ≤ 8 hours`; a valid request refreshes `last_seen_at`, and an expired row is deleted. Tests with an injected clock at 7h59m (valid, refreshed), exactly 8h (valid) and 8h01m (expired, row deleted) pass (AC-006, proof P-004).
  - Sign-out deletes the session row and clears the cookie with `Max-Age=0` (AC-005).
- Test result: `node --test` — 48 tests, 48 pass, 0 fail.

### ISS-007 — Task service: change status, last save wins

- GitHub issue: #177
- Requirements: FR-014, FR-015, FR-016, FR-017, FR-019
- Paths changed: `src/lib/tasks/task-service.js`, `tests/iss-006-task-create-list-detail.test.js` (service method list now includes `changeStatus`), `tests/iss-007-task-status.test.js`
- Delivered:
  - `changeStatus(id, status)` accepts only `todo`, `in_progress` or `done`; anything else returns "Choose To do, In progress or Done." and writes nothing (AC-015).
  - Any status can move to either of the other two, including from `done` back (AC-016). Selecting the current status writes nothing (AC-017).
  - The change is the single unconditional `UPDATE task SET status = $1 WHERE id = $2`, with no version check, so two tabs end with the last save and no conflict warning (AC-018).
  - A database failure returns "Could not save. Please try again." with the selection, and the stored status stays as it was (AC-022, proof P-005). An unknown task id is not found and nothing is written.
- Test result: `node --test` — 54 tests, 54 pass, 0 fail.

### ISS-005 — Access guard in middleware and in every task server action and route handler

- GitHub issue: #175
- Requirements: FR-002, FR-006
- Paths changed: `src/lib/guard.js`, `src/lib/handlers.js`, `src/lib/app.js`, `src/lib/server/runtime.js`, `src/middleware.js`, `src/app/actions.js`, `tests/iss-005-access-guard.test.js`
- Delivered:
  - `guard.js`: only `GET /sign-in` and the sign-in submission (`POST /sign-in`) are public. `decideAccess` sends every other request without a valid session to `/sign-in` (303), and a signed-in `GET /sign-in` to `/`. `guarded()` runs a handler's work only after `currentSession` succeeds; otherwise it returns `{ redirect: '/sign-in' }` without any task query.
  - `src/middleware.js` (Node.js runtime, all routes except static assets) validates the session cookie, refreshes it, and redirects to `/sign-in` with the stale cookie cleared. It also marks responses `Cache-Control: private, no-store`.
  - `handlers.js`: every loader and action that reads or writes tasks (`listTasks`, `newTaskPage`, `taskDetail`, `createTask`, `changeStatus`) starts with `guarded()`. `src/app/actions.js` (the Next.js server actions) only calls these handlers, so a direct POST that bypasses middleware is still refused.
  - Automated tests send direct create-task and change-status requests with no cookie, a forged cookie and an expired cookie (8h01m idle): each returns the sign-in redirect, the task count and status are unchanged and no task statement is sent (AC-002, AC-029, AC-030, proof P-003). After 8 hours of inactivity the next request goes to the sign-in page (AC-006).
  - `src/lib/server/runtime.js` builds one app per process on a `pg` pool (thin wiring, not loaded by tests).
- Test result: `node --test` — 67 tests, 67 pass, 0 fail.

### ISS-008 — Web UI: sign-in page and sign-out action

- GitHub issue: #178
- Requirements: FR-003, FR-004, FR-005, FR-007, FR-020, FR-024, NFR-001, NFR-002
- Paths changed: `src/lib/handlers.js` (auth handlers), `src/lib/app.js`, `src/app/actions.js` (`signInAction`, `signOutAction`), `src/app/sign-in/page.js`, `src/app/sign-in/sign-in-form.js`, `src/app/(app)/layout.js`, `tests/helpers/source.js`, `tests/iss-008-sign-in-ui.test.js`
- Delivered:
  - `/sign-in` has an email field, a password field and a "Sign in" button. The form uses `noValidate`, so a blank entry still reaches the server. A correct sign-in redirects to the task list (AC-003). A failed or blank sign-in re-renders with only "Email or password is incorrect"; the email is kept and the password never echoed (AC-004, AC-034). A signed-in user opening `/sign-in` goes to `/`.
  - The `(app)` route-group layout wraps every signed-in page with a "Sign out" button; it deletes the session, clears the cookie and redirects to `/sign-in`, after which the list address shows the sign-in page (AC-005).
  - No route or text offers registration, password change or reset, email change, or account removal (AC-007, AC-035).
  - Plain HTML forms with no browser-specific code; device-width viewport and single-column CSS with no fixed widths (AC-023, AC-024). The tests check this source statically. Checks in real Chrome, Edge, Firefox and Safari and at phone width are part of open item OI-006.
- Test result: `node --test` — 74 tests, 74 pass, 0 fail.

### ISS-009 — Web UI: task list, create-task form, task detail and status control

- GitHub issue: #179
- Requirements: FR-008, FR-009, FR-010, FR-011, FR-012, FR-013, FR-014, FR-015, FR-016, FR-019, NFR-001, NFR-002
- Paths changed: `src/lib/ui/view.js`, `src/app/(app)/page.js`, `src/app/(app)/tasks/new/page.js`, `src/app/(app)/tasks/new/create-task-form.js`, `src/app/(app)/tasks/[id]/page.js`, `src/app/(app)/tasks/[id]/status-form.js`, `tests/iss-009-task-ui.test.js`
- Delivered:
  - `/` lists every task with its title and status label ("To do", "In progress", "Done"), newest first (AC-012), or "No tasks yet. Create a task" with a link to `/tasks/new` (AC-013).
  - `/tasks/new` saves a task and redirects to the list (AC-008). A failing field shows its message directly under that field; inputs are controlled, so the typed text stays (AC-009, AC-010, AC-011). A failed save shows "Could not save. Please try again." and keeps the input; nothing appears in the list (AC-021).
  - `/tasks/[id]` shows the title, description ("No description" when empty), status and creation date (formatted in UTC, e.g. "30 Nov 2026, 09:00 UTC", with a machine-readable `<time>`), or the 404 page (AC-014).
  - The status control is a `<select>` built only from the three statuses (AC-015). After saving, the page is revalidated, so the detail and the list show the new status, including the same-status no-op (AC-016, AC-017). A failed save shows the save error, keeps the selection, and the stored status shown on the page is unchanged (AC-022).
  - The app serves exactly `/sign-in`, `/`, `/tasks/new` and `/tasks/[id]`. No page offers task edit or delete. Every task page sits under the layout with "Sign out". Single-column CSS with wrapping list rows, `pre-wrap` descriptions and controls capped at 100% width (AC-023, AC-024; real-browser checks in OI-006).
- Test result: `node --test` — 86 tests, 86 pass, 0 fail.

## Summary

| Issue | GitHub | Requirements | Result |
| --- | --- | --- | --- |
| ISS-001 | #171 | FR-021, FR-022, NFR-003 | Pass (code side; dashboard steps in OI-005) |
| ISS-002 | #172 | FR-018, FR-019, FR-023, NFR-005, NFR-006 | Pass |
| ISS-003 | #173 | FR-001, FR-007, FR-020, FR-021, FR-023, FR-025, FR-026, NFR-004 | Pass (P-001 evidence in OI-005) |
| ISS-006 | #176 | FR-008, FR-009, FR-010, FR-011, FR-013, FR-019 | Pass |
| ISS-004 | #174 | FR-003, FR-004, FR-005, FR-006, FR-024, FR-025, NFR-004 | Pass (P-004) |
| ISS-007 | #177 | FR-014, FR-015, FR-016, FR-017, FR-019 | Pass (P-005) |
| ISS-005 | #175 | FR-002, FR-006 | Pass (P-003) |
| ISS-008 | #178 | FR-003, FR-004, FR-005, FR-007, FR-020, FR-024, NFR-001, NFR-002 | Pass (browser checks in OI-006) |
| ISS-009 | #179 | FR-008 to FR-016, FR-019, NFR-001, NFR-002 | Pass (browser checks in OI-006) |

Final run: `node --test` — 86 tests, 86 pass, 0 fail. Nothing outside the TOR scope was built: no extra users or roles, no task edit or delete, no registration or in-app account actions, no lockout, no conflict warning, no integrations, payments or analytics.

Open items raised during implementation: OI-005 (Vercel dashboard setup and proofs P-001, P-002; needed by UAT) and OI-006 (real `next build`, run against Postgres and browser checks; needed by testing). Neither is due at the implementation gate.
