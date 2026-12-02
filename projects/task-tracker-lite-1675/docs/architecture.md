# Architecture: Task Tracker Lite

# Introduction

Architecture structure: 2

SRS baseline: 36e816fa7017835b2d758ab5c4b72ca0da355e9fa2dc7a442efa8f685920338d

- Project id: task-tracker-lite-1675
- Elaborates: approved SRS `docs/srs.md`, merge commit 2142e86063795377436542369de042fee76e9077 (sha256 above), derived from TOR-001 merge commit 9d640ab0009b484a3c4eb5465a9464b2de8c4e5d.
- Decisions: open-items register `open-items.md` (OI-005 to OI-011 resolved) and the technology decisions recorded below, all by the project owner (Slack U0CFRUV378D).
- Status: draft for verification and approval.

Task Tracker Lite is an internal web application in which Members and Administrators sign in, create, assign, view, update and delete tasks, and Administrators manage accounts (SRS sections 2 to 7). This document says how it is built: a Next.js application on Node 24, hosted on Vercel, storing its data in Neon Postgres, with production sign-in through Google via Auth.js and, on previews and in the project check, named demo identities.

Layering principle: every rule the SRS states (validation, permission matrix, stale-change detection, last-Administrator protection, refusal messages) lives in plain JavaScript modules (ES modules, no packages) that `node --test` loads in the build sandbox, which has no network. Next.js, Auth.js and the `pg` driver form a thin layer around those modules.

# Constraints

