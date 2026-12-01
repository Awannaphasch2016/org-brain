# Architecture Design: Task Tracker Lite

# Introduction

Architecture structure: 2

| Field | Value |
| --- | --- |
| Project id | task-tracker-lite-1506 |
| Derived from SRS | docs/srs.md, merge commit 74c1ab38542095fa8b8725d6ccab654dac296af4 |
| SRS baseline | see line below |
| Approver | Anak (PM), Slack user U0CFRUV378D |
| Status | Draft for verification and approval |

SRS baseline: 0d3b9cf01c14d6ff116db7386c858f78ac37714b41bd2cf97f3e7e6817df3d55

This document elaborates the approved SRS of Task Tracker Lite: a browser-based, single-user internal task tracker in which the owner (Anak) signs in with Google, creates, views, edits, deletes tasks and changes their status, and finds them again in a later session. It names the components that deliver every SRS requirement, the interfaces and data they share, the design decisions with their alternatives, the risky claims and how each is proven, and the technology decisions made by the owner. It adds no capability the TOR or the SRS excludes: no registration, no account management screen, no undo or recycle bin, no filtering, searching or sorting other than newest first, no integrations, no external customer access.

Overview of the design: a Next.js (App Router) application hosted on Vercel renders server-side pages and handles every change through server actions. All task rules, validation, access rules and session rules live in plain JavaScript modules under `lib/` that use only Node built-ins, so the build sandbox can unit-test them with `node --test`. A thin layer around those modules holds Next.js, the `pg` driver and the Google sign-in calls. Tasks and sessions are stored in Neon Postgres, with one database for UAT and one for production.

# Constraints

| Constraint | Source | Effect on the design |
| --- | --- | --- |
| Single user, the owner; one role | IS-005, OI-004, SRS 5 | One allowed account; no user table, no roles table |
| Browser-based interface | TOR 5.1 | Server-rendered web pages |
| Google sign-in limited to the owner's account | OI-007, TEL-007, FR-015 | Google OpenID Connect code flow; allowed e-mail set in deployment configuration |
| No integrations with other project-management tools | TOR 5.1 | No outbound integrations other than Google sign-in and the database |
| Node 24 runtime | OI-005 | Next.js and all plain modules target Node 24 |
| Neon Postgres, separate UAT and production databases; migrations use the direct connection string | OI-006 | `DATABASE_URL` (pooled) for requests, `DATABASE_URL_UNPOOLED` (direct) for migrations |
| UAT on a Vercel preview deployment behind deployment protection, with seeded demo identities | OI-008, OI-009, OI-011, FR-021, NFR-006 | Demo sign-in mode available only outside production |
| Release on a Vercel production deployment | OI-010 | Production served over Vercel's HTTPS |
| The build sandbox has no network and runs `node --test` only | Architecture ground truth | Logic in plain modules with no package imports; store injected |
| Task titles and descriptions never logged | NFR-007 | One safe logger with an allowlist of fields |
| No performance, capacity, availability target | SRS 11 | None is invented |

# Components

### C-001 Task rules

Source: FR-002, FR-003, FR-005, FR-009
Location: `lib/task-rules.mjs` (plain module, Node built-ins only)
Responsibility: validate and normalise task input. Trims leading and trailing spaces of the title and requires 1 to 200 characters; accepts a description of 0 to 5,000 characters (not trimmed); counts characters as Unicode code points (`[...s].length`), which matches Postgres `char_length`; defines the status set `todo` ("To do"), `in_progress` ("In progress"), `done` ("Done") and the initial status `todo`; rejects any other status value. Holds the fixed user-facing messages (`lib/messages.mjs`): "Title is required", "Title is too long (200 characters at most)", "Description is too long (5,000 characters at most)", "This status is not allowed", "This task no longer exists", "Something went wrong. Your change was not saved. Please try again.", "This Google account is not allowed to use Task Tracker Lite", "No tasks yet", "Delete this task? This cannot be undone.".

### C-002 Task service

