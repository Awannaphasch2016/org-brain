# Test cases: Task Tracker Lite (task-tracker-lite-7655)

System test cases for the approved build (implementation baseline `68e5150277938b76d17dfced77547ddfda8596af`, SRS baseline `928fb43ae5d8dff4d36be806eadd35d67a1e4242`).

## How the build is exercised

The system tests run with Node's built-in test runner (`node --test`), with no dependencies, from `tests/system/`. They drive the product only through its public entry points:

- the provisioning script `main()` in `src/scripts/provision.js`, run as the Vercel build runs it at each deploy;
- the request pipeline the Next.js layer wires up: the middleware steps (`httpsRedirectTarget`, `decideAccess` and the session check) and then the page loader or server action of `createApp()` in `src/lib/app.js`, with pages rendered through `src/lib/ui/view.js`. A test browser keeps its own cookies, follows redirects, and can also send a server action directly, without passing the middleware.

The data store is `tests/system/support/pg-stand-in.mjs`. The tester wrote this stand-in separately from the build's unit-test helper. It accepts only the reviewed SQL statements and enforces the schema rules (CHECK constraints, `account id = 1`, the session foreign key with cascade delete, defaults, and the list order). Any other statement makes the test fail.

Limits of the sandbox: Next.js, React and `pg` cannot be installed offline. So the React pages, a real Postgres, real browsers, phone width and the Vercel settings are not run here. Page sources are inspected instead. The live checks still to be done are listed under "Checks outside the sandbox" and tracked as OI-005 (UAT) and OI-006 (testing).

### TC-001 First deploy creates the single account; an identical redeploy changes nothing

Requirements: FR-001
Issues: ISS-003
Test: projects/task-tracker-lite-7655/tests/system/account-provisioning.test.mjs
Expected: after the first deploy there is exactly one account (id 1) and sign-in works. A second deploy with the same credentials leaves the account row unchanged, and sign-in still works (AC-001).

### TC-002 Password change through the provisioning step

Requirements: FR-007, FR-023
Issues: ISS-003, ISS-004
Test: projects/task-tracker-lite-7655/tests/system/account-provisioning.test.mjs
Expected: after a deploy with a new password, the old password shows "Email or password is incorrect" and starts no session. Earlier sessions are ended, the new password signs in, and no task changes (AC-031).

### TC-003 A different email fails the deploy and changes nothing

Requirements: FR-007
Issues: ISS-003
Test: projects/task-tracker-lite-7655/tests/system/account-provisioning.test.mjs
Expected: the provisioning step exits non-zero, the stored data is unchanged, and the password is not printed.

### TC-004 Account removal and re-creation at deploy

Requirements: FR-025, FR-026, FR-023, FR-018
Issues: ISS-003, ISS-004
Test: projects/task-tracker-lite-7655/tests/system/account-provisioning.test.mjs
Expected: `ACCOUNT_REMOVE=true` deletes the account and every session. An open session stops working. Signing in with the removed credentials shows "Email or password is incorrect". The tasks are untouched. A later deploy creates the account again, and after sign-in every earlier task is listed with its latest status (AC-032, AC-033).

### TC-005 UAT demo identity and production real account are separate

Requirements: FR-021, FR-001
Issues: ISS-001, ISS-003
Test: projects/task-tracker-lite-7655/tests/system/account-provisioning.test.mjs
Expected: each environment's own credentials sign in there. The demo credentials fail in production with the generic message, and the reverse also fails (AC-036). A deploy with no account credentials fails.

### TC-006 Correct sign-in starts a secure session and shows the task list

Requirements: FR-003
Issues: ISS-004, ISS-008
Test: projects/task-tracker-lite-7655/tests/system/sign-in-session.test.mjs
Expected: the task list is shown. The cookie is HttpOnly, Secure, SameSite=Lax and Path=/, and carries a token of at least 256 bits. Only a hash of the token is stored. Email case and surrounding spaces do not matter (AC-003).

### TC-007 Wrong email or password: generic message, no session, no change, no lockout

Requirements: FR-004
Issues: ISS-004, ISS-008
Test: projects/task-tracker-lite-7655/tests/system/sign-in-session.test.mjs
Expected: twelve failed attempts each show only "Email or password is incorrect", start no session and leave the stored data unchanged. A correct sign-in then succeeds (AC-004).

### TC-008 Blank or space-only credentials

Requirements: FR-024
Issues: ISS-004, ISS-008
Test: projects/task-tracker-lite-7655/tests/system/sign-in-session.test.mjs
Expected: each blank or space-only combination shows "Email or password is incorrect", starts no session and makes no account lookup (AC-034).

### TC-009 Sign out

Requirements: FR-005, FR-018
Issues: ISS-004, ISS-008
Test: projects/task-tracker-lite-7655/tests/system/sign-in-session.test.mjs
Expected: "Sign out" shows the sign-in page, clears the cookie and deletes the session row. Opening the task list afterwards shows the sign-in page (AC-005).

