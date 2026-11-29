# UAT report: Task Tracker Lite

## Summary

This report checks the tested build against what the project agreed to deliver: in-scope items IS-001 to IS-006 of the frozen TOR and acceptance criteria AC-001 to AC-010 of the approved SRS. The only evidence used is the approved test cases TC-001 to TC-017.

Baselines:
- TOR: docs/tor.md, merge commit 76d5896efd8dc1ebedd241f2d560c6abde86698c (sha256 e6535bf6ed562ab6afc07e7bca60b70606e38c3f5521e0aa3954082b575e187a)
- SRS: docs/srs.md, merge commit 405c054ff9ec7f6e02ce46cd8e7bcf638a3fb9c8
- Implementation: merge commit fd0051fba256f1928ee59256d8f643f2a926348e
- Test baseline: docs/test-report.md, merge commit af906de70f03302412faf03da3a32ad88734f270

Evaluator run before writing this report: `node --test` inside the project gave 79 tests: 77 pass, 0 fail, and 2 todo. The 2 todo tests are open minor defects D-001 and D-002. No Critical or Major defect is open.

Out-of-scope items OS-001 to OS-005 were not evaluated. They are not defects.

Items not fully met (3 of 16):
- **IS-006 Support internal team use: partly met.** The build has no real sign-in adapter for the organisation's identity provider (DF-003, F-002), and no hosting environment has been identified (G-103, DF-001, F-001). The server will not start outside the tests. Internal-only access is shown only with a test identity provider.
- **AC-009 Web interface: partly met.** The interface was tested by running the page's own modules against the running server. It was not tested in a real browser engine.
- **AC-010 End-to-end demonstration (TOR 4.3): partly met.** The full run passes in the sandbox only. The run in the target environment with the real identity provider, with a demonstration record for the reviewer (ISS-009, P-003), has not happened.

The other 13 items are met. Open minor defects D-001 and D-002 do not stop any item from being met. They are listed in the notes.

## Results

| Item | Result | Evidence | Note |
| --- | --- | --- | --- |
| IS-001 | met | TC-005, TC-006, TC-007 | |
| IS-002 | met | TC-008, TC-009 | A task can be assigned only to people who have signed in at least once. Where the team member list comes from was never decided (F-003). |
| IS-003 | met | TC-005, TC-012, TC-013 | |
| IS-004 | met | TC-010, TC-011 | |
| IS-005 | met | TC-014, TC-015 | Data is stored in a local JSON file. This works for one server instance (DF-002). |
| IS-006 | partly met | TC-001, TC-002, TC-003, TC-004, TC-016 | Internal-only access is enforced, but only with a test identity provider adapter. No production sign-in adapter exists (DF-003, F-002), and no hosting environment is identified (G-103, F-001). The server will not start outside the tests. Open minor defects: D-001 (the session cookie outlives a browser close) and D-002 (a malformed cookie or task id gives a 500 error). |
| AC-001 | met | TC-001, TC-003, TC-016 | Open minor defect D-002: a tampered cookie gives 500 instead of 401, but no task data is returned and nothing changes. |
| AC-002 | met | TC-005, TC-006 | |
| AC-003 | met | TC-008 | |
| AC-004 | met | TC-009 | |
| AC-005 | met | TC-010 | |
| AC-006 | met | TC-011 | |
| AC-007 | met | TC-012, TC-013 | |
| AC-008 | met | TC-014, TC-015 | Shown in the sandbox with sign-out, a server restart and a new browser session. |
| AC-009 | partly met | TC-016, TC-017 | The page, scripts and styles are served to a browser with no install. The steps were done through the page's own modules running in Node against the server, not in a real browser engine. A real-browser run waits for the target environment (G-103, ISS-009). |
| AC-010 | partly met | TC-015, TC-017 | The full sequence (create, assign, view, update, sign out, restart, sign in again, data unchanged) passes in the sandbox with a test identity provider. TOR 4.3 asks for a demonstration of the completed system. That run, in the target environment with the real identity provider and a record for the reviewer (ISS-009, P-003), has not happened because hosting (G-103) and the identity provider (DF-003) are undecided. |

## Test run at UAT

Command: `node --test` (from the project folder). Result: pass. Tests: 79, pass 77, fail 0.