Source: FR-001, FR-004, FR-008, FR-010, FR-011, FR-012, FR-013, FR-022, FR-023
Location: `lib/task-service.mjs` (plain module)
Responsibility: carry out create, list, edit, status change and delete against an injected task store (interface I-2), using C-001 for validation. Returns a typed outcome for every call (`ok`, `invalid`, `invalid_status`, `not_found`, `error`) and never throws to the caller. On `invalid` and `error` it returns the submitted values so the form can be refilled (FR-004, FR-023). Each change is one store call: nothing is changed on failure and nothing is retried (FR-023). Edits and status changes are plain overwrites, so the change saved last wins (FR-013). A store call that reports no row means the task was deleted (FR-012, FR-022). Errors are reported to C-010 with the operation name and error code only.

### C-003 Postgres task store

Source: FR-014, NFR-009
Location: `app-server/pg-task-store.mjs` (thin layer, uses `pg`)
Responsibility: implement interface I-2 over the `tasks` table with parameterised single-statement SQL through a `pg` Pool on `DATABASE_URL` (pooled). Keeps every task until it is deleted; recovery relies on Neon's standard backup and point-in-time restore (NFR-009). Unit tests use an in-memory store with the same interface (`lib/memory-task-store.mjs`).

### C-004 Access and session rules

Source: FR-015, FR-016, FR-019, FR-020
Location: `lib/access.mjs` (plain module, uses `node:crypto`)
Responsibility: decide whether an identity is allowed (verified e-mail equal, case-insensitively, to the configured allowed account); create session tokens (32 random bytes, base64url) and their SHA-256 hashes; decide the state of a stored session at each request: `valid`, `expired` (now is at or after sign-in time plus 30 days), `account_changed` (session e-mail differs from the allowed account now configured, or no allowed account is configured), or `none`.

### C-005 Postgres session store

Source: FR-018, FR-019, FR-020
Location: `app-server/pg-session-store.mjs` (thin layer, uses `pg`)
Responsibility: implement interface I-3 over the `sessions` table: create a session row, find it by token hash, delete it (sign-out, expiry, account change), and delete expired rows at each successful sign-in.

### C-006 Request guard

Source: FR-017, FR-019, FR-020
Location: `app-server/guard.mjs`, called at the top of every page and every server action
Responsibility: read the `ttl_session` cookie, look up the session (C-005), ask C-004 for its state, and return the owner context only when the state is `valid`. Otherwise it deletes the session row and the cookie, logs nothing about task data, and redirects to `/signin`; a server action submitted without a valid session therefore stores nothing and the typed input is not kept (FR-017, FR-019). Not implemented as Next.js middleware, because the check needs the database.

### C-007 Google sign-in

Source: FR-015, FR-016, NFR-008
Location: `app/auth/google/route.js`, `app/auth/google/callback/route.js`, logic in `lib/oidc.mjs` (plain: builds the authorisation URL, checks `state`, PKCE verifier, ID token claims `iss`, `aud`, `exp`, `email_verified`)
Responsibility: run the Google OpenID Connect authorisation code flow with `state` and PKCE using plain `fetch` (no auth library). On callback it exchanges the code at Google's token endpoint over TLS, reads the ID token claims, and asks C-004 whether the identity is allowed. Allowed: creates a session (C-005), sets the cookie, redirects to `/`. Not allowed: creates no session, stores nothing, logs a `signin_refused` event (C-010), and redirects to `/signin?refused=1`, which shows the refusal message and no task data. A failed exchange is logged as `signin_failed` and shows the sign-in page.
Active only when `AUTH_MODE=google`; always active on the production deployment.

### C-008 UAT demo sign-in

Source: FR-021, FR-015, FR-016
Location: `app/auth/demo/route.js`, mode decision in `lib/auth-mode.mjs` (plain)
Responsibility: on the UAT build, offer two seeded demo identities on the sign-in page: "Demo owner" (`demo-owner@uat.invalid`) and "Demo not allowed" (`demo-other@uat.invalid`). The UAT configuration sets the allowed account to `demo-owner@uat.invalid`, so both identities go through exactly the same allow check (C-004), session creation and refusal path as Google sign-in. Demo mode is on only when `AUTH_MODE=demo` and `VERCEL_ENV` is not `production`; on the production deployment `lib/auth-mode.mjs` always returns `google`, the demo route answers 404, and no demo button is shown. The UAT link is reached only through Vercel deployment protection (C-012).

