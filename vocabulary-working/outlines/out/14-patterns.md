# 14. Patterns

- Poles: the answer that worked before | the case in front of you
- Question: When this trouble comes up, which answers have already worked, and which of them fit the case in front of me?
- Opening quote: "Patterns are the pieces; strategy is how you choose the pieces for a situation." | karant/docs/record/gaps.jsonl:268
- After reading: A reader who meets a recurring trouble, between people and AI agents or in building Org Brain, can find the named answers that worked, check each against what it assumes, and choose which to combine, or decide to use none.
- Uses words from: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13
- Parts: Opening, what a pattern is (14.1 to 14.5) · Part One, patterns for organizations: how people and AI agents work together (14.6 to 14.17, and 14.36) · Part Two, patterns in Org Brain's own build (14.18 to 14.35)

## Sections

### 14.1 An answer that worked more than once gets a name
- Asks: I have just solved this, and I think I solved it before. When is that worth more than a note?
- Situation: A deployment is stopped by the same kind of blocker three times in a month, and each time the one on duty works out the way through from nothing. Elsewhere a team copies a working animation detail by detail and never quite matches it.
- Structure: One case is only the documentation of that case, and what was understood in it is kept beside, and apart from, what can be used again. The same answer seen in two or more dated cases (better three) is lifted into a record that names the trouble, the answer and every setting that mattered, free of any one tool, so the next one copies a named whole and not the parts; it sits between the single case and the general principle.
- Arrives at: pattern (new; from SS Automation and Karant; borrowed from Christopher Alexander's pattern language by way of software design patterns)
- Ideas: b14-040, b14-045, b14-081, b14-121, b11-090
- Gaps: none
- Sources: ss-automation/.claude/commands/abstract.md:911 · ss-automation/.claude/abstractions/decision-2026-01-03-deployment-blocker-resolution.md:396-397 · ss-automation/docs/dslp-architecture.md:505 · ss-automation/.claude/skills/reasoningbank-agentdb/SKILL.md:331
- Analogy: "Patterns port; components do not." | karant/docs/record/ui-shell-scout-2026-0903.md:66
- State: part: Org Brain keeps lessons, standards and skills as knowledge records; no kind of record is a pattern, and this book is the first catalogue.
- Links: 14.2, 14.4; 2.26 (note), 2.28 (knowledge); 9.16 (generalize); 10.7 (an act repeated without a name is paid for in full each time); 11.5 (memory at three heights)
- Leans on: record (1.1); note (2.26); setting (5.11)

### 14.2 A pattern says where it must not be used, and names the wrong answer it replaces
- Asks: The pattern worked there. How do I tell whether it applies here, and how do I recognise the mistake it was written against?
- Situation: A written pattern says only "do this", so it is applied to a small job that needed none. Elsewhere someone who never knew a pattern existed sets up a separate copy beside the shared one and breaks it.
- Structure: Every entry has the same parts: the trouble in the words of the one who has it (that is how the entry is found), the context, what pulls in opposite directions, the answer with its settings and variants, when not to use it, and its neighbours (similar, used together, replaced); an entry about a choice also names the options, when to choose each, and the default for the unclear case. The wrong answer that keeps coming back is written the same way, with how to detect it and how to put it right.
- Arrives at: anti-pattern (new; from SS Automation; borrowed from software engineering)
- Ideas: b14-042, b14-050, b14-052, b14-061, b14-062, b14-063, b14-085, b11-035
- Gaps: none
- Sources: ss-automation/.claude/commands/journal.md:447-528 · ss-automation/.claude/abstractions/architecture-2026-01-02-shared-venv-pattern.md:72-92 · ss-automation/.claude/domain_packs/web-motion/patterns.yaml:297-300 · ss-automation/docs/guides/shared-virtual-environment.md:288
- Analogy: none
- State: planned: Org Brain keeps no pattern entries; the section form of this book (asks, situation, structure, name, links) would be the first use.
- Links: 14.1, 14.3; 2.25 (a mistake carries a kind, and the kind is what travels; gap C10)
- Leans on: entry (0.5); default (3.14); setting (5.11); context (11.4); pattern (14.1)

### 14.3 A pattern taken from people is checked against what it assumed about them
- Asks: This arrangement has worked in companies for a century. Why would it fail when some of the members are AI agents?
- Situation: Two AI agents on the same model each approve a payment, and the record shows two signatures. The four-eyes rule looks satisfied, and nothing was checked twice.
- Structure: Each borrowed arrangement rested on facts about people: they want to look good, they tire, their mistakes differ from one another's, skill grows over years, talk is costly. For each pattern the source says which of these break or turn round with AI agents (no wish to look good, no fatigue, the same mistakes when the model is the same, nothing kept between sessions, messages nearly free, a rule known and still not invoked) and gives the adapted form.
- Arrives at: none (said in plain words; Karant's name for this step is the constraint check)
- Ideas: none
- Gaps: E4
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:13-38 · karant/docs/record/coordination-patterns-2026-0901.md:148-156 · karant/docs/record/coordination-patterns-2026-0901.md:186-199
- Analogy: "trust is a property of the *cage*, not the member" | karant/docs/record/coordination-patterns-2026-0901.md:38
- State: planned: Org Brain took its arrangements on case by case and has no written check of this kind.
- Links: 14.4, 14.7 to 14.17; 0.11 (a word is borrowed with its meaning), 0.12 (a borrowed word brings its whole field); 2.14 (independence, where two approvals from one model are one view); 11.24 (a rule that is known does not act by itself); 13.14 (nothing lived through is kept unless it was written)
- Leans on: record (1.1); fact (2.3); rule (3.18); session (5.8); message (6.1); pattern (14.1)

### 14.4 A pattern earns its place with a source and evidence, or with counted cases of our own
- Asks: Anyone can name a pattern. What entitles one to a place in the catalogue, how sure are we of it, and when does it leave?
- Situation: A catalogue of ten borrowed patterns is audited: one cites a tradition that says the opposite, one is our own invention presented as borrowed, and a third has been written down for a month while nobody followed it.
- Structure: A borrowed pattern needs a source that can be quoted and evidence that it works, best with AI agents; one found in our own work, whether it grew out of practice or was seen by a person watching the work (the faster way), needs counted cases (two is low, three or four medium, five or more high) and stays a hypothesis until it meets a new case. A coinage with neither is kept but marked as ours, a rejected candidate is kept with the test it failed, and what happens to a pattern afterwards (sent on to a skill or a rule, or found written but unused) follows 2.27 and 2.29.
- Arrives at: backing (new; from Karant; coined there as the grades backed, partial and ours-unbacked)
- Ideas: b14-014, b14-015, b14-046, b14-047, b14-049, b14-055, b14-064, b14-065, b14-106, b14-120, b14-139, b11-070
- Gaps: none
- Sources: karant/docs/record/coordination-patterns-literature-audit-2026-0903.md:6-25 · karant/docs/record/coordination-patterns-literature-audit-2026-0903.md:257-274 · ss-automation/.claude/commands/abstract.md:311-313 · ss-automation/.claude/commands/evolve.md:697-716
- Analogy: "a borrow you cannot quote is a coinage wearing a borrowed name" | karant/docs/record/coordination-patterns-2026-0901.md:15-16
- State: planned: an Org Brain knowledge record carries its sources and, for a rule, a grade; nothing carries backing or a count of cases for a pattern.
- Links: 14.1, 14.3, 14.13; 2.7 (evidence), 2.19 (how sure is not how right), 2.27 (graduation, gap G7), 2.29 (written knowledge read against practice); 3.20 (promote, gap E6); 13.17 (each kind of writing ages in its own way); feeds 15.8 (the graduation route)
- Leans on: person (1.12); evidence (2.7); hypothesis (2.11); rule (3.18); pattern (14.1)

### 14.5 The patterns are the pieces, and choosing among them is a separate act
- Asks: Three of the five patterns seem to fit my trouble. What decides which to use, and where is the choice written down?
- Situation: A team names its workflow notation after its catalogue and can no longer say "this step uses human-on-exception". Another reaches for a supervisor with workers on a search that three parallel readers would have done.
- Structure: The catalogue names arrangements and their trade-offs and prescribes nothing; a choice is written somewhere else, in the notation of the work, as a value. Choosing is an act of its own: name the kind of trouble first, score the candidates by a declared procedure with a tie-break and not by feel, keep the catalogue small (a variant before a new pattern), and count "use none" among the answers.
- Arrives at: none (links to pattern, 14.1)
- Ideas: b14-028, b14-078, b14-079, b14-114, b14-126
- Gaps: E4
- Sources: karant/docs/record/gaps.jsonl:268 · karant/CONTEXT.md:4172-4187 · karant/docs/adr/0007-borrowed-vocabulary.md:45-49 · ss-automation/docs/dslp-architecture.md:149
- Analogy: "Patterns are the pieces; strategy is how you choose the pieces for a situation" | karant/docs/record/gaps.jsonl:268
- State: part: Org Brain writes one such choice as a value (all approvers, or any one, for each phase); it has no catalogue to choose from and no declared way of choosing.
- Links: 14.6, 14.18; 3.15 (threshold: how many must say yes); 10.2 (a choice says what it gives up); feeds 15.1 (one kind of question has one route)
- Leans on: reach (2.10); done (4.20); step (7.7); score (8.11); value (10.1); pattern (14.1)

### 14.6 The purpose of a group decides which patterns it needs
- Asks: I am setting up work that people and AI agents will do together. Where do I start looking?
- Situation: A job that needed only breadth, five readers for five folders, is given voting and double checks and takes three times as long for the same result. The job that committed money was given none.
- Structure: An organization's work is loops within loops, and the loop that repeats predictably is the one worth handing over; a group is then put together for one of three purposes (to cover breadth, to gain confidence, to carry volume), and only confidence calls for checks. This section maps troubles to patterns: who may decide (14.7), who judges the work (14.8), how several work at once (14.9, 14.10, 14.11), how work too big to see across is planned (14.36), how a group is formed and ended (14.12, 14.14), how reach grows (14.13), what to do when it keeps failing (14.15), how the group gets better (14.16) and how a process from outside is taken in (14.17); settling a disagreement is the wider class in which all of them sit.
- Arrives at: none (connecting section)
- Ideas: b14-005, b14-022, b14-027
- Gaps: none
- Sources: karant/docs/record/gaps.jsonl:267 · karant/docs/record/gaps.jsonl:82 · karant/.claude/skills/loop-me/SKILL.md:12 · karant/docs/record/coordination-patterns-2026-0901.md:435-474
- Analogy: "Picturing a life as loops within loops reveals how predictable its activities really are" | karant/.claude/skills/loop-me/SKILL.md:12
- State: planned: no such map exists in Org Brain.
- Links: 14.5; 14.7 to 14.17, 14.36
- Leans on: planned (0.13); given (0.16); check (2.8); reach (2.10); confidence (2.19); setting (5.11); organization (7.1); pattern (14.1)

### 14.7 Who may decide is a named arrangement, and it moves only on evidence
- Asks: An AI agent does this step well. May it now decide the step too, and how would anyone know that this was chosen and did not just happen?
- Situation: A step has always been approved by a person. One day an AI agent approves it, and the record cannot say whether someone chose that or whether nothing else could be written.
- Structure: Who decides is one of five named arrangements: a person, always; the one who acts, below a stated bound; the one who acts, with a person for the unusual case; the one who acts, inside a written policy; two parties who must agree. It is written on the step as a value even when it is the obvious one, so that "chosen" and "nothing else could be written" differ in the record; authority stays one level deep, with a person at the top, and the rule for moving from one arrangement to another is the one in 3.30 (recorded evidence that the person changed nothing).
- Arrives at: authority pattern (new; from Karant; borrowed from management by exception, delegated signing authority, the four-eyes rule and policy-based authorization)
- Ideas: none
- Gaps: E4
- Sources: karant/CONTEXT.md:4153-4170 · karant/docs/record/coordination-patterns-2026-0901.md:42-82 · karant/docs/record/coordination-patterns-2026-0901.md:392-431 · org-brain/knowledge/decisions/CD-045.md:25
- Analogy: "they are locations in a design space, not rungs on a ladder" | karant/CONTEXT.md:4169-4170
- State: part: a gate decided by named people, the all-or-any rule for several approvers, delegate agents acting on a person's grant, and steps marked as decided by a person only are built; which arrangement a step is under is not a stored value, there is no arrangement with a bound, and nothing records the evidence for moving off the person's gate.
- Links: 14.5, 14.8, 14.13; 3.1 (every act is done for a person who answers for it), 3.2 (authority), 3.3 (grant), 3.10 (decided by a person only), 3.15 (threshold), 3.16 (gate), 3.30 (autonomy, which carries the rule for moving); 4.12 (a person is asked once, late, with everything prepared)
- Leans on: level (0.19); record (1.1); person (1.12); evidence (2.7); rule (3.18); step (7.7); value (10.1)

### 14.8 The one who made the work does not judge it, and a second judge counts only if it differs
- Asks: The work arrives with a report that says it is good. Whom should I believe, and does a second or third reviewer make me safer?
- Situation: The AI agent that built a feature also writes the account of how well it went. Three reviewers on the same model agree with it, and the fault all four share goes through.
- Structure: Five borrowed arrangements apply the rule of 2.14 and 3.9: the maker never attests to its own work (separation of duties), two must agree (four eyes), outsiders read for defects (peer review), a party is chartered to attack (red team), and several answer and are compared (voting, debate). With AI agents each counts only when the parties are made to differ (a person and an AI agent, another model, another brief, the result shown without the maker's reasoning), an empty list of findings means only that this check found nothing, and a panel's agreement is a reading for the accountable person and never the decision.
- Arrives at: none (links to independence, 2.14)
- Ideas: none
- Gaps: E4
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:86-127 · karant/docs/record/coordination-patterns-2026-0901.md:131-167 · karant/docs/record/coordination-patterns-2026-0901.md:216-261 · org-brain/docs/agent-architecture/README.md:16-30
- Analogy: "N copies of one model are one voter with N microphones" | karant/docs/record/coordination-patterns-2026-0901.md:240-241
- State: part: a writer and a different verifier with a rubric on every step, graders calibrated before a step may use them, and the rule that agreement among platform agents never stands in for a person's approval are built; nothing requires the second judge to differ in model or brief, and the verifier is given the writer's decision record.
- Links: 14.3, 14.7, 14.12; 2.14 (independence, stated per axis; gap D4); 3.8 (a proposal changes nothing; a vote measures and never decides), 3.9 (no one decides on their own work); 4.17 (the one who did it is not the one who accepts it); 8.10 (grader), 8.17 (calibrate); replaces the anti-patterns self-assessment, pseudo-dual-authorization and pseudo-consensus
- Leans on: person (1.12); check (2.8); decision (3.7); rule (3.18); brief (6.19); report (6.26); reading (8.1)

### 14.9 Work done side by side declares when to go on and how the results join
- Asks: I have sent the same question to several AI agents. How many should I send, when may the work move on, and what do I do with five answers?
- Situation: Five readers are started and four return. Nothing says whether to go on with four or to fail, and when two of the four disagree the summary quietly takes the first.
- Structure: Four arrangements recur: independent readers whose findings are united, specialised checkers whose verdicts are weighed, a supervisor who splits the work and sends it out in waves, and stages in sequence with parallel work inside each. Each states how many may run (bounded separately by what the dependencies allow, how many workplaces exist and which shared files collide, with a limit on work in progress checked when a task starts), the point at which it goes on (all, any, a majority, a stated number; in Org Brain the rule of a request, 6.18), what happens at the deadline, and how results are combined with a declared tie-break; the sender then waits for that point and does not poll.
- Arrives at: none (links to request, 4.1)
- Ideas: b14-043, b14-095, b14-096, b04-028, b04-159, b04-186, b04-271
- Gaps: none
- Sources: ss-automation/.claude/patterns/README.md:19-46 · agent-kernel-mcp/resources/.claude/kernel/schema.yaml:375-399 · agent-kernel-mcp/resources/.claude/kernel/schema.yaml:2185-2201 · karant/.claude/skills/work-graph/sequence.md:118-126
- Analogy: none
- State: part: a request with a rule (all, quorum or any), a deadline and one report back is built on the agent bus; a declared way of combining the answers, and a stated bound on how many run at once, are not.
- Links: 14.6, 14.8, 14.10, 14.11, 14.35; 6.18 (a request says when it is satisfied), 6.23 (working together without sending each other anything); 4.8 (dependency), 4.9 (what can be done now is worked out); 13.4 (work waits for the thing to happen, not for time to pass); replaces the anti-patterns over-parallelization and ignoring dependencies
- Leans on: verdict (2.18); rule (3.18); request (4.1); run (4.7); done (4.20)

### 14.10 Scouts go out while the work goes on, and every return is sorted three ways
- Asks: There is something I do not know that could change the plan. Must the work stop until I find out?
- Situation: The builder stops for a day until the research is in. Or it starts, the research comes back with a better route, and the builder itself weighs the newcomer against the path it has half built, and keeps its own.
- Structure: Finding out and building run in separate lanes so that neither blocks the other; scouts are cheap, so they are sent early, each briefed by the kind of search it is. What is governed is the return: it is absorbed quietly, or sent to a person to pick the path, or weighed by a party independent of both builder and scout, and never by the builder.
- Arrives at: none (said in plain words; the pattern's name in Karant is dispatch-and-continue, coined by the owner on 2026-09-01 from Toyota's set-based design and the military reconnaissance pull)
- Ideas: b14-012, b14-105
- Gaps: none
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:484-516 · karant/docs/outreach/cohort/session-plan.md:232-238
- Analogy: "the main body advances on current best knowledge while scouts range" | karant/docs/record/coordination-patterns-2026-0901.md:488-489
- State: planned: in Karant the first two exits were used (five cases on 2026-09-01) and the independent weighing was never built; Org Brain has no named form of it.
- Links: 14.8, 14.9, 14.36; 2.14 (independence); 6.19 (a helper knows only its brief), 6.20 (what comes back up says what was not done); replaces the anti-pattern of the builder judging its own path against the newcomer
- Leans on: person (1.12); run (4.7); route (15.1)

### 14.11 A fixed order of stations catches a fault where it was made
- Asks: The final document is wrong and nobody can say which step made it wrong. How should work that passes through many hands be laid out?
- Situation: One AI agent does everything in one breath, or five do it in an order they make up as they go. A mistake in the requirements comes to light three steps later, inside finished code.
- Structure: The order of the stations and the shape of what passes between them are fixed in advance, each station's output is checked against the thing itself before the next one takes it, and the one who acts at a station fills a given frame with stated conditions before and after, inventing neither structure nor strategy. With AI agents keeping to the order comes free and the checking does not, since a reading on the same model misses what the writer missed.
- Arrives at: none (links to workflow definition, 7.9)
- Ideas: b14-013, b14-069, b14-070, b14-113
- Gaps: none
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:563-609 · ss-automation/.claude/templates/registry.yaml:55 · ss-automation/.claude/templates/registry.yaml:351 · ss-automation/.claude/skills/agency-copywriting/SKILL.md:39
- Analogy: "a defect is caught at the station that made it, not three stations downstream wearing the later stations' work" | karant/docs/record/coordination-patterns-2026-0901.md:577-578
- State: part: the product is a fixed line of ten steps, each checked by a script and by a verifier and ending at a person's gate; work shapes with stated conditions before and after, as in SS Automation's templates, are not in Org Brain.
- Links: 14.8, 14.12, 14.23; 3.16 (gate); 7.7 (the work is cut where a person can decide), 7.8 (each step hands a person one document), 7.9 (one named order of steps); 12.17 (a step that reports a check it does not do is worse than no step)
- Leans on: given (0.16); requirement (7.5); step (7.7); reading (8.1)

### 14.12 A group is called by name and keeps its staffing to itself
- Asks: I want to ask for a piece of work without caring whether one AI agent, five, or a script does it. What must the thing I ask have?
- Situation: A caller's request names the three subagents that happen to do the job today. When the job is given to a single pass, or to a larger group, every caller has to change.
- Structure: A unit has a charter, an intake, a deliverable and a lasting memory of its own; it is called by name and judged by a contract the caller can check, and how it is staffed is private and may change. The smallest unit is a script with no model in it, so the pattern is tried first on things that cannot make anything up, and the part that verifies is built before the part that generates.
- Arrives at: intelligent unit (narrowed; from Karant; coined by the owner, 2026-08-30; Org Brain's standard already uses the name for a writer, a different verifier, a rubric and a cap on rounds)
- Ideas: b14-001, b14-002, b14-032, b04-059
- Gaps: none
- Sources: karant/.claude/skills/harness-tips/SKILL.md:101-107 · karant/CONTEXT.md:730-754 · karant/docs/record/gaps.jsonl:526 · org-brain/knowledge/standards/STD-QUA-001.md:12
- Analogy: none
- State: part: every step of the product is built as an Intelligent Unit in Org Brain's sense, in code; the wider sense (a charter, an intake, a memory, staffing hidden from the caller, a unit with no model) is written nowhere in Org Brain.
- Links: 14.8, 14.14, 14.19; 3.29 (charter); 4.3 (unit of work), 4.4 (contract: every step has the same outside), 4.17 (acceptance: a writer, a verifier and a cap on rounds); 15.11 (the grade-and-revise route)
- Leans on: given (0.16); check (2.8); charter (3.29); request (4.1); contract (4.4); ask (4.12); deliverable (7.8); memory (11.5); pattern (14.1)

### 14.13 Reach is earned one rung at a time and given back the same way
- Asks: This works on my machine and I want it live for everyone. How far may it go today, and what happens when it breaks up there?
- Situation: A login is called "verified" after a test on the local machine. On the real host it breaks, and the only honest description left is "verified on the local machine only".
- Structure: A capability grows through ordered rungs of more reach and more risk, with value already at a low rung and every rung a finished place to stop; it climbs on evidence that the rung below passed its test and steps down on a fault, because a fault at a rung shows that the rung was never earned. Each rung is recorded with its reach, what a mistake there can damage, its guard, how the risk is removed on leaving, the test to enter and who can reach its own records; a climbed rung becomes the floor for newcomers only when the climb has been made into machinery, never by precedent, and each climb records which features earned it.
- Arrives at: maturity ladder (new; from Karant; coined by the owner, 2026-08-28; the floor rule borrows the paved road of platform engineering, and the record of what earned a climb borrows ratio decidendi from case law)
- Ideas: b14-025, b14-026, b14-033, b14-034, b14-036, b14-107
- Gaps: none
- Sources: karant/docs/record/maturity-ladders.md:7-64 · karant/CONTEXT.md:1216-1240 · karant/docs/record/gaps.jsonl:432-434 · karant/docs/record/recon-computer-use-2026-0904.md:390
- Analogy: "not a switch (off→on) but an ordered climb through rungs of increasing reach" | karant/docs/record/maturity-ladders.md:7-8
- State: part: Org Brain has single ladders without the name (the grade of a rule; a check that records before it refuses; a grader that must be calibrated before a step may use it); no capability has recorded rungs with these six fields, and nothing steps a capability down on a fault.
- Links: 14.4, 14.7, 14.14, 14.26, 14.34; ladders of one thing each, which this section generalises: 3.30 (autonomy of a role), 12.6 (grade of a rule), 12.26 (a mechanism is earned by a recorded breach), 12.27 (record mode), 13.7 (mortality rung); 3.18 (a rule reaches as widely as those it governs); 12.12 (the best guard leaves nothing to guard); replaces the anti-pattern unearned climb
- Leans on: given (0.16); record (1.1); evidence (2.7); reach (2.10); capability (7.2); step (7.7); value (10.1)

### 14.14 A new group starts as a task force and ends unless it earns its place
- Asks: A big job needs a group of AI agents, not one. How long should the group exist, and how far should I trust it on its first day?
- Situation: A group put together for one launch is still running months later and is trusted like a department, though nobody ever looked at who is in it or checked what it produced.
- Structure: A group is chartered for one purpose and ends when the purpose is met; staying is earned on recorded evidence of continued need, up a ladder of standing (an instance of 14.13), which is a different axis from how the group is built (improvised, written procedure, declared line). Because a new group is not yet trusted, it announces its composition before it works: how many, which roles, what each does.
- Arrives at: none (links to charter, 3.29)
- Ideas: b14-029, b14-030, b14-031
- Gaps: none
- Sources: karant/docs/record/gaps.jsonl:204 · karant/docs/record/gaps.jsonl:249 · karant/docs/record/gaps.jsonl:362 · karant/docs/record/standing-unit-ladder-2026-0906.md:14-30
- Analogy: "a TASK FORCE/COMMISSION is chartered ad hoc for one purpose, sunsets when done, or on evidence of continued need INSTITUTIONALIZES into a department" | karant/docs/record/gaps.jsonl:204
- State: planned: Org Brain has lasting, named platform agents and a run crew that exists for one run; it has no group with a charter, an announced composition and an end by default. In Karant the ladder of standing is itself a candidate that its owner had not yet ruled on.
- Links: 14.12, 14.13; 3.29 (charter: set up by a written act, for a term; standing as a gauge of trust; gap E3), 3.30 (autonomy); 13.11 (when the time runs out, something still happens)
- Leans on: evidence (2.7); role (3.4)

### 14.15 The same failure a second time changes the kind of try
- Asks: I have tried three fixes and the error is the same. Do I try a fourth?
- Situation: A timeout is attacked with caching, then a faster query, then more memory. Each attempt changes how the thing is done, and none asks whether the thirty-second limit is itself the wrong assumption.
- Structure: The kinds of try are those of 11.16; the pattern is the rule for moving between them: the same outcome after a different execution is the signal to change kind, each procedure says which kind of loop it runs, and loops that run when nothing failed (to make a working thing cheaper or simpler) are still an open question in the source. Attempts are bounded and the fallbacks are agreed before live work, so that when they are used up the stall is named and handed to a person as the next step.
- Arrives at: none (links to feedback loop, 11.16)
- Ideas: b14-037, b14-104, b14-124, b14-125, b10-059
- Gaps: G4
- Sources: ss-automation/docs/FEEDBACK_LOOP_TAXONOMY.md:19-74 · karant/docs/record/loop-engineering-alignment-2026-0916.md:19-27 · karant/docs/outreach/cohort/session-plan.md:202-212 · org-brain/knowledge/lessons/L-111.md:17-18
- Analogy: "Same `/trace` output repeatedly (zero gradient)" | ss-automation/docs/FEEDBACK_LOOP_TAXONOMY.md:463
- State: part: a cap of three rounds in a unit, and two attempts followed by a plain notice to the person, are built; no rule changes the kind of response when the same failure returns, and the stop reasons for a stalled or oscillating run are planned.
- Links: 14.11, 14.16; 11.16 (trying again comes in kinds; gap G4), 11.17 (work stops when it stops teaching anything), 11.18 (the same result twice is a state of its own), 11.20 (naming the loop one is in); 4.14 (stop reason); 5.21 (a fall-back is chosen before the failure); 15.11 (the grade-and-revise route)
- Leans on: person (1.12); rule (3.18); run (4.7); ask (4.12); done (4.20); fallback (5.21); signal (6.12); step (7.7); memory (11.5); pattern (14.1)

### 14.16 The one nearest the fault writes it down at once, and a person decides what changes
- Asks: The same friction keeps slowing the work and everyone who meets it works round it. How does the group get better without a meeting?
- Situation: An AI agent trips on a missing tool, finds a way round and finishes. The next session trips on the same thing, because nothing was written and nothing asked for it to be.
- Structure: The one closest to a fault is the cheapest detector of it and must not need authority to change the process, so it records the fault in one line at the moment of contact and may propose, and a person adopts. With AI agents the danger is a rule to record that is known and not invoked, so the capture has to be made mechanical.
- Arrives at: none (links to proposal, 3.8)
- Ideas: b14-011
- Gaps: none
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:310-347 · karant/docs/record/coordination-patterns-literature-audit-2026-0903.md:123 · org-brain/knowledge/decisions/CD-014.md:13
- Analogy: "Replace the meeting with the ledger." | karant/docs/record/coordination-patterns-2026-0901.md:333
- State: part: lessons proposed when a project closes and promoted only by the owner are built; recording a fault at the moment it is met rests on instructions, with one mechanical case (a blocked read of an old transcript is logged as a tool gap).
- Links: 14.3, 14.4, 14.15; 3.8 (anyone may propose, and a proposal changes nothing), 3.20 (promote); 7.13 (workflow finding); 11.24 (a rule that is known does not act by itself); 13.14 (what was lived through is kept only if it was written); 15.7 (a note is written at once)
- Leans on: record (1.1); person (1.12); rule (3.18); session (5.8)

### 14.17 A process from outside is named in its own words before it is fitted to ours
- Asks: A customer already has a way of doing this. How do I bring it onto our model without bending it, or our model, to make it fit?
- Situation: An outside sales process is mapped onto a line of eleven stations and every station is found to be filled. The mapping looks complete, cannot be wrong, and so says nothing.
- Structure: First the thing is described as it is (what exists, how it looks, how the parts relate, how it responds) and its steps are listed in its own words; only then does the model's own law place them, and what was observed is raised to a named pattern before anything is built. Whatever does not fit is recorded as a finding (a defect, a question for its owner, a strain on the model) and is never worked round.
- Arrives at: none (said in plain words; Karant's word for what is left over is the residue)
- Ideas: b14-006, b14-056, b14-080, b14-108, b14-109
- Gaps: none
- Sources: karant/.claude/skills/map-workflow/SKILL.md:34-80 · karant/docs/record/speed-to-lead-mapping-2026-0907.md:206-281 · ss-automation/.claude/commands/extract-structure.md:53-58 · ss-automation/docs/dslp-architecture.md:532
- Analogy: "Mapping before naming smuggles the model into the observation." | karant/.claude/skills/map-workflow/SKILL.md:51
- State: planned
- Links: 14.5, 14.11, 14.24; 2.4 (what was seen is written down before what it means); 7.9 (workflow definition); 9.16 (generalize: moving a statement one level up), 9.24 (the same levels climbed from a made thing)
- Leans on: step (7.7); law (9.12); pattern (14.1)

### 14.18 A contributor starts from the trouble, not from the code
- Asks: I want to add something to Org Brain. Which of its habits must I keep to, and where are they written?
- Situation: A new contributor adds a second way to write a decision file, a second copy of a list, and a table whose rows are edited in place. Each works, and each breaks something the build relied on without saying so.
- Structure: This section maps a contributor's troubles to patterns: where new behaviour goes (14.19, 14.20), how anything gets written (14.33), keeping copies from disagreeing (14.21, 14.23), many writers at once (14.22, 14.35), what varies and what stays (14.24), many callers on one limit (14.30), what to do when the code cannot tell (14.31), where a rule is put so that it is kept (14.32), changing what is in use (14.25, 14.26), bringing in a new rule (14.34), removing things (14.27), turning one run into a procedure (14.28) and whether to build at all (14.29). The patterns Org Brain already runs on, each with the decision record that set it, are 14.21, 14.22, 14.26 and 14.30 to 14.34; the rest come from Karant and SS Automation and are marked part or planned.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-059.md:17 · org-brain/knowledge/decisions/CD-060.md:17 · org-brain/knowledge/decisions/CD-071.md:19-24 · org-brain/harness/README.md:16
- Analogy: none
- State: planned: the patterns it points to are built or marked; the map itself is written nowhere.
- Links: 14.5; 14.19 to 14.35
- Leans on: planned (0.13); record (1.1); decision (3.7); rule (3.18); decision record (3.24); run (4.7); behaviour (11.1); pattern (14.1)

### 14.19 Much behaviour sits behind a small interface
- Asks: I am adding a feature. Do I write a new module, widen an old one, or put another layer between two?
- Situation: A change to how a message is delivered has to be made in six callers, because each grew its own way in. Elsewhere a "flexible" layer, added for a second implementation that never came, is passed through by every call and helps none.
- Structure: A module earns its place when much behaviour sits behind little that a caller must know, and the test is to imagine it deleted: if the complexity vanishes it was a pass-through, and if it comes back in every caller it was earning its keep. A place where behaviour can be swapped is real only when two things already vary across it, and one function with one field to tell its callers apart can serve many triggers.
- Arrives at: none (links to boundary, 5.5)
- Ideas: b14-003, b14-004, b14-039
- Gaps: none
- Sources: karant/.claude/skills/codebase-design/SKILL.md:8-65 · karant/infra/lambda-cron/README.md:3 · org-brain/docs/agent-bus/README.md:271 · org-brain/harness/README.md:173
- Analogy: "an agent that grows its own way in is the colleague who bypasses the team's interface" | karant/CLAUDE.md:362-363
- State: part: Org Brain has cases of it (one database function, `deliver`, behind every way of publishing; one run request and one outcome for both ways of running a step's team); the words and the deletion test are in none of its rules, and the second way of running a team is built for no step yet.
- Links: 14.12, 14.20, 14.29, 14.33; 5.5 (things break where one part hands to another), 5.6 (seam); feeds 15.1 (one kind of question has one route, gap F5)
- Leans on: message (6.1); behaviour (11.1)

### 14.20 The further apart two parts are, the weaker the tie between them may be
- Asks: These two pieces of code have to agree on something. Is that a problem?
- Situation: Two services in different repositories must each call the other in a set order and with matching values. Nothing fails until one of them is deployed alone.
- Structure: Ties between parts have grades, from agreeing on a name (weak, and visible in the text) to agreeing on order or on values while running (strong, and invisible), and three things decide the damage: how strong the tie is, how far apart the parts are, and how many share it. A strong tie is fine inside one boundary and is weakened as the distance grows.
- Arrives at: none (said in plain words; the word in software design is connascence, usually credited to Meilir Page-Jones; the source gives no name)
- Ideas: b14-098, b14-112
- Gaps: none
- Sources: ss-automation/.claude/skills/refacter/SKILL.md:286-294 · ss-automation/.claude/journals/architecture/2025-12-24-connascence-as-unified-coupling-framework-boundary-principles-and-cohesion-coupling-resolution.md:63 · agent-kernel-mcp/resources/.claude/skills/refacter/SKILL.md:273
- Analogy: none
- State: planned
- Links: 14.19, 14.21; 0.1 (the tie no interface removes: the receiver must understand what the sender meant; gap A20); 5.4 (dependency), 5.5 (boundary)
- Leans on: boundary (5.5); value (10.1); grade (12.6)

### 14.21 One real copy, and everything else points at it
- Asks: The same list, price or setting is needed in four places. Do I copy it?
- Situation: A count is written in the schema, in the code and in a paragraph of the specification. A check compares the first two; the paragraph goes on saying "six" for three weeks after the truth became ten.
- Structure: Two copies of one thing can disagree, and two holders of one address with different values is a fault with a name and a theory of its own; so there is one real copy, the rest point at it or are generated from it, and any copy that must remain is covered by a check. A map of other things is an index and never restates them, and a copy in prose that no check covers is where the disagreement will show.
- Arrives at: none (links to store, 5.1)
- Ideas: b14-019, b14-021, b14-083, b14-084
- Gaps: none
- Sources: ss-automation/docs/guides/shared-virtual-environment.md:357-411 · karant/docs/record/deltas/workflow-vocabulary/RAISE.md:262-269 · org-brain/knowledge/decisions/CD-060.md:17 · org-brain/harness/README.md:16
- Analogy: "two holders of the same address with different values" | karant/docs/record/gaps.jsonl:99
- State: part: the repository keeps no file that copies what a database contains, and a check fails on one; a model's price has one copy; each part of a step's harness is written once and reused by name, and a check fails while a generated file is out of date. Prose that repeats a count or a list is covered by no check.
- Links: 14.19, 14.23, 14.27, 14.36; 1.4 (projection); 2.13 (comparing two copies with each other compares neither with the source); 5.2 (a thing has one home), 5.14 (a secret has one home); 12.13 (two copies of a rule are two rules); replaces the anti-pattern of a separate copy made without knowing the pattern
- Leans on: address (0.9); check (2.8); truth (2.20); setting (5.11); value (10.1)

### 14.22 Work shaped so that order does not matter needs no coordination
- Asks: Several platform agents write to the same place at once, or a value I store will change later. Do I need locks, turns, or a row that is edited in place?
- Situation: Two AI agents with separate sets of files to write still collide: one reads a file the other is writing, and reports that the tree moved underneath it.
- Structure: Separate write sets do not prevent a race, because reading what another writes is one. Where a class of work can be shaped so that any order of arrival gives the same result (add and never edit; one file or one row for each record; keys that cannot clash; "now" read as the newest), nothing is left to resolve and the cost of coordinating disappears; edits to code cannot be shaped this way, and 14.35 is the answer for them.
- Arrives at: none (links to record, 1.1)
- Ideas: b14-010, b14-020
- Gaps: none
- Sources: karant/docs/record/concurrency-vocabulary-2026-0902.md:219-250 · karant/docs/record/gaps.jsonl:79 · org-brain/knowledge/decisions/CD-057.md:17 · org-brain/knowledge/decisions/CD-059.md:17-19
- Analogy: "the tree moved underneath me" | karant/docs/record/gaps.jsonl:79
- State: part: in Org Brain a changed price is a new row and the current price is the newest; findings, decisions' versions and acted-for records are added only; and the login platform agents write through can add and can neither change nor remove. It is not stated anywhere as a way to remove coordination.
- Links: 14.9, 14.21, 14.33, 14.35; 1.1 (what was written stays written), 1.4 (how things are now), 1.11 (nothing is removed); 3.26 (a new decision replaces the old and names it); 13.3 (who came first is read from links)
- Leans on: record (1.1); store (5.1); platform agent (5.8); arrival (6.10); report (6.26); reading (8.1); value (10.1); cost (10.3)

### 14.23 Every member of a family has the same core, written once
- Asks: I am adding an eleventh step, or the same workflow in a second interface. What has to be the same as the others?
- Situation: A workflow runs in a chat app and is rebuilt for the web. The web version lets a person approve in a state where the chat version refuses, because the rules lived in the first interface's buttons.
- Structure: Every step has the same seven core states, with extras numbered after them, and the model of states and moves is written once and reused by id in each interface, which adapts only what a person sees. Each move says what triggers it, who may make it, its guards, its effects and where it goes on failure, and is one of three kinds (valid, failure, or prohibited, a move the workflow must refuse); a model of states that can be clicked through lets someone who does not write code find the faults in the idea before it is built.
- Arrives at: none (links to status, 1.9)
- Ideas: b14-099, b14-100, b14-101, b11-006
- Gaps: none
- Sources: org-brain/docs/state-transitions/iso-slack-state-transitions.md:3-12 · karant/.claude/skills/prototype/LOGIC.md:54
- Analogy: none
- State: part: declared in prose and in a JSON file for the product's workflows; the platform's own status lists say which values exist and not which moves are legal.
- Links: 14.11, 14.21; 1.9 (status; which moves are legal, gap S3); 6.13 (each thing is shown in one place, in one way); 7.7 (step), 7.9 (workflow definition)
- Leans on: person (1.12); rule (3.18); run (4.7); step (7.7)

### 14.24 What varies goes into a pack, and the pipeline does not change
- Asks: We do this for one field today and will do it for five. What do I build once, and what for each field?
- Situation: Each new field gets its own copy of the generator, with the field's rules written into the code. By the fifth copy the first has drifted, and one fix has to be made five times.
- Structure: A fixed pipeline takes a request down through named levels (intent, meaning, pattern, technology, the made thing), each of which can be read and changed, and it knows nothing of any field. Everything a field brings (its schema, its patterns, its mappings to technology, its generators) is declared in a pack beside the pipeline, so that adding a field changes nothing in it.
- Arrives at: none (links to configuration, 5.12)
- Ideas: b14-058, b14-118
- Gaps: none
- Sources: ss-automation/.claude/domain_packs/README.md:13 · ss-automation/docs/dslp-architecture.md:58 · ss-automation/.claude/skills/dslp-core/instructions.md:348 · org-brain/harness/README.md:16
- Analogy: none
- State: part: Org Brain's harness is a case of it: each part of a step's harness is written once, which step gets which is decided in one file and layered by workflow, step and organization, and a test shows that replacing the standard or a document's format is configuration only. It has no pipeline of levels from intent to the made thing.
- Links: 14.2, 14.17, 14.19; 5.11 (what makes a value differ decides where it lives), 5.12 (configuration); 7.14 (brand); 9.13 (level of abstraction), 9.14 (lowering a request in named steps)
- Leans on: level (0.19); rule (3.18); request (4.1); pattern (14.1)

### 14.25 A new version is tested where nobody sees it, and then one pointer moves
- Asks: I must put a change in front of users. How do I test exactly what they will get, and how do I take it back in a moment?
- Situation: The version tested before release is rebuilt for production, and the rebuilt copy differs. Or a bad release needs a full new deployment to undo while users watch errors.
- Structure: There are three parts: a working copy that changes, numbered snapshots that never change, and a named pointer that users follow. The thing is built once and the same snapshot passes through each stage in turn, a failure stopping everything after it; the users' pointer moves in one step only after the check passes, or exposure widens by stages (a test account, a few people, everyone) with a stated threshold that reverses it by itself, and going back is moving the pointer, which is also what makes it safe to try an alternative.
- Arrives at: none (links to fingerprint, 1.8)
- Ideas: b14-073, b14-074, b14-116, b14-117, b14-131, b04-126, b04-278, b04-283
- Gaps: none
- Sources: ss-automation/.claude/skills/deployment/SKILL.md:100-109 · ss-automation/docs/adr/009-artifact-promotion-over-per-env-builds.md:92 · ss-automation/docs/adr/010-two-cloudfront-distributions-per-environment.md:206 · ss-automation/docs/deployment/TELEGRAM_DEPLOYMENT_RUNBOOK.md:1071
- Analogy: none
- State: planned: used in SS Automation; in Org Brain a merge to the main branch deploys production directly.
- Links: 14.21, 14.26; 1.7 (alias); 5.9 (environment), 5.13 (what was tested is what ships; only its name moves); 10.4 (cost to undo); feeds 15.10 (a change carries its way back)
- Leans on: check (2.8); threshold (3.15); watch (6.7); step (7.7)

### 14.26 A move is made in steps, each shown equal before the next
- Asks: I must move live data, or change the shape of working code, while everything keeps running. How do I do it without a day on which things are half one way and half the other?
- Situation: Decisions kept in files are to live in the database. A single switch would leave every phase agent reading from a place that nobody has compared with the old one.
- Structure: The new place is filled beside the old one and a test shows that it gives every reader exactly what the old one gave; only then do readers move, then writers, and then the old way is closed. Before each step its reach is sized (how far the effect can spread, and the way back), the steps are ordered by growing reach of harm with those whose failure cannot be seen last, a change of shape never arrives together with a change of behaviour, since identical output can show only one of them, and text is moved by script so that it cannot be reworded on the way.
- Arrives at: none (links to sameness, 2.13)
- Ideas: b14-103, b04-076, b04-077, b04-113, b04-237
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-071.md:19-24 · karant/docs/adr/0005-parity-first-dsl-adoption.md:15-37 · karant/scripts/guards/REFACTOR-LOG.md:235-254 · karant/docs/record/factory-v2-map.md:205
- Analogy: none
- State: part: one move was made this way, decisions from files into the database (CD-071): the new place filled beside the old and shown equal (test "parity: after the import, the database gives every phase agent exactly the decisions the files give it", `tests/decisions.test.mjs`), then readers (table `step_run_decisions`), then writers (`ob decisions add`, `revise`, `supersede`, with `scripts/decisions-guard.mjs`); obligations were moved with a parity test too (`tests/obligations.test.mjs`); sizing each step's reach, ordering the steps by reach of harm, and never mixing a change of shape with a change of behaviour are not carried as a rule.
- Links: 14.13, 14.25, 14.27, 14.34; 2.13 (sameness on a stated list of observations, gap D10); 9.17 (parity), 9.24 (with parity, the old form is replaced by deletion); 10.4 (cost to undo); feeds 15.10 (a change carries its way back)
- Leans on: reach (2.10); decision (3.7); step (7.7); phase agent (7.7); reading (8.1); behaviour (11.1)

### 14.27 What still binds is lifted out before the dead text is cut
- Asks: This old code and this old document describe a machine that no longer exists. May I just delete them?
- Situation: Ten unused translation keys sit beside the live ones, and the next contributor, seeing ten siblings, adds an eleventh that also does nothing. A specification of some nine hundred lines for a removed machine still contains two rules that are in force.
- Structure: Dead look-alikes teach the next person to copy them, so they are removed; but first the rules inside them that still bind are lifted into a living place, and two stale things that depend on each other go together or not at all. Deleting something that others import is a decision put to a person with the evidence, and a removal that cannot be undone waits out a stated period after its replacement is in use.
- Arrives at: none (said in plain words; the word for the marked and watched removal is tombstone, 13.13)
- Ideas: b14-016, b14-017, b14-018, b04-249
- Gaps: none
- Sources: karant/docs/record/deltas/workflow-vocabulary/RAISE.md:251-261 · karant/docs/record/deltas/register-audit/PROPOSAL.md:268-274 · karant/docs/record/deltas/register-audit/PROPOSAL.md:311-317 · ss-automation/.claude/archive/2025-12-doppler-migration/2025-12-24-doppler-config-organization-for-multi-env.md:389
- Analogy: "a superseded vocabulary, not a spare one" | karant/docs/record/deltas/workflow-vocabulary/RAISE.md:251
- State: part: Org Brain retires a rule by a new decision record when the rule's written retirement trigger is met, and a record is superseded, never rewritten; there is no stated habit for removing dead code or dead text.
- Links: 14.21, 14.26; 1.11 (nothing is removed: this pattern is for rules, procedures and code, not for records); 3.26 (supersede), 3.27 (retirement trigger); 13.13 (nothing is removed on one sign: it is marked, watched, then taken away)
- Leans on: person (1.12); evidence (2.7); decision (3.7); rule (3.18); stale (13.15)

### 14.28 A procedure is drawn from one real run, and keeps that run beside it
- Asks: I have just done something hard for the first time and it worked. How do I make it repeatable without inventing a method I never used?
- Situation: A procedure for splitting a large file is designed at a desk, reads well and fails on first use. Another is written the day after a real split of 1,609 lines into 23 modules, and every rule in it has that run behind it.
- Structure: The procedure is the generalisation of one real run, false starts included: the instance (its ids, counts and transcripts) stays in the dated record, the shape moves into the procedure, each tie to one place is replaced by a named blank, and the stations are named so that a later machine is a transcription and not a redesign. When a second case arrives, the narrow procedure becomes one instance of a wider one and the first case stays as its example.
- Arrives at: none (said in plain words; Karant's phrase for the kept run is the founding instance)
- Ideas: b14-008, b14-009, b14-038, b14-066, b14-067, b14-128, b14-129
- Gaps: none
- Sources: karant/.claude/skills/refactor/SKILL.md:8-14 · karant/scripts/guards/REFACTOR-LOG.md:10-24 · karant/.claude/skills/shelve/SKILL.md:24-28 · ss-automation/.claude/evolution/2026-01-09-generalization-complete.md:81
- Analogy: "where a rule names a scar, the scar is that run's unless another is dated" | karant/.claude/skills/refactor/SKILL.md:12-13
- State: part: an Org Brain lesson names the dated incident behind its rule, and its skills are written procedures; no rule says that a procedure must come from a real run or keep that run beside it.
- Links: 14.1, 14.4, 14.11, 14.36; 2.26 (note), 2.27 (graduation); 9.16 (generalize), 9.26 (either may start the move up; only a person makes the result binding); 13.14 (experience); 15.18 (a route is written from several runs: see the doubt on one run or several)
- Leans on: record (1.1); rule (3.18); run (4.7); done (4.20)

### 14.29 Nothing is built or generalised ahead of need
- Asks: I can see how to make this general, or how to write my own tool for it. Should I, and where is rework worth its cost?
- Situation: A hundred lines of custom drawing code are written before anyone reads that the library does it with one option. An abstraction is drawn from two cases that turn out to differ in the third.
- Structure: Before building, look at the live state and for the instrument that already exists; a custom one is the last resort. An abstraction waits for the third sighting, a place of variation for the second thing that varies, a decision put off names the count at which it is opened again, and rework goes first where the code both changes often and is complex, since either alone ranks lower.
- Arrives at: none (said in plain words; SS Automation's name is the rule of three, in software refactoring usually credited to Don Roberts in Martin Fowler's Refactoring; the source gives no name)
- Ideas: b14-072, b14-097, b14-115, b14-127, b08-147
- Gaps: none
- Sources: ss-automation/.claude/skills/refacter/SKILL.md:237-239 · ss-automation/.claude/skills/data-visualization/FRAMEWORK-PATTERNS.md:300-307 · ss-automation/.claude/what-if/2025-12-25-reorganize-skills-by-type.md:567 · ss-automation/.claude/skills/refacter/HOTSPOT-ANALYSIS.md:5
- Analogy: none
- State: part: the dictionary's own rule ("nothing is defined ahead of need") and the rule to ask before adding approval or governance machinery are written; no rule covers abstractions in code or home-made tools.
- Links: 14.1, 14.19, 14.28; 10.7 (an act repeated without a name is paid for in full each time), 10.8 (what another already has is rented), 10.25 (ceremony is earned by how long the work lives)
- Leans on: decision (3.7); cost (10.3)

### 14.30 The most a thing could cost is set aside before it is done, and settled after
- Asks: Many calls draw on one limit at the same time. How do I make sure the limit is never passed, when the real cost is known only afterwards?
- Situation: Eight paid calls are launched together. Each checks the month's total, each sees room, and together they pass the cap, because the total shows only what has been paid and launched work is spending that nobody can see.
- Structure: Before the act, the most it could cost is set aside against what is left, and an act whose reservation would pass the limit is not made; afterwards the reservation is settled with the real cost, or released if the act failed before it cost anything. Each reservation, refusal, settlement and release is a row of its own, the limit is one number in one place that nothing overrides while running, and a cost nobody reported is kept as unknown and charged at an estimate, never as nothing.
- Arrives at: none (said in plain words; the pattern's name in Org Brain is reserve then settle; the word for the record is spend reservation, 10.14)
- Ideas: none
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-052.md:17-19 · org-brain/GLOSSARY.md:202-205 · org-brain/knowledge/decisions/CD-057.md:19
- Analogy: none
- State: built: the ledger's `reserve`, `settle` and `release` in `lib/spend-reservation.mjs`, table `spend_reservations` with trigger `spend_reservations_no_change` (`lib/platform-schema.mjs`), and the one number `SPEND_CAP_USD`; tests "the ledger holds reservations within the cap, refuses past it, and settles each once", "the ledger is append-only", "a call that fails before the provider answers releases its reservation", "unknown cost is null, not 0: it is charged at an estimate from tokens, else at the whole reservation" and "the cap is the owner's $40 per calendar month (UTC), one number" (`tests/spend-reservation.test.mjs`).
- Links: read after 14.24; 14.22, 14.31, 14.33; 1.10 (unknown); 4.14 (stop reason: budget exhausted); 10.13 (the cap is checked before the money goes), 10.14 (money promised is already gone)
- Leans on: unknown (1.10); check (2.8); refusal (3.13); done (4.20); estimate (8.6); cost (10.3)

### 14.31 What cannot be told is refused, and the refusal is said
- Asks: My code meets a value it does not know, a missing setting, or a call that did not answer. What should it do?
- Situation: A model has no recorded price, so its call is charged at a guessed dollar. An unknown decision is shown as approved, and a call that failed is read as an empty result, so "nothing is waiting" is reported for days where nothing could be read.
- Structure: There is no default for what nobody named: an action that is not in the catalogue is refused, an empty list of allowed people admits nobody, a model without a price is not called, and a step whose workflow is not known does not start. The refusal is never silent: the error says what is missing and how to supply it, a failed call is reported and never read as empty, and a failure travels by the kind of code it happens in (a step of a flow writes it into the shared state, a helper raises) until it reaches a person.
- Arrives at: none (said in plain words; the word is fail closed, 12.10)
- Ideas: b04-255
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-039.md:13 · org-brain/knowledge/decisions/CD-057.md:19 · org-brain/harness/README.md:80-83 · org-brain/knowledge/lessons/L-105.md:11
- Analogy: none
- State: part: the four refusals are built: an action outside the catalogue (`isAction` in `lib/permissions.mjs`, asked by `mayDecide`), a step nobody is named for ("fail-closed: a step nobody is named for is decided by nobody, the owner included", `tests/member-gate-approvals.test.mjs`), a model with no price ("a model with no price is refused before it is sent: no reservation, no model call, and the error says how to add the price", `tests/spend-reservation.test.mjs`) and a step whose workflow is not known (test beginning "a session that does not know its project's workflow runs nothing", `tests/uiux-workflow-steps.test.mjs`); "a failed call is never read as empty" is a lesson with no check (L-105), and the rule that a failure travels by the kind of code it happens in is in no file of Org Brain.
- Links: read after 14.30; 14.32; 1.10 (a missing record means one of three things); 2.10 (a check that read nothing has not passed); 3.3 (nothing named means nobody may); 5.21 (a fall-back is chosen before the failure); 12.10 (when a check cannot decide, it refuses), 12.11 (a fallback that keeps producing hides the fault)
- Leans on: unknown (1.10); person (1.12); reach (2.10); decision (3.7); refusal (3.13); default (3.14); setting (5.11); step (7.7); value (10.1)

### 14.32 A rule is kept by something outside the instructions
- Asks: I wrote the rule into the AI agent's instructions. Is that enough, and if not, where does the rule go?
- Situation: Decisions sit in files that a phase agent reaches only if it chooses to read them. A read-only rule lives in a prompt, and on the day the prompt is trimmed the AI agent can write.
- Structure: An instruction is the weakest carrier, so the rule is put where the one who acts cannot bend it: in code the model cannot call (only the loop calls the grader), in what the outside service will accept, in what the login is able to do, and in more than one of these at once. What a run needs is given to it at its start by a query the platform controls, the versions given are recorded, and a run that cannot be given them does not start.
- Arrives at: none (said in plain words; the word is mechanism, 12.1)
- Ideas: none
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-040.md:17-21 · org-brain/knowledge/decisions/CD-071.md:17-26 · org-brain/harness/README.md:142-155 · org-brain/docs/agent-architecture/README.md:18
- Analogy: none
- State: part: built in several places: only the loop calls the grader (`tool: false`; test "delegation: the lead can call the Haiku and Sonnet coders; only the loop calls the grader; the ISO SRS offers none", `tests/uiux-workflow-steps.test.mjs`), what the outside service accepts and what the login can do (the three places of CD-040; the limited login of migration `051-guarded-writes`); a run given its decisions at its start by the platform's query, with the versions recorded and no start without them, is built for the step runner only (table `step_run_decisions`; test "a run of the step runner is given the decisions from the database, equal to the packaged files, and the versions are kept", `tests/decisions.test.mjs`): phase agents in their own sandboxes still read packaged files, and platform agents' sessions are not given theirs (CD-071, steps 2 and 4).
- Links: read after 14.31; 14.8, 14.33; 11.24 (a rule that is known does not act by itself); 12.1 (mechanism), 12.2 (a rule is carried in code, in instructions, or nowhere), 12.3 (an instruction binds only where it is loaded), 12.5 (a model may advise; only code refuses), 12.12 (the best guard leaves nothing to guard)
- Leans on: given (0.16); reach (2.10); control (2.12); decision (3.7); rule (3.18); run (4.7); phase agent (7.7); grader (8.10); carrier (12.2)

### 14.33 Every write goes through one named door
- Asks: I need to change production data, post a message, or check a permission. May I do it directly from where I am?
- Situation: A platform agent that knows the database address fixes a row by hand. The fix is right, and nothing records who made it, for whom, or under which rule.
- Structure: Each kind of write has one named door: a command that states its intent, checks that the person it acts for may do it, applies the rules, makes the change and writes the record of the act in one transaction, over a login that can only add. No door takes free SQL and none deletes, direct edits of a file that a command owns are refused, and the same shape serves other effects: one check answers every question of permission, and one module posts every message.
- Arrives at: none (said in plain words; the words are command and guarded write, 5.15)
- Ideas: none
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-059.md:17-21 · org-brain/knowledge/decisions/CD-061.md:19 · org-brain/knowledge/decisions/CD-071.md:23 · org-brain/knowledge/decisions/CD-035.md:24
- Analogy: none
- State: part: a platform agent's writes go through one door, `runCommand` in `lib/commands/index.mjs` (intent, `mayDecide`, rules, effect and acted-for record in one transaction, over the limited login; no command takes SQL or deletes); `scripts/decisions-guard.mjs` refuses direct edits of a decision file; `mayDecide` answers every question of permission (test "no other module decides authority on its own", `tests/authority.test.mjs`); `lib/thread-messages.mjs` posts every Slack message; Slack and the web call no command, and the app still writes through the `DATABASE_URL` login ("Not done yet", `docs/commands.md`), so not each kind of write has its door.
- Links: read after 14.19; 14.19, 14.22, 14.30; 3.5 (control record), 3.6 (acted-for record); 5.15 (a key says who is asking; guarded write); 12.8 (an act that writes its own row can be found afterwards); feeds 15.1 (one kind of question has one route, gap F5)
- Leans on: address (0.9); record (1.1); person (1.12); check (2.8); rule (3.18); platform agent (5.8); message (6.1)

### 14.34 A new rule records first, and old breaches go on a list that only shrinks
- Asks: I am adding a check to a system that already breaks it in forty places. Do I fix all forty first, or switch the check on and stop everyone?
- Situation: A check for owner decisions written in code comments is ready, and the code already has many such comments from before it. As a refusal it would fail every pull request; left off, it would let new ones in.
- Structure: The breaches that exist on the day the check arrives are written into a list, the check fails on anything that is not on the list, and the list may only shrink: an entry that no longer matches fails until it is removed, and so does an entry the main branch does not have. Where even that would stop the work, the check first runs by recording, logging a breach and letting the work start, with what ends that stage written on its own record.
- Arrives at: none (said in plain words; the words are knowledge debt, 12.7, and record mode, 12.27)
- Ideas: b14-102
- Gaps: none
- Sources: org-brain/knowledge/README.md:93 · org-brain/knowledge/decisions/CD-058.md:14-25 · org-brain/GLOSSARY.md:295-298 · org-brain/CLAUDE.md:50
- Analogy: none
- State: built: `scripts/check-knowledge.mjs` with the list `scripts/check-knowledge.baseline.json` (test "owner comments: a new one without a CD id fails, a baselined one passes, the baseline only shrinks", `scripts/check-knowledge.test.mjs`; an entry that no longer matches, or that the main branch's list lacks, fails, `knowledge/README.md`); the same shape in `GRANDFATHERED` of `scripts/check-database-copies.mjs`; record mode is `requireCalibratedGraders` in `lib/grader-gate.mjs`, and what ends it is written on its own record (`retireWhen` of CD-058).
- Links: read after 14.26; 14.13, 14.26; 12.7 (knowledge debt), 12.21 (a rule must reach what was there before it), 12.24 (a count that should reach zero), 12.25 (a deliberate act against a rule is made legal by its record), 12.27 (a rule is switched on in stages)
- Leans on: entry (0.5); record (1.1); check (2.8); decision (3.7); refusal (3.13); rule (3.18); request (4.1); run (4.7)

### 14.35 What cannot be made order-free is changed in isolation and reconciled at landing
- Asks: Two of us must edit the same code this week. Do we take turns, or lock the file?
- Situation: Four AI agents are sent at one working copy because the plan showed four things that could run side by side. They overwrite each other; the last to save keeps its version and the others' work is lost.
- Structure: Each doer works in a copy of its own on one isolated change, built only on what has landed, and nobody waits for a peer; whether two changes clash is worked out at landing from what each read and wrote, and without separate copies the cost of merging grows with the square of the number of doers. A clash is settled by its kind (mechanically where the kind allows, by someone who understands the content where it does not, by trying both versions where it is a matter of taste), and the order of landing decides only who carries the rework, never whose work is kept; the same shape in an interface is to act on the expected answer, reconcile with the real one, and undo on refusal.
- Arrives at: none (said in plain words; Karant's name is optimistic concurrency with semantic reconciliation, borrowed from database concurrency control and from Amazon's Dynamo)
- Ideas: b04-042, b04-043, b04-045, b04-046, b04-047, b04-048, b04-102, b04-154, b04-280
- Gaps: none
- Sources: karant/docs/record/concurrency-vocabulary-2026-0902.md:488-500 · karant/docs/record/concurrency-vocabulary-2026-0902.md:384-390 · karant/docs/record/deltas/chain-merge/d0-strategy.md:14-24 · org-brain/knowledge/decisions/CD-054.md:17
- Analogy: "a Change built atop an unlanded Change is lock-style coupling wearing a branch name" | karant/docs/record/concurrency-vocabulary-2026-0902.md:333-334
- State: part: in Org Brain every change is made on a branch of its own and lands through a pull request whose checks must be green; working out a clash from what each change read and wrote, and a method for each kind of conflict, are not built.
- Links: read after 14.22; 14.9, 14.10, 14.22; 2.21 (two sound readings that disagree are a finding, not a fault); 5.2 (copy); 10.4 (cost to undo); 13.3 (who came first is read from links, never from clock times)
- Leans on: refusal (3.13); doer (4.6); run (4.7); cost (10.3)

### 14.36 Work too big to see across is planned as decisions to make
- Asks: The job is larger than one session can keep in view and I cannot see the way to the end. How do I plan it without pretending that I can?
- Situation: A large migration is cut into twenty build tasks on the first day. By the fifth task an early choice turns out wrong, and the fifteen tasks behind it were pieces of a route that no longer exists.
- Structure: The work is charted as a map of questions whose answer is a decision, taken one at a time until nothing is left to decide before building; the map is an index that points at each decision in its one place and never restates it. Where items depend on each other in a circle no order exists, so one of them is done crudely by hand, outside the process it will set up, and that cut is put to a person as a proposal.
- Arrives at: none (said in plain words; Karant's name for the planning is wayfinding and for the cut the bootstrap cut)
- Ideas: b04-015, b04-017, b04-027
- Gaps: none
- Sources: karant/.claude/skills/wayfinder/SKILL.md:7-23 · karant/.claude/skills/work-graph/sequence.md:55-62 · org-brain/knowledge/decisions/CD-009.md:13
- Analogy: "wrapped in fog: the way from here to the **destination** isn't visible yet" | karant/.claude/skills/wayfinder/SKILL.md:7
- State: part: a project's open questions are kept as obligations of the decision kind, and a step's gate does not open while one is open; planning large platform work as a map of decisions is no rule of Org Brain's.
- Links: read after 14.10; 14.5, 14.10, 14.21, 14.28; 3.7 (decision); 4.5 (obligation), 4.8 (dependency), 4.9 (what can be done now is worked out), 4.11 (plan)
- Leans on: planned (0.13); person (1.12); decision (3.7); proposal (3.8); done (4.20); session (5.8); route (15.1)

## Fates

b14-001 placed 14.12
b14-002 placed 14.12
b14-003 placed 14.19
b14-004 placed 14.19
b14-005 placed 14.6
b14-006 placed 14.17
b14-007 merged b14-033
b14-008 placed 14.28
b14-009 placed 14.28
b14-010 placed 14.22
b14-011 placed 14.16
b14-012 placed 14.10
b14-013 placed 14.11
b14-014 placed 14.4
b14-015 placed 14.4
b14-016 placed 14.27
b14-017 placed 14.27
b14-018 placed 14.27
b14-019 placed 14.21
b14-020 placed 14.22
b14-021 placed 14.21
b14-022 placed 14.6
b14-023 merged b14-034
b14-024 merged b14-036
b14-025 placed 14.13
b14-026 placed 14.13
b14-027 placed 14.6
b14-028 placed 14.5
b14-029 placed 14.14
b14-030 placed 14.14
b14-031 placed 14.14
b14-032 placed 14.12
b14-033 placed 14.13
b14-034 placed 14.13
b14-035 merged b14-033
b14-036 placed 14.13
b14-037 placed 14.15
b14-038 placed 14.28
b14-039 placed 14.19
b14-040 placed 14.1
b14-041 merged b14-046
b14-042 placed 14.2
b14-043 placed 14.9
b14-044 merged b14-043
b14-045 placed 14.1
b14-046 placed 14.4
b14-047 placed 14.4
b14-048 merged b14-047
b14-049 placed 14.4
b14-050 placed 14.2
b14-051 merged b14-052
b14-052 placed 14.2
b14-053 merged b14-047
b14-054 merged b14-047
b14-055 placed 14.4
b14-056 placed 14.17
b14-057 moved 15: finding the files for a task is a route, which the manual carries
b14-058 placed 14.24
b14-059 merged b14-062
b14-060 merged b14-063
b14-061 placed 14.2
b14-062 placed 14.2
b14-063 placed 14.2
b14-064 placed 14.4
b14-065 placed 14.4
b14-066 placed 14.28
b14-067 placed 14.28
b14-068 merged b14-043
b14-069 placed 14.11
b14-070 placed 14.11
b14-071 moved 11: the form of a what-if belongs with reasoning about a change
b14-072 placed 14.29
b14-073 placed 14.25
b14-074 placed 14.25
b14-075 merged b14-118
b14-076 merged b14-118
b14-077 merged b14-062
b14-078 placed 14.5
b14-079 placed 14.5
b14-080 placed 14.17
b14-081 placed 14.1
b14-082 merged b14-047
b14-083 placed 14.21
b14-084 placed 14.21
b14-085 placed 14.2
b14-086 merged b14-055
b14-087 merged b14-047
b14-088 merged b14-081
b14-089 merged b14-055
b14-090 merged b14-055
b14-091 moved 2: reading a cause from the shape of failures is a way of knowing
b14-092 merged b14-097
b14-093 merged b14-098
b14-094 moved 12: choosing inputs on which a check can fail belongs with checks
b14-095 placed 14.9
b14-096 placed 14.9
b14-097 placed 14.29
b14-098 placed 14.20
b14-099 placed 14.23
b14-100 placed 14.23
b14-101 placed 14.23
b14-102 placed 14.34
b14-103 placed 14.26
b14-104 placed 14.15
b14-105 placed 14.10
b14-106 placed 14.4
b14-107 placed 14.13
b14-108 placed 14.17
b14-109 placed 14.17
b14-110 merged b14-045
b14-111 merged b14-043
b14-112 placed 14.20
b14-113 placed 14.11
b14-114 placed 14.5
b14-115 placed 14.29
b14-116 placed 14.25
b14-117 placed 14.25
b14-118 placed 14.24
b14-119 merged b14-080
b14-120 placed 14.4
b14-121 placed 14.1
b14-122 merged b14-098
b14-123 merged b14-097
b14-124 placed 14.15
b14-125 placed 14.15
b14-126 placed 14.5
b14-127 placed 14.29
b14-128 placed 14.28
b14-129 placed 14.28
b14-130 merged b14-116
b14-131 placed 14.25
b14-132 merged b14-118
b14-133 merged b14-118
b14-134 merged b14-058
b14-135 merged b14-062
b14-136 merged b14-061
b14-137 merged b14-061
b14-138 merged b14-063
b14-139 placed 14.4

## Received

b04-015 placed 14.36
b04-017 placed 14.36
b04-027 placed 14.36
b04-028 placed 14.9
b04-042 placed 14.35
b04-043 placed 14.35
b04-045 placed 14.35
b04-046 placed 14.35
b04-047 placed 14.35
b04-048 placed 14.35
b04-059 placed 14.12
b04-076 placed 14.26
b04-077 placed 14.26
b04-102 placed 14.35
b04-113 placed 14.26
b04-126 placed 14.25
b04-154 placed 14.35
b04-159 placed 14.9
b04-175 merged b14-095
b04-176 merged b14-096
b04-177 merged b14-096
b04-186 placed 14.9
b04-200 merged b14-043
b04-237 placed 14.26
b04-249 placed 14.27
b04-255 placed 14.31
b04-271 placed 14.9
b04-278 placed 14.25
b04-280 placed 14.35
b04-283 placed 14.25
b05-075 merged b14-052
b08-147 placed 14.29
b10-059 placed 14.15
b11-006 placed 14.23
b11-035 placed 14.2
b11-040 merged b11-035
b11-070 placed 14.4
b11-081 merged b14-045
b11-090 placed 14.1

## Entries

pattern | new | 14.1 | A named answer to a trouble that comes back, written from more than one dated case, with the settings that mattered and free of any one tool.
anti-pattern | new | 14.2 | A named wrong answer that keeps coming back, written with how to detect it and how to put it right.
backing | new | 14.4 | What entitles a pattern to its place, as one of three grades: a quotable source with evidence that it works, a source without such evidence, or ours alone.
authority pattern | new | 14.7 | One of five named arrangements of who decides, written as a value on the work.
intelligent unit | narrowed | 14.12 | Something called by name that takes work in and hands a deliverable back under a contract the caller can check, with its staffing hidden from the caller.
maturity ladder | new | 14.13 | The ordered rungs by which a capability gains reach: up on evidence that the rung below passed its test, down on a fault, every rung a place to stop.

## Disagreements and doubts

- Words demoted in the second pass (23, from 29 entries to 6). Each is now said in plain words, with the source's name kept in the Arrives-at line for the writer: constraint check, strategy, pattern language, separation of duties, forced diversity, barrier, dispatch-and-continue, assembly line, task force, loop escalation, quality circle, residue, deep module, connascence, share instead of duplicate, CRDT-shaped work, step core, domain pack, snapshot and pointer, parity first, lift then cut, founding instance, rule of three. The test was the owner's: no rule, record or check would treat any of them differently from a word an earlier book already has (independence 2.14, request 6.18, charter 3.29, feedback loop 11.16, seam 5.6, copy 5.2, record 1.1, fingerprint 5.13, parity 9.17, tombstone 13.13 and so on).
- The six kept. Pattern and anti-pattern are kinds of entry in the catalogue, and a check detects the second. Backing is a grade written on each pattern, read by the rule of admission. Authority pattern is a value to be stored on a step. Intelligent unit is already the subject of an Org Brain standard and of code. Maturity ladder is the general form of which 3.30, 12.6, 12.27 and 13.7 are single cases. The weakest of the six is backing: it could be said as "its source and its evidence" if the three grades are never stored.
- Seven sections added in the second pass (14.30 to 14.36), so the book has 36. Five are Org Brain's own build patterns, each resting on a decision record (14.30 to 14.34); two take the working patterns Book 4 sent (14.35, 14.36). Their place in reading order is given in each Links line, because addresses could not be moved.
- Telling twice. 14.30 to 14.34 say as patterns what Books 10 and 12 define as words (spend reservation 10.14, fail closed 12.10, mechanism 12.1, record mode 12.27, knowledge debt 12.7), and 14.33 what Book 5 defines (guarded write, 5.15). I was asked to give them sections. Each one starts from the contributor's trouble, cites the decision record, and points to the word by address; the writer should keep them short and not define anything in them.
- 14.7 and 14.8 now lean on Books 2 and 3 by address: the rule for moving between arrangements is 3.30, the count of approvers is 3.15, the principle that a maker does not judge is 2.14, 3.9 and 4.17. What remains here is the closed list of five arrangements as a stored value (14.7) and the catalogue of borrowed checking arrangements with what each needs when the members are AI agents (14.8).
- One run or several. 14.28 (from Karant) draws a procedure from one real run. Book 15, section 15.18, writes a route from several runs. They are not the same thing (a first procedure, a settled route), but the two sections should say so in the same words.
- "Lift" is used by Book 12 (12.26) for earning a mechanism by a recorded breach. My heading 14.27 uses "lifted out" in the plain sense of moving a rule to a living place. If that is confusing, 14.27's heading should change its verb.
- Poles. The input proposed "the problem that recurs | the answer that worked". I changed it to "the answer that worked before | the case in front of you". A problem and its answer are the two halves of one pattern, not two poles. The pull in the material is elsewhere: every source entry carries "when not to use", Karant's whole catalogue is built on checking a borrowed answer against what it assumed, and the owner's own description is about picking ("maybe these 3 of 5 patterns would apply").
- An opening before the two parts. The owner named two parts. The material also needed five sections (14.1 to 14.5) that say what a pattern is, how it is written, checked, admitted and chosen, because both parts use those words.
- Sections that carry no idea id of their own: 14.3, 14.7, 14.8, 14.18, 14.30, 14.32, 14.33. The first three were written from Karant's catalogue of twelve coordination patterns, whose single ideas other books placed (b02-046 at 2.14, b03-037 at 3.8, b03-038 at 3.1, b09-002 at 9.11, b13-015 at 13.14). The last three were written from Org Brain's decision records.
- How a pattern is admitted: the sources disagree. Karant wants a quotable source and evidence, best with AI agents ("Sounds plausible" is not backing). SS Automation counts its own cases and accepts two as low confidence. Karant's refactor skill draws a procedure from one real run. The outline settles it this way: a procedure may come from one run (14.28); a pattern needs two or more cases or a source (14.1, 14.4).
- Backing of the Part One patterns. Karant's own audit grades several of them partial: separation of duties, four eyes, voting, and quality circles have no evidence with AI agents; master and apprentice is weak; dispatch-and-continue is the owner's own coin. I kept these because each names the failure it prevents and Karant or Org Brain uses the adapted form. The writer should print each pattern's grade. Master and apprentice is left to 13.14 and 3.30; Contract Net and the blackboard, which the owner had set aside undecided, are not here (the blackboard is at 6.23).
- Supervisor with workers. SS Automation lists it as one of four patterns, with status "Implemented". Karant's audit rejects the same thing as a re-label of the chain of command plus fan-out. It is kept as one arrangement inside 14.9, not as a pattern of its own.
- Voting. SS Automation's schema lists vote and consensus among the ways to combine parallel results. Karant: "Never use agent voting as a decision procedure." Org Brain sides with Karant ("Agents agreeing among themselves is for coordination. It never stands in for a person's approval."). 14.9 allows combining for findings; 14.8 bars it for decisions.
- Intelligent unit means two things. In Karant it is anything behind a contract, from a bare prompt to many AI agents, and a script with no model is the smallest one. In Org Brain's standard it is a writer, a different verifier, a rubric and at most three rounds, which Book 4 describes without the name (4.4, 4.17). The entry is marked narrowed and written in the wider sense; the owner should say which sense the dictionary takes.
- Ladders. Karant says the lower rungs of a ladder "are not debt", and Org Brain's lowest grade for a rule is called debt (gap F1; Book 12 raises the same point). Karant also says the five authority patterns are "locations in a design space, not rungs on a ladder", while its catalogue speaks of an "adoption ladder" over the same five. Book 4 sent its own ladder ideas to Book 8 as a measure; 14.13 is where the general form is.
- The ladder of standing behind 14.14 (task force to institution) was, in Karant, a candidate that the owner had not ruled on. The section is marked planned.
- Loops. Karant types loops by the condition each one defends; SS Automation types them by what a try changes. The kinds are now Book 11's (11.16); 14.15 keeps only the rule for moving between kinds.
- Placements of received ideas I am least sure of: b04-280 (act on the expected answer, reconcile, undo) sits in 14.35 as the same shape at the scale of an interface; b04-271 (a limit on work in progress) sits in 14.9 with the other bounds; b08-147 (rework where code is both complex and often changed) sits in 14.29; b11-006 (a model of states that can be clicked through) sits in 14.23.
- Attributions the sources do not give and I could not check: that anti-pattern comes from software engineering writing of the 1990s, that connascence is Meilir Page-Jones's word, and that the rule of three is credited to Don Roberts by Martin Fowler. John Ousterhout, Michael Feathers and Martin Fowler are named in Karant's own text.
- Karant's "design space" (eight dimensions: purpose, work, actors, authority, information, coordination, control, adaptation) has no section. Gap E4 asks that its "local" ruling be reopened. It would be a second way to group Part One, in place of grouping by trouble.
- State lines. Most patterns from Karant and SS Automation are part or planned in Org Brain, and each State line says where the pattern was used. The sections claimed as built without reservation are 14.26 and 14.30 to 14.34.
- Quote checks. Five of my own ideas whose check was not ok were placed after opening the source: b14-040 (lines 396 to 397 of the cited file), b14-083, b14-084 and b14-085 (ss-automation/docs/guides/shared-virtual-environment.md, lines 411, 357 and 288), and b14-102 (org-brain/knowledge/README.md line 93). The four received ideas with no file found (b04-175, b04-176, b04-177, b05-075) are merged into ideas of mine that say the same and have a confirmed place.
- Moves from the first pass that I am unsure of: b14-091 and b14-094 are rules of thumb from two debugging skills; they could as well be out as local.
