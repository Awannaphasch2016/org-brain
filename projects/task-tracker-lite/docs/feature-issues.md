# Feature Issues: Task Tracker Lite

- Project: task-tracker-lite (TOR project id TOR-001)
- Architecture: docs/architecture.md, merge commit 7a43f452cf48d9e9d2e40b8fd5d4b7afa198211c
- Architecture sha256: 30a14f36079c839825ecf4fced47c6b9a7b2f7c2d6d37fb01b9203f69cd4f0c2
- SRS baseline: merge commit 405c054ff9ec7f6e02ce46cd8e7bcf638a3fb9c8
- TOR baseline: merge commit 76d5896efd8dc1ebedd241f2d560c6abde86698c

These issues split the approved architecture into reviewable work. They add no scope beyond the TOR, the SRS and the architecture. Editing or deleting tasks (G-102, DF-004) and every TOR out-of-scope item (OS-001 to OS-005) are excluded. No language, framework, data store product, host or identity provider product is chosen here (DF-001 to DF-003). Issues that need the target environment say so in their acceptance.

## ISS-001

Title: Task store schema and durable persistence

Source: C-005

Requirements: FR-011, NFR-002

Depends: none

Acceptance: The store holds team member references (id, display name) and tasks (id, title, description, creator_id, assignee_id nullable, status limited to To Do, In Progress or Done with default To Do, created_at, updated_at) as defined in the architecture Data section. Stored tasks read back unchanged after the server process restarts. The store is reachable only by the server modules for C-003 and C-004 (I-006) and has no route from the browser. No passwords are stored.

## ISS-002

Title: Authentication and session gateway with the organisation identity provider

Source: C-002

Requirements: FR-001, NFR-002

Depends: none

Acceptance: Unauthenticated requests are redirected to the organisation identity provider (I-001, I-002, AD-001). Only internal team identities are accepted, and a non-team identity is refused. A session holds the team member's stable identifier, held in a secure, HTTP-only cookie or an equivalent mechanism, and that identity is passed to every downstream request. Any request to I-003, I-004 or I-005 without a valid session is refused before it reaches task logic or data and returns no task data (AC-001). Signing out ends the session. The identity provider product and protocol follow DF-003, and the spike P-001 result is attached once the environment is identified.

## ISS-003

Title: Create task command

Source: C-003

Requirements: FR-002, FR-003, FR-004

Depends: ISS-001, ISS-002

Acceptance: A signed-in team member creates a task with a title and a description through I-003. The task is stored with that team member as creator, taken from the session identity and never from the client, and with status To Do. An optional assignee can be set at creation. A request without a session is refused with no state change.

## ISS-004

Title: Assign and reassign a task (creator only), with assignable team member list

Source: C-003

Requirements: FR-005, FR-006

Depends: ISS-003

Acceptance: The creator can assign a task to one team member and later reassign it, and the task always has at most one assignee (AC-003). A request from anyone other than the creator, including the assignee, is refused and the assignee is unchanged (AC-004). The permission check uses the session identity and the stored task, never client-supplied values, and holds for direct API requests that bypass the web interface (P-002). I-005 returns the team members who can be chosen as assignee, with only identifier and display name, to signed-in team members only.

## ISS-005

Title: Change task status (creator or assignee only)

Source: C-003

Requirements: FR-007, FR-008

Depends: ISS-003

Acceptance: The creator or the assignee can set a task's status to To Do, In Progress or Done, and each change is stored (AC-005). Any other status value is rejected. A request from a team member who is neither creator nor assignee is refused and the status is unchanged (AC-006). The check uses the session identity and the stored task and holds for direct API requests (P-002).

## ISS-006

Title: My task list query with server-side visibility filter

Source: C-004

Requirements: FR-009, FR-010

Depends: ISS-001, ISS-002

Acceptance: I-004 returns, for the signed-in team member, exactly the tasks they created or are assigned to, each with title, description, assignee (if any) and current status. The filter is applied in the query against the store, so a task the requester neither created nor is assigned to is never in the response (AC-007), including for direct API requests (P-002).

## ISS-007

Title: Web interface for sign-in, sign-out and the task list

Source: C-001

Requirements: NFR-001, FR-001, FR-009

Depends: ISS-002, ISS-006

Acceptance: In a standard web browser, with no separate client installed, a team member can sign in, see their task list with title, description, assignee and status, and sign out. A person who is not signed in sees no task data. The interface shows only what C-004 returns and applies no permission rules of its own.

## ISS-008

Title: Web interface for creating tasks, assigning and changing status

Source: C-001

Requirements: NFR-001, FR-003, FR-005, FR-007

Depends: ISS-007, ISS-003, ISS-004, ISS-005

Acceptance: Through the browser, a team member can create a task with a title, description and optional assignee, the creator can assign or reassign it using the I-005 team member list, and the creator or assignee can change its status to To Do, In Progress or Done. Refusals from the server are shown to the user and the displayed task stays unchanged. AC-002 to AC-007 can be carried out entirely through the web interface (AC-009).

## ISS-009

Title: End-to-end acceptance and persistence demonstration

Source: C-005

Requirements: FR-003, FR-005, FR-007, FR-009, FR-011, NFR-001

Depends: ISS-008

Acceptance: In the target environment, one run shows a team member creating a task, assigning it, viewing it with its status, updating its status, signing out, signing in again in a new browser session after a server restart, and seeing the same title, description, creator, assignee and status (AC-008, AC-010, P-003). The demonstration record is attached for the designated human reviewer. This depends on the hosting environment being identified (G-103, DF-001).