### C-009 Web interface

Source: FR-001, FR-004, FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-018, FR-022, FR-023, NFR-001, NFR-002, NFR-003, NFR-004
Location: `app/` (Next.js App Router pages and server actions)
Responsibility: render the sign-in page, the task list with the create form, the edit page and the delete confirmation page; call C-006 first and then C-002 from server actions; show messages beside fields, the "This task no longer exists" notice with the current list, the fixed error message, and the "Sign out" action. Uses native HTML forms, `<label>` on every field, `<select>` for status, standard buttons and links (keyboard operable), a single-column responsive layout without fixed widths (no horizontal scroll at 390 and 1280 pixels), and no browser-specific APIs. Forms work without client JavaScript; with JavaScript, React `useActionState` keeps typed values on `invalid` and `error`.

### C-010 Safe logger

Source: NFR-007, NFR-008
Location: `lib/log.mjs` (plain module)
Responsibility: write one JSON line per event to standard output/error, which Vercel records in its runtime logs. Accepts only allowlisted fields: `event`, `operation`, `taskId`, `reason`, `errorCode`, `errorName`, `time`. Any other field is dropped, so a task title or description cannot reach a log. Events: `signin_refused` (reason `not_allowed`), `signin_failed` (reason `state_mismatch`, `token_exchange`, `invalid_token`, `config`), `server_error` (operation, errorCode). Error messages from the driver are not logged, because a Postgres error message can echo a value.

### C-011 Database migration

Source: FR-014, FR-021
Location: `scripts/migrate.mjs`, run by the build command
Responsibility: create the `tasks` and `sessions` tables and the index if they are missing, connecting with `DATABASE_URL_UNPOOLED` (Neon direct connection) and holding a Postgres advisory lock for the duration so two concurrent builds do not race. Additive and idempotent only; it never drops or rewrites data.

### C-012 Deployment configuration

