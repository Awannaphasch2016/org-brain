# Task Tracker Lite — Feature Issues

| Field | Value |
| --- | --- |
| Project id | task-tracker-lite-7655 |
| Status | Draft, for owner approval at the planning gate |
| Derived from architecture | `docs/architecture.md`, merge commit f460be2d20de6a17fd51c3d0cd2b8fd427f24421 |
| Architecture sha256 | c75332649f0f8167e275bfd3aabb80636158d3f769b36a5a27373aaf77c9d52e |
| Derived from SRS | `docs/srs.md`, merge commit 928fb43ae5d8dff4d36be806eadd35d67a1e4242 |
| Derived from TOR | `docs/tor.md`, TOR-001, merge commit 49934bec50b85ba1a37903062161d07978d4b7c0 |
| Owner and approver | Anak (PM, wewebplus) |

The approved architecture is split into nine feature issues. Each issue traces to one architecture component (`C-nnn`) and to the SRS requirements it delivers. No issue adds anything the frozen TOR or the architecture excludes. That means no multiple users or task assignment, no integrations, no payments, no analytics, no native apps, no task edit or delete, no self-registration, no in-app account actions, no lockout, and no conflict warning.

Dependency order: ISS-001 → ISS-002 → ISS-003 and ISS-006 → ISS-004 and ISS-007 → ISS-005 → ISS-008 and ISS-009. ISS-004 depends on ISS-003 because sign-in can only be tested against a provisioned account.

```mermaid
flowchart LR
    I1["ISS-001 Hosting"] --> I2["ISS-002 Data store"]
    I2 --> I3["ISS-003 Provisioning"]
    I2 --> I4["ISS-004 Auth and session"]
    I2 --> I6["ISS-006 Task create/list/detail"]
    I4 --> I5["ISS-005 Access guard"]
    I6 --> I7["ISS-007 Status change"]
    I3 --> I4
    I4 --> I8["ISS-008 Sign-in/out UI"]
    I5 --> I8
    I5 --> I9["ISS-009 Task UI"]
    I6 --> I9
    I7 --> I9
```

## ISS-001

Title: Set up the Vercel project, Node.js 24, environment scopes and UAT Deployment Protection
Source: C-007
Requirements: FR-021, FR-022, NFR-003
Depends: none
Acceptance: The Vercel project builds a Next.js (App Router) app on Node.js 24.x. Environment variables `DATABASE_URL`, `ACCOUNT_EMAIL`, `ACCOUNT_PASSWORD` and `ACCOUNT_REMOVE` are defined separately for the Preview scope (UAT database, demo identity) and the Production scope (production database, real account). With Deployment Protection (Vercel Authentication) on preview deployments, an unauthenticated browser on the UAT URL never receives an application response (AC-037, proof P-002). A plain HTTP request is redirected to HTTPS, and every page is served only over HTTPS (AC-025).

## ISS-002

Title: Postgres schema, versioned migrations and the data-access module
Source: C-005
Requirements: FR-018, FR-019, FR-023, NFR-005, NFR-006
Depends: ISS-001
Acceptance: Versioned migrations create `account` (with `CHECK id = 1`, unique `email`, `password_hash`, `created_at`), `session` (`token_hash` primary key, `account_id` foreign key with cascade delete, `created_at`, `last_seen_at`) and `task` (`uuid` id, title `CHECK` 1 to 200 characters, nullable description `CHECK` at most 2000, status `CHECK` in `todo`, `in_progress`, `done` with default `todo`, `created_at` default `now()`). `task` has no foreign key to `account`. The data-access module uses only parameterised SQL over TLS with `DATABASE_URL`, and each write is one statement, so a forced failure leaves no partial row (AC-021, AC-022). The schema has no TTL, scheduled deletion or task delete statement (AC-027), and the only personal data column is `account.email` (AC-028). Tasks survive a redeploy (AC-019, AC-020).

## ISS-003

Title: Provisioning step at deploy: run migrations and reconcile the single account
Source: C-006
Requirements: FR-001, FR-007, FR-020, FR-021, FR-023, FR-025, FR-026, NFR-004
Depends: ISS-002
Acceptance: A Node script runs in the Vercel build command before `next build`, applies migrations, then reconciles the account from the scope's environment variables. With no account it creates `id = 1` with a random salt and scrypt hash. Re-running with the same credentials changes nothing (AC-001). A changed password updates the hash and deletes all sessions (AC-031). A different email than the stored one fails the deploy with a non-zero exit and changes nothing. `ACCOUNT_REMOVE=true` deletes the account and its sessions by cascade (AC-032). Running again after removal re-creates the account, and every earlier task is still there with its latest status (AC-033). The script never reads or writes `task` (AC-020). The plain password is never written to the database (AC-026). Demo credentials from Preview fail in production (AC-036). The application has no registration route (AC-035). Proof P-001 evidence (deploy logs and table snapshots) is attached.

## ISS-004

