# Task Tracker Lite — Architecture Design

| Field | Value |
| --- | --- |
| Document | Task Tracker Lite — Architecture Design (WP-SA-SD-01 structure model) |
| Project id | task-tracker-lite-7655 |
| Status | Draft, for owner approval at the architecture gate |
| Derived from SRS | `docs/srs.md`, merge commit 928fb43ae5d8dff4d36be806eadd35d67a1e4242 |
| Derived from TOR | `docs/tor.md`, TOR-001, merge commit 49934bec50b85ba1a37903062161d07978d4b7c0 |
| Owner and approver | Anak (PM, wewebplus) |

SRS baseline: 414de5c9cbd37ab454f50c7fec0316ee68025992e72f0ccb8c7b3ab2d6f86a23

# Introduction

This document describes how Task Tracker Lite will be built to meet the approved SRS. It elaborates the SRS and does not replace it or the frozen TOR. Where they differ, the TOR wins, then approved human decisions, then the reusable guidelines, then this design.

Task Tracker Lite is a small internal web application for exactly one user (Anak). The user signs in with an email and password, creates tasks (title and optional description), views the list and the details of a task, and changes a task's status among "To do", "In progress" and "Done". Tasks persist across sessions and deployments. The single account is created, re-passworded or removed only by a provisioning step at deploy.

The design is a single server-rendered Next.js (App Router) application on Node.js 24 LTS. It is hosted on Vercel, with a Vercel preview deployment behind Deployment Protection for UAT and a Vercel production deployment for the release. It stores data in managed Postgres, with separate databases for UAT and production. Each of these choices was confirmed by the owner (see Decisions and deferrals).

```mermaid
flowchart LR
    B["Browser (desktop or phone-width)"] -- "HTTPS" --> VP["C-007 Vercel edge (HTTPS; Deployment Protection on UAT)"]
    VP --> G["C-002 Access guard"]
    G --> UI["C-001 Web UI (pages and forms)"]
    UI --> AUTH["C-003 Authentication and session service"]
    UI --> TS["C-004 Task service"]
    AUTH --> DAL["C-005 Data store and data access"]
    TS --> DAL
    PROV["C-006 Provisioning step (runs at deploy)"] --> DAL
    DAL --> PG[("Managed Postgres: one database per environment")]
```

# Constraints

| Constraint | Source |
| --- | --- |
| Internal use only, by exactly one user. No component gives access to anyone other than that user, and none supports more users, roles or task assignment. | TOR 5.1, TOR 3.2 (1), TOR 3.2 (6), IS-005 |
| Browser-based interface only. There are no native apps. | TOR 5.1, TOR 3.2 (5) |
| No integrations with project-management or other third-party tools. No payments. No analytics beyond the task list and status. | TOR 3.2 (2), (3), (4) |
| No editing or deleting of tasks. No self-registration. No in-app password change or reset, email change, or account removal. No lockout. No conflict warning. | SRS section 3 (EL-001, EL-002, EL-003, EL-006, TEL-008) |
| Runtime: Node.js 24 LTS | Owner decision, register OI-001 (SRS OI-005) |
| Web framework: Next.js (App Router) | Owner decision, register OI-004 |
| Data store: managed Postgres from the Vercel Marketplace (for example Neon), with separate databases for UAT and production | Owner decision, register OI-002 (SRS OI-006) |
| Hosting: Vercel preview deployment behind Deployment Protection for UAT, and Vercel production deployment for the release | Owner confirmation, register OI-003 (SRS OI-008, OI-009, OI-010) |
| Sign-in: email and password for the single account, provisioned at deploy. Real account in production, one seeded demo identity in UAT. | Owner confirmation, register OI-003 (SRS OI-007, OI-009, OI-011) |
| All traffic over HTTPS | NFR-003 |
| Logging is limited to what the hosting platform provides. There is no performance, capacity or availability target. | SRS section 11 (EL-004) |

# Components

### C-001 Web UI

Source: FR-003, FR-005, FR-008, FR-009, FR-010, FR-011, FR-012, FR-013, FR-014, FR-015, FR-016, FR-019, FR-007, FR-020, NFR-001, NFR-002

Responsibility: the server-rendered pages and forms. These are:

- the sign-in page (email, password, the generic error "Email or password is incorrect")
- the task list (newest first; "No tasks yet" with a link to create a task when the list is empty)
- the create-task form, with a message next to the failing field and the typed input kept
- the task detail page (title, description, status, creation date)
- the status control, which offers exactly the three statuses
- the "Sign out" action