Source: NFR-005, NFR-006, FR-021, NFR-009
Location: Vercel project settings and `next.config.mjs`
Responsibility: two environments. Preview (UAT): Vercel deployment protection on; Neon UAT database; `AUTH_MODE=demo`; `ALLOWED_GOOGLE_EMAIL=demo-owner@uat.invalid`. Production: Neon production database; `AUTH_MODE=google`; `ALLOWED_GOOGLE_EMAIL` set by the owner to his Google account; `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for an OAuth client whose only redirect URI is the production `/auth/google/callback`. Vercel serves the production domain over HTTPS and redirects plain HTTP to HTTPS; `next.config.mjs` adds `Strict-Transport-Security`. Neon's standard backup and restore cover recovery.

# Interfaces

### I-1 HTTP routes (C-009, C-007, C-008)

| Route | Method | Behaviour |
| --- | --- | --- |
| `/` | GET | Guard (C-006); task list newest first with create form; "No tasks yet" when empty; `?notice=gone` shows "This task no longer exists" above the list |
| `/signin` | GET | Sign-in page: "Sign in with Google" (google mode) or the two demo buttons (demo mode); `?refused=1` shows "This Google account is not allowed to use Task Tracker Lite"; no task data |
| `/auth/google` | GET | Sets short-lived `state` and PKCE cookies, redirects to Google |
| `/auth/google/callback` | GET | Completes sign-in as in C-007 |
| `/auth/demo` | POST | Body `identity=owner` or `identity=other`; demo mode only, otherwise 404 |
| `/tasks/[id]/edit` | GET | Guard; edit form with stored values; task missing redirects to `/?notice=gone` |
| `/tasks/[id]/delete` | GET | Guard; shows "Delete this task? This cannot be undone." with Confirm and Cancel (Cancel links back to `/`); task missing redirects to `/?notice=gone` |

Server actions (all call the guard first; without a valid session they redirect to `/signin` and store nothing):

| Action | Input | Outcome handling |
| --- | --- | --- |
| `createTask` | `title`, `description` | `ok`: redirect `/`; `invalid`: field messages, values kept; `error`: fixed error message, values kept |
| `editTask` | `id`, `title`, `description` | `ok`: redirect `/`; `invalid`: field messages, values kept; `not_found`: redirect `/?notice=gone`; `error`: fixed message, values kept |
| `setStatus` | `id`, `status` | `ok`: redirect `/`; `invalid_status`: "This status is not allowed" with the list showing the stored status; `not_found`: `/?notice=gone`; `error`: fixed message |
| `deleteTask` | `id` (from the confirmation page) | `ok`: redirect `/`; `not_found`: `/?notice=gone`, nothing else changes; `error`: fixed message |
| `signOut` | none | Deletes the session row and cookie, redirects `/signin` |

### I-2 Task store (C-002 to C-003 and the in-memory store)

All functions are async; a storage failure rejects with an error carrying `code`.

| Function | Returns |
| --- | --- |
| `insert({ title, description, status })` | the stored task `{ id, title, description, status, createdAt }` |
| `list()` | all tasks ordered by `createdAt` descending, then `id` descending |
| `update(id, { title, description })` | the updated task, or `null` when no row has that id |
| `updateStatus(id, status)` | the updated task, or `null` when no row has that id |
| `remove(id)` | `true` when a row was deleted, `false` when none existed |

### I-3 Session store (C-006, C-007, C-008 to C-005)

| Function | Returns |
| --- | --- |
| `create({ tokenHash, accountEmail, createdAt, expiresAt })` | nothing |
| `find(tokenHash)` | `{ tokenHash, accountEmail, createdAt, expiresAt }` or `null` |
| `remove(tokenHash)` | nothing |
| `removeExpired(now)` | number removed |

### I-4 Plain module functions (unit-tested with `node --test`)

| Module | Functions |
| --- | --- |
| `lib/task-rules.mjs` | `validateTaskInput({ title, description }) → { ok, values, errors }`, `isAllowedStatus(s)`, `STATUSES`, `INITIAL_STATUS` |
| `lib/task-service.mjs` | `createTask(store, input)`, `listTasks(store)`, `editTask(store, id, input)`, `setStatus(store, id, status)`, `deleteTask(store, id)`; each returns `{ kind, ... }` |
| `lib/access.mjs` | `isAllowed({ email, emailVerified }, allowedEmail)`, `newSessionToken() → { token, tokenHash }`, `hashToken(token)`, `sessionState(session, now, allowedEmail)`, `SESSION_DAYS = 30` |
| `lib/oidc.mjs` | `authorizationUrl(config, state, codeChallenge)`, `checkIdTokenClaims(claims, config, now)` |
| `lib/auth-mode.mjs` | `authMode(env) → 'google' or 'demo'` |
| `lib/log.mjs` | `logEvent(fields)` |

### I-5 Configuration (environment variables)

| Variable | Used by | UAT | Production |
| --- | --- | --- | --- |
| `DATABASE_URL` | C-003, C-005 (pooled) | Neon UAT database | Neon production database |
| `DATABASE_URL_UNPOOLED` | C-011 (direct) | Neon UAT database | Neon production database |
| `ALLOWED_GOOGLE_EMAIL` | C-004 | `demo-owner@uat.invalid` | the owner's Google e-mail |
| `AUTH_MODE` | C-008 | `demo` | `google` (forced in production) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | C-007 | not needed | set |

The project check on GitHub runs with a Postgres service, `AUTH_MODE=demo` and `ALLOWED_GOOGLE_EMAIL=demo-owner@uat.invalid`, so its browser walkthrough signs in with the demo identities.

# Data

### Table `tasks`

| Column | Type | Rule |
| --- | --- | --- |
| `id` | `uuid` primary key, default `gen_random_uuid()` | |
| `title` | `text` not null | `char_length(title) between 1 and 200` (stored trimmed) |
| `description` | `text` not null default `''` | `char_length(description) <= 5000` |
| `status` | `text` not null | `in ('todo','in_progress','done')`; new tasks `todo` |
| `created_at` | `timestamptz` not null default `now()` | list order |
| `updated_at` | `timestamptz` not null default `now()` | set on each change |

Index: `tasks_created_at_idx` on `(created_at desc, id desc)`.
The checks repeat C-001's rules as a last line of defence; C-001 is the rule that produces the user-facing messages.

### Table `sessions`

| Column | Type | Rule |
| --- | --- | --- |
| `token_hash` | `text` primary key | SHA-256 of the cookie token, hex; the raw token is never stored |
| `account_email` | `text` not null | e-mail of the identity that signed in |
| `created_at` | `timestamptz` not null | sign-in time |
| `expires_at` | `timestamptz` not null | `created_at + 30 days` |

### Cookie

`ttl_session`: the raw session token; `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, `Max-Age` 30 days. The server-side check in C-004 is authoritative; the cookie lifetime is only a convenience.

