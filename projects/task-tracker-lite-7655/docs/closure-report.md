# Closure report: Task Tracker Lite (task-tracker-lite-7655)

## Outcome

Delivered: the source code, tests and project documents for Task Tracker Lite. This is a browser-based internal web application for one user (TOR-001). The user signs in, creates tasks with a title and description, views tasks and their status, and updates status, and the data persists between sessions. The delivery is source and docs only. Nothing was deployed from this workflow (release baseline `b62a8858bcfa244cef0c7f01cd3651fd5391df14`, "Deployment: not executed").

Every approved baseline still matches its delivered file: TOR, project plan, SRS, architecture, feature issues, implementation, testing, UAT and release.

Testing: the approved test command `node --test` passed 130 of 130 tests (86 unit and 44 system tests) at UAT and again at delivery. No defects are open (`docs/defects.md`).

UAT result (UAT baseline `83870fe276904682dbff37fea406ef980394de93`): 34 of 43 items are met.
- All 6 in-scope TOR items (IS-001 to IS-006) are met.
- 28 of the 37 SRS acceptance criteria are met. The other 9 are partly met.
- Out-of-scope items OS-001 to OS-006 were not evaluated.

The 9 partly met criteria each need a check on the live deployment. The owner reported those checks passed under OI-005 and OI-006, but attached no evidence, so they stay partly met and are handed over below. The owner accepted this state at the UAT and release gates.

## Open items handed over

- AC-020 (partly met): tasks surviving a real redeploy on UAT is shown only in the sandbox (TC-027). The deploy logs and table snapshots (P-001) are missing. Owner: Anak (PM, wewebplus). Next step: attach the P-001 deploy logs and table snapshots from a real UAT redeploy, or re-run the check and record it.
- AC-023 (partly met): the check in current Chrome, Edge, Firefox and Safari was reported as passed (OI-006), but there is no record. TC-036 covers only the markup and CSS. Owner: Anak (PM, wewebplus). Next step: attach a record, such as screenshots or a checklist, of AC-003, AC-008, AC-012, AC-016 and AC-005 passing in each browser.
- AC-024 (partly met): phone portrait use was reported as passed (OI-006), but there is no record. TC-036 covers only the layout rules. Owner: Anak (PM, wewebplus). Next step: attach a phone-portrait screenshot or record that shows no sideways scroll.
- AC-025 (partly met): HTTPS on the live UAT and production addresses was reported as passed (OI-005), but there is no evidence. TC-034 covers the sandbox only. Owner: Anak (PM, wewebplus). Next step: attach evidence of the HTTP-to-HTTPS redirect, the Secure cookie and TLS-only database connections on both live addresses.
- AC-031 (partly met): a password change through a real redeploy was reported as passed (OI-005), but the P-001 deploy logs are missing. TC-002 covers the sandbox only. Owner: Anak (PM, wewebplus). Next step: attach the P-001 deploy logs for the password-change redeploy.
- AC-032 (partly met): account removal through a real redeploy was reported as passed (OI-005), but the P-001 deploy logs are missing. TC-004 covers the sandbox only. Owner: Anak (PM, wewebplus). Next step: attach the P-001 deploy logs for the `ACCOUNT_REMOVE=true` redeploy.
- AC-033 (partly met): re-creating the account with earlier tasks kept was reported as passed (OI-005), but the P-001 logs and table snapshots are missing. TC-004 covers the sandbox only. Owner: Anak (PM, wewebplus). Next step: attach the P-001 deploy logs and table snapshots for the re-create redeploy.
- AC-036 (partly met): the UAT demo identity and the production account being separate on the live deployments was reported as passed (OI-005), but there is no evidence. TC-005 covers the sandbox only. Owner: Anak (PM, wewebplus). Next step: attach evidence that demo credentials fail in production on both live deployments.
- AC-037 (partly met): Deployment Protection on the UAT previews was reported as enabled and checked (OI-005), but the P-002 screenshots are missing. TC-035 covers only the scope mapping. Owner: Anak (PM, wewebplus). Next step: attach the P-002 screenshots of the unauthenticated and authenticated visits and of the Deployment Protection setting.

No defects are open, so no defects are handed over.

The owner (U0CFRUV378D) confirmed the owner for all nine items in the closure thread at 2026-11-30T17:04:35Z.

## Lessons learned

This section cites the 14 findings in findings.md (F-030 to F-043), grouped by the phase that should have caught each one. Ten are still open. They are inputs to the next improvement of ISO Workflows.

### SRS

- F-034 (open): the SRS was approved while a verifier question for the approver was still unanswered. The unit's stop condition looked only at scores. The fix in #166 has not yet been exercised by a real SRS run.
- F-035 (open): the Specification agent reported a block (OI-012) that the gate did not enforce, because it changed the register outside its unit. Planned: #184 makes its register tool read-only.