### TC-010 Session ends after 8 hours with no request

Requirements: FR-006
Issues: ISS-004, ISS-005
Test: projects/task-tracker-lite-7655/tests/system/sign-in-session.test.mjs
Expected: requests 7h59m apart keep the session alive. After 8h01m with no request, submitting the typed title shows the sign-in page and saves nothing, and the session row is deleted. After signing in again the title is not in the list. A direct server-action post with the expired cookie is refused the same way (AC-006).

### TC-011 No page or task data without a valid session

Requirements: FR-002
Issues: ISS-005
Test: projects/task-tracker-lite-7655/tests/system/access-guard.test.mjs
Expected: with no cookie or a forged cookie, the list, create, detail and unknown addresses all show the sign-in page with no task title, description or status. Nothing is stored. The sign-in page stays reachable (AC-002).

### TC-012 Direct create and status-change requests without a valid session

Requirements: FR-002, FR-006
Issues: ISS-005
Test: projects/task-tracker-lite-7655/tests/system/access-guard.test.mjs
Expected: create-task and change-status requests sent with no cookie, a forged cookie or an expired cookie get a sign-in redirect, both through the middleware and sent directly to the action. After the user signs in, the task count and the status are unchanged (AC-029, AC-030, proof P-003).

### TC-013 Create a task

Requirements: FR-008, FR-013
Issues: ISS-006, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs
Expected: "Prepare report" / "Q4 figures" is saved, the page returns to the list showing it as "To do", and the detail shows the description and the creation date and time (AC-008).

### TC-014 Empty or space-only title

Requirements: FR-009
Issues: ISS-006, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs
Expected: the form stays open with a message for the title field, the typed values are returned, and no task is stored (AC-009).

### TC-015 Title length boundaries

Requirements: FR-009
Issues: ISS-006, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs
Expected: 201 characters is refused next to the title field and the typed text is kept. 1 character, 200 characters, 200 characters with surrounding spaces, and 200 emoji are saved. 201 emoji is refused (AC-010).

### TC-016 Description length boundaries

Requirements: FR-010
Issues: ISS-006, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs
Expected: 2001 characters is refused next to the description field, the typed text is kept and nothing is saved. An empty description, exactly 2000 characters, and 1000 CRLF line breaks are saved (AC-011).

### TC-017 List order and statuses

Requirements: FR-011
Issues: ISS-006, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs
Expected: tasks A, B and C, created in that order and given different statuses, are listed as C "To do", B "In progress", A "Done" (AC-012).

### TC-018 Empty list

Requirements: FR-012
Issues: ISS-009
Test: projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs
Expected: "No tasks yet", with a link that opens the create-task form (AC-013).

### TC-019 Task detail

Requirements: FR-013
Issues: ISS-006, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs
Expected: selecting a task in the list opens its title, description, status and creation date. An unknown id or a malformed id gives not found (AC-014).

### TC-020 Every status transition

Requirements: FR-015, FR-014
Issues: ISS-007, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs
Expected: all six transitions between the three statuses are saved, including from "Done" back. After each one, the list, the detail and the stored value show the new status (AC-016).

### TC-021 Only the three statuses are accepted

Requirements: FR-014
Issues: ISS-007
Test: projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs
Expected: other values (including a wrong case, empty, and an SQL-injection string) are refused with a message, are not shown as saved, and send no UPDATE. The status stays "To do" (AC-015).

### TC-022 Selecting the current status

Requirements: FR-016
Issues: ISS-007, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs
Expected: no task write is sent, the stored task is unchanged, and the status shown stays "In progress" (AC-017).

### TC-023 Two tabs: last save wins

Requirements: FR-017
Issues: ISS-007
Test: projects/task-tracker-lite-7655/tests/system/concurrency-and-failures.test.mjs
Expected: two tabs open the task while it is "To do". The first tab saves "In progress", then the second saves "Done". Both saves succeed with no warning, and a reload shows "Done". The reverse order ends with the later save (AC-018).

### TC-024 Failed task save

Requirements: FR-019
Issues: ISS-002, ISS-006, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/concurrency-and-failures.test.mjs
Expected: with the data store failing, "Could not save. Please try again." is shown, the form keeps the title and description, and the task is not shown as saved. After recovery the task is not in the list (AC-021, proof P-005).

### TC-025 Failed status save

Requirements: FR-019
Issues: ISS-002, ISS-007, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/concurrency-and-failures.test.mjs
Expected: the save error is shown, the selected "Done" is kept and not shown as saved, and after recovery the stored and shown status is still "To do". A failure while reading the task gives the same result (AC-022, proof P-005).

### TC-026 Reference scenario SC-01 (UAT walkthrough)

Requirements: FR-018, FR-002, FR-003, FR-004, FR-005, FR-008, FR-009, FR-011, FR-012, FR-013, FR-015
Issues: ISS-004, ISS-005, ISS-006, ISS-007, ISS-008, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/persistence-and-data.test.mjs
Expected: the eight steps of SC-01 behave as written. After sign-out, a new browser that signs in sees "Book venue" "To do" and "Prepare report" "Done" (AC-019).

