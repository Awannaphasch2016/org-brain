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

- D-002 (major) ISS-009
- D-003 (major) ISS-009

## Run log (tail)

```
✔ list helpers (FR-016, FR-018, FR-026) (2.442778ms)
▶ screen wiring
  ✔ missing tasks answer 404 with only the message and a link to the list (0.656505ms)
  ✔ every page and server action calls getActor() first (0.713351ms)
  ✔ forms post to server actions with HTML forms only, so they work without client JavaScript (1.631002ms)
  ✔ delete is a separate confirmation page with Delete and Cancel; the link shows only for Administrators (0.326164ms)
  ✔ the create form offers only Active accounts as assignees (0.184404ms)
✔ screen wiring (4.022033ms)
▶ createTask (FR-014, FR-015)
  ✔ a Member creates a task with status To do, creator set and times set (3.238422ms)
  ✔ AC-023: empty, spaces-only or 201-character title names the rule and creates nothing (4.434199ms)
  ✔ AC-024: a 5001-character description is refused; no description is accepted (1.290656ms)
  ✔ an assignee given at creation must be Active (AC-027) (2.152001ms)
✔ createTask (FR-014, FR-015) (13.150054ms)
▶ listTasks (FR-016, FR-017, FR-018, FR-026)
  ✔ newest first, with title, assignee or Unassigned, status; empty state "No tasks yet" (1.044221ms)
  ✔ AC-030: "assigned to me", status, and both together (2.223376ms)
  ✔ AC-031: a filter matching nothing gives "No tasks match this filter" (0.657548ms)
  ✔ rows and details carry the disabled flag of the assignee (FR-026) (1.021228ms)
✔ listTasks (FR-016, FR-017, FR-018, FR-026) (5.643642ms)
▶ getTask (FR-019, FR-024)
  ✔ details show title, description, assignee, status, creator, created and updated times (0.904089ms)
✔ getTask (FR-019, FR-024) (1.148724ms)
▶ assignTask (FR-015)
  ✔ creator assigns, assignee reassigns, Administrator unassigns (1.12416ms)
  ✔ AC-026: Member C, neither creator nor assignee, is refused and the assignee is unchanged (0.91007ms)
  ✔ AC-027: assigning to a Disabled account is refused; it is not offered as an assignee (1.238853ms)
✔ assignTask (FR-015) (3.562867ms)
▶ changeStatus (FR-020)
  ✔ AC-034: the creator reopens a Done task to To do (1.871874ms)
  ✔ the assignee moves To do to In progress to Done (0.601989ms)
  ✔ AC-035: Member C is refused and the status is unchanged (0.546914ms)
  ✔ AC-053: an Administrator who is neither creator nor assignee changes the status (0.455059ms)
  ✔ an unknown status is a validation refusal with nothing changed (0.594603ms)
✔ changeStatus (FR-020) (4.380815ms)
▶ editTask (FR-021)
  ✔ the creator and an Administrator edit title and description (0.678538ms)
  ✔ AC-037: the assignee may not edit; the creator saving an empty title is refused (1.103225ms)
  ✔ AC-054: a 5001-character description is refused and the task is unchanged (0.746497ms)
✔ editTask (FR-021) (2.759148ms)
▶ stale changes and deleted tasks (FR-022, FR-023, FR-024)
  ✔ AC-041: a title change based on an old version is refused with the current version (1.105809ms)
  ✔ stale assign and status changes are refused too (1.397858ms)
  ✔ AC-042: saving a task an Administrator deleted gives "This task no longer exists" (1.02149ms)
  ✔ AC-040: a Member who created a task may not delete it, including by a direct request (0.599119ms)
  ✔ an Administrator deletes permanently (0.452307ms)
✔ stale changes and deleted tasks (FR-022, FR-023, FR-024) (4.934901ms)
▶ check order (architecture C-002)
  ✔ not found comes before permission, permission before validation, validation before stale (1.56693ms)
  ✔ for assign, a Disabled assignee is refused before the version is compared (0.446903ms)
  ✔ a Disabled actor can do nothing (0.266357ms)
✔ check order (architecture C-002) (2.458405ms)
ℹ tests 223
ℹ suites 53
ℹ pass 223
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2324.18693
```
