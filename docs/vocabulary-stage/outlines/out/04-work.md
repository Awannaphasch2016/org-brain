# 4. Goal, work and acceptance

- Poles: the one who asks | the one who does
- Question: How is a piece of work asked for, done and accepted, and what makes it done?
- Opening quote: "A finished line is not a delivered obligation." | karant/CONTEXT.md:951-952
- After reading: A reader can say, for any piece of work, who asked, what was agreed, who owes what to whom, where it stands and which record would make it done, and can refuse to call anything done without that record.
- Uses words from: 0, 1, 2, 3
- Parts: I Asking (4.1 to 4.5); II Doing (4.6 to 4.14); III Handing over and accepting (4.15 to 4.21)

## Sections

### 4.1 A request nobody can find later binds no one
- Asks: When has work actually been asked for?
- Situation: In a call someone says a report is needed by Friday. On Friday nobody can show who asked, for what, or whether anyone agreed to do it; a passing idea from the same call was quietly turned into a ticket nobody wanted.
- Structure: Asking is an act that leaves a record someone who was not there can find. Noticing a need, noting an idea and committing to work are three separate acts; a need that was only inferred is not an order to build; what is not taken up is dropped in the open with what it matched. The request is kept as given, apart from how it was read.
- Arrives at: request (new; from Karant)
- Ideas: b04-231, b04-222, b04-272, b04-162, b04-009, b04-016, b04-021, b04-057, b04-023, b04-209, b04-257
- Gaps: none
- Sources: karant/.github/workflows/recon.yml:26; org-brain/knowledge/decisions/CD-043.md:21; karant/.claude/skills/work-graph/SKILL.md:82; ss-automation/.claude/specifications/workflow/2026-01-17-file-based-task-manager-for-agent-kernel.md:512
- Analogy: "the fog of war — the dim view of decisions and investigations you can tell are coming but can't yet pin down" | karant/.claude/skills/wayfinder/SKILL.md:84
- State: part: the start of a project and a work item on the agent bus are recorded and can be found; one request record for every kind of work, with the request as given kept apart from its reading, is planned
- Links: 1.1 (record); 1.16 (statement); 4.3; 4.5; 4.19; 6.18 (the message form of a request, which links here)
- Leans on: given (0.16); record (1.1); report (6.26)

### 4.2 What is wanted is named by what would show it
- Asks: How does anyone know what the one who asked would count as having got it?
- Situation: A goal reads "better onboarding". Three pieces of work finish and each is reported as progress; nobody can say whether the goal is any nearer.
- Structure: A want is stated as the evidence that would show it is so, written before the work. Every later check traces back by id through a requirement to that statement, and finished work counts for nothing until someone checks that it shows what the want needs.
- Arrives at: goal (existing; from Org Brain)
- Ideas: b04-229, b04-060, b04-214
- Gaps: none
- Sources: org-brain/GLOSSARY.md:259; org-brain/GLOSSARY.md:269; karant/docs/spec/RUNNER.md:83; org-brain/harness/skills/draft-issues/SKILL.md:7
- Analogy: none
- State: part: goals and their evidence are kept; the trace by id from scope item to acceptance row exists for a customer project's requirements, not yet for goals
- Links: 2.7 (evidence); 2.11 (what would count, written before the run); 4.4; 4.20; 7.5 (requirement)
- Leans on: statement (1.16); evidence (2.7); check (2.8); requirement (7.5)

### 4.3 A unit of work is what one yes or no covers
- Asks: How big is one piece of work, and where does it end?
- Situation: A change is handed in and the reviewer says "the logic is fine, the naming is not". Nobody knows whether the work is accepted. Elsewhere one team sizes a task as "one sitting" and an epic as "a quarter", and two teams count the same work as one item and as nine.
- Structure: A piece of work is bounded by the answer it will get: one set of criteria in, one decision out. Size, time and file count do not define it. If part of it could be accepted alone it was always two; two things that must be accepted together are one. Where a workflow has phases and steps, the unit is whichever of the two a person decides on. It has a name and a declared output, and it outlasts the session that started it.
- Arrives at: unit of work (new; from Karant; coined there as "unit" in the PALAD protocol)
- Ideas: b04-001, b04-006, b04-088, b04-227, b04-201, b04-013, b04-258, b04-135, b00-118
- Gaps: none
- Sources: karant/.claude/skills/palad/SKILL.md:21-35; karant/.claude/skills/launch/SKILL.md:54; org-brain/knowledge/decisions/CD-046.md:24; ss-automation/.claude/skills/task-managing/SKILL.md:314
- Analogy: "it is a carving error, not a missing route" | karant/docs/plan.md:167-168
- State: part: a step of a customer's project with its gate card is one such unit, and so is an issue built as one commit; no record names the unit of work itself
- Links: 2.11 (what would count, written before the run); 3.7 (decision); 4.4; 4.18; 4.21; 7.7 (step); 7.9 (workflow definition)
- Leans on: person (1.12); decision (3.7); session (5.8); step (7.7)

### 4.4 What is agreed is what must be true and how it will be checked, not how to build it
- Asks: What does the one who asks agree to before work starts, and what is left to the one who does?
- Situation: A person is asked to approve a list of files and steps they will never read. They approve, the build follows the steps, and the result does not do what they wanted. On another unit a criterion could never fail, so the approval approved nothing.
- Structure: Before work starts the two sides fix what must be true afterwards, the checks that can fail, the limits that matter beyond this build, and what would make them take the change back. How it is built stays with the doer. Conditions shared by many units are written once and referred to. The bar is never lowered to fit the result: scope is cut from extras named in advance.
- Arrives at: contract (new; from Karant; borrowed from law, narrowed to one unit of work)
- Ideas: b04-064, b04-197, b04-108, b04-266, b04-082, b04-111, b04-244, b04-203, b04-204, b04-071, b04-049, b04-148
- Gaps: E5
- Sources: karant/preferences/decision-briefs.md:69-90; karant/CONTEXT.md:4100-4104; ss-automation/.claude/state/README.md:160; org-brain/docs/agent-architecture/README.md:3
- Analogy: "a requirement with no box is a wish" | karant/docs/spec/PHASE-1.md:1120
- State: part: each phase of a customer's project has written criteria and a rubric its work is scored against; a contract per unit of work that a person approves in place of the build steps, with its conditions for undoing, is planned
- Links: 2.8 (check); 2.11 (answer key); 3.11 (approval); 3.12 (consent); 4.3; 4.11; 4.13; 4.17; 5.21 (fallback); 7.5 (requirement); 15.9 (the decision-brief route); 15.10 (the change route)
- Leans on: person (1.12); scope (2.2); check (2.8); approval (3.11); doer (4.6); ask (4.12); step (7.7)

