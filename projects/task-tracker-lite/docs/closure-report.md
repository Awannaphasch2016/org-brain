# Closure report: Task Tracker Lite

## Outcome

Delivered: source and documents only, in `projects/task-tracker-lite/`. Nothing was deployed, and this release has no environment or URL (approved delivery record, `docs/release-verification.md`).

- Source: the server and web interface (`src/`), and automated tests (`tests/`, with system tests in `tests/system/`). Runtime is Node.js 24 with built-in modules only and no install step.
- Approved documents: TOR, project plan, SRS, architecture, feature issues, implementation report, test report (with test cases and defects), UAT report, and the delivery record. Each one matches its approved baseline.
- Test run at delivery: `node --test` from the project folder gave 79 tests: 77 pass, 0 fail, 2 todo. The 2 todo tests are the open minor defects D-001 and D-002.

UAT result (approved UAT report): **13 of 16 items met.** The 16 items are 6 in-scope TOR items and 10 SRS acceptance criteria.

- In-scope items: 5 of 6 met (IS-001 to IS-005). IS-006 is partly met.
- Acceptance criteria: 8 of 10 met (AC-001 to AC-008). AC-009 and AC-010 are partly met.
- No critical or major defect is open. Two minor defects are open (D-001, D-002).
- Out-of-scope items OS-001 to OS-005 were not evaluated and are not defects.

As delivered, the team cannot use the product yet. The server will not start without an identity provider adapter, and no production adapter ships with this release. The TOR 4.3 demonstration of the completed system in the target environment has not happened.

## Open items handed over

Owner basis: TOR 1.1 and 5.3 say the Project Manager, Wewebplus, is the only person on this project and holds every project role, including owner and designated human reviewer. Plan risk R-001 (hosting environment) is also assigned to this role.

- IS-006 (partly met): internal-only access works only with a test identity provider. There is no production sign-in adapter for the organisation's identity provider (DF-003), no hosting environment has been identified (G-103, DF-001), and the server does not start outside the tests. Owner: Project Manager, Wewebplus. Next step: choose the hosting environment and the identity provider product. Then build and test a production adapter (spike P-001) and decide the data store for that host (DF-002).
- AC-009 (partly met): the user steps were run through the page's own modules in Node, not in a real browser engine, so behaviour in real browsers is not yet verified. Owner: Project Manager, Wewebplus. Next step: once the target environment exists (G-103, ISS-009), run and record the user journeys in a real browser, including the refusal screen for a person outside the team (F-024).
- AC-010 (partly met): the full sequence (create, assign, view, update, sign out, restart, sign in, data unchanged) passes only in the sandbox. The TOR 4.3 demonstration in the target environment with the real identity provider has not happened (ISS-009, P-003). Owner: Project Manager, Wewebplus. Next step: after IS-006 is resolved, run ISS-009 in the target environment and attach the demonstration record for the designated reviewer.
- D-001 (minor defect, open): the `ttl_session` cookie has `Max-Age=28800`, so the session lasts up to 8 hours after the browser is closed. This contradicts architecture C-002 and the SRS 2.1 session definition. Owner: Project Manager, Wewebplus. Next step: make it a session cookie (no `Max-Age` or `Expires`) and keep the server-side expiry. Close it when the todo test "TC-004 closing the browser ends the session" passes.
- D-002 (minor defect, open): malformed percent-encoding in the session cookie or a task id causes a 500 internal error instead of 401, a redirect, or 400/404. The cause is `decodeURIComponent` in `src/http.mjs` and `src/api.mjs`. No data is exposed or changed. Owner: Project Manager, Wewebplus. Next step: catch `URIError` and return 401 or a sign-in redirect for a bad cookie, and 400 or 404 for a bad task id. Close it when the todo test "TC-001 a malformed session cookie or task id ..." passes.

## Lessons learned

Every finding in `findings.md` is listed below, grouped by the phase where it should have been caught.

### TOR

- F-001 The hosting environment was never asked about. **Open.**
- F-002 The sign-in provider product was never asked about. **Open.**

### Project plan

- F-021 The UAT environment was never defined. It should have been named with its owner in the plan, with hosting and sign-in decided at the architecture gate. **Open.**

### SRS