### Architecture

- F-036 (open): the architecture pull request replaced the project's open-items register. This is why OI-001 to OI-004 here mean something different from the OI-005 and OI-006 named in SRS section 15. Planned: #182.
- F-037 (open): the architecture chose a stack (Next.js and managed Postgres) that the build could not install. Planned: #186.
- F-042 (open): UAT and release were approved on the owner's word for nine criteria that only a live deployment can show. This is the origin of every item handed over above. It should have been caught at architecture, and again at UAT, which should require evidence before the gate. Planned: #188, plus the unbuilt UAT deployment part of T3.

### Build

- F-033 (closed): the 2-minute job could not read a Slack thread, because a failed Slack call was read as an empty list. Fixed in #165 and #166.
- F-039 (open): a requested revision did not reach the agent for the architecture or any later phase. Planned: #186 covers the architecture. Planning, build, test, UAT, release and closure are not covered yet.

### Testing

- F-043 (open): the architecture's proof entries (P-001 to P-005) stayed pending through every later gate. The handover items for P-001 and P-002 (AC-020, AC-031, AC-032, AC-033 and AC-037) come from this. Not yet addressed: a pending proof entry should become an open item due at the test or UAT gate.

### CI and delivery

- F-031 (closed): every production build failed after the SRS unit was merged. Fixed in #160.
- F-032 (open): the check passed a change that could not be deployed. Planned: #183 builds every agent on its own in `pnpm check` and CI.

### Platform

- F-030 (closed): the plan's gate card was not posted, because heartbeats were counted as session lines. Fixed in #159.
- F-038 (open): nothing in the thread showed whether an agent was still working. Planned: #183. A run that stops before any notice is still not detected (F-029).
- F-040 (open): the development session cannot see what a run costs. Planned: the owner reads the balance on the Vercel dashboard. A per-run cost line needs a key that can read production usage.
- F-041 (closed): Eve session state is not shared between runs of a workflow tool. Accepted: a count that must survive between calls is kept in a workspace file.

### Open findings carried into the next ISO Workflows improvement

F-032, F-034, F-035, F-036, F-037, F-038, F-039, F-040, F-042 and F-043.

## Record

Written by the closure tool on 20261130T171659Z from project.yaml and the delivered files.

| Document | Path | Merge commit | sha256 | Matches |
| --- | --- | --- | --- | --- |
| tor | docs/tor.md | 49934bec50b85ba1a37903062161d07978d4b7c0 | 77fab4d8df8bac30e24ca4104e0d1016fddfec7f7d9d71e500feb3bcc3678656 | yes |
| projectPlan | docs/project-plan.md | a95b53a6e8da5653cb49fc2c30c07118f5ec9c3b | 9d6b47903f01ad10c9ff82501ff5b224faf24894dcecdbd46b4dc8df80d1d218 | yes |
| srs | docs/srs.md | 928fb43ae5d8dff4d36be806eadd35d67a1e4242 | 414de5c9cbd37ab454f50c7fec0316ee68025992e72f0ccb8c7b3ab2d6f86a23 | yes |
| architecture | docs/architecture.md | f460be2d20de6a17fd51c3d0cd2b8fd427f24421 | c75332649f0f8167e275bfd3aabb80636158d3f769b36a5a27373aaf77c9d52e | yes |
| planning | docs/feature-issues.md | 6fde9a30e74205a9d3bead233be17611b306c897 | 31df57cb6dae6d8d9348e96fa46762e1b2b5e7afbecd1138fd4ad817efa87521 | yes |
| implementation | docs/implementation-report.md | 68e5150277938b76d17dfced77547ddfda8596af | a2be6e03457a6ec7b554a99880bc8a4f24c280a0b6f15c6685ab5f2857aaa090 | yes |
| testing | docs/test-report.md | 2026b938a9a3cb8f7e80bbc4042ff98dba603ffd | 83e917ff8f2a741405918f8d698cbb82a08e0fa1e263634f49d81584071907c6 | yes |
| uat | docs/uat-report.md | 83870fe276904682dbff37fea406ef980394de93 | 8f4c183d1bdb6d64ae551db49747e5da230bf952ec3c14b65391dddcbc5f285e | yes |
| release | docs/release-verification.md | b62a8858bcfa244cef0c7f01cd3651fd5391df14 | 90122dc622babcb5219934fdc4a7b9dd6fa75d7efd73e225c1c1670ab88a24a4 | yes |

Handed over open: AC-020, AC-023, AC-024, AC-025, AC-031, AC-032, AC-033, AC-036, AC-037.
Findings: 14, open 10 (F-032, F-034, F-035, F-036, F-037, F-038, F-039, F-040, F-042, F-043).
