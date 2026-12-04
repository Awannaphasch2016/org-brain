# Test report: task-tracker-lite-1675

Command: `node --test`
Result: pass (exit 0)
Project tests: 242, pass 242, fail 0
System tests: 8 files, 71 tests, pass 71, fail 0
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
| TC-020 | FR-003, FR-008 | ISS-009 | projects/task-tracker-lite-1675/tests/system/refusal-redirects.test.mjs |

## System test runs

| File | Result | Tests | Pass | Fail |
| --- | --- | --- | --- | --- |
| projects/task-tracker-lite-1675/tests/system/account-lifecycle.test.mjs | pass | 16 | 16 | 0 |
| projects/task-tracker-lite-1675/tests/system/data-seed-and-hosting.test.mjs | pass | 10 | 10 | 0 |
| projects/task-tracker-lite-1675/tests/system/permission-matrix.test.mjs | pass | 10 | 10 | 0 |
| projects/task-tracker-lite-1675/tests/system/refusal-redirects.test.mjs | pass | 6 | 6 | 0 |
| projects/task-tracker-lite-1675/tests/system/sc-001-task-journey.test.mjs | pass | 2 | 2 | 0 |
| projects/task-tracker-lite-1675/tests/system/sc-002-refusals-and-accounts.test.mjs | pass | 1 | 1 | 0 |
| projects/task-tracker-lite-1675/tests/system/session-and-access.test.mjs | pass | 12 | 12 | 0 |
| projects/task-tracker-lite-1675/tests/system/task-lifecycle.test.mjs | pass | 14 | 14 | 0 |

## Open defects

- D-002 (major) ISS-009
- D-003 (major) ISS-009

## Run log (tail)

```
✔ list helpers (FR-016, FR-018, FR-026) (1.365856ms)
▶ screen wiring
  ✔ missing tasks answer 404 with only the message and a link to the list (0.40833ms)
  ✔ every page and server action calls getActor() first (0.436189ms)
  ✔ forms post to server actions with HTML forms only, so they work without client JavaScript (0.996962ms)
  ✔ delete is a separate confirmation page with Delete and Cancel; the link shows only for Administrators (0.132359ms)
  ✔ the create form offers only Active accounts as assignees (0.079454ms)
✔ screen wiring (2.288012ms)
▶ createTask (FR-014, FR-015)
  ✔ a Member creates a task with status To do, creator set and times set (1.882745ms)
  ✔ AC-023: empty, spaces-only or 201-character title names the rule and creates nothing (2.640517ms)
  ✔ AC-024: a 5001-character description is refused; no description is accepted (0.697585ms)
  ✔ an assignee given at creation must be Active (AC-027) (1.140993ms)
✔ createTask (FR-014, FR-015) (7.45638ms)
▶ listTasks (FR-016, FR-017, FR-018, FR-026)
  ✔ newest first, with title, assignee or Unassigned, status; empty state "No tasks yet" (0.657647ms)
  ✔ AC-030: "assigned to me", status, and both together (1.144448ms)
  ✔ AC-031: a filter matching nothing gives "No tasks match this filter" (0.385359ms)
  ✔ rows and details carry the disabled flag of the assignee (FR-026) (0.543602ms)
✔ listTasks (FR-016, FR-017, FR-018, FR-026) (3.069515ms)
▶ getTask (FR-019, FR-024)
  ✔ details show title, description, assignee, status, creator, created and updated times (0.492216ms)
✔ getTask (FR-019, FR-024) (0.643132ms)
▶ assignTask (FR-015)
  ✔ creator assigns, assignee reassigns, Administrator unassigns (0.622957ms)
  ✔ AC-026: Member C, neither creator nor assignee, is refused and the assignee is unchanged (0.473154ms)
  ✔ AC-027: assigning to a Disabled account is refused; it is not offered as an assignee (0.742411ms)
✔ assignTask (FR-015) (1.994697ms)
▶ changeStatus (FR-020)
  ✔ AC-034: the creator reopens a Done task to To do (1.063211ms)
  ✔ the assignee moves To do to In progress to Done (0.333869ms)
  ✔ AC-035: Member C is refused and the status is unchanged (0.355918ms)
  ✔ AC-053: an Administrator who is neither creator nor assignee changes the status (0.241144ms)
  ✔ an unknown status is a validation refusal with nothing changed (0.331032ms)
✔ changeStatus (FR-020) (2.513823ms)
▶ editTask (FR-021)
  ✔ the creator and an Administrator edit title and description (0.386647ms)
  ✔ AC-037: the assignee may not edit; the creator saving an empty title is refused (0.545188ms)
  ✔ AC-054: a 5001-character description is refused and the task is unchanged (0.433408ms)
✔ editTask (FR-021) (1.502861ms)
▶ stale changes and deleted tasks (FR-022, FR-023, FR-024)
  ✔ AC-041: a title change based on an old version is refused with the current version (0.556813ms)
  ✔ stale assign and status changes are refused too (0.694957ms)
  ✔ AC-042: saving a task an Administrator deleted gives "This task no longer exists" (0.475699ms)
  ✔ AC-040: a Member who created a task may not delete it, including by a direct request (0.397567ms)
  ✔ an Administrator deletes permanently (0.312106ms)
✔ stale changes and deleted tasks (FR-022, FR-023, FR-024) (2.63078ms)
▶ check order (architecture C-002)
  ✔ not found comes before permission, permission before validation, validation before stale (0.971991ms)
  ✔ for assign, a Disabled assignee is refused before the version is compared (0.28238ms)
  ✔ a Disabled actor can do nothing (0.164922ms)
✔ check order (architecture C-002) (1.533123ms)
ℹ tests 242
ℹ suites 58
ℹ pass 242
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1657.108324
```
