# Implementation Report: Task Tracker Lite

- Project: task-tracker-lite (TOR project id TOR-001)
- Feature issues: docs/feature-issues.md, merge commit ae7fd2a57857b51bb560ab75b9f8e6ae52551439
- Feature issues sha256: 4099c6c37206282f1f656c4a2a575a392f99033d51185535f391dfeb8df23bba
- Architecture baseline: merge commit 7a43f452cf48d9e9d2e40b8fd5d4b7afa198211c
- Build branch: impl/task-tracker-lite/20261129T154346Z
- Test command: `node --test projects/task-tracker-lite/tests`

## Implementation notes

- Runtime: Node.js built-in modules only (no dependencies). Source files are ES modules (`.mjs`).
- DF-002 (data store product) is still deferred. C-005 is a server-side JSON document on local disk, replaced atomically (write, fsync, rename) on every change. It can be swapped for a database product later behind the same module interface.
- `tests/index.js` is the entry point for the test command. Node 24 resolves a directory argument to `node --test` as a module, so this file loads every `tests/*.test.mjs` file.

## ISS-001 Task store schema and durable persistence

- GitHub issue: #119
- Paths changed: `src/store.mjs`, `tests/store.test.mjs`, `tests/index.js`
- Requirements delivered: FR-011, NFR-002
- Delivered: team member references (id, display name only, no password), tasks with id, title, description, creator_id, nullable assignee_id, status limited to To Do / In Progress / Done (default To Do), created_at and updated_at. Only assignee_id and status can change after creation. Data is reloaded unchanged by a new process. The store module has no HTTP surface.
- Test result: pass (6 tests)

## ISS-002 Authentication and session gateway with the organisation identity provider

- GitHub issue: #120
- Paths changed: `src/auth.mjs`, `src/server.mjs`, `src/http.mjs`, `tests/auth.test.mjs`, `tests/helpers.mjs`
- Requirements delivered: FR-001, NFR-002 (AD-001)
- Delivered: unauthenticated page requests are redirected to the identity provider (I-001, I-002). The callback checks a one-time sign-in state, asks the provider adapter to authenticate, and accepts only identities for which `isTeamIdentity` is true. Non-team and unknown identities are refused. The session is an opaque random token in a `Secure; HttpOnly; SameSite=Lax` cookie, and the server keeps the team member's stable identifier. Every `/api/*` request (I-003, I-004, I-005) is checked by C-002 first; without a valid session it is refused with 401 before any task logic runs and returns no task data (AC-001). Signing out (`POST /auth/logout`) invalidates the token on the server. Sessions expire.
- Open item: the identity provider product and protocol are still deferred (DF-003, G-103). The gateway uses a provider adapter interface (`authorizationUrl`, `authenticate`) and the tests use a stub provider. A concrete adapter and the P-001 spike result must be added once the environment is identified.
- Test result: pass (13 tests total, 7 for this issue)

## ISS-003 Create task command

- GitHub issue: #121
- Paths changed: `src/commands.mjs`, `src/present.mjs`, `src/api.mjs`, `src/app.mjs`, `tests/create-task.test.mjs`
- Requirements delivered: FR-002, FR-003, FR-004
- Delivered: `POST /api/tasks` (I-003) creates a task with a title and description. The creator is the session identity, and any client-supplied `creator_id` or `status` is ignored. Status always starts as To Do. An optional `assignee_id` can be set if it is a known team member. Invalid input (missing title, unknown assignee, non-JSON body) is rejected with no state change. A request without a session gets 401 with no state change. Team member references are recorded by C-003 when a team member signs in. `src/app.mjs` is the composition root that wires C-002 to C-005.
- Test result: pass (18 tests total, 5 for this issue)

## ISS-006 My task list query with server-side visibility filter

- GitHub issue: #124
- Paths changed: `src/queries.mjs`, `src/store.mjs` (adds `findTasksVisibleTo`), `src/api.mjs`, `src/app.mjs`, `tests/my-tasks.test.mjs`
- Requirements delivered: FR-009, FR-010
- Delivered: `GET /api/tasks` (I-004) returns the signed-in team member's tasks, meaning those they created or are assigned to. Each task has title, description, creator, assignee (or null) and status. The filter runs in the store query (`findTasksVisibleTo`) and uses the session identity. Query parameters or headers that name another member are ignored, so direct API requests cannot widen the result (AC-007, P-002). Without a session the request is refused and returns no task data.
- Test result: pass (23 tests total, 5 for this issue)

## ISS-004 Assign and reassign a task (creator only), with assignable team member list

- GitHub issue: #122
- Paths changed: `src/commands.mjs` (adds `assignTask`, `listAssignableMembers`), `src/api.mjs`, `tests/assign.test.mjs`
- Requirements delivered: FR-005, FR-006
- Delivered: `POST /api/tasks/{id}/assignee` (I-003) lets the stored task's creator assign or reassign it to one known team member. `assignee_id` is a single value, so a task has at most one assignee (AC-003). Anyone else is refused, including the assignee (403), and the assignee is unchanged (AC-004). A member who can neither see nor act on the task gets 404, so the task's existence is not disclosed. The check uses the session identity and the stored task. Client-supplied `creator_id`, `requester` or identity headers are ignored (P-002). `GET /api/members` (I-005) returns only `id` and `displayName`, to signed-in team members only.
- Test result: pass (29 tests total, 6 for this issue)

## ISS-005 Change task status (creator or assignee only)