### Data separation and retention

UAT and production use separate Neon databases (FR-021, AC-025). Tasks are kept until deleted (FR-014); a deleted task is removed permanently (FR-011). No data about a refused sign-in is stored (FR-016); only the log event. Expired session rows are deleted at the next successful sign-in.

# Decisions and deferrals

### Technology decisions

| Decision | Choice | Decided by |
| --- | --- | --- |
| Runtime | Node.js 24 | U0CFRUV378D 2026-11-30 (OI-005) |
| Framework | Next.js (App Router) with the `pg` (node-postgres) driver; Google sign-in with plain `fetch`, no auth library | U0CFRUV378D 2026-12-01 |
| Storage | Neon Postgres from the Vercel Marketplace, separate databases for UAT and production; migrations use the direct (unpooled) connection string | U0CFRUV378D 2026-11-30 (OI-006) |
| Production sign-in | Sign in with Google (OAuth / OpenID Connect); only the owner's Google account is allowed | U0CFRUV378D 2026-11-30 (OI-007) |
| UAT hosting | Vercel preview deployment | U0CFRUV378D 2026-11-30 (OI-008) |
| UAT sign-in | Named demo identities (owner and not-allowed), seeded in configuration, behind Vercel deployment protection | U0CFRUV378D 2026-11-30 (OI-009, OI-011) |
| Release hosting | Vercel production deployment | U0CFRUV378D 2026-11-30 (OI-010) |
| Install command | `npm ci` | U0CFRUV378D 2026-12-01 |
| Build command | `npm run build` | U0CFRUV378D 2026-12-01 |
| Start command | `npm run start` | U0CFRUV378D 2026-12-01 |
| Test command | `node --test` | U0CFRUV378D 2026-12-01 |

In `package.json`, the `build` script is `node scripts/migrate.mjs && next build` and the `start` script is `next start`. The unit tests that `node --test` finds (`lib/**/*.test.mjs`) import only `lib/` modules and Node built-ins, so they run in the build sandbox without network or installed packages. The project check on GitHub installs the packages, runs the build against a Postgres, starts the product and walks SRS scenarios SC-001 to SC-003 in real browsers.

### Edges of the decisions

- Migrations in the build (C-011): they are additive and idempotent, so a running deployment keeps working while a new build migrates. If a migration fails the build fails and the previous deployment stays live. A release is undone with Vercel's rollback to the previous deployment; the additive tables stay and do no harm.
- Allowed-account change (FR-020): changing `ALLOWED_GOOGLE_EMAIL` in Vercel takes effect at the next deployment. From then on, the next request of an open session of the old account is redirected to sign-in and the row is deleted; a form being typed at that moment is refused and not kept (FR-017, FR-019). Setting the account back restores access; tasks are untouched.
- Demo mode (C-008): cannot be switched on in production; on the production deployment the demo route answers 404 and the sign-in page shows only Google. A refused demo identity sees the same refusal message as a refused Google account.

### Deferrals

| Item | Phase | Reason | Affects how the product is built? |
| --- | --- | --- | --- |
| OI-012 UAT walkthrough link and how to sign in there | uat | The preview URL exists only after the UAT build is deployed | No |
| OI-013 Production deployment link | closure | The production URL exists only after release | No |

No architecture-stage open item remains.

# Candidates

### D-001 Application framework

Options: Next.js (App Router) + pg; plain Node `http` server + pg; Express + pg
Chosen: Next.js (App Router) + pg
Reason: decided by the owner (U0CFRUV378D, 2026-12-01). Next.js is Vercel's native framework, so UAT preview and production deployments need no adapter; server actions with native forms give keyboard-operable, progressively enhanced forms (NFR-003, NFR-004) with little hand-written routing.