- F-003 Where the list of team members comes from was never asked about. **Open.**
- F-008 "Continue" missed a gate card that arrived late. Closed (fixed, #111).
- F-009 The SRS was merged on GitHub, which skipped the gate. It happened again at UAT (#139). **Open.**

### Architecture

- F-004 The architecture guideline pushed technology choices into the build. **Open.**
- F-010 One Approve reached the gate twice and the recording failed. Closed (fixed, #117).

### Every gate

- F-005 Gaps were judged only by whether they blocked the current document. **Open.** This is the root cause behind F-001, F-002 and F-021.

### Build

- F-011 Long agent turns needed the owner to type "continue". Closed (fixed, #128).
- F-012 CI ran the project's tests under the platform's settings. Closed (fixed, #130).
- F-013 Re-running CI could not clear an old failure. Closed (fixed, #131).
- F-014 The build review arrived after the owner approved. **Open.**
- F-015 The build card counted commits, not acceptance. **Open.**
- F-016 The test report did not include the system tests. The test command was set in the build. Closed (fixed, #136).
- F-017 The 2-minute schedule did not deliver the Tester Agent's result. It should have been caught when #128 was deployed. **Open.**
- F-019 The Reviewer could not post on a build that had just merged. **Open.** It will be superseded by F-014.
- F-022 The project has no run configuration (no ci.json, runtime never recorded as a decision). **Open.**

### Testing

- F-018 The test gate was approved with system-test evidence outside the report. Closed (accepted owner decision).

### UAT

- F-024 The refusal page for a person outside the team is raw JSON. No real-browser journey was recorded (see F-021). **Open.**

### Delivery

- F-023 The release card left out the open defects. Closed (fixed, #144).

### Setup and platform

- F-006 The duplicate-TOR check ran after the project id check. Closed (fixed, #104).
- F-007 A reply in a refused setup thread was dropped. Closed (fixed, #104).
- F-020 Production logs are not visible to the development session. This should have been set up for the platform before the first run. **Open.**

### Inputs to the next improvement of ISO Workflows

These 14 findings are still open and are inputs to the next improvement of ISO Workflows: F-001, F-002, F-003, F-004, F-005, F-009, F-014, F-015, F-017, F-019, F-020, F-021, F-022, F-024.

- Main theme: open items with a "needed by" phase that each gate checks, and delivery-context questions with confirmed defaults. This covers F-001, F-002, F-003, F-004, F-005, F-021 and F-022.
- Gate integrity: F-009, F-014, F-015, F-019.
- Real-browser UAT in a named environment: F-021, F-024.
- Platform observability and scheduling: F-017, F-020.

The 10 closed findings (F-006, F-007, F-008, F-010, F-011, F-012, F-013, F-016, F-018, F-023) are kept as precedent.

## Record

Written by the closure tool on 20261129T193249Z from project.yaml and the delivered files.

| Document | Path | Merge commit | sha256 | Matches |
| --- | --- | --- | --- | --- |
| tor | docs/tor.md | 76d5896efd8dc1ebedd241f2d560c6abde86698c | e6535bf6ed562ab6afc07e7bca60b70606e38c3f5521e0aa3954082b575e187a | yes |
| projectPlan | docs/project-plan.md | 6fc80f12a8c257c7c7862ff6c12678ebcb6b6c5a | 03fa5ddfc5d111820efd2c58a2374dfc0c27958cf7a5dffd632a93c81d9d28a3 | yes |
| srs | docs/srs.md | 405c054ff9ec7f6e02ce46cd8e7bcf638a3fb9c8 | 8648f7b77cb8b9e4aee8958536d3a9637720ed6e7bca29c4cacebd9d3128bd22 | yes |
| architecture | docs/architecture.md | 7a43f452cf48d9e9d2e40b8fd5d4b7afa198211c | 30a14f36079c839825ecf4fced47c6b9a7b2f7c2d6d37fb01b9203f69cd4f0c2 | yes |
| planning | docs/feature-issues.md | ae7fd2a57857b51bb560ab75b9f8e6ae52551439 | 4099c6c37206282f1f656c4a2a575a392f99033d51185535f391dfeb8df23bba | yes |
| implementation | docs/implementation-report.md | fd0051fba256f1928ee59256d8f643f2a926348e | 0b8d5793941ec62ff54530c161f55e3bad5f741ef2585aaafacdffac59ade71b | yes |
| testing | docs/test-report.md | af906de70f03302412faf03da3a32ad88734f270 | a387951812ebb7c06a016bd4c3d8c844f275ddd472d25441072422d1f6a6e052 | yes |
| uat | docs/uat-report.md | 72615f8c503e0127034291c6d05ce7351dd5f4c2 | 68de1ac9e45f0515a7eb6ae0d7a6b213f11baba0cb46e734499a9ec1d9bf2da1 | yes |
| release | docs/release-verification.md | 144560f8d4f22b4e7f6ed3f4fdf33f49f5ed68d5 | fbb257f7ad5297a5dba703e93b8936d01cdee419e54cb1a70baeab8f39fdc6a6 | yes |

Handed over open: IS-006, AC-009, AC-010, D-001, D-002.
Findings: 24, open 14 (F-001, F-002, F-003, F-004, F-005, F-009, F-014, F-015, F-017, F-019, F-020, F-021, F-022, F-024).