| Constraint | Source |
| --- | --- |
| Internal team only; no access for anyone outside the team; no customer access | TOR 3.2, TOR 5.1, SRS 3 |
| Browser interface only; no phone apps | TOR 3.2, SRS 14 |
| No connection to other task or project tools | TOR 3.2, SRS 8 |
| No reports, charts or statistics beyond the task list and its filters | TOR 3.2 |
| No self-registration, no account deletion, no sign-in email change, no undo feature, no account change record screen, no task restore | SRS 3 (EL-001, EL-003, EL-004, EL-005) |
| Runtime Node 24; storage Neon Postgres in Singapore; UAT on a Vercel preview with named demo identities behind deployment protection; release on Vercel production | OI-005, OI-006, OI-008, OI-009, OI-010, OI-011 |
| Production sign-in confirms identities by email | SRS 14, OI-007 |
| The product creates no database; it reads `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct) set by ISO Workflows; migrations use `DATABASE_URL_UNPOOLED` | Storage decision (OI-006) |
| The build sandbox has no network and runs `node --test`; unit tests must need no packages | Architecture ground truth, structure 2 |
| The project check on GitHub installs packages, runs the build command against a Postgres, starts the product and walks SC-001 and SC-002 in real browsers | Architecture ground truth, structure 2 |
| Current Chrome, Edge, Firefox and Safari; 1280 px and 390 px widths without sideways scrolling; WCAG 2.1 AA | NFR-004, NFR-005, NFR-006 |

# Components

### C-001 Domain rules

Source: FR-014, FR-001, FR-027, NFR-002

Responsibility: pure functions with no I/O that decide every rule of the SRS. Files: `lib/domain/validation.js`, `lib/domain/permissions.js`, `lib/domain/messages.js`.

- `validateTaskInput({title, description})`: trims the title; title 1 to 200 characters; description 0 to 5000 characters; returns `{ok, value}` or `{ok:false, errors:{title?, description?}}` naming the rule (FR-014, FR-021).
- `validateAccountInput({email, displayName, role})`: email required and of valid form (`local@domain.tld`, no spaces, lower-cased for storage and comparison); display name trimmed, 1 to 100 characters; role `member` or `administrator` (FR-001, FR-011). Uniqueness of the email is checked by C-004 against storage.
- `can(actor, action, task?)`: implements the permission matrix of SRS 7 exactly: `viewTasks`, `createTask` for every Active actor; `assignTask` for an Administrator or the task's creator or current assignee; `changeStatus` for an Administrator or the task's creator or assignee; `editTask` for an Administrator or the task's creator; `deleteTask`, `viewAccounts`, `createAccount`, `renameAccount`, `changeRole`, `disableAccount`, `enableAccount` for Administrators only. There is no `deleteAccount` or `changeEmail` action (FR-012).
- `isValidStatus(s)`: `todo`, `in_progress`, `done`; any status may change to any other (FR-020).
- `messages`: the exact SRS texts: "You do not have access", "You are not allowed to do this", "This person's account is disabled", "There must be at least one active Administrator", "This task was changed by someone else", "This account was changed by someone else", "This task no longer exists", "No tasks yet", "No tasks match this filter", "(disabled)".

### C-002 Task service

Source: FR-014, FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-021, FR-022, FR-023, FR-024, FR-026

Responsibility: carries out every task operation for a given actor: checks permission (C-001), validates (C-001), and reads or writes through the repository port (C-004) in one transaction. File: `lib/services/tasks.js`. Plain module; receives the repository as a parameter, so unit tests pass the in-memory repository.

- `listTasks(actor, {mine, status})`: every task, newest created first (created time descending, then id descending); `mine` keeps tasks whose assignee is the actor; `status` keeps one status; both together keep tasks matching both (FR-016, FR-018). Each row carries title, assignee display name or "Unassigned", assignee disabled flag, status.
- `getTask(actor, id)`: details with creator and assignee names, disabled flags, created and last-updated times, and `version` (FR-019, FR-026); `NOT_FOUND` when absent.
- `createTask(actor, {title, description, assigneeId?})`: status `todo`, creator = actor, times set by the database, `version` 1 (FR-014); an assignee given at creation follows the assign rules (FR-015).
- `editTask(actor, id, version, {title, description})` (FR-021), `assignTask(actor, id, version, assigneeId|null)` (FR-015), `changeStatus(actor, id, version, status)` (FR-020): order of checks: task exists (else `NOT_FOUND`, FR-024), permission (else `FORBIDDEN`, FR-027), validation (else `VALIDATION`), for assign the new assignee is Active (else `ASSIGNEE_DISABLED`, FR-015), then a conditional update on `version` (else `STALE` with the current task, FR-023). A successful change increments `version` and sets the last-updated time.
- `deleteTask(actor, id)`: Administrator only (else `FORBIDDEN`); deletes the row permanently (FR-022); when no row was deleted (the task was already deleted) returns `NOT_FOUND`. Confirmation is a UI step in C-006; the service is only called after confirmation.
- `listAssignableAccounts(actor)`: Active accounts only (FR-015).

### C-003 Account service

Source: FR-001, FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-013, NFR-009

Responsibility: carries out every account operation for an Administrator actor and writes the account change record. File: `lib/services/accounts.js`. Plain module; repository passed in.

- `listAccounts(actor)`: Administrators only; every account, Active and Disabled, with display name, sign-in email, role and status, ordered by lower-cased display name then id (FR-006).
- `createAccount(actor, input)`: validation (C-001), email not already used (else `VALIDATION` on the email field: "This email already belongs to another account"), inserts an Active account with `version` 1 and an account change record `created` (FR-001, NFR-009). When two creations race past the check, the database unique index on `accounts.email` rejects the second; the repository raises `DuplicateEmailError` (defined in the plain module `lib/repo/errors.js`, raised by both repository implementations; the `pg` one on SQLSTATE `23505` for that index) and the service returns the same `VALIDATION` result on the email field, never an unhandled error.
- `renameAccount(actor, id, version, displayName)` (FR-011), `changeRole(actor, id, version, role)` (FR-007), `disableAccount(actor, id, version)` (FR-008), `enableAccount(actor, id, version)` (FR-009): permission, validation, then in one transaction:
  1. Lock, in one statement and in id order, the target row together with every Active Administrator row: `SELECT ... FROM accounts WHERE id = $target OR (role = 'administrator' AND status = 'active') ORDER BY id FOR UPDATE` (repository `lockTargetAndActiveAdministrators(id)`). Every account change takes its locks in the same id order, so two changes cannot wait on each other in a cycle. Under READ COMMITTED, a row changed by a transaction this one waited for is re-checked against the condition after the wait, so the returned Active Administrator set is the committed one.
  2. Target missing: `NOT_FOUND`. Target `version` differs from the form's: `STALE` with the current account (FR-013).
  3. Last-Administrator rule: for a disable, or a change to Member, of an account that is in the locked Active Administrator set, refuse with `LAST_ADMIN` when that set has only one row (FR-010).
  4. Update, increment `version`; for a disable also set `sessions_valid_after = now()` (C-005, FR-008); write an account change record for role change, disable and re-enable (NFR-009).
  If Postgres still reports a deadlock (`40P01`) or serialization failure (`40001`), the repository rolls back and `withTransaction` runs the whole function again, up to 3 attempts; the retry re-reads the account, so it ends as `STALE`, `LAST_ADMIN` or success. After 3 failed attempts the service returns `STALE` with the current account, so the person sees "This account was changed by someone else" and nothing changed.
  Role and display-name changes are allowed on Disabled accounts and take effect for the person when re-enabled (FR-007, FR-009, FR-011).
- No delete or email-change function exists (FR-012).

### C-004 Repository

Source: FR-025, NFR-007

Responsibility: the only code that touches stored data. A port with two implementations:

- `lib/repo/memory.js`: plain-module in-memory implementation used by unit tests (no packages).
- `lib/repo/pg.js`: Postgres implementation using the `pg` package, a `Pool` on `DATABASE_URL` (pooled). Imported only by the server layer (C-005, C-006), never by C-001 to C-003 or the unit tests.

Port: `withTransaction(fn)` where `fn(tx)` receives `findTask(id)`, `listTasks(filter)`, `insertTask(row)`, `updateTaskIfVersion(id, version, changes)` (returns the updated row or `null`), `deleteTask(id)` (returns whether a row was deleted), `findAccountById(id, {share})`, `findAccountByEmail(email)`, `listAccounts()`, `listActiveAccounts()`, `lockTargetAndActiveAdministrators(id)`, `insertAccount(row)` (raises `DuplicateEmailError`), `updateAccountIfVersion(id, version, changes)`, `insertAccountChange(row)`. `withTransaction` retries the function on `40P01` and `40001`, up to 3 attempts (C-003). The assignee check in C-002 reads the new assignee with `FOR SHARE` in the same transaction, so a concurrent disable cannot slip between check and update. Data persists in Postgres between sessions and restarts (FR-025). No code deletes accounts or purges tasks; the only delete is `deleteTask` called by an Administrator's confirmed deletion (NFR-007).

### C-005 Sign-in and session gate

Source: FR-003, FR-004, FR-005, FR-007, FR-008, FR-009, FR-028, NFR-001

Responsibility: who the actor is on every request. Files: `auth.js` (Auth.js configuration, Node.js runtime only), `middleware.js` (Edge runtime), `lib/server/actor.js`, `app/api/session/end/route.js`. Framework versions: Next.js 15 and `next-auth` 5, both pinned in `package-lock.json`.

- Production: Auth.js Google provider, registered when `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` are set (they are required on Vercel production, OI-014).
- Google flow: The `signIn` callback accepts only a Google profile with `email_verified` true whose lower-cased email matches an Active account (C-004); otherwise it redirects to `/signin?error=denied`, which shows "You do not have access", and no session is created (FR-003).
- Demo sign-in: an Auth.js Credentials provider `demo` that takes an email. The sign-in page offers only the three named demo identities (Admin One, Member A, Member B) as buttons and one free email field, so a newly created account (AC-001), a Disabled account or an address with no account (AC-007) can be tried; it never lists other accounts or their emails before sign-in (SRS 11 privacy, NFR-001, FR-006). It is registered only when `VERCEL_ENV` is `preview`, or `DEMO_SIGN_IN` is `1` and `VERCEL_ENV` is not `production`. When `VERCEL_ENV` is `production` it is never registered, whatever other variables say. The same Active-account check applies (FR-003, FR-028, OI-009).
- Session: Auth.js JWT session cookie (HTTP-only, SameSite=Lax, Secure on HTTPS) holding the email and `signedInAt`, a claim the `jwt` callback sets once at sign-in and never refreshes. `signedInAt` is the database clock: the sign-in account lookup (`SELECT ..., now()::text AS signed_in_at FROM accounts WHERE email = $1`) returns Postgres `now()` with microseconds, and that text is stored unchanged. `sessions_valid_after` is set by the same database clock (`now()` in the disable transaction), so no Vercel-function clock is ever compared with a database time; Auth.js default expiry of 30 days is the product's expiry (FR-005, OI-007). Signing in requires `AUTH_SECRET`; outside Vercel (the project check) Auth.js also needs `AUTH_TRUST_HOST=true` (see Interfaces).
- `middleware.js` runs in the Edge runtime and imports only `next/server`; it never imports `auth.js`, `lib/server/*` or `lib/repo/pg.js`. Every path except `/signin`, `/api/auth/*`, `/api/session/end` and static assets requires that a request carry an Auth.js session cookie by name: `__Secure-authjs.session-token` (HTTPS) or `authjs.session-token` (plain HTTP, as in the project check), including their chunked forms ending `.0`. Without one the request is redirected to `/signin` with HTTP status 303 for every method, so a form POST after sign-out or expiry becomes a GET of `/signin` and is never re-posted; nothing is carried out (NFR-001, FR-005). Middleware does not verify the cookie; `getActor()` does.
- `getActor()`: Node.js runtime; called first by every page and every server action. Calls Auth.js `auth()` to verify and decode the session, then loads the account from C-004 on every request. No valid session (missing, expired, or not verifiable): redirect to `/signin` (NFR-001, FR-005; unsaved input is lost). The account lookup compares in SQL: `sessions_valid_after IS NOT NULL AND sessions_valid_after >= $signedInAt::timestamptz` means the session is no longer valid (a tie counts as invalid). Account missing or Disabled: nothing is carried out and the person is redirected to `/api/session/end?reason=denied` (FR-008, FR-003). Account Active but the session is no longer valid (it was signed in before a disable and the account has since been re-enabled): nothing is carried out and the person is redirected to `/api/session/end?reason=signin`, which ends at `/signin` without any refusal message, because the person has access and only needs to sign in again (FR-009). Otherwise returns `{id, email, displayName, role}` read fresh, so a role change applies from the next request (FR-007).
- `/api/session/end` (route handler, GET): deletes both session cookie names (and chunks), then redirects with 303 to `/signin?error=denied` (shows "You do not have access") when `reason=denied`, or to plain `/signin` when `reason=signin` or no reason is given. Pages cannot change cookies during render, so the cookie is cleared here. Even if a person never reaches this handler while Disabled, the session still cannot work again after re-enabling: disabling sets `sessions_valid_after`, and every session signed in before it is refused by `getActor()`. The person signs in again after re-enabling (FR-008, FR-009).
- Sign-out: a server action calling Auth.js `signOut`, then `/signin` (FR-004).

### C-006 Web interface

Source: FR-016, FR-017, FR-018, FR-019, FR-022, FR-026, FR-027, NFR-004, NFR-005, NFR-006

Responsibility: the screens and the server actions. Next.js App Router, server-rendered pages, HTML forms posting to server actions so every function works without client JavaScript. Each server action: `getActor()` (C-005), call the service (C-002 or C-003) with the `pg` repository, then map the result:

| Result | What the person sees |
| --- | --- |
| `ok` | Redirect to the updated page |
| `VALIDATION` | Form re-shown with the entered values and a message next to each failing field, linked by `aria-describedby`, nothing saved |
| `FORBIDDEN` | "You are not allowed to do this", nothing changed (FR-027) |
| `ASSIGNEE_DISABLED` | "This person's account is disabled", nothing changed |
| `LAST_ADMIN` | "There must be at least one active Administrator", nothing changed |
| `STALE` | "This task was changed by someone else" or "This account was changed by someone else", with the current version shown in the form |
| `NOT_FOUND` (task, on a save or a delete) | Redirect to `/tasks?notice=task-gone`; the task list shows "This task no longer exists" above the list (FR-024) |
| `NOT_FOUND` (account) | Redirect to `/accounts` |

Pages `/tasks/[id]`, `/tasks/[id]/edit` and `/tasks/[id]/delete` for a task that does not exist (never existed or deleted) respond with HTTP status 404 and show only "This task no longer exists" and a link to the task list; no task data is shown (FR-022, AC-038, FR-024). `/accounts/[id]` for an unknown id responds 404 with a link to the account list.

Pages render `FORBIDDEN` the same way, so a Member opening `/accounts` sees the refusal and no account data (FR-006). Pages for tasks show "(disabled)" after a Disabled assignee's name (FR-026). Delete is a separate confirmation page `/tasks/[id]/delete` with Delete and Cancel; Cancel returns to the task unchanged (FR-022). Styling is plain CSS with a single-column layout below 640 px, no fixed widths above 390 px, visible focus, labels on every control, headings in order, and colour contrast of at least 4.5:1 (NFR-005, NFR-006). No browser-specific APIs are used (NFR-004).

### C-007 Migrations and seed

Source: FR-002, FR-028, FR-025

Responsibility: creates and evolves the schema and the initial accounts, run by the build command. File: `scripts/migrate.js` (uses `pg` and `DATABASE_URL_UNPOOLED`) with SQL files in `migrations/NNN-name.sql`; the decision of what to seed is a plain function `lib/domain/seedPlan.js` that unit tests cover.

- Takes `pg_advisory_lock` on the direct connection so two builds cannot migrate at once; applies each SQL file not yet in `schema_migrations`, each in its own transaction; releases the lock.
- First Administrator (FR-002): when `VERCEL_ENV` is `production` and the `accounts` table is empty, `FIRST_ADMIN_EMAIL`, `FIRST_ADMIN_NAME` and role Administrator are passed through `validateAccountInput` (C-001): the email is lower-cased and must be of valid form, the name is trimmed and must be 1 to 100 characters. If `FIRST_ADMIN_EMAIL` or `FIRST_ADMIN_NAME` is unset or fails a rule, the build fails with a message naming the variable and the rule, for example "FIRST_ADMIN_NAME must be 1 to 100 characters", and nothing is inserted. Otherwise it inserts the Active Administrator and an account change record `created` with no actor (set up at deployment). When the table is not empty the variables are ignored.
- Demo seed (FR-028): when demo sign-in is enabled (same rule as C-005), inserts "Admin One" (`admin.one@demo.test`, Administrator), "Member A" (`member.a@demo.test`) and "Member B" (`member.b@demo.test`), Members, each with `ON CONFLICT (email) DO NOTHING`, so changes made in UAT survive later builds. For each account actually inserted it writes an account change record `created` with no actor; an account that already existed gets no record. Never in production.

### C-008 Hosting and environment configuration

Source: NFR-003, NFR-008

Responsibility: deployment settings, no product code. Vercel project with Next.js preset; Vercel serves only HTTPS and redirects plain HTTP to HTTPS (NFR-003). Previews are behind Vercel deployment protection (OI-009). Data recovery relies on Neon's standard backups and point-in-time restore of the production branch (NFR-008). Environment variables are listed under Interfaces.

# Interfaces

## Web routes (C-005, C-006)

| Route | Method | Who | Purpose |
| --- | --- | --- | --- |
| `/signin` | GET | anyone | Google button (production) or demo sign-in form (when enabled); with `?error=denied` shows "You do not have access" |
| `/api/auth/*` | GET, POST | anyone | Auth.js endpoints (callback, sign-in, sign-out) |
| `/api/session/end?reason=denied\|signin` | GET | anyone | Route handler: clears the session cookies, redirects to `/signin?error=denied` or `/signin` (C-005) |
| `/` | GET | signed in | Redirects to `/tasks` |
| `/tasks?mine=1&status=todo\|in_progress\|done` | GET | signed in | Task list with filters; empty states "No tasks yet" with a link to `/tasks/new`, and "No tasks match this filter" with a link to `/tasks` that clears filters |
| `/tasks/new` | GET | signed in | Create form with optional assignee (Active accounts only) |
| `/tasks/[id]` | GET | signed in | Details, with assign and status forms where permitted; 404 "This task no longer exists" when absent |
| `/tasks/[id]/edit` | GET | signed in | Edit title and description; 404 as above when absent |
| `/tasks/[id]/delete` | GET | Administrator | Delete confirmation; 404 as above when absent |
| `/accounts` | GET | Administrator | Account list, link to create |
| `/accounts/new` | GET | Administrator | Create account form |
| `/accounts/[id]` | GET | Administrator | Edit display name, role; disable or re-enable; email shown read-only |

## Server actions (C-006 to C-002, C-003)

Every action takes form fields, calls `getActor()` first, and passes the hidden `version` the form was rendered with.

| Action | Fields | Service call |
| --- | --- | --- |
| `createTask` | title, description, assigneeId | `tasks.createTask` |
| `editTask` | id, version, title, description | `tasks.editTask` |
| `assignTask` | id, version, assigneeId (empty = Unassigned) | `tasks.assignTask` |
| `changeStatus` | id, version, status | `tasks.changeStatus` |
| `deleteTask` | id | `tasks.deleteTask` |
| `createAccount` | email, displayName, role | `accounts.createAccount` |
| `renameAccount` | id, version, displayName | `accounts.renameAccount` |
| `changeRole` | id, version, role | `accounts.changeRole` |
| `disableAccount` / `enableAccount` | id, version | `accounts.disableAccount` / `accounts.enableAccount` |
| `signOut` | none | Auth.js `signOut` |

Server actions are reachable by direct POST, so each service checks permission itself; the screens hiding a control is never the only check (NFR-002).

## Service result contract (C-002, C-003)

Every service function returns `{ ok: true, value }` or `{ ok: false, code, message, errors?, current? }` with `code` one of `VALIDATION`, `FORBIDDEN`, `NOT_FOUND`, `ASSIGNEE_DISABLED`, `LAST_ADMIN`, `STALE`; `message` is the SRS text from C-001; `errors` maps field names to rule messages; `current` is the current task or account for `STALE`. Services never throw for an expected refusal.

## Environment variables (C-004, C-005, C-007, C-008)

| Variable | Set by | Where | Used by |
| --- | --- | --- | --- |
| `DATABASE_URL` | ISO Workflows | Vercel production and preview; the project check | C-004 |
| `DATABASE_URL_UNPOOLED` | ISO Workflows | Vercel production and preview; the project check | C-007 |
| `AUTH_SECRET` | Project owner | Vercel production and preview | C-005 |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Project owner (Google OAuth client) | Vercel production | C-005 |
| `FIRST_ADMIN_EMAIL`, `FIRST_ADMIN_NAME` | Project owner | Vercel production | C-007 |
| `DEMO_SIGN_IN=1` | Project check (`ci.json`) | The project check only | C-005, C-007 |
| `AUTH_TRUST_HOST=true` | Project check (`ci.json`) | The project check only (on Vercel, Auth.js trusts the host by detecting `VERCEL`) | C-005 |
| `AUTH_SECRET` for the check | Project check (`ci.json`), a fixed test-only value | The project check only | C-005 |
| `VERCEL_ENV` | Vercel | Vercel builds and runtime | C-005, C-007 |

# Data

Postgres schema (C-004, C-007). Times are `timestamptz` set by the database (`now()`).

### accounts

| Column | Type | Rule |
| --- | --- | --- |
| id | bigint identity | primary key |
| email | text | not null; stored lower-cased; unique; never updated (FR-011) |
| display_name | text | not null; 1 to 100 characters after trimming |
| role | text | `member` or `administrator` (check constraint) |
| status | text | `active` or `disabled` (check constraint) |
| version | integer | starts at 1, incremented on every change (FR-013) |
| sessions_valid_after | timestamptz | null; set to `now()` when the account is disabled; sessions signed in before it are refused (C-005, FR-008) |
| created_at, updated_at | timestamptz | set by the database |

Unique index on `email`. No delete is ever issued on `accounts` (FR-012, NFR-007).

### tasks

| Column | Type | Rule |
| --- | --- | --- |
| id | bigint identity | primary key |
| title | text | not null; 1 to 200 characters after trimming |
| description | text | not null, default empty; up to 5000 characters |
| status | text | `todo`, `in_progress`, `done` (check constraint); default `todo` |
| creator_id | bigint | not null, references `accounts(id)` |
| assignee_id | bigint | null means Unassigned; references `accounts(id)` |
| version | integer | starts at 1, incremented on every change (FR-023) |
| created_at, updated_at | timestamptz | set by the database |

Index on `(created_at desc, id desc)` for the list; index on `assignee_id`. A deleted task row is removed permanently (FR-022).

### account_changes

| Column | Type | Rule |
| --- | --- | --- |
| id | bigint identity | primary key |
| actor_account_id | bigint | the Administrator who made the change; null only for accounts created by the build step (C-007), that is the first production Administrator and the demo seed accounts; `detail` then says which: `{"source": "first-admin"}` or `{"source": "demo-seed"}` |
| target_account_id | bigint | not null, references `accounts(id)` |
| change | text | `created`, `role_changed`, `disabled`, `enabled` |
| detail | jsonb | for `role_changed`: `{from, to}`; for build-step `created` records: `{source}` as above; otherwise empty |
| changed_at | timestamptz | set by the database |

Written in the same transaction as the change it records (NFR-009). No screen reads it.

### schema_migrations

`name text primary key, applied_at timestamptz` (C-007).

Personal data is limited to `email` and `display_name` (SRS 11, privacy). Data lives in the Neon production branch for production and the Neon preview branch for UAT and other previews.

# Decisions and deferrals

### Technology decisions

| Decision | Choice | Decided by |
| --- | --- | --- |
| Runtime | Node.js 24 | U0CFRUV378D 2026-12-01 (OI-005, TEL-001) |
| Framework | Next.js 15 (App Router) with Auth.js (`next-auth` 5) and the `pg` driver; exact versions pinned in `package-lock.json`; product logic in plain ES modules without packages | U0CFRUV378D 2026-12-01 |
| Storage | Neon Postgres in Singapore, in a Neon project ISO Workflows creates when the feature-issue plan is approved: production branch for production; preview branch, copied from it, for the build, test and UAT previews. ISO Workflows sets `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct) on the Vercel project; the product creates no database and runs migrations and advisory locks on `DATABASE_URL_UNPOOLED` | U0CFRUV378D 2026-12-01 (OI-006, TEL-001) |
| Production sign-in | Google sign-in via Auth.js; verified Google email matched to an Active account; Auth.js default 30-day session expiry; first Administrator created by the production build from `FIRST_ADMIN_EMAIL`/`FIRST_ADMIN_NAME` only when no account exists | U0CFRUV378D 2026-12-01 (OI-007) |
| UAT hosting | Vercel preview deployment | U0CFRUV378D 2026-12-01 (OI-008, TEL-001) |
| UAT sign-in | Named demo identities (seeded: Admin One, Member A, Member B) behind Vercel deployment protection; demo sign-in on when `VERCEL_ENV=preview` or, for the project check, `DEMO_SIGN_IN=1`; never when `VERCEL_ENV=production` | U0CFRUV378D 2026-12-01 (OI-009, OI-011) |
| Release hosting | Vercel production deployment | U0CFRUV378D 2026-12-01 (OI-010, TEL-001) |
| Install command | `npm ci` | U0CFRUV378D 2026-12-01 |
| Build command | `npm run build` | U0CFRUV378D 2026-12-01 |
| Start command | `npm run start` | U0CFRUV378D 2026-12-01 |
| Test command | `node --test` | U0CFRUV378D 2026-12-01 |

Test layout. The unit tests live in `test/unit/*.test.js` and import only C-001, C-002, C-003, the in-memory repository (C-004), `lib/repo/errors.js` and `lib/domain/seedPlan.js`; they import no package, so `node --test` runs them in the build sandbox. Every test that needs a package, a database or a browser lives under `checks/` with names ending `.check.js` (`checks/pg/*.check.js` for P-002, `checks/browser/*.check.js` for P-006 and P-007); no default `node --test` pattern matches them (no `test` directory, no `test`/`.test`/`-test`/`_test` in the name), so the sandbox run never loads them. They run with `npm run check:pg` (`node --test "checks/pg/*.check.js"`, needs `DATABASE_URL` and a migrated Postgres) and `npm run check:browser` (`node --test "checks/browser/*.check.js"`, Playwright and `@axe-core/playwright` against the started product at `http://localhost:3000`). Nothing else in the repository uses those names.

Proof workflow (decided by U0CFRUV378D 2026-12-01). Because neither the build sandbox nor the standard project check runs these two scripts, the repository has its own GitHub Actions workflow `.github/workflows/checks.yml`, run automatically on every pull request and on demand (`workflow_dispatch`) on a GitHub-hosted `ubuntu-latest` runner, which has network. Steps: a `postgres:16` service container; Node 24; `npm ci`; `npx playwright install --with-deps chromium firefox webkit`; `npm run build` with `DATABASE_URL` and `DATABASE_URL_UNPOOLED` pointing at the service and `DEMO_SIGN_IN=1` (migrates and seeds); `npm run check:pg`; `npm run start` in the background with `DEMO_SIGN_IN=1`, `AUTH_TRUST_HOST=true` and a test-only `AUTH_SECRET`, waiting until `http://localhost:3000/signin` answers; `npm run check:browser`. It needs no repository secrets and never touches Neon or Vercel. Nobody runs it by hand; the testing phase links the run for the tested commit in `docs/test-report.md`.

`package.json` sets `"type": "module"` and the scripts `"build": "node scripts/migrate.js && next build"`, `"start": "next start"` (port from `PORT`, default 3000), `"check:pg"` and `"check:browser"`. The project check sets `DEMO_SIGN_IN=1`, `AUTH_TRUST_HOST=true` and a test-only `AUTH_SECRET`, with its own Postgres URLs.

OI-007 in the register records the demo sign-in decision including the later permission for the project check (`DEMO_SIGN_IN=1`), never in production (U0CFRUV378D 2026-12-01).

### Other decisions

- Demo sign-in in the project check (decided by U0CFRUV378D 2026-12-01): demo seed and demo sign-in are on when `VERCEL_ENV=preview` or `DEMO_SIGN_IN=1`, and always off when `VERCEL_ENV=production`.
- Edges of the sign-in decision (confirmed by U0CFRUV378D 2026-12-01): an empty production database without `FIRST_ADMIN_EMAIL` fails the build; after the first account exists the variable is ignored; the demo seed never overwrites changed demo accounts. A Disabled person mid-session loses the request and the session at the next request (FR-008); a role change applies at the next request (FR-007); the first Administrator, once created, is managed in the application like any other account.
- Where the proof scripts run (decided by U0CFRUV378D 2026-12-01): `npm run check:pg` and `npm run check:browser` run in an extra repository GitHub Actions workflow `.github/workflows/checks.yml` on every pull request, as described above; the test report links its log.
- Undoing a change is done by making another change (SRS 3); a disable is undone by re-enabling, a role change by changing back.

### Deferrals

| Item | Phase | Reason |
| --- | --- | --- |
| Creating the Google OAuth client and setting `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_SECRET`, `FIRST_ADMIN_EMAIL`, `FIRST_ADMIN_NAME` on Vercel production | release (open item OI-014) | Values are secrets and accounts, not design; the build reads them as specified above |
| Setting `AUTH_SECRET` on Vercel preview | uat (open item OI-015) | A secret; needed only once a preview is deployed |
| UAT link and how to sign in there | uat (OI-012) | Exists only once a UAT build is deployed |
| Production link | closure (OI-013) | Exists only once the release is deployed |

None of these decides how the product is built.

# Candidates

### D-001 Application framework

Options: Next.js (App Router) with server actions; Express with server-rendered HTML
Chosen: Next.js (App Router)
Reason: decided by the project owner (U0CFRUV378D 2026-12-01). It is Vercel's native framework, so UAT and release hosting (OI-008, OI-010) need no adapter, and server-rendered forms keep every function usable at 390 px and by keyboard (NFR-005, NFR-006).

### D-002 Production sign-in

Options: Google sign-in via Auth.js; email magic link via Auth.js and Resend; Microsoft Entra ID via Auth.js
Chosen: Google sign-in via Auth.js
Reason: decided by the project owner (U0CFRUV378D 2026-12-01, OI-007). It confirms a verified email, which FR-003 matches to an account, and needs no mail-sending service or tenant registration.

### D-003 Where the rules live

Options: plain ES modules (domain and services) behind a repository port; rules inside Next.js server actions and SQL; an ORM model layer with hooks
Chosen: plain ES modules behind a repository port
Reason: the build sandbox runs `node --test` with no packages, so the rules the SRS tests most (AC-002, AC-003, AC-007, AC-017, AC-021, AC-026, AC-041, AC-046) must be loadable without Next.js or `pg`; one service per operation also gives one place where the permission matrix is enforced for every request (NFR-002).

### D-004 Data access

Options: `pg` with hand-written SQL; Prisma; Drizzle ORM
Chosen: `pg` with hand-written SQL
Reason: three small tables; row locks (`FOR UPDATE`) and conditional updates on `version` are direct in SQL; Prisma adds a generate step and engine binaries; Drizzle adds a dependency without removing any SQL the rules need.

### D-005 Stale-change detection

Options: integer `version` column with conditional update; compare `updated_at`; lock the row while the form is open
Chosen: integer `version` column
Reason: FR-013 and FR-023 refuse a save if the record changed after it was opened; a version is exact (timestamps can tie), and holding locks across a person's think time is impossible over HTTP.

### D-006 Last Active Administrator under concurrent changes

Options: lock all Active Administrator rows with `FOR UPDATE` in the change transaction; transaction-level advisory lock; check in application code without locking
Chosen: `FOR UPDATE` on Active Administrator rows
Reason: FR-010 must hold even when two Administrators disable each other at the same time. A check without locking lets both succeed. A transaction-level advisory lock (`pg_advisory_xact_lock`) would also work on the pooled connection, but it serialises every account change through one key that the code must remember to take, while the row locks come with the read itself: taken in one statement in id order they cannot form a wait cycle, and after waiting Postgres re-checks each locked row against the Active Administrator condition, so the count the rule uses is the committed one. Remaining deadlock or serialization errors are retried (C-003).

### D-007 Session handling

Options: Auth.js JWT cookie plus a database account lookup on every request; Auth.js database sessions with an adapter and a sessions table
Chosen: JWT cookie plus per-request account lookup
Reason: reading the account on every request makes disabling (FR-008) and role changes (FR-007) apply at the next request without revoking sessions, and needs no sessions table or adapter package.

### D-008 Mutation interface

Options: Next.js server actions posted by HTML forms; JSON REST route handlers called from client JavaScript
Chosen: server actions posted by HTML forms
Reason: forms work without client JavaScript in all four browsers (NFR-004) and keep error messages next to fields (FR-001, FR-014); because server actions are reachable directly, permissions are enforced in the services (NFR-002).

### D-009 When migrations run

Options: in the build command; at application start; by hand
Chosen: in the build command, on `DATABASE_URL_UNPOOLED` with an advisory lock
Reason: the project check runs the build against a Postgres before starting the product, and Vercel builds run once per deployment, whereas start-time migration would run in every serverless instance; by hand would leave the first Administrator (FR-002) to a person's memory.

### D-010 First Administrator and demo accounts

Options: build-step seed from `FIRST_ADMIN_EMAIL` and a gated demo seed; an in-app first-run setup page; SQL run by hand in the Neon console
Chosen: build-step seed
Reason: decided by the project owner (U0CFRUV378D 2026-12-01). FR-002 requires set-up outside the application, which rules out a first-run page; the build step is repeatable and refuses to deploy a production nobody can enter.

# Prototype and proof

### P-001 Unit tests need no packages

Claim: `node --test` on Node 24 loads C-001, C-002, C-003, the in-memory repository and the seed plan in the build sandbox without network or `node_modules`.
Method: run `node --test` in the sandbox with no `node_modules` directory; the tests cover AC-002, AC-003, AC-007, AC-017, AC-019, AC-021, AC-023, AC-024, AC-026, AC-027, AC-034, AC-035, AC-037, AC-040, AC-041, AC-042, AC-046, AC-051, AC-052, AC-053, AC-054 against the in-memory repository.
Result: not yet run.
Evidence: pending — the build-phase test run log for this repository.

### P-002 Last-Administrator rule holds under concurrency

Claim: two concurrent requests that would each remove one of the last two Active Administrators cannot both succeed (FR-010).
Method: `checks/pg/last-admin.check.js`, run by `npm run check:pg` against a migrated Postgres (the project check's Postgres service, or the Neon preview branch's `DATABASE_URL`): with exactly two Active Administrators A and B, A disables B and B disables A through `lib/services/accounts.js` with `lib/repo/pg.js`, started together 20 times; each time exactly one succeeds, the other gets `LAST_ADMIN`, and one Active Administrator remains. It runs in the proof workflow `.github/workflows/checks.yml` (GitHub-hosted runner with a `postgres:16` service, see Decisions and deferrals) on every pull request; the testing phase links that run.
Result: not yet run.
Evidence: pending — the `checks.yml` run log for the tested commit, linked in `docs/test-report.md`.

### P-003 Sign-in refuses and session gate applies at the next request

Claim: Google sign-in and demo sign-in refuse a person with no account or a Disabled account with no session (FR-003); a disable or role change applies at the person's next request (FR-007, FR-008).
Method: browser walkthrough of SC-002 in the project check with demo sign-in; on the production deployment, the project owner signs in with Google as the first Administrator (AC-005) and a not-provisioned Google account is refused.
Result: not yet run.
Evidence: pending — project check walkthrough record, and the release verification record for the production sign-in.

### P-004 HTTPS only

Claim: the live deployment serves no page over plain HTTP (NFR-003).
Method: request `http://` on the production URL and check for a redirect to `https://` with no page content.
Result: not yet run.
Evidence: pending — release verification record (AC-047).

### P-005 Migrations and seed on Vercel and Neon

Claim: the build step migrates the Neon preview and production branches over `DATABASE_URL_UNPOOLED`, seeds the demo accounts only on previews and the project check, creates the first Administrator only on an empty production database, and fails the production build when `FIRST_ADMIN_EMAIL` is missing.
Method: unit tests of `seedPlan.js`; project check build log; UAT preview build log showing the demo seed; release build log.
Result: not yet run.
Evidence: pending — UAT and release build logs.

### P-006 Accessibility, widths and browsers

Claim: the screens meet WCAG 2.1 AA, work at 1280 px and 390 px without sideways scrolling, and in current Chrome, Edge, Firefox and Safari (NFR-004, NFR-005, NFR-006).
Method: the project check's browser walkthrough of SC-001 and SC-002 in real browsers; plus `npm run check:browser` against the started product (`npm run start` with `DEMO_SIGN_IN=1`): `@axe-core/playwright` on every screen for WCAG 2.1 A and AA rules, keyboard-only completion of SC-001, and a check that `document.documentElement.scrollWidth` does not exceed the viewport at 1280 px and 390 px, in Chromium, Firefox and WebKit (Playwright browsers installed by the proof workflow `.github/workflows/checks.yml` on its GitHub-hosted runner); the testing phase links that run; the person's review for AC-055 in UAT. Edge is Chromium-based and is covered by the project check's walkthrough.
Result: not yet run.
Evidence: pending — project check walkthrough record, the `checks.yml` run log linked in `docs/test-report.md`, and the person's AC-055 review in the UAT report.

### P-007 Auth.js under `npm run start` outside Vercel

Claim: with `AUTH_TRUST_HOST=true`, `AUTH_SECRET` and `DEMO_SIGN_IN=1`, Auth.js 5 under `next start` on plain HTTP at `localhost:3000` signs a demo identity in (cookie `authjs.session-token`), refuses a Disabled account and an unknown email with "You do not have access", and the Edge middleware recognises the cookie name; the Google provider is registered only when `AUTH_GOOGLE_ID` is set and fails neither the build nor start when it is absent.
Method: `checks/browser/auth.check.js` run by `npm run check:browser` in the proof workflow `.github/workflows/checks.yml` against `npm run start` on its GitHub-hosted runner: sign in as Admin One, Member A, an unknown email and a Disabled account; disable Member B while Member B has a session and check that Member B's next request ends at `/signin?error=denied` with the cookie removed, and that after re-enabling the old cookie (replayed) is refused and leads to plain `/signin` without "You do not have access"; plus the project check's own walkthrough, which cannot sign in at all unless this works. Google sign-in itself is proved on the production deployment under P-003.
Result: not yet run.
Evidence: pending — project check walkthrough record and the `checks.yml` run log linked in `docs/test-report.md`.

# Traceability

| Requirement | Component | Note |
| --- | --- | --- |
| FR-001 | C-003, C-001, C-006 | Create account with validation |
| FR-002 | C-007 | First Administrator from `FIRST_ADMIN_EMAIL` at first production build |
| FR-003 | C-005 | Active-account check at sign-in |
| FR-004 | C-005, C-006 | Sign-out action |
| FR-005 | C-005 | Auth.js expiry; redirect, input lost |
| FR-006 | C-003, C-006 | Account list, Administrators only |
| FR-007 | C-003, C-005 | Role change; fresh role every request |
| FR-008 | C-003, C-005 | Disable; session ended at next request |
| FR-009 | C-003 | Re-enable |
| FR-010 | C-003 | Last Active Administrator with row locks |
| FR-011 | C-003, C-001 | Display name edit; email read-only |
| FR-012 | C-003, C-004 | No delete function or statement |
| FR-013 | C-003, C-004 | Account `version` |
| FR-014 | C-002, C-001 | Create task with validation |
| FR-015 | C-002, C-001 | Assign rules; Active assignees only |
| FR-016 | C-002, C-006 | Task list order |
| FR-017 | C-006 | "No tasks yet" with create link |
| FR-018 | C-002, C-006 | Filters and empty filtered state |
| FR-019 | C-002, C-006 | Task details |
| FR-020 | C-002, C-001 | Status change |
| FR-021 | C-002, C-001 | Edit title and description |
| FR-022 | C-002, C-006 | Confirmed permanent delete |
| FR-023 | C-002, C-004 | Task `version` |
| FR-024 | C-002, C-006 | `NOT_FOUND` back to the list |
| FR-025 | C-004, C-007 | Postgres persistence |
| FR-026 | C-002, C-006 | "(disabled)" marker |
| FR-027 | C-001, C-006 | Permission matrix and refusal message |
| FR-028 | C-007, C-005 | Demo seed and demo sign-in |
| NFR-001 | C-005 | Middleware and `getActor()` on every page and action |
| NFR-002 | C-001, C-002, C-003 | Permission checked in services for every request |
| NFR-003 | C-008 | Vercel HTTPS |
| NFR-004 | C-006 | Standard HTML forms, no browser-specific APIs |
| NFR-005 | C-006 | Responsive single-column layout |
| NFR-006 | C-006 | WCAG 2.1 AA markup |
| NFR-007 | C-004 | No purge; accounts never deleted |
| NFR-008 | C-008 | Neon standard backups |
| NFR-009 | C-003, C-004 | `account_changes` in the same transaction |
