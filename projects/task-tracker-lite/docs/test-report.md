# Test report: task-tracker-lite

Command: `node --test projects/task-tracker-lite/tests`
Result: pass (exit 0)
Tests: 52, pass 52, fail 0
Requirements covered by a test case: 13/13

## Test cases

| Test case | Requirements | Issues | Test |
| --- | --- | --- | --- |
| TC-001 | FR-001, NFR-002 | ISS-002, ISS-003, ISS-004, ISS-005, ISS-006 | projects/task-tracker-lite/tests/system/access-control.test.mjs |
| TC-002 | FR-001 | ISS-002 | projects/task-tracker-lite/tests/system/access-control.test.mjs |
| TC-003 | NFR-002 | ISS-002 | projects/task-tracker-lite/tests/system/access-control.test.mjs |
| TC-004 | FR-001 | ISS-002, ISS-007 | projects/task-tracker-lite/tests/system/access-control.test.mjs |
| TC-005 | FR-002, FR-003, FR-004, FR-009 | ISS-003, ISS-006 | projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs |
| TC-006 | FR-002, FR-004 | ISS-003 | projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs |
| TC-007 | FR-003 | ISS-003, ISS-004, ISS-005 | projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs |
| TC-008 | FR-005 | ISS-003, ISS-004 | projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs |
| TC-009 | FR-006 | ISS-004 | projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs |
| TC-010 | FR-007 | ISS-005 | projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs |
| TC-011 | FR-008 | ISS-005 | projects/task-tracker-lite/tests/system/task-lifecycle.test.mjs |
| TC-012 | FR-009 | ISS-006 | projects/task-tracker-lite/tests/system/visibility.test.mjs |
| TC-013 | FR-010 | ISS-006 | projects/task-tracker-lite/tests/system/visibility.test.mjs |
| TC-014 | FR-011 | ISS-001, ISS-009 | projects/task-tracker-lite/tests/system/persistence.test.mjs |
| TC-015 | FR-003, FR-005, FR-007, FR-009, FR-011, NFR-002 | ISS-001, ISS-009 | projects/task-tracker-lite/tests/system/persistence.test.mjs |
| TC-016 | NFR-001, NFR-002 | ISS-007, ISS-008 | projects/task-tracker-lite/tests/system/web-interface.test.mjs |
| TC-017 | NFR-001, FR-003, FR-005, FR-007, FR-009 | ISS-007, ISS-008, ISS-009 | projects/task-tracker-lite/tests/system/web-interface.test.mjs |

## Open defects

- D-001 (minor) ISS-002
- D-002 (minor) ISS-002

## Run log (tail)

```
✔ the assignee (not the creator) is refused and the assignee is unchanged (AC-004) (12.619918ms)
✔ any other team member is refused and the assignee is unchanged (AC-004) (3.161176ms)
✔ the check uses the session identity and stored task, not client-supplied values (P-002) (3.587802ms)
✔ assignment to a non-member or unknown task is rejected (3.137296ms)
✔ I-005 returns assignable team members with only id and display name, to signed-in members only (8.628373ms)
✔ unauthenticated page request is redirected to the organisation identity provider (1.317312ms)
✔ requests to I-003, I-004, I-005 without a valid session are refused before task logic and return no task data (AC-001) (6.529439ms)
✔ a team identity signs in; session cookie is secure and HTTP-only; identity is passed downstream (2.599054ms)
✔ a non-team identity is refused and gets no session (1.646842ms)
✔ an unknown identity or a replayed/forged sign-in state is refused (1.525874ms)
✔ signing out ends the session (3.522252ms)
✔ expired sessions are refused (3.294907ms)
✔ a signed-in team member creates a task with title and description; creator from session; status To Do (5.817015ms)
✔ creator is never taken from the client, and a client-supplied status is ignored (2.590684ms)
✔ an optional assignee can be set at creation (4.423237ms)
✔ invalid input is rejected with no state change (6.103653ms)
✔ a request without a session is refused with no state change (0.931438ms)
✔ create, assign, view, update status, sign out, restart server, sign in again in a new browser session: same task (AC-008, AC-010, P-003) (164.483126ms)
ℹ sandbox demonstration record: server 1 started (pid 1764) -> created task bf9a371b-f086-426e-a7f4-f58a97c45c36 (status To Do) -> assigned to Bob -> viewed with status To Do -> status updated to In Progress -> signed out -> server 1 killed (SIGKILL) -> server 2 started (pid 1772) -> signed in again in a new browser session: title, description, creator, assignee and status unchanged -> assignee Bob sees the same task
✔ a non-team identity is refused by the running server process (61.427086ms)
✔ returns exactly the tasks the member created or is assigned to, with title, description, assignee and status (5.555807ms)
✔ a task the requester neither created nor is assigned to is never in the response (AC-007) (1.300257ms)
✔ direct API requests cannot widen the filter with client-supplied parameters (P-002) (10.87547ms)
✔ the filter is applied in the store query (1.151984ms)
✔ without a session the list is refused and returns no task data (1.016509ms)
✔ the creator and the assignee can set each allowed status, and each change is stored (AC-005) (6.093356ms)
✔ any other status value is rejected and the status is unchanged (5.283804ms)
✔ a team member who is neither creator nor assignee is refused and the status is unchanged (AC-006) (2.072583ms)
✔ the check uses the session identity and stored task and holds for direct API requests (P-002) (2.729412ms)
✔ after reassignment the former assignee loses the right to change status (4.506944ms)
✔ holds team member references with id and display name only, no password (0.789849ms)
✔ task has the architecture fields, nullable assignee and default status To Do (0.596727ms)
✔ status is limited to To Do, In Progress or Done (1.435018ms)
✔ creator and assignee must reference team members; title, description and creator are fixed (0.720616ms)
✔ stored tasks read back unchanged after the server process restarts (55.436016ms)
✔ store module has no HTTP surface (reachable only via I-006 by server modules) (0.272639ms)
✔ the task page has a create form with title, description and optional assignee (6.3989ms)
✔ AC-002/AC-003: through the UI, a member creates a task with an optional assignee and the creator reassigns it using the I-005 list (11.538467ms)
✔ AC-004: the assignee tries to reassign through the UI; the refusal is shown and the displayed task stays unchanged (8.51809ms)
✔ AC-005: the creator and the assignee change status through the UI to each allowed value (16.28897ms)
✔ AC-006: a member who is neither creator nor assignee is refused through the UI and nothing changes (14.950491ms)
✔ AC-007: the UI list never shows a task the member neither created nor is assigned to (8.474372ms)
✔ an invalid create is refused by the server and shown; nothing is added (3.627444ms)
✔ when the session has ended, the UI is sent to sign-in and changes nothing (4.151104ms)
✔ controls render for every task, with current assignee and status selected, and the client modules apply no permission rules (0.361344ms)
✔ a person who is not signed in is sent to sign-in and sees no task data (5.557887ms)
✔ in a standard browser a team member signs in and gets the task page (no separate client) (3.523776ms)
✔ the task list shows title, description, assignee and status for what C-004 returns (6.699825ms)
✔ the interface applies no permission rules of its own (0.380048ms)
✔ signing out ends the session and shows the signed-out page with a sign-in link (3.373718ms)
✔ the browser has no route to the store or to server source files (5.615024ms)
✔ the server entry point refuses to start without an identity provider adapter (53.642828ms)
ℹ tests 52
ℹ suites 0
ℹ pass 52
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 730.861573
```