### 4.5 What you say is needed, someone else must settle
- Asks: Who owes what to whom, by when, and why may I not settle it myself?
- Situation: A phase agent writes "open question: which payment provider?" and, two rounds later, answers it itself so that the gate can pass. The customer never saw the question.
- Structure: Something owed is kept as its own record: what it is about, who said it is needed, who may settle it, by when, and whether it blocks. The one who raised it may never settle it, and what it blocks does not move while it is open. A question still open when the rounds run out is carried forward; it is never dropped and never answered by the one who asked.
- Arrives at: obligation (existing; from Org Brain; borrowed from law)
- Ideas: b04-202, b04-217, b04-226, b04-216, b04-073
- Gaps: W7
- Sources: org-brain/GLOSSARY.md:98-101; org-brain/knowledge/decisions/CD-009.md:13; org-brain/knowledge/standards/STD-QUA-002.md:12; karant/CONTEXT.md:947-957
- Analogy: none
- State: built: table `obligations` holds the subject, the claimant, who may discharge it (`discharger_kind`), the due point (`due_at`, `step`) and `blocks_gate`; constraint `obligations_discharger_is_not_claimant` and function `obligation_events_project` refuse a discharge by the claimant (`lib/platform-schema.mjs`); tests "the claimant cannot discharge its own obligation: refused by the code and by the database", "a gate does not open while an open blocking obligation is due by it; nothing is commented, merged or recorded" and "every ask has a due point and expires: shown as expired, never answered for anyone" (`tests/obligations.test.mjs`), "a question still waiting after the last round is reported, never dropped" (`tests/intelligent-unit.test.mjs`).
- Links: 1.1 (record); 1.9 (status); 1.10 (a missing record means one of three things); 3.7 (decision); 3.16 (gate); 4.1; 4.10; 4.12; 4.20
- Leans on: record (1.1); gate (3.16); run (4.7); phase agent (7.7)

### 4.6 Who does it, on what terms, for how long, is one record
- Asks: Who is doing this piece of work, in what role, and what may they do while they have it?
- Situation: Two AI agents start the same item because each remembered it as free. Afterwards the records show what each session did, but not which role it was playing or what it had been told it must guarantee.
- Structure: Doing is a position filled for a span: this identity plays this role on this unit under this contract, from here to there. Taking the work is itself an appended record, so two cannot take the same unit unseen. The record knows the doer only by identity and does not care whether it is a person or a program; the role is configuration; and the place the work sits in belongs to the workflow, not to the doer. Who does what, and where a person must act, is settled before anything is automated.
- Arrives at: assignment (new; from Karant; borrowed from staffing and RACI practice)
- Ideas: b04-041, b04-233, b04-234, b04-215, b04-087, b04-220, b04-034, b04-160, b04-242, b04-241, b04-253
- Gaps: S8
- Sources: karant/CONTEXT.md:3444-3468; karant/docs/record/conclusions.jsonl:5; ss-automation/.claude/agents/data/ml/data-ml-model.md:86-94; org-brain/knowledge/decisions/CD-029.md:18
- Analogy: none
- State: planned: three partial records exist (a person's role on a project, a step run, a platform agent's session) and a platform agent takes a bus item with a recorded act; no one record carries role, contract and span together
- Links: 1.13 (identity); 3.2 (authority); 3.4 (role); 4.4; 4.7; 4.15; 5.18 (lease); 14.12 (intelligent unit)
- Leans on: term (0.3); record (1.1); person (1.12); identity (1.13); role (3.4); contract (4.4); session (5.8); configuration (5.12)

### 4.7 An attempt is not the work
- Asks: What happens to the work when the one doing it stops, fails or is replaced?
- Situation: A session dies after sending a message but before marking its item finished. The next session picks the item up and sends the message again. Elsewhere a failed attempt is tried again, and the record shows one attempt that somehow both failed and succeeded.
- Structure: The work is one lasting thing. Each try at it is a separate thing with its own start, its own end and its own reason for ending. A new try names the one it follows, finds what the earlier one already did, and can be repeated without harm, because progress is kept with the work and not in the doer's memory.
- Arrives at: run (existing; from Org Brain)
- Ideas: b04-232, b04-224, b04-205, b04-254
- Gaps: none
- Sources: org-brain/GLOSSARY.md:177-180; karant/docs/record/gascity-agent-model-recon-2026-0927.md:195; org-brain/knowledge/decisions/CD-036.md:24; org-brain/docs/agent-bus/README.md:22
- Analogy: "Gas City separates the work (beads) from the workers (sessions) so work survives session death." | karant/docs/record/gascity-agent-model-recon-2026-0927.md:195
- State: part: table `runs` keeps each try with its start, end, `stop_reason` and `parent_run_id` (`lib/platform-schema.mjs`; test "a revision is a new run whose parent is the run it revises, and it carries the gate decision's request trace id", `tests/run-record.test.mjs`); that a new try finds what the earlier one did and can be repeated without harm holds case by case (Setup: "running Setup again finishes an earlier attempt and writes nothing twice", `tests/project-start.test.mjs`; on the agent bus it rests on the session reading its own progress notes), not for every run.
- Links: 1.1 (record); 1.3 (entity); 4.3; 4.14; 4.15; 5.20 (safe to repeat); 13.5 (a session ends, the one who acts does not)
- Leans on: record (1.1); doer (4.6); session (5.8); message (6.1); memory (11.5)

### 4.8 What must come first is a shared fact; what matters most is not
- Asks: In what order must work be done, and who decides that?
- Situation: A tracker stores "P1" on forty items. A third of everything is P1, the label says nothing any more, and the one item everything else waits behind sits at P3. Elsewhere an AI agent guesses that B needs A, stores the guess, and B waits for months on it.
- Structure: A dependency is anything that must be there or be closed first for another thing to start or to work. Between units of work it is the fact that one cannot start until another is closed, and that fact is shared by everyone. It is stored, and only once a person has confirmed it; a guessed one is shown as a guess. How much waits behind a unit can then be counted. What matters most is one person's view: it is given with the question and worked out fresh, never stored. When the thing waited on closes, how it closed decides what happens to what waited. An order is never given without saying what was counted and what was left out.
- Arrives at: dependency (new; from Karant, where the stored form between work items is called an edge; borrowed from project scheduling and graph theory)
- Ideas: b04-004, b04-036, b04-035, b04-032, b04-056, b04-261, b04-207, b04-114, b04-127, b04-026, b04-138
- Gaps: none
- Sources: karant/.claude/skills/palad/SKILL.md:159-181; karant/docs/agents/issue-labels.md:98; ss-automation/.claude/skills/task-managing/SKILL.md:234; org-brain/docs/reporting-standard/README.md:68
- Analogy: none
- State: part: an open obligation blocks its gate and a project's issues are built in dependency order; a stored, person-confirmed dependency between units of work, and an order counted from it, are planned
- Links: 4.3; 4.5; 4.9; 4.10; 5.4 (what a thing runs on, which links here); 10.16 (slack); 10.17 (buffer); 14.9 (work done side by side); 14.22 (work shaped so that order does not matter)
- Leans on: given (0.16); person (1.12); fact (2.3); done (4.20); store (5.1)

### 4.9 What can be done now is worked out, never remembered
- Asks: What should be picked up next, by whom, and how do I know the list is whole?
- Situation: An AI agent stops and reports that nothing is left to do. One hundred and fifteen items it could have done were on the list. It had not read the list; it had recalled it.
- Structure: "What now" is a projection: the units whose dependencies are all closed, split by whose move is next, read from the records each time it is asked. The same goes for questions: every question whose prerequisites are settled is asked in one round. AI agents take the top of that order and do not choose; a person is sent only finished work to decide on, one item at a time. A unit as a whole is never doable; only its next move is. What no record can rebuild (the plan, the present focus, why a direction was taken) has a lasting home of its own, where the whole team can see it.
- Arrives at: waiting on you (existing; from Org Brain; Karant's wider word for the same projection is frontier, which is graph search's word)
- Ideas: b04-029, b04-120, b04-040, b04-024, b04-085, b04-037, b11-001
- Gaps: S4
- Sources: karant/CLAUDE.md:1155; karant/CONTEXT.md:137-141; karant/docs/record/conclusions.jsonl:9; org-brain/GLOSSARY.md:253-256
- Analogy: "memory is not a queue, and a lane held in the head empties silently whenever attention moves" | karant/docs/record/gaps.jsonl:115
- State: part: "Waiting on you" lists what waits on one person and each platform agent has its queue on the bus; one projection worked out from all records, for people and AI agents alike, split by whose move is next, is planned
- Links: 1.4 (projection); 1.5 (as-of); 4.8; 4.10; 4.12; 6.13 (surface)
- Leans on: record (1.1); projection (1.4); person (1.12); done (4.20); report (6.26)