When a save fails, it shows "Could not save. Please try again." and keeps the input or the selection on screen. It offers no control for an excluded action: no edit, delete, registration, password change or reset, email change, or account removal. The layout is responsive, a single column at phone width, and does not scroll sideways (NFR-002). It targets the current desktop Chrome, Edge, Firefox and Safari (NFR-001).

### C-002 Access guard

Source: FR-002, FR-006

Responsibility: every request except `GET /sign-in` and the sign-in submission must carry a valid session from C-003. Otherwise the guard redirects to the sign-in page and runs no task read or write. The guard is applied in two places:

1. In Next.js middleware, for page navigation.
2. Again at the start of every server action and route handler that reads or writes tasks.

Server actions are reachable as direct POST requests, so middleware alone is not relied on (AC-029, AC-030).

### C-003 Authentication and session service

Source: FR-003, FR-004, FR-005, FR-006, FR-024, FR-025, NFR-004

Responsibility:

- **Sign-in.** Trim the input. Reject an empty or blank email or password with the generic message and without a database lookup. Look up the single account by email and verify the password against the stored salted scrypt hash in constant time. On success, create a session. On any failure (wrong email, wrong password, or no account because it was removed), return the same generic message, create no session, change no data, and keep no failed-attempt counter, so there is no lockout.
- **Session.** A random 256-bit token is set in a cookie with `HttpOnly; Secure; SameSite=Lax; Path=/`. Only a SHA-256 hash of the token is stored, in the `session` table, with `last_seen_at`.
- **Validation.** On each request, a session is valid only if its account still exists and `now − last_seen_at ≤ 8 hours`. A valid session's `last_seen_at` is then refreshed (sliding inactivity expiry). An expired session row is deleted, and the request is treated as not signed in.
- **Sign-out.** Delete the session row, clear the cookie, and show the sign-in page.

### C-004 Task service

Source: FR-008, FR-009, FR-010, FR-011, FR-013, FR-014, FR-015, FR-016, FR-017, FR-019

Responsibility: the server-side domain logic. Server validation is authoritative.

- **Create.** Trim the title, which must be 1 to 200 characters after trimming. The description must be empty or at most 2000 characters. The task is inserted with status `todo` and `created_at = now()` in a single statement. A failure returns field errors or the save error, and nothing is stored.
- **List.** All tasks, ordered `created_at DESC, id DESC`.
- **Detail.** Read one task by id.
- **Change status.** The target status must be one of the three values. If it equals the current status, nothing is written. Otherwise a single `UPDATE task SET status = $new WHERE id = $id` runs, with no version check, so the last save wins without a conflict warning. A failure leaves the stored status unchanged.
- There is no update path for the title or description, and no delete path.

### C-005 Data store and data access

Source: FR-018, FR-019, FR-023, NFR-005, NFR-006, NFR-004

Responsibility: managed Postgres, with one database for UAT (Preview scope) and one for production (Production scope). The connection string is a Vercel environment variable for each scope. A thin data-access module uses parameterised SQL through the provider's Node driver. Each write is one statement, so a failure leaves no partial change (FR-019). The schema is applied by versioned migrations during the deploy (C-006). The schema has no TTL, no scheduled deletion and no task delete statement (NFR-005). The only personal data is the account email (NFR-006). Recovery relies on the provider's built-in backup and point-in-time restore, with no recovery target (EL-004).

### C-006 Provisioning step

Source: FR-001, FR-007, FR-020, FR-021, FR-023, FR-025, FR-026

Responsibility: a Node script that runs at deploy, as part of the Vercel build command, before `next build`. It applies migrations and then reconciles the single account against environment variables set by the operator for that environment's scope:

- `ACCOUNT_EMAIL` and `ACCOUNT_PASSWORD`: if no account exists, the script creates it (`id = 1`) with a new random salt and a scrypt hash. If the account exists with the same email and a different password, it updates the hash and deletes all sessions. If the password is the same, it changes nothing, so the step is idempotent. If the account exists with a different email, the step fails the deploy and changes nothing, because the email can never be changed (EL-006).
- `ACCOUNT_REMOVE=true`: the script deletes the account row. Sessions are removed by cascade, and tasks are untouched.

The step never reads or writes the `task` table (FR-023). Tasks have no foreign key to the account, so a re-created account sees every earlier task (FR-026). There is no registration route anywhere in the application (FR-020). Production variables hold the real account. Preview variables hold the demo identity. Because the databases are separate, demo credentials fail in production (FR-021, AC-036). Plain passwords exist only in the operator-set environment variables and are never written to the database (NFR-004).

### C-007 Hosting and environments

