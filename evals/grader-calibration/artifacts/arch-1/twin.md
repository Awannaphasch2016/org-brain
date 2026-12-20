# Architecture Design: Task Tracker Lite

# Introduction

Architecture structure: 2

| Field | Value |
| --- | --- |
| Project id | task-tracker-a |
| Derived from SRS | docs/srs.md, merge commit 74c1ab38542095fa8b8725d6ccab654dac296af4 |
| Approver | Alex (PM), Slack user U0APPROVER1 |
| Status | Draft for verification and approval, round 2 |

SRS baseline: ff0c5797fd3268ece709db86fad62dc51877c1ab9bc4dd818dd86822757d6df5

This document elaborates the approved SRS of Task Tracker Lite: a browser-based, single-user internal task tracker in which the owner (Alex) signs in with Google, creates, views, edits, deletes tasks and changes their status, and finds them again in a later session. It names the components that deliver every SRS requirement, the interfaces and data they share, the design decisions with their alternatives, the risky claims and how each is proven, and the technology decisions made by the owner. It adds no capability the TOR or the SRS excludes: no registration, no account management screen, no filtering, searching or sorting other than newest first, no integrations, no external customer access.

Overview of the design: a Next.js (App Router) application hosted on Vercel renders server-side pages and handles every change through server actions. All task rules, validation, access rules, session rules and error-outcome rules live in plain JavaScript modules under `lib/` that use only Node built-ins, so the build sandbox can unit-test them with `node --test`. A thin layer under `app-server/` and `app/` holds Next.js, the `pg` driver, the Vercel Edge Config client and the Google sign-in calls. Tasks and sessions are stored in Neon Postgres, one database for UAT and one for production. The allowed Google account is read at each request from Vercel Edge Config, so a change applies without a redeploy (FR-020).

Round 2 changes: store failures in the request guard and on page loads are defined (FR-023); every server error path is caught and logged through the safe logger only (NFR-007); the allowed account moved to Vercel Edge Config, read at runtime, by the owner's decision (FR-020); the project check's variables and defaults are stated; outcome rendering, input keeping without JavaScript, the OAuth redirect URI and the edit page's Cancel are defined; the session expiry has one authoritative field; the unused `tasks.updated_at` column is removed.

# Constraints

| Constraint | Source | Effect on the design |
| --- | --- | --- |
| Single user, the owner; one role | IS-005, OI-004, SRS 5 | One allowed account; no user table, no roles table |
| Browser-based interface | TOR 5.1 | Server-rendered web pages |
| Google sign-in limited to the owner's account | OI-007, TEL-007, FR-015 | Google OpenID Connect code flow; allowed e-mail set in deployment configuration (Vercel Edge Config) |
| Allowed-account change ends the old session at its next request | FR-020, SRS 4 Session | Allowed account read at each request from Edge Config, no redeploy (D-010) |
| No integrations with other project-management tools | TOR 5.1 | No outbound integrations other than Google sign-in, Edge Config and the database |
| Node 24 runtime | OI-005 | Next.js and all plain modules target Node 24 |
| Neon Postgres, separate UAT and production databases; migrations use the direct connection string | OI-006 | `DATABASE_URL` (pooled) for requests, `DATABASE_URL_UNPOOLED` (direct) for migrations |
| UAT on a Vercel preview deployment behind deployment protection, with seeded demo identities | OI-008, OI-009, OI-011, FR-021, NFR-006 | Demo sign-in mode never available on the production deployment |
| Release on a Vercel production deployment | OI-010 | Production served over Vercel's HTTPS |
| The build sandbox has no network and runs `node --test` only | Architecture ground truth | Logic in plain modules with no package imports; stores and config injected |
| Task titles and descriptions never logged | NFR-007 | One safe logger with an allowlist of fields; no error escapes to framework logging |
| No performance, capacity, availability target | SRS 11 | None is invented |

# Components

### C-001 Task rules

Source: FR-002, FR-003, FR-005, FR-009
Location: `lib/task-rules.mjs` and `lib/messages.mjs` (plain modules, Node built-ins only)
Responsibility: validate and normalise task input. Trims leading and trailing spaces of the title and requires 1 to 200 characters; accepts a description of 0 to 5,000 characters (not trimmed); counts characters as Unicode code points (`[...s].length`), which matches Postgres `char_length`; defines the status set `todo` ("To do"), `in_progress` ("In progress"), `done` ("Done") and the initial status `todo`; rejects any other status value. Holds the fixed user-facing messages: "Title is required", "Title is too long (200 characters at most)", "Description is too long (5,000 characters at most)", "This status is not allowed", "This task no longer exists", "Something went wrong. Your change was not saved. Please try again.", "This Google account is not allowed to use Task Tracker Lite", "No tasks yet", "Delete this task? This cannot be undone.".

### C-002 Task service

