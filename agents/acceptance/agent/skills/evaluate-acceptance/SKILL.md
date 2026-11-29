---
description: Write the UAT report that gives every in-scope TOR item and SRS acceptance criterion a result backed by approved test cases.
---

# Evaluate acceptance

Write `projects/<id>/docs/uat-report.md` with a results table. Every row is one item:

```
## Results

| Item | Result | Evidence | Note |
| --- | --- | --- | --- |
| IS-001 | met | TC-001, TC-002 | |
| AC-003 | partly met | TC-005 | Works with the stub identity provider only; no real adapter (ISS-002). |
| AC-007 | not met | | No target environment was agreed (ISS-009). |
```

Rules:
- One row for each `IS-nnn` and each `AC-nnn` from `load_uat_workspace`, and no others.
- Result is `met`, `partly met`, or `not met`.
- Met and partly met cite at least one approved test case. Cite only ids from `docs/test-cases.md`.
- Partly met and not met say in the note what is missing and why.
- Evidence is the approved tests. Do not count a test you wrote or a manual check as evidence.
- Before the table, a short summary: what was evaluated, against which baselines, and the items not fully met.

Do not write a "Test run at UAT" section: `create_uat_pull_request` adds it from its own run.

Client feedback goes in `docs/uat-feedback.md`, one `### FB-nnn` heading per entry, with who gave it, when, and what they said. It informs the owner's decision; it is not acceptance.