Source: FR-022, NFR-003, FR-021

Responsibility: Vercel project configuration. The Node.js version is set to 24.x. UAT is a Vercel preview deployment with Deployment Protection enabled (Vercel Authentication, which covers preview URLs), so the application is reachable only after protection is passed (FR-022). The release is the Vercel production deployment. Vercel serves only over HTTPS, redirects HTTP to HTTPS, and the session cookie is `Secure` (NFR-003). Environment variables are scoped to Preview (UAT database and demo identity) and Production (production database and real account).

# Interfaces

| Id | Interface | Caller → callee | Contract | Components |
| --- | --- | --- | --- | --- |
| I-01 | `GET /sign-in`, sign-in submission (server action, POST) | Browser → app | Form fields `email` and `password`. On success it sets the session cookie and redirects to `/`. On failure it re-renders with "Email or password is incorrect". Reachable without a session. | C-001, C-003 |
| I-02 | Sign-out (server action, POST) | Browser → app | Deletes the session, clears the cookie, and redirects to `/sign-in` | C-001, C-003 |
| I-03 | `GET /` (task list) | Browser → app | Requires a session. Shows all tasks, newest first, each with title and status, or the empty state. | C-001, C-002, C-004 |
| I-04 | `GET /tasks/new` and the create-task server action (POST) | Browser → app | Requires a session. Fields `title` and `description`. Returns field errors, the save error, or a redirect to the list. | C-001, C-002, C-004 |
| I-05 | `GET /tasks/[id]` | Browser → app | Requires a session. Shows title, description, status and creation date, or not found. | C-001, C-002, C-004 |
| I-06 | Change-status server action (POST) | Browser → app | Requires a session. Fields `id` and `status` ∈ {`todo`, `in_progress`, `done`}. Returns success or the save error. The same status is a no-op. | C-001, C-002, C-004 |
| I-07 | Any other request without a valid session | Browser → app | Redirect to `/sign-in`. No task data is returned and nothing is written. | C-002 |
| I-08 | Provisioning step | Vercel build → Postgres | Environment variables `ACCOUNT_EMAIL`, `ACCOUNT_PASSWORD`, `ACCOUNT_REMOVE` and `DATABASE_URL`. Exit code 0 on success; non-zero fails the deploy. | C-006, C-005 |
| I-09 | Data access | App → Postgres | Parameterised SQL over TLS, using `DATABASE_URL` for the environment scope | C-005 |
| I-10 | Deployment Protection (UAT only) | Browser → Vercel edge | Vercel Authentication must be passed before any application response | C-007 |

Status values are shown to the user as "To do", "In progress" and "Done".

# Data

```mermaid
erDiagram
    ACCOUNT ||--o{ SESSION : "has (cascade delete)"
    ACCOUNT {
        smallint id PK "always 1 (CHECK id = 1)"
        text email UK "only personal data"
        text password_hash "scrypt, salt and parameters encoded"
        timestamptz created_at
    }
    SESSION {
        text token_hash PK "SHA-256 of the cookie token"
        smallint account_id FK
        timestamptz created_at
        timestamptz last_seen_at "8-hour sliding inactivity"
    }
    TASK {
        uuid id PK
        varchar title "1-200 chars after trim (CHECK)"
        varchar description "nullable, max 2000 (CHECK)"
        text status "CHECK in todo, in_progress, done; default todo"
        timestamptz created_at "default now()"
    }
```

- **Single account.** The `account.id` column is constrained to `1`, so at most one account can exist (FR-001).
- **Tasks are independent of the account.** There is no foreign key from tasks to the account, so removing and re-creating the account leaves tasks intact (FR-023, FR-026).
- **Constraints in the database.** Title length, description length and the status set are enforced by `CHECK` constraints as well as by C-004 (FR-009, FR-010, FR-014).
- **Retention.** Nothing is deleted or expired automatically (NFR-005). Only expired or signed-out session rows are deleted, and they hold no task data.
- **Personal data.** The only personal data stored is `account.email` (NFR-006).
- **Environments.** The UAT and production databases are separate. They share no data and no credentials.

# Decisions and deferrals

Decisions confirmed by the owner during this architecture phase. Each was asked through `ask_question` in Slack thread 1796038729.527199. The register ids (OI-001 to OI-004) are those of the project's open-items register as it stands for this phase. Where the SRS used a different id for the same item, it is given in brackets.

