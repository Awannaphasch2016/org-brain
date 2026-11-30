# Workflow findings: task-tracker-lite

What this project's run taught about ISO Workflows itself: where the workflow behaved wrongly, asked too late, or let something through. Each entry says where it was found and where it should have been caught, so a later project can trace the precedent. This is a record about the workflow, not a project deliverable.

Each entry: `Found in`, `Kind` (open question, platform bug, process gap, or decision), `What happened`, `Should have been caught in`, `Disposition` (fixed, planned, temporary, or accepted), `Status` (open or closed). A fixed entry names its pull request. A temporary entry has a `Removal` condition.

### F-001 The hosting environment was never asked about

- Found in: build (Phase 5), 2026-11-29
- Kind: open question
- What happened: TOR 5.3 says the project depends on a development and hosting environment. It was carried forward as non-blocking (TOR analysis risk, plan R-001, SRS G-103, architecture DF-001, ISS-009) and never asked. ISS-009 (run in the target environment) could not be met.
- Should have been caught in: TOR
- Disposition: fixed (#150). The item is in the open-items register with the phase that needs it; the gate refuses an Approve while it is open. To be confirmed by the next run.
- Status: closed

### F-002 The sign-in provider product was never asked about

- Found in: build (Phase 5), 2026-11-29
- Kind: open question
- What happened: TOR gap G-004 and SRS G-101 left sign-in to design. The architecture asked the approach (AD-001, the organisation's identity provider) but deferred the product (DF-003). The build has no real sign-in adapter, so ISS-002 is only partly met and the server will not start outside tests.
- Should have been caught in: TOR
- Disposition: fixed (#150). The item is in the open-items register with the phase that needs it; the gate refuses an Approve while it is open. To be confirmed by the next run.
- Status: closed

### F-003 Where the list of team members comes from was never asked about

- Found in: build (Phase 5), Reviewer Agent, 2026-11-29
- Kind: open question
- What happened: TOR 3.1 says tasks are assigned to team members, but no phase asked where that list comes from. The build lets a task be assigned only to people who have signed in at least once.
- Should have been caught in: SRS
- Disposition: fixed (#150). The item is in the open-items register with the phase that needs it; the gate refuses an Approve while it is open. To be confirmed by the next run.
- Status: closed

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
- Disposition: fixed (#150). The item is in the open-items register with the phase that needs it; the gate refuses an Approve while it is open. To be confirmed by the next run.
- Status: closed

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
- What happened: PR #110 was merged with GitHub's merge button, so no approval was recorded and the next phase could not start. The agent reissued it as #112. It happened again at UAT (Phase 7, 2026-11-30): PR #139 was merged on GitHub, and the Acceptance Evaluator reissued it unchanged as #140, which was approved on its card.
- Should have been caught in: SRS
- Disposition: planned. Twice in one run, so guidance alone is not enough: protect gate pull requests from a manual merge, or let the gate record a decision for a pull request that was merged by hand. #183 makes the card say what happened and what to do; preventing the merge needs a branch rule on GitHub, which is the owner's setting.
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
- What happened: the unfinished notice came at 00:12 (ICT) and nothing arrived until the owner typed "continue" at 00:36. Production logs are not visible from the development session, so the cause is not known yet. Vercel lists the cron (Observability, Schedules, Cron Jobs, marked Legacy) for /eve/specification/v1/cron/..., Active, every 2 minutes, with 0 invocations on 2026-11-30. So it is registered but has not been called, or the counter started at the latest deployment.
- Should have been caught in: build (when #128 was deployed)
- Disposition: fixed (#166). The cause was not the schedule: the job called Slack's `conversations.replies` with a JSON body, Slack rejected it, and the job read that as no threads waiting (task-tracker-lite-7655 F-033). Production logs of 2026-11-30 show it delivering twice without a "continue".
- Status: closed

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
- Disposition: accepted. Resolved by the owner's environment setting, not by a pull request. A token scoped to the team, saved as a network secret in the form "Bearer <token>", reads deployments and request logs from the development session. The first token lacked the team scope and the second lacked the "Bearer " prefix.
- Status: closed

### F-021 The UAT environment was never defined

- Found in: UAT (Phase 7), 2026-11-30
- Kind: process gap
- What happened: UAT ran in the agent sandbox with a test sign-in provider and simulated browser use, because no production-like environment existed. IS-006, AC-009 and AC-010 could only be partly met, and the TOR 4.3 demonstration in the real environment did not happen. A Vercel preview was considered and set aside: it would have decided hosting without a gate, and the build's local-file store does not persist on Vercel.
- Should have been caught in: project plan (name the UAT environment and its owner), with hosting and sign-in decided at the architecture gate (F-001, F-002)
- Disposition: planned. The plan gate requires a named, production-like UAT environment; Phase 7 runs there.
- Status: open

### F-022 The project has no run configuration

- Found in: delivery (Phase 8), 2026-11-30
- Kind: process gap
- What happened: the project has no ci.json and no package.json. CI and the agents used the defaults (Node 24, no install, node --test), and the Release Agent wrote How to run from the approved reports. The runtime version was never recorded as a decision.
- Should have been caught in: build (the Implementation Agent writes ci.json with the runtime chosen at the architecture gate)
- Disposition: planned. Part of Node version pinning and recording in the improvement batch.
- Status: open

### F-023 The release card left out the open defects

- Found in: delivery (Phase 8), 2026-11-30
- Kind: platform bug
- What happened: the card listed only the UAT items that were not fully met. D-001 and D-002 were named in the release notes but not on the card the owner approved; the Release Agent pointed this out.
- Should have been caught in: delivery
- Disposition: fixed (#144). The card and the delivery record list open defects with their severity.
- Status: closed

### F-024 The refusal page for a person outside the team is raw JSON

- Found in: walkthrough after delivery, 2026-11-30
- Kind: process gap
- What happened: in a real browser, a person who is not a team member signs in and sees {"error":{"code":"not_team_member",...}} instead of a page that explains the refusal. The behaviour is correct (IS-006), but no test, review, or UAT step looked at what a refused person sees, because the UI was never exercised in a real browser before the owner's walkthrough.
- Should have been caught in: UAT (journeys recorded in a real browser, F-021)
- Disposition: planned. UAT records the user journeys in a real browser and links the videos on the card; refusal screens are part of the journeys.
- Status: open

### F-025 Nothing checked the build against the architecture's component statements

- Found in: closure (Phase 9), 2026-11-30, proposed by the Closure Agent
- Kind: process gap
- What happened: architecture C-002 says "Signing out, or closing the browser, ends the session", but the build keeps the session cookie for up to 8 hours (D-001). Neither the Reviewer nor the build gate compared the build with the component statements; system testing found it as a minor defect.
- Should have been caught in: build (the review checks each issue against the architecture components it implements)
- Disposition: planned. The Reviewer cites the architecture statements an issue implements and checks them.
- Status: open

### F-026 Nothing owns the work left after closure

- Found in: closure (Phase 9), 2026-11-30, proposed by the Closure Agent
- Kind: process gap
- What happened: the closure report hands over IS-006, AC-009, AC-010, D-001 and D-002, and the Closure Agent named the project manager as owner of all five from TOR 1.1 and 5.3 without asking. No phase or record tracks those items after the project closes.
- Should have been caught in: project plan (who owns follow-up work and where it is tracked)
- Disposition: fixed (#150). The item is in the open-items register with the phase that needs it; the gate refuses an Approve while it is open. To be confirmed by the next run.
- Status: closed

### F-027 The approved plan still lists itself as a draft

- Found in: closure (Phase 9), 2026-11-30, proposed by the Closure Agent
- Kind: process gap
- What happened: section 7 of the approved project plan lists the plan as "draft" and the SRS and design as "not yet". The plan gate checked the plan's agreed header but not its own document index, and later phases never update it.
- Should have been caught in: project plan (the gate checks the index), and each later gate (the index records the documents it approved)
- Disposition: fixed (#150). The item is in the open-items register with the phase that needs it; the gate refuses an Approve while it is open. To be confirmed by the next run.
- Status: closed

### F-028 An independent verifier needs the writer's ground truth

- Found in: unit spike after closure, 2026-11-30
- Kind: decision
- What happened: the first writer and verifier trial escalated after three rounds. The verifier was given only the text, so it could not confirm the topic or the person's answer, and no rewrite could fix that.
- Should have been caught in: design of the evaluation loop
- Disposition: fixed (#152). The verifier receives the writer's input and decision record, findings are classed writer, person, or unit, and the unit escalates at once when a round cannot help. The next trial was accepted in one round.
- Status: closed

### F-029 A production deployment during a run strands the run

- Found in: unit spike after closure, 2026-11-30
- Kind: platform bug
- What happened: a spike run was started seven seconds after a merge to main began deploying. Its workflow stopped twelve seconds after production switched to the new deployment, the reader ended without a result or an "unfinished" notice, and the schedule had nothing to resume from. Vercel's request logs show the sequence. "continue" in the thread did nothing, because the spike's trigger handles only the first message.
- Should have been caught in: platform design (every merge to main deploys production)
- Disposition: planned. Until fixed, do not merge to main while a phase is running. #183 reports a run whose notice has not moved for ten minutes. A run stopped before any notice was posted is still not detected: that needs the start position recorded when the work begins.
- Status: open

