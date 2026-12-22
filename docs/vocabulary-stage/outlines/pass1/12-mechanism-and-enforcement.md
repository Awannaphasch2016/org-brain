# 12. Mechanism and enforcement

- Poles: the rule as written | what makes it hold
- Question: When a rule has been written down, what makes it hold, and how would anyone know that it does?
- Opening quote: "Stating a rule does not install it" | karant/docs/record/bending-semantic-space.md:178
- After reading: A reader can take any rule and say where it is carried, what happens to someone who breaks it, when its check fires and when that check was last seen to fail, and can decide what to build next so that the rule holds without anyone remembering it.
- Uses words from: 1, 2, 3, 4, 5, 10, 11
- Parts: I. A rule and what carries it (12.1 to 12.5) · II. What happens to a breach (12.6 to 12.13) · III. Trusting a check (12.14 to 12.18) · IV. When a check acts (12.19 to 12.21) · V. Gates and stops (12.22 to 12.23) · VI. Keeping rules alive (12.24 to 12.28)

## Sections

### 12.1 Knowing a rule is not applying it
- Asks: Why does a rule that everyone can recite still get broken?
- Situation: In Karant a rule said that a piece of launched work must not die together with whoever launched it. It had stood in the rule file for three days and was quoted in an argument the same afternoon; it was then broken twice in three hours, and 21 transcripts were lost. Nobody had forgotten it: launching the work looked like "go read this", never like the case the rule was about.
- Structure: A rule fails by not being recognised as applying, and a louder or better-worded rule cannot repair that. The cure is something that stands in the path of the act and works whether or not the one who acts sees the rule's case; doing a thing unasked needs more of it than doing the same thing when asked. Wording such as "you always must" in an instruction is the sign that the logic belongs in something that runs.
- Arrives at: mechanism (existing; from Org Brain)
- Ideas: b12-001, b12-098, b12-141, b12-165
- Gaps: F2
- Sources: karant/.claude/skills/launch/SKILL.md:14-26; karant/docs/record/bending-semantic-space.md:178-198; karant/CONTEXT.md:3167-3175; org-brain/GLOSSARY.md:285-288
- Analogy: "Fencing produces a sign nobody reads; paving produces a mechanism that fires without being recognised as applying." | karant/CONTEXT.md:2113-2114
- State: part: mechanisms are built for some rules (hooks, commands, the tests that knowledge records name); the premise is stated nowhere in Org Brain, and books and the manual arriving as checks is planned
- Links: Book 11 (knowledge that is held and not active); 12.2; 12.4; 12.26

