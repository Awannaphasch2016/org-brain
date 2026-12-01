# Feature issues: Task Tracker Lite

| Field | Value |
| --- | --- |
| Project id | task-tracker-lite-1506 |
| Derived from architecture | docs/architecture.md, merge commit d3c94233104c82a5e1fb609e86493f08ceeec2eb |
| Architecture sha256 | 6623501058fa9005a7b734103de928c54622de9d061a06f7f274198fdd9be3de |
| Derived from SRS | docs/srs.md, merge commit 74c1ab38542095fa8b8725d6ccab654dac296af4 |
| Approver | Anak (PM), Slack user U0CFRUV378D |
| Status | Draft for approval |

This plan splits the approved architecture into reviewable feature issues. Every issue names the one architecture component it builds (`Source`), the SRS requirements it delivers, the issues it depends on (all in this plan), and an acceptance statement that a later test or check can verify. It adds no work that the TOR or the architecture excludes: no registration, no account screen, no undo, no filter, search or sort other than newest first, no integrations, no multi-user features.

Unit tests named below live in `lib/**/*.test.mjs`, import only `lib/` modules and Node built-ins, and run with `node --test` in the build sandbox (P-001). Browser tests run in the GitHub project check against its Postgres service (I-5). Hosting checks are carried out by the owner and recorded in the UAT report or the release verification.

Suggested order by cycle (project plan section 4): I-001 (create, list, persist): ISS-001 to ISS-005, ISS-013. I-002 (status, owner-only sign-in): ISS-006 to ISS-012, ISS-014 to ISS-016. I-003 (UAT and release): ISS-017 and ISS-018. ISS-013 and later page issues depend on the guard (ISS-009), so in I-001 the list page is built against the guard in demo mode.

## ISS-001

Title: Safe logger, `safe()` wrapper and error boundary pages
Source: C-010
Requirements: NFR-007, NFR-008
Depends: none
Acceptance: Unit tests show that `logEvent` writes one JSON line containing only the allowlisted fields (`event`, `operation`, `taskId`, `reason`, `errorCode`, `errorName`, `time`) and drops any other field, and never writes an error message or stack; that `safe(operation, fn)` given an error whose message contains a task title logs only `server_error` with `operation`, `errorName` and `errorCode`, returns the caller's error outcome, and re-throws Next.js redirect and not-found signals. `app/error.js` and `app/global-error.js` render "Something went wrong. Your change was not saved. Please try again." with no task data and do not log (P-006 unit part).

## ISS-002

Title: Task rules and fixed messages
Source: C-001
Requirements: FR-002, FR-003, FR-005, FR-009
Depends: none
Acceptance: Unit tests of `validateTaskInput` show that the title is trimmed and accepted at 1 and 200 code points and refused when empty after trimming ("Title is required") or at 201 ("Title is too long (200 characters at most)"); the description is accepted at 0 and 5,000 code points (not trimmed) and refused at 5,001 ("Description is too long (5,000 characters at most)"); lengths count Unicode code points (an emoji counts as 1). `STATUSES` is `todo`, `in_progress`, `done` with labels "To do", "In progress", "Done"; `INITIAL_STATUS` is `todo`; `isAllowedStatus` refuses any other value. `lib/messages.mjs` holds every fixed message listed in C-001 verbatim.

## ISS-003

Title: Database migration in the build, and package scripts
Source: C-011
Requirements: FR-014, FR-021
Depends: none
Acceptance: `scripts/migrate.mjs` creates the `tasks` table, the `tasks_created_at_idx` index and the `sessions` table exactly as in the architecture Data section, using `DATABASE_URL_UNPOOLED` or, when unset, `DATABASE_URL`, under `pg_advisory_lock`; a second run changes nothing; with neither variable set it exits non-zero. `package.json` has `build` = `node scripts/migrate.mjs && next build`, `start` = `next start`, and the project check (ci.json from the Technology decisions table: `npm ci`, `npm run build`, `npm run start`, `node --test`, a `postgres` service) runs the build with only `DATABASE_URL` set (P-002, check part).

## ISS-004

Title: Postgres task store and in-memory task store
Source: C-003
Requirements: FR-014, NFR-009
Depends: ISS-001, ISS-003
Acceptance: `app-server/pg-task-store.mjs` implements every I-2 function with parameterised single-statement SQL on a shared `pg` Pool over `DATABASE_URL`; `list()` orders by `created_at` desc, then `id` desc; `update`, `updateStatus` return `null` and `remove` returns `false` when no row has the id; the Pool `error` event is reported through `logEvent` with the code only. `lib/memory-task-store.mjs` implements the same interface, and unit tests show it can be switched to reject every call with an error carrying `code`. A task created in one browser session is still listed after signing out and in again (AC-016, browser test).

## ISS-005