Title: Authentication and session service: sign-in, sliding 8-hour session, sign-out
Source: C-003
Requirements: FR-003, FR-004, FR-005, FR-006, FR-024, FR-025, NFR-004
Depends: ISS-002, ISS-003
Acceptance: Sign-in trims input. A blank email or password returns "Email or password is incorrect" without a database lookup (AC-034). The correct email and password, verified against the scrypt hash in constant time, create a session: a random 256-bit token in an `HttpOnly; Secure; SameSite=Lax; Path=/` cookie, with only its SHA-256 hash stored (AC-003). A wrong email, wrong password or removed account returns the same generic message, creates no session, changes no data and keeps no failed-attempt counter (AC-004, AC-032). A session is valid only while its account exists and `now − last_seen_at ≤ 8 hours`. A valid request refreshes `last_seen_at`, and an expired row is deleted. Unit tests with an injected clock at 7h59m and 8h01m pass (AC-006, proof P-004). Sign-out deletes the session row and clears the cookie (AC-005).

## ISS-005

Title: Access guard in middleware and in every task server action and route handler
Source: C-002
Requirements: FR-002, FR-006
Depends: ISS-004
Acceptance: Every request except `GET /sign-in` and the sign-in submission without a valid session is redirected to `/sign-in`, returns no task data, and writes nothing (AC-002). The check runs both in Next.js middleware and at the start of every server action and route handler that reads or writes tasks. Automated tests that POST directly to the create-task and change-status actions with no cookie and with an expired cookie show the task count and status unchanged (AC-029, AC-030, proof P-003). After 8 hours of inactivity the next request shows the sign-in page (AC-006).

## ISS-006

Title: Task service: create, list and detail
Source: C-004
Requirements: FR-008, FR-009, FR-010, FR-011, FR-013, FR-019
Depends: ISS-002
Acceptance: Create trims the title and accepts only 1 to 200 characters, and accepts an empty description or one of at most 2000 characters. Otherwise it returns a field error and stores nothing (AC-009, AC-010, AC-011). A valid task is inserted with status `todo` and `created_at = now()` in one statement (AC-008). List returns every task ordered `created_at DESC, id DESC` (AC-012). Detail returns one task's title, description, status and creation date by id, or not found (AC-014). A forced database failure returns the save error and stores nothing (AC-021, proof P-005). The service has no update path for title or description and no delete path.

## ISS-007

Title: Task service: change status, last save wins
Source: C-004
Requirements: FR-014, FR-015, FR-016, FR-017, FR-019
Depends: ISS-006
Acceptance: A status change accepts only `todo`, `in_progress` or `done` and rejects any other value (AC-015). Any status can change to either of the other two, including from `done` back (AC-016). Selecting the current status writes nothing (AC-017). A change is a single unconditional `UPDATE task SET status = $new WHERE id = $id` with no version check, so two tabs end with the last save and no conflict warning (AC-018). A forced database failure returns the save error and leaves the stored status unchanged (AC-022, proof P-005).

## ISS-008

Title: Web UI: sign-in page and sign-out action
Source: C-001
Requirements: FR-003, FR-004, FR-005, FR-007, FR-020, FR-024, NFR-001, NFR-002
Depends: ISS-004, ISS-005
Acceptance: The sign-in page has email and password fields. A correct sign-in shows the task list (AC-003). A failed or blank sign-in shows only "Email or password is incorrect" (AC-004, AC-034). A "Sign out" action on every signed-in page ends the session and shows the sign-in page (AC-005). No page offers registration, password change or reset, email change, or account removal (AC-007, AC-035). Sign-in and sign-out work in current desktop Chrome, Edge, Firefox and Safari (AC-023) and complete in a phone-width window without sideways scrolling (AC-024).

## ISS-009

Title: Web UI: task list, create-task form, task detail and status control
Source: C-001
Requirements: FR-008, FR-009, FR-010, FR-011, FR-012, FR-013, FR-014, FR-015, FR-016, FR-019, NFR-001, NFR-002
Depends: ISS-005, ISS-006, ISS-007
Acceptance: The list at `/` shows every task with title and status ("To do", "In progress", "Done"), newest first (AC-012), or "No tasks yet" with a link to create a task (AC-013). The create form at `/tasks/new` saves a task and returns to the list (AC-008). A failing field shows its message next to the field and keeps the typed input (AC-009, AC-010, AC-011). Selecting a task opens `/tasks/[id]` with title, description, status and creation date (AC-014). The status control offers exactly the three statuses (AC-015) and shows the new status after saving (AC-016, AC-017). A failed save shows "Could not save. Please try again." and keeps the input or selection, without showing it as saved (AC-021, AC-022). No page offers task edit or delete. All of these work in current desktop Chrome, Edge, Firefox and Safari (AC-023), and in a phone-width window as a single column without sideways scrolling (AC-024).

# Coverage

| Component | Issues |
| --- | --- |
| C-001 Web UI | ISS-008, ISS-009 |
| C-002 Access guard | ISS-005 |
| C-003 Authentication and session service | ISS-004 |
| C-004 Task service | ISS-006, ISS-007 |
| C-005 Data store and data access | ISS-002 |
| C-006 Provisioning step | ISS-003 |
| C-007 Hosting and environments | ISS-001 |

Every SRS requirement (FR-001 to FR-026, NFR-001 to NFR-006) is delivered by at least one issue.
