# Workflow findings: task-tracker-lite

What this project's run taught about ISO Workflows itself: where the workflow behaved wrongly, asked too late, or let something through. Each entry says where it was found and where it should have been caught, so a later project can trace the precedent. This is a record about the workflow, not a project deliverable.

Each entry: `Found in`, `Kind` (open question, platform bug, process gap, or decision), `What happened`, `Should have been caught in`, `Disposition` (fixed, planned, temporary, or accepted), `Status` (open or closed). A fixed entry names its pull request. A temporary entry has a `Removal` condition.

### F-001 The hosting environment was never asked about

- Found in: build (Phase 5), 2026-11-29
- Kind: open question
- What happened: TOR 5.3 says the project depends on a development and hosting environment. It was carried forward as non-blocking (TOR analysis risk, plan R-001, SRS G-103, architecture DF-001, ISS-009) and never asked. ISS-009 (run in the target environment) could not be met.
- Should have been caught in: TOR
- Disposition: planned. Open items per project with a "needed by" phase that gates check, and delivery-context questions in the TOR interview.
- Status: open

### F-002 The sign-in provider product was never asked about

- Found in: build (Phase 5), 2026-11-29
- Kind: open question
- What happened: TOR gap G-004 and SRS G-101 left sign-in to design. The architecture asked the approach (AD-001, the organisation's identity provider) but deferred the product (DF-003). The build has no real sign-in adapter, so ISS-002 is only partly met and the server will not start outside tests.
- Should have been caught in: TOR
- Disposition: planned. Delivery-context questions in the TOR interview, and a default (for example email and password) that the owner confirms or replaces.
- Status: open

### F-003 Where the list of team members comes from was never asked about

- Found in: build (Phase 5), Reviewer Agent, 2026-11-29
- Kind: open question
- What happened: TOR 3.1 says tasks are assigned to team members, but no phase asked where that list comes from. The build lets a task be assigned only to people who have signed in at least once.
- Should have been caught in: SRS
- Disposition: planned. A standard SRS question for any system with users: where do the users come from?
- Status: open

### F-004 The architecture guideline pushed technology choices into the build

- Found in: build (Phase 5), 2026-11-29
- Kind: process gap
- What happened: architecture-design.md says not to prescribe a vendor, framework, or host unless already approved, so the architecture deferred the language, framework, and data store (DF-002). The Implementation Agent chose Node and a local JSON file, and no gate decided that choice.
- Should have been caught in: architecture
- Disposition: planned. Decide runtime, data store, sign-in provider, and hosting at the architecture gate, or record each as an open item with a "needed by" phase.
- Status: open

### F-005 Gaps were judged only by whether they blocked the current document

- Found in: build (Phase 5), 2026-11-29
- Kind: process gap
- What happened: every gap register marked an item blocking only if the current document could not be written. Nothing recorded the phase that needs the item, so F-001 and F-002 passed every gate. Owner's design for the next iteration (2026-11-30): open items per gate are gate completion criteria; the agent keeps asking until none is left; defaults reduce routine questions and are presented for confirmation; a decision that must appear in the SRS or the architecture needs explicit confirmation.
- Should have been caught in: every gate
- Disposition: planned. Open items per project, needed-by phases, gate checks, and a defaults catalogue.
- Status: open

### F-006 The duplicate-TOR check ran after the project id check

- Found in: setup, 2026-11-29
- Kind: platform bug
- What happened: leftover setup branches made the id check refuse first, so the TOR was never named as an existing project.
- Should have been caught in: setup
- Disposition: fixed (#104). Duplicate check first; only an open pull request holds an id; a taken id gets a numeric suffix.
- Status: closed

### F-007 A reply in a refused setup thread was dropped

- Found in: setup, 2026-11-29
- Kind: platform bug
- What happened: a refused setup posted no thread binding, so the owner's reply "Setup" got no answer.
- Should have been caught in: setup
- Disposition: fixed (#104).
- Status: closed

### F-008 "Continue" missed a gate card that arrived late

- Found in: SRS (Phase 3), 2026-11-29
- Kind: platform bug
- What happened: the SRS turn ran past the read; its gate card came after the cut, and "continue" read only the answer to the new message, so PR #110 had no card.
- Should have been caught in: SRS
- Disposition: fixed (#111). The unfinished notice names where reading stopped, and "continue" reads on from there.
- Status: closed

### F-009 The SRS was merged on GitHub, which skipped the gate

- Found in: SRS (Phase 3), 2026-11-29
- Kind: process gap
- What happened: PR #110 was merged with GitHub's merge button, so no approval was recorded and the next phase could not start. The agent reissued it as #112.
- Should have been caught in: SRS
- Disposition: planned. Decide whether the gate's pull requests can be protected from a manual merge, or whether the owner's guidance is enough.
- Status: open

### F-010 One Approve reached the gate twice and the recording failed

- Found in: architecture (Phase 4a), 2026-11-29
- Kind: platform bug
- What happened: two recording runs started for one click; the second failed on the first one's branch, and recording PR #115 stayed open.
- Should have been caught in: architecture
- Disposition: fixed (#117). A second run follows the first run's recording pull request.
- Status: closed

### F-011 Long agent turns needed the owner to type "continue"

- Found in: build (Phase 5), 2026-11-29
- Kind: platform bug
- What happened: the session stream closes after about 60 seconds, so every read of the build stopped there.
- Should have been caught in: build
- Disposition: fixed (#128). Reads continue for a time budget, and a 2-minute schedule delivers the rest (see F-017).
- Status: closed

### F-012 CI ran the project's tests under the platform's settings

- Found in: build (Phase 5), 2026-11-29
- Kind: platform bug
- What happened: the build's CommonJS tests passed 52/52 in the sandbox and failed in CI, because the repository's package.json sets "type": "module".
- Should have been caught in: build
- Disposition: fixed (#130). The platform check and each project's check are separate; a project runs from a copy of its folder with its own ci.json.
- Status: closed

### F-013 Re-running CI could not clear an old failure

- Found in: build (Phase 5), 2026-11-29
- Kind: platform bug
- What happened: reopening PR #129 re-ran CI from a stale merge snapshot, and the gate counted the old failed run. The branch was updated through GitHub's API to get a new head commit.
- Should have been caught in: build
- Disposition: fixed (#131). Only the newest run of each required check counts.
- Status: closed

### F-014 The build review arrived after the owner approved

- Found in: build (Phase 5), 2026-11-29
- Kind: process gap
- What happened: the Reviewer Agent started when the card was posted; the owner approved about 20 seconds later and the review came after the merge.
- Should have been caught in: build
- Disposition: planned. Run the review first and post the card with its findings.
- Status: open

### F-015 The build card counted commits, not acceptance

- Found in: build (Phase 5), 2026-11-29
- Kind: process gap
- What happened: the card said "Feature issues built: 9/9" while ISS-002 was partly met and ISS-009 was not met. The gaps were only in the agent's message.
- Should have been caught in: build
- Disposition: planned. The card shows each issue as met, partly met, or not met.
- Status: open

### F-016 The test report did not include the system tests

- Found in: testing (Phase 6), 2026-11-30
- Kind: platform bug
- What happened: the test tool and the project's CI ran "node --test projects/task-tracker-lite/tests". In Node 24 a folder argument is not searched: Node loads tests/index.js as one module, and this project's loader only imported the build's tests. The report and the card counted the build's 52 tests and none of the 25 system tests. The validator checked that each test case names a system test file, not that it ran.
- Should have been caught in: build (the test command was set there in Batch J)
- Disposition: fixed (#136). Tests run as plain "node --test" from inside the project folder (79 tests instead of 52); each system test file also runs on its own and must pass; the project's check runs tests/system/ whenever it exists.
- Status: closed

### F-017 The 2-minute schedule did not deliver the Tester Agent's result

- Found in: testing (Phase 6), 2026-11-30
- Kind: platform bug
- What happened: the unfinished notice came at 00:12 (ICT) and nothing arrived until the owner typed "continue" at 00:36. Production logs are not visible from the development session, so the cause (schedule not registered, or failing) is not known yet.
- Should have been caught in: build (when #128 was deployed)
- Disposition: planned. Diagnose from the Vercel cron list and logs, then fix.
- Status: open

### F-018 The test gate was approved with system-test evidence outside the report

- Found in: testing (Phase 6), 2026-11-30
- Kind: decision
- What happened: the Tester Agent warned that the tool-written report missed the system tests (F-016); the owner approved PR #133 on the agent's separate run.
- Should have been caught in: testing
- Disposition: accepted. The owner's decision is on record. With open items, the card would have shown the missing evidence as unresolved.
- Status: closed

### F-019 The Reviewer could not post on a build that had just merged

- Found in: build (Phase 5), 2026-11-29
- Kind: platform bug
- What happened: post_review refused PR #129 because it was no longer open; the review went to the thread only.
- Should have been caught in: build
- Disposition: planned. Superseded by F-014 (review before the card); until then, allow the comment on a just-merged build.
- Status: open

### F-020 Production logs are not visible to the development session

- Found in: architecture (Phase 4a), 2026-11-29
- Kind: process gap
- What happened: diagnosing F-010 and F-017 needed Vercel logs; the session has no Vercel token, so each diagnosis relied on GitHub records and guesses.
- Should have been caught in: setup of the platform, before the first run
- Disposition: planned. A read-only Vercel token for the development environment, added by the owner.
- Status: open