- GitHub issue: #123
- Paths changed: `src/commands.mjs` (adds `changeStatus`), `src/api.mjs`, `tests/status.test.mjs`
- Requirements delivered: FR-007, FR-008
- Delivered: `POST /api/tasks/{id}/status` (I-003) lets the stored task's creator or current assignee set the status to To Do, In Progress or Done. Each change is persisted and visible to a fresh store instance (AC-005). Any other value is rejected with 400. A member who is neither creator nor assignee is refused, and the status is unchanged (AC-006). After reassignment, the former assignee loses this right. The check uses the session identity and the stored task, and client-supplied identity fields or headers are ignored (P-002).
- Test result: pass (34 tests total, 5 for this issue)

## ISS-007 Web interface for sign-in, sign-out and the task list

- GitHub issue: #125
- Paths changed: `src/public/index.html`, `src/public/signed-out.html`, `src/public/app.js`, `src/public/view.mjs`, `src/public/styles.css`, `src/pages.mjs`, `src/main.mjs`, `src/app.mjs`, `src/auth.mjs` (sign-out now redirects to `/signed-out`), `tests/web-list.test.mjs`
- Requirements delivered: NFR-001, FR-001, FR-009
- Delivered: plain HTML, CSS and an ES module that run in a standard browser, with no separate client to install. A visitor who is not signed in and opens `/` is sent to the identity provider and sees no task data. After sign-in, the page loads the list from `GET /api/tasks` (C-004) and shows title, description, creator, assignee (or "Unassigned") and status, with HTML escaped. Sign-out is a POST form. It ends the session and shows a signed-out page with a sign-in link. The view renders exactly what C-004 returns and has no identity checks or filtering. Static files come from an in-memory allowlist and are sent with a strict Content-Security-Policy, so the browser has no route to the store file or server source. `src/main.mjs` is the process entry point. It will not start without an identity provider adapter (`IDP_ADAPTER`, DF-003).
- Test result: pass (41 tests total, 7 for this issue)

## ISS-008 Web interface for creating tasks, assigning and changing status

- GitHub issue: #126
- Paths changed: `src/public/client.mjs`, `src/public/controller.mjs`, `src/public/view.mjs`, `src/public/app.js`, `src/public/index.html`, `src/pages.mjs`, `tests/web-actions.test.mjs`
- Requirements delivered: NFR-001, FR-003, FR-005, FR-007
- Delivered: the task page has a create form (title, description, optional assignee from the I-005 list). Each task shows an assign control (I-005 list, current assignee selected) and a status control (To Do, In Progress, Done). Controls appear on every task and the server decides whether an action is allowed. After a successful action, the page reloads the list from C-004. When the server refuses, the page shows the server's message and re-renders the tasks it already had, so the displayed task stays unchanged. If the session has ended, the page goes to sign-in. The tests run the same browser modules against the real server, using one cookie jar per team member, and carry out AC-002 to AC-007 through the UI code path (AC-009).
- Note: the tests run the browser modules in Node rather than in a real browser engine. The page itself uses only standard DOM, `fetch` and ES modules. A manual browser run belongs to the ISS-009 demonstration.
- Test result: pass (50 tests total, 9 for this issue)

## ISS-009 End-to-end acceptance and persistence demonstration

- GitHub issue: #127
- Paths changed: `tests/e2e-persistence.test.mjs`, `tests/stub-idp-adapter.mjs`
- Requirements delivered: FR-003, FR-005, FR-007, FR-009, FR-011, NFR-001 (sandbox run only. The target-environment run is still pending.)
- Delivered (sandbox run): the test starts the real entry point `src/main.mjs` as a separate process, using a test-only identity provider adapter. Through the web interface modules, Ada creates a task, assigns it to Bob, views it with status To Do, changes the status to In Progress, and signs out. The server process is then killed with SIGKILL and a new process starts on the same store file. Ada signs in again in a new browser session and sees the same title, description, creator, assignee and status, and Bob sees the same task. A non-team identity is refused by the running process.
- Sandbox demonstration record (from the test run): server 1 started -> created task (status To Do) -> assigned to Bob -> viewed with status To Do -> status updated to In Progress -> signed out -> server 1 killed (SIGKILL) -> server 2 started -> signed in again in a new browser session: title, description, creator, assignee and status unchanged -> assignee Bob sees the same task.
- **Open, not met in this build:** the acceptance requires the run in the target environment, with the organisation identity provider, and a demonstration record attached for the designated human reviewer (AC-008, AC-010, P-003). That cannot happen until the hosting environment (G-103, DF-001) and the identity provider (DF-003) are identified, and a concrete `IDP_ADAPTER` is written. P-001 (identity provider spike) is also still pending for the same reason.
- Test result: pass (52 tests total, 2 for this issue)

## Summary

- All nine feature issues are built in the approved order: ISS-001, ISS-002, ISS-003, ISS-006, ISS-004, ISS-005, ISS-007, ISS-008, ISS-009.
- Final test result: `node --test projects/task-tracker-lite/tests`, 52 tests, 52 pass, 0 fail.
- Open items for the reviewer:
  1. DF-001 / G-103: hosting environment not identified. The target-environment demonstration (ISS-009, AC-008, AC-010, P-003) is pending.
  2. DF-003: identity provider product and protocol not chosen. No production `IDP_ADAPTER` ships with this build, and the server will not start without one. The P-001 spike is pending.
  3. DF-002: data store is a local JSON file with atomic writes. It satisfies FR-011 for a single server instance. Running more than one instance would need a shared database.
  4. Sessions are held in server memory, so a server restart signs everyone out. AC-008 expects a new sign-in after a restart.
- Out of scope and not built: editing or deleting tasks (G-102, DF-004), and OS-001 to OS-005.
