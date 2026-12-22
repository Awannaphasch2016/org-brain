# 14. Patterns

- Poles: the answer that worked before | the case in front of you
- Question: When this trouble comes up, which answers have already worked, and which of them fit the case in front of me?
- Opening quote: "Patterns are the pieces; strategy is how you choose the pieces for a situation." | karant/docs/record/gaps.jsonl:268
- After reading: A reader who meets a recurring trouble, between people and AI agents or in building Org Brain, can find the named answers that worked, check each against what it assumes, and choose which to combine, or decide to use none.
- Uses words from: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13
- Parts: Opening, what a pattern is (14.1 to 14.5) · Part One, patterns for organizations: how people and AI agents work together (14.6 to 14.17) · Part Two, patterns in Org Brain's own build (14.18 to 14.29)

## Sections

### 14.1 An answer that worked more than once gets a name
- Asks: I have just solved this, and I think I solved it before. When is that worth more than a note?
- Situation: A deployment is stopped by the same kind of blocker three times in a month, and each time the one on duty works out the way through from nothing. Elsewhere a team copies a working animation detail by detail and never quite matches it.
- Structure: One case is only the documentation of that case. The same answer seen in two or more dated cases (better three) is lifted into a record that names the trouble, the answer and every setting that mattered, free of any one tool, so the next one copies a named whole and not the parts; it sits between the single case and the general principle.
- Arrives at: pattern (new; from SS Automation and Karant; borrowed from Christopher Alexander's pattern language by way of software design patterns)
- Ideas: b14-040, b14-045, b14-081, b14-121
- Gaps: none
- Sources: ss-automation/.claude/commands/abstract.md:911 · ss-automation/.claude/abstractions/decision-2026-01-03-deployment-blocker-resolution.md:396-397 · ss-automation/docs/dslp-architecture.md:505 · ss-automation/.claude/skills/reasoningbank-agentdb/SKILL.md:331
- Analogy: "Patterns port; components do not." | karant/docs/record/ui-shell-scout-2026-0903.md:66
- State: part: Org Brain keeps lessons, standards and skills as knowledge records; no kind of record is a pattern, and this book is the first catalogue.
- Links: 14.2, 14.4; Book 2 (note and knowledge); Book 11 (memory kept at three heights)

### 14.2 A pattern says where it must not be used, and names the wrong answer it replaces
- Asks: The pattern worked there. How do I tell whether it applies here, and how do I recognise the mistake it was written against?
- Situation: A written pattern says only "do this", so it is applied to a small job that needed none. Elsewhere someone who never knew a pattern existed sets up a separate copy beside the shared one and breaks it.
- Structure: Every entry has the same parts: the trouble in the words of the one who has it (that is how the entry is found), the context, what pulls in opposite directions, the answer with its settings and variants, when not to use it, and its neighbours (similar, used together, replaced). The wrong answer that keeps coming back is written the same way, with how to detect it and how to put it right.
- Arrives at: anti-pattern (new; from SS Automation; borrowed from software engineering)
- Ideas: b14-042, b14-050, b14-052, b14-061, b14-062, b14-063, b14-085
- Gaps: none
- Sources: ss-automation/.claude/commands/journal.md:447-528 · ss-automation/.claude/abstractions/architecture-2026-01-02-shared-venv-pattern.md:72-92 · ss-automation/.claude/domain_packs/web-motion/patterns.yaml:297-300 · ss-automation/docs/guides/shared-virtual-environment.md:288
- Analogy: none
- State: planned: Org Brain keeps no pattern entries; the section form of this book (asks, situation, structure, name, links) would be the first use.
- Links: 14.1, 14.3; Book 2 (the register of kinds of unstated assumption, gap C10)

### 14.3 A pattern taken from people is checked against what it assumed about them
- Asks: This arrangement has worked in companies for a century. Why would it fail when some of the members are AI agents?
- Situation: Two AI agents on the same model each approve a payment, and the record shows two signatures. The four-eyes rule looks satisfied, and nothing was checked twice.
- Structure: Each borrowed arrangement rested on facts about people: they want to look good, they tire, their mistakes differ from one another's, skill grows over years, talk is costly. For each pattern the source says which of these break or turn round with AI agents (no wish to look good, no fatigue, the same mistakes when the model is the same, nothing kept between sessions, messages nearly free, a rule known and still not invoked) and gives the adapted form.
- Arrives at: constraint check (new; from Karant; coined there)
- Ideas: none
- Gaps: E4
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:13-38 · karant/docs/record/coordination-patterns-2026-0901.md:148-156 · karant/docs/record/coordination-patterns-2026-0901.md:186-199
- Analogy: "trust is a property of the *cage*, not the member" | karant/docs/record/coordination-patterns-2026-0901.md:38
- State: planned: Org Brain took its arrangements on case by case and has no written check of this kind.
- Links: 14.4, 14.7 to 14.17; Book 0 (a borrowed word keeps its source's definition); Book 2 (two approvals from one model are one view); Book 13 (nothing is carried between sessions unless it is stored)

### 14.4 A pattern earns its place with a source and evidence, or with counted cases of our own
- Asks: Anyone can name a pattern. What entitles one to a place in the catalogue, how sure are we of it, and when does it leave?
- Situation: A catalogue of ten borrowed patterns is audited: one cites a tradition that says the opposite, one is our own invention presented as borrowed, and a third has been written down for a month while nobody followed it.
- Structure: A borrowed pattern needs a source that can be quoted and evidence that it works, best with AI agents; one found in our own work needs counted cases (two is low, three or four medium, five or more high) and stays a hypothesis until it meets a new case. A coinage with neither is kept but marked as ours, a rejected candidate is kept with the test it failed, and a review sorts patterns into done but unwritten, written but unused, and changed, sending the strong ones on to a skill or a rule.
- Arrives at: backing (new; from Karant; coined there as the grades backed, partial and ours-unbacked)
- Ideas: b14-014, b14-015, b14-046, b14-047, b14-049, b14-055, b14-064, b14-065, b14-106, b14-120, b14-139
- Gaps: none
- Sources: karant/docs/record/coordination-patterns-literature-audit-2026-0903.md:6-25 · karant/docs/record/coordination-patterns-literature-audit-2026-0903.md:257-274 · ss-automation/.claude/commands/abstract.md:311-313 · ss-automation/.claude/commands/evolve.md:697-716
- Analogy: "a borrow you cannot quote is a coinage wearing a borrowed name" | karant/docs/record/coordination-patterns-2026-0901.md:15-16
- State: planned: an Org Brain knowledge record carries its sources and, for a rule, a grade; nothing carries backing or a count of cases for a pattern.
- Links: 14.1, 14.3, 14.13; Book 2 (how a note becomes knowledge, gap G7); Book 3 (promoting a lesson into a rule, gap E6); Book 13 (the review of what is written against what is practised)

### 14.5 The patterns are the pieces, and choosing among them is a separate act
- Asks: Three of the five patterns seem to fit my trouble. What decides which to use, and where is the choice written down?
- Situation: A team names its workflow notation after its catalogue and can no longer say "this step uses human-on-exception". Another reaches for a supervisor with workers on a search that three parallel readers would have done.
- Structure: The catalogue names arrangements and their trade-offs and prescribes nothing; a choice is written somewhere else, in the notation of the work, as a value. Choosing is an act of its own: name the kind of trouble first, score the candidates by a declared procedure with a tie-break and not by feel, keep the catalogue small (a variant before a new pattern), and count "use none" among the answers.
- Arrives at: strategy (new; from Karant; an ordinary word narrowed to choosing and combining patterns for a goal). Second word: pattern language (new; from Karant; borrowed from Christopher Alexander and applied to organizations)
- Ideas: b14-028, b14-078, b14-079, b14-114, b14-126
- Gaps: E4
- Sources: karant/docs/record/gaps.jsonl:268 · karant/CONTEXT.md:4172-4187 · karant/docs/adr/0007-borrowed-vocabulary.md:45-49 · ss-automation/docs/dslp-architecture.md:149
- Analogy: "Patterns are the pieces; strategy is how you choose the pieces for a situation" | karant/docs/record/gaps.jsonl:268
- State: part: Org Brain writes one such choice as a value (all approvers, or any one, for each phase); it has no catalogue to choose from and no declared way of choosing.
- Links: 14.6, 14.18; Book 3 (the rule for several approvers); feeds Book 15 (the manual sends a question to its answer)

### 14.6 The purpose of a group decides which patterns it needs
- Asks: I am setting up work that people and AI agents will do together. Where do I start looking?
- Situation: A job that needed only breadth, five readers for five folders, is given voting and double checks and takes three times as long for the same result. The job that committed money was given none.
- Structure: An organization's work is loops within loops, and the loop that repeats predictably is the one worth handing over; a group is then put together for one of three purposes (to cover breadth, to gain confidence, to carry volume), and only confidence calls for checks. This section maps troubles to patterns: who may decide (14.7), who judges the work (14.8), how several work at once (14.9, 14.10, 14.11), how a group is formed and ended (14.12, 14.14), how reach grows (14.13), what to do when it keeps failing (14.15), how the group gets better (14.16) and how a process from outside is taken in (14.17); settling a disagreement is the wider class in which all of them sit.
- Arrives at: none (connecting section)
- Ideas: b14-005, b14-022, b14-027
- Gaps: none
- Sources: karant/docs/record/gaps.jsonl:267 · karant/docs/record/gaps.jsonl:82 · karant/.claude/skills/loop-me/SKILL.md:12 · karant/docs/record/coordination-patterns-2026-0901.md:435-474
- Analogy: "Picturing a life as loops within loops reveals how predictable its activities really are" | karant/.claude/skills/loop-me/SKILL.md:12
- State: planned: no such map exists in Org Brain.
- Links: 14.5; 14.7 to 14.17

### 14.7 Who may decide is a named arrangement, and it moves only on evidence
- Asks: An AI agent does this step well. May it now decide the step too, and how would anyone know that this was chosen and did not just happen?
- Situation: A step has always been approved by a person. One day an AI agent approves it, and the record cannot say whether someone chose that or whether nothing else could be written.
- Structure: Deciding and doing are different powers, and the scarce thing in a mixed group is a person's judgment, so authority is one level deep: a person at the top, kept there by the store and not by instructions. Who decides is one of five named arrangements (a person, always; the one who acts, below a stated bound; the one who acts, with a person for the unusual case; the one who acts, inside a written policy; two parties who must agree), written as a value even when it is the obvious one, starting at the person and moving only on recorded evidence that the person changed nothing.
- Arrives at: authority pattern (new; from Karant; borrowed from management by exception, delegated signing authority, the four-eyes rule and policy-based authorization)
- Ideas: none
- Gaps: E4
- Sources: karant/CONTEXT.md:4153-4170 · karant/docs/record/coordination-patterns-2026-0901.md:42-82 · karant/docs/record/coordination-patterns-2026-0901.md:392-431 · org-brain/knowledge/decisions/CD-045.md:25
- Analogy: "they are locations in a design space, not rungs on a ladder" | karant/CONTEXT.md:4169-4170
- State: part: a gate decided by named people, the all-or-any rule for several approvers, delegate agents acting on a person's grant, and steps marked as decided by a person only are built; which arrangement a step is under is not a stored value, there is no arrangement with a bound, and nothing records the evidence for moving off the person's gate.
- Links: 14.5, 14.8, 14.13; Book 3 (authority, gate, delegate agent; every appeal ends at a person)

### 14.8 The one who made the work does not judge it, and a second judge counts only if it differs
- Asks: The work arrives with a report that says it is good. Whom should I believe, and does a second or third reviewer make me safer?
- Situation: The AI agent that built a feature also writes the account of how well it went. Three reviewers on the same model agree with it, and the fault all four share goes through.
- Structure: The tradition split authorising, doing and recording so that fraud needed collusion; an AI agent has no motive to cheat, but it describes its own work in the flattering direction and shares its blind spots with every copy of itself, so the split has to rest on what each party is able to do and not on what it would dare. A second check adds something only when the two are made to differ (a person and an AI agent, another model, another brief, the result without the maker's reasoning), an empty list of findings means "this check found nothing", and a panel's agreement is a reading for the accountable person and never the decision.
- Arrives at: separation of duties (new; from Karant; borrowed from internal control in accounting, the COSO framework). Second word: forced diversity (new; from Karant; coined there; it governs the family of four eyes, peer review, red team, debate and voting)
- Ideas: none
- Gaps: E4
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:86-127 · karant/docs/record/coordination-patterns-2026-0901.md:131-167 · karant/docs/record/coordination-patterns-2026-0901.md:216-261 · org-brain/docs/agent-architecture/README.md:16-30
- Analogy: "N copies of one model are one voter with N microphones" | karant/docs/record/coordination-patterns-2026-0901.md:240-241
- State: part: a writer and a different verifier with a rubric on every step, graders calibrated before a step may use them, and the rule that agreement among platform agents never stands in for a person's approval are built; nothing requires the second judge to differ in model or brief, and the verifier is given the writer's decision record.
- Links: 14.3, 14.7, 14.12; Book 2 (independence of whoever checks, gap D4); Book 3 (a vote measures and never decides); replaces the anti-patterns self-assessment, pseudo-dual-authorization and pseudo-consensus

### 14.9 Work done side by side declares when to go on and how the results join
- Asks: I have sent the same question to several AI agents. When may the work move on, and what do I do with five answers?
- Situation: Five readers are started and four return. Nothing says whether to go on with four or to fail, and when two of the four disagree the summary quietly takes the first.
- Structure: Four arrangements recur: independent readers whose findings are united, specialised checkers whose verdicts are weighed, a supervisor who splits the work and sends it out in waves, and stages in sequence with parallel work inside each. Each states its barrier (all, any, a majority, a quorum), what happens at the deadline, and how results are combined, with a declared tie-break; in Org Brain a request is one primitive, and direct, announcement, all, quorum and any are settings of it.
- Arrives at: barrier (new; from SS Automation; borrowed from parallel computing)
- Ideas: b14-043, b14-095, b14-096
- Gaps: none
- Sources: ss-automation/.claude/patterns/README.md:19-46 · agent-kernel-mcp/resources/.claude/kernel/schema.yaml:375-399 · agent-kernel-mcp/resources/.claude/kernel/schema.yaml:2185-2201 · org-brain/docs/agent-bus/README.md:278-296
- Analogy: none
- State: part: a request with a rule (all, quorum or any), a deadline and one report back is built on the agent bus; a declared way of combining the answers is not.
- Links: 14.6, 14.8, 14.10, 14.11; Book 4 (stages of parallel work); Book 6 (messages between platform agents); replaces the anti-patterns over-parallelization and ignoring dependencies

### 14.10 Scouts go out while the work goes on, and every return is sorted three ways
- Asks: There is something I do not know that could change the plan. Must the work stop until I find out?
- Situation: The builder stops for a day until the research is in. Or it starts, the research comes back with a better route, and the builder itself weighs the newcomer against the path it has half built, and keeps its own.
- Structure: Finding out and building run in separate lanes so that neither blocks the other; scouts are cheap, so they are sent early, each briefed by the kind of search it is. What is governed is the return: it is absorbed quietly, or sent to a person to pick the path, or weighed by a party independent of both builder and scout, and never by the builder.
- Arrives at: dispatch-and-continue (new; from Karant; coined by the owner, 2026-09-01, on Toyota's set-based design and the military reconnaissance pull)
- Ideas: b14-012, b14-105
- Gaps: none
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:484-516 · karant/docs/outreach/cohort/session-plan.md:232-238
- Analogy: "the main body advances on current best knowledge while scouts range" | karant/docs/record/coordination-patterns-2026-0901.md:488-489
- State: planned: in Karant the first two exits were used (five cases on 2026-09-01) and the independent weighing was never built; Org Brain has no named form of it.
- Links: 14.8, 14.9; Book 4 (work asked for and done); replaces the anti-pattern of the builder judging its own path against the newcomer

### 14.11 A fixed order of stations catches a fault where it was made
- Asks: The final document is wrong and nobody can say which step made it wrong. How should work that passes through many hands be laid out?
- Situation: One AI agent does everything in one breath, or five do it in an order they make up as they go. A mistake in the requirements comes to light three steps later, inside finished code.
- Structure: The order of the stations and the shape of what passes between them are fixed in advance, each station's output is checked against the thing itself before the next one takes it, and the one who acts at a station fills a given frame with stated conditions before and after, inventing neither structure nor strategy. With AI agents keeping to the order comes free and the checking does not, since a reading on the same model misses what the writer missed.
- Arrives at: assembly line (new; from Karant; borrowed from the standard operating procedure of manufacturing as carried to teams of AI agents by MetaGPT, Hong and others, 2023)
- Ideas: b14-013, b14-069, b14-070, b14-113
- Gaps: none
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:563-609 · ss-automation/.claude/templates/registry.yaml:55 · ss-automation/.claude/templates/registry.yaml:351 · ss-automation/.claude/skills/agency-copywriting/SKILL.md:39
- Analogy: "a defect is caught at the station that made it, not three stations downstream wearing the later stations' work" | karant/docs/record/coordination-patterns-2026-0901.md:577-578
- State: part: the product is a fixed line of ten steps, each checked by a script and by a verifier and ending at a person's gate; work shapes with stated conditions before and after, as in SS Automation's templates, are not in Org Brain.
- Links: 14.8, 14.12, 14.23; Book 4 (step, gate); Book 7 (the ten steps of the product)

### 14.12 A group is called by name and keeps its staffing to itself
- Asks: I want to ask for a piece of work without caring whether one AI agent, five, or a script does it. What must the thing I ask have?
- Situation: A caller's request names the three subagents that happen to do the job today. When the job is given to a single pass, or to a larger group, every caller has to change.
- Structure: A unit has a charter, an intake, a deliverable and a lasting memory of its own; it is called by name and judged by a contract the caller can check, and how it is staffed is private and may change. The smallest unit is a script with no model in it, and the pattern is tried first on things that cannot make anything up.
- Arrives at: intelligent unit (narrowed; from Karant; coined by the owner, 2026-08-30; Org Brain's standard already uses the name for a writer, a different verifier, a rubric and a cap on rounds)
- Ideas: b14-001, b14-002, b14-032
- Gaps: none
- Sources: karant/.claude/skills/harness-tips/SKILL.md:101-107 · karant/CONTEXT.md:730-754 · karant/docs/record/gaps.jsonl:526 · org-brain/knowledge/standards/STD-QUA-001.md:12
- Analogy: none
- State: part: every step of the product is built as an Intelligent Unit in Org Brain's sense, in code; the wider sense (a charter, an intake, a memory, staffing hidden from the caller, a unit with no model) is written nowhere in Org Brain.
- Links: 14.8, 14.14, 14.19; Book 3 (charter); Book 4 (unit of work, step)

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
- Links: 14.4, 14.7, 14.14, 14.26; Book 3 (a rule must reach as widely as those it governs); Book 12 (removing a risk beats relying on care; what carries a rule, gap F1); replaces the anti-pattern unearned climb

### 14.14 A new group starts as a task force and ends unless it earns its place
- Asks: A big job needs a group of AI agents, not one. How long should the group exist, and how far should I trust it on its first day?
- Situation: A group put together for one launch is still running months later and is trusted like a department, though nobody ever looked at who is in it or checked what it produced.
- Structure: A group is chartered for one purpose and ends when the purpose is met; staying is earned on recorded evidence of continued need, up a ladder of standing, which is a different axis from how the group is built (improvised, written procedure, declared line). Because a new group is not yet trusted, it announces its composition before it works: how many, which roles, what each does.
- Arrives at: task force (new; from Karant; borrowed from government, where a task force or commission is chartered for one purpose and then dissolved)
- Ideas: b14-029, b14-030, b14-031
- Gaps: none
- Sources: karant/docs/record/gaps.jsonl:204 · karant/docs/record/gaps.jsonl:249 · karant/docs/record/gaps.jsonl:362 · karant/docs/record/standing-unit-ladder-2026-0906.md:14-30
- Analogy: "a TASK FORCE/COMMISSION is chartered ad hoc for one purpose, sunsets when done, or on evidence of continued need INSTITUTIONALIZES into a department" | karant/docs/record/gaps.jsonl:204
- State: planned: Org Brain has lasting, named platform agents and a run crew that exists for one run; it has no group with a charter, an announced composition and an end by default. In Karant the ladder of standing is itself a candidate that its owner had not yet ruled on.
- Links: 14.12, 14.13; Book 3 (standing as a gauge of trust; the life of something permitted to act, gap E3)

### 14.15 The same failure a second time changes the kind of try
- Asks: I have tried three fixes and the error is the same. Do I try a fourth?
- Situation: A timeout is attacked with caching, then a faster query, then more memory. Each attempt changes how the thing is done, and none asks whether the thirty-second limit is itself the wrong assumption.
- Structure: Tries differ by what they change: the execution, the assumption, the path, the keeping in step with a changed world, or the way of learning itself; the same outcome after a different execution is the signal to move to another kind, and each procedure says which kind of loop it runs. Attempts are bounded and the fallbacks are agreed before live work, so that when they are used up the stall is named and handed to a person as the next step.
- Arrives at: loop escalation (new; from SS Automation; borrowed from Argyris and Schön's single-, double- and triple-loop learning, 1978)
- Ideas: b14-037, b14-104, b14-124, b14-125
- Gaps: G4
- Sources: ss-automation/docs/FEEDBACK_LOOP_TAXONOMY.md:19-74 · karant/docs/record/loop-engineering-alignment-2026-0916.md:19-27 · karant/docs/outreach/cohort/session-plan.md:202-212 · org-brain/knowledge/lessons/L-111.md:17-18
- Analogy: "Same `/trace` output repeatedly (zero gradient)" | ss-automation/docs/FEEDBACK_LOOP_TAXONOMY.md:463
- State: part: a cap of three rounds in a unit, and two attempts followed by a plain notice to the person, are built; no rule changes the kind of response when the same failure returns, and the stop reasons for a stalled or oscillating run are planned.
- Links: 14.11, 14.16; Book 4 (stop reason); Book 11 (the five kinds of trying again, gap G4)

### 14.16 The one nearest the fault writes it down at once, and a person decides what changes
- Asks: The same friction keeps slowing the work and everyone who meets it works round it. How does the group get better without a meeting?
- Situation: An AI agent trips on a missing tool, finds a way round and finishes. The next session trips on the same thing, because nothing was written and nothing asked for it to be.
- Structure: The one closest to a fault is the cheapest detector of it and must not need authority to change the process, so it records the fault in one line at the moment of contact and may propose, and a person adopts. With AI agents the danger is a rule to record that is known and not invoked, so the capture has to be made mechanical.
- Arrives at: quality circle (narrowed; from Karant; borrowed from Kaoru Ishikawa's quality-control circles, with the meeting replaced by a ledger)
- Ideas: b14-011
- Gaps: none
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:310-347 · karant/docs/record/coordination-patterns-literature-audit-2026-0903.md:123 · org-brain/knowledge/decisions/CD-014.md:13
- Analogy: "Replace the meeting with the ledger." | karant/docs/record/coordination-patterns-2026-0901.md:333
- State: part: lessons proposed when a project closes and promoted only by the owner are built; recording a fault at the moment it is met rests on instructions, with one mechanical case (a blocked read of an old transcript is logged as a tool gap).
- Links: 14.3, 14.4, 14.15; Book 3 (promoting a lesson); Book 13 (craft lives in what is stored and not in the member)

### 14.17 A process from outside is named in its own words before it is fitted to ours
- Asks: A customer already has a way of doing this. How do I bring it onto our model without bending it, or our model, to make it fit?
- Situation: An outside sales process is mapped onto a line of eleven stations and every station is found to be filled. The mapping looks complete, cannot be wrong, and so says nothing.
- Structure: First the thing is described as it is (what exists, how it looks, how the parts relate, how it responds) and its steps are listed in its own words; only then does the model's own law place them, and what was observed is raised to a named pattern before anything is built. Whatever does not fit is recorded as a finding (a defect, a question for its owner, a strain on the model) and is never worked round.
- Arrives at: residue (new; from Karant; coined there)
- Ideas: b14-006, b14-056, b14-080, b14-108, b14-109
- Gaps: none
- Sources: karant/.claude/skills/map-workflow/SKILL.md:34-80 · karant/docs/record/speed-to-lead-mapping-2026-0907.md:206-281 · ss-automation/.claude/commands/extract-structure.md:53-58 · ss-automation/docs/dslp-architecture.md:532
- Analogy: "Mapping before naming smuggles the model into the observation." | karant/.claude/skills/map-workflow/SKILL.md:51
- State: planned
- Links: 14.5, 14.11, 14.24; Book 2 (a claim that cannot be wrong says nothing); Book 9 (raising a made thing to its specification)

### 14.18 A contributor starts from the trouble, not from the code
- Asks: I want to add something to Org Brain. Which of its habits must I keep to, and where are they written?
- Situation: A new contributor adds a second way to write a decision file, a second copy of a list, and a table whose rows are edited in place. Each works, and each breaks something the build relied on without saying so.
- Structure: This section maps a contributor's troubles to patterns: where new behaviour goes (14.19, 14.20), keeping copies from disagreeing (14.21, 14.23), many writers at once (14.22), what varies and what stays (14.24), changing what is in use (14.25, 14.26), removing things (14.27), turning one run into a procedure (14.28) and whether to build at all (14.29). It also points to build patterns whose words earlier books define: records added and never edited, and unknown as a value of every closed list (Book 1); one command as the only door for a write (Books 3 and 5); reserving a cost before spending and settling after (Book 10); refusing when in doubt and guarding in more than one place (Book 12).
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: org-brain/GLOSSARY.md:83-91 · org-brain/GLOSSARY.md:202-205 · org-brain/knowledge/decisions/CD-040.md:17-21 · org-brain/knowledge/standards/STD-SEC-002.md:12
- Analogy: none
- State: planned: the patterns it points to in earlier books are built; the map itself is written nowhere.
- Links: 14.5; 14.19 to 14.29; Books 1, 3, 5, 10 and 12

### 14.19 Much behaviour sits behind a small interface
- Asks: I am adding a feature. Do I write a new module, widen an old one, or put another layer between two?
- Situation: A change to how a message is delivered has to be made in six callers, because each grew its own way in. Elsewhere a "flexible" layer, added for a second implementation that never came, is passed through by every call and helps none.
- Structure: A module earns its place when much behaviour sits behind little that a caller must know, and the test is to imagine it deleted: if the complexity vanishes it was a pass-through, and if it comes back in every caller it was earning its keep. A place where behaviour can be swapped is real only when two things already vary across it, and one function with one field to tell its callers apart can serve many triggers.
- Arrives at: deep module (new; from Karant; borrowed from John Ousterhout, with depth read as what a caller gains and not as a ratio of lines; the seam is Michael Feathers's word)
- Ideas: b14-003, b14-004, b14-039
- Gaps: none
- Sources: karant/.claude/skills/codebase-design/SKILL.md:8-65 · karant/.claude/skills/codebase-design/DEEPENING.md:17-32 · karant/infra/lambda-cron/README.md:3 · org-brain/docs/agent-bus/README.md:271
- Analogy: "an agent that grows its own way in is the colleague who bypasses the team's interface" | karant/CLAUDE.md:362-363
- State: part: Org Brain has cases of it (one database function, `deliver`, behind every way of publishing; one command door for a write); the words and the deletion test are in none of its rules.
- Links: 14.12, 14.20, 14.29; Book 5 (seam; what depends on what); feeds Book 15 (one named door for each kind of task, gap F5)

### 14.20 The further apart two parts are, the weaker the tie between them may be
- Asks: These two pieces of code have to agree on something. Is that a problem?
- Situation: Two services in different repositories must each call the other in a set order and with matching values. Nothing fails until one of them is deployed alone.
- Structure: Ties between parts have grades, from agreeing on a name (weak, and visible in the text) to agreeing on order or on values while running (strong, and invisible), and three things decide the damage: how strong the tie is, how far apart the parts are, and how many share it. A strong tie is fine inside one boundary and is weakened as the distance grows.
- Arrives at: connascence (new; from SS Automation; borrowed from software design, where the word is Meilir Page-Jones's; the source gives no name)
- Ideas: b14-098, b14-112
- Gaps: none
- Sources: ss-automation/.claude/skills/refacter/SKILL.md:286-294 · ss-automation/.claude/journals/architecture/2025-12-24-connascence-as-unified-coupling-framework-boundary-principles-and-cohesion-coupling-resolution.md:63 · agent-kernel-mcp/resources/.claude/skills/refacter/SKILL.md:273
- Analogy: none
- State: planned
- Links: 14.19, 14.21; Book 0 (the tie that no interface removes: the receiver must understand what the sender meant, gap A20)

### 14.21 One real copy, and everything else points at it
- Asks: The same list, price or setting is needed in four places. Do I copy it?
- Situation: A count is written in the schema, in the code and in a paragraph of the specification. A check compares the first two; the paragraph goes on saying "six" for three weeks after the truth became ten.
- Structure: Two copies of one thing can disagree, and two holders of one address with different values is a fault with a name and a theory of its own; so there is one real copy, the rest point at it or are generated from it, and any copy that must remain is covered by a check. A copy in prose that no check covers is where the disagreement will show.
- Arrives at: share instead of duplicate (new; from SS Automation)
- Ideas: b14-019, b14-021, b14-083, b14-084
- Gaps: none
- Sources: ss-automation/docs/guides/shared-virtual-environment.md:357-411 · karant/docs/record/deltas/workflow-vocabulary/RAISE.md:262-269 · karant/docs/record/gaps.jsonl:99 · org-brain/GLOSSARY.md:207-210
- Analogy: "two holders of the same address with different values" | karant/docs/record/gaps.jsonl:99
- State: part: a model's price has one copy, the company's name lives in one file, generated files are never edited by hand, and the closed lists of status words are generated for the interface; prose that repeats a count or a list is covered by no check.
- Links: 14.19, 14.23, 14.27; Book 1 (a projection is worked out and never kept by hand); Book 2 (comparing two copies with each other compares neither with the source); replaces the anti-pattern of a separate copy made without knowing the pattern

### 14.22 Work shaped so that order does not matter needs no coordination
- Asks: Several platform agents write to the same place at once. Do they need locks, turns or a meeting?
- Situation: Two AI agents with separate sets of files to write still collide: one reads a file the other is writing, and reports that the tree moved underneath it.
- Structure: Separate write sets do not prevent a race, because reading what another writes is one. Where a class of work can be shaped so that any order of arrival gives the same result (add and never edit; one file for each record; keys that cannot clash), nothing is left to resolve and the cost of coordinating disappears; edits to code cannot be shaped this way.
- Arrives at: CRDT-shaped work (new; from Karant; borrowed from distributed systems, the conflict-free replicated data type of Shapiro, Preguiça, Baquero and Zawirski, 2011)
- Ideas: b14-010, b14-020
- Gaps: none
- Sources: karant/docs/record/concurrency-vocabulary-2026-0902.md:219-250 · karant/docs/record/gaps.jsonl:79 · org-brain/GLOSSARY.md:275-277
- Analogy: "the tree moved underneath me" | karant/docs/record/gaps.jsonl:79
- State: part: Org Brain's records are added and never rewritten (knowledge records, acted-for records, and each reservation, refusal and settlement as a row of its own); this is not stated anywhere as a way to remove coordination, and work on code is still coordinated by branches and reviews.
- Links: 14.9, 14.21; Book 1 (what was written stays written); Book 10 (what coordination takes)

### 14.23 Every member of a family has the same core, written once
- Asks: I am adding an eleventh step, or the same workflow in a second interface. What has to be the same as the others?
- Situation: A workflow runs in a chat app and is rebuilt for the web. The web version lets a person approve in a state where the chat version refuses, because the rules lived in the first interface's buttons.
- Structure: Every step has the same seven core states, with extras numbered after them, and the model of states and moves is written once and reused by id in each interface, which adapts only what a person sees. Each move says what triggers it, who may make it, its guards, its effects and where it goes on failure, and is one of three kinds: valid, failure, or prohibited (a move the workflow must refuse).
- Arrives at: step core (new; from Org Brain)
- Ideas: b14-099, b14-100, b14-101
- Gaps: none
- Sources: org-brain/docs/state-transitions/iso-slack-state-transitions.md:3-12
- Analogy: none
- State: part: declared in prose and in a JSON file for the product's workflows; the platform's own status lists say which values exist and not which moves are legal.
- Links: 14.11, 14.21; Book 1 (status; which moves are legal, gap S3); Book 7 (the steps of the product)

### 14.24 What varies goes into a pack, and the pipeline does not change
- Asks: We do this for one field today and will do it for five. What do I build once, and what for each field?
- Situation: Each new field gets its own copy of the generator, with the field's rules written into the code. By the fifth copy the first has drifted, and one fix has to be made five times.
- Structure: A fixed pipeline takes a request down through named levels (intent, meaning, pattern, technology, the made thing), each of which can be read and changed, and it knows nothing of any field. Everything a field brings (its schema, its patterns, its mappings to technology, its generators) is declared in a pack beside the pipeline, so that adding a field changes nothing in it.
- Arrives at: domain pack (new; from SS Automation)
- Ideas: b14-058, b14-118
- Gaps: none
- Sources: ss-automation/.claude/domain_packs/README.md:13 · ss-automation/docs/dslp-architecture.md:58 · ss-automation/.claude/skills/dslp-core/instructions.md:348 · ss-automation/dslp_report.txt:21-44
- Analogy: none
- State: part: Org Brain keeps what varies apart in several places (an organization's brand; knowledge records chosen by audience and phase; each phase agent's registered instructions and skills); it has no single pipeline with packs.
- Links: 14.2, 14.17, 14.19; Book 9 (lowering a request in named steps)

### 14.25 A new version is tested where nobody sees it, and then one pointer moves
- Asks: I must put a change in front of users. How do I test exactly what they will get, and how do I take it back in a moment?
- Situation: The version tested before release is rebuilt for production, and the rebuilt copy differs. Or a bad release needs a full new deployment to undo while users watch errors.
- Structure: There are three parts: a working copy that changes, numbered snapshots that never change, and a named pointer that users follow. The thing is built once, the same snapshot is tested behind a second pointer, the users' pointer moves in one step only after the check passes (or by stages, with a stated threshold that reverses it by itself), and going back is moving the pointer.
- Arrives at: snapshot and pointer (new; coined for what SS Automation calls version and alias and its decision record calls artifact promotion)
- Ideas: b14-073, b14-074, b14-116, b14-117, b14-131
- Gaps: none
- Sources: ss-automation/.claude/skills/deployment/SKILL.md:100-109 · ss-automation/docs/adr/009-artifact-promotion-over-per-env-builds.md:92 · ss-automation/docs/adr/010-two-cloudfront-distributions-per-environment.md:206 · ss-automation/.claude/skills/deployment/ZERO_DOWNTIME.md:326
- Analogy: none
- State: planned: used in SS Automation; in Org Brain a merge to the main branch deploys production directly.
- Links: 14.21, 14.26; Book 1 (where a pointer points now is a projection); Book 5 (what everything runs on)

### 14.26 A move is made in steps, each shown equal before the next
- Asks: I must move live data, or bring in a new rule, while everything keeps running. How do I do it without a day on which things are half one way and half the other?
- Situation: Decisions kept in files are to live in the database. A single switch would leave every phase agent reading from a place that nobody has compared with the old one.
- Structure: The new place is filled beside the old one and a test shows that it gives every reader exactly what the old one gave; only then do readers move, then writers, and then the old way is closed. A new rule comes in the same way: it first records breaches without refusing, and old breaches go on a list that may only shrink.
- Arrives at: parity first (new; from Org Brain and Karant; Karant composed it from characterization tests (Michael Feathers), branch by abstraction, and the parallel run (Martin Fowler))
- Ideas: b14-102, b14-103
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-071.md:19-24 · org-brain/knowledge/README.md:93 · org-brain/knowledge/decisions/CD-058.md:17 · karant/docs/adr/0005-parity-first-dsl-adoption.md:15-37
- Analogy: none
- State: built
- Links: 14.13, 14.25, 14.27; Book 2 (sameness on a declared list of observations, gap D10); Book 12 (a check that records before it refuses; the list that only shrinks; exceptions counted, gap F3)

### 14.27 What still binds is lifted out before the dead text is cut
- Asks: This old code and this old document describe a machine that no longer exists. May I just delete them?
- Situation: Ten unused translation keys sit beside the live ones, and the next contributor, seeing ten siblings, adds an eleventh that also does nothing. A specification of some nine hundred lines for a removed machine still contains two rules that are in force.
- Structure: Dead look-alikes teach the next person to copy them, so they are removed; but first the rules inside them that still bind are lifted into a living place, and two stale things that depend on each other go together or not at all. Deleting something that others import is a decision put to a person with the evidence, not a change for them to come across.
- Arrives at: lift, then cut (new; coined from Karant's wording)
- Ideas: b14-016, b14-017, b14-018
- Gaps: none
- Sources: karant/docs/record/deltas/workflow-vocabulary/RAISE.md:251-261 · karant/docs/record/deltas/register-audit/PROPOSAL.md:268-274 · karant/docs/record/deltas/register-audit/PROPOSAL.md:311-317
- Analogy: "a superseded vocabulary, not a spare one" | karant/docs/record/deltas/workflow-vocabulary/RAISE.md:251
- State: part: Org Brain retires a rule by a new decision record when the rule's written retirement trigger is met, and a record is superseded, never rewritten; there is no stated habit for removing dead code or dead text.
- Links: 14.21, 14.26; Book 1 (a record is never removed: this pattern is for rules, procedures and code); Book 3 (retirement trigger)

### 14.28 A procedure is drawn from one real run, and keeps that run beside it
- Asks: I have just done something hard for the first time and it worked. How do I make it repeatable without inventing a method I never used?
- Situation: A procedure for splitting a large file is designed at a desk, reads well and fails on first use. Another is written the day after a real split of 1,609 lines into 23 modules, and every rule in it has that run behind it.
- Structure: The procedure is the generalisation of one real run, false starts included: the instance (its ids, counts and transcripts) stays in the dated record, the shape moves into the procedure, each tie to one place is replaced by a named blank, and the stations are named so that a later machine is a transcription and not a redesign. When a second case arrives, the narrow procedure becomes one instance of a wider one and the first case stays as its example.
- Arrives at: founding instance (new; from Karant; coined there)
- Ideas: b14-008, b14-009, b14-038, b14-066, b14-067, b14-128, b14-129
- Gaps: none
- Sources: karant/.claude/skills/refactor/SKILL.md:8-14 · karant/scripts/guards/REFACTOR-LOG.md:10-24 · karant/.claude/skills/shelve/SKILL.md:24-28 · ss-automation/.claude/evolution/2026-01-09-generalization-complete.md:81
- Analogy: "where a rule names a scar, the scar is that run's unless another is dated" | karant/.claude/skills/refactor/SKILL.md:12-13
- State: part: an Org Brain lesson names the dated incident behind its rule, and its skills are written procedures; no rule says that a procedure must come from a real run or keep that run beside it.
- Links: 14.1, 14.4, 14.11; Book 2 (note and knowledge); Book 13 (what was lived through)

### 14.29 Nothing is built or generalised ahead of need
- Asks: I can see how to make this general, or how to write my own tool for it. Should I?
- Situation: A hundred lines of custom drawing code are written before anyone reads that the library does it with one option. An abstraction is drawn from two cases that turn out to differ in the third.
- Structure: Before building, look at the live state and for the instrument that already exists; a custom one is the last resort. An abstraction waits for the third sighting, a place of variation for the second thing that varies, and a decision put off names the count at which it is opened again.
- Arrives at: rule of three (new; from SS Automation; borrowed from software refactoring, where it is usually credited to Don Roberts in Martin Fowler's Refactoring; the source gives no name)
- Ideas: b14-072, b14-097, b14-115, b14-127
- Gaps: none
- Sources: ss-automation/.claude/skills/refacter/SKILL.md:237-239 · ss-automation/.claude/skills/data-visualization/FRAMEWORK-PATTERNS.md:300-307 · ss-automation/.claude/what-if/2025-12-25-reorganize-skills-by-type.md:567 · karant/.claude/skills/codebase-design/SKILL.md:65
- Analogy: none
- State: part: the dictionary's own rule ("nothing is defined ahead of need") and the rule to ask before adding approval or governance machinery are written; no rule covers abstractions in code or home-made tools.
- Links: 14.1, 14.19, 14.28; Book 10 (what building takes)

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
b14-102 placed 14.26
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

## Entries

pattern | new | 14.1 | A named answer to a trouble that comes back, written from more than one dated case, with the settings that mattered and free of any one tool.
anti-pattern | new | 14.2 | A named wrong answer that keeps coming back, written with how to detect it and how to put it right.
constraint check | new | 14.3 | The check of a borrowed pattern against what its source took for granted about its members, saying which of those things break or turn round with AI agents.
backing | new | 14.4 | What entitles a pattern to its place: a source that can be quoted with evidence that it works, or counted cases of our own; a pattern with neither is marked as ours.
strategy | new | 14.5 | The act of choosing and combining patterns for one goal and its limits; "use none" is one of its answers.
pattern language | new | 14.5 | The catalogue of named patterns that a choice is made from; never the notation the choice is written in.
authority pattern | new | 14.7 | One of five named arrangements of who decides, written as a value on the work and moved only on recorded evidence.
separation of duties | new | 14.8 | The arrangement in which the one who made a piece of work can neither judge it nor record that it was accepted.
forced diversity | new | 14.8 | The condition under which a second judge counts: the two are made to differ in kind, model, brief or what they are shown.
barrier | new | 14.9 | The declared point at which work done side by side may go on: when all, any, a majority or a stated number have finished, or the deadline has come.
dispatch-and-continue | new | 14.10 | Sending scouts while the main work goes on, with every return absorbed, sent to a person, or weighed by a party independent of both.
assembly line | new | 14.11 | A fixed order of stations with a fixed shape for what passes between them, each output checked before the next station takes it.
intelligent unit | narrowed | 14.12 | Something called by name that takes work in and hands a deliverable back under a contract the caller can check, with its staffing hidden from the caller.
maturity ladder | new | 14.13 | The ordered rungs by which a capability gains reach: up on evidence that the rung below passed its test, down on a fault, every rung a place to stop.
task force | new | 14.14 | A group chartered for one purpose that announces its composition first and ends when the purpose is met, unless it earns a lasting place.
loop escalation | new | 14.15 | Moving to another kind of try when a different execution gives the same failure, and to a person when the agreed tries are used up.
quality circle | narrowed | 14.16 | The arrangement in which the one nearest a fault records it at once and may propose, and a person decides what is adopted.
residue | new | 14.17 | What is left over when a process from outside is fitted to our model, recorded as findings and never worked round.
deep module | new | 14.19 | A part of the build with much behaviour behind little that a caller must know; deleting it would bring the complexity back in every caller.
connascence | new | 14.20 | The tie between two parts that must change together, graded by strength, by distance and by how many share it.
share instead of duplicate | new | 14.21 | Keeping one real copy of a thing and having every other place point at it or be generated from it.
CRDT-shaped work | new | 14.22 | A class of work shaped so that any order of arrival gives the same result, which therefore needs no coordination.
step core | new | 14.23 | The states and moves that every step has in common, written once and reused by id wherever the step appears.
domain pack | new | 14.24 | The declared knowledge of one field, kept beside a pipeline that knows no field, so that adding a field changes nothing in the pipeline.
snapshot and pointer | new | 14.25 | A release made by testing an unchanging snapshot out of sight and then moving the one pointer users follow; undone by moving it back.
parity first | new | 14.26 | Making a move in steps, in which the new place is shown to give exactly what the old one gave before anything relies on it.
lift, then cut | new | 14.27 | Removing dead code or text only after the rules in it that still bind have been moved to a living place, and removing things that depend on each other together.
founding instance | new | 14.28 | The one real run from which a procedure was drawn, kept beside the procedure as its dated example.
rule of three | new | 14.29 | Waiting for the third sighting before drawing an abstraction, and looking for what already exists before building.

## Disagreements and doubts

- Poles. The input proposed "the problem that recurs | the answer that worked". I changed it to "the answer that worked before | the case in front of you". A problem and its answer are the two halves of one pattern, not two poles. The pull in the material is elsewhere: every source entry carries "when not to use", Karant's whole catalogue is built on checking a borrowed answer against what it assumed, and the owner's own description is about picking ("maybe these 3 of 5 patterns would apply"). If he prefers the first pair, nothing else in the outline changes.
- An opening before the two parts. The owner named two parts. The material also needed five sections (14.1 to 14.5) that say what a pattern is, how it is written, checked, admitted and chosen, because both parts use those words. I kept them outside the two parts.
- Number of sections. 29 is at the top of the allowed range for 139 ideas. It follows from the form he asked for (one pattern, or a small family, in each section). If it must shrink, the least harmful merges are 14.12 with 14.14 (unit and task force), 14.19 with 14.20 (deep module and connascence), and 14.23 into 14.21 (step core as a case of one real copy).
- Are pattern names dictionary entries? The outline lists 29. The owner's rule for the dictionary is fewest words, furthest apart. The other reading is that this book is itself the catalogue and only pattern, anti-pattern, constraint check, backing, strategy and pattern language enter the dictionary. He should rule.
- Four sections carry no idea id (14.3, 14.7, 14.8, 14.18). Karant's catalogue of twelve coordination patterns reached this book only as a reader's note and as gap E4; its individual ideas were dealt to other books (b02-046 two approvals from one model, b03-037 voting never decides, b03-038 every appeal ends at a person, b09-002 every pattern reduces to four declarations, b13-015 nothing is learned across sessions). I read the catalogue itself and wrote the sections from it. Those books should keep the principle and this book the pattern, or the same thing is told twice.
- How a pattern is admitted: the sources disagree. Karant wants a quotable source and evidence, best with AI agents ("Sounds plausible" is not backing). SS Automation counts its own cases and accepts two as low confidence. Karant's refactor skill draws a procedure from one real run, and one SS Automation review graduates a pattern after it "recurred" once. The outline settles it this way: a procedure may come from one run (14.28); a pattern needs two or more cases or a source (14.1, 14.4).
- Backing of the Part One patterns. Karant's own audit grades several of them partial: separation of duties, four eyes, voting, and quality circles have no evidence with AI agents; master and apprentice is weak; dispatch-and-continue is the owner's own coin. The task's rule was to keep a pattern only if a source shows it was used and worked, or names the failure it prevents. I kept these because each names the failure it prevents and Karant or Org Brain uses the adapted form. The writer should print each pattern's grade. I left master and apprentice to Book 13, and left out Contract Net and the blackboard, which the owner had set aside undecided.
- Supervisor with workers. SS Automation lists it as one of four patterns, with status "Implemented". Karant's audit rejects the same thing as a re-label of the chain of command plus fan-out. I kept it as one arrangement inside 14.9, not as a pattern of its own.
- Voting. SS Automation's schema lists vote and consensus among the ways to combine parallel results. Karant: "Never use agent voting as a decision procedure." Org Brain sides with Karant ("Agents agreeing among themselves is for coordination. It never stands in for a person's approval."). 14.9 allows combining for findings; 14.8 bars it for decisions.
- Intelligent unit means two things. In Karant it is anything behind a contract, from a bare prompt to many AI agents, and a script with no model is the smallest one. In Org Brain's standard it is a writer, a different verifier, a rubric and at most three rounds. Book 4's input describes Org Brain's sense without the name (b04-203, b04-218). Which book defines the word, and in which sense, needs a ruling; I marked it narrowed and wrote the wider sense.
- Ladders. Karant says the lower rungs of a ladder "are not debt", and Org Brain's lowest grade for a rule is called debt (gap F1 has this). Karant also says the five authority patterns are "locations in a design space, not rungs on a ladder", while its catalogue speaks of an "adoption ladder" over the same five. 14.7 avoids the word ladder for that reason.
- The ladder of standing behind 14.14 (task force to institution) was, in Karant, a candidate that the owner had not ruled on, and the name of the looser kind of group ("clan") was open. The section is marked planned.
- Loops. Karant types loops by the condition each one defends; SS Automation types them by what a try changes and by who triggers it. Gap G4 gives the five kinds of trying again to Book 11 "only if he rules them in". 14.15 uses only the rule for switching kind; if Book 11 drops the five kinds, 14.15 has to carry them.
- Names I coined or lifted, for his ruling: "snapshot and pointer" (the sources say alias, version and artifact promotion; I avoided "promotion" because Org Brain uses promote for a lesson becoming a rule), "lift, then cut", "CRDT-shaped work" (the source's adjective), "loop escalation" (the source's phrase), "forced diversity" (the source's phrase), "step core" (a reader's phrase for Org Brain's "same core").
- Attributions the sources do not give and I could not check: that anti-pattern comes from software engineering writing of the 1990s, that connascence is Meilir Page-Jones's word, and that the rule of three is credited to Don Roberts by Martin Fowler. John Ousterhout and Michael Feathers are named in Karant's own text.
- Part Two and the patterns Org Brain already has. The patterns most its own (reserve then settle, refuse when in doubt, guard in more than one place, a check that records before it refuses, the list that only shrinks, one command door, unknown in every closed list) are carried by Books 1, 3, 5, 10 and 12, so 14.18 only points to them. If Part Two is meant to stand alone for a contributor, each needs a short pattern section here, about five more.
- Karant's "design space" (eight dimensions: purpose, work, actors, authority, information, coordination, control, adaptation) has no section. Gap E4 asks that its "local" ruling be reopened. It would be a second way to group Part One, in place of grouping by trouble; I did not use it because the owner asked for grouping by problem.
- One pattern I saw and could not place under an id: "push right" in Karant's loop-me skill (do as much as possible before the person is asked, so they are asked once, late, with everything prepared). It belongs beside 14.7 and no idea in my input carries it.
- State lines. Most patterns are part or planned in Org Brain. The evidence that a pattern worked comes from Karant or SS Automation, and each State line says where. Only 14.26 is claimed as built without a reservation.
- Quote checks. I placed five ideas whose check was not ok after opening the source: b14-040 (found at lines 396 to 397 of the cited file), b14-083, b14-084 and b14-085 (found in ss-automation/docs/guides/shared-virtual-environment.md at lines 411, 357 and 288), and b14-102 (found at org-brain/knowledge/README.md line 93). b14-136 is merged because only the first half of its quote exists in the cited file.
- Moves I am unsure of: b14-091 and b14-094 are rules of thumb from two debugging skills; they could as well be out as local.