### 4.10 Nothing waits without saying on what
- Asks: When work is not moving, how is that told apart from work nobody started, work put off on purpose, and work that is lost?
- Situation: An item has shown "in progress" for three weeks. Its doer is waiting for a design review; the board says nothing of it, so nobody calls the review. Another doer reports itself blocked while its own helpers are still running.
- Structure: Not moving is never a bare word. It is read from named things: a dependency not yet closed, an obligation still open with what is awaited, from whom and since when, or a decision to put the work off that names its return. A doer that cannot go on raises the question at once and never waits in silence; waiting on its own helpers is not being blocked. Because those records already carry the fact, storing "waiting" as a second fact would put it in two places that can disagree.
- Arrives at: none (links to status, 1.9)
- Ideas: b04-005, b04-044, b04-052, b04-274, b04-273, b04-143, b04-129, b04-208, b04-074
- Gaps: none
- Sources: karant/.claude/skills/palad/SKILL.md:180-181; ss-automation/.claude/commands/task-manager.md:177; ss-automation/.claude/specifications/workflow/2026-01-17-file-based-task-manager-for-agent-kernel.md:184; org-brain/docs/reporting-standard/README.md:162
- Analogy: none
- State: part: an open obligation shows what a gate waits on, and the reporting standard stores "blocked" and "waiting" as statuses of a phase; reading "blocked" from dependencies and obligations alone is planned
- Links: 1.4 (projection); 1.9 (status); 3.16 (gate); 4.5; 4.8; 4.9; 4.12; 13.4 (work waits for the thing to happen, not for time to pass)
- Leans on: record (1.1); fact (2.3); decision (3.7); obligation (4.5); doer (4.6); dependency (4.8); report (6.26)

### 4.11 The plan belongs to the one who does, and is written as what will be seen
- Asks: What is a plan, if it is not the thing the one who asked approved?
- Situation: A plan lists ten steps. After step six nobody can tell whether the work is on course, because no step said what would be seen once it was finished.
- Structure: The plan is the doer's own account of how the contract will be met. It sits on a fixed path from the request in plain words down to the made things: what is meant, the named answers to be used, how they map onto the tools at hand, and the things themselves. Each step is written as a prediction that can be checked, and is settled when the step lands; a step that cannot be written as a check is not ready. The plan names what it rests on, what is not yet known and its riskiest guess, and it is shown whole before any part of it runs.
- Arrives at: none (links to hypothesis, 2.11)
- Ideas: b04-007, b04-008, b04-075, b04-098, b04-265, b04-022, b00-105
- Gaps: none
- Sources: karant/.claude/skills/before-after/SKILL.md:86-97; karant/skills/karant-sprint/SKILL.md:32; agent-kernel-mcp/resources/.claude/principles/core-principles.md:175-179; karant/.claude/skills/work-graph/SKILL.md:43
- Analogy: none
- State: part: a customer's project has a project plan document; a plan kept as one prediction per step and settled after each step is planned
- Links: 2.8 (check); 2.11 (what would count, written before the run); 4.1; 4.4; 4.13; 11.10 (deliberation); 14.1 (pattern)
- Leans on: check (2.8); request (4.1); contract (4.4); doer (4.6); run (4.7); step (7.7)

### 4.12 A person is asked once, with everything prepared, before the work that depends on the answer goes on
- Asks: When should the one doing the work stop and ask a person, and what must the question bring with it?
- Situation: A run stops eleven times to ask things it could have looked up, and the person starts approving without reading. Another run never stops, and guesses a choice only the customer could make.
- Structure: A question to a person is an obligation the doer raises. It must be something the inputs do not settle; it comes after everything a machine can do has been done; and it arrives as a brief that can be answered in one reply. A question a machine could have answered is a fault even when the answer comes back fine. The doer asks when a wrong guess would cost more than the stop, before effort is wasted and not after it is stuck. The answer is written into what the work must meet and into its history, and it replaces what it corrects.
- Arrives at: ask (new; from Karant; coined there. The rule of bringing finished work to the decider is borrowed from the US Army doctrine of completed staff work, Archer L. Lerch, 1942)
- Ideas: b04-010, b04-025, b04-067, b04-248, b04-193, b04-118, b04-195, b04-068, b04-096, b04-031
- Gaps: none
- Sources: karant/.claude/skills/loop-me/SKILL.md:22; karant/CONTEXT.md:4242-4256; agent-kernel-mcp/resources/.claude/commands/run.md:493-519; karant/CONTEXT.md:3836-3840
- Analogy: "a question above the line reaching the sponsor is an inner-loop leak — the defect even when the answer comes back fine" | karant/docs/record/telegram-e2e-recon-2026-0915.md:66-67
- State: part: a phase agent's question goes to a person, waits as an obligation and appears under "Waiting on you" (the code's word is question); the rules that the question comes late and ready, and that the answer replaces what it corrects, are planned
- Links: 3.7 (decision); 3.10 (decided by a person only); 4.5; 4.9; 4.10; 4.14; 6.24 (the form of an ask, which links here); 6.25 (answer); 10.5 (attention); 12.23 (stop); 15.9 (the decision-brief route)
- Leans on: person (1.12); obligation (4.5); doer (4.6); run (4.7); done (4.20); brief (6.19); reading (8.1); cost (10.3)

### 4.13 When the work proves the agreement wrong, the agreement is reopened
- Asks: What should a doer do on finding that the task itself is wrong?
- Situation: Halfway through, a doer finds that an agreed criterion cannot be met. Three ways are open and all are bad: follow the agreement and deliver something useless, depart from it quietly, or stop and sit.
- Structure: An agreement the work has shown to be false is void, wherever the unit stands, and this comes from progress, not from failure. The doer stops, tells the person, and the unit goes back to being a request whose criteria are agreed again; the criterion is reworded aloud, with the old wording and the verified reason kept. Doubt alone does not stop work: it is written down and raised at the next stop already due.
- Arrives at: none (links to contract, 4.4)
- Ideas: b04-269, b04-270, b04-072, b03-002
- Gaps: none
- Sources: karant/.claude/skills/palad/SKILL.md:72-77; karant/.claude/skills/palad/SKILL.md:203-222; ss-automation/.claude/specs/flowstack-system/architectural-analysis.md:114; karant/docs/spec/SPRINTS.md:1162
- Analogy: "a criterion nobody could satisfy is not a bar, it is a permanently red line people learn to skip past" | karant/docs/spec/SPRINTS.md:1162-1163
- State: planned: today a defect found in approved work starts a new run, and nothing voids an agreed criterion while the work is under way
- Links: 3.26 (a new decision replaces the old one and names it); 4.4; 4.12; 4.18; 4.21
- Leans on: person (1.12); request (4.1); doer (4.6)

