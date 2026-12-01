# Feature issues: Task Tracker Lite

- Project id: task-tracker-lite-1675
- Derived from: approved architecture `docs/architecture.md`, merge commit 2f154fe4d070a4dafa7fc2e978b93a5e00f3cb71 (sha256 714037301d5ef8db88866ac343ccdedefc0a12448f2042406a3254ac3cfe23ac), which elaborates the approved SRS (merge commit 2142e86063795377436542369de042fee76e9077) and TOR-001 (merge commit 9d640ab0009b484a3c4eb5465a9464b2de8c4e5d).
- Status: draft for review in the issue-plan pull request.

Order of work: the skeleton first, then the plain-module rules and services that `node --test` proves in the build sandbox, then the Postgres layer, then sign-in, then the screens, then the browser proof. Nothing here adds work the TOR or the architecture excludes (no external access, payments, integrations, analytics, phone apps, self-registration, account deletion, email change, undo or task restore).

Environment settings that are secrets or accounts (OI-014 for release, OI-015 for UAT) and the UAT and production links (OI-012, OI-013) are not issues: they are open items owned by the project owner and due at later gates.

## ISS-001

Title: Application skeleton, scripts and Vercel project settings
Source: C-008
Requirements: NFR-003, NFR-008
Depends: none
Acceptance: The repository has `package.json` with `"type": "module"`, Node 24, the scripts `build` (`node scripts/migrate.js && next build`), `start` (`next start`), `check:pg` and `check:browser` exactly as the architecture states, and Next.js 15, `next-auth` 5 and `pg` pinned in `package-lock.json`; `npm ci` succeeds on a clean checkout and `node --test` passes in a checkout with no `node_modules`; the Vercel project uses the Next.js preset with previews behind deployment protection, and the README records that the product is served only over HTTPS by Vercel (verified on the live deployment by AC-047) and that data recovery relies on Neon standard backups and point-in-time restore of the production branch (NFR-008 inspection).

## ISS-002

Title: Domain rules: validation, permission matrix and messages
Source: C-001
Requirements: FR-001, FR-011, FR-014, FR-015, FR-020, FR-021, FR-027, NFR-002
Depends: ISS-001
Acceptance: Unit tests in `test/unit/` that import no package show that `validateTaskInput` and `validateAccountInput` accept and refuse exactly the bounds of FR-001, FR-011, FR-014 and FR-021 (empty, spaces-only, 101-character name, 201-character title, 5001-character description, invalid email, email lower-cased), that `can()` returns the SRS 7 permission matrix answer for every role, relation and action and has no `deleteAccount` or `changeEmail` action, that `isValidStatus` accepts only the three statuses, and that `messages` holds the exact SRS texts.

## ISS-003

Title: Repository port, error types and in-memory repository
Source: C-004
Requirements: FR-012, FR-013, FR-023, NFR-007
Depends: ISS-001
Acceptance: `lib/repo/memory.js` and `lib/repo/errors.js` implement every port function named in the architecture without packages; unit tests show that `updateTaskIfVersion` and `updateAccountIfVersion` return `null` on a version mismatch and increment `version` on success, that `insertAccount` raises `DuplicateEmailError` for a used email, that `withTransaction` rolls back and retries on a simulated `40P01` or `40001` up to 3 attempts, and that the port has no function that deletes an account or purges tasks.

## ISS-004

Title: Task service: create, list, view, assign, change status, edit and delete
Source: C-002
Requirements: FR-014, FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-021, FR-022, FR-023, FR-024, FR-026, FR-027, NFR-002
Depends: ISS-002, ISS-003
Acceptance: Unit tests against the in-memory repository pass for AC-023, AC-024, AC-026, AC-027, AC-034, AC-035, AC-037, AC-040, AC-041, AC-042, AC-053 and AC-054, and show that `listTasks` orders newest first and applies "assigned to me", status, and both filters together as FR-016 and FR-018 state, that rows and details carry the disabled flag of the assignee, and that every refusal returns the result contract code with nothing changed, in the check order the architecture gives.

## ISS-005

Title: Account service: list, create, rename, change role, disable and re-enable
Source: C-003
Requirements: FR-001, FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-013, NFR-002, NFR-009
Depends: ISS-002, ISS-003
Acceptance: Unit tests against the in-memory repository pass for AC-002, AC-003, AC-017, AC-019, AC-020, AC-021, AC-051 and AC-052, and show that `listAccounts` orders by lower-cased display name (AC-010 order), that a `DuplicateEmailError` becomes a `VALIDATION` result on the email field, that disabling sets `sessions_valid_after`, and that after 3 failed transaction attempts the result is `STALE` with nothing changed.

## ISS-006

Title: Database schema and migration runner
Source: C-007
Requirements: FR-025, FR-012, NFR-007
Depends: ISS-001
Acceptance: `scripts/migrate.js` on `DATABASE_URL_UNPOOLED` creates `accounts`, `tasks`, `account_changes` and `schema_migrations` with the columns, check constraints, unique index on `accounts.email` and indexes the architecture's Data section lists; it holds `pg_advisory_lock` while migrating, applies each file once in its own transaction, and a second run against the same database applies nothing; no migration issues a delete on `accounts`.