| Decision | Answer | Responder | Answered at | Register |
| --- | --- | --- | --- | --- |
| Runtime and version | Node.js 24 LTS (the proposed default, explicitly confirmed) | U0CFRUV378D (Anak) | 2026-11-30T14:54:56.831Z | OI-001 (SRS OI-005), resolved |
| Data store for UAT and production | Managed Postgres from the Vercel Marketplace (for example Neon), with separate UAT and production databases (the proposed default, explicitly confirmed) | U0CFRUV378D (Anak) | 2026-11-30T14:55:15.148Z | OI-002 (SRS OI-006), resolved |
| Production sign-in | Email and password for the single real account, created by the provisioning step at deploy. No self-registration. | U0CFRUV378D (Anak) | 2026-11-30T14:56:53.211Z | OI-003 (SRS OI-007, OI-011), resolved |
| UAT hosting and sign-in | Vercel preview deployment behind Deployment Protection, with one seeded, simulated demo identity | U0CFRUV378D (Anak) | 2026-11-30T14:56:53.211Z | OI-003 (SRS OI-008, OI-009), resolved |
| Release hosting | Vercel production deployment | U0CFRUV378D (Anak) | 2026-11-30T14:56:53.211Z | OI-003 (SRS OI-010), resolved |
| Web framework | Next.js (App Router), fixed at architecture | U0CFRUV378D (Anak) | 2026-11-30T14:59:08.258Z | OI-004, resolved |

Design choices made in this document. These are proposals approved with this architecture at its gate, and are compared under Candidates:

- Server-side sessions in Postgres with an 8-hour sliding inactivity window (D-003).
- Password hashing with Node's built-in `crypto.scrypt` and a per-account random salt (D-004).
- Provisioning as a build-time script driven by environment variables (D-005).
- Last save wins through an unconditional single-statement update (D-006).

Deferred to implementation. None of these affects behaviour, scope, acceptance, or the gate's technology and environment decisions:

- The specific Postgres provider's Node driver package and the migration tool. The constraints are parameterised SQL, versioned migrations, and running in the provisioning step.
- Visual styling. The only constraint is NFR-002 (no sideways scrolling at phone width).

No item in the open-items register is open for the architecture gate.

# Candidates

### D-001 Data store

Options: Managed Postgres (Vercel Marketplace, separate UAT and production databases); Managed Redis / key-value store; SQLite file on the host file system
Chosen: Managed Postgres, with separate UAT and production databases
Reason: Single-statement transactional writes meet FR-019. `ORDER BY created_at` meets FR-011. `CHECK` constraints back FR-009, FR-010 and FR-014. Data is durable across redeploys (FR-018), and the provider has built-in backups (EL-004). A key-value store is weaker for atomic, ordered and constrained data. A host file is not durable on Vercel. Confirmed by the owner (OI-002).

### D-002 Runtime and framework

Options: Node.js 24 LTS with Next.js (App Router); Node.js 22 LTS with Next.js; Node.js 24 with a framework-free server
Chosen: Node.js 24 LTS with Next.js (App Router)
Reason: Node 24 is the current LTS line and is supported on Vercel. Next.js is first-class on Vercel, and its server-rendered pages and server actions fit a small form-based app. Confirmed by the owner (OI-001, OI-004).

### D-003 Session mechanism

Options: Server-side session rows in Postgres with an opaque cookie token; Stateless signed or encrypted cookie (for example a JWT) with an expiry claim
Chosen: Server-side session rows in Postgres
Reason: Sliding 8-hour inactivity (FR-006) needs `last_seen_at` refreshed on each request. Sign-out (FR-005), a password change and account removal (FR-007, FR-025) must end existing sessions immediately. A stateless cookie cannot be revoked on the server without a store anyway.

### D-004 Password hashing

Options: Node built-in `crypto.scrypt` with a 16-byte random salt; bcrypt (third-party package); Argon2id (native third-party package)
Chosen: `crypto.scrypt` with a random salt and the parameters encoded in the stored hash
Reason: It meets NFR-004 (salted hash) with no extra dependency or native build on Vercel. It is a memory-hard function, adequate for a single internal account.

### D-005 Account provisioning

Options: Build-time script reconciling the account from scoped Vercel environment variables; One-off manual SQL by the operator; A protected admin route in the application
Chosen: Build-time script driven by environment variables
Reason: It matches the approved "seed step at deploy" (TEL-008, OI-011). It is repeatable and idempotent (AC-001), and it supports password change, removal and re-creation (FR-007, FR-025, FR-026). An admin route would add an in-app account action, which the SRS excludes (FR-007). Manual SQL is error-prone and not "at deploy".

### D-006 Concurrent status changes