### 4.14 Every stop says why, and stopping is not finishing
- Asks: Why did the work stop, and does stopping mean it is done?
- Situation: A loop ends after ten rounds and its item is marked complete. It stopped because ten was the limit; what it was working toward was never reached.
- Structure: A run stops for one reason from a closed, ranked list, and the reason is recorded with the run. The limit on rounds is a safety net, never the reason hoped for: work goes on until its condition is met or it stops yielding anything new. For each kind of error it is said beforehand whether work stops or goes on. The reason decides what is written back about the work, and no reason a run gives of itself means the work is done. There are two honest reasons to stop, and both carry a report.
- Arrives at: stop reason (existing; from Org Brain)
- Ideas: b04-228, b04-030, b04-191, b04-115, b04-190, b04-140, b04-252
- Gaps: W9
- Sources: org-brain/GLOSSARY.md:192-195; agent-kernel-mcp/resources/.claude/commands/run.md:450-458; karant/CLAUDE.md:1165; agent-kernel-mcp/resources/.claude/kernel/schema.yaml:1634
- Analogy: "Terminate when gradient becomes insignificant, not after fixed iterations." | ss-automation/.claude/commands/run.md:42
- State: part: every run records one stop reason from a closed list; a ranked order among reasons, and "stopped yielding anything new" as a reason, are planned
- Links: 4.7; 4.12; 4.20; 6.27 (run status); 11.17 (gradient); 11.18 (stagnated); 12.23 (stop)
- Leans on: run (4.7); done (4.20); report (6.26)

### 4.15 Work handed on carries its reason and where it stands
- Asks: What must travel with work when it passes to another doer or another session?
- Situation: A session ends in the middle of a task. The next one finds a title and nothing else: not why the work exists, what was tried, or what it was waiting for. It starts again from the beginning.
- Structure: Both kinds of doer forget: a person after a break, an AI agent when its context is replaced. So the work itself carries why it exists, its contract, a dated history of each move with its reason, and where it stands, written where the next doer will find it. What the next doer is told is put together from those, not from the last doer's memory.
- Arrives at: handoff (new; from Karant; ordinary word)
- Ideas: b04-136, b04-142, b04-086, b04-158
- Gaps: S7
- Sources: ss-automation/.claude/evolution/2026-01-17-task-manager-agent-kernel-integration.md:169; ss-automation/.claude/explorations/2026-01-17-task-manager-for-agent-kernel.md:43; karant/CONTEXT.md:800-812; ss-automation/.claude/AGENT-KERNEL.md:369
- Analogy: "a handoff goes SIDEWAYS, from one workflow to the next; a handback goes UP, to whoever dispatched the unit" | karant/CONTEXT.md:802-804
- State: part: a platform agent hands its work on by a written procedure and a bus item keeps dated progress entries; a required content for every handoff is planned
- Links: 4.6; 4.7; 4.16; 6.19 (brief); 6.21 (what a handoff message says, which links here); 13.5 (a session ends, the one who acts does not); 13.18 (successor); 15.14 (the handover route)
- Leans on: person (1.12); contract (4.4); doer (4.6); session (5.8); context (11.4); memory (11.5)

### 4.16 Work handed back says what was done, what shows it, and what was not done
- Asks: What does the one who did the work owe when handing it back?
- Situation: A coordinator reports that it succeeded. Two of its five workers had failed, and their failures sat in another table nobody looked at. Another worker returns nothing at all, and the caller reads the nothing as "no findings".
- Structure: What comes back up has three parts: the result, the evidence for it, and what could not be done or was not checked. The evidence is owed by the doer and is asked for when the work is given. A claim that was not checked is marked so. Returning nothing on failure is the named fault. A coordinator's own success says nothing of its workers', so each one's outcome is recorded as its own.
- Arrives at: handback (new; from Karant; coined there on 31 Aug 2026)
- Ideas: b04-247, b04-141, b04-277, b04-150, b04-157
- Gaps: none
- Sources: karant/CONTEXT.md:800-812; karant/docs/record/software-factory-recon-2026-0915.md:27; ss-automation/.claude/explanations/precompute-workflow-explained.md:659; ss-automation/.claude/principles/integration-principles.md:101
- Analogy: none
- State: part: run findings and the subagent log keep what a phase agent and its subagents reported; a required form of result, evidence and what was not done is planned
- Links: 2.7 (evidence); 4.15; 4.17; 4.20; 6.20 (the handback message, which links here); 6.26 (report); 15.13 (the report route)
- Leans on: given (0.16); claim (2.1); evidence (2.7); doer (4.6); done (4.20); report (6.26)

### 4.17 The one who did it is not the one who accepts it
- Asks: Who says the work is accepted, and by what rule?
- Situation: A writer scores its own draft nine out of ten and moves on. On another unit three people were to decide; one said yes, two never answered, and the work went ahead "since nobody objected".
- Structure: Acceptance is a decision on record that the unit met its contract, made by those named to decide and never by the one who did the work. Who decides and what counts as a yes are fixed together with the criteria, before anyone knows how the work will turn out. Silence is never a yes, and a decision not yet complete leaves the unit where it is. Others may give evidence or propose; they do not accept. What a customer says about the work informs the decision and is kept apart from it. What is accepted is the very thing that was checked, not a fresh build of it. An acceptance is never un-made: a fault found later is new work.
- Arrives at: acceptance (new; from Karant; borrowed from contract law and from acceptance testing in software)
- Ideas: b04-218, b04-245, b04-050, b04-206, b04-256, b04-223, b02-296
- Gaps: none
- Sources: karant/.claude/skills/palad/SKILL.md:183-201; karant/.claude/skills/palad/SKILL.md:219-222; org-brain/knowledge/decisions/CD-010.md:13; org-brain/README.md:14
- Analogy: "a model's subjective score is exactly what "a cast is a promise, not a check" warns against" | karant/docs/record/scouting-workflows-A-2026-0917.md:140-141
- State: part: a gate is decided by the people named for that step, under an all-or-any rule, and each decision is recorded; a reviewer gives evidence only. For the platform's own work the doer may still merge its own change where the owner has allowed it
- Links: 2.7 (evidence); 2.14 (independence); 3.7 (decision); 3.9 (decider); 3.14 (not yet answered is not a yes); 3.15 (how many must say yes); 3.16 (gate); 4.4; 4.18; 4.20; 5.13 (what was tested is what ships); 7.11 (user acceptance); 14.8 (separation of duties)
- Leans on: record (1.1); evidence (2.7); decision (3.7); rule (3.18); contract (4.4); score (8.11)

### 4.18 A no always says why, and the why says where the work goes
- Asks: What happens to work that is refused?
- Situation: A card comes back "rejected" with no comment. The writer redrafts the same thing three times. The trouble was never the draft: the criteria were wrong.
- Structure: A refusal is three different answers, and the reason tells which. The evidence is not believed: try again, carrying the objection. The criteria were wrong: the agreement is void and is made again. The thing is no longer wanted: the unit is dropped. "Partly yes" is not a fourth answer; it shows the work was two units. The same form serves a failed check or a failed worker: every failure names its next moves, or says there is none.
- Arrives at: none (links to refusal, 3.13)
- Ideas: b04-039, b04-061, b04-147, b04-211, b04-219, b04-101
- Gaps: E9
- Sources: karant/.claude/skills/palad/SKILL.md:118-144; karant/CONTEXT.md:4073-4077; karant/docs/spec/FACTORY.md:273; org-brain/knowledge/guidelines/srs-verification-rubric.md:23
- Analogy: "Validate failing is a fork, not a wall" | karant/docs/spec/FACTORY.md:273
- State: part: a finding carries a class that sends it to the writer, to a person or back to the unit; a person's rejection at a gate does not yet send the work on by the kind of its reason
- Links: 3.13 (refusal); 4.3; 4.13; 4.17; 4.19; 14.15 (the same failure a second time changes the kind of try)
- Leans on: evidence (2.7); check (2.8); refusal (3.13)

