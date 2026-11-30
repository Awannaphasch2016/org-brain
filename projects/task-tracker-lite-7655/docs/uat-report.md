# UAT report: Task Tracker Lite (task-tracker-lite-7655)

## Summary

This report checks the approved build against the frozen TOR (TOR-001, baseline `49934bec50b85ba1a37903062161d07978d4b7c0`) and the approved SRS (baseline `928fb43ae5d8dff4d36be806eadd35d67a1e4242`). The build is implementation baseline `68e5150277938b76d17dfced77547ddfda8596af`. The evidence is the approved system test cases TC-001 to TC-036 from testing baseline `2026b938a9a3cb8f7e80bbc4042ff98dba603ffd`. Before this report was written, the approved test command (`node --test`) ran again: 130 tests, 130 passed, 0 failed. No defects are open (`docs/defects.md`).

Every in-scope TOR item (IS-001 to IS-006) is met. Out-of-scope items OS-001 to OS-006 are not evaluated.

**Not fully met: 9 of the 37 SRS acceptance criteria are partly met.** These are AC-020, AC-023, AC-024, AC-025, AC-031, AC-032, AC-033, AC-036 and AC-037. Each one needs a check on the deployed application, such as a real browser, a phone, a Vercel redeploy, Deployment Protection, or HTTPS on the live addresses. The approved tests can only check the logic and configuration in the sandbox. The owner (U0CFRUV378D) reported that these live checks passed. The browser and phone checks were reported under OI-006 at 2026-11-30T16:44:19Z. The Vercel setup and live checks were reported under OI-005 at 2026-11-30T16:57:21Z. No logs, table snapshots or screenshots were attached (proofs P-001 and P-002). A manual report is not counted as test evidence, so these criteria stay partly met. The owner decides on the gate card whether the reported checks are enough.

## Results

| Item | Result | Evidence | Note |
| --- | --- | --- | --- |
| IS-001 | met | TC-013, TC-014, TC-015, TC-016, TC-024 | |
| IS-002 | met | TC-017, TC-018, TC-019, TC-026 | |
| IS-003 | met | TC-020, TC-021, TC-022, TC-023, TC-033 | |
| IS-004 | met | TC-026, TC-027, TC-030 | |
| IS-005 | met | TC-001, TC-005, TC-031, TC-029 | |
| IS-006 | met | TC-006, TC-007, TC-008, TC-009, TC-010, TC-011, TC-012 | |
| AC-001 | met | TC-001 | |
| AC-002 | met | TC-011 | |
| AC-003 | met | TC-006 | |
| AC-004 | met | TC-007 | |
| AC-005 | met | TC-009, TC-032 | |
| AC-006 | met | TC-010 | |
| AC-007 | met | TC-031 | |
| AC-008 | met | TC-013 | |
| AC-009 | met | TC-014 | |
| AC-010 | met | TC-015 | |
| AC-011 | met | TC-016 | |
| AC-012 | met | TC-017 | |
| AC-013 | met | TC-018 | |
| AC-014 | met | TC-019 | |
| AC-015 | met | TC-021, TC-033 | |
| AC-016 | met | TC-020 | |
| AC-017 | met | TC-022 | |
| AC-018 | met | TC-023 | |
| AC-019 | met | TC-026 | |
| AC-020 | partly met | TC-027 | TC-027 shows that tasks survive a redeploy that runs the provisioning step again, using the sandbox data-store stand-in. The SRS asks for a demonstration on the UAT environment. That demonstration was reported as passed under OI-005, but the deploy logs and table snapshots (P-001) were not attached. |
| AC-021 | met | TC-024 | |
| AC-022 | met | TC-025 | |
| AC-023 | partly met | TC-036 | TC-036 only checks the markup and CSS (device-width viewport, no browser-specific code). Running AC-003, AC-008, AC-012, AC-016 and AC-005 in current Chrome, Edge, Firefox and Safari is a manual check. The owner reported it passed (OI-006). No approved automated test covers it and no record was attached. |
| AC-024 | partly met | TC-036 | TC-036 checks the single-column layout and the absence of fixed widths. The demonstration on a phone in portrait was a manual owner check, reported as passed (OI-006). No record was attached. |
| AC-025 | partly met | TC-034 | TC-034 shows the HTTP-to-HTTPS redirect, the Secure cookie and TLS-only database connections in the sandbox. Inspecting the live UAT and production addresses was reported as passed under OI-005, but no evidence was attached. |
| AC-026 | met | TC-028 | |
| AC-027 | met | TC-030 | |
| AC-028 | met | TC-029 | |
| AC-029 | met | TC-012 | |
| AC-030 | met | TC-012 | |
| AC-031 | partly met | TC-002 | TC-002 shows a password change through the provisioning step in the sandbox. The SRS asks for a demonstration with a real redeploy. That was reported as passed under OI-005, but no deploy logs (P-001) were attached. |
| AC-032 | partly met | TC-004 | TC-004 shows account removal through the provisioning step in the sandbox. The demonstration with a real redeploy was reported as passed under OI-005, but no deploy logs (P-001) were attached. |
| AC-033 | partly met | TC-004 | TC-004 shows that the account is created again and every earlier task keeps its latest status, in the sandbox. The demonstration with a real redeploy was reported as passed under OI-005, but no deploy logs or table snapshots (P-001) were attached. |
| AC-034 | met | TC-008 | |
| AC-035 | met | TC-031 | |
| AC-036 | partly met | TC-005 | TC-005 shows in the sandbox that the UAT demo identity and the production account are separate, and that demo credentials fail in production. The demonstration on both live deployments was reported as passed under OI-005, but no evidence was attached. |
| AC-037 | partly met | TC-035 | TC-035 only checks that the Preview scope maps to UAT and the Production scope to production. Deployment Protection is a Vercel setting that no approved test can exercise. The owner reported it is enabled and was checked under OI-005, but the P-002 screenshots were not attached. |

## Out of scope

OS-001 to OS-006 are excluded by the frozen TOR. They are not evaluated and are not defects.

## Open items

OI-005 (needed by UAT) was resolved by the owner on 2026-11-30. The owner reported the Vercel setup done and the live checks passed, with no evidence attached. No open item is due by this gate.

## Test run at UAT

Command: `node --test` (from the project folder). Result: pass. Tests: 130, pass 130, fail 0.
