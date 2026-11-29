# Test cases: Task Tracker Lite

Build under test: implementation baseline merge commit fd0051fba256f1928ee59256d8f643f2a926348e.
SRS baseline: merge commit 405c054ff9ec7f6e02ce46cd8e7bcf638a3fb9c8.

The system tests start the real server entry point (`src/main.mjs`) as a separate process and use only its public HTTP entry points: sign-in (`/auth/*`), the task API (`/api/*`), and the web pages and scripts. Sign-in goes through a test identity provider adapter (`tests/system/idp-adapter.mjs`), because the organisation's identity provider is deferred (DF-003, G-103). Run them with `node --test projects/task-tracker-lite/tests/system`.

Limits of this run: it is the sandbox run. The browser is simulated by fetching the pages and running the page's own modules (`client.mjs`, `controller.mjs`, `view.mjs`) against the server. The run in the target environment with the real identity provider and a real browser (ISS-009, AC-010 demonstration record) still waits for the hosting environment (G-103, DF-001).

Coverage: FR-001 TC-001, TC-002, TC-004 | FR-002 TC-005, TC-006 | FR-003 TC-005, TC-007, TC-015, TC-017 | FR-004 TC-005, TC-006 | FR-005 TC-008, TC-015, TC-017 | FR-006 TC-009 | FR-007 TC-010, TC-015, TC-017 | FR-008 TC-011 | FR-009 TC-005, TC-012, TC-015, TC-017 | FR-010 TC-013 | FR-011 TC-014, TC-015 | NFR-001 TC-016, TC-017 | NFR-002 TC-001, TC-003, TC-015, TC-016.

### TC-001 A person who is not signed in can do nothing and sees no task data

Requirements: FR-001, NFR-002
Issues: ISS-002, ISS-003, ISS-004, ISS-005, ISS-006
Test: projects/task-tracker-lite/tests/system/access-control.test.mjs
Expected: with no session, or a forged or unknown session cookie, the task page redirects to the identity provider, and listing tasks, listing members, creating, assigning and changing status all return 401 with no task title or description in the response. The store file is unchanged (AC-001). The malformed-cookie case is tracked as D-002.

### TC-002 A team member signs in through the organisation identity provider

Requirements: FR-001
Issues: ISS-002
Test: projects/task-tracker-lite/tests/system/access-control.test.mjs
Expected: `/auth/login` redirects to the provider with a one-time state. The callback for a team identity sets an HttpOnly, SameSite session cookie and returns to `/`. `/auth/session` reports that member's stable id and display name. The task page is served. A missing, made-up or replayed state is refused with no session.

### TC-003 An identity outside the internal team is refused

Requirements: NFR-002
Issues: ISS-002
Test: projects/task-tracker-lite/tests/system/access-control.test.mjs
Expected: a non-team identity gets 403 and an unknown identity gets 401. Neither gets a session cookie, both are refused on `/api/tasks`, and the non-team identity never appears in the assignable member list.

### TC-004 Signing out ends the session

Requirements: FR-001
Issues: ISS-002, ISS-007
Test: projects/task-tracker-lite/tests/system/access-control.test.mjs
Expected: after `POST /auth/logout` the browser goes to the signed-out page, the cookie is cleared, and replaying the old cookie value gets 401 on the API and a redirect on the page. The session cookie is `Secure` unless local development is configured. A session cookie that outlives closing the browser is tracked as D-001.

### TC-005 A team member creates a task and it appears in their list

Requirements: FR-002, FR-003, FR-004, FR-009
Issues: ISS-003, ISS-006
Test: projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs
Expected: `POST /api/tasks` with a title and description returns 201. The task is listed with that title and description, status To Do, no assignee, and the signed-in member as creator (AC-002).

### TC-006 Creator and initial status cannot be set by the client

Requirements: FR-002, FR-004
Issues: ISS-003
Test: projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs
Expected: a create request that sends `creator_id`, `creator`, `status: Done` or `id` stores the session member as creator, status To Do, and a server-generated id. The member named by the client does not see the task.

### TC-007 Invalid create requests and unknown tasks are refused

Requirements: FR-003
Issues: ISS-003, ISS-004, ISS-005
Test: projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs
Expected: an empty or blank title, a missing title, a non-text description, an unknown assignee, a non-JSON body and broken JSON are all refused (400 or 415), and the member's list is unchanged. Assigning or changing status on a task id that does not exist returns 404.

### TC-008 The creator assigns and reassigns; one assignee at most

