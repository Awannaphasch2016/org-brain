# Test report: task-tracker-lite-1675

Command: `node --test`
Result: pass (exit 0)
Project tests: 223, pass 223, fail 0
System tests: 7 files, 65 tests, pass 65, fail 0
Requirements covered by a test case: 37/37

## Test cases

| Test case | Requirements | Issues | Test |
| --- | --- | --- | --- |
| TC-001 | FR-003, FR-004, FR-014, FR-015, FR-016, FR-017, FR-018, FR-019, FR-020, FR-025 | ISS-004, ISS-009, ISS-010 | projects/task-tracker-lite-1675/tests/system/sc-001-task-journey.test.mjs |
| TC-002 | FR-001, FR-003, FR-006, FR-008, FR-009, FR-010, FR-026, FR-027 | ISS-005, ISS-009, ISS-011 | projects/task-tracker-lite-1675/tests/system/sc-002-refusals-and-accounts.test.mjs |
| TC-003 | FR-012, FR-015, FR-020, FR-021, FR-022, FR-027, NFR-002 | ISS-002, ISS-004, ISS-005 | projects/task-tracker-lite-1675/tests/system/permission-matrix.test.mjs |
| TC-004 | FR-001 | ISS-002, ISS-005, ISS-011 | projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs |
| TC-005 | FR-006 | ISS-005, ISS-011 | projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs |
| TC-006 | FR-007, FR-009, FR-011 | ISS-005, ISS-009, ISS-011 | projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs |
| TC-007 | FR-010 | ISS-005, ISS-008 | projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs |
| TC-008 | FR-013 | ISS-003, ISS-005 | projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs |
| TC-009 | NFR-009 | ISS-005, ISS-008 | projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs |
| TC-010 | FR-014, FR-015 | ISS-002, ISS-004, ISS-010 | projects/task-tracker-lite-1675/tests/system/task-lifecycle.test.mjs |
| TC-011 | FR-016, FR-017, FR-018, FR-019, FR-026 | ISS-004, ISS-010 | projects/task-tracker-lite-1675/tests/system/task-lifecycle.test.mjs |
| TC-012 | FR-020, FR-021 | ISS-004, ISS-010 | projects/task-tracker-lite-1675/tests/system/task-lifecycle.test.mjs |
| TC-013 | FR-022, FR-023, FR-024 | ISS-004, ISS-010 | projects/task-tracker-lite-1675/tests/system/task-lifecycle.test.mjs |
| TC-014 | NFR-001 | ISS-009 | projects/task-tracker-lite-1675/tests/system/session-and-access.test.mjs |
| TC-015 | FR-003 | ISS-009 | projects/task-tracker-lite-1675/tests/system/session-and-access.test.mjs |
| TC-016 | FR-004, FR-005, FR-007, FR-008, FR-009 | ISS-009 | projects/task-tracker-lite-1675/tests/system/session-and-access.test.mjs |
| TC-017 | FR-025, NFR-007 | ISS-003, ISS-006, ISS-008 | projects/task-tracker-lite-1675/tests/system/data-seed-and-hosting.test.mjs |
| TC-018 | FR-002, FR-028 | ISS-007 | projects/task-tracker-lite-1675/tests/system/data-seed-and-hosting.test.mjs |
| TC-019 | NFR-003, NFR-004, NFR-005, NFR-006, NFR-008 | ISS-001, ISS-012 | projects/task-tracker-lite-1675/tests/system/data-seed-and-hosting.test.mjs |

## System test runs

| File | Result | Tests | Pass | Fail |
| --- | --- | --- | --- | --- |
| projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs | pass | 16 | 16 | 0 |
| projects/task-tracker-lite-1675/tests/system/data-seed-and-hosting.test.mjs | pass | 10 | 10 | 0 |
| projects/task-tracker-lite-1675/tests/system/permission-matrix.test.mjs | pass | 10 | 10 | 0 |
| projects/task-tracker-lite-1675/tests/system/sc-001-task-journey.test.mjs | pass | 2 | 2 | 0 |
| projects/task-tracker-lite-1675/tests/system/sc-002-refusals-and-accounts.test.mjs | pass | 1 | 1 | 0 |
| projects/task-tracker-lite-1675/tests/system/session-and-access.test.mjs | pass | 12 | 12 | 0 |
| projects/task-tracker-lite-1675/tests/system/task-lifecycle.test.mjs | pass | 14 | 14 | 0 |