### 4.19 Work may end without a yes, and that is written down too
- Asks: How does work end when it is not going to be accepted?
- Situation: A request is turned down in March and its ticket deleted. In June the same request arrives, is argued through again and is turned down for the same reason. A failed attempt was deleted as well, so nobody can study why it failed.
- Structure: Ending a unit on purpose without accepting it is an act of its own, recorded with its reason. Nothing is erased, since the unit still had a history. What was ruled out of scope stays closed and comes back only as a new request. Requests that were turned down are kept and read before the next one is judged. A failed attempt is kept for study. The first unit of an effort may rightly end the effort.
- Arrives at: none (links to retirement, 1.11)
- Ideas: b04-018, b04-020, b04-097, b04-070
- Gaps: none
- Sources: karant/CONTEXT.md:4079-4082; karant/.claude/skills/palad/SKILL.md:129-132; karant/.claude/skills/triage/SKILL.md:83; karant/.claude/skills/wayfinder/SKILL.md:99
- Analogy: none
- State: part: an obligation can be waived and a run stopped, each on record; dropping a unit of work with its reason as one recorded act is planned
- Links: 1.1 (record); 1.11 (nothing is removed); 3.7 (decision); 4.1; 4.18; 4.21
- Leans on: scope (2.2); request (4.1)