### D-002 Where the logic lives

Options: plain modules under `lib/` with an injected store, wrapped by a thin Next.js and `pg` layer; logic written directly in server actions and route handlers
Chosen: plain modules with an injected store
Reason: the build sandbox runs only `node --test` without packages; validation (FR-002, FR-003, FR-009), outcomes (FR-012, FR-022, FR-023) and session rules (FR-019, FR-020) must be unit-testable there, which is impossible if they import Next.js or `pg`.

### D-003 Session mechanism

Options: opaque random token in a cookie with a server-side `sessions` table; stateless signed cookie (JWT) with no server-side record
Chosen: opaque token with a `sessions` table
Reason: "Sign out" must end the session (FR-018), which a stateless cookie cannot guarantee if a copy exists; the 30-day limit (FR-019) and the account-change check (FR-020) are enforced at each request on the server either way, and the database is already present.

### D-004 Concurrent changes from two tabs

Options: last write wins with plain `UPDATE ... WHERE id = $1`; optimistic locking with a version column that refuses stale writes
Chosen: last write wins
Reason: FR-013 requires that the change saved last is kept (AC-015, AC-035); optimistic locking would refuse it. The row-count of the same statement detects a deleted task (FR-012, FR-022).

### D-005 Google sign-in implementation

Options: hand-written OpenID Connect code flow with `state` and PKCE using `fetch`; an authentication library (Auth.js)
Chosen: hand-written flow with `fetch`
Reason: decided by the owner with the framework (U0CFRUV378D, 2026-12-01). One provider and one allowed account need only the authorisation redirect, the code exchange and claim checks; the claim checks sit in a plain module that the sandbox can test, and no library session model competes with D-003.

### D-006 UAT sign-in mechanism

Options: demo identities that pass through the same allow check as Google, enabled by `AUTH_MODE=demo` outside production; real Google sign-in on preview deployments with test Google accounts
Chosen: demo identities through the same allow check
Reason: OI-009 and OI-011 decided seeded demo identities behind deployment protection (FR-021). Preview URLs change per deployment and cannot be registered as Google redirect URIs reliably; routing the demo identities through C-004 means AC-023 and AC-024 exercise the real allow and refusal path. Forcing `google` on production keeps demo sign-in out of the release.

### D-007 Delete confirmation

Options: a server-rendered confirmation page with Confirm and Cancel; the browser's `confirm()` dialog
Chosen: confirmation page
Reason: shows the exact SRS text (FR-011), works without client JavaScript, is keyboard operable (NFR-003) and is easy to walk through in the browser check; `confirm()` cannot be styled to the 390-pixel layout and is handled differently by browser automation.

### D-008 Database driver

Options: `pg` (node-postgres) over TCP; `@neondatabase/serverless` over HTTP/WebSocket
Chosen: `pg`
Reason: decided by the owner with the framework (U0CFRUV378D, 2026-12-01). The same driver works against Neon on Vercel and against the plain Postgres the project check runs, and supports the advisory lock the migration takes on the direct connection.

### D-009 When migrations run

Options: inside the build command before `next build`; a separate manual step before each deployment
Chosen: inside the build command
Reason: decided by the owner (U0CFRUV378D, 2026-12-01). Every preview and production build migrates its own database, and the project check, which runs the build against a Postgres, gets the schema without an extra step.

# Prototype and proof

### P-001 Logic runs in the build sandbox

Claim: every unit test needs no installed package and passes under `node --test` without network.
Method: the build phase runs `node --test` in the sandbox; tests import only `lib/` and Node built-ins and use the in-memory task store.
Result: not yet run.
Evidence: pending — the build phase's sandbox test log.

### P-002 Migration on Neon through the direct connection

Claim: `scripts/migrate.mjs` creates the schema idempotently with an advisory lock over `DATABASE_URL_UNPOOLED`, and request traffic works over the pooled `DATABASE_URL`.
Method: run the build twice against the UAT Neon database (second run changes nothing); run the project check against its Postgres.
Result: not yet run.
Evidence: pending — Vercel preview build log and the GitHub project check log.

