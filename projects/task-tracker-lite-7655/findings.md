# Workflow findings: task-tracker-lite-7655

What this project's run taught about ISO Workflows itself: where the workflow behaved wrongly, asked too late, or let something through. Each entry says where it was found and where it should have been caught, so a later project can trace the precedent. This is a record about the workflow, not a project deliverable. The numbering continues from `projects/task-tracker-lite/findings.md`.

Each entry: `Found in`, `Kind` (open question, platform bug, process gap, or decision), `What happened`, `Should have been caught in`, `Disposition` (fixed, planned, temporary, or accepted), `Status` (open or closed). A fixed entry names its pull request. A temporary entry has a `Removal` condition.

### F-030 The plan's gate card was not posted

- Found in: project plan (Phase 2), 2026-11-30
- Kind: platform bug
- What happened: the Project Planner opened pull request #158 and told the owner to use the gate card. The reply was posted; the card was not. The reader that follows an agent's session counted transport records (heartbeats) as session lines, so its next read started past the line that carried the card.
- Should have been caught in: platform tests (no test had heartbeats between two reads)
- Disposition: fixed (#159). Transport records are not counted, as in Eve's own client.
- Status: closed

### F-031 Every production build failed after the SRS unit was merged

- Found in: SRS unit rollout (#154), 2026-11-30
- Kind: platform bug
- What happened: `run_srs_unit` is a workflow tool, and its body imported a module that reaches `node:crypto`. Vercel's build of the Specification agent refused it. Production stayed on the code of #153 for 90 minutes, so the SRS unit and the fix for F-030 were not live while the owner was testing them.
- Should have been caught in: the check before merge (see F-032)
- Disposition: fixed (#160). The parts the workflow body uses are in a module that imports nothing.
- Status: closed

### F-032 The check passed a change that could not be deployed

- Found in: SRS unit rollout (#154), 2026-11-30
- Kind: process gap
- What happened: `pnpm check` and CI were green for #154. The root build does not apply the checks that a single agent's build applies, and Vercel builds each agent on its own. Nobody looked at the deployment state after the merge.
- Should have been caught in: CI
- Disposition: planned. #183 builds every agent on its own inside `pnpm check`; it reproduces the #154 failure locally and runs in CI.
- Status: open

### F-033 The 2-minute job could not read a Slack thread

- Found in: SRS (Phase 3), 2026-11-30
- Kind: platform bug
- What happened: the SRS step waited twice, 18 minutes and 9 minutes, until the owner typed "continue". The scheduled job ran every 2 minutes and returned in about 130 ms each time. It called `conversations.replies` with a JSON body, which Slack rejects with `invalid_arguments`, and it treated that as "no threads waiting". This is the cause of F-017 in the first run.
- Should have been caught in: build (when the job was added in #128); a failed Slack call was read as an empty list
- Disposition: fixed (#165, #166). #165: every run logs what it did, and a failed call is reported; #166: read calls are form-encoded. Production logs of 2026-11-30 show `delivered` at 16:29 and 16:35 UTC without a "continue".
- Status: closed

### F-034 The SRS was approved with a question for the approver unanswered

- Found in: SRS (Phase 3), 2026-11-30
- Kind: process gap
- What happened: round 2 of the SRS unit met every criterion, so the unit stopped. The verifier's last round held one finding marked for a person: what happens to an open session when the account is removed. Only the writer asks the person, and no writer turn followed. The gate card said "due by this gate: none" and pull request #163 was approved. The architecture later decided the point.
- Should have been caught in: SRS (the unit's stop condition looked only at scores)
- Disposition: fixed (#166). A draft is accepted only when every criterion is met and no question waits for a person; a question left after the last round is added to the register before the pull request opens. Not yet exercised by a real SRS run.
- Status: open

### F-035 The Specification agent reported a block the gate did not enforce

- Found in: SRS (Phase 3), 2026-11-30
- Kind: process gap
- What happened: after the SRS pull request was open, the Specification agent said it had added OI-012 and that approval was blocked until the owner decided it. The register at the pull request's head had no OI-012, and Approve went through. The agent had changed the register in its own workspace, after the unit had finished.
- Should have been caught in: SRS unit design (the root agent kept write access to the register)
- Disposition: planned. #166 tells the agent not to; #184 makes its register tool read-only.
- Status: open

### F-036 The architecture pull request replaced the project's open-items register

- Found in: architecture (Phase 4), 2026-11-30
- Kind: platform bug
- What happened: the architecture loader wrote only `project.yaml` and the SRS into the agent's workspace, so the agent saw an empty register. It said so, created OI-001 to OI-004, and pull request #167 replaced the project's eleven items with those four. The card then showed "Open for later gates: 0".
- Should have been caught in: T1 (#150): every other phase loader writes all project files
- Disposition: planned. #182 loads the register in the architecture phase and refuses a pull request whose register drops or replaces an existing item. This project's register is left as it is on main, so OI-001 to OI-004 of the architecture mean something different from the OI-005 and OI-006 that section 15 of the SRS names (raised by the Closure Agent).
- Status: open

### F-037 The architecture chose a stack the build could not install

- Found in: build (Phase 5), 2026-11-30
- Kind: process gap
- What happened: the architecture decided Next.js and managed Postgres. The Implementation agent then reported that its environment has no network and the project check has no install step, and asked the owner how to build. This is F-004 and F-022 of the first run, met from the other side.
- Should have been caught in: architecture
- Disposition: planned. #186 requires the technology decisions at the architecture gate, refuses a stack the build cannot install or test, and writes `ci.json` from the decisions. Whether the build may install packages is the owner's decision.
- Status: open

### F-038 Nothing in the thread showed whether an agent was still working

- Found in: SRS (Phase 3), 2026-11-30
- Kind: process gap
- What happened: after the "still working" notice the owner could not tell a running agent from a stopped one, and asked the development session three times. The logs did not show it either, because model calls print nothing.
- Should have been caught in: platform design
- Disposition: planned. #183 shows the time of the last activity on the notice and reports a run that has not moved for ten minutes. A run stopped before any notice is still not detected (F-029).
- Status: open

### F-039 A requested revision did not reach the agent after the SRS

- Found in: plan review, 2026-11-30
- Kind: platform bug
- What happened: Request revision records the decision and then sends an instruction to the phase's agent. The instruction existed only for the TOR, the plan, and the SRS. For the architecture and every later gate the decision was recorded and nothing was sent, so the owner had to tell the agent in the thread.
- Should have been caught in: build of each later phase
- Disposition: planned. #186 sends it for the architecture. Planning, build, test, UAT, release, and closure are not covered yet.
- Status: open

### F-040 The development session cannot see what a run costs

- Found in: SRS (Phase 3), 2026-11-30
- Kind: open question
- What happened: the gateway key available to the development session reported 14.993 of credit and 0.007 used after a day of production runs on the largest model. Production's spend is recorded somewhere this key does not show. The owner's rule is to stop and plan a cost reduction below 10.
- Should have been caught in: platform design
- Disposition: planned. The owner reads the balance on the Vercel dashboard. A cost line per run in the thread needs a key that can read production usage.
- Status: open

### F-041 Eve session state is not shared between a workflow tool's runs

- Found in: development of #184, 2026-11-30
- Kind: decision
- What happened: a counter kept with `defineState` and updated in a step of a workflow tool never reached its limit: each call of the tool saw the starting value. A local run showed it; nothing reported an error.
- Should have been caught in: not applicable (found by testing before merge)
- Disposition: accepted. A count that must survive between calls of a workflow tool is kept in a file in the session's workspace.
- Status: closed

### F-042 UAT and release were approved on the owner's word for nine criteria

- Found in: UAT (Phase 7) and release (Phase 8), 2026-11-30, proposed by the Closure Agent
- Kind: process gap
- What happened: nine acceptance criteria (AC-020, AC-023, AC-024, AC-025, AC-031, AC-032, AC-033, AC-036, AC-037) can only be checked on a live deployment. The Tester and the Acceptance Evaluator could not reach one, asked the owner, and recorded the answer "passed" with no build log, table snapshot, or screenshot. Both gates were approved with those nine shown as partly met. The owner had asked the agent to run the checks itself; it could not.
- Should have been caught in: architecture (a design whose acceptance needs a live deployment, with no way for the workflow to reach one) and UAT (evidence required before the gate)
- Disposition: planned. #188 makes the UAT walkthrough link a gate requirement; the workflow deploying to UAT and checking it there is the unbuilt second part of T3, which needs deploy credentials from the owner. The nine criteria are handed over at closure with the owner named.
- Status: open

### F-043 The architecture's proof entries stayed pending through every later gate

- Found in: closure (Phase 9), 2026-11-30, proposed by the Closure Agent
- Kind: process gap
- What happened: the architecture listed five risky claims to prove (P-001 to P-005), all with evidence pending. The architecture card showed that and the gate was approved. No later phase went back to them: the tests probably cover P-003 to P-005, but nothing recorded it, and P-001 and P-002 never got evidence.
- Should have been caught in: testing (each proof entry is either shown by a test case or carried forward as an open item)
- Disposition: planned. Not addressed by the open pull requests: a pending proof entry should become an open item due at the test or UAT gate.
- Status: open

### F-044 A visible defect passed every gate: the status control resets after saving

- Found in: after closure, 2026-11-30, when the development session recorded the SRS scenarios in a browser
- Kind: process gap
- What happened: on a task's page, after the user saves a new status, the page says the new status but the status control shows "To do" again. Saving a second time would set the task back. The data is saved correctly. 130 automated tests passed, because none of them ran the pages in a browser; the build review, the test gate, UAT, and release did not see it either.
- Should have been caught in: testing (a browser walkthrough of the SRS scenarios)
- Disposition: planned. The project check runs the SRS scenarios in browsers and posts the result on the test pull request (verification runner). The product defect itself is handed to the owner with the other open work of this project.
- Status: open

### F-045 Replies and cards were posted twice when the owner typed during a read

- Found in: testing (Phase 6), 2026-11-30, 16:46 UTC
- Kind: platform bug
- What happened: the owner typed a message while the answer to a button was still being read. The typed message started a second reader on the same session; both read the same turn, and the Tester's reply and the test gate card were each posted twice. "Gate recorded approved for pull request #191" was also posted twice, because a repeated click replays the recorded decision and announced it again.
- Should have been caught in: platform design (one reader per session at a time)
- Disposition: planned. A typed message while a reader is at work is passed to the agent without a second read, and a replayed decision is not announced again.
- Status: open

### F-046 The 2-minute watch missed a thread older than six hours

- Found in: review of production logs, 2026-11-30
- Kind: platform bug
- What happened: the watch asked Slack only for threads whose first message was posted in the last six hours. This project's thread began at 11:38 UTC, so from 17:38 the watch logged "threads=0" and would not have delivered a late result.
- Should have been caught in: build of the watch (#128); a project's thread runs for a day
- Disposition: planned. The watch looks at the channel's latest threads and keeps those with a reply in the last six hours.
- Status: open


### F-047 A gate card Slack refused left the thread pointing at nothing

- Found in: the User acceptance gate of a later project (task-tracker-lite-1675, pull request #339), 2026-12-06
- Kind: platform bug
- What happened: one section of the gate card was 4,076 characters. Slack allows 3,000 in a section and refused the whole message. Nothing read Slack's answer, so the status line said "Your decision is needed on the card below", the next-step line said "decide on the card above", and no card was in the thread. The automatic send-back for a failed check did not run either, because it works through the card.
- Should have been caught in: build of the gate card (every part of a Slack message has a size limit, and Slack answers a request it refuses with "not ok", not with an error)
- Disposition: fixed (#341). A card is checked against Slack's limits before it is sent, Slack's answer is read, a temporary failure gets one more attempt, and a failure that stays is said in the thread with a "Notify developers" button (L-111).
- Status: closed

### F-048 The gate card did not answer the reviewer's questions

- Found in: review of the User acceptance gate of a later project (task-tracker-lite-1675, pull request #339), 2026-12-06
- Kind: process gap
- What happened: the reviewer's questions (what am I approving, which decisions need my attention, what changed since my last review, what evidence shows the criteria were met, is anything unresolved) could not be answered from the card. Nothing named the revision; two cards for one pull request differed by seven characters of a commit id. The card's summary was the agent's first paragraph cut at 420 characters, and the cut removed the sentence naming the one criterion not met. Twelve bullets of decisions, five of them twice, had to be read to find four ids. "Open the document" landed at the top of a 123-line report, "What changed" always showed the whole pull request, and nothing linked the browser verification of the commit. A decided card kept its buttons or its reason field.
- Should have been caught in: design of the gate card (the card was laid out by what the workflow had, not by what the reviewer asks)
- Disposition: fixed (#342). The card names its revision, decisions are counted on the card and listed in the document, links are named for what the reviewer wants to do and land on the exact place, the pull request's brief links back to the card, and a decided card shows its outcome (L-112).
- Status: closed

### F-049 Experiment records were kept twice: in the database and as files

- Found in: platform work on the experiments database (not a project run), 2026-12-20
- Kind: process gap
- What happened: an experiment written to the experiments database with `ob experiments record` was also saved in the repository as the SQL that was applied (`experiments/records/`), because `experiments/README.md` and the `ob` help asked for it. Evaluation runs (`evals/*/results/`) saved their results only as files, which cannot be queried with the rest. The owner asked for an enforced rule, not a guideline: no file that copies what a database holds, with migrations, schemas, seeds and test input still allowed.
- Should have been caught in: design of the experiments database (it was made the record, but the README kept a second copy)
- Disposition: fixed (#702). `experiments/records/` and the instructions for it are gone, and `pnpm check` fails on a file that copies database contents (`scripts/check-database-copies.mjs`, L-113). The evaluation results already committed are listed in the check until they are recorded in the database.
- Status: closed