### 4.20 Done is read from one named record
- Asks: What makes it true that a piece of work is done?
- Situation: An item is "done" because its doer ticked it. Three things it had committed to are still open, the check it cites was never run, and when asked where the acceptance is, the answer is "we agreed in the call".
- Structure: "Done" is a status, so it is read from records, and from one kind only: the acceptance, which names the check that passed and says where its evidence is. Without that pointer the unit is in the earlier place, however finished it looks. Closing wrongly is the worse error, so a unit with one half finished stays open and its record says which half. Committed work still open blocks any claim of done; a change counts only when the one deciding could see it; and work finished early but not yet accepted is still not done.
- Arrives at: done (narrowed; from Karant and from Org Brain's stop reason "verified")
- Ideas: b04-003, b04-116, b04-198, b04-225, b01-013
- Gaps: D9
- Sources: karant/.claude/skills/palad/SKILL.md:104-116; org-brain/GLOSSARY.md:192-195; agent-kernel-mcp/resources/.claude/commands/run.md:333; org-brain/knowledge/standards/STD-GOV-006.md:12
- Analogy: "winnings secured but not yet paid out" | karant/CONTEXT.md:258-259
- State: part: a run's stop reason "verified" is given by a judge other than the run, and a gate decision is recorded; nothing yet says which record makes a unit of work done, and an acceptance does not have to say where its evidence is
- Links: 1.1 (record); 1.9 (status); 2.7 (evidence); 2.8 (check); 4.5; 4.14; 4.17; 6.3 (done depends on who receives it); 12.14 (a check never seen failing is not a check); 15.12 (the done-check route)
- Leans on: record (1.1); status (1.9); claim (2.1); evidence (2.7); check (2.8); doer (4.6); run (4.7); acceptance (4.17)

### 4.21 Where a unit stands is shown, not said
- Asks: What places can a unit of work be in, and which moves between them are allowed?
- Situation: Asked where an item stands, a doer says "the tests should pass". Nothing can be pointed at, so nobody can tell whether the work has been attempted, checked or accepted.
- Structure: A unit is always in exactly one place of a short fixed list: asked, agreed, attempted, checked, accepted, closed, with side places for a named failure and for a split. Each place is claimed only by pointing at what shows it; with nothing to point at, the unit is in the earlier place. The moves are a closed list too: some a machine makes, one only a person makes, one voids the agreement, one drops the unit. The whole is one loop from the request to the record of how it went, and the next request starts from that record.
- Arrives at: none (links to status, 1.9)
- Ideas: b04-002, b04-196
- Gaps: S3
- Sources: karant/.claude/skills/palad/SKILL.md:37-93; karant/.claude/skills/palad/SKILL.md:95-100; karant/CONTEXT.md:4044-4047; agent-kernel-mcp/resources/.claude/commands/run.md:60
- Analogy: none
- State: part: the allowed moves are declared for two product workflows and for obligations; one declared loop for every unit of work is planned
- Links: 1.9 (status); 4.1 to 4.20; 9.12 (law); 13.14 (experience)
- Leans on: record (1.1); person (1.12); request (4.1); unit of work (4.3); doer (4.6)

## Fates

b04-001 placed 4.3
b04-002 placed 4.21
b04-003 placed 4.20
b04-004 placed 4.8
b04-005 placed 4.10
b04-006 placed 4.3
b04-007 placed 4.11
b04-008 placed 4.11
b04-009 placed 4.1
b04-010 placed 4.12
b04-011 merged b04-076
b04-012 merged b04-077
b04-013 placed 4.3
b04-014 moved 15: where to look before building is a step-by-step procedure
b04-015 moved 14: planning oversized work as a map of decisions is a pattern
b04-016 placed 4.1
b04-017 moved 14: an index that stores nothing is part of that planning pattern
b04-018 placed 4.19
b04-019 moved 11: reading one's own urge as a signal is behaviour
b04-020 placed 4.19
b04-021 placed 4.1
b04-022 placed 4.11
b04-023 placed 4.1
b04-024 placed 4.9
b04-025 placed 4.12
b04-026 placed 4.8
b04-027 moved 14: cutting a circle of work by hand is a named pattern
b04-028 moved 14: the bounds on working side by side belong with the parallel patterns
b04-029 placed 4.9
b04-030 placed 4.14
b04-031 placed 4.12
b04-032 placed 4.8
b04-033 moved 12: making a rule mechanical or admitting it is not is enforcement
b04-034 placed 4.6
b04-035 placed 4.8
b04-036 placed 4.8
b04-037 placed 4.9
b04-038 merged b04-004
b04-039 placed 4.18
b04-040 placed 4.9
b04-041 placed 4.6
b04-042 moved 14: isolated changes reconciled at landing is a coordination pattern
b04-043 moved 14: computing a clash from reads and writes serves that pattern
b04-044 placed 4.10
b04-045 moved 14: not building on unlanded work is a rule of that pattern
b04-046 moved 14: who carries the rework after landing is a rule of that pattern
b04-047 moved 14: one method of settling per kind of conflict is a pattern catalogue
b04-048 moved 14: settling taste by trying both versions is a pattern
b04-049 placed 4.4
b04-050 placed 4.17
b04-051 merged b04-029
b04-052 placed 4.10
b04-053 moved 8: promotion on repeated unchanged runs measures maturity
b04-054 moved 8: a rung earned only by what runs is the same ladder
b04-055 merged b04-004
b04-056 placed 4.8
b04-057 placed 4.1
b04-058 moved 10: what a step is worth if work stops there is value
b04-059 moved 14: building the verifier before the generator is a build-order pattern
b04-060 placed 4.2
b04-061 placed 4.18
b04-062 moved 2: the form of a check's result belongs to Knowing
b04-063 moved 12: one mechanism per kind of thing is an enforcement rule
b04-064 placed 4.4
b04-065 moved 7: a feature nobody ever set up is a product matter
b04-066 moved 7: the eleven functions describe the product's workflows
b04-067 placed 4.12
b04-068 placed 4.12
b04-069 moved 1: who wrote the words belongs with statement and its author
b04-070 placed 4.19
b04-071 placed 4.4
b04-072 placed 4.13
b04-073 placed 4.5
b04-074 placed 4.10
b04-075 placed 4.11
b04-076 moved 14: keeping shape and behaviour changes apart is a refactoring pattern
b04-077 moved 14: moving text by script is a refactoring pattern
b04-078 moved 2: correcting a wrong fact where it lives is Knowing
b04-079 merged b04-256
b04-080 moved 15: keeping the order of steps when a pipeline breaks is procedure
b04-081 moved 11: binding a domain's own way of investigating is thinking
b04-082 placed 4.4
b04-083 moved 11: method skills and domain skills are kinds of know-how
b04-084 moved 11: what a person invokes and what a model picks up is behaviour
b04-085 placed 4.9
b04-086 placed 4.15
b04-087 placed 4.6
b04-088 placed 4.3
b04-089 moved 11: planning as a search from present state to goal is thinking
b04-090 moved 11: an action's own fallback and test belong with that planner
b04-091 moved 11: the planner's three modes belong with that planner
b04-092 moved 7: numbered gates between phases describe the product's workflow
b04-093 merged b04-115
b04-094 merged b04-086
b04-095 merged b04-148
b04-096 placed 4.12
b04-097 placed 4.19
b04-098 placed 4.11
b04-099 merged b04-098
b04-100 moved 15: a fixed form for recommendations is a manual template
b04-101 placed 4.18
b04-102 moved 14: one workspace copy per parallel doer is a pattern
b04-103 merged b04-126
b04-104 merged b04-138
b04-105 moved 13: lessons kept per feature are experience
b04-106 moved 11: choosing a way of working aloud is behaviour
b04-107 merged b04-191
b04-108 placed 4.4
b04-109 moved 2: levels of conditions checked from the bottom are a way of checking
b04-110 moved 2: checking conditions before a change is Knowing's precondition
b04-111 placed 4.4
b04-112 merged b04-266
b04-113 moved 14: sizing how far a change spreads is a change pattern
b04-114 placed 4.8
b04-115 placed 4.14
b04-116 placed 4.20
b04-117 merged b04-191
b04-118 placed 4.12
b04-119 merged b04-196
b04-120 placed 4.9
b04-121 merged b04-086
b04-122 out local: a taxonomy of one project's slash commands
b04-123 out local: the routing table of one project's commands
b04-124 merged b04-111
b04-125 moved 8: the form of an experiment belongs to measuring
b04-126 moved 14: snapshot before exploring, so both moves can be undone, is a pattern
b04-127 placed 4.8
b04-128 merged b04-085
b04-129 placed 4.10
b04-130 merged b04-138
b04-131 moved 8: the health of a work list is a measure
b04-132 merged b04-102
b04-133 merged b04-148
b04-134 merged b04-126
b04-135 placed 4.3
b04-136 placed 4.15
b04-137 merged b04-271
b04-138 placed 4.8
b04-139 merged b04-196
b04-140 placed 4.14
b04-141 placed 4.16
b04-142 placed 4.15
b04-143 placed 4.10
b04-144 merged b04-271
b04-145 merged b04-138
b04-146 merged b04-113
b04-147 placed 4.18
b04-148 placed 4.4
b04-149 merged b04-255
b04-150 placed 4.16
b04-151 moved 15: an order of repair steps is procedure
b04-152 moved 2: a fresh reader used as a check is Knowing
b04-153 merged b04-102
b04-154 moved 14: merge cost growing with the number of doers belongs with parallel patterns
b04-155 merged b04-252
b04-156 merged b04-148
b04-157 placed 4.16
b04-158 placed 4.15
b04-159 moved 14: waiting without polling is an orchestration pattern
b04-160 placed 4.6
b04-161 merged b04-027
b04-162 placed 4.1
b04-163 out local: syncing shared instructions between one project's repositories
b04-164 out local: an index file of one project's workflows
b04-165 merged b04-237
b04-166 merged b04-283
b04-167 merged b04-249
b04-168 merged b04-082
b04-169 moved 15: looking for a spec before starting is a manual step
b04-170 merged b04-191
b04-171 merged b04-116
b04-172 merged b04-190
b04-173 merged b04-195
b04-174 merged b04-186
b04-175 moved 14: barriers for parallel doers are an orchestration pattern
b04-176 moved 14: rules for combining parallel outputs are an orchestration pattern
b04-177 moved 14: settling a conflict by evidence strength belongs with those rules
b04-178 merged b04-200
b04-179 merged b04-147
b04-180 merged b04-196
b04-181 merged b04-085
b04-182 merged b04-120
b04-183 merged b04-129
b04-184 merged b04-140
b04-185 merged b04-108
b04-186 moved 14: choosing how many doers from declared hints is a pattern
b04-187 merged b04-106
b04-188 merged b04-098
b04-189 merged b04-147
b04-190 placed 4.14
b04-191 placed 4.14
b04-192 merged b04-116
b04-193 placed 4.12
b04-194 merged b04-118
b04-195 placed 4.12
b04-196 placed 4.21
b04-197 placed 4.4
b04-198 placed 4.20
b04-199 merged b04-129
b04-200 moved 14: supervisor and workers in four phases is a named pattern
b04-201 placed 4.3
b04-202 placed 4.5
b04-203 placed 4.4
b04-204 placed 4.4
b04-205 placed 4.7
b04-206 placed 4.17
b04-207 placed 4.8
b04-208 placed 4.10
b04-209 placed 4.1
b04-210 moved 7: keeping workflow logic apart from its interface is product design
b04-211 placed 4.18
b04-212 merged b04-102
b04-213 moved 15: what to do when a route is missing is the manual's rule
b04-214 placed 4.2
b04-215 placed 4.6
b04-216 placed 4.5
b04-217 placed 4.5
b04-218 placed 4.17
b04-219 placed 4.18
b04-220 placed 4.6
b04-221 moved 7: phases as building blocks of a workflow definition are product
b04-222 placed 4.1
b04-223 placed 4.17
b04-224 placed 4.7
b04-225 placed 4.20
b04-226 placed 4.5
b04-227 placed 4.3
b04-228 placed 4.14
b04-229 placed 4.2
b04-230 merged b04-202
b04-231 placed 4.1
b04-232 placed 4.7
b04-233 placed 4.6
b04-234 placed 4.6
b04-235 moved 8: a maturity ladder climbed on recorded runs is measuring
b04-236 moved 7: finding a customer's workflow by two questions is product discovery
b04-237 moved 14: ordering moves by growing reach of harm is a change pattern
b04-238 merged b04-076
b04-239 merged b04-072
b04-240 moved 8: where a new capability earns its rungs is the same ladder
b04-241 placed 4.6
b04-242 placed 4.6
b04-243 merged b04-084
b04-244 placed 4.4
b04-245 placed 4.17
b04-246 moved 8: climbing a capability cheapest rung first is the same ladder
b04-247 placed 4.16
b04-248 placed 4.12
b04-249 moved 14: waiting out a verification period before deleting is a change pattern
b04-250 merged b04-148
b04-251 merged b04-113
b04-252 placed 4.14
b04-253 placed 4.6
b04-254 placed 4.7
b04-255 moved 14: how a failure travels by kind of unit is a coding pattern
b04-256 placed 4.17
b04-257 placed 4.1
b04-258 placed 4.3
b04-259 moved 8: checking priority labels against an expected spread is a measure
b04-260 moved 8: completion rate and planned slack are measures
b04-261 placed 4.8
b04-262 merged b04-108
b04-263 merged b04-127
b04-264 merged b04-102
b04-265 placed 4.11
b04-266 placed 4.4
b04-267 merged b04-082
b04-268 merged b04-109
b04-269 placed 4.13
b04-270 placed 4.13
b04-271 moved 14: a limit on work in progress is a named pattern
b04-272 placed 4.1
b04-273 placed 4.10
b04-274 placed 4.10
b04-275 merged b04-255
b04-276 moved 12: which tests run at which moment is when a check fires
b04-277 placed 4.16
b04-278 moved 14: a chain of stages that stops everything downstream is a pipeline pattern
b04-279 moved 15: waiting for a state by asking for it is procedure
b04-280 moved 14: act on the prediction, reconcile, undo on refusal is a pattern
b04-281 merged b04-014
b04-282 merged b04-059
b04-283 moved 14: widening exposure by stages is a change pattern
b04-284 moved 15: a fixed form for a proposed change is a manual template
b04-285 moved 8: baseline before, same measures after, is measuring
b04-286 moved 5: where a task runs, by its weight, is infrastructure

## Received

b00-105 placed 4.11
b00-118 placed 4.3
b01-013 placed 4.20
b02-296 placed 4.17
b03-002 placed 4.13
b11-001 placed 4.9
b13-063 merged b04-191

## Entries

request | new | 4.1 | The recorded act of asking for work, kept as it was given, which someone who was not there can find later.
requester | new | 4.1 | The position of the one who asks: the one whose request the work answers.
goal | existing | 4.2 | Something wanted, stated as the evidence that would show it is so.
unit of work | new | 4.3 | The work that one set of criteria goes into and one decision comes out of.
contract | new | 4.4 | What requester and doer fix before work starts: what must be true, the checks that can fail, the limits, and what would make them take it back; never how to build it.
obligation | existing | 4.5 | Something owed: what, raised by whom, to be settled by whom and by when; never settled by the one who raised it.
assignment | new | 4.6 | The record that this identity plays this role on this unit of work, under this contract, for this span.
doer | new | 4.6 | The position of the one who does the work under an assignment, whether a person or a program.
run | existing | 4.7 | One try at a piece of work, from its start until it stops, kept as a record of its own.
dependency | new | 4.8 | Something that must be there or be closed first for another thing to start or to work.
waiting on you | existing | 4.9 | The projection of what can be done now, read from the records each time and split by whose move is next; for one person, everything that waits on them.
ask | new | 4.12 | A question raised by the doer that only a person can settle, brought late and ready to answer in one reply.
stop reason | existing | 4.14 | Why a run stopped: one word of a closed list, none of which the run can use to call its own work done.
handoff | new | 4.15 | Passing work on to another doer, with its reason, its contract and where it stands.
handback | new | 4.16 | What a doer returns to whoever gave it the work: the result, the evidence, and what was not done.
acceptance | new | 4.17 | The recorded decision, by those named to decide and never by the doer, that a unit of work met its contract.
done | narrowed | 4.20 | The status of a unit of work that has an acceptance naming the check that passed.

## Disagreements and doubts

- Poles kept as proposed. I weighed "the asking | the accepting" and left it: those are the two ends in time, not two sides that pull against each other. Every rule in the material is about what passes between the one who asks and the one who does, and what neither may do for the other: the one who raises a need may not settle it (4.5), and the one who did the work may not accept it (4.17). The one who accepts is the place neither pole may take for itself.
- Opening quote. The sentence runs over a line break in the source (lines 951 and 952), and "line" there means a workflow line that ran to its end, which a new reader may take for a line of text. Runners-up, each on one line: "Stopping is not finishing: only "verified", given by a judge other than the run itself, means the work is done." (org-brain/GLOSSARY.md:193) and "A task nobody can find later was never really requested." (karant/.github/workflows/recon.yml:26).
- What bounds a unit: the sources disagree. Karant says only the span of one acceptance, "not size, not duration" (b04-001). SS Automation sizes work by duration and span in four sizes with rules to promote and demote (b04-258). Karant's own ticket skill sizes a slice to one context window (b04-013). Org Brain says one issue is one commit (b04-227). The outline takes Karant's rule as the definition and treats the others as ways of carving; the owner should confirm.
- Priority: Karant refuses to store it ("never a fact this protocol stores", b04-004). SS Automation stores four grades and checks their spread (b04-138, b04-259). 4.8 follows Karant; b04-138 is placed there as the counter-case, and the spread check went to Book 8.
- Waiting and blocked: three positions. Karant adds no waiting state on purpose (b04-005). SS Automation has blocked and deferred as states, though its tracker stores blocked as another state plus a comment (b04-129, b04-143). Org Brain's reporting standard stores both "blocked" and "waiting" as statuses of a phase (b04-208). Book 1 already says "stuck" is not a status. 4.10 reads it as a projection and, after the second pass, says it in plain words with no entry; this still changes what the reporting standard stores, so it needs a ruling.
- Obligation has three meanings in the material: Org Brain's glossary (something owed by someone other than the one who raised it), Karant's (what the request obliges, quoted word for word from the prompt), and the sample entry in ENTRY-FORM.md ("a unit of work that its requester may not do"). The glossary's kinds (a check, an answer, a decision, a confirmation, evidence) are wider than "a unit of work", so the sample's "Is a: unit of work" does not fit them. The outline uses the glossary's meaning. Gap W7 already asks for a ruling.
- "Claim" is used three ways: `agentctl claim` takes work from a queue; the glossary's "claimant" is the one who said a thing is needed; and Book 2 will use claim for something said to be so. I gave the act of taking work no entry of its own; 4.6 carries it inside assignment. A word for it may still be wanted.
- Assignment against Karant's own tracker rule. Karant's glossary defines Assignment and says nothing realizes it yet; its label rules say "No assignees — a person-label carries a verb, which an assignee cannot" (b04-034). These are not the same thing (a tracker field against a record of role, contract and span), but the two words will be confused.
- "The one who did it does not accept it" against Org Brain today. Platform agents may merge their own pull requests where the owner has allowed it, once checks pass (CD-054); and the harness tells a phase agent to do the work itself when a named helper is absent (b04-213, moved to Book 15), where Karant's protocol says to stop and report a missing route. 4.17's State line says so. The owner should rule whether a passing check plus a standing permission counts as acceptance.
- Contract: Karant keeps the inside of the work hidden from the one who approves ("implementation deliberately opaque"); Org Brain's page on how a step is built describes every step with "a simple interface and an explicit inside" (b04-203). I read these as two readers (the one who approves, and the one who evaluates the step), not a conflict, and placed both in 4.4.
- Handback has two spellings and two meanings in Karant: "Handback" (what a unit returns upward: result, evidence, what it could not do) and "Hand-back" (returning unbuilt slices to the owner at an agreed boundary). 4.16 takes the first.
- Ask against Org Brain's words. The code and glossary say "question" and "open item"; Karant says ask; SS Automation says checkpoint. I proposed ask because it is the one word that means "a question raised by the work that waits on a person". The second pass ruled that Book 4 defines ask and that 6.24 links to it. Gate is defined at 3.16 and stop at 12.23, so gap W9 is theirs; this book only uses the two words.
- Goal and evidence lean on each other. The glossary defines Evidence as a fact that shows progress toward a goal. Evidence is defined at 2.7 and Goal at 4.2, so the Evidence entry cannot name goal. One of the two definitions has to change.
- Rollback. Six ideas say that the conditions for undoing a change are written before the change (b04-148 and those merged into it). I kept the one rule in 4.4, as part of what is agreed beforehand, and sent the surrounding practice (how far a change spreads, widening by stages, waiting before deleting) to Book 14. After the first pass the way back is at 15.10 and the fallback at 5.21, and 4.4 now links to both. I could not see a section in Book 14 for how far a change spreads or for widening by stages, so those moved ideas may still be without a home.
- Seventy-four ideas are moved, which is more than "sparingly". The owner's note for this book sent cost, measuring, patterns and procedures elsewhere, and a large share of the input is of those kinds: the concurrency and merge vocabulary (b04-042 to b04-048), parallel workspaces, supervisor and worker patterns, the maturity ladder, the planner that searches from a present state to a goal state. Book 14 receives 30 of them. In the list of all sections I could see homes for some (14.9 for work done side by side, 14.22 for work where order does not matter) but none for the map of decisions (b04-015, b04-017), for cutting a circle of work by hand (b04-027), or for a limit on work in progress (b04-271).
- The maturity ladder (b04-053, b04-054, b04-235, b04-240, b04-246) went to Book 8 as a measure. It could as well belong to Book 12 or Book 13.
- Kinds of skills and commands (b04-083, b04-084, b04-122, b04-123) fit no book well. I sent two to Book 11 and marked two as local; they may belong to the later phase on tools.
- Two more of Karant's work words have no entry here: move (the next physical action on an item, borrowed from "next action" in Getting Things Done) and decision point (a named place where a person's judgement belongs). Move is used in 4.9 in plain words. Decision point probably belongs to Book 3 or Book 7.
- Seven placed ideas had a quote check that was not "ok". I opened each source and found the words; the corrected place is in the section's Sources line: b04-087 at ss-automation/.claude/agents/data/ml/data-ml-model.md:86-94 (4.6); b04-129 at ss-automation/.claude/commands/task-manager.md:177 (4.10); b04-203 at org-brain/docs/agent-architecture/README.md:3 (4.4); b04-205 at org-brain/docs/agent-bus/README.md:22 (4.7); b04-206 at org-brain/README.md:14 (4.17); b04-207 at org-brain/docs/reporting-standard/README.md:68 (4.8); b04-208 at org-brain/docs/reporting-standard/README.md:162 (4.10). For b04-207 I confirmed the sentence "Overlap is not conflict." but did not count the seven relations.
- State lines are taken from the glossary, the gap list and the decision records I opened, not from reading the code. Each "part" should be checked against the code before the book is written.
- Gaps S3, S4, S7, W7 and W9 are not named for this book in the input, but each touches a section and is listed there: S3 at 4.21, S4 at 4.9, S7 at 4.15, W7 at 4.5, W9 at 4.14.
- Twenty-one sections is above the usual range. Addresses are fixed after the first pass, so nothing was folded. Two sections still define a second word (requester in 4.1, doer in 4.6).
- Not from the sources, from my own reading: the arc of this book (request, agreement, doing, acceptance between two parties) is close to the "conversation for action" of Winograd and Flores, and "unit of work" is also the name of a well-known software pattern for a set of changes saved together. Neither source cites these. If the owner wants a Tradition line, these are the two places I would look first.
- Second pass, words demoted from entries (9). Each section keeps its claim and says the idea in plain words.
  - frontier (4.9): the section now arrives at the existing entry "Waiting on you", which no first-pass section arrived at. Gap S4's agreed fill already says one projection answers the question and that entry names it. Frontier is recorded as Karant's wider word.
  - blocked (4.10): it is read from open dependencies and open obligations and has no record of its own; where it is stored today it is one value of a status list, and a value is not an entry.
  - plan (4.11): no rule or record of ours treats a plan apart from the contract it serves, and Book 0 already has "planned" (0.13) in another sense. The contract entry's Avoid line can carry "plan".
  - unsettled (4.13): Karant itself says a refusal for wrong criteria is the same move "arriving by a different door". One record (the agreement was voided, by whom, why) covers both, so the second word goes.
  - acceptance rule (4.17): it is who decides (3.9, decider) and how many must say yes (3.15, threshold), both settled in Book 3.
  - refusal (4.18): defined at 3.13 by the coordinator's ruling; 4.18 adds only where the work goes next.
  - drop (4.19): it is a decision with its reason (3.7) that ends a unit; it shares its record with the third kind of refusal. If the schema stage gives the end of a unit its own status list, "dropped" is a value there.
  - receipt (4.20): it is one field of the acceptance (where its evidence is), not a record of its own. Book 15 uses the word for what a route leaves behind (15.1); if it becomes an entry, it belongs there.
  - acceptance loop (4.21): it is the status list of a unit of work with its allowed moves (gap S3), and 4.21 is now a connecting section. PALAD stays as the name of Karant's protocol in the Tradition lines.
