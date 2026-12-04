# Test cases: Task Tracker Lite

- Project: task-tracker-lite-1675
- Tested build: implementation baseline merge commit cdd397e20423a1f64bd9c34323eee358c231d02c (pull request #309, approved 2026-12-04 by U0CFRUV378D), the build run that fixed D-002 and D-003 (CD-030). Earlier test run: build 94fe5f6b9338d41b0b48333a6d85c16a9472b9d2, test pull request #302.
- Requirements: approved SRS `docs/srs.md` (merge commit 2142e86063795377436542369de042fee76e9077); proof entries: approved architecture `docs/architecture.md` (merge commit 2f154fe4d070a4dafa7fc2e978b93a5e00f3cb71)
- Open items due at testing: OI-016 confirmed by U0CFRUV378D on 2026-12-02 (lock file committed). OI-018 was confirmed by mistake and corrected by the owner's revision request on pull request #287: the proof workflow is not in `.github/workflows`, and it is carried forward to UAT as OI-022.
- Proof checks not run in testing: P-002 (last Administrator on Postgres), P-006 (axe WCAG 2.1 A and AA scan and keyboard walkthrough of SC-001 in `npm run check:browser`) and P-007 (`tests/checks/browser/auth.check.js`) were not run, because `.github/workflows/checks.yml` is not in place (OI-022, due at UAT).

How the tests reach the product. The system tests under `tests/system/` drive the product through the entry points every page and server action uses: the task and account services with the product's repository port (in-memory implementation), the session gate decisions (middleware rule, `getActor()` decision, session end, sign-in check), the presenter that turns a result into what a page shows, and the seed plan the build runs. They run with `node --test` and need no package. The browser scenarios under `tests/e2e/` walk the built and started product in Chromium, Firefox and WebKit at 1280 px (and 390 px for SC-001 and SC-002) in the project check. The Postgres and axe proofs belong to the proof workflow `.github/workflows/checks.yml` (`npm run check:pg`, `npm run check:browser`). That workflow is not in the repository yet, so those proofs were not run in testing (OI-022).

| Test case | Requirements | Browser scenario |
| --- | --- | --- |
| TC-001 | FR-003, FR-004, FR-014 to FR-020, FR-025 | `sc-001-task-journey.scenario.mjs` |
| TC-002 | FR-001, FR-003, FR-006, FR-008, FR-009, FR-010, FR-026, FR-027 | `sc-002-refusals-and-accounts.scenario.mjs` |
| TC-003 | FR-012, FR-015, FR-020, FR-021, FR-022, FR-027, NFR-002 | `sc-002-…`, `task-changes.scenario.mjs` |
| TC-004 to TC-009 | FR-001, FR-006, FR-007, FR-009, FR-010, FR-011, FR-013, NFR-009 | `accounts.scenario.mjs`, `session.scenario.mjs` |
| TC-010 to TC-013 | FR-014 to FR-024, FR-026 | `task-changes.scenario.mjs`, `task-list.scenario.mjs` |
| TC-014 to TC-016 | NFR-001, FR-003, FR-004, FR-005, FR-007, FR-008, FR-009 | `session.scenario.mjs`, `sc-002-…` |
| TC-017 | FR-025, NFR-007 | `sc-001-…` (redeploy) |
| TC-018 | FR-002, FR-028 | `accounts.scenario.mjs` |
| TC-019 | NFR-003 to NFR-006, NFR-008 | all scenarios, `keyboard.scenario.mjs` |
| TC-020 | FR-003, FR-008 (retest of D-002, D-003) | `session.scenario.mjs`, `sc-002-refusals-and-accounts.scenario.mjs` |

### TC-001 SC-001: a team creates, assigns, views and updates a task, and it survives a restart

Requirements: FR-003, FR-004, FR-014, FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-025
Issues: ISS-004, ISS-009, ISS-010
Acceptance: AC-006, AC-008, AC-022, AC-029, AC-033, AC-043, AC-048, AC-049
Test: projects/task-tracker-lite-1675/tests/system/sc-001-task-journey.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/sc-001-task-journey.scenario.mjs
Expected: Member A signs in to "No tasks yet", creates "Prepare team agenda" for Member B (To do, creator Member A); after sign-out the list is not reachable; Member B finds it with "Assigned to me" and moves it to In progress and Done; after a restart (system test) and a redeploy (browser) Admin One sees title, description, Member B, Done and creator Member A.

### TC-002 SC-002: refusals leave data unchanged; disable and re-enable control access

Requirements: FR-001, FR-003, FR-006, FR-008, FR-009, FR-010, FR-026, FR-027
Issues: ISS-005, ISS-009, ISS-011
Acceptance: AC-001, AC-011, AC-014, AC-015, AC-016, AC-017, AC-035, AC-044
Test: projects/task-tracker-lite-1675/tests/system/sc-002-refusals-and-accounts.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/sc-002-refusals-and-accounts.scenario.mjs
Expected: Admin One creates Member C, who can sign in; Member C's status change and account-list request are refused with "You are not allowed to do this" and change nothing; disabling Member B ends Member B's session at the next request with "You do not have access", the task shows "Member B (disabled)"; Admin One cannot disable the only Administrator ("There must be at least one active Administrator"); re-enabled, Member B signs in and still has the task.

### TC-003 Permission matrix sent directly to the product

Requirements: FR-012, FR-015, FR-020, FR-021, FR-022, FR-027, NFR-002
Issues: ISS-002, ISS-004, ISS-005
Acceptance: AC-003, AC-020, AC-026, AC-035, AC-037, AC-040, AC-046, AC-053
Test: projects/task-tracker-lite-1675/tests/system/permission-matrix.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/task-changes.scenario.mjs (refusal screens for edit and delete)
Expected: every "No" and every condition of SRS 7 sent as a direct service call (what a server action does on a direct POST) is refused with "You are not allowed to do this" and nothing stored changes; every "Yes" is carried out; a Member cannot raise their own role; there is no action to delete an account or change its sign-in email.
Proof: P-001 — `node --test` runs the unit tests and these system tests from plain modules; the build's unit test "unit tests and the plain modules they load import no package" passes in the same run (see `docs/test-report.md`).

### TC-004 Create an account

Requirements: FR-001
Issues: ISS-002, ISS-005, ISS-011
Acceptance: AC-001, AC-002
Test: projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/sc-002-refusals-and-accounts.scenario.mjs
Expected: a created account is Active, listed with its lower-cased email and can sign in at once; an empty, spaces-only or 101-character display name, an empty or invalid email, a used email (any case) and an unknown role are each refused with the rule next to the field, entered values kept, nothing created; two creations of one email at once leave one account.

### TC-005 Account list

Requirements: FR-006
Issues: ISS-005, ISS-011
Acceptance: AC-010, AC-011
Test: projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/accounts.scenario.mjs
Expected: every account, Active and Disabled, with display name, sign-in email, role and status, ordered alice, Bob, Charlie ignoring case; a Member is refused with no account data.

### TC-006 Role change, rename, disable and re-enable

Requirements: FR-007, FR-009, FR-011
Issues: ISS-005, ISS-009, ISS-011
Acceptance: AC-012, AC-013, AC-016, AC-018, AC-019, AC-052
Test: projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/accounts.scenario.mjs, projects/task-tracker-lite-1675/tests/e2e/session.scenario.mjs
Expected: a role change shows in the list and applies at the person's next request in an open session; a rename shows on the account, in the list and on tasks while the email stays read-only; invalid names are refused and the name is unchanged; name and role changed while Disabled apply after re-enabling.

### TC-007 The last Active Administrator is protected

Requirements: FR-010
Issues: ISS-005, ISS-008
Acceptance: AC-017
Test: projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/sc-002-refusals-and-accounts.scenario.mjs
Expected: disabling or demoting the only Active Administrator is refused with "There must be at least one active Administrator"; a Disabled Administrator does not count; when two Administrators disable each other at once, exactly one succeeds and one Active Administrator remains (10 runs).
Proof: P-002 — the system test shows the rule under concurrent calls on the in-memory store; the Postgres proof (20 runs with row locks, `tests/checks/pg/last-admin.check.js` via `npm run check:pg`) was NOT run in testing, because `.github/workflows/checks.yml` is not in place (OI-022, due at UAT; run to be linked under OI-019).

### TC-008 Stale account changes

Requirements: FR-013
Issues: ISS-003, ISS-005
Acceptance: AC-021
Test: projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs
Expected: after one Administrator disables an account, the other's role change, rename, enable or disable from the older version is refused with "This account was changed by someone else", the form shows the current version, and the account stays Disabled with its earlier role.

### TC-009 Account change record

Requirements: NFR-009
Issues: ISS-005, ISS-008
Acceptance: AC-051
Test: projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs
Expected: create, role change, disable and re-enable leave four records naming the Administrator, the account, the change and the time; refused changes write none; the demo seed writes one "created" record per account with no actor.

### TC-010 Create and assign tasks

Requirements: FR-014, FR-015
Issues: ISS-002, ISS-004, ISS-010
Acceptance: AC-022, AC-023, AC-024, AC-025, AC-027
Test: projects/task-tracker-lite-1675/tests/system/task-lifecycle.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/task-changes.scenario.mjs
Expected: a task is created To do with its creator and times; empty, spaces-only and 201-character titles and a 5001-character description are refused next to the field with nothing created; 200 and 5000 characters and no description are accepted; creator, assignee and Administrator assign, reassign and unassign; a Disabled account is not offered and is refused with "This person's account is disabled".

### TC-011 Task list, filters, details and the "(disabled)" marker

Requirements: FR-016, FR-017, FR-018, FR-019, FR-026
Issues: ISS-004, ISS-010
Acceptance: AC-028, AC-029, AC-030, AC-031, AC-032, AC-044
Test: projects/task-tracker-lite-1675/tests/system/task-lifecycle.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/task-list.scenario.mjs
Expected: "No tasks yet" when empty; Third, Second, First newest first with assignee or "Unassigned" and status; "assigned to me", a status, and both together filter as AC-030 states; an empty filter shows "No tasks match this filter" with a clear control; details show every field and both times; a Disabled assignee reads "Member B (disabled)" in list and details.

### TC-012 Change status and edit tasks

Requirements: FR-020, FR-021
Issues: ISS-004, ISS-010
Acceptance: AC-033, AC-034, AC-036, AC-037, AC-054
Test: projects/task-tracker-lite-1675/tests/system/task-lifecycle.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/task-changes.scenario.mjs
Expected: all six status transitions are allowed, including reopening Done; an unknown status is refused; creator and Administrator edit title and description; the assignee is refused; an empty title or a 5001-character description is refused and the task is unchanged.

### TC-013 Delete, stale task changes and a task deleted while open

Requirements: FR-022, FR-023, FR-024
Issues: ISS-004, ISS-010
Acceptance: AC-038, AC-039, AC-040, AC-041, AC-042
Test: projects/task-tracker-lite-1675/tests/system/task-lifecycle.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/task-changes.scenario.mjs
Expected: only an Administrator deletes, after a confirmation that can be cancelled; the task is gone from the list and its address answers 404 "This task no longer exists"; a save from an older version is refused with "This task was changed by someone else" and the current version; of two saves at once exactly one is kept; a save on a deleted task gives "This task no longer exists" and returns to the list.

### TC-014 Nothing without a session

Requirements: NFR-001
Issues: ISS-009
Acceptance: AC-045
Test: projects/task-tracker-lite-1675/tests/system/session-and-access.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/session.scenario.mjs
Expected: every page and every save without a session cookie is redirected with 303 to sign-in and nothing is carried out or shown; only sign-in, Auth.js, session end and static assets are public; every page and server action calls `getActor()` first.

### TC-015 Who may sign in

Requirements: FR-003
Issues: ISS-009
Acceptance: AC-006, AC-007
Test: projects/task-tracker-lite-1675/tests/system/session-and-access.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/session.scenario.mjs
Expected: an Active account signs in at its first attempt and sees the task list; no account and a Disabled account see "You do not have access" and get no session; Google needs a verified email; the sign-in page lists only the three demo identities.
Proof: P-007 — every browser scenario signs in with demo identities under `npm run start` with `AUTH_TRUST_HOST=true` on plain HTTP; the full proof (`tests/checks/browser/auth.check.js`: disabled cookie removed, replayed pre-disable cookie refused) was NOT run in testing, because `.github/workflows/checks.yml` is not in place (OI-022, due at UAT).

### TC-016 Session end: sign-out, expiry, disable, re-enable, role change

Requirements: FR-004, FR-005, FR-007, FR-008, FR-009
Issues: ISS-009
Acceptance: AC-008, AC-009, AC-013, AC-014
Test: projects/task-tracker-lite-1675/tests/system/session-and-access.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/session.scenario.mjs, projects/task-tracker-lite-1675/tests/e2e/sc-002-refusals-and-accounts.scenario.mjs
Expected: after sign-out or expiry the next request goes to sign-in and nothing is carried out; a disabled person's next request is denied, the cookie cleared, sign-in refused and the task still assigned; after re-enabling, an old session must sign in again without a refusal; a role change applies at the next request.
Proof: P-003 — demo sign-in refusals and next-request session gate are shown here and in SC-002 in real browsers; Google sign-in on production is shown only at release (OI-021).

### TC-017 Data is kept and never purged

Requirements: FR-025, NFR-007
Issues: ISS-003, ISS-006, ISS-008
Acceptance: AC-043
Test: projects/task-tracker-lite-1675/tests/system/data-seed-and-hosting.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/sc-001-task-journey.scenario.mjs (step 6 redeploys the product)
Expected: a task created, assigned and set is the same after sign-out, restart and sign-in; the server uses the Postgres repository; no source or migration deletes accounts, truncates, drops or cascades, and the only delete in the port is `deleteTask`.

### TC-018 What the build seeds

Requirements: FR-002, FR-028
Issues: ISS-007
Acceptance: AC-004, AC-005
Test: projects/task-tracker-lite-1675/tests/system/data-seed-and-hosting.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/accounts.scenario.mjs
Expected: production with no accounts plans one Administrator from `FIRST_ADMIN_EMAIL` and `FIRST_ADMIN_NAME` and never the demo accounts; missing or invalid variables fail the build naming the variable; once an account exists they are ignored; the UAT preview and the project check seed one Administrator and two Members. AC-005 (the requester signs in on a fresh production deployment) needs the production deployment and is shown at release.
Proof: P-005 — the seed plan is shown here and the project check's build migrates and seeds its Postgres before every scenario; the Vercel and Neon build logs are evidence at UAT (OI-020) and release (OI-021).

### TC-019 Hosting and screens: HTTPS, browsers, widths, accessibility, recovery

Requirements: NFR-003, NFR-004, NFR-005, NFR-006, NFR-008
Issues: ISS-001, ISS-012
Acceptance: AC-047, AC-048, AC-049, AC-050, AC-055
Test: projects/task-tracker-lite-1675/tests/system/data-seed-and-hosting.test.mjs
Browser: every scenario in `tests/e2e/` in Chromium, Firefox and WebKit; `sc-001-…` and `sc-002-…` also at 390 px with a no-sideways-scroll check on each screen; `keyboard.scenario.mjs` for keyboard-only use with visible focus
Expected: Vercel's Next.js preset and the operations notes record HTTPS-only hosting and Neon backups; the screens use plain HTML forms without browser-specific APIs, a single column under 640 px, visible focus and a label for every control; the scenarios complete in all three engines and at both widths. AC-047 (plain HTTP refused on the live deployment) is shown at release; AC-055 (a person's WCAG review) at UAT; Edge is Chromium-based and covered by the Chromium runs.
Proof: P-004 — needs the live production deployment; shown by the release verification record for AC-047 (OI-021).
Proof: P-006 — the browser scenarios run here in three engines at two widths with keyboard-only use; the axe WCAG 2.1 A and AA scan and the keyboard walkthrough of SC-001 (`npm run check:browser`) were NOT run in testing, because `.github/workflows/checks.yml` is not in place (OI-022, due at UAT); the person's AC-055 review is at UAT (OI-020).

### TC-020 Retest of D-002 and D-003: refused sign-in and a disabled person's next request end at sign-in with "You do not have access"

Requirements: FR-003, FR-008
Issues: ISS-009
Acceptance: AC-007, AC-014
Test: projects/task-tracker-lite-1675/tests/system/refusal-redirects.test.mjs
Browser: projects/task-tracker-lite-1675/tests/e2e/session.scenario.mjs (step AC-007), projects/task-tracker-lite-1675/tests/e2e/sc-002-refusals-and-accounts.scenario.mjs (step 4)
Expected: a demo sign-in with an email that has no account, or with a Disabled account, is refused before a session starts and answers a relative 303 to `/signin?error=denied`; a POST from another site and a production deployment are refused; whatever address Auth.js returns, the browser is sent only `/tasks` or `/signin?error=denied`; a disabled Member's old session is denied and the session end answers a relative 303 to `/signin?error=denied` that clears every session cookie and is not built from the request's address. In the browsers, the person sees "You do not have access" on the sign-in page, with no session cookie, in Chromium, Firefox and WebKit (and at phone width for SC-002).

