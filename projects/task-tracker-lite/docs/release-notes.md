# Release notes: Task Tracker Lite

Delivery type: source and documents only. Nothing is deployed, and no environment or URL exists for this release.

Delivered build: implementation baseline merge commit fd0051fba256f1928ee59256d8f643f2a926348e, accepted at the UAT baseline merge commit 72615f8c503e0127034291c6d05ce7351dd5f4c2.

## What is delivered

The project folder `projects/task-tracker-lite/`: server and web interface source (`src/`), automated tests (`tests/`, including system tests in `tests/system/`), and the approved documents.

By in-scope TOR item (results from the approved UAT report):

- IS-001 Create tasks with a title and description: met. `POST /api/tasks`, creator taken from the session, status starts To Do.
- IS-002 Assign tasks to team members: met. Only the creator can assign or reassign; one assignee at most. A task can only be assigned to people who have signed in at least once (F-003: the source of the team member list was never decided).
- IS-003 View tasks and their current status: met. Each member sees exactly the tasks they created or are assigned to.
- IS-004 Update task status: met. Creator and assignee can set To Do, In Progress or Done.
- IS-005 Persist task information between sessions: met. Tasks are stored in a local JSON file and survive sign-out and a server restart (single server instance only, DF-002).
- IS-006 Support internal team use: **partly met**. See Known limitations.

Approved documents delivered (with baseline merge commits):

- TOR: `docs/tor.md` (76d5896efd8dc1ebedd241f2d560c6abde86698c)
- Project plan: `docs/project-plan.md` (6fc80f12a8c257c7c7862ff6c12678ebcb6b6c5a)
- SRS: `docs/srs.md` (405c054ff9ec7f6e02ce46cd8e7bcf638a3fb9c8)
- Architecture: `docs/architecture.md` (7a43f452cf48d9e9d2e40b8fd5d4b7afa198211c)
- Feature issues: `docs/feature-issues.md` (ae7fd2a57857b51bb560ab75b9f8e6ae52551439)
- Implementation report: `docs/implementation-report.md` (fd0051fba256f1928ee59256d8f643f2a926348e)
- Test report: `docs/test-report.md` (af906de70f03302412faf03da3a32ad88734f270), with `docs/test-cases.md` and `docs/defects.md`
- UAT report: `docs/uat-report.md` (72615f8c503e0127034291c6d05ce7351dd5f4c2)

## How to run

The project has no CI configuration file (no `ci.json`, no workflow) and no `package.json`. The commands below are the ones recorded in the approved implementation, test and UAT reports.

- Runtime: Node.js 24 (verified with v24.22.1). Built-in modules only.
- Install: none. The project has no dependencies, so there is no install step.
- Test, from `projects/task-tracker-lite/`: `node --test`
  - Result at release preparation: 79 tests, 77 pass, 0 fail, 2 todo. The 2 todo tests are the open defects D-001 and D-002; they report their current (failing) result without failing the run.
- Start the server: `node src/main.mjs` with these environment variables:
  - `IDP_ADAPTER` (required): path to a module exporting `createIdentityProvider(env)` and `isTeamIdentity(identity)`.
  - `PORT` (default 3000), `STORE_FILE` (default `./data/task-tracker-lite.json`), `BASE_URL` (public origin for the sign-in callback), `INSECURE_COOKIE=1` (local plain-HTTP development only).
  - **No identity provider adapter ships with this release.** Without `IDP_ADAPTER` the server refuses to start. It cannot be used by the team until an adapter for the organisation's identity provider is written (see IS-006 below). The only adapters in the folder are test stubs under `tests/`, which are not for production use.

## Known limitations

- **IS-006 Support internal team use (partly met).** Internal-only access is enforced, but it has only been shown with a test identity provider. There is no production sign-in adapter for the organisation's identity provider (DF-003, F-002) and no hosting environment has been identified (G-103, F-001). As delivered, the server does not start outside the tests, so the team cannot use the product yet. The client must choose the hosting environment and the identity provider, and an adapter must then be built and tested.
- **AC-009 Web interface (partly met).** The page, scripts and styles are served to a browser with no install, but the user steps were carried out by running the page's own modules in Node against the server, not in a real browser engine. Behaviour in real browsers is not yet verified. A real-browser run waits for the target environment (G-103, ISS-009).
- **AC-010 End-to-end demonstration, TOR 4.3 (partly met).** The full sequence (create, assign, view, update, sign out, restart, sign in again, data unchanged) passes only in the sandbox with a test identity provider. The demonstration of the completed system that TOR 4.3 requires, in the target environment with the real identity provider and with a record for the reviewer (ISS-009, P-003), has not happened, because hosting (G-103) and the identity provider (DF-003) are undecided. That TOR acceptance condition is therefore still open.
- **D-001 (minor, open): the session cookie outlives closing the browser.** The `ttl_session` cookie carries `Max-Age=28800`, so a session stays signed in for up to 8 hours after the browser is closed. This contradicts architecture C-002 and SRS 2.1 ("closing the browser ends the session"). On a shared computer, the next person to open the browser within that time could act as the previous user. Explicit sign-out does end the session.
- **D-002 (minor, open): malformed cookie or task id gives a 500 error.** A tampered `ttl_session` cookie or a malformed task id in a URL (bad percent-encoding) returns 500 internal error instead of 401, a sign-in redirect, or 400/404. No task data is returned and nothing changes, but the error is reported as a server fault and may show up as noise in monitoring.
- **Single-instance storage (DF-002).** Tasks are kept in a local JSON file. This works for one server instance only; running more than one instance, or hosting without durable local disk, needs a data store decision.
- **Team member list (F-003).** A person can only be assigned a task after they have signed in at least once.

## Not delivered

- Out of scope per the frozen TOR: OS-001 external customer access, OS-002 payment processing, OS-003 third-party project-management integrations, OS-004 advanced analytics, OS-005 mobile-native applications.
- Deployment: this release is source and documents only. Nothing has been deployed, no hosting environment is configured, and no production identity provider adapter is included.