Options: Unconditional single-statement update (last save wins); Optimistic concurrency with a version column and a conflict warning
Chosen: Unconditional single-statement update
Reason: FR-017 requires last save wins without a conflict warning (EL-002). Optimistic concurrency would add excluded behaviour.

### D-007 UAT access control

Options: Vercel Deployment Protection (Vercel Authentication) on preview deployments; Application-level basic-auth gate; Unprotected preview URL
Chosen: Vercel Deployment Protection
Reason: Confirmed by the owner (OI-003, SRS OI-009). It needs no application code, and the platform enforces it before any response (FR-022).

# Prototype and proof

### P-001 Provisioning runs against the right database at deploy

Claim: The provisioning script (C-006), run in the Vercel build command, can reach the managed Postgres database for that environment's scope. It applies migrations, and it creates, updates or removes the single account idempotently without touching tasks.
Method: Make a throwaway preview deployment with Preview-scoped `DATABASE_URL` and demo credentials. Deploy twice, then deploy with a changed password, then with `ACCOUNT_REMOVE=true`, then re-create the account. Check the account and task tables after each step.
Result: Not yet run.
Evidence: pending — a person needs to attach the deploy logs and table snapshots from the trial preview deployment (AC-001, AC-031, AC-032, AC-033).

### P-002 Deployment Protection blocks UAT before the application responds

Claim: With Vercel Authentication enabled for preview deployments, an unauthenticated browser never receives the application's sign-in page.
Method: Open the UAT preview URL in a private browser window without a Vercel session, then again after passing protection.
Result: Not yet run.
Evidence: pending — a person needs to attach screenshots of both visits and the project's Deployment Protection setting (AC-037).

### P-003 Server actions are refused without a session

Claim: Direct POSTs to the create-task and change-status server actions without a valid session are redirected and change nothing, even though middleware alone could be bypassed.
Method: Use a scripted request (curl or an automated test) to the action endpoints without a cookie and with an expired cookie, then compare the task count and status before and after.
Result: Not yet run.
Evidence: pending — a person needs to attach the test output from the implementation's automated tests (AC-029, AC-030).

### P-004 Sliding 8-hour inactivity expiry

Claim: A session expires exactly when `now − last_seen_at > 8 hours`, and any request in between extends it.
Method: Run a unit test with an injected clock at 7h59m (valid, refreshed) and at 8h01m (expired, row deleted, sign-in page shown).
Result: Not yet run.
Evidence: pending — a person needs to attach the unit test output from the implementation (AC-006).

### P-005 A failed save stores nothing

Claim: When the database is unreachable or rejects the write, create and status change show "Could not save. Please try again.", keep the input, and leave no partial row or change.
Method: Run an integration test with the database connection forced to fail, and then with the connection restored.
Result: Not yet run.
Evidence: pending — a person needs to attach the integration test output (AC-021, AC-022).

# Traceability

| Requirement | Component(s) | Notes |
| --- | --- | --- |
| FR-001 | C-006, C-005 | Single account created by the provisioning step; `CHECK id = 1` |
| FR-002 | C-002 | Middleware plus a check in every action |
| FR-003 | C-003, C-001 | |
| FR-004 | C-003, C-001 | Generic message, no lockout counter |
| FR-005 | C-003, C-001 | |
| FR-006 | C-003, C-002 | Sliding 8-hour inactivity |
| FR-007 | C-006, C-001 | Changes only through provisioning; no in-app control |
| FR-008 | C-004, C-001 | |
| FR-009 | C-004, C-001, C-005 | |
| FR-010 | C-004, C-001, C-005 | |
| FR-011 | C-004, C-001 | |
| FR-012 | C-001 | |
| FR-013 | C-004, C-001 | |
| FR-014 | C-004, C-001, C-005 | |
| FR-015 | C-004, C-001 | |
| FR-016 | C-004 | |
| FR-017 | C-004 | D-006 |
| FR-018 | C-005 | D-001 |
| FR-019 | C-004, C-005, C-001 | |
| FR-020 | C-006, C-001 | No registration route |
| FR-021 | C-006, C-007 | Scoped environment variables, separate databases |
| FR-022 | C-007 | D-007 |
| FR-023 | C-006, C-005 | No foreign key from tasks to the account |
| FR-024 | C-003 | |
| FR-025 | C-003, C-006 | |
| FR-026 | C-006, C-005 | |
| NFR-001 | C-001 | |
| NFR-002 | C-001 | |
| NFR-003 | C-007 | |
| NFR-004 | C-003, C-006, C-005 | D-004 |
| NFR-005 | C-005 | |
| NFR-006 | C-005 | |