Source: FR-001, FR-004, FR-008, FR-010, FR-011, FR-012, FR-013, FR-022, FR-023
Location: `lib/task-service.mjs` (plain module)
Responsibility: carry out create, list, edit, status change and delete against an injected task store (interface I-2), using C-001 for validation. Returns a typed outcome for every call (`ok`, `invalid`, `invalid_status`, `not_found`, `error`) and never throws to the caller. On `invalid` and `error` it returns the submitted values so the form can be refilled (FR-004, FR-023). Each change is one store call: nothing is changed on failure and nothing is retried (FR-023). Edits and status changes are plain overwrites, so the change saved last wins (FR-013). A store call that reports no row means the task was deleted (FR-012, FR-022). Delete moves the task to the recycle bin: the store sets `deleted_at`, and the task leaves the list. `restoreTask` clears `deleted_at` within 30 days of the delete and puts the task back in the list with its stored values; tasks deleted more than 30 days ago are purged at the next successful sign-in. A store error is reported to C-010 as `server_error` with the operation name and error code only.

### C-003 Postgres task store

Source: FR-014, NFR-009
Location: `app-server/pg-task-store.mjs` (thin layer, uses `pg`)
Responsibility: implement interface I-2 over the `tasks` table with parameterised single-statement SQL through a shared `pg` Pool on `DATABASE_URL` (pooled). The Pool's `error` event is handled and reported to C-010 (code only), so an idle-connection failure is neither printed by default nor crashes the process. Keeps every task until it is deleted; recovery relies on Neon's standard backup and point-in-time restore (NFR-009). Unit tests use an in-memory store with the same interface (`lib/memory-task-store.mjs`) that can be switched to fail every call (for FR-023 tests).

### C-004 Access and session rules

Source: FR-015, FR-016, FR-019, FR-020
Location: `lib/access.mjs` (plain module, uses `node:crypto`)
Responsibility: decide whether an identity is allowed (verified e-mail equal, case-insensitively, to the allowed account read for this request from C-013); create session tokens (32 random bytes, base64url) and their SHA-256 hashes; decide the state of a stored session at each request from the session row and the allowed account read for this request: `valid`, `expired` (now is at or after `created_at` plus 30 days; `created_at` is the only field the rule uses), `account_changed` (session e-mail differs from the allowed account, or no allowed account is set), or `none`.

### C-005 Postgres session store

Source: FR-018, FR-019, FR-020
Location: `app-server/pg-session-store.mjs` (thin layer, uses `pg`, same Pool as C-003)
Responsibility: implement interface I-3 over the `sessions` table: create a session row, find it by token hash, delete it (sign-out, expiry, account change), and delete rows older than 30 days at each successful sign-in. A storage failure rejects with an error carrying `code`; C-005 does not catch it.

### C-006 Request guard

Source: FR-017, FR-019, FR-020, FR-023
Location: `app-server/guard.mjs` (thin), decision logic in `lib/guard-rules.mjs` (plain)
Responsibility: called first by every page and every server action. Reads the `ttl_session` cookie, looks up the session (C-005), reads the allowed account (C-013), and asks C-004 for the state. Returns one of:
- `owner`: the state is `valid`; the caller continues.
- `signin`: no cookie, no row, `expired` or `account_changed`. The guard deletes the row (if any) and the cookie and redirects to `/signin`. A server action submitted this way stores nothing and the typed input is not kept (FR-017, FR-019, FR-020).
- `error`: the session lookup or the allowed-account read failed. The guard deletes nothing (the session stays), logs `server_error` with operation `guard` and the error code through C-010, and returns `error` to the caller, which shows the fixed message: a page shows it with no task data; a server action returns the error state with the typed values kept, and stores nothing (FR-023). It is fail-closed: no task data is read or changed while the guard cannot decide.
Not implemented as Next.js middleware, because the check needs the database.

### C-007 Google sign-in

Source: FR-015, FR-016, NFR-008
Location: `app/auth/google/route.js`, `app/auth/google/callback/route.js`; logic in `lib/oidc.mjs` (plain: builds the authorisation URL and redirect URI, checks `state`, the PKCE verifier, and the ID token claims `iss`, `aud`, `exp`, `email_verified`)
Responsibility: run the Google OpenID Connect authorisation code flow with `state` and PKCE using plain `fetch` (no auth library). The redirect URI is always `APP_BASE_URL + "/auth/google/callback"`, built from the configured `APP_BASE_URL` (I-5), never from the request host; it must equal the single redirect URI registered on the Google OAuth client. On callback it exchanges the code at Google's token endpoint over TLS, reads the ID token claims, reads the allowed account (C-013) and asks C-004 whether the identity is allowed.
- Allowed: creates a session (C-005), sets the cookie, redirects to `/`.
- Not allowed (including when no allowed account is set): creates no session, stores nothing, logs `signin_refused` (C-010), and redirects to `/signin?refused=1`, which shows the refusal message and no task data.
- Failure (state mismatch, failed exchange, invalid token, missing configuration): logs `signin_failed` with the reason and redirects to `/signin`.
- Failure of the allowed-account read or the session insert: logs `server_error` and redirects to `/signin?error=1`, which shows the fixed message "Something went wrong. Your change was not saved. Please try again."; no session is created.
Active only in `google` mode (C-008); always the mode on the production deployment.

### C-008 UAT demo sign-in and sign-in mode