Title: Task service with typed outcomes
Source: C-002
Requirements: FR-001, FR-004, FR-008, FR-010, FR-011, FR-012, FR-013, FR-022, FR-023
Depends: ISS-001, ISS-002, ISS-004
Acceptance: Unit tests against the in-memory store show that `createTask`, `listTasks`, `getTask`, `editTask`, `setStatus` and `deleteTask` never throw and return `ok`, `invalid`, `invalid_status`, `not_found` or `error` as defined in C-002; new tasks get status `todo`; `invalid` and `error` return the submitted values; a missing or malformed id gives `not_found`; with the failing store every change returns `error`, the store is called exactly once (no retry) and nothing is changed, and `server_error` is logged with the operation and code only; two successive edits keep the one saved last (FR-013, P-009 unit part).

## ISS-006

Title: Allowed-account source (Edge Config at runtime, environment fallback off Vercel)
Source: C-013
Requirements: FR-015, FR-020
Depends: none
Acceptance: Unit tests of `lib/allowed-account-source.mjs` show `allowedAccountSource` returns `edge-config` when `VERCEL_ENV` is `preview` or `production` and `env` when it is unset, and `envAllowedAccount` returns `ALLOWED_GOOGLE_EMAIL` or `demo-owner@uat.invalid` when unset. `app-server/allowed-account.mjs` reads `allowedGoogleEmail` with `get()` at every call with no application cache; a missing or empty item returns "no allowed account"; on a Vercel deployment a missing `EDGE_CONFIG` or a failed read throws, and the environment fallback is never used there.

## ISS-007

Title: Access and session rules
Source: C-004
Requirements: FR-015, FR-016, FR-019, FR-020
Depends: none
Acceptance: Unit tests show `isAllowed` accepts only a verified e-mail equal case-insensitively to the allowed account and refuses everything when no allowed account is set; `newSessionToken` returns a 32-byte base64url token and its SHA-256 hex hash, and `hashToken` gives the same hash; `sessionState` returns `none` for no session, `expired` at exactly `created_at` + 30 days and later, `account_changed` when the session e-mail differs from the allowed account or none is set, and `valid` otherwise (P-010 unit part).

## ISS-008

Title: Postgres session store
Source: C-005
Requirements: FR-018, FR-019, FR-020
Depends: ISS-003, ISS-004
Acceptance: `app-server/pg-session-store.mjs` implements every I-3 function on the same Pool as the task store, stores only the token hash, and does not catch storage errors (they reject with `code`); `removeOlderThan(now − 30 days)` deletes only older rows and returns the count. After "Sign out" the session row no longer exists and the old cookie no longer opens the list (AC-020, browser test).

## ISS-009

Title: Request guard on every page and server action (fail closed)
Source: C-006
Requirements: FR-017, FR-019, FR-020, FR-023
Depends: ISS-001, ISS-006, ISS-007, ISS-008
Acceptance: Unit tests of `decideGuard` show `owner` only for a `valid` session; `signin` for no cookie, no row, `expired` or `account_changed`; `error` when the session lookup or the allowed-account read fails. The thin guard deletes the row and cookie and redirects to `/signin` on `signin`, deletes nothing and logs `server_error` with operation `guard` on `error`. Opening `/` or submitting any action without a session shows the sign-in page and stores nothing (AC-019); a session older than 30 days is sent to sign-in (AC-021); with a failing session lookup, `/` shows the fixed message and no task data (P-009).

## ISS-010

Title: Sign-in mode and UAT demo sign-in
Source: C-008
Requirements: FR-021, FR-015, FR-016
Depends: ISS-001, ISS-006, ISS-007, ISS-008
Acceptance: Unit tests of `authMode` cover all four rules in C-008, including `google` whenever `VERCEL_ENV=production` whatever `AUTH_MODE` says, and `google` for preview with `AUTH_MODE` unset (P-007 unit part). `POST /auth/demo` with `identity=owner` starts a session through the same allowed-account read, allow check and session creation as Google sign-in; `identity=other` is refused with "This Google account is not allowed to use Task Tracker Lite", no session and a `signin_refused` log event; in `google` mode the route answers 404 (AC-023, AC-024 in the project check).

## ISS-011

Title: Google sign-in (OpenID Connect code flow with state and PKCE)
Source: C-007
Requirements: FR-015, FR-016, NFR-008
Depends: ISS-001, ISS-006, ISS-007, ISS-008, ISS-010
Acceptance: Unit tests show `redirectUri(APP_BASE_URL)` is always `APP_BASE_URL + "/auth/google/callback"`, `authorizationUrl` carries `state` and the S256 code challenge, and `checkIdTokenClaims` refuses a wrong `iss`, wrong `aud`, expired `exp` or `email_verified` false. `/auth/google` sets 10-minute `state` and PKCE cookies; the callback creates a session only for the allowed account, redirects a refused account to `/signin?refused=1` with no session and a `signin_refused` log, logs `signin_failed` with its reason on state mismatch, failed exchange, invalid token or missing configuration, and sends allowed-account read or session-insert failures to `/signin?error=1`. The routes are inactive in `demo` mode. On production the owner's account signs in and another account is refused (AC-017, AC-018 hosting check, P-003).

## ISS-012