Requirements: FR-005
Issues: ISS-003, ISS-004
Test: projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs
Expected: an assignee set at creation is stored. A assigns a task to B, then reassigns it to C, and the task shows exactly one assignee, C. B no longer sees it and C does (AC-003). An array of assignees, an unknown member or null is refused and the assignee stays C. `GET /api/members` returns only `id` and `displayName`.

### TC-009 Only the creator can change the assignee

Requirements: FR-006
Issues: ISS-004
Test: projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs
Expected: the assignee B is refused (403) when trying to reassign, including with a client-supplied `creator_id`, `requester` or identity header. Member D, who is unrelated to the task, is refused without the task being disclosed. The store file is unchanged and the assignee remains B (AC-004).

### TC-010 Creator and assignee change status to each allowed value

Requirements: FR-007
Issues: ISS-005
Test: projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs
Expected: A sets In Progress, then B sets Done and then To Do. Each change is accepted and both lists show the latest status (AC-005). A creator with no assignee can set every status. Other values (`Blocked`, wrong case, empty, null, number, array) are refused with 400 and the status is unchanged.

### TC-011 Nobody else can change status

Requirements: FR-008
Issues: ISS-005
Test: projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs
Expected: D, who is neither creator nor assignee, is refused, including with client-supplied ids or an identity header, and the task is not disclosed. The store file and the status are unchanged (AC-006). After reassignment the former assignee is refused and the new assignee is accepted.

### TC-012 The task list shows the member's own tasks with their details

Requirements: FR-009
Issues: ISS-006
Test: projects/task-tracker-lite/tests/system/visibility.test.mjs
Expected: with T1 created by A, T2 assigned to A by B, T3 created by B and assigned to C, and T4 created by A and assigned to C, A's list is exactly T1, T2 and T4, each with title, description, assignee (if any) and current status. B sees T2 and T3, and C sees T3 and T4 (AC-007).

### TC-013 A task the member neither created nor is assigned to is never shown

Requirements: FR-010
Issues: ISS-006
Test: projects/task-tracker-lite/tests/system/visibility.test.mjs
Expected: A's list never contains T3, including with query parameters that name another member, an `all` flag, a direct `/api/tasks/<id>` path, or an identity header. Acting on T3 is refused without disclosing it, and T3 is unchanged. A member with no tasks gets an empty list.

### TC-014 Tasks persist after sign-out and a new browser session

Requirements: FR-011
Issues: ISS-001, ISS-009
Test: projects/task-tracker-lite/tests/system/persistence.test.mjs
Expected: after creating, assigning and updating tasks (including multi-line and non-ASCII text), signing out and signing in again in a new browser, every task has the same id, title, description, creator, assignee and status (AC-008).

### TC-015 Tasks survive a server restart (sandbox end-to-end run)

Requirements: FR-003, FR-005, FR-007, FR-009, FR-011, NFR-002
Issues: ISS-001, ISS-009
Test: projects/task-tracker-lite/tests/system/persistence.test.mjs
Expected: in one run, a member creates a task, assigns it, views it with its status, updates the status and signs out. The server process is then killed (SIGKILL) and a new one started on the same store. Old sessions no longer work. In a new browser session the creator and the assignee see the same title, description, creator, assignee and status, and permissions still hold (AC-008, AC-010 in the sandbox). Paths that try to reach the store file or server source return no store content.

### TC-016 The interface is delivered to a standard browser with no install

Requirements: NFR-001, NFR-002
Issues: ISS-007, ISS-008
Test: projects/task-tracker-lite/tests/system/web-interface.test.mjs
Expected: a signed-in browser gets the HTML task page with the create form and the sign-out form, plus every script it imports and the stylesheet, all from the server. Task text containing markup is shown escaped, under a `script-src 'self'` content security policy. A person who is not signed in gets a redirect and `signedIn: false`, with no task data.

### TC-017 AC-002 to AC-008 carried out through the web interface

Requirements: NFR-001, FR-003, FR-005, FR-007, FR-009
Issues: ISS-007, ISS-008, ISS-009
Test: projects/task-tracker-lite/tests/system/web-interface.test.mjs
Expected: through the page's own client and controller modules against the running server: create a task, assign and reassign it from the member list, have a refused reassignment by the assignee shown with the task unchanged, change status as creator and assignee, have a refused status change by another member, check that another member's task is not listed, sign out through the page form (the UI is sent back to sign-in), and sign in again in a new browser to see the same task (AC-009).
