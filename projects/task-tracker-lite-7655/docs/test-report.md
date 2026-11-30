# Test report: task-tracker-lite-7655

Command: `node --test`
Result: pass (exit 0)
Project tests: 130, pass 130, fail 0
System tests: 7 files, 44 tests, pass 44, fail 0
Requirements covered by a test case: 32/32

## Test cases

| Test case | Requirements | Issues | Test |
| --- | --- | --- | --- |
| TC-001 | FR-001 | ISS-003 | projects/task-tracker-lite-7655/tests/system/account-provisioning.test.mjs |
| TC-002 | FR-007, FR-023 | ISS-003, ISS-004 | projects/task-tracker-lite-7655/tests/system/account-provisioning.test.mjs |
| TC-003 | FR-007 | ISS-003 | projects/task-tracker-lite-7655/tests/system/account-provisioning.test.mjs |
| TC-004 | FR-025, FR-026, FR-023, FR-018 | ISS-003, ISS-004 | projects/task-tracker-lite-7655/tests/system/account-provisioning.test.mjs |
| TC-005 | FR-021, FR-001 | ISS-001, ISS-003 | projects/task-tracker-lite-7655/tests/system/account-provisioning.test.mjs |
| TC-006 | FR-003 | ISS-004, ISS-008 | projects/task-tracker-lite-7655/tests/system/sign-in-session.test.mjs |
| TC-007 | FR-004 | ISS-004, ISS-008 | projects/task-tracker-lite-7655/tests/system/sign-in-session.test.mjs |
| TC-008 | FR-024 | ISS-004, ISS-008 | projects/task-tracker-lite-7655/tests/system/sign-in-session.test.mjs |
| TC-009 | FR-005, FR-018 | ISS-004, ISS-008 | projects/task-tracker-lite-7655/tests/system/sign-in-session.test.mjs |
| TC-010 | FR-006 | ISS-004, ISS-005 | projects/task-tracker-lite-7655/tests/system/sign-in-session.test.mjs |
| TC-011 | FR-002 | ISS-005 | projects/task-tracker-lite-7655/tests/system/access-guard.test.mjs |
| TC-012 | FR-002, FR-006 | ISS-005 | projects/task-tracker-lite-7655/tests/system/access-guard.test.mjs |
| TC-013 | FR-008, FR-013 | ISS-006, ISS-009 | projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs |
| TC-014 | FR-009 | ISS-006, ISS-009 | projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs |
| TC-015 | FR-009 | ISS-006, ISS-009 | projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs |
| TC-016 | FR-010 | ISS-006, ISS-009 | projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs |
| TC-017 | FR-011 | ISS-006, ISS-009 | projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs |
| TC-018 | FR-012 | ISS-009 | projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs |
| TC-019 | FR-013 | ISS-006, ISS-009 | projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs |
| TC-020 | FR-015, FR-014 | ISS-007, ISS-009 | projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs |
| TC-021 | FR-014 | ISS-007 | projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs |
| TC-022 | FR-016 | ISS-007, ISS-009 | projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs |
| TC-023 | FR-017 | ISS-007 | projects/task-tracker-lite-7655/tests/system/concurrency-and-failures.test.mjs |
| TC-024 | FR-019 | ISS-002, ISS-006, ISS-009 | projects/task-tracker-lite-7655/tests/system/concurrency-and-failures.test.mjs |
| TC-025 | FR-019 | ISS-002, ISS-007, ISS-009 | projects/task-tracker-lite-7655/tests/system/concurrency-and-failures.test.mjs |
| TC-026 | FR-018, FR-002, FR-003, FR-004, FR-005, FR-008, FR-009, FR-011, FR-012, FR-013, FR-015 | ISS-004, ISS-005, ISS-006, ISS-007, ISS-008, ISS-009 | projects/task-tracker-lite-7655/tests/system/persistence-and-data.test.mjs |
| TC-027 | FR-018, FR-023, NFR-005 | ISS-002, ISS-003 | projects/task-tracker-lite-7655/tests/system/persistence-and-data.test.mjs |
| TC-028 | NFR-004 | ISS-003, ISS-004 | projects/task-tracker-lite-7655/tests/system/persistence-and-data.test.mjs |
| TC-029 | NFR-006 | ISS-002 | projects/task-tracker-lite-7655/tests/system/persistence-and-data.test.mjs |
| TC-030 | NFR-005 | ISS-002 | projects/task-tracker-lite-7655/tests/system/persistence-and-data.test.mjs |
| TC-031 | FR-007, FR-020 | ISS-008 | projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs |
| TC-032 | FR-005, FR-007 | ISS-008, ISS-009 | projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs |
| TC-033 | FR-014 | ISS-009 | projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs |
| TC-034 | NFR-003 | ISS-001, ISS-002 | projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs |
| TC-035 | FR-021, FR-022 | ISS-001 | projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs |
| TC-036 | NFR-001, NFR-002 | ISS-008, ISS-009 | projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs |

## System test runs

| File | Result | Tests | Pass | Fail |
| --- | --- | --- | --- | --- |
| projects/task-tracker-lite-7655/tests/system/access-guard.test.mjs | pass | 6 | 6 | 0 |
| projects/task-tracker-lite-7655/tests/system/account-provisioning.test.mjs | pass | 6 | 6 | 0 |
| projects/task-tracker-lite-7655/tests/system/concurrency-and-failures.test.mjs | pass | 5 | 5 | 0 |
| projects/task-tracker-lite-7655/tests/system/persistence-and-data.test.mjs | pass | 5 | 5 | 0 |
| projects/task-tracker-lite-7655/tests/system/sign-in-session.test.mjs | pass | 6 | 6 | 0 |
| projects/task-tracker-lite-7655/tests/system/task-lifecycle.test.mjs | pass | 10 | 10 | 0 |
| projects/task-tracker-lite-7655/tests/system/ui-and-platform.test.mjs | pass | 6 | 6 | 0 |

## Open defects

- none

## Run log (tail)

```
✔ a failed save shows "Could not save. Please try again." and keeps the input (AC-021) (71.497885ms)
✔ the detail page shows title, description, status and creation date (AC-014) (70.522384ms)
✔ the status control offers exactly the three statuses (AC-015) (0.405064ms)
✔ the new status is shown after saving, in the list and the detail (AC-016, AC-017) (71.090947ms)
✔ a failed status save shows the error, keeps the selection and is not shown as saved (AC-022) (69.755597ms)
✔ an invalid status sent directly is refused without a write (79.039805ms)
✔ no page offers task edit or delete, and every task page has "Sign out" (1.091981ms)
✔ single column at phone width with no sideways scrolling, plain HTML controls (AC-023, AC-024) (0.698606ms)
✔ TC-011 with no cookie, every page shows the sign-in page and no task data (AC-002) (111.819978ms)
✔ TC-012 with no cookie, create and status-change requests change nothing, via middleware and sent directly (AC-029, AC-030) (120.980322ms)
✔ TC-011 with a forged cookie, every page shows the sign-in page and no task data (AC-002) (70.601719ms)
✔ TC-012 with a forged cookie, create and status-change requests change nothing, via middleware and sent directly (AC-029, AC-030) (105.323614ms)
✔ TC-012 an expired session cookie is refused for direct create and status-change requests (AC-029, AC-030, FR-006) (71.658156ms)
✔ TC-011 the sign-in page itself stays reachable without a session (71.070029ms)
✔ TC-001 first deploy creates one account; a redeploy with the same credentials changes nothing (AC-001) (182.123696ms)
✔ TC-002 password change at deploy: old password refused, new works, earlier sessions end, tasks untouched (AC-031) (220.693671ms)
✔ TC-003 a different email fails the deploy and changes nothing; the email cannot change (FR-007) (37.19287ms)
✔ TC-004 removal at deploy: removed credentials refused, re-creation restores access to every task with its latest status (AC-032, AC-033) (182.305955ms)
✔ TC-005 UAT demo identity and production real account are separate; demo credentials fail in production (FR-021, AC-036) (214.587257ms)
✔ TC-005 a deploy with no account credentials fails rather than leaving an unknown account (0.529651ms)
✔ TC-023 two tabs: "In progress" then "Done" ends as "Done" with no conflict warning (AC-018) (130.555387ms)
✔ TC-023 two tabs in the reverse order: the later save wins again (82.426349ms)
✔ TC-024 a failed task save shows the save error, keeps the input, and stores nothing (AC-021) (76.919495ms)
✔ TC-024 a fully unreachable store during save gives the same message after the session check (72.930055ms)
✔ TC-025 a failed status save shows the save error, keeps the selection, and keeps the stored status (AC-022) (77.666919ms)
✔ TC-026 SC-01 UAT walkthrough: tasks and statuses survive sign-out and a new browser (AC-019, FR-018) (193.973342ms)
✔ TC-027 SC-02 tasks survive session expiry and a redeploy that re-runs provisioning (AC-020, FR-018, FR-023) (146.374371ms)
✔ TC-028 the password is stored only as a salted hash and appears nowhere in stored data or deploy logs (AC-026, NFR-004) (176.968189ms)
✔ TC-029 stored personal data is only the account email (AC-028, NFR-006) (71.886803ms)
✔ TC-030 no automatic deletion or expiry of task data, and no task delete path (AC-027, NFR-005) (2.016975ms)
✔ TC-006 correct credentials start a session with a secure cookie and show the task list (AC-003) (112.989949ms)
✔ TC-007 wrong password or wrong email: same message, no session, no data change, no lockout (AC-004) (509.333421ms)
✔ TC-008 blank or space-only email or password shows the generic message without a lookup (AC-034) (36.503501ms)
✔ TC-009 "Sign out" ends the session; the task list then shows the sign-in page (AC-005) (71.423245ms)
✔ TC-010 a session ends after 8 hours with no request; unsaved input is not kept (AC-006) (107.312791ms)
✔ TC-010 the same expiry holds when the expired action is posted directly, bypassing middleware (69.853953ms)
✔ TC-013 create "Prepare report" / "Q4 figures": listed as To do; detail shows description and creation date (AC-008) (123.799358ms)
✔ TC-014 an empty or space-only title is refused next to the title field, input kept, nothing saved (AC-009) (81.216043ms)
✔ TC-015 title length boundaries 1, 200 and 201 characters after trimming (AC-010) (77.94421ms)
✔ TC-016 description: empty and 2000 accepted, 2001 refused next to the description field (AC-011) (84.634711ms)
✔ TC-017 the list shows every task newest first with its current status (AC-012) (94.992565ms)
✔ TC-018 empty list shows "No tasks yet" and a link that opens the create form (AC-013) (110.429011ms)
✔ TC-019 selecting a task opens its detail; an unknown id is not found (AC-014) (81.399937ms)
✔ TC-020 every transition between the three statuses, shown in list and detail (AC-016) (75.163793ms)
✔ TC-021 only "To do", "In progress" and "Done" are accepted; any other value is refused without a write (AC-015) (73.481229ms)
✔ TC-022 selecting the current status changes nothing (AC-017) (76.131921ms)
✔ TC-031 no page offers registration, password change or reset, email change, or account disable/remove (AC-007, AC-035) (128.560868ms)
✔ TC-032 "Sign out" is on every signed-in page; there is no task edit or delete (FR-005, FR-007) (1.694014ms)
✔ TC-033 the status control offers exactly "To do", "In progress" and "Done" (AC-015, FR-014) (81.16975ms)
✔ TC-034 plain HTTP is redirected to HTTPS before any application response; HTTPS DB connections only (AC-025, NFR-003) (77.498417ms)
✔ TC-035 Preview scope is UAT and Production is production, with no fallback between them (FR-021, FR-022) (0.576347ms)
✔ TC-036 phone width and desktop browsers: single column, device-width viewport, standard controls (NFR-001, NFR-002) (0.757862ms)
ℹ tests 130
ℹ suites 0
ℹ pass 130
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 10117.230465
```