Source: FR-021, FR-015, FR-016
Location: `app/auth/demo/route.js`; mode decision in `lib/auth-mode.mjs` (plain)
Responsibility: decide the sign-in mode and, in `demo` mode, offer two seeded demo identities on the sign-in page: "Demo owner" (`demo-owner@uat.invalid`) and "Demo not allowed" (`demo-other@uat.invalid`). Both go through exactly the same allowed-account read (C-013), allow check (C-004), session creation and refusal path as Google sign-in (C-007, including its failure handling).
`authMode(env)` rules, in order:
1. `VERCEL_ENV=production` → `google`, whatever `AUTH_MODE` says.
2. `AUTH_MODE` is `google` or `demo` → that value.
3. `AUTH_MODE` unset and `VERCEL_ENV=preview` → `google` (fail-safe: UAT must set `demo` explicitly).
4. `AUTH_MODE` unset and `VERCEL_ENV` unset (project check, local run) → `demo`.
In `google` mode the demo route answers 404 and no demo button is shown. The UAT link is reached only through Vercel deployment protection (C-012).

### C-009 Web interface

Source: FR-001, FR-004, FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-018, FR-022, FR-023, NFR-001, NFR-002, NFR-003, NFR-004
Location: `app/` (Next.js App Router pages and server actions)
Responsibility: render the sign-in page, the task list with the create form, the edit page and the delete confirmation page; call C-006 first and then C-002; render every outcome as defined in I-1. Specifically:
- Create and edit forms use React `useActionState` with the server action. The action returns `{ values, errors, message }`; the form renders `values` back into the fields, field messages beside the fields (`aria-describedby`), and the fixed message above the form. This works with JavaScript off as well: the form posts to the server action, and Next.js server-renders the page with the returned state, so typed values are kept in both cases (FR-004, FR-023; proven by P-008).
- Each task row has its own status form: a `<select name="status">` with the visible label "Status" and an "Update status" submit button. No change happens on selection alone.
- Status change and delete have no typed input; their outcomes are shown by redirecting to `/` with a `notice` query parameter, and the list is re-read, so it shows the stored values (FR-009, FR-012, FR-022, FR-023).
- The "Sign out" button is a form posting to the `signOut` action.
Uses native HTML forms, `<label>` on every field, standard buttons and links (keyboard operable), a single-column responsive layout without fixed widths (no horizontal scroll at 390 and 1280 pixels), and no browser-specific APIs.

### C-010 Safe logger and error boundary

Source: NFR-007, NFR-008
Location: `lib/log.mjs` (plain), `app-server/safe.mjs` (thin wrapper), `app/error.js`, `app/global-error.js`
Responsibility: be the only way server code writes to the logs. `logEvent` writes one JSON line per event to standard output, which Vercel records in its runtime logs, and accepts only the allowlisted fields `event`, `operation`, `taskId`, `reason`, `errorCode`, `errorName`, `time`; any other field is dropped, so a task title or description cannot reach a log. Driver error messages and stack traces are never logged, because a Postgres error message can echo a value.
Every page, server action and route handler body runs inside `safe(operation, fn)`, which catches any thrown error, re-throws Next.js control-flow signals (redirect, not-found) with `unstable_rethrow` from `next/navigation`, logs other errors as `server_error` with `operation`, `errorName` and `errorCode`, and returns the caller's error outcome (fixed message). No error therefore escapes to Next.js's default error logging. `app/error.js` and `app/global-error.js` are a last line that render the fixed message with no task data; they do not log. Events: `signin_refused` (reason `not_allowed`), `signin_failed` (reason `state_mismatch`, `token_exchange`, `invalid_token`, `config`), `server_error` (operation, errorCode).

### C-011 Database migration