## ISS-007

Title: First Administrator and demo account seed
Source: C-007
Requirements: FR-002, FR-028
Depends: ISS-002, ISS-006
Acceptance: Unit tests of `lib/domain/seedPlan.js` show that with `VERCEL_ENV=production` and no accounts the plan creates one Active Administrator from `FIRST_ADMIN_EMAIL` and `FIRST_ADMIN_NAME` after `validateAccountInput`, that a missing or invalid variable fails with a message naming the variable and the rule and inserts nothing, that the variables are ignored once any account exists, that the demo seed (Admin One, Member A, Member B) is planned only when `VERCEL_ENV=preview` or `DEMO_SIGN_IN=1` without `VERCEL_ENV=production`, and never in production; the build against a Postgres with `DEMO_SIGN_IN=1` inserts the three demo accounts with one `created` record each, and a second build inserts nothing and leaves changed demo accounts unchanged (AC-004 is then checked in UAT).

## ISS-008

Title: Postgres repository with row locks and retries
Source: C-004
Requirements: FR-010, FR-013, FR-023, FR-025, NFR-007, NFR-009
Depends: ISS-003, ISS-005, ISS-006
Acceptance: `lib/repo/pg.js` implements the same port on a `Pool` over `DATABASE_URL`; `npm run check:pg` against a migrated Postgres passes the same port tests as the in-memory repository, maps SQLSTATE `23505` on the email index to `DuplicateEmailError`, retries `40P01` and `40001`, writes each account change record in the same transaction as the change, and passes `checks/pg/last-admin.check.js` (P-002): 20 runs of two Administrators disabling each other at once, each ending with exactly one success, one `LAST_ADMIN` and one Active Administrator.

## ISS-009

Title: Sign-in, session gate and sign-out
Source: C-005
Requirements: FR-003, FR-004, FR-005, FR-007, FR-008, FR-009, FR-028, NFR-001
Depends: ISS-007, ISS-008
Acceptance: `auth.js`, `middleware.js`, `lib/server/actor.js` and `/api/session/end` behave as the architecture states; `checks/browser/auth.check.js` (P-007) under `npm run start` with `DEMO_SIGN_IN=1` signs in Admin One and Member A, refuses an unknown email and a Disabled account with "You do not have access" and no session (AC-007), ends a disabled Member's next request at `/signin?error=denied` with the cookie removed (AC-014), refuses a replayed pre-disable cookie after re-enabling with plain `/signin` (FR-009), applies a role change at the next request (AC-013), redirects every unsigned request including a form POST with 303 and carries nothing out (AC-009, AC-045), and signs out (AC-008); the demo provider is never registered when `VERCEL_ENV=production`, and the Google provider is registered only when `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` are set (Google sign-in itself is proved on production under P-003 and AC-005).

## ISS-010

Title: Task screens and task server actions
Source: C-006
Requirements: FR-014, FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-021, FR-022, FR-024, FR-026, FR-027
Depends: ISS-004, ISS-009
Acceptance: In a browser against the started product, AC-022, AC-025, AC-028, AC-029, AC-030, AC-031, AC-032, AC-033, AC-036, AC-038, AC-039 and AC-044 pass; each service result is shown as the architecture's result table says (field messages linked by `aria-describedby` with entered values kept, refusal texts, stale version shown, "This task no longer exists" on the list after a save or delete on a deleted task); `/tasks/[id]`, `/tasks/[id]/edit` and `/tasks/[id]/delete` for a missing task answer 404 with only that message and a link to the list; every form works without client JavaScript.

## ISS-011

Title: Account screens and account server actions
Source: C-006
Requirements: FR-001, FR-006, FR-007, FR-008, FR-009, FR-011, FR-012, FR-013, FR-027
Depends: ISS-005, ISS-009
Acceptance: In a browser against the started product, AC-001, AC-010, AC-011, AC-012, AC-015 and AC-018 pass; the account details show the sign-in email read-only and offer no delete action; a Member opening `/accounts` or `/accounts/[id]` sees "You are not allowed to do this" and no account data; `LAST_ADMIN` and `STALE` results show their SRS texts with nothing changed; an unknown account id answers 404 with a link to the account list.

## ISS-012

Title: Browser proof workflow: walkthroughs, accessibility, widths and browsers
Source: C-006
Requirements: NFR-004, NFR-005, NFR-006
Depends: ISS-010, ISS-011
Acceptance: `.github/workflows/checks.yml` runs on every pull request and on demand on `ubuntu-latest` with a `postgres:16` service, Node 24, `npm ci`, Playwright browsers, `npm run build` with `DEMO_SIGN_IN=1`, `npm run check:pg`, `npm run start` and `npm run check:browser`, with no repository secrets and no Neon or Vercel access, and passes; `npm run check:browser` walks SC-001 and SC-002 and finds no WCAG 2.1 A or AA failure with `@axe-core/playwright` on the task list, task details, create and edit forms, account list and account forms, completes SC-001 by keyboard only, and finds no sideways scrolling at 1280 px and 390 px in Chromium, Firefox and WebKit (AC-048, AC-049, AC-050; AC-055 is the person's review in UAT).
