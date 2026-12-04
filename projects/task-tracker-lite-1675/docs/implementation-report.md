# Implementation report: Task Tracker Lite

- Project id: task-tracker-lite-1675
- Built from: approved feature-issue plan `docs/feature-issues.md`, merge commit 5659b9fb91d1c7cc18c95d338891d1b1011c22f4, from architecture merge commit 2f154fe4d070a4dafa7fc2e978b93a5e00f3cb71.
- Build branch: `impl/task-tracker-lite-1675/20261202T144245Z` (revision of pull request #275, branch `impl/task-tracker-lite-1675/20261201T090106Z`)
- Test command: `node --test`, run from the project folder in the build sandbox (Node 24, no network, no `node_modules`).

## Path mapping

The build may write only under `src/`, `tests/`, `package.json`, `ci.json` and this report. The architecture names paths at the application root; they are placed as follows. Next.js resolves `src/app` and `src/middleware.js` natively.

| Architecture path | Built at |
| --- | --- |
| `lib/...` | `src/lib/...` |
| `app/...` | `src/app/...` |
| `auth.js`, `middleware.js` | `src/auth.js`, `src/middleware.js` |
| `scripts/migrate.js`, `migrations/` | `src/scripts/migrate.js`, `src/migrations/` |
| `test/unit/*.test.js` | `tests/unit/*.test.js` |
| `checks/pg/*.check.js`, `checks/browser/*.check.js` | `tests/checks/pg/*.check.js`, `tests/checks/browser/*.check.js` |
| `README` | `src/README.md` |
| `.github/workflows/checks.yml` | ready copy at `tests/checks/workflow/checks.yml` (OI-018) |

So the `build` script is `node src/scripts/migrate.js && next build` instead of `node scripts/migrate.js && next build`.

## What this sandbox could not produce

- `package-lock.json`: produced in the revision (see "Revision 1" below).
- `.github/workflows/checks.yml` (OI-018): no write access outside the project's `src/` and `tests/`.
- Vercel project settings (OI-017): these are hosting settings, not files.
- `npm run check:pg` and `npm run check:browser` are written but not run here: they need packages, Postgres and browsers.

## Issues

### ISS-001 Application skeleton, scripts and Vercel project settings

- Requirements: NFR-003, NFR-008
- Paths: `package.json`, `ci.json` (port, reset, env, browsers added; the architecture's commands unchanged), `src/README.md`, `tests/unit/skeleton.test.js`
- Delivered: ES module project on Node 24 with the scripts `build`, `start`, `check:pg` and `check:browser`. Next.js 15.5.7, `next-auth` 5.0.0-beta.29 and `pg` 8.13.1 are pinned exactly in `package.json`. The operations notes record HTTPS-only hosting by Vercel (AC-047 on the live deployment) and recovery from Neon standard backups and point-in-time restore (NFR-008).
- Not delivered here: the root README (written as `src/README.md`) and deployment protection on previews (OI-017). In revision 1, `package-lock.json` and `vercel.json` (Next.js preset) were added.
- Test result: `node --test` passes, 7 of 7, with no `node_modules`.

### ISS-002 Domain rules: validation, permission matrix and messages

- Requirements: FR-001, FR-011, FR-014, FR-015, FR-020, FR-021, FR-027, NFR-002
- Paths: `src/lib/domain/validation.js`, `src/lib/domain/permissions.js`, `src/lib/domain/messages.js`, `tests/unit/domain.test.js`
- Delivered: `validateTaskInput` (title trimmed, 1 to 200 characters; description up to 5000), `validateAccountInput` (email required, valid form, lower-cased; display name trimmed, 1 to 100; role Member or Administrator), `isValidStatus` (the three statuses), and `can(actor, action, task)` implementing the SRS 7 matrix with no `deleteAccount` or `changeEmail` action. `messages` holds the exact SRS texts. Each field message names its rule.
- Test result: `node --test` passes, 25 of 25 (18 new).

### ISS-003 Repository port, error types and in-memory repository

- Requirements: FR-012, FR-013, FR-023, NFR-007
- Paths: `src/lib/repo/port.js`, `src/lib/repo/errors.js`, `src/lib/repo/memory.js`, `tests/unit/port-contract.js`, `tests/unit/repo-memory.test.js`
- Delivered: the port's transaction functions (`findTask`, `listTasks`, `insertTask`, `updateTaskIfVersion`, `deleteTask`, `findAccountById`, `findAccountByEmail`, `listAccounts`, `listActiveAccounts`, `lockTargetAndActiveAdministrators`, `insertAccount`, `updateAccountIfVersion`, `insertAccountChange`) plus a read-only `listAccountChanges`, which no screen uses; it lets the tests check NFR-009 records. `DuplicateEmailError`, `RetryExhaustedError` and `runWithRetry` live in `errors.js` and are shared by both implementations: retry on `40P01` and `40001`, up to 3 attempts. The in-memory repository runs one transaction at a time and restores its state when an attempt fails. The port contract in `tests/unit/port-contract.js` is the same test set the Postgres check runs (ISS-008).
- Test result: `node --test` passes, 43 of 43 (18 new). The contract shows: version mismatch returns `null`; a successful update increments `version`; a duplicate email raises `DuplicateEmailError`; rollback and retry on `40P01` and `40001`; giving up after 3 attempts with nothing changed; and no port function deletes an account or purges tasks.

### ISS-006 Database schema and migration runner

- Requirements: FR-025, FR-012, NFR-007
- Paths: `src/migrations/001-initial.sql`, `src/lib/migrate/runner.js`, `src/scripts/migrate.js`, `tests/unit/fake-pg-client.js`, `tests/unit/migrate.test.js`
- Delivered: `accounts`, `tasks` and `account_changes`, with the columns, check constraints, unique index `accounts_email_key` and the indexes `(created_at desc, id desc)` and `(assignee_id)` from the architecture's Data section. `schema_migrations` is created by the runner. The runner takes `pg_advisory_lock` on the direct connection and applies each file not yet recorded in its own transaction. A failing file is rolled back. The lock is released afterwards. `src/scripts/migrate.js` connects with `DATABASE_URL_UNPOOLED` only. No migration deletes, truncates or drops accounts, and no foreign key cascades.
- Test result: `node --test` passes, 53 of 53 (10 new). A second run against the same (fake) database applies nothing. Running the SQL against a real Postgres happens in the build step of the project check and the proof workflow; it was not run here.

### ISS-004 Task service: create, list, view, assign, change status, edit and delete

- Requirements: FR-014, FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-021, FR-022, FR-023, FR-024, FR-026, FR-027, NFR-002
- Paths: `src/lib/services/result.js`, `src/lib/services/tasks.js`, `tests/unit/fixtures.js`, `tests/unit/tasks.test.js`
- Delivered: `createTaskService(repo)` with `listTasks`, `getTask`, `listAssignableAccounts`, `createTask`, `editTask`, `assignTask`, `changeStatus` and `deleteTask`. Each returns the result contract. Edit, assign and status changes check, in one transaction: exists, then permission, then validation, then Active assignee, then a conditional update on `version`. `STALE` carries the current task. The list is newest first. It applies "assigned to me", status, or both, and states which empty text applies. Rows and details carry the assignee's disabled flag. Details carry the actor's permissions, so the screens can hide controls; the service still checks every call.
- Test result: `node --test` passes, 81 of 81 (28 new). Covers AC-023, AC-024, AC-026, AC-027, AC-034, AC-035, AC-037, AC-040, AC-041, AC-042, AC-053 and AC-054, plus list order, filters, disabled flags and check order. Every refusal is shown to change nothing.

### ISS-005 Account service: list, create, rename, change role, disable and re-enable

- Requirements: FR-001, FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-013, NFR-002, NFR-009
- Paths: `src/lib/services/accounts.js`, `tests/unit/accounts.test.js`
- Delivered: `createAccountService(repo)` with `listAccounts`, `getAccount`, `createAccount`, `renameAccount`, `changeRole`, `disableAccount` and `enableAccount`, all for Administrators only. Every change runs in one transaction. It locks the target and the Active Administrators through `lockTargetAndActiveAdministrators`, then checks: account exists, `version` matches (`STALE` with the current account), and the last Active Administrator is protected (`LAST_ADMIN`). It then updates and increments `version`. A disable sets `sessions_valid_after`. Create, role change, disable and re-enable each write an account change record naming the acting Administrator. A `DuplicateEmailError` becomes `VALIDATION` on the email field. After 3 failed attempts the result is `STALE` and nothing changes. There is no delete or email-change function.
- Design choices within the architecture: disabling an account that is already Disabled, re-enabling an Active one, or setting the role or name it already has returns `ok` and writes nothing, so no empty record is written.
- Test result: `node --test` passes, 98 of 98 (17 new). Covers AC-002, AC-003, AC-017, AC-019, AC-020, AC-021, AC-051 and AC-052, the AC-010 order, duplicate email to `VALIDATION`, `sessions_valid_after`, and `STALE` after 3 failed attempts.

### ISS-007 First Administrator and demo account seed

- Requirements: FR-002, FR-028
- Paths: `src/lib/domain/environment.js`, `src/lib/domain/seedPlan.js`, `src/lib/migrate/seed.js`, `src/scripts/migrate.js` (now seeds after migrating, under the same advisory lock), `tests/unit/seed.test.js`, `tests/checks/pg/lib/schema.js`, `tests/checks/pg/seed.check.js`
- Delivered:
  - `planSeed`: with `VERCEL_ENV=production` and no accounts, it plans one Active Administrator from `FIRST_ADMIN_EMAIL` and `FIRST_ADMIN_NAME`, checked by the account rules. A missing or invalid variable fails with a message naming the variable and the rule, and nothing is inserted. Once any account exists, the variables are ignored.
  - Demo seed (Admin One, Member A, Member B) runs only when `VERCEL_ENV=preview`, or when `DEMO_SIGN_IN=1` and `VERCEL_ENV` is not production. It never runs in production.
  - `seed` inserts with `ON CONFLICT (email) DO NOTHING` and writes one `created` record per account actually inserted (`detail.source` `demo-seed` or `first-admin`).
  - `demoSignInEnabled` and `googleSignInEnabled` are shared with sign-in (ISS-009).
- Test result: `node --test` passes, 109 of 109 (11 new). Against a fake client: the second build inserts nothing, and changed demo accounts stay changed. `tests/checks/pg/seed.check.js` repeats this on a real Postgres. It also checks that the build seeded the public schema. It runs in `npm run check:pg` in the proof workflow and was not run here (no Postgres). AC-004 is checked in UAT.

### ISS-008 Postgres repository with row locks and retries

- Requirements: FR-010, FR-013, FR-023, FR-025, NFR-007, NFR-009
- Paths: `src/lib/repo/pg.js`, `src/lib/server/repository.js`, `tests/unit/repo-pg.test.js`, `tests/checks/pg/port.check.js`, `tests/checks/pg/last-admin.check.js`
- Delivered: `createPgRepository(pool)` implements the port in hand-written SQL.
  - Each `withTransaction` attempt is one READ COMMITTED transaction (BEGIN, COMMIT, ROLLBACK on error). It is retried on `40P01` and `40001` up to 3 attempts, through the shared `runWithRetry`.
  - SQLSTATE `23505` on `accounts_email_key` raises `DuplicateEmailError`.
  - `lockTargetAndActiveAdministrators` is the one-statement `... ORDER BY id FOR UPDATE`. A new assignee is read `FOR SHARE`.
  - Conditional updates compare and increment `version`, and only touch allowed columns. A disable sets `sessions_valid_after = now()`.
  - Account change records go through the same transaction client.
  - The sign-in and session lookups `findAccountForSignIn` (returns `now()::text`) and `findActorForSession` (compares `sessions_valid_after >= $signedInAt::timestamptz` in SQL) are used by ISS-009.
  - `createPgRepositoryFromEnv` loads `pg` and opens a `Pool` on `DATABASE_URL`. `src/lib/server/repository.js` keeps one per server process.
- Design choice: `pg.js` loads the `pg` package only inside `createPgRepositoryFromEnv` (dynamic import). Its SQL, error mapping and retry are therefore unit-tested here with a fake pool. Domain rules, services and unit tests never load `pg`.
- Test result: `node --test` passes, 119 of 119 (10 new, against a fake pool). `npm run check:pg` was written but not run here (no Postgres in the sandbox). It runs in the proof workflow:
  - the full port contract on a real Postgres;
  - the duplicate-email race;
  - change records rolled back with their change;
  - the database-clock session check;
  - `last-admin.check.js` (P-002): 20 runs, each with exactly one success, one `LAST_ADMIN` and one Active Administrator.

  Each check file migrates its own schema, so the seeded public schema stays as the build left it.

### ISS-009 Sign-in, session gate and sign-out

- Requirements: FR-003, FR-004, FR-005, FR-007, FR-008, FR-009, FR-028, NFR-001
- Paths: `src/lib/domain/session.js`, `src/middleware.js`, `src/auth.js`, `src/lib/server/actor.js`, `src/app/api/auth/[...nextauth]/route.js`, `src/app/api/session/end/route.js`, `src/app/signin/page.js`, `src/app/signin/actions.js`, `src/app/actions/session.js`, `src/app/layout.js`, `src/app/page.js`, `src/app/globals.css`, `src/components/Shell.js`, `tests/unit/session.test.js`, `tests/checks/browser/lib/browser.js`, `tests/checks/browser/auth.check.js`
- Delivered:
  - Gate rules in plain `session.js`, shared by the Edge middleware and the server:
    - Public paths are `/signin`, `/api/auth/*`, `/api/session/end` and static assets.
    - Both cookie names and their chunks are recognised.
    - Without a session cookie, every method gets a 303 to `/signin`.
    - Sign-in is allowed only for an Active account. Google needs a verified email.
    - `getActor` decides: missing or Disabled is denied; a session from before a disable means sign in again.
  - The middleware imports only `next/server` and that plain module.
  - `auth.js` registers Google only when `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` are set. It registers the demo Credentials provider only through `demoSignInEnabled`, so never when `VERCEL_ENV=production`. It stores the email and the database-clock `signedInAt` in the JWT once, at sign-in. The Auth.js default 30-day expiry applies.
  - `getActor()` verifies with `auth()` and reads the account on every request. It ends refused sessions through `/api/session/end`, which clears both cookie names and their chunks and answers 303 to `/signin?error=denied` or plain `/signin`.
  - The sign-in page offers Google, the three demo identities and one free email field, and never lists other accounts. Sign-out is a server action.
- Test result: `node --test` passes, 133 of 133 (14 new): the gate, sign-in and actor decisions, plus source checks that hold the middleware import boundary and the provider-registration rules. `tests/checks/browser/auth.check.js` (P-007) was written but not run here (no packages, browser or server). It covers AC-045 and AC-009 (303 for unsigned GET and form POST), AC-006, AC-007, AC-014, the FR-009 replayed cookie, AC-013 and AC-008. It uses the account screens of ISS-011 and runs with `npm run check:browser` in the proof workflow. Google sign-in itself is proved on production under P-003 and AC-005.

### ISS-010 Task screens and task server actions

- Requirements: FR-014, FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-021, FR-022, FR-024, FR-026, FR-027
- Paths: `src/lib/ui/presenter.js`, `src/app/actions/tasks.js`, `src/components/FormMessage.js`, `src/components/TaskForm.js`, `src/components/TaskControls.js`, `src/app/tasks/page.js`, `src/app/tasks/new/page.js`, `src/app/tasks/[id]/page.js`, `src/app/tasks/[id]/not-found.js`, `src/app/tasks/[id]/edit/page.js`, `src/app/tasks/[id]/delete/page.js`, `src/app/not-found.js`, `src/app/globals.css`, `tests/unit/task-screens.test.js`, `tests/unit/skeleton.test.js` (scan includes `src/lib/ui`), `tests/checks/browser/lib/browser.js`, `tests/checks/browser/tasks.check.js`
- Delivered: server-rendered task list, create, details, edit and delete-confirmation pages, and five server actions. Each action calls `getActor()` first and maps the service result as the architecture's table says:
  - `VALIDATION`: entered values kept, with a message next to each failing field, linked by `aria-describedby` and `aria-invalid`.
  - Refusals: the SRS text with `role="alert"`.
  - `STALE`: the message, with the current version in the form.
  - `NOT_FOUND` on a save or delete: redirect to `/tasks?notice=task-gone`, which shows "This task no longer exists".

  Missing tasks answer 404 through `notFound()` and `tasks/[id]/not-found.js`, with only that message and a link to the list. Forms use `useActionState` with server actions, which also post as plain HTML forms, so no client JavaScript is needed. The list has the "Assigned to me" and Status filters (GET form), both empty states, and "(disabled)" after a Disabled assignee.
- Choices within the architecture:
  - The assign and status forms are shown to every signed-in person on the task details. Someone without permission who tries gets "You are not allowed to do this", which is SC-002 step 2. The service refuses either way.
  - "Edit task" is linked for everyone; the edit page shows the refusal to anyone but the creator or an Administrator.
  - "Delete task" is linked only for Administrators.
  - A successful create opens the new task's details.
- Test result: `node --test` passes, 146 of 146 (13 new): result-to-screen mapping and source checks of the wiring. `tests/checks/browser/tasks.check.js` was written but not run here (no browser or server in the sandbox). It runs with client JavaScript turned off and covers AC-022, AC-025, AC-028, AC-030, AC-031, AC-032, AC-033, AC-036, AC-038, AC-039, AC-042 and AC-044, plus field-message linking, `STALE`, the 404 pages and a Member's delete refusal. AC-029 ("No tasks yet") needs an empty database and is checked in the first scenario step (ISS-012).

### ISS-011 Account screens and account server actions

- Requirements: FR-001, FR-006, FR-007, FR-008, FR-009, FR-011, FR-012, FR-013, FR-027
- Paths: `src/app/actions/accounts.js`, `src/components/AccountForms.js`, `src/app/accounts/page.js`, `src/app/accounts/new/page.js`, `src/app/accounts/[id]/page.js`, `src/app/accounts/[id]/not-found.js`, `src/components/TaskControls.js` (form headings renamed so they do not share a name with field labels), `tests/unit/account-screens.test.js`, `tests/checks/browser/lib/browser.js` (exact label matching), `tests/checks/browser/accounts.check.js`
- Delivered:
  - Account list: display name, sign-in email, role and status, in the service's case-insensitive order.
  - Create-account form.
  - Account details: the sign-in email as read-only text, plus forms to change the display name, change the role, and disable or re-enable. There is no delete or email-change control or action.
  - Server actions call `getActor()` first:
    - `VALIDATION` keeps the values, with linked field messages.
    - `LAST_ADMIN` and `STALE` show their SRS texts and change nothing. `STALE` shows the current version.
    - `NOT_FOUND` returns to `/accounts`.
  - A Member opening `/accounts`, `/accounts/new` or `/accounts/[id]` sees "You are not allowed to do this" and no account data.
  - An unknown account id answers 404 with a link to the account list.
- Test result: `node --test` passes, 152 of 152 (6 new). `tests/checks/browser/accounts.check.js` was written but not run here. It runs with client JavaScript turned off and covers AC-001, AC-010, AC-011, AC-012, AC-015 and AC-018, plus the last-Administrator refusal, AC-021 (`STALE`) in the browser, validation and the duplicate-email message, and the 404.

### ISS-012 Browser proof workflow: walkthroughs, accessibility, widths and browsers

- Requirements: NFR-004, NFR-005, NFR-006
- Paths: `tests/checks/workflow/checks.yml` (ready copy of `.github/workflows/checks.yml`), `tests/checks/browser/1-scenarios.check.js`, `tests/checks/browser/quality.check.js`, `tests/checks/restart/persistence.check.js`, `tests/checks/browser/lib/browser.js` (SC-001 data), `tests/unit/proof-workflow.test.js`
- Delivered:
  - The workflow runs on `pull_request` and `workflow_dispatch`, on `ubuntu-latest` with a `postgres:16` service and Node 24. Its steps, in order: `npm ci`, Playwright browsers, unit tests, `npm run build` with `DEMO_SIGN_IN=1`, `npm run check:pg`, `npm run start` (waits for `/signin`), `npm run check:browser`, then a restart of the product and the after-restart check (FR-025, SC-001 step 6). It uses no repository secrets and does not touch Neon or Vercel.
  - `1-scenarios.check.js` walks SC-001 and SC-002 in Chromium, Firefox and WebKit. It runs first, on the freshly seeded database, so "No tasks yet" (AC-029) is checked in the first browser.
  - `quality.check.js` runs axe (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`) and the sideways-scroll check at 1280 px and 390 px on: sign-in, task list (full and empty-filtered), task details, the create form (empty and with errors), edit form, delete confirmation, account list, the create-account form (empty and with errors), and account details, in all three browsers. It also completes SC-001 by keyboard only in Chromium.
  - Browser order is alphabetical by file name: scenarios, accounts, auth, quality, tasks.
- Not delivered:
  - `.github/workflows/checks.yml` is not in place (OI-018). The copy must be moved there.
  - Whether the workflow passes is unknown until it runs on GitHub, so the acceptance clause "and passes" is not shown yet.
  - Edge is not run separately: it is Chromium-based and covered by the project check's walkthrough (P-006). AC-055 is the person's review in UAT.
- Test result: `node --test` passes, 156 of 156 (4 new: the workflow content and check coverage). None of the browser, Postgres or restart checks were run in this sandbox (no packages, network, browsers or Postgres).

## Revision 1 (supersedes pull request #275)

Reason: the project check failed because `npm ci` had no `package-lock.json`.

- Installed the packages with `run_tests` (`npm install`), which created `package-lock.json`.
- npm marked `next@15.5.7` as having a known security vulnerability, and the audit listed 3 critical and 3 high. So every package was moved to its latest release within the approved majors, and pinned exactly:

  | Package | Was | Now |
  | --- | --- | --- |
  | `next` | 15.5.7 | 15.5.29 |
  | `react`, `react-dom` | 19.1.2 | 19.1.10 |
  | `next-auth` | 5.0.0-beta.29 | 5.0.0-beta.32 |
  | `pg` | 8.13.1 | 8.23.1 |
  | `playwright` (dev) | 1.49.1 | 1.65.2 |
  | `@axe-core/playwright` (dev) | 4.10.1 | 4.14.1 |

  After the change, `npm install` reports 3 vulnerabilities (1 moderate, 2 high) and no critical ones. `npm audit` cannot run offline here, so the remaining three are not identified; they need a look with network.
- Paths: `package.json`, `package-lock.json`, `vercel.json` (written by the build workspace: Next.js preset and the release ignore command), `ci.json` (project-check additions restored after the workspace rewrote it), `tests/unit/skeleton.test.js`.
- Checked in the sandbox:
  - `npm ci` succeeds from the lockfile.
  - `next build` compiles every route and the middleware. The build script's migration step was skipped, because there is no Postgres here.
  - `next start` with `DEMO_SIGN_IN=1`, probed with curl:
    - `/signin` answers 200 with the demo identities and the email field. `?error=denied` shows "You do not have access".
    - `/tasks`, `/tasks/new`, `/accounts/3` and a form POST without a cookie answer 303 to `/signin`.
    - `/api/session/end?reason=denied` answers 303 to `/signin?error=denied` and clears both session cookie names. `reason=signin` goes to plain `/signin`.
- Still not run here: anything that needs Postgres or browsers (`npm run check:pg`, `npm run check:browser`, the restart check). The proof workflow copy is still not in `.github/workflows/` (OI-018).
- Test result: `node --test` passes, 158 of 158. Two new tests: the lockfile pins every package at the version `package.json` names, with integrity hashes; and `vercel.json` uses the Next.js preset.

## Defect fixes D-002 and D-003 (ISS-009, build run 20261204T075855Z)

Reason: testing (CD-030) found two open major defects on ISS-009, both in the project check on pull request #301 (run 46961567806) and again on #302 (run 46963479206). Details are in `docs/defects.md`.

- D-002 (FR-008, FR-003, AC-014): a disabled Member's next request ended at an `https://` address that the started product does not serve, instead of sign-in with "You do not have access".
- D-003 (FR-003, AC-007): signing in with an email that has no account did not end at sign-in with "You do not have access" and no session.

Cause, as far as the sandbox can show: both refusals end in a redirect whose address was built absolute on the server. The session-end handler built it from the request's address. A refused demo sign-in went through Auth.js, which builds absolute addresses from its own guess of the scheme and host. The redirect the browser follows must not depend on that guess. The sandbox serves plain HTTP with correct addresses even before the fix, and it has no browser, so the exact https address seen in the project check could not be reproduced here.

Fix: every redirect on these refusal paths is now a relative path, so the browser stays on the scheme, host and port it used.

- `src/app/api/session/end/route.js`: answers 303 with `Location: /signin?error=denied` (or `/signin`) as a relative path. It no longer uses `NextResponse.redirect(new URL(..., request.url))`. It still clears both session cookie names and every chunk.
- `src/app/signin/actions.js`: the demo sign-in now refuses an email with no Active account before Auth.js runs, and redirects to `/signin?error=denied` with no session started. Auth.js is called with `redirect: false`. The browser is then sent only `/tasks`, or `/signin?error=denied` when Auth.js reports an error. An absolute address built by Auth.js is never sent.
- `src/auth.js`: `activeAccountForSignIn` is exported, so the action uses the same Active-account rule as the provider. Nothing else changed.
- `src/lib/domain/session.js`: new pure helpers `endSessionRedirect`, `signInDestination`, `isRelativeTarget` and `DENIED_PATH`.
- `tests/unit/session.test.js`: 4 new tests, and the existing session-end source check is updated:
  - The session-end answer is a 303 to a relative path and clears the cookies.
  - The handler never builds its address from the request.
  - Any address Auth.js returns maps to `/tasks` or `/signin?error=denied`, including `https://localhost:4000/signin?error=CredentialsSignin`.
  - The demo action decides the refusal before calling Auth.js and redirects only to relative paths.

Unchanged: Google sign-in and sign-out. Sign-out passed in every browser (AC-008).

Checked in the sandbox with `next build` and `next start`. Postgres is not available here, so a temporary account stand-in replaced `src/lib/server/repository.js` for this probe only; it was restored before the commit. Probed with curl, with and without `X-Forwarded-Proto: https`:

- A no-JavaScript form post of `nobody@example.test` answers 303 to `/signin?error=denied` and sets no cookie.
- Member B signing in answers 303 to `/tasks` (relative) with the session cookie.
- After Member B is disabled, `/tasks` with that cookie gives 307 to `/api/session/end?reason=denied`, then 303 to `/signin?error=denied`. That page shows "You do not have access", and the cookie jar is empty afterwards.
- Member B signing in again is refused with 303 to `/signin?error=denied` and no cookie.

Requirements delivered: FR-003, FR-008 (AC-007, AC-014). The retest of D-002 and D-003 in browsers is the project check, after this build is approved.

- Test result: `node --test` passes, 227 of 227 (4 new).

### Revision 1 of pull request #309 (automatic send-back: Browser verification and Proof checks failed on commit dab000d)

The project check run on commit dab000d (https://github.com/Awannaphasch2016/org-brain/actions/runs/47296240190) passed 16 of 23 scenario runs.

- D-002 is fixed. Member B's next request after the disable now ends at sign-in with "You do not have access" and the cookie removed (SC-002 step 4 checks passed in all four runs).
- Still failing:
  - E2E-SESSION, Chromium, Firefox and WebKit: "You do not have access" is shown and no session starts (AC-007).
  - SC-002, all four runs: Member B signing in again (now Disabled) is refused with "You do not have access" and gets no session.
- Both are a refused demo sign-in, so D-003 was not fixed.

Cause: the refusal was a server-action redirect from `/signin` to `/signin?error=denied`, and with client JavaScript the Next.js client router carries it out. Next.js 15.5's own code shows this:

- `server-action-reducer.js` sets the new address (`canonicalUrl`) first.
- It then rejects the action with a redirect error.
- `RedirectBoundary` catches it and renders `null` for the page until its `router.push` to the same address completes.

So for a moment the address already reads `/signin?error=denied` while the page, and with it the message, is empty. The scenario checks at the moment the address changes. A person would see a blank page and then the message.

The D-002 path is a full page load (GET, then 307, then 303, then the sign-in page) and it passes in every browser. A successful sign-in leaves the sign-in page, so it is not affected.

Fix: demo sign-in no longer uses a server action.

- `src/app/signin/page.js`: the two demo forms (identity buttons and email field) are plain HTML forms, `method="post"`, posting to `/api/auth/demo-signin`. Labels, buttons and field names are unchanged. With or without client JavaScript the browser does an ordinary POST, 303 and full page load, so the address and the message arrive together.
- `src/app/api/auth/demo-signin/route.js` (new, POST only; GET answers 405). It checks, in this order, before Auth.js runs:
  - demo sign-in is enabled (never when `VERCEL_ENV=production`);
  - the POST is same-origin, a guard server actions gave and a plain form POST does not;
  - the email has an Active account.
  
  Any refusal answers 303 to `/signin?error=denied` with no cookie. Otherwise it calls Auth.js `signIn('demo', { redirect: false })` and answers 303 to `/tasks`. The session cookie is added to that response. Every `Location` is a relative path.
  
  The route sits under `/api/auth/*`, which C-005 already makes public as the Auth.js sign-in endpoints. The middleware gate is unchanged. This static route takes precedence over Auth.js's catch-all.
- `src/app/signin/actions.js`: keeps only the Google sign-in server action.
- `src/lib/domain/session.js`: new `sameOriginPost(headers)`. It refuses `Sec-Fetch-Site: cross-site` or `same-site`, an `Origin` of `null`, and an `Origin` whose host differs from the request host.
- `tests/unit/session.test.js`: the action test is replaced by 3 tests:
  - the demo forms are plain POSTs to the public route;
  - the route's checks run in order before Auth.js and answer only relative 303s;
  - only same-origin POSTs are accepted.
- No check or scenario was changed or weakened.

Deviation to note: the architecture's C-006 says forms post to server actions. The demo sign-in forms now post to a route handler under `/api/auth/*`. The reasons are the client-router behaviour above and that the result has to be the same with and without JavaScript (NFR-004). All other forms still post to server actions.

Checked in the sandbox with `next build` and `next start`. A temporary account stand-in replaced `src/lib/server/repository.js` and was restored before the commit. Probed with curl:

- the sign-in page renders both demo forms as `method="post" action="/api/auth/demo-signin"`;
- `nobody@example.test` answers 303 to `/signin?error=denied` with no cookie;
- Member B (Active) answers 303 to `/tasks` with the session cookie, and `/api/auth/session` then shows Member B;
- a POST with `Origin: https://evil.example` is refused with 303 to `/signin?error=denied`;
- GET answers 405;
- after Member B is disabled, `/tasks` with Member B's cookie ends at `/signin?error=denied` with the message, and the cookie is removed;
- Member B signing in again is refused with 303 to `/signin?error=denied` and no cookie.

No browser is available here, so the browser result is shown only by the project check on the new commit.

- Test result: `node --test` passes, 229 of 229.

### Revision 2 of pull request #309 (automatic send-back 2 of 2: Proof checks failed on commit 21db485)

On commit 21db485 only "Proof checks" failed; browser verification is no longer listed as failed. The pull request shows no per-check log for the proof checks, and this sandbox cannot run them (no browsers, no Postgres). So the cause below comes from reading the check code, not from a log.

- Proof checks: `npm run check:pg` and `npm run check:browser` (P-002, P-006, P-007). They failed on both dab000d and 21db485.

Cause found in the browser-check helpers (`tests/checks/browser/lib/browser.js`) and three check files: after clicking a submit button they waited only for `waitForLoadState('load')`.

- With client JavaScript, a server-action form does not load a new document, so that wait returned at once, before the action had finished. The next assertion then read the old page.
- The first test of `auth.check.js` asserts `/tasks` straight after the `before` hook's sign-in.
- SC-001 in `1-scenarios.check.js` reads the status straight after "Save status".
- The same race affected the disable, enable and role steps, and the keyboard walkthrough's "Save status".
- The helpers also assumed port 3000. The project check started the product on port 4000.

Fix (tests only; no assertion was removed or loosened):

- `browser.js`:
  - New `submit(page, button)`. It clicks (or presses Enter), waits for the POST to be answered, then for `load` and network idle. It works the same with and without client JavaScript.
  - `signIn`, `setAccountStatus`, `changeRole`, `setAssignee` and `setStatus` use it. `signIn` then waits until the address leaves plain `/signin` (the task list, or `/signin?error=denied`).
  - `BASE_URL` is `BASE_URL`, else `http://localhost:$PORT`, else port 3000.
- `accounts.check.js`: the two "Create account" validation submits and the "Disable account" submit use `submit`.
- `tasks.check.js`: the "Create task" validation submit uses `submit`, and "Clear filters" waits for `/tasks` before the address is checked.
- `quality.check.js`: the keyboard "Save status" uses `submit` with Enter.

No product code changed in this revision. Unit tests: `node --test` passes, 229 of 229. Whether the proof checks pass is shown only by the project check on the new commit.

### Revision 3 of pull request #309 (gate revision: missing-task and missing-account pages; ISS-010, ISS-011)

Reason from the gate: two browser tests in the proof checks failed.

- `/accounts/999999999` answered 404 but did not show "Back to the account list".
- After a task was deleted, `/tasks/<id>`, `/tasks/<id>/edit` and `/tasks/<id>/delete` answered 404 but did not show "This task no longer exists".

The gate asked for a product fix with the tests unchanged.

Cause (reproduced in the sandbox with `next build` and `next start`, using a temporary in-memory stand-in for the database that was removed before the commit):

- When a page calls `notFound()`, Next.js 15.5 answers 404 with an empty error document (`<html id="__next_error__">`, empty body). The segment's `not-found.js` is only drawn by client JavaScript.
- React's server renderer does not run error boundaries. A one-line `renderToString` test confirms this.
- Both browser tests run with JavaScript turned off, so the page stayed empty.
- The same happened with a minimal page that only calls `notFound()`, with and without a `layout.js`.
- Throwing from `generateMetadata`, or inside a `Suspense` boundary, shows the content but answers 200, so neither works.
- An unknown address (for example `/xyz`) is rendered on the server with 404 by the root `not-found.js`.

Fix: a missing task or account is now answered with the root 404 page, rendered on the server.

- `src/middleware.js`, for a GET or HEAD of `/tasks/<id>`, `/tasks/<id>/edit`, `/tasks/<id>/delete` or `/accounts/<id>` (not `/new`):
  - It asks `/api/session/exists?kind=…&id=…` with the person's own cookies.
  - On 404 it rewrites the request to the unrouted path `/_missing`, with the request header `x-tt-missing: task|account`. Next.js answers that with 404 and the root `not-found.js`.
  - Otherwise, or if the check fails, the request goes on to the page as before.
  - It still imports only `next/server` and the gate rules. The 303 to `/signin` for a request without a session is unchanged and comes first, for every method.
  - Form POSTs (server actions) are not checked, so a save on a task deleted meanwhile still goes to the list with "This task no longer exists" (AC-042).
  - An `x-tt-missing` header sent by a browser is removed.
- `src/app/api/session/exists/route.js` (new, GET):
  - It calls `getActor()` and then the services (`getTask`, `getAccount`).
  - It answers 404 only when the service says NOT_FOUND for this person, and 204 otherwise.
  - A Member asking about an account gets 204, because the account page refuses that Member before any lookup. So nothing about accounts is revealed.
  - It is not a public path.
- `src/app/not-found.js`: for `x-tt-missing: task` it renders `tasks/[id]/not-found.js` ("This task no longer exists", "Back to the task list"). For `account` it renders `accounts/[id]/not-found.js` ("This account does not exist", "Back to the account list"). Otherwise it shows the existing "Page not found".
- `src/lib/domain/session.js`: new plain helpers `missingCheckTarget`, `missingKind` and the three constants. The middleware passes the request to `missingCheckTarget`, which reads the method and path.
- Unchanged: the pages still call `notFound()` if a record vanishes between the check and the render. The segment `not-found.js` files are unchanged and are what the root page shows.
- Tests: no existing test changed. New `tests/unit/missing-pages.test.js` has 7 tests for which requests are checked, the variants and the wiring.

Checked with curl against `next start` and the stand-in, signed in as Admin One:

- `/tasks/999`, `/tasks/999/edit` and `/tasks/999/delete` answer 404 with the heading "This task no longer exists" and the link "Back to the task list".
- `/accounts/999999999` answers 404 with "This account does not exist" and "Back to the account list".
- An existing task at `/tasks/1`, `/edit` and `/delete`, and `/accounts/1`, answer 200 with their pages.
- `/tasks`, `/tasks/new` and `/accounts/new` answer 200.
- `/xyz` answers 404 "Page not found", even with a forged `x-tt-missing` header.
- Without a session, `/tasks/999` still answers 303 to `/signin`.

Cost and deviation:

- Each GET of a task or account page now makes one extra internal request from the middleware to the server.
- The architecture (C-005) describes the middleware as a cookie-name gate only. This existence check, made through the server with the person's own session, is new and is recorded here for the approver.
- On a Vercel preview behind deployment protection, the internal request carries the person's cookies. If it is still refused, the page answers as before: 404, with the content shown by client JavaScript.

Unit tests: `node --test` passes, 236 of 236. The browser result is shown by the proof checks on the new commit.