### P-003 Google sign-in admits only the allowed account

Claim: the production deployment starts a session for the owner's Google account and refuses any other (FR-015, FR-016).
Method: unit tests of `isAllowed` and `checkIdTokenClaims`; the owner signs in on production with his account and with another account (AC-017, AC-018).
Result: not yet run.
Evidence: pending — unit test log and the owner's AC-017 hosting check at release.

### P-004 UAT link reachable only through deployment protection

Claim: opening the UAT link without passing Vercel deployment protection does not reach the application (NFR-006).
Method: open the preview URL in a private browser window without a Vercel session (AC-030).
Result: not yet run.
Evidence: pending — the owner's AC-030 check recorded in the UAT report.

### P-005 Production served over HTTPS only

Claim: plain HTTP requests to the production address receive no page content and are redirected to HTTPS (NFR-005).
Method: request `http://` on the production domain and inspect the response (AC-029).
Result: not yet run.
Evidence: pending — the AC-029 hosting check recorded in the release verification.

### P-006 No task text in logs

Claim: no task title or description reaches a log, including on a provoked server error (NFR-007), while refused sign-ins and server errors are recorded (NFR-008).
Method: unit test that `logEvent` drops non-allowlisted fields; automated test that creates, edits and deletes tasks with a failing store and inspects captured output (AC-031); inspection of Vercel logs (AC-032).
Result: not yet run.
Evidence: pending — test log and the AC-032 hosting check.

### P-007 Demo sign-in cannot run in production

Claim: `authMode` returns `google` whenever `VERCEL_ENV=production`, whatever `AUTH_MODE` says.
Method: unit test of `lib/auth-mode.mjs`; on the production deployment, POST to `/auth/demo` returns 404.
Result: not yet run.
Evidence: pending — unit test log and the release verification check.

# Traceability

| Requirement | Component | Note |
| --- | --- | --- |
| FR-001 | C-002, C-009, C-003 | create task |
| FR-002 | C-001 | title trim and length |
| FR-003 | C-001 | description length |
| FR-004 | C-002, C-009 | not saved, values kept, message beside field |
| FR-005 | C-001, C-002 | initial status `todo` |
| FR-006 | C-009, C-003 | list newest first |
| FR-007 | C-009 | "No tasks yet" |
| FR-008 | C-002, C-009 | any status to either other |
| FR-009 | C-001, C-002, C-009 | refuse other status values |
| FR-010 | C-002, C-009 | edit with the same rules; Cancel |
| FR-011 | C-009, C-002, C-003 | confirmation page; permanent delete |
| FR-012 | C-002, C-009 | `null` from store → "This task no longer exists" |
| FR-013 | C-002, C-003 | last write wins (D-004) |
| FR-014 | C-003, C-011 | Postgres persistence |
| FR-015 | C-007, C-004, C-005 | Google sign-in, allowed account only |
| FR-016 | C-007, C-004, C-010 | refusal message, no session, log only |
| FR-017 | C-006 | guard on every page and action |
| FR-018 | C-009, C-005 | sign out deletes session |
| FR-019 | C-004, C-006 | 30-day expiry |
| FR-020 | C-004, C-006 | account change ends session at next request |
| FR-021 | C-008, C-012, C-011 | demo identities; separate UAT database |
| FR-022 | C-002, C-009 | delete of a deleted task |
| FR-023 | C-002, C-009, C-010 | no change, fixed message, input kept, no retry |
| NFR-001 | C-009 | standard HTML, no browser-specific APIs |
| NFR-002 | C-009 | responsive single-column layout |
| NFR-003 | C-009 | native forms, buttons, links |
| NFR-004 | C-009 | `<label>` on every field |
| NFR-005 | C-012 | Vercel HTTPS redirect and HSTS |
| NFR-006 | C-012, C-008 | Vercel deployment protection on preview |
| NFR-007 | C-010 | allowlisted log fields |
| NFR-008 | C-010, C-007 | refused sign-ins and server errors logged |
| NFR-009 | C-003, C-012 | Neon standard backup and restore |
