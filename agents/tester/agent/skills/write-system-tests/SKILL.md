---
description: Write system tests, test cases traced to requirements and issues, and a defect log for an approved build.
---

# Write system tests

`docs/test-cases.md` holds one entry per test case:

```markdown
### TC-001 A team member creates a task

Requirements: FR-001, FR-002
Issues: ISS-001
Test: projects/<id>/tests/system/create-task.test.mjs
Expected: the task is stored with its title and creator, and a later session lists it.
```

Every `FR-nnn` and `NFR-nnn` of the approved SRS appears in at least one test case. Every proof entry (`P-nnn`) of the approved architecture appears in `docs/test-cases.md` on a `Proof:` line: the test case that shows it, or why no test here can (for example, it needs the deployed hosting). `Test` is a file under `tests/system/` in this pull request.

`docs/defects.md` holds one entry per defect found:

```markdown
### D-001 Status change by a non-assignee is accepted

Severity: critical
Status: open
Issue: ISS-004
Steps: ...
Retest: (when closed) the test run or commit that shows the fix
```

Severity is `critical` (a requirement fails or data is lost), `major` (a requirement works only partly), or `minor` (cosmetic or wording). A closed defect cites its retest. Do not reintroduce anything the TOR excludes, and do not test it.