## Open defects

- none

## Run log (tail)

```
✔ list helpers (FR-016, FR-018, FR-026) (1.639808ms)
▶ screen wiring
  ✔ missing tasks answer 404 with only the message and a link to the list (0.477897ms)
  ✔ every page and server action calls getActor() first (0.584906ms)
  ✔ forms post to server actions with HTML forms only, so they work without client JavaScript (0.983823ms)
  ✔ delete is a separate confirmation page with Delete and Cancel; the link shows only for Administrators (0.162428ms)
  ✔ the create form offers only Active accounts as assignees (0.088858ms)
✔ screen wiring (2.616739ms)
▶ createTask (FR-014, FR-015)
  ✔ a Member creates a task with status To do, creator set and times set (2.496845ms)
  ✔ AC-023: empty, spaces-only or 201-character title names the rule and creates nothing (2.85652ms)
  ✔ AC-024: a 5001-character description is refused; no description is accepted (0.684505ms)
  ✔ an assignee given at creation must be Active (AC-027) (1.11379ms)
✔ createTask (FR-014, FR-015) (8.924189ms)
▶ listTasks (FR-016, FR-017, FR-018, FR-026)
  ✔ newest first, with title, assignee or Unassigned, status; empty state "No tasks yet" (0.689478ms)
  ✔ AC-030: "assigned to me", status, and both together (1.139495ms)
  ✔ AC-031: a filter matching nothing gives "No tasks match this filter" (0.39031ms)
  ✔ rows and details carry the disabled flag of the assignee (FR-026) (0.560808ms)
✔ listTasks (FR-016, FR-017, FR-018, FR-026) (3.171238ms)
▶ getTask (FR-019, FR-024)
  ✔ details show title, description, assignee, status, creator, created and updated times (0.874484ms)
✔ getTask (FR-019, FR-024) (1.190468ms)
▶ assignTask (FR-015)
  ✔ creator assigns, assignee reassigns, Administrator unassigns (0.665708ms)
  ✔ AC-026: Member C, neither creator nor assignee, is refused and the assignee is unchanged (0.45666ms)
  ✔ AC-027: assigning to a Disabled account is refused; it is not offered as an assignee (0.666794ms)
✔ assignTask (FR-015) (1.953151ms)
▶ changeStatus (FR-020)
  ✔ AC-034: the creator reopens a Done task to To do (1.042027ms)
  ✔ the assignee moves To do to In progress to Done (0.335976ms)
  ✔ AC-035: Member C is refused and the status is unchanged (0.418054ms)
  ✔ AC-053: an Administrator who is neither creator nor assignee changes the status (0.277813ms)
  ✔ an unknown status is a validation refusal with nothing changed (0.523722ms)
✔ changeStatus (FR-020) (2.823352ms)
▶ editTask (FR-021)
  ✔ the creator and an Administrator edit title and description (0.580334ms)
  ✔ AC-037: the assignee may not edit; the creator saving an empty title is refused (0.939827ms)
  ✔ AC-054: a 5001-character description is refused and the task is unchanged (1.04996ms)
✔ editTask (FR-021) (2.788348ms)
▶ stale changes and deleted tasks (FR-022, FR-023, FR-024)
  ✔ AC-041: a title change based on an old version is refused with the current version (0.661465ms)
  ✔ stale assign and status changes are refused too (0.671636ms)
  ✔ AC-042: saving a task an Administrator deleted gives "This task no longer exists" (0.480519ms)
  ✔ AC-040: a Member who created a task may not delete it, including by a direct request (0.40944ms)
  ✔ an Administrator deletes permanently (0.308479ms)
✔ stale changes and deleted tasks (FR-022, FR-023, FR-024) (2.749131ms)
▶ check order (architecture C-002)
  ✔ not found comes before permission, permission before validation, validation before stale (1.034566ms)
  ✔ for assign, a Disabled assignee is refused before the version is compared (0.286719ms)
  ✔ a Disabled actor can do nothing (0.188ms)
✔ check order (architecture C-002) (1.625762ms)
ℹ tests 223
ℹ suites 53
ℹ pass 223
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1711.870202
```