- "Waiting on you" is widened by 4.9. Today's entry is about one person; the section makes it the one projection of what can be done now, for people and AI agents alike, of which a person's list is one half. If the owner wants the entry to stay about a person only, 4.9 needs a second word after all, and frontier is the candidate.
- "Done" is kept as an entry because it is the word most often understood two ways (finished, accepted, delivered), and a rule separates it from its nearest neighbour, "stopped". But the glossary lists "done" under Avoid for both Stop reason and Evidence, and check 4 forbids an avoided word that is another entry's term. Those two Avoid lines have to change, or done is demoted too.
- Requester and doer are kept because ENTRY-FORM.md names them as position words that every "by who" line is written with. If position words are not to be entries (the seven givens are not), both go, and the count is 15. The glossary's Obligation entry says "claimant" where this book says requester; one of the two should give way.
- Acceptance has three near neighbours in other books: approval (3.11, of one exact version), user acceptance (7.11, the customer's decision on a project) and the kind "acceptance" of a decision (3.7). The rule that keeps it apart: an acceptance closes one unit of work against its contract and names the check that passed. Three words for a yes may still be one too many.
- Received ideas. b00-118 (phase and step change places between CD-037 and CD-046) is placed at 4.3 with the rule "the unit is whichever of the two a person decides on"; step is defined at 7.7 and I found no first-pass section that defines phase, so the two words themselves still need a ruling with Book 7. b00-105 (the five levels from a wish to made things) is placed at 4.11, though the path also crosses 4.1 and 4.4. b13-063 says the same as b04-191 and is merged into it.
- Dependency is now defined in the general sense the coordinator gave (something that must be there or be closed first for another thing to start or work), so that 5.4 can link to it. What is special between units of work (stored only once a person has confirmed it) stays in 4.8's text.