Title: Sign-in page and sign-out
Source: C-009
Requirements: FR-018
Depends: ISS-009, ISS-010, ISS-011
Acceptance: `/signin` shows "Sign in with Google" in `google` mode and the "Demo owner" and "Demo not allowed" buttons in `demo` mode; `?refused=1` shows "This Google account is not allowed to use Task Tracker Lite" and `?error=1` shows the fixed message; the page never shows task data. The "Sign out" button posts to `signOut`, which deletes the session row and cookie and shows `/signin`; if the delete fails the cookie is still cleared and `server_error` is logged (AC-020).

## ISS-013

Title: Task list and create form
Source: C-009
Requirements: FR-001, FR-004, FR-006, FR-007, FR-023, NFR-001, NFR-002, NFR-003, NFR-004
Depends: ISS-005, ISS-009, ISS-012
Acceptance: Browser tests in the project check show that a task created with a title and description appears at the top of the list with status "To do" (AC-001, AC-005); an empty list shows "No tasks yet" (AC-006); an invalid title or description is not saved, the field message appears beside the field and the typed values stay, with JavaScript on and off (AC-002, AC-003, AC-004, P-008); with the store failing, the fixed message appears, nothing is saved and the typed values stay (AC-034 create part); `/` shows `notice` messages from I-1. The page works in Chromium, Firefox and WebKit, has no horizontal scroll at 390 and 1280 pixels, every field has a visible label and every control is keyboard operable (AC-026, AC-027, AC-028).

## ISS-014

Title: Per-task status change
Source: C-009
Requirements: FR-008, FR-009, FR-012, FR-023
Depends: ISS-013
Acceptance: Each task row has a "Status" select and an "Update status" button and nothing changes on selection alone; submitting a new status stores and shows it (AC-007, AC-008); a value outside the three statuses redirects to `/?notice=status_not_allowed` and the stored status is shown unchanged (AC-009); a task deleted meanwhile gives "This task no longer exists" (AC-014); a store failure gives `/?notice=error` with nothing changed (AC-034 status part).

## ISS-015

Title: Edit page
Source: C-009
Requirements: FR-010, FR-004, FR-012, FR-023
Depends: ISS-013
Acceptance: `/tasks/[id]/edit` shows the stored title and description with "Save" and a "Cancel" link; saving valid input stores it (AC-010); invalid input is not saved and keeps the typed values with JavaScript on and off (AC-011, P-008); Cancel stores nothing (AC-036); a missing task redirects to `/?notice=gone` (AC-014); two tabs saving in turn keep the change saved last (AC-015, AC-035); a store failure shows the fixed message, saves nothing and keeps the typed values (AC-034 edit part).

## ISS-016

Title: Delete confirmation and delete
Source: C-009
Requirements: FR-011, FR-012, FR-022, FR-023
Depends: ISS-013
Acceptance: `/tasks/[id]/delete` shows "Delete this task? This cannot be undone." with "Confirm" and a "Cancel" link; Confirm removes the task permanently and Cancel changes nothing (AC-012, AC-013); confirming a task already deleted in another tab gives "This task no longer exists" and changes nothing else (AC-033); a store failure gives `/?notice=error` with nothing deleted (AC-034 delete part).

## ISS-017

Title: UAT (Vercel preview) configuration and end-to-end scenarios
Source: C-012
Requirements: FR-021, NFR-006, FR-020
Depends: ISS-003, ISS-010, ISS-012, ISS-014, ISS-015, ISS-016
Acceptance: The Preview environment has deployment protection on, the Neon UAT database, `AUTH_MODE=demo`, and the "ttl-uat" Edge Config store with `allowedGoogleEmail = "demo-owner@uat.invalid"`; the preview build migrates the UAT database twice without change (P-002); opening the UAT link in a private window without a Vercel session does not reach the application (AC-030, P-004); UAT tasks do not appear in production (AC-025); changing `allowedGoogleEmail` while the demo owner is signed in ends the session at the next request and setting it back restores access with all tasks (AC-022, P-010). The project check walks SRS scenarios SC-001 to SC-003 and passes.

## ISS-018

Title: Production (Vercel) configuration, HTTPS and logging checks
Source: C-012
Requirements: NFR-005, NFR-009, FR-020
Depends: ISS-011, ISS-017
Acceptance: The Production environment has the Neon production database, `AUTH_MODE=google`, `APP_BASE_URL`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for an OAuth client whose only redirect URI is `APP_BASE_URL/auth/google/callback`, and the "ttl-production" Edge Config store with the owner's e-mail; `next.config.mjs` sends `Strict-Transport-Security`; plain HTTP to the production domain is redirected to HTTPS with no page content (AC-029, P-005); `POST /auth/demo` answers 404 (P-007); after a refused sign-in and a provoked error the Vercel logs show `signin_refused` and `server_error` and no task title or description (AC-031, AC-032, P-006); Neon backup and point-in-time restore are enabled for the production database (NFR-009, inspection). The production deployment is triggered by the gate approver after UAT is accepted (project plan section 4).