Source: FR-014, FR-021
Location: `scripts/migrate.mjs`, run by the build command
Responsibility: create the `tasks` and `sessions` tables and the index if they are missing, connecting with `DATABASE_URL_UNPOOLED` (Neon direct connection) or, when that variable is not set, `DATABASE_URL` (the project check's plain Postgres), and holding a Postgres advisory lock (`pg_advisory_lock`) for the duration so two concurrent builds do not race. Additive and idempotent only; it never drops or rewrites data. With neither variable set it exits with an error and the build fails.

### C-012 Deployment configuration

Source: NFR-005, NFR-006, FR-021, NFR-009
Location: Vercel project settings, Vercel Edge Config stores, and `next.config.mjs`
Responsibility: two Vercel environments.
- Preview (UAT): Vercel deployment protection on; Neon UAT database; `AUTH_MODE=demo`; an Edge Config store "ttl-uat" connected to the Preview environment (`EDGE_CONFIG` scoped to Preview) with item `allowedGoogleEmail = "demo-owner@uat.invalid"`.
- Production: Neon production database; `AUTH_MODE=google`; `APP_BASE_URL` = the production URL; `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for an OAuth client whose only redirect URI is `APP_BASE_URL/auth/google/callback`; an Edge Config store "ttl-production" connected to the Production environment with item `allowedGoogleEmail` = the owner's Google e-mail.
The owner changes or removes the allowed account by editing or deleting the `allowedGoogleEmail` item of the production Edge Config store in the Vercel dashboard; no redeploy is needed. Vercel serves the production domain over HTTPS and redirects plain HTTP to HTTPS; `next.config.mjs` adds `Strict-Transport-Security`. Neon's standard backup and restore cover recovery.

### C-013 Allowed-account source

Source: FR-015, FR-020
Location: `app-server/allowed-account.mjs` (thin, uses `@vercel/edge-config`), source rules in `lib/allowed-account-source.mjs` (plain)
Responsibility: return the allowed account for the current request, read fresh at each request (no application-level cache).
- On a Vercel deployment (`VERCEL_ENV` is `preview` or `production`): read item `allowedGoogleEmail` with `get()` from the Edge Config store in `EDGE_CONFIG`. A missing or empty item means no allowed account (everyone is refused, FR-020 "removed"). If `EDGE_CONFIG` is not set or the read fails, it throws, and callers treat this as a server error (fail closed, C-006, C-007). The environment-variable fallback is refused on Vercel deployments.
- Outside Vercel (`VERCEL_ENV` unset: project check, local run): read `ALLOWED_GOOGLE_EMAIL`; when unset, use `demo-owner@uat.invalid`.

# Interfaces

### I-1 HTTP routes and outcomes (C-009, C-007, C-008)

| Route | Method | Behaviour |
| --- | --- | --- |
| `/` | GET | Guard (C-006). `owner`: list newest first with the create form; "No tasks yet" when empty; a `notice` message above the list (table below). Guard `error` or `list()` failure: the fixed message "Something went wrong. Your change was not saved. Please try again." and no task data |
| `/signin` | GET | Sign-in page: "Sign in with Google" (google mode) or the two demo buttons (demo mode); `?refused=1` shows "This Google account is not allowed to use Task Tracker Lite"; `?error=1` shows the fixed message; never task data |
| `/auth/google` | GET | Sets short-lived (10 minutes) `state` and PKCE cookies, redirects to Google with `redirect_uri = APP_BASE_URL/auth/google/callback` |
| `/auth/google/callback` | GET | Completes sign-in as in C-007 |
| `/auth/demo` | POST | Body `identity=owner` or `identity=other`; demo mode only, otherwise 404 |
| `/tasks/[id]/edit` | GET | Guard; edit form with stored values, "Save" and a "Cancel" link to `/` that stores nothing (FR-010); task missing redirects to `/?notice=gone`; store failure shows the fixed message |
| `/bin` | GET | Guard; the recycle bin: tasks deleted in the last 30 days, newest first, each with a "Restore" button (posts `restoreTask`); "The recycle bin is empty" when there are none |
| `/tasks/[id]/delete` | GET | Guard; shows "Delete this task? This cannot be undone." with a "Confirm" button (posts `deleteTask`) and a "Cancel" link to `/` that stores nothing (FR-011); task missing redirects to `/?notice=gone` |

Notice values on `/` (message shown above the re-read list, which shows stored values):

| `notice` | Message | Set by |
| --- | --- | --- |
| `gone` | "This task no longer exists" | `editTask`, `setStatus`, `deleteTask` on `not_found`; edit and delete pages on a missing task |
| `status_not_allowed` | "This status is not allowed" | `setStatus` on `invalid_status` (FR-009) |
| `error` | "Something went wrong. Your change was not saved. Please try again." | `setStatus` and `deleteTask` on `error` or guard `error` |

Server actions (all run in `safe()` and call the guard first; on guard `signin` they redirect to `/signin` and store nothing):

| Action | Input | Outcome handling |
| --- | --- | --- |
| `createTask` | `title`, `description` | `ok`: redirect `/`; `invalid`: action state with field messages and values; `error` or guard `error`: action state with the fixed message and values |
| `editTask` | `id`, `title`, `description` | `ok`: redirect `/`; `invalid`: action state with field messages and values; `not_found`: redirect `/?notice=gone`; `error` or guard `error`: action state with the fixed message and values |
| `setStatus` | `id`, `status` | `ok`: redirect `/`; `invalid_status`: redirect `/?notice=status_not_allowed`; `not_found`: `/?notice=gone`; `error` or guard `error`: `/?notice=error` |
| `deleteTask` | `id` (from the confirmation page) | `ok`: redirect `/`; `not_found`: `/?notice=gone`, nothing else changes; `error` or guard `error`: `/?notice=error` |
| `restoreTask` | `id` (from `/bin`) | `ok`: redirect `/`; `not_found` (purged or never deleted): `/bin?notice=gone`; `error` or guard `error`: `/bin?notice=error` |
| `signOut` | none | Deletes the session row and cookie, redirects `/signin`; if the delete fails, the cookie is still cleared, `server_error` is logged, and `/signin` is shown |

### I-2 Task store (C-002 to C-003 and the in-memory store)

All functions are async; a storage failure rejects with an error carrying `code`.

| Function | Returns |
| --- | --- |
| `insert({ title, description, status })` | the stored task `{ id, title, description, status, createdAt }` |
| `list()` | all tasks ordered by `createdAt` descending, then `id` descending |
| `get(id)` | the task, or `null` (edit and delete pages) |
| `update(id, { title, description })` | the updated task, or `null` when no row has that id |
| `updateStatus(id, status)` | the updated task, or `null` when no row has that id |
| `remove(id)` | sets `deleted_at = now()`; `true` when a row was marked, `false` when none existed |
| `listDeleted()` | tasks with `deleted_at` in the last 30 days, newest first |
| `restore(id)` | clears `deleted_at`; the task, or `null` when no deleted row has that id |
| `purgeDeleted(cutoff)` | number of rows removed whose `deleted_at` is before `cutoff` |

A malformed `id` (not a UUID) is treated as `null` / `false` by the service before reaching the store.

### I-3 Session store (C-006, C-007, C-008 to C-005)

All functions are async; a storage failure rejects with an error carrying `code`.

| Function | Returns |
| --- | --- |
| `create({ tokenHash, accountEmail, createdAt })` | nothing |
| `find(tokenHash)` | `{ tokenHash, accountEmail, createdAt }` or `null` |
| `remove(tokenHash)` | nothing |
| `removeOlderThan(cutoff)` | number removed (`cutoff = now − 30 days`) |

### I-4 Plain module functions (unit-tested with `node --test`)

| Module | Functions |
| --- | --- |
| `lib/task-rules.mjs` | `validateTaskInput({ title, description }) → { ok, values, errors }`, `isAllowedStatus(s)`, `STATUSES`, `INITIAL_STATUS` |
| `lib/task-service.mjs` | `createTask(store, input)`, `listTasks(store)`, `getTask(store, id)`, `editTask(store, id, input)`, `setStatus(store, id, status)`, `deleteTask(store, id)`, `restoreTask(store, id)`, `listDeleted(store)`; each returns `{ kind, ... }` |
| `lib/access.mjs` | `isAllowed({ email, emailVerified }, allowedEmail)`, `newSessionToken() → { token, tokenHash }`, `hashToken(token)`, `sessionState(session, now, allowedEmail)`, `SESSION_DAYS = 30` |
| `lib/guard-rules.mjs` | `decideGuard({ cookie, lookup, allowed, now }) → 'owner' | 'signin' | 'error'`, where `lookup` and `allowed` are `{ ok, value }` or `{ ok: false }` |
| `lib/oidc.mjs` | `redirectUri(appBaseUrl)`, `authorizationUrl(config, state, codeChallenge)`, `checkIdTokenClaims(claims, config, now)` |
| `lib/auth-mode.mjs` | `authMode(env) → 'google' | 'demo'` (rules in C-008) |
| `lib/allowed-account-source.mjs` | `allowedAccountSource(env) → 'edge-config' | 'env'`, `envAllowedAccount(env)` |
| `lib/log.mjs` | `logEvent(fields, write = console.log)` |

### I-5 Configuration (environment variables and Edge Config)

| Variable | Used by | UAT (Vercel preview) | Production | Project check / local |
| --- | --- | --- | --- | --- |
| `DATABASE_URL` | C-003, C-005 (pooled); C-011 fallback | Neon UAT database (set by the Neon integration) | Neon production database | the check's Postgres service connection string |
| `DATABASE_URL_UNPOOLED` | C-011 (direct) | Neon UAT database | Neon production database | not needed (C-011 falls back to `DATABASE_URL`) |
| `EDGE_CONFIG` | C-013 | store "ttl-uat" | store "ttl-production" | not used |
| `ALLOWED_GOOGLE_EMAIL` | C-013 fallback | ignored | ignored | optional; default `demo-owner@uat.invalid` |
| `AUTH_MODE` | C-008 | `demo` | `google` (forced) | optional; default `demo` |
| `APP_BASE_URL` | C-007 | not used (demo mode) | the production URL, e.g. `https://<domain>` | not used |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | C-007 | not used | set | not used |
| `VERCEL_ENV` | C-008, C-013, cookie flags | `preview` (set by Vercel) | `production` (set by Vercel) | unset |

Edge Config item: `allowedGoogleEmail` (string, a Google e-mail address).

The project check on GitHub needs only `DATABASE_URL`, pointing at its Postgres service; ci.json, written from the Technology decisions table, declares the `postgres` service and the commands. With `VERCEL_ENV` unset, every other value defaults as above, so the build migrates the check's database and the started product signs in with the demo identities. The session cookie's `Secure` flag is set only when `VERCEL_ENV` is set (deployments are HTTPS only), so the cookie also works on the check's `http://localhost`.

# Data

### Table `tasks`

| Column | Type | Rule |
| --- | --- | --- |
| `id` | `uuid` primary key, default `gen_random_uuid()` | |
| `title` | `text` not null | `char_length(title) between 1 and 200` (stored trimmed) |
| `description` | `text` not null default `''` | `char_length(description) <= 5000` |
| `status` | `text` not null | `in ('todo','in_progress','done')`; new tasks `todo` |
| `created_at` | `timestamptz` not null default `now()` | list order |
| `deleted_at` | `timestamptz` null | set by delete; a row with `deleted_at` is in the recycle bin, not the list |

Index: `tasks_created_at_idx` on `(created_at desc, id desc)`.
The checks repeat C-001's rules as a last line of defence; C-001 is the rule that produces the user-facing messages.

### Table `sessions`

| Column | Type | Rule |
| --- | --- | --- |
| `token_hash` | `text` primary key | SHA-256 of the cookie token, hex; the raw token is never stored |
| `account_email` | `text` not null | e-mail of the identity that signed in |
| `created_at` | `timestamptz` not null | sign-in time; the only input to the 30-day rule (C-004) |

### Cookie

`ttl_session`: the raw session token; `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age` 30 days, `Secure` on Vercel deployments. The server-side check in C-004 is authoritative; the cookie lifetime is only a convenience.

### Edge Config

One store per Vercel environment with the single item `allowedGoogleEmail`. It is deployment configuration edited by the owner in the Vercel dashboard, not an in-app screen.

### Data separation and retention

UAT and production use separate Neon databases and separate Edge Config stores (FR-021, AC-025). Tasks are kept until deleted (FR-014); a deleted task stays in the recycle bin for 30 days, where the owner can restore it, and is then removed permanently. No data about a refused sign-in is stored (FR-016); only the log event. Session rows older than 30 days are deleted at the next successful sign-in.

# Decisions and deferrals

### Technology decisions

| Decision | Choice | Decided by |
| --- | --- | --- |
| Runtime | Node.js 24 | U0APPROVER1 2026-11-30 (OI-005) |
| Framework | Next.js (App Router) with the `pg` (node-postgres) driver and `@vercel/edge-config`; Google sign-in with plain `fetch`, no auth library | U0APPROVER1 2026-12-01 |
| Storage | Neon Postgres from the Vercel Marketplace, separate databases for UAT and production, migrations over the direct (unpooled) connection string; the allowed account in Vercel Edge Config, one store per environment, read at each request | U0APPROVER1 2026-11-30 (OI-006); Edge Config U0APPROVER1 2026-12-01 |
| Production sign-in | Sign in with Google (OAuth / OpenID Connect); only the owner's Google account, read at runtime from Edge Config, is allowed | U0APPROVER1 2026-11-30 (OI-007); Edge Config U0APPROVER1 2026-12-01 |
| UAT hosting | Vercel preview deployment | U0APPROVER1 2026-11-30 (OI-008) |
| UAT sign-in | Named demo identities (owner and not-allowed), seeded in configuration, behind Vercel deployment protection | U0APPROVER1 2026-11-30 (OI-009, OI-011) |
| Release hosting | Vercel production deployment | U0APPROVER1 2026-11-30 (OI-010) |
| Install command | `npm ci` | U0APPROVER1 2026-12-01 |
| Build command | `npm run build` | U0APPROVER1 2026-12-01 |
| Start command | `npm run start` | U0APPROVER1 2026-12-01 |
| Test command | `node --test` | U0APPROVER1 2026-12-01 |

In `package.json`, the `build` script is `node scripts/migrate.mjs && next build` and the `start` script is `next start`. The unit tests that `node --test` finds (`lib/**/*.test.mjs`) import only `lib/` modules and Node built-ins, so they run in the build sandbox without network or installed packages. The project check on GitHub installs the packages, runs the build against a Postgres, starts the product and walks SRS scenarios SC-001 to SC-003 in real browsers.

### Further decisions by the owner

| Question | Answer | Decided by |
| --- | --- | --- |
| How a change of the allowed account takes effect (FR-020) | Read it at runtime from Vercel Edge Config; no redeploy | U0APPROVER1 2026-12-01 |
| What happens when Edge Config cannot be read | Fail closed: no one gets in, nothing is stored; pages show the fixed message with no task data; a submitted change shows the fixed message with the typed input kept; sessions are not deleted; the error is logged | U0APPROVER1 2026-12-01 |
| Where there is no Edge Config (project check, local) | Read `ALLOWED_GOOGLE_EMAIL`; this fallback is refused on Vercel deployments | U0APPROVER1 2026-12-01 |

### Edges of the decisions

- Allowed-account change (FR-020): the owner edits or deletes `allowedGoogleEmail` in the production Edge Config store. Once Edge Config has propagated the change (Vercel states seconds), the next request of an open session of the old account finds `account_changed`; the guard deletes the row and cookie and shows the sign-in page, and a form being submitted at that moment is refused and not kept (FR-017, FR-019). The old account is then refused at sign-in with the FR-016 message. Setting the item back restores access; tasks are untouched.
- Edge Config or database unavailable: fail closed as decided above; sessions stay, so access returns without signing in once the store is back.
- Migrations in the build (C-011): additive and idempotent, so a running deployment keeps working while a new build migrates. If a migration fails the build fails and the previous deployment stays live. A release is undone with Vercel's rollback to the previous deployment; the additive tables stay and do no harm. The round-2 schema (no `tasks.updated_at`, no `sessions.expires_at`) is the first schema; no database exists yet.
- Demo mode (C-008): cannot be switched on in production; there the demo route answers 404 and the sign-in page shows only Google. A refused demo identity sees the same refusal message as a refused Google account.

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
Reason: decided by the owner (U0APPROVER1, 2026-12-01). Next.js is Vercel's native framework, so UAT preview and production deployments need no adapter; server actions with native forms and `useActionState` give keyboard-operable forms that keep input with or without JavaScript (NFR-003, NFR-004, FR-004) with little hand-written routing.

### D-002 Where the logic lives

Options: plain modules under `lib/` with injected stores and config, wrapped by a thin Next.js, `pg` and Edge Config layer; logic written directly in server actions and route handlers
Chosen: plain modules with injected stores and config
Reason: the build sandbox runs only `node --test` without packages; validation (FR-002, FR-003, FR-009), outcomes (FR-012, FR-022, FR-023), guard decisions and session rules (FR-019, FR-020) must be unit-testable there, which is impossible if they import Next.js, `pg` or `@vercel/edge-config`.

### D-003 Session mechanism

Options: opaque random token in a cookie with a server-side `sessions` table; stateless signed cookie (JWT) with no server-side record
Chosen: opaque token with a `sessions` table
Reason: "Sign out" must end the session (FR-018), which a stateless cookie cannot guarantee if a copy exists; the 30-day limit (FR-019) and the account-change check (FR-020) are enforced at each request on the server either way, and the database is already present.

### D-004 Concurrent changes from two tabs

Options: last write wins with plain `UPDATE ... WHERE id = $1`; optimistic locking with a version column that refuses stale writes
Chosen: last write wins
Reason: FR-013 requires that the change saved last is kept (AC-015, AC-035); optimistic locking would refuse it. The row count of the same statement detects a deleted task (FR-012, FR-022).

### D-005 Google sign-in implementation

Options: hand-written OpenID Connect code flow with `state` and PKCE using `fetch`; an authentication library (Auth.js)
Chosen: hand-written flow with `fetch`
Reason: decided by the owner with the framework (U0APPROVER1, 2026-12-01). One provider and one allowed account need only the authorisation redirect, the code exchange and claim checks; the claim checks sit in a plain module that the sandbox can test, and no library session model competes with D-003.

### D-006 UAT sign-in mechanism

Options: demo identities that pass through the same allow check as Google, enabled by `AUTH_MODE=demo` outside production; real Google sign-in on preview deployments with test Google accounts
Chosen: demo identities through the same allow check
Reason: OI-009 and OI-011 decided seeded demo identities behind deployment protection (FR-021). Preview URLs change per deployment and cannot be registered as Google redirect URIs reliably; routing the demo identities through C-004 and C-013 means AC-023 and AC-024 exercise the real allow and refusal path. Forcing `google` on production keeps demo sign-in out of the release.

### D-007 Delete confirmation

Options: a server-rendered confirmation page with Confirm and Cancel; the browser's `confirm()` dialog
Chosen: confirmation page
Reason: shows the exact SRS text (FR-011), works without client JavaScript, is keyboard operable (NFR-003) and is easy to walk through in the browser check; `confirm()` cannot be laid out for the 390-pixel width and is handled differently by browser automation.

### D-008 Database driver

Options: `pg` (node-postgres) over TCP; `@neondatabase/serverless` over HTTP/WebSocket
Chosen: `pg`
Reason: decided by the owner with the framework (U0APPROVER1, 2026-12-01). The same driver works against Neon on Vercel and against the plain Postgres the project check runs, and supports the advisory lock the migration takes on the direct connection.

### D-009 When migrations run

Options: inside the build command before `next build`; a separate manual step before each deployment
Chosen: inside the build command
Reason: decided by the owner (U0APPROVER1, 2026-12-01). Every preview and production build migrates its own database, and the project check, which runs the build against a Postgres, gets the schema without an extra step.

### D-010 Source of the allowed account

Options: Vercel environment variable, applied by redeploying; Vercel Edge Config read at each request; a settings row in the Postgres database
Chosen: Vercel Edge Config read at each request
Reason: decided by the owner (U0APPROVER1, 2026-12-01). FR-020 requires an open session of the old account to end at its next request after the change in the deployment configuration; an environment variable applies only after a redeploy. Edge Config is deployment configuration edited in the Vercel dashboard and applies within seconds. A database row would need either an in-app screen, which the SRS excludes, or direct SQL, which is not deployment configuration.

### D-011 Behaviour when a store cannot be read

Options: fail closed (refuse, store nothing, keep sessions, show the fixed message, log); fail closed and also delete the session; fail open using the last known allowed account
Chosen: fail closed, sessions kept
Reason: decided by the owner (U0APPROVER1, 2026-12-01). Failing open could admit an account that was just removed (FR-020); keeping the session means the owner is not signed out by an outage; the fixed message and kept input follow FR-023.

# Prototype and proof

### P-001 Logic runs in the build sandbox

Claim: every unit test needs no installed package and passes under `node --test` without network.
Method: the build phase runs `node --test` in the sandbox; tests import only `lib/` and Node built-ins and use the in-memory task store and injected config.
Result: not yet run.
Evidence: pending — the build phase's sandbox test log.

### P-002 Migration on Neon through the direct connection, and on the check's Postgres

Claim: `scripts/migrate.mjs` creates the schema idempotently with an advisory lock over `DATABASE_URL_UNPOOLED`, falls back to `DATABASE_URL` in the project check, and request traffic works over the pooled `DATABASE_URL`.
Method: run the build twice against the UAT Neon database (the second run changes nothing); run the project check with only `DATABASE_URL` set.
Result: not yet run.
Evidence: pending — Vercel preview build log and the GitHub project check log.

### P-003 Google sign-in admits only the allowed account

Claim: the production deployment starts a session for the owner's Google account and refuses any other (FR-015, FR-016), using the redirect URI built from `APP_BASE_URL`.
Method: unit tests of `isAllowed`, `redirectUri` and `checkIdTokenClaims`; the owner signs in on production with his account and with another account (AC-017, AC-018).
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

### P-006 No task text in logs, on every error path

Claim: no task title or description reaches a log on any server error path — task service, guard, page render, route handlers, server actions, Pool errors (NFR-007) — while refused sign-ins and server errors are recorded (NFR-008).
Method: unit test that `logEvent` drops non-allowlisted fields and never writes an error message; unit test that `safe()` logs only `operation`, `errorName`, `errorCode` for an error whose message contains a task title, and re-throws redirect signals; automated test that creates, edits and deletes tasks with a failing task store and a failing session store and inspects captured output (AC-031); inspection of Vercel logs after a refused sign-in and a provoked error (AC-032).
Result: not yet run.
Evidence: pending — test log and the AC-032 hosting check.

### P-007 Demo sign-in cannot run in production

Claim: `authMode` returns `google` whenever `VERCEL_ENV=production`, whatever `AUTH_MODE` says, and follows the rules in C-008 otherwise.
Method: unit test of `lib/auth-mode.mjs` for every row of the rules; on the production deployment, POST to `/auth/demo` returns 404.
Result: not yet run.
Evidence: pending — unit test log and the release verification check.

### P-008 Typed input kept with JavaScript off

Claim: after an `invalid` or `error` outcome, the create and edit forms show the typed values with JavaScript enabled and disabled (FR-004, FR-023).
Method: browser test of AC-002 and AC-011 in the project check with JavaScript enabled, and the same steps with JavaScript disabled in one browser.
Result: not yet run.
Evidence: pending — project check browser test log.

### P-009 Store failure, including the session lookup (AC-034)

Claim: when the data store fails, create, edit, status change and delete each show the fixed message, change nothing, keep the typed title and description for create and edit, and do not retry, including when the failure hits the guard's session lookup before C-002 runs; `/` shows the fixed message and no task data.
Method: unit tests of `decideGuard` with a failing lookup and of C-002 with the failing in-memory store; automated test that stops the database connection and submits each change (AC-034).
Result: not yet run.
Evidence: pending — unit and automated test logs.

### P-010 Allowed-account change applies at the next request without a redeploy

Claim: after the production Edge Config item `allowedGoogleEmail` is changed, the next request of the old account's open session ends it, and setting it back restores access with all tasks (FR-020, AC-022); an Edge Config read failure fails closed and keeps the session.
Method: unit tests of `sessionState` and `decideGuard` with a changed and an unreadable allowed account; on UAT, change the item in the "ttl-uat" store while the demo owner is signed in, open the list, then set it back.
Result: not yet run.
Evidence: pending — unit test log and the owner's UAT check recorded in the UAT report.

# Traceability

| Requirement | Component | Note |
| --- | --- | --- |
| FR-001 | C-002, C-009, C-003 | create task |
| FR-002 | C-001 | title trim and length |
| FR-003 | C-001 | description length |
| FR-004 | C-002, C-009 | not saved, values kept (with or without JavaScript), message beside field |
| FR-005 | C-001, C-002 | initial status `todo` |
| FR-006 | C-009, C-003 | list newest first |
| FR-007 | C-009 | "No tasks yet" |
| FR-008 | C-002, C-009 | per-row status form with "Update status" |
| FR-009 | C-001, C-002, C-009 | `/?notice=status_not_allowed` with the stored status |
| FR-010 | C-002, C-009 | edit with the same rules; Cancel link stores nothing |
| FR-011 | C-009, C-002, C-003 | confirmation page; permanent delete |
| FR-012 | C-002, C-009 | `null` from store → `/?notice=gone` |
| FR-013 | C-002, C-003 | last write wins (D-004) |
| FR-014 | C-003, C-011 | Postgres persistence |
| FR-015 | C-007, C-004, C-005, C-013 | Google sign-in, allowed account only |
| FR-016 | C-007, C-004, C-010 | refusal message, no session, log only |
| FR-017 | C-006 | guard on every page and action |
| FR-018 | C-009, C-005 | sign out deletes session |
| FR-019 | C-004, C-006 | 30-day expiry from `created_at` |
| FR-020 | C-013, C-004, C-006, C-012 | allowed account read from Edge Config at each request (D-010) |
| FR-021 | C-008, C-012, C-011 | demo identities; separate UAT database and Edge Config |
| FR-022 | C-002, C-009 | delete of a deleted task → `/?notice=gone` |
| FR-023 | C-002, C-006, C-009, C-010 | no change, fixed message, input kept, no retry, including guard failures |
| NFR-001 | C-009 | standard HTML, no browser-specific APIs |
| NFR-002 | C-009 | responsive single-column layout |
| NFR-003 | C-009 | native forms, buttons, links |
| NFR-004 | C-009 | visible `<label>` on every field |
| NFR-005 | C-012 | Vercel HTTPS redirect and HSTS |
| NFR-006 | C-012, C-008 | Vercel deployment protection on preview |
| NFR-007 | C-010 | allowlisted log fields; `safe()` on every server path |
| NFR-008 | C-010, C-007 | refused sign-ins and server errors logged |
| NFR-009 | C-003, C-012 | Neon standard backup and restore |