### 12.2 A rule is carried in code, in instructions, or nowhere
- Asks: Where, outside the sentence that states it, does this rule live?
- Situation: In SS Automation a written principle said every function must run in one named time zone. A new function was deployed without the setting. The tests passed, the deployment succeeded, and the rule was simply not active there: the rule file, the code and the description of the infrastructure were three files that nothing forced to agree.
- Structure: A rule's text and the place that runs the work are separate things, and the rule binds only if something in the running place carries it. There are three answers to "where is it carried": code or database, instructions, or nowhere. The rule's record names what carries it and each of those files cites the rule back, so that a check fails when either end is missing; a rule can also declare what it needs from its surroundings and a test can fail when that is absent.
- Arrives at: carrier (new; from Karant)
- Ideas: b12-064, b12-065, b12-123, b12-159, b12-180
- Gaps: F1
- Sources: ss-automation/.claude/abstractions/failure_mode-2026-01-02-missing-deployment-flags.md:153; ss-automation/docs/guides/infrastructure-application-contract.md:528; org-brain/knowledge/README.md:79-93 (b12-154's words are on line 81); karant/CONTEXT.md:1484-1487
- Analogy: "a standing rule with no check is a record wearing a rule's clothes" | karant/CONTEXT.md:2970-2971
- State: part: the mechanism field and the citation both ways are built and checked by `scripts/check-knowledge.mjs`; a carrier line with three values is planned (today's grade mixes it with what happens to a breach)
- Links: Book 1 (record); Book 3 (rule); 12.1; 12.6; 12.28

### 12.3 An instruction binds only where it is loaded
- Asks: When the carrier is instruction text, in which sessions is the rule in force at all?
- Situation: A tool printed, above its numbers, the sentence "Counting strings is how the last wrong answer was produced." A second model read the line, counted the strings, and reported the count as the answer. In the same project a file that bound every question put to a person had been referenced by nothing that loads, and was broken the same day by a writer who had quoted it hours before.
- Structure: An instruction carries a rule only in a session that loads it, and only for a model that honours it. So for each instruction text there is a stated moment at which it enters (always, when invoked by a person, when picked up by the model, by registration in a list), and whether it arrives is measured: a planted word that was unknown before, a control file, repeats; or the file is removed and the difference in behaviour is read. A thing that exists and works is still not in force if it was never entered in the list that routes to it.
- Arrives at: in force (new; from Karant; borrowed from legal doctrine: promulgation, the making known of a law to those it binds)
- Ideas: b12-021, b12-040, b12-072, b12-104, b12-118, b12-167, b12-175, b12-187
- Gaps: none (H1 of the merged list belongs here though it names no book)
- Sources: karant/CONTEXT.md:2929-2945; karant/docs/record/second-engine-transposition-2026-0914.md:92-100; karant/docs/record/canary-runs.jsonl:2; ss-automation/docs/diagrams/prompt-injection-flow.md:184-216
- Analogy: "a citizen is expected to go and look, and ignorance is no defence. An agent does not go and look." | karant/CONTEXT.md:2936-2937
- State: part: loading is built (the session-start hook, the registry of a step's instructions and skills); no rule record says where it is loaded and no planted-word test exists here: planned
- Links: Book 3 (if it defines promulgation, this section uses that word); Book 11; 12.2; 12.4; 12.14

### 12.4 A hook puts the mechanism in the path of the act
- Asks: How is a rule made to act at the moment of the act, without being remembered?
- Situation: SS Automation wanted an AI agent to follow a short protocol on every turn. Five trials with the instruction file alone did not get it followed; with a small piece of code that the runtime calls before every turn, it was. In Org Brain a platform agent that tries to edit a decision file directly is refused before the edit happens, whatever it remembers of the rule.
- Structure: A hook is code that the runtime itself calls at a named moment of a session: at its start, before a tool is used, when a turn ends. It fires whether or not the one who acts sees that a rule applies. It has limits that must be stated: it fires only in the ways of running that call it (the instruction file loads in every way of running, a hook does not), a second runtime ignores it, and a broken hook must never become a broken session.
- Arrives at: hook (new; from Org Brain; borrowed from software engineering: a point at which a program calls code registered with it)
- Ideas: b12-053, b12-139, b12-140
- Gaps: F2
- Sources: agent-kernel-mcp/resources/.claude/skills/mcp-integration/SKILL.md:105-113, 196; karant/scripts/hooks/README.md:1-8, 139-143; org-brain/.claude/settings.json:8-75; org-brain/CLAUDE.md:29
- Analogy: none
- State: built
- Links: Book 5 (the runtime a session runs in); 12.1; 12.3; 12.18; 12.26

### 12.5 A model may advise; only code refuses
- Asks: Which part of a piece of work may be left to a model, and which must be code?
- Situation: A review loop was meant to stop when the reviewers were satisfied, but their comments were prose and nothing could read "satisfied" from prose, so the loop could not be stopped by them. Elsewhere a model asked to write a report with figures wrote plausible figures; the repair was that the model writes a placeholder and code fills in the exact number afterwards.
- Structure: Code owns the order of steps, the retries and the acceptance; the model is a bounded part inside it, used where judgment is needed. What can be computed is computed and not asked for, a known invocation is written down and not rediscovered on each run, and a condition can stop a loop only if a machine can read it as a score or as pass or fail. Checks run in a fixed order (a check a script runs, then a second model, then a person), and a failed check returns to the builder by the same way as a report does.
- Arrives at: deterministic check (new; from Org Brain)
- Ideas: b12-061, b12-069, b12-149, b12-161, b12-164, b12-168, b12-169, b12-170, b12-202
- Gaps: none
- Sources: org-brain/docs/agent-architecture/README.md:24, 73 (b12-149 corrected: the words are on these two lines); karant/docs/record/typesafe-smart-software-recon-2026-0920.md:273; karant/docs/record/pr-review-rent-recon-2026-0915.md:11; ss-automation/docs/ONBOARDING_PROMPT_ENGINEER.md:297
- Analogy: "an **adviser, not a bouncer**" | karant/docs/record/scouting-aie-talks-2026-0917.md:79
- State: built
- Links: Book 2 (check, grader, verdict); Book 4 (unit of work, run); 12.2; 12.10; 12.22

### 12.6 What happens to a breach is written on the rule, and an unwritten answer means habit
- Asks: How strongly is this rule held, and how would I know without reading the code?
- Situation: Of Org Brain's 36 graded rules, 30 say "tested". One of them is refused by the database, one is an `if` that another route skips, and one has a test that has never been seen to fail; the one word cannot tell them apart. In Karant a tool that passed its own ten trials was listed at the top grade while nothing ran it, until an audit wrote: "a grade is a property of the wiring, not of the tool".
- Structure: Karant grades what holds a rule on four rungs: habitual (only convention), evidential (the act leaves a row, so a breach can be found afterwards), gradient (the wrong path stays possible and becomes uphill), structural (the wrong path is refused by code). Org Brain's four words answer another question, where the rule is carried, and neither list contains the other. So the two are parted: the carrier (12.2), and one list of five results of a breach, worst to best: nothing; findable afterwards; made costly; refused when checked; cannot be written. The result is recorded for each rule, never assumed to improve, and a rule with none recorded stands at "nothing".
- Arrives at: grade (narrowed; from Karant; tradition: Aristotle's potentiality and actuality, where the top rung is a thing "having its end within itself")
- Ideas: b12-041, b12-084
- Gaps: F1
- Sources: karant/CONTEXT.md:2067-2106; karant/docs/agents/routes.md:8-28, 47-48; org-brain/GLOSSARY.md:290-293; karant/docs/record/session-regression-audit-2026-0921.md:336-344
- Analogy: "an acorn becomes an oak with nobody building anything. Ours never happens on its own." | karant/CONTEXT.md:2081-2083
- State: part: a grade of four words (tested, coded, prompted, debt) is built and checked on 36 records; the list of five is agreed among three platform agents and not yet ruled by the owner: planned
- Links: 12.2; 12.7 to 12.12 (one section for each result); 12.14; 12.28

### 12.7 A warning holds nothing
- Asks: What is the bottom of the list, and is being there a fault?
- Situation: A retired command was left runnable with a warning that it should no longer be used; it went on being used. A guard that printed advice and then let the work through was obeyed by the model it was written for and ignored by a second one. A failure logged as a warning changed no status, raised no alarm, and nobody looked.
- Structure: Convention and a printed warning leave the breach possible, cheap and unrecorded: that is the result "nothing". Being there is not a fault in itself. Karant says prose is an earlier stage of the same thing and that the defect is staying there; what is a fault is hiding it. So a rule that nothing carries is declared as such on its record, and the declared ones stand on a list that may only get shorter.
- Arrives at: knowledge debt (narrowed; from Org Brain)
- Ideas: b12-037, b12-113, b12-158, b12-198
- Gaps: F1
- Sources: karant/CONTEXT.md:2084-2095; org-brain/GLOSSARY.md:295-298; karant/docs/record/gaps.jsonl:536; ss-automation/.claude/validations/2026-01-05-pdf-generation-fallback-removal.md:146
- Analogy: "a habitual rule is OPERATING expenditure — CLAUDE.md is ~64KB loaded every session, paid per turn whether or not the rule fires — while a structural one is CAPITAL, paid once and nothing until called" | karant/CONTEXT.md:2092-2094
- State: part: knowledge debt, the `debt` value and the list that only shrinks are built; "nothing" as a recorded result of a breach is planned
- Links: Book 10 (a cost paid on every turn against a cost paid once); 12.6; 12.18; 12.24; 12.26

### 12.8 An act that writes its own row can be found afterwards
- Asks: If the breach cannot be stopped, how is it at least found?
- Situation: A pull request that should be merged only from its card is merged with GitHub's own button. Nothing in Org Brain can prevent that, because the setting belongs to GitHub and to the owner. The card reports that it happened and says what to do. In another case a deployment ran old code for days, and what showed it was a marker that the new version writes and that was absent from the log.
- Structure: Where each act writes one row as it is done, a second party can check the act without asking the one who did it. Whether a breach is found depends on plain things: at what level it is logged, where the log is written and what survives a failure there, whether the check reports which input it read, and whether the act was a committed declaration or something typed at a command line that leaves nothing. Where prevention is someone else's setting, the fallback is to detect, report and say what to do.
- Arrives at: none (connecting section)
- Ideas: b12-025, b12-034, b12-117, b12-136, b12-137, b12-157, b12-172, b12-176
- Gaps: F1
- Sources: karant/docs/record/desk-verification-2026-0921.md:348; org-brain/knowledge/standards/STD-GOV-008.md:12; agent-kernel-mcp/resources/.claude/skills/error-investigation/SKILL.md:159; agent-kernel-mcp/resources/.claude/principles/core-principles.md:44
- Analogy: none
- State: built
- Links: Book 1 (record); Book 3 (the record of an act done for someone); 12.6; 12.27

### 12.9 The right path is made the cheapest one
- Asks: What can be done when the wrong path cannot be closed?
- Situation: A command removes a working copy of the code. Where unmerged work would be lost it asks, and the answer if the person only presses Enter is no; where nothing is lost the answer is yes. In Karant, permission to wipe a test database was once a setting that stayed switched on; it became a flag given with each command, "so wiping a database stays a decision rather than an ambient setting".
- Structure: The wrong path stays open but costs a flag and a sentence, and the path taken when nobody chooses is the safe one. Karant calls this rung gradient and says most of what gets built lands on it. It is weaker than a refusal and it decays: when the uphill path becomes convenient again, nothing is left but habit. Rehearsal modes that show what would be sent, removal in steps that can be undone, and a command that states what it will never do belong here.
- Arrives at: safe default (new; from Karant; adjacent tradition: choice architecture, Thaler and Sunstein)
- Ideas: b12-016, b12-048, b12-129, b12-190, b12-200, b12-201
- Gaps: F1
- Sources: karant/CONTEXT.md:2095-2101, 2110-2130; karant/CLAUDE.md:1120; ss-automation/.claude/commands/wt-remove.md:157, 235 (b12-088 corrected: the two prompts are on these lines); ss-automation/docs/guides/timezone-discipline.md:81 (b12-129 corrected)
- Analogy: "the moment the uphill path becomes convenient again, a gradient is habitual wearing a slope" | karant/CONTEXT.md:2100-2101
- State: planned (Karant's and SS Automation's practice; no Org Brain rule is recorded at this result)
- Links: Book 11 (the route actually taken); 12.6; 12.10; 12.12

### 12.10 When a check cannot decide, it refuses
- Asks: What does a refusing check do when it does not know?
- Situation: Before Org Brain acts on a decision it writes the record of who decided. One day that record cannot be written. The act is refused, the caller is told that nothing was done, and nothing was. In SS Automation a secret needed by one feature was missing; the program started, ran for hours, and failed at the first use of the feature.
- Structure: A refusal is decided in advance for the unknown case: an unknown value or an authority that cannot be reached means no; what a program needs is checked when it starts, and a step checks that what it depends on is there and not empty before it runs; a step that half succeeds undoes its first half. Required and optional are told apart, and each optional thing says what is lost without it. A refusal says where the fault is and what fixes it. One limit: a guard that refuses merely because it could not look, where looking is often impossible, gets routed around, so it reports unknown.
- Arrives at: fail closed (new; from Org Brain; borrowed from safety and security engineering)
- Ideas: b12-015, b12-055, b12-090, b12-114, b12-122, b12-134, b12-145, b12-204, b12-208
- Gaps: F1
- Sources: org-brain/docs/agent-delegation.md:74; karant/CLAUDE.md:1120-1130; karant/docs/spec/SPRINTS.md:2355; agent-kernel-mcp/resources/.claude/skills/code-review/SKILL.md:91 (b12-134 corrected)
- Analogy: "gets routed around, which is how an interlock dies" | karant/CLAUDE.md:1129
- State: built
- Links: Book 2 (unknown; the reach of a check); Book 4 (refusal); 12.6; 12.11; 12.20

### 12.11 A fallback that keeps producing hides the fault
- Asks: Why is carrying on quietly worse than stopping?
- Situation: A report generator could not get its input and fell back to an older path. It went on producing reports, and they were wrong. The source's judgment: wrong reports are worse than no reports, because one is corrupted data and the other only an outage. In a second case a required setting was missing, a default took its place, and the system looked as if it worked.
- Structure: A fallback turns a missing thing into a system that appears to work, and "nothing" returned on failure spreads the silence to every step after it. So a failed call is an error and never an answer, and there is no fallback where one would hide a fault. The kind of error decides the response: a mistake in the setup lasts and stops loudly; a passing fault of an outside system may be tried again. Failures that give no error are listed one by one as rules. Stand-in data inside working code is registered in one place, announced at start, and carries a reason and an owner.
- Arrives at: silent fallback (new; from SS Automation)
- Ideas: b12-049, b12-058, b12-066, b12-112, b12-135, b12-143, b12-146, b12-188, b12-189, b12-193, b12-196, b12-197, b12-199
- Gaps: none
- Sources: ss-automation/.claude/validations/2026-01-05-pdf-generation-fallback-removal.md:83, 263-264; ss-automation/.claude/abstractions/failure_mode-2026-01-02-missing-deployment-flags.md:80; org-brain/docs/commands.md:10; agent-kernel-mcp/resources/.claude/skills/code-review/SKILL.md:124 (b12-135 corrected)
- Analogy: none
- State: part: built for commands (a command never falls back to the owner's login) and for a value nobody recognised (shown as unknown, never as success); not stated as a general rule
- Links: Book 1 (status includes unknown); Book 5; 12.10; 12.17

### 12.12 The best guard leaves nothing to guard
- Asks: Can a breach be made impossible instead of being caught?
- Situation: In Karant a card that had been answered kept its buttons, and a guard intercepted each late tap and refused it. The repair was to remove the buttons. In Org Brain a platform agent that wants to delete a row finds no command that deletes and no command that takes SQL: nothing is refused, because nothing can be asked.
- Structure: Karant's second ladder grades how an error is prevented, worst to best: warn, check and refuse, unrepresentable; a guard where the third is possible counts as a lapse. The top is reached by absence: listing what may be read and never subtracting what may not, a mode that cannot write because the write path is not there, a limit carried by the data and not by a switch, a step that cannot be finished without the safe act, a repeated act that is not written twice. With AI agents this matters more: a control works because the second act cannot be done, not through fear of being caught.
- Arrives at: poka-yoke (new; from Karant; borrowed from Shigeo Shingo, Toyota: mistake-proofing; in software, Minsky's "make illegal states unrepresentable")
- Ideas: b12-003, b12-008, b12-013, b12-014, b12-018, b12-022, b12-033, b12-056, b12-062, b12-106, b12-127, b12-144, b12-147, b12-152, b12-166
- Gaps: F1
- Sources: karant/CONTEXT.md:2740-2764; karant/docs/record/coordination-patterns-2026-0901.md:100-109; org-brain/docs/commands.md:3-12; org-brain/harness/README.md:155
- Analogy: "a bad solution has a large intersection with the problem-space; a good one reshapes the landscape until the intersection is EMPTY" | karant/CONTEXT.md:2743-2744
- State: built
- Links: Book 3 (who may do what); Book 5; 12.6; 12.10; 12.13

### 12.13 Two copies of a rule are two rules
- Asks: What happens to a rule that is written in two places?
- Situation: A list of AI workers kept by hand says "Total agents: 39" on its fourth line and "total_agents: 32" further down, and neither matches the workers it lists. In Karant a block of text that carried five guards was retyped by hand into a second file, and all five were gone.
- Structure: A rule copied by hand becomes two rules the first time one copy is edited. The strongest answer is one copy, imported and never restated, or a check that takes its expected values from the thing it guards. Where a second copy cannot be avoided it is produced by a script and tied to its source: a hash shows it is intact, a compare shows it is current, and where one policy lives in two layers a check must show both give the same answer on the same row. A sync from the source is automatic only when it destroys nothing.
- Arrives at: none (connecting section)
- Ideas: b12-030, b12-032, b12-057, b12-068, b12-150, b12-160, b12-163, b12-203
- Gaps: none
- Sources: karant/docs/spec/SPRINTS.md:2764; ss-automation/.claude/agents/registry.yaml:4, 653 (b12-068 corrected: the two counts are on these lines); org-brain/docs/letters/w1-1-ui-vocabulary.md:50-54; karant/docs/record/issue-18-diagnosis.md:236
- Analogy: "a hand-synced view is a stored belief wearing a screen" | karant/CONTEXT.md:2041-2042
- State: part: built for the vocabulary file shared by the two repositories (hash and compare) and for generated files; hand-typed copies elsewhere are not checked
- Links: Book 1 (projection); 12.12; 12.17

### 12.14 A check never seen failing is not a check
- Asks: Why should a green result be believed?
- Situation: In Karant an instrument was made inert on purpose and run three times; it returned success three times, "unanimous and wrong". In SS Automation a test ran against systems that were already deployed and passed, because those systems already held the right settings; the fault it was written for, a setting missing from the definition, could never make it fail.
- Structure: A check earns trust only by being watched refusing a fault that was planted on purpose: break the thing, see the check go red, restore it. That event has a date, and the date goes on the rule's record written by the run itself, never typed; a rule with no such run has no date and says so. The same holds for a judge of work, which must fail a bad example that reads well, and every real miss is kept as a permanent test. Where a fault is found, the check that would have caught it is made first and the repair second.
- Arrives at: planted breach (new; from Karant, whose word is canary)
- Ideas: b12-006, b12-007, b12-011, b12-120, b12-162
- Gaps: D2, F1
- Sources: karant/CONTEXT.md:1467-1473, 1524-1530; karant/CLAUDE.md:784-792; ss-automation/docs/guides/cross-boundary-contract-testing.md:441; org-brain/GLOSSARY.md:113-121
- Analogy: "break it on purpose, see red, restore" | karant/CONTEXT.md:1468-1469
- State: part: built for graders (a grader is calibrated on work with one planted defect, and a changed grader must be calibrated again); for checks it was done once by hand (18 planted defects in milestone 0); the date written by a run is planned
- Links: Book 2 (calibrate, known verdict); 12.6; 12.15; 12.28

### 12.15 A check that refuses everything passes every refusal test
- Asks: Is one planted breach enough?
- Situation: A set of tests for a permission rule held only cases that must be refused. A rule that denies everybody would have passed all of them. Karant's repair was a pair: a person whose rank was lowered is refused, and the same invitation works again once their rank is restored, "because either half alone passes an always-refuse implementation".
- Structure: A check is shown to work by two cases together: one it must catch and one it must spare. Every rule carries both, with no exemption for old rules, and each check is kept as a small record with a passing example and a failing example and the reason. The sparing case is to a check what the control is to an experiment.
- Arrives at: control case (new; from Karant; borrowed from experimental method: the control)
- Ideas: b12-005, b12-010, b12-046, b12-179
- Gaps: D2
- Sources: karant/CLAUDE.md:645-655; karant/.claude/skills/unslop/references/maintenance.md:44; karant/docs/spec/FACTORY.md:637; ss-automation/.claude/skills/agency-copywriting/validation/consistency-rules.yaml:36
- Analogy: none
- State: part: built for graders (good work, the same work with one planted defect, and trick cases); planned for checks
- Links: Book 2; 12.14; 12.18

### 12.16 A check must touch the thing it is about
- Asks: What did the check actually look at?
- Situation: Karant's test suite for its desk reported 115 of 115 passed at the moment the desk's only room had ceased to exist. Someone then counted: of the 115 checks, none looked at anything live, and 53 were patterns matched against the suite's own source. Another check was right about its rule and pointed at the files that used to hold the definition.
- Structure: Checks are of three kinds by what they touch: pure (no outside thing), behavioural and rolled back (a real thing, with the effect undone), and live. A live check refuses, and does not pass, when it cannot reach its subject. A check points at the current definition and not at the files that once held it, and a test counts its own side effects before and after, so that cleaning up is itself checked.
- Arrives at: live check (new; from Karant)
- Ideas: b12-012, b12-023, b12-060
- Gaps: none
- Sources: karant/CLAUDE.md:980-990; karant/docs/record/deltas/workflow-vocabulary/RAISE.md:299; karant/docs/spec/SPRINTS.md:3832; karant/docs/record/session-regression-audit-2026-0921.md:345-348
- Analogy: none
- State: planned (Org Brain's checks are not sorted by what they touch)
- Links: Book 2 (reading is not running; the reach of a check); 12.14; 12.17

### 12.17 A step that reports a check it does not do is worse than no step
- Asks: Where does this mechanism stop holding, and does it say so?
- Situation: A capture tool was given input it could not parse. It stored nothing and reported success, twice. In SS Automation an interface accepted a value that it never kept, so its callers believed the value was stored. On Org Brain's own message bus the fencing stops an out-of-date session that uses the bus command, "not someone writing SQL by hand", and the document says so.
- Structure: A mechanism that claims more than it does makes its readers stop looking, which is worse than having none. So no check is offered for a boundary that nothing underneath supports; a weak check may stay if it is labelled weak; of two checks for one fact the weaker is deleted; and a rule's record says plainly when code holds only part of it and what carries the rest. A check defends a rule only on the routes that pass through it, so the rule is placed at the lowest point every caller must cross, and what a check of one kind cannot catch is named and given its own.
- Arrives at: empty check (new; from coined, after Karant's "a station that verifies nothing")
- Ideas: b12-002, b12-009, b12-028, b12-029, b12-035, b12-047, b12-050, b12-148, b12-151, b12-156, b12-191, b12-192
- Gaps: none
- Sources: karant/CLAUDE.md:234-236; org-brain/docs/agent-bus/README.md:228 (b12-151 corrected); org-brain/knowledge/standards/STD-GOV-007.md:14; ss-automation/.claude/validations/2026-01-03-why-pdf-schema-bug-not-prevented.md:618
- Analogy: "a permission check here would enforce a boundary that does not exist while implying one that does" | karant/.claude/commands/revive.md:62
- State: part: two standards say "Enforced partly in code" and name the rest, the bus document states its limit, and every change of data by a command passes one fixed sequence; no general rule requires a mechanism to state where it stops
- Links: Book 2 (a grade claims no more than was shown; reach); Book 4 (the route a piece of work takes); 12.6; 12.16

### 12.18 A check that speaks when nothing is wrong gets switched off
- Asks: Why not check everything, everywhere, every time?
- Situation: A check fired 122 times, almost all of them wrongly, and people learned to click through it. A warning shown on every run for a month "is read as scenery". A check over free prose, with no fixed grammar to read, either missed the breach or cried wolf.
- Structure: A signal is worth something only when it is rare and right. A check that fails the correct way of working, or one that people have learned to overrule, is worse than none; so rules are kept narrow on purpose, silence is the resting state, and a search for a forbidden string is steadier than a search for an expected order. The check is itself measured: was everything found, how many false alarms, how many misses.
- Arrives at: nag (new; from Karant)
- Ideas: b12-017, b12-024, b12-027, b12-044, b12-051, b12-052, b12-173
- Gaps: none
- Sources: karant/scripts/hooks/README.md:122-128; karant/docs/spec/SPRINTS.md:3165; karant/docs/record/deltas/workflow-vocabulary/RAISE.md:391; ss-automation/.claude/checklists/drift-review.md:198
- Analogy: "it is read as scenery" | karant/docs/record/lessons.md:497
- State: part: Org Brain's vocabulary check reads only the lines a change adds and skips words it cannot judge; no check is measured for false alarms
- Links: Book 2; 12.7; 12.14; 12.26

### 12.19 A check fires at a change, on a clock from outside, or not at all
- Asks: When does the check run, and who makes it run?
- Situation: Org Brain's dictionary check prints its counts, and nothing runs it. In Karant a guard against touching the production database was armed only once someone set a value, and nobody had: "a safety check whose activation depends on a future human action is not armed, it is scheduled".
- Structure: A check fires in one of two ways. At a change, it is woken by the act it guards and kills the kind of breach that can be named. On a clock from outside the thing checked, it runs whether or not anything happened and kills the kinds nobody named, by making every silence run out. A rule whose check has neither is unguarded, and its record says "neither" in so many words. One condition may be checked at several moments (on the plan before the act, during it, at start-up, on the result after), each catching what the earlier one missed; the guard watches the condition that can be observed, not a value someone must remember to set.
- Arrives at: firing (new; from coined, for Karant's two "gate types", transition and cadence; the reason is borrowed from signal processing: an observer coupled to the emitter or running free)
- Ideas: b12-038, b12-043, b12-115, b12-128, b12-182, b12-206, b12-207
- Gaps: F4
- Sources: karant/docs/loops/INVARIANTS.md:19-24; karant/CONTEXT.md:1368-1390; karant/docs/record/lessons.md:512-521; ss-automation/docs/guides/speculative-pruning.md:239 (b12-128 corrected)
- Analogy: "it is scheduled — and nothing is holding the calendar" | karant/docs/record/lessons.md:519-520
- State: part: checks that fire at a change are built (the checks a pull request must pass, the hooks); no rule record says when its check fires, and nothing runs the dictionary check: planned
- Links: Book 5 (what runs what); 12.4; 12.20; 12.28

### 12.20 The checker must not share fate with the checked
- Asks: What happens to the check when the thing it checks goes down?
- Situation: A monitor watched a worker and sent its alarm through the same machine the worker ran on. When the machine died, the worker stopped and so did the alarm, and the silence read as health. Karant's later rule: the path an alarm travels must be better tested than the thing it guards, and an alarm about a death never has one channel only.
- Structure: A check that dies with what it checks reports nothing at the moment it matters. So the check runs somewhere that does not fall with its subject, the person who must notice is counted as one of the parts of the loop, and a watcher may fail quietly so that it never breaks what it watches. SS Automation adds a demand that pulls the other way: the part that keeps the rules in step with practice must count itself among the things it checks, and must survive a change to itself. Both hold; the first is about falling together, the second about what the check covers.
- Arrives at: shared fate (new; from Karant)
- Ideas: b12-019, b12-020, b12-077, b12-078, b12-126
- Gaps: F4
- Sources: karant/docs/loops/INVARIANTS.md:19-24; karant/CONTEXT.md:1385-1388; karant/docs/record/capability-trials.jsonl:9; ss-automation/.claude/commands/evolve.md:405, 446
- Analogy: "a board nobody reads is a loop that silently opens" | karant/docs/loops/dispatcher.md:40
- State: planned (no Org Brain rule record says whether its check falls with what it checks)
- Links: Book 2 (independence of the one who checks, stated for each kind); Book 5; 12.19; 12.24

### 12.21 A rule must reach what was there before it and survive what changes after
- Asks: Does the rule hold for things made before it existed, and after the thing it guards is rebuilt?
- Situation: A new function was made by copying an old one. The copy carried the old settings and lacked every requirement added since the original was made. Later a safeguard that lived in one layer was lost when that layer was restructured; nobody had decided to drop it.
- Structure: A rule has a date, and the world on both sides of that date escapes it. Before: a new rule is applied to everything that already exists, new things come from a template that carries all current rules, and a rule is not switched on before the existing material can satisfy it. After: the rule that limits a capability ships in the same change as the capability; adding a legal value is safe while removing one silently leaves stored values the rule no longer covers; a stand-in carries a check that goes red the day the real thing arrives; and a practice that has stopped is marked as dropped on purpose or not.
- Arrives at: none (connecting section)
- Ideas: b12-031, b12-045, b12-091, b12-124, b12-125, b12-171
- Gaps: none
- Sources: ss-automation/docs/guides/infrastructure-application-contract.md:302, 504; ss-automation/.claude/evolution/2026-01-02-infrastructure-application-contract.md:325; karant/docs/record/deltas/workflow-vocabulary/RAISE.md:502; karant/docs/spec/RUNNER.md:348
- Analogy: "A passage the product can silently make untrue by moving underneath it." | karant/CONTEXT.md:2969
- State: part: a knowledge record carries the condition that would retire its rule, and owner comments older than the check stand on a list that only shrinks; nothing applies a new rule to what existed before it
- Links: Book 3 (a rule and its retirement); 12.7; 12.19; 12.27

### 12.22 A gate is authority that the store enforces
- Asks: What makes a gate more than a check?
- Situation: In Org Brain nothing may be merged without a decision by a person allowed to give it. That rule is an `if` in the code that handles the card, and a merge made with GitHub's own button never passes the `if`. In Karant the same kind of rule is kept by the one table whose restrictions have no escape clause, so that "a gate is opened by a human, or it is not opened" is enforced by the database "rather than by an `if`".
- Structure: A gate is a point where work may not go on until someone with the authority says so, and where that refusal is kept in a place no caller can go round. Who holds the authority is Book 3; what makes the point a gate is where the refusal lives. Gates and scores are different things: a gate is hard, a score guides, and no score buys a way past a gate. Gates are not all of one weight: one may block only on a critical breach, show the fix, and be run again after it.
- Arrives at: gate (narrowed; from Karant, coined there; not the "gateway" of process modelling, which branches and carries no authority)
- Ideas: b12-004, b12-085, b12-101
- Gaps: none (W9 of the merged list belongs here though it names no book)
- Sources: karant/CONTEXT.md:4256-4267; karant/CONTEXT.md:922-935; org-brain/knowledge/standards/STD-GOV-008.md:12; karant/.claude/skills/unslop/references/commands/mimic.md:32
- Analogy: "the cage with no escape clause" | karant/CONTEXT.md:930
- State: part: gate cards, gate decisions and the block on a grader that is not calibrated are built; the merge rule is an `if` in code that GitHub's button skips, and the word gate is not yet narrowed
- Links: Book 3 (authority, decision); Book 4; 12.10; 12.12; 12.23

### 12.23 A halt owed to a person is not a gate
- Asks: When work stops and waits for someone, is that always a gate?
- Situation: A run stops because a phase agent has a question only the customer can answer. Another stops because the month's spending limit is reached. A third stops at a card that a named person must approve. Org Brain calls all three a gate, yet only at the third is anyone's authority to let the work advance being used.
- Structure: Karant keeps two words. A stop is where the machine halts because a person owes it something; it is owed and expected, which is why Karant will not call it a pause or a block. A gate is the special stop at which authority to advance is given and enforced: every gate is a stop, not every stop is a gate. Whatever starts work, a person, an event or the clock, none of them may pass a stop; only the person's answer does. A step that a person has accepted doing by hand is shown, not automated.
- Arrives at: stop (new; from Karant, adopted there from the chain runtime of a partner team)
- Ideas: b12-054
- Gaps: none (W9 of the merged list)
- Sources: karant/CONTEXT.md:922-935; karant/CONTEXT.md:4093-4098, 4269-4273; karant/CONTEXT.md:3114-3118; org-brain/GLOSSARY.md:192-195
- Analogy: none
- State: planned (Org Brain uses the one word gate for both; it has a stop reason and a stop switch, and no entry for stop)
- Links: Book 3; Book 4 (obligation, run, stop reason); 12.22

### 12.24 A count that should reach zero needs a measure and something that drives it down
- Asks: For a rule kept by counting its breaches, who is bringing the count down?
- Situation: Org Brain's dictionary check reports 277 names in the code that no entry covers. The number is printed, nothing runs the check, and nothing is charged with making it smaller. By contrast, the list of the owner's comments that cite no decision may only get shorter: a change that adds to it fails.
- Structure: Karant treats a rule that must keep holding as a balance; the residual is the measured imbalance, and a loop is the motor that drives it to zero, one loop for each rule. A rule's record therefore says how the count is taken and what drives it down, and a rule with a count and no driver is declared as such. SS Automation supplies the working parts: the rule applies to a declared set of members; finding, checking and repairing are three acts; repair is all or none for each rule; a fix carries a grade of confidence that decides whether a machine or a person applies it; an automatic fixer never touches what lies outside the members; and three failed rounds mean the design is wrong, not the members.
- Arrives at: residual (new; from Karant; borrowed from numerical solvers)
- Ideas: b12-070, b12-080, b12-081, b12-082, b12-083, b12-133
- Gaps: F4
- Sources: karant/docs/loops/INVARIANTS.md:3-17, 26-29; karant/CONTEXT.md:1865-1899; ss-automation/.claude/commands/reconcile.md:120-131, 185-188, 375-378, 642-646; ss-automation/.claude/analyses/2026-01-03-metacognition-skill-analysis.md:370 (b12-070 corrected)
- Analogy: "An invariant without a motor is a wish; a loop without an invariant is motion without a goal." | karant/docs/loops/INVARIANTS.md:7-8
- State: part: the list that only shrinks is built; no rule record names its measure or its driver, and the dictionary check's count has neither: planned
- Links: Book 4 (criterion, into which "invariant" was merged); Book 8 (if it defines measure); 12.7; 12.20; 12.28

### 12.25 A deliberate act against a rule is made legal by its record
- Asks: What is the difference between breaking a rule and setting it aside?
- Situation: A deployment is blocked by a failing check that has nothing to do with the change. In Org Brain today the ways round are a comment that tells a check to ignore one line, a force flag, and a file of known findings; none records a reason and nothing counts them. SS Automation allowed the way round under five stated conditions and required a write-up: why it was blocked, why going round was safe, what was shipped, and the issue that fixes the blocker.
- Structure: An override is a recorded act with four parts, none optional: the decision, the rule it suspends by name, the reason, and what would show it was wrong. Overrides are counted for each rule: a rule overridden again and again is not yet right, and the count is the signal to amend it. Going round the process in an emergency is itself a procedure: fix, log, schedule the proper fix, then ask why the check did not catch it. Who may override is Book 3.
- Arrives at: override (new; from Karant; borrowed from the literature on internal controls: management override)
- Ideas: b12-099, b12-100, b12-174
- Gaps: F3
- Sources: karant/CONTEXT.md:3017-3032; ss-automation/.claude/principles/deployment-principles.md:65-73; ss-automation/.claude/evolution/2026-01-04-principle-first-architecture-complete.md:126; ss-automation/.claude/checklists/cli-sync-verification.md:280
- Analogy: "here an override is also the **curriculum** — the recorded instance is how a maturing rule learns what it fails to cover" | karant/CONTEXT.md:3027-3028
- State: planned
- Links: Book 3 (who may decide); Book 1 (record); 12.18; 12.26; 12.28

### 12.26 A mechanism is earned by a recorded breach
- Asks: Which rule gets a mechanism next, and how much of one?
- Situation: After a poor session the owner of Karant asked for every earlier rule the session had broken: "That gap is what we mechanize." The audit listed the breaches, counted them for each rule, and ranked what to build by the count. SS Automation had met the opposite trouble: checking every rule on every piece of work produced what it called compliance theatre.
- Structure: Two faults face each other: checking everything, and leaving a rule that matters to goodwill. Between them the sources agree on a way to climb. Start with the least mechanism; add one only after a failure has been seen at the present level; add exactly one at a time; give each level a test that shows it is needed and a note of the failure that caused it; take a level out again if a lower one turns out to be enough; and when every level is used up, the approach itself is at its limit. What to climb for comes from failures: each link in a failure names the rule that would have stopped it, and whether keeping the rule would have prevented the failure, caught it early or eased the recovery.
- Arrives at: lift (new; from Karant)
- Ideas: b12-042, b12-075, b12-076, b12-086, b12-087, b12-097, b12-108, b12-109, b12-110, b12-111, b12-138, b12-142
- Gaps: F2
- Sources: karant/docs/record/session-regression-audit-2026-0921.md:1-14, 336-346; ss-automation/.claude/principles/mcp-adoption-principles.md:9-11, 32-33, 86 (b12-111: "load-bearing vs vestigial" is on line 86); agent-kernel-mcp/resources/.claude/skills/mcp-integration/SKILL.md:27-37; ss-automation/.claude/commands/trace.md:108-118
- Analogy: "Future you won't know what's load-bearing vs vestigial." | ss-automation/.claude/principles/mcp-adoption-principles.md:86
- State: planned (Org Brain keeps a record of each incident and its lesson; nothing counts breaches for each rule or ranks what to build)
- Links: Book 2 (records of what went wrong); Book 10 (what a mechanism costs to build and to keep); 12.1; 12.6; 12.18; 12.27

### 12.27 A rule is switched on in stages
- Asks: How does a new rule start refusing without breaking what already exists?
- Situation: Org Brain decided that a step may use only a grader that has been calibrated. Most graders had no calibration yet. So the check was switched on in record mode: a grader never calibrated is written to the log and its step starts; only a grader that was calibrated once and has since changed is refused. In Karant a rule switched on too early "would fail the build on twelve lines it cannot fix".
- Structure: The order is observe, then declare, then enforce. First the breach is only recorded, which is the result "findable afterwards" used as a stage; then the rule is declared; then it refuses. A screen that lets someone declare a limit before anything enforces it has the look of authority without the thing.
- Arrives at: record mode (new; from Org Brain)
- Ideas: b12-026, b12-036, b12-155
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-058.md:17; org-brain/GLOSSARY.md:118-121; karant/docs/record/gaps.jsonl:161; karant/docs/record/deltas/workflow-vocabulary/RAISE.md:124
- Analogy: "a label wearing authority" | karant/docs/record/gaps.jsonl:161
- State: built
- Links: 12.8; 12.10; 12.21; 12.26

### 12.28 What a rule's record says about what holds it
- Asks: What do I write on a rule so that the next reader need not take my word for it?
- Situation: A knowledge record today says `grade: tested` and names some files. A reader cannot tell from it what a breach would meet, when the test runs, or whether the test has ever failed. The date nobody typed is the one a reader can rely on.
- Structure: The record carries, in this order: where the rule is carried (code or database, instructions, nowhere); what happens to a breach (one of the five), with the date that result was last seen on a planted breach, written by a run; when its check fires, with "neither" a value that can be written. Only where a count exists: how it is taken and what drives it down. Its overrides are counted, and it may name the rule it derives from. No line is written to fill a slot. Today's four grades become three carriers and the second line, and the 36 graded records are graded again.
- Arrives at: none (connecting section)
- Ideas: b12-105, b12-177
- Gaps: F1, F4, D2, F3, A10
- Sources: org-brain/knowledge/README.md:66-93; karant/docs/loops/INVARIANTS.md:10-24; karant/CONTEXT.md:2067-2074; ss-automation/.claude/checklists/lambda-deployment.md:32
- Analogy: none
- State: planned (the form is agreed among three platform agents and not yet ruled by the owner)
- Links: Book 3 (rule record); Book 9 (a rule's derivation); 12.2; 12.6; 12.14; 12.19; 12.24; 12.25

## Fates

b12-001 placed 12.1
b12-002 placed 12.17
b12-003 placed 12.12
b12-004 placed 12.22
b12-005 placed 12.15
b12-006 placed 12.14
b12-007 placed 12.14
b12-008 placed 12.12
b12-009 placed 12.17
b12-010 placed 12.15
b12-011 placed 12.14
b12-012 placed 12.16
b12-013 placed 12.12
b12-014 placed 12.12
b12-015 placed 12.10
b12-016 placed 12.9
b12-017 placed 12.18
b12-018 placed 12.12
b12-019 placed 12.20
b12-020 placed 12.20
b12-021 placed 12.3
b12-022 placed 12.12
b12-023 placed 12.16
b12-024 placed 12.18
b12-025 placed 12.8
b12-026 placed 12.27
b12-027 placed 12.18
b12-028 placed 12.17
b12-029 placed 12.17
b12-030 placed 12.13
b12-031 placed 12.21
b12-032 placed 12.13
b12-033 placed 12.12
b12-034 placed 12.8
b12-035 placed 12.17
b12-036 placed 12.27
b12-037 placed 12.7
b12-038 placed 12.19
b12-039 merged b12-003
b12-040 placed 12.3
b12-041 placed 12.6
b12-042 placed 12.26
b12-043 placed 12.19
b12-044 placed 12.18
b12-045 placed 12.21
b12-046 placed 12.15
b12-047 placed 12.17
b12-048 placed 12.9
b12-049 placed 12.11
b12-050 placed 12.17
b12-051 placed 12.18
b12-052 placed 12.18
b12-053 placed 12.4
b12-054 placed 12.23
b12-055 placed 12.10
b12-056 placed 12.12
b12-057 placed 12.13
b12-058 placed 12.11
b12-059 merged b12-016
b12-060 placed 12.16
b12-061 placed 12.5
b12-062 placed 12.12
b12-063 merged b12-077
b12-064 placed 12.2
b12-065 placed 12.2
b12-066 placed 12.11
b12-067 merged b12-124
b12-068 placed 12.13
b12-069 placed 12.5
b12-070 placed 12.24
b12-071 out local: one project's drawing of its own command cycle; source not confirmed
b12-072 placed 12.3
b12-073 moved 11: it sorts kinds of instruction text, not what holds a rule
b12-074 out local: two wrapper commands of one project
b12-075 placed 12.26
b12-076 placed 12.26
b12-077 placed 12.20
b12-078 placed 12.20
b12-079 merged b12-180
b12-080 placed 12.24
b12-081 placed 12.24
b12-082 placed 12.24
b12-083 placed 12.24
b12-084 placed 12.6
b12-085 placed 12.22
b12-086 placed 12.26
b12-087 placed 12.26
b12-088 merged b12-190
b12-089 merged b12-190
b12-090 placed 12.10
b12-091 placed 12.21
b12-092 merged b12-065
b12-093 merged b12-120
b12-094 moved 2: what each place of testing is evidence of, not what holds a rule
b12-095 merged b12-086
b12-096 merged b12-075
b12-097 placed 12.26
b12-098 placed 12.1
b12-099 placed 12.25
b12-100 placed 12.25
b12-101 placed 12.22
b12-102 merged b12-077
b12-103 merged b12-077
b12-104 placed 12.3
b12-105 placed 12.28
b12-106 placed 12.12
b12-107 merged b12-099
b12-108 placed 12.26
b12-109 placed 12.26
b12-110 placed 12.26
b12-111 placed 12.26
b12-112 placed 12.11
b12-113 placed 12.7
b12-114 placed 12.10
b12-115 placed 12.19
b12-116 moved 5: it is how environments are laid out and told apart
b12-117 placed 12.8
b12-118 placed 12.3
b12-119 moved 2: where a test must look to count as evidence
b12-120 placed 12.14
b12-121 moved 2: whether a stand-in in a test is evidence about the real thing
b12-122 placed 12.10
b12-123 placed 12.2
b12-124 placed 12.21
b12-125 placed 12.21
b12-126 placed 12.20
b12-127 placed 12.12
b12-128 placed 12.19
b12-129 placed 12.9
b12-130 merged b12-077
b12-131 merged b12-077
b12-132 merged b12-078
b12-133 placed 12.24
b12-134 placed 12.10
b12-135 placed 12.11
b12-136 placed 12.8
b12-137 placed 12.8
b12-138 placed 12.26
b12-139 placed 12.4
b12-140 placed 12.4
b12-141 placed 12.1
b12-142 placed 12.26
b12-143 placed 12.11
b12-144 placed 12.12
b12-145 placed 12.10
b12-146 placed 12.11
b12-147 placed 12.12
b12-148 placed 12.17
b12-149 placed 12.5
b12-150 placed 12.13
b12-151 placed 12.17
b12-152 placed 12.12
b12-153 merged b12-144
b12-154 merged b12-159
b12-155 placed 12.27
b12-156 placed 12.17
b12-157 placed 12.8
b12-158 placed 12.7
b12-159 placed 12.2
b12-160 placed 12.13
b12-161 placed 12.5
b12-162 placed 12.14
b12-163 placed 12.13
b12-164 placed 12.5
b12-165 placed 12.1
b12-166 placed 12.12
b12-167 placed 12.3
b12-168 placed 12.5
b12-169 placed 12.5
b12-170 placed 12.5
b12-171 placed 12.21
b12-172 placed 12.8
b12-173 placed 12.18
b12-174 placed 12.25
b12-175 placed 12.3
b12-176 placed 12.8
b12-177 placed 12.28
b12-178 moved 2: how a list of checks is ordered by the crossing each one tests
b12-179 placed 12.15
b12-180 placed 12.2
b12-181 merged b12-136
b12-182 placed 12.19
b12-183 merged b12-108
b12-184 merged b12-142
b12-185 merged b12-141
b12-186 moved 0: a rule for writing instructions to an AI agent
b12-187 placed 12.3
b12-188 placed 12.11
b12-189 placed 12.11
b12-190 placed 12.9
b12-191 placed 12.17
b12-192 placed 12.17
b12-193 placed 12.11
b12-194 moved 2: same idea as b12-119, where a test must look
b12-195 merged b12-120
b12-196 placed 12.11
b12-197 placed 12.11
b12-198 placed 12.7
b12-199 placed 12.11
b12-200 placed 12.9
b12-201 placed 12.9
b12-202 placed 12.5
b12-203 placed 12.13
b12-204 placed 12.10
b12-205 merged b12-122
b12-206 placed 12.19
b12-207 placed 12.19
b12-208 placed 12.10
b12-209 merged b12-086

## Entries

mechanism | existing | 12.1 | What stands in the path of an act and makes a rule hold whether or not the one who acts sees that the rule applies.
carrier | new | 12.2 | Where a rule lives outside its own sentence: code or database, instructions, or nowhere.
in force | new | 12.3 | Said of an instruction in a session that loads it; an instruction that is not loaded binds nobody there.
hook | new | 12.4 | Code the runtime calls at a named moment of a session, before or after an act, without being asked by the one who acts.
deterministic check | new | 12.5 | A check a script runs, which gives the same answer each time and can refuse; a model's judgment advises beside it.
grade | narrowed | 12.6 | What happens to a breach of a rule, one of five: nothing; findable afterwards; made costly; refused when checked; cannot be written.
knowledge debt | narrowed | 12.7 | A rule the owner decided that nothing carries yet, declared on its record and kept on a list that may only get shorter.
safe default | new | 12.9 | What happens when nobody chooses, set so that the wrong path costs a deliberate step and the cheapest path is the right one.
fail closed | new | 12.10 | To refuse when a check cannot decide: an unknown value or an authority that cannot be reached means no, and nothing is done.
silent fallback | new | 12.11 | A second path taken without saying so when the first fails, which keeps a system producing and hides the fault.
poka-yoke | new | 12.12 | Preventing a kind of breach by leaving nothing it could be done with, so that it cannot be written at all.
planted breach | new | 12.14 | A fault put in on purpose to watch a check refuse it; a check counts only after this was seen, on a date the run writes.
control case | new | 12.15 | The case a check must let pass, kept beside the case it must catch, so that a check that refuses everything is found out.
live check | new | 12.16 | A check that touches the real thing it is about and refuses when it cannot reach it.
empty check | new | 12.17 | A step that reports a check as done without doing it, or claims to hold more than it does.
nag | new | 12.18 | A check or reminder that speaks when there is nothing to act on, and so gets ignored or switched off.
firing | new | 12.19 | When a rule's check runs: at a change, on a clock from outside the thing checked, or neither.
shared fate | new | 12.20 | Said of a check that goes down together with the thing it checks, and so is silent exactly when it is needed.
gate | narrowed | 12.22 | A point where work may not go on without a decision by someone with authority, the refusal kept where no caller can go round it.
stop | new | 12.23 | A halt in work because a person owes it something; a gate is one kind.
residual | new | 12.24 | The measured count of breaches of a rule that should reach zero, recorded with how it is taken and what drives it down.
override | new | 12.25 | A deliberate, recorded act against a rule: the decision, the rule it suspends, the reason, and what would show it was wrong.
lift | new | 12.26 | The move of one rule to a better grade, made after a recorded breach and by the least mechanism that holds.
record mode | new | 12.27 | The stage at which a check writes down a breach and lets the work go on, before it starts to refuse.

## Disagreements and doubts

- **The form itself is not ruled.** The two lines on a rule's record (carrier; result of a breach with its date) and the lines on firing and counts are agreed among three platform agents. The owner has ruled only that this book exists. Sections 12.2, 12.6, 12.19, 12.24 and 12.28 are written to that agreement and marked planned.
- **Karant's two ladders do not fold cleanly into the list of five.** Karant's "structural" ("refused by code, so the rule cannot not-hold") covers both "refused when checked" and "cannot be written"; its second ladder splits them (check-and-refuse, unrepresentable). The second ladder's bottom rung, "warn", has no place on the list of five. I put a warning under "nothing" (12.7); that is my reading, not a source's.
- **Is the bottom of the list debt?** Karant says three things. The maturity ladder: "the lower rungs are not debt" (karant/CONTEXT.md:1231-1232). The table of routes: "Habitual rows are debt. Each names its lift." (karant/docs/agents/routes.md:47). The enforcement grade: "prose is not failure, it is an earlier stage of the same thing" (karant/CONTEXT.md:2085-2086), beside "a rule with no check is a record wearing a rule's clothes" (karant/docs/agents/storage.md:23-24). Org Brain names its lowest grade "debt". The outline keeps knowledge debt for "decided and carried nowhere" and does not call the result "nothing" a debt; the owner should rule.
- **The name of the second line.** I kept "grade" and narrowed it to what happens to a breach. Today Grade means where a rule is carried, so every existing use changes meaning. Karant's name is "enforcement grade", and its entry says to avoid "enforcement" alone, "severity" and "maturity".
- **Whether the five results are entries.** I made them values of grade, as status values are, and gave each its own section (12.7 to 12.12) that arrives at a companion word. If the owner wants fewer words, safe default, fail closed, silent fallback and poka-yoke can drop to plain prose inside those sections. "Poka-yoke" is a foreign term of art; the plain alternative is the value's own name, "cannot be written".
- **Karant uses "gate" in three senses**: the table row that carries authority to advance (CONTEXT.md:4256), the acceptance stop between people (CONTEXT.md:4093), and "transition gate / cadence gate" for when a check fires (docs/loops/INVARIANTS.md:19). The outline keeps gate for the first and coins "firing" for the third. "Stop" also has two senses there (a halt in a run; any pause that waits on a person). Splitting gate and stop is gap W9, set for milestone 2 and not ruled; Org Brain already uses stop in "stop reason" and "stop switch".
- **The checker apart from the checked, and the checker inside what it checks.** Karant: "the checker must not share fate with the checked". SS Automation: the command that checks the system "must be able to detect when IT ITSELF is out of sync". I read these as two different matters (falling together; coverage) and placed both in 12.20. A writer must show both and not let one cancel the other.
- **Fail closed has two stated limits in the sources.** Karant: refusing on "I could not look" gets routed around, so report unknown (karant/CLAUDE.md:1127-1130). SS Automation: an observer may fail silently so that it never breaks what it observes (b12-126), which it calls an exception to "no silent failure". Org Brain writes "fail closed" without either limit.
- **Least mechanism first, against the strongest mechanism possible.** SS Automation: add a mechanism only after a seen failure, and remove it if a lower level is enough. Karant: "a guard where a poka-yoke is possible is a lapse". Org Brain's plan: rules are enforced or retired. Section 12.26 holds the first, 12.12 the second; the book needs one sentence on when each applies (my proposal: least mechanism for behaviour one hopes to shape, strongest for acts that destroy or cannot be undone).
- **Planted breach and calibrate.** The owner defined calibrate for graders only (20 Dec 2026). A planted breach is the same act done to a check. The outline keeps the two words apart and links them; Karant's word for both is canary.
- **Words that another book may claim.** "In force" (Karant's entry is Promulgation, a word of law: Book 3). "Deterministic check" (Book 2 may define check, verifier and grader together). "Override" (who may: Book 3; the record and the count: here). "Hook" (Book 5 could hold it as part of the runtime). "Reach" of a check and independence "per axis" are used from Book 2 and not defined here. "Control case" sits near the existing entry control record and may need another name. I did not take Karant's "gradient" as an entry: SS Automation uses that word for something else.
- **"Shared fate" has no stated source in Karant.** "Fate-sharing" is a term of network design (Clark, 1988) with an approving sense, the reverse of Karant's use; I did not claim the borrowing. Karant states the same rule elsewhere with the words "mortality span", which belong to Book 13 and are not used here.
- **Gaps claimed beyond my input.** H1 (a rule binds only where it is loaded) is carried by 12.3; W9 (gate and stop) by 12.22 and 12.23; W5 (invariant) is touched by 12.24, which uses "rule" and leaves the merger into criterion as ruled. A10 is in my input but belongs to Book 9; here it gives only the "derives from" line in 12.28.
- **Ideas placed after I opened the source myself** (quote check was not ok): b12-068, b12-070, b12-127 (ss-automation/docs/guides/shared-virtual-environment.md:20), b12-128, b12-129, b12-134, b12-135, b12-149, b12-151. b12-088, b12-130 and b12-154 are merged into ideas whose check is ok. b12-070 rests on an example output inside an analysis file, which is thin.
- **Moves to Book 2 that may come back.** b12-094, b12-119, b12-121, b12-178 and b12-194 say what a passing test is evidence of. If Book 2 does not take them, they fit 12.16.
- **Unsure placements.** b12-084 (one set of rules enforced at three strengths by the size of the work) is in 12.6 as a third ladder and could equally sit in 12.26. b12-148 (every change passes one fixed sequence) is in 12.17 as the lowest shared point and could sit in 12.22. b12-008 (a write shown safe to repeat by running it twice) is in 12.12 and could move to Book 4 with b12-144.
- **Thin sections.** 12.23 (stop) carries one idea from the input and rests on Karant's glossary entries; 12.4 (hook) carries three. Both are subjects the owner named, so they stand as sections.
- **State claims rest on what I read, not on running anything.** "Built" in 12.4, 12.5, 12.8, 12.10, 12.12 and 12.27 is taken from Org Brain's documents (`docs/commands.md`, `docs/agent-delegation.md`, `harness/README.md`, `.claude/settings.json`, CD-058). Sections 12.9, 12.16, 12.20, 12.23, 12.25 and 12.26 describe Karant's and SS Automation's practice and are marked planned.
- **Opening quote.** I chose the heading of Karant's finding F-008 because it states the book's premise in six words. Two others are stronger as images and narrower in reach: "a standing rule with no check is a record wearing a rule's clothes" (karant/CONTEXT.md:2970-2971) and "An invariant without a motor is a wish; a loop without an invariant is motion without a goal." (karant/docs/loops/INVARIANTS.md:7-8).
- **Size.** 28 sections is near the limit. If it must shrink: 12.13 can fold into 12.12, 12.15 into 12.14, and 12.27 into 12.21.
- **No place in the set.** b12-071 and b12-074 describe one project's own command layout.