### TC-027 Reference scenario SC-02: survive expiry and redeploy

Requirements: FR-018, FR-023, NFR-005
Issues: ISS-002, ISS-003
Test: projects/task-tracker-lite-7655/tests/system/persistence-and-data.test.mjs
Expected: "First task" survives session expiry and a redeploy that runs the provisioning step again. Provisioning sends no task statement, and the task is listed again as "To do" (AC-020, as far as the sandbox allows).

### TC-028 Password stored only as a salted hash

Requirements: NFR-004
Issues: ISS-003, ISS-004
Test: projects/task-tracker-lite-7655/tests/system/persistence-and-data.test.mjs
Expected: the stored hash is scrypt, and two deployments of the same password store different hashes. Neither the first nor a changed plain password appears in the stored data, in the deploy output, or in any statement parameter (AC-026).

### TC-029 Only the account email is personal data

Requirements: NFR-006
Issues: ISS-002
Test: projects/task-tracker-lite-7655/tests/system/persistence-and-data.test.mjs
Expected: after real use, the stored columns are exactly the account, session and task columns of the schema. Tasks do not reference the account (AC-028).

### TC-030 No automatic deletion of task data

Requirements: NFR-005
Issues: ISS-002
Test: projects/task-tracker-lite-7655/tests/system/persistence-and-data.test.mjs
Expected: no TTL, expiry, scheduled job, truncate, drop, or task delete exists in the schema, the statements or the product code (AC-027).

### TC-031 No registration or account self-service

Requirements: FR-007, FR-020
Issues: ISS-008
Test: projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs
Expected: the app serves only `/`, `/sign-in`, `/tasks/new` and `/tasks/[id]`. Its only server actions are sign-in, sign-out, create task and change status. No page text offers registration, a password change or reset, an email change, or account disable or removal, and registration-style addresses show the sign-in page (AC-007, AC-035).

### TC-032 Sign out on every signed-in page; no task edit or delete

Requirements: FR-005, FR-007
Issues: ISS-008, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs
Expected: every page except sign-in uses the signed-in layout, which has "Sign out". No page has a task edit or delete action.

### TC-033 Status control offers exactly three values

Requirements: FR-014
Issues: ISS-009
Test: projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs
Expected: the options are exactly "To do", "In progress" and "Done", rendered from that one list (AC-015).

### TC-034 HTTPS only

Requirements: NFR-003
Issues: ISS-001, ISS-002
Test: projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs
Expected: plain HTTP requests get a 308 redirect to HTTPS before any application response. The session cookie is Secure, the database link refuses non-TLS modes, and the middleware covers every route (AC-025, sandbox part).

### TC-035 Environment scopes

Requirements: FR-021, FR-022
Issues: ISS-001
Test: projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs
Expected: the Preview scope maps to UAT and the Production scope to production. No database URL has a default. The build runs provisioning before `next build` on Node 24.x. Deployment Protection itself is a Vercel setting, checked live under OI-005 (AC-037).

### TC-036 Desktop browsers and phone width (static part)

Requirements: NFR-001, NFR-002
Issues: ISS-008, ISS-009
Test: projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs
Expected: the viewport is device-width. The CSS has no fixed pixel widths and no multi-column grid, and long text wraps. No browser-specific code is used. Running in real browsers is a live check (AC-023, AC-024).

## Checks outside the sandbox

These parts of the acceptance criteria need the deployed application. The sandbox run does not cover them. The first three rows are manual checks the owner (U0CFRUV378D) ran on a Vercel preview. The owner reported them as passed on 2026-11-30T16:44:19.237Z, and OI-006 was resolved with that report. They are not automated system-test results, and no logs or screenshots were attached in this phase. The remaining rows are still open under OI-005 for UAT.

| Check | Acceptance | Tracked by | Result |
| --- | --- | --- | --- |
| `npm install && npm run build` and the Next.js pages against a real Postgres | all page-level AC | OI-006 (testing) | Passed (owner report) |
| AC-003, AC-008, AC-012, AC-016, AC-005 in current desktop Chrome, Edge, Firefox, Safari | AC-023 (NFR-001) | OI-006 (testing) | Passed (owner report) |
| Phone in portrait, each step without sideways scrolling | AC-024 (NFR-002) | OI-006 (testing) | Passed (owner report) |
| Every UAT and production response over HTTPS | AC-025 (NFR-003) | OI-005 (UAT) | Pending |
| Deployment Protection on the UAT address | AC-037 (FR-022), proof P-002 | OI-005 (UAT) | Pending |
| Redeploy, password change, removal and re-creation on Vercel, with deploy logs and table snapshots | AC-020, AC-031, AC-032, AC-033, AC-036, proof P-001 | OI-005 (UAT) | Pending |
