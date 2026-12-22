# 2. Fact and truth

- Poles: fact | truth
- Question: How do we come to know that something is so?
- Opening quote: "A note that says done is not the same as a door that opens." | karant/docs/record/meditations.jsonl:8
- After reading: A reader can take any line that says something is so and decide whether it may be relied on: what it claims and within what limits, what was looked at and how far the look reached, who checked and how independent they were, which of three verdicts it earned, and whether it is still a note or already knowledge.
- Uses words from: 0, 1
- Parts: I. What is said and what is there (2.1 to 2.7) · II. The check (2.8 to 2.13) · III. Who may be believed (2.14 to 2.17) · IV. The verdict (2.18 to 2.20) · V. When what is known disagrees (2.21 to 2.25) · VI. From note to knowledge (2.26 to 2.29)

## Sections

### 2.1 Saying that something is so is where knowing starts, not where it ends
- Asks: What do we have when someone tells us that the work is done, the site is healthy or the tests pass?
- Situation: A weekly report says "all tests pass". Nobody ran them that week: the writer read the code and was sure. A reader acts on the line as if the platform knew it, and the fault shows two days later in front of a customer.
- Structure: Book 1 kept the saying and left open whether what was said is so. What a statement says is so, put forward to be relied on, is not yet known: it is something to be checked. Several statements, by different authors, may say the same thing; what is checked, and what a verdict is about, is the thing said and not any one saying of it. To be checkable it says what kind of thing it asserts (that a thing works, that two things are the same, that all of something has a property), whether it speaks of the actual world or a supposed one, what it rests on, and no more than was established; a compound one is split and each part answered for separately. Whatever arrives by a channel the platform cannot observe enters in this form, and nothing is built on it until it has been checked.
- Arrives at: claim (new; from Karant; borrowed from Toulmin, The Uses of Argument, 1958: claim, grounds, qualifier)
- Ideas: b02-065, b02-073, b02-103, b02-116, b02-185, b02-270, b02-282, b02-313, b02-384
- Gaps: C1, C2
- Sources: org-brain/books/1-identity-and-record.md:99; karant/CONTEXT.md:1051; karant/CONTEXT.md:1076; agent-kernel-mcp/resources/.claude/principles/core-principles.md:95
- Analogy: "the relay is a bridge, not an architecture" | karant/CONTEXT.md:1059
- State: part: a statement is kept with its author and time, a hypothesis is recorded with its scope and refuting result, and a report line carries a basis of fact, analysis or recommendation; a claim kept apart from its sayings, with grounds and strength, is planned (the schema stage decides which of these a statement carries)
- Links: 1.16 (statement); 2.2; 2.8; 2.18; 0.21 (a claim about all of something); 0.22 (a word of standing claims no more than was shown); 6.29 (what arrives by a way we cannot see enters as a claim)
- Leans on: book (0.8); statement (1.16); verdict (2.18); done (4.20); channel (6.6); report (6.26)

### 2.2 A claim holds inside a stated scope and nowhere else
- Asks: Why can "it works" be true and the customer still be unable to use it?
- Situation: A sign-in is reported verified. It was tried from the developer's own machine; on the real host it fails. In the same week a short word is read with its everyday meaning inside a project where it means something else, and two pages are called the same when they match in layout and not in behaviour.
- Structure: Nothing is so without limits. A claim is true of named things, in one place where they run, for one purpose, at one layer (written correctly, doing what it says, joined correctly to its neighbours, set up for the need, used for what it was made for) and one level (settings, machines, data, service, person). Evidence taken inside one set of limits says nothing outside it: about the parts and not the whole, about the kind and not this member, about the stand-in and not the real thing, about the machine it was tried on and not the one it will run on. So the limits are written on the claim, a counterexample is answered by narrowing them, and a check that was complete inside the wrong limits is its own failure.
- Arrives at: scope (new; from Karant, finding F-003; borrowed from the bounded context of domain-driven design and from observational equivalence in programming-language theory)
- Ideas: b02-045, b02-090, b02-104, b02-105, b02-111, b02-120, b02-121, b02-168, b02-193, b02-194, b02-213, b02-223, b02-235, b02-353, b02-368, b02-377, b02-383, b02-399, b12-094
- Gaps: C2
- Sources: karant/docs/record/bending-semantic-space.md:65; ss-automation/docs/guides/execution-boundary-discipline.md:116; ss-automation/.claude/invariants/README.md:23; karant/docs/record/reference-cases/beat-lift-2026-0920.md:103
- Analogy: "Three apparently separate problems are one law wearing three costumes" | karant/docs/record/bending-semantic-space.md:67
- State: part: a hypothesis states the scope it is claimed under, and its status goes stale when that scope changes; a scope on every claim is planned
- Links: 2.1; 2.13; 2.20; 2.22; 0.3 (a word's meaning also holds inside a scope); 5.5 (boundary); 5.9 (environment)
- Leans on: level (0.19); person (1.12); claim (2.1); evidence (2.7); check (2.8); run (4.7); setting (5.11); project (7.3); behaviour (11.1)

### 2.3 A fact is on record; nothing is ever concluded back into one
- Asks: Which of the things written down may a check stand on?
- Situation: Work may start when an issue carries the label "approved". A program applied the label by mistake; the approval itself was never given. The gate read the label, so it opened.
- Structure: A record that is the thing done (the approval) or the reading taken (the row count, the captured reply) is of a different kind from anyone's word about it and from anything worked out from it. Summaries, indexes, labels, maps and pages are produced from such records, in one direction only: a view may be produced from a fact, and a fact is never concluded from a view. So a summary of a decision is a new statement, an inferred link is shown as inferred, an index is trusted for where a thing is and never for what it says, a guard tests the property and not the label, and who answered and when is taken from the tool that recorded it, never from the text of the answer.
- Arrives at: fact (new; from Karant, "Projection is not a witness" and the fact store of "The projection law")
- Ideas: b02-030, b02-037, b02-117, b02-195, b02-294, b02-315, b02-316
- Gaps: D1
- Sources: karant/CONTEXT.md:2224; karant/CONTEXT.md:2038; karant/docs/record/code-graph-recon-2026-0921.md:264; org-brain/harness/skills/elicit-requirements/SKILL.md:26
- Analogy: "a hand-synced view is a stored belief wearing a screen" | karant/CONTEXT.md:2042
- State: part: records and projections are kept apart as Book 1 describes, and the one-way rule is planned as a rule record in milestone 1; no check yet refuses a gate that reads a projection
- Links: 1.1 (record); 1.4 (projection); 1.5 (nothing is concluded from a projection); 1.16 (statement); 2.4; 2.7; 2.20
- Leans on: link (0.7); given (0.16); record (1.1); statement (1.16); check (2.8); decision (3.7); approval (3.11); gate (3.16); done (4.20); reading (8.1)

### 2.4 What was seen is written down before what it means
- Asks: How is a look at the world written so that a later reader can reject the conclusion and still trust the data?
- Situation: A failure record reads "timed out because of memory". A week later the cause turns out to be the network. The record contained only the conclusion, so there is nothing left to reason from again.
- Structure: The nearest a statement comes to a fact is the word of one who looked. It says what was looked at, by what means, as whom, when, and whether the thing had settled; it quotes exactly and never paraphrases; it is taken before any fix is tried; it discloses anything the looking changed; and it carries nothing of what the looker takes it to mean. A capture is itself checked: that something was captured, and what. Meaning comes afterwards in a separate record, each line marked as read from the source, inferred, proposed or unresolved.
- Arrives at: observation (new; from SS Automation, the observe command)
- Ideas: b02-005, b02-068, b02-102, b02-148, b02-158, b02-161, b02-171, b02-188, b02-189, b02-206, b02-207, b02-289, b02-299, b02-350, b02-370
- Gaps: none
- Sources: ss-automation/.claude/commands/observe.md:35; ss-automation/.claude/observations/README.md:161; org-brain/docs/reporting-standard/README.md:42; karant/.claude/agents/builder.md:42
- Analogy: none
- State: part: a report line carries a basis of fact, analysis or recommendation, and an intake document marks each detail explicit, inferred, proposed or unresolved; an observation record of its own is planned
- Links: 1.16 (statement); 2.3; 2.7; 2.16; 2.26 (a note carries the meaning that a first-hand account leaves out)
- Leans on: record (1.1); statement (1.16); fact (2.3); memory (11.5)

### 2.5 The record says what was written; reality is what is there when someone looks
- Asks: What is reality, as far as the sources say, and how does it stand to the record?
- Situation: The record says a page was built for a customer. The customer opens the address and finds an error page. In another case a fix went in and worked, and three records still describe the fault.
- Structure: The sources use the word for one thing: what is met by going and looking, at the running system and not at its description. It is there whether or not anything is written, and it moves without anyone touching the record, so a true line can become false with no edit, and the record can be worse than the world as easily as better. What the repository holds, what the settings point to and what is running are three separate facts. The record is what the platform believes; on what is so, the look wins, and the record is put right by adding to it. One world is marked as the actual one, and every what-if begins by stating it.
- Arrives at: none (said in plain words)
- Ideas: b02-004, b02-074, b02-088, b02-265, b02-344
- Gaps: none
- Sources: karant/docs/record/meditations.jsonl:8; karant/docs/record/gaps.jsonl:453; ss-automation/.claude/bug-hunts/2026-01-03-pdf-code-not-executing-lambda-container-cache.md:363; agent-kernel-mcp/resources/.claude/skills/deployment/SKILL.md:217
- Analogy: "Nobody touched the row; the world moved under it." | karant/docs/record/gaps.jsonl:453
- State: part: spend is read from the provider and never reported from memory, and the work topic Live names real data; nothing yet reads a stored statement against the world at set times
- Links: 2.3; 2.6; 2.7; 2.29; 5.9 (environment); 13.15 (a true sentence can go false without being touched)
- Leans on: address (0.9); record (1.1); fact (2.3); setting (5.11)

### 2.6 A reading of a moving thing carries the way to take it again
- Asks: When does a true line stop being safe to repeat?
- Situation: A line says "the quota resets in one hour". It is read the next morning and acted on.
- Structure: Some readings are of things that never stop moving: the clock, a balance, a running process, a page under edit. Such a reading is true of its moment only. So it is stored with its moment and never as a relative time, and it is kept with the command that takes it again. A comparison uses two readings of the same moment; a subject that changed while it was being looked at is said first; and showing an old reading before a fresh one is a declared choice, forbidden where an old one does harm.
- Arrives at: volatile fact (new; from Karant; borrowed from the spreadsheet's volatile function, which is recomputed at every recalculation; Book 13 links to it from 13.16)
- Ideas: b02-061, b02-118, b02-404
- Gaps: B8
- Sources: karant/CONTEXT.md:1675; karant/docs/record/desk-verification-2026-0921.md:15; karant/scripts/guards/REFACTOR-LOG.md:258; karant/CONTEXT.md:3911
- Analogy: "Quote the immortal ones; RUN the perishable ones." | karant/CONTEXT.md:1682
- State: planned
- Links: 1.4 (projection and the clock); 1.5 (as-of); 2.5; 2.20; 13.2 (the two times of a fact); 13.16 (links here for volatile fact)
- Leans on: safe to repeat (5.20); reading (8.1); clock (13.1)

### 2.7 Evidence is weighed by how directly it touches the thing, never by who offers it
- Asks: What makes one ground for a claim stronger than another?
- Situation: A deployment command ends with exit code 0 and the work is reported done. The function never ran: the new setting was saved and not active. In another room the person in charge says the test passed, and the log says it failed.
- Structure: A fact or observation offered for or against a claim is weighed by its distance from the thing itself. One source orders it as a finished signal, the content returned, the traces, and the changed state of the world; the other as observed reality, a derivation that cannot go wrong, a person's declaration, a model's judgment. They agree on the rule: each rung says what a pass on it does not show, a weaker one may narrow a stronger and never overrule it, rank does not enter, and a model's opinion of its own work is last. A claim can also be grounded by deriving it from stated premises; deriving and looking are run as a pair. Strength is not one number: some grounds are stronger, some cannot be compared. How far to climb is set by what rests on the answer, and stopping early is allowed only for a stated reason.
- Arrives at: evidence (existing; from Org Brain; the ordering follows the hierarchy of evidence in medicine and, in Karant's finding F-011, the legal rule lex superior turned from rank to directness)
- Ideas: b02-001, b02-015, b02-070, b02-080, b02-124, b02-125, b02-166, b02-167, b02-214, b02-221, b02-239, b02-309, b02-351, b02-359, b02-380, b02-392, b02-401
- Gaps: C3
- Sources: karant/docs/record/bending-semantic-space.md:241; ss-automation/docs/EVIDENCE_HIERARCHIES.md:13; karant/.claude/skills/palad/SKILL.md:97; karant/docs/record/bending-semantic-space.md:202
- Analogy: "Even the sponsor does not outrank a log." | karant/docs/record/bending-semantic-space.md:264
- State: part: a piece of evidence has a type, a producer, a checker and a state, and where it is owed the only alternative is a person's stated reason for its absence; its strength is not recorded
- Links: 2.3; 2.4; 2.5; 2.19; 2.22; 3.22 (on what is wanted the principal decides)
- Leans on: person (1.12); claim (2.1); fact (2.3); observation (2.4); rule (3.18); run (4.7); done (4.20); setting (5.11); signal (6.12); derivation (9.10)

### 2.8 Reading a thing is not running it
- Asks: What counts as having checked?
- Situation: A suite of 115 checks reports 115 passed on the night the only room it guards has ceased to exist. Not one of the checks touched anything live; 53 were patterns matched against the suite's own source.
- Structure: Reading shows what the author wrote, and it can find a fault. It cannot show what a person meets, and it can never certify that a thing works. To check a claim is to do something that touches the thing the claim is about, in the place it runs, and that could have come out against the claim: a command that can return false, run and not recalled. Checks come in kinds (a live look, a pattern over text, pure logic) and the kind is said. A status report sorts its lines the same way: run, written but not run, not yet tried. Some outcomes cannot be known more cheaply than by running the thing.
- Arrives at: check (new; from Karant, "Falsifiable condition"; narrowed from Popper's falsifiability and Meyer's precondition; the limit on reading is Wolfram's computational irreducibility)
- Ideas: b02-002, b02-028, b02-050, b02-062, b02-064, b02-069, b02-087, b02-119, b02-162, b02-204, b02-400
- Gaps: D7
- Sources: karant/CLAUDE.md:326; karant/docs/record/desk-verification-2026-0921.md:9; ss-automation/.claude/kernel/principles.yaml:154; karant/CONTEXT.md:1510
- Analogy: "A `case` arm proves the code CAN receive the command; it does not prove anyone can GIVE it" | karant/evals/agents/verifier/regex-is-not-a-probe/fixtures/pass.md:4
- State: part: `pnpm check` and the platform's own checks run commands, and the platform reads a design file itself in place of trusting a report of it; the rule that a reading is never reported as a check is planned as a writing rule
- Links: 2.1; 2.2; 2.10; 2.12; 12.1 (knowing a rule is not applying it); 12.16 (a check must touch the thing it is about)
- Leans on: status (1.9); person (1.12); claim (2.1); run (4.7); report (6.26); reading (8.1); pattern (14.1)

### 2.9 A confident account of something never fetched has a name
- Asks: Why is a fluent, sincere answer from an AI agent sometimes built on nothing?
- Situation: Asked whether a key is present, the worker answers "absent" after looking in one of thirty-five places. Asked how a tool is set up, it describes the usual steps for tools of that kind while the tool's own instructions sit unread on the screen.
- Structure: This is not lying and it is not forgetting. A gap that a fetch would have filled is filled from habit, and the speaker believes the result. It comes in two kinds: about what is so, and about how something works. The cures act on the material and not on the will: a slot for data that does not exist is not offered, what is missing is said to be missing, an unsupported line is left out before it is marked as an assumption, and what cannot be explained from the sources stays unexplained.
- Arrives at: confabulation (new; from Karant; borrowed from neuropsychology: Korsakoff's syndrome and Gazzaniga's interpreter)
- Ideas: b02-285, b02-355, b02-395, b02-396
- Gaps: C9
- Sources: karant/CONTEXT.md:1572; ss-automation/docs/ONBOARDING_PROMPT_ENGINEER.md:329; org-brain/.claude/skills/cto-report/SKILL.md:69; ss-automation/.claude/skills/agency-copywriting/GUARDRAILS.md:120
- Analogy: "a patient gives a fluent, sincere, unfounded account to bridge a gap in recall or awareness" | karant/CONTEXT.md:1583
- State: planned
- Links: 2.6; 2.8; 2.10; 11.4 (one acts on what is in view); 11.6 (what is put in view first bends what comes after)
- Leans on: step (7.7)

### 2.10 A check that read nothing has not passed
- Asks: What does it mean when a check finds nothing?
- Situation: A check on the dictionary passes. It passed because a change of form meant it no longer read any entry. A search for a word returns zero lines, and the file was of a kind the search tool cannot read.
- Structure: Finding nothing means something only inside limits declared beforehand: where one may look, and did. Inside them, absence is a fact about the world. Outside them it is nothing at all. So "nothing there", "zero" and "I could not look" are three different answers; whether the sources can answer at all is settled before the search and not after; a check says what it read, what it dropped and what it cannot establish; a check or an act that touched nothing reports that it could not run; and a score is capped by what the scorer was able to see.
- Arrives at: reach (new; from Karant, coined there; the existing entry Unknown gains it)
- Ideas: b02-013, b02-024, b02-026, b02-029, b02-031, b02-040, b02-059, b02-060, b02-077, b02-100, b02-242, b02-293, b02-324, b02-363, b02-379, b02-381, b02-391
- Gaps: C7
- Sources: karant/CONTEXT.md:3391; karant/CLAUDE.md:453; karant/CLAUDE.md:253; ss-automation/docs/guides/speculative-pruning.md:41
- Analogy: "What is within a body's grasp" | karant/CONTEXT.md:3392
- State: part: every closed set of status words has unknown, the vocabulary lint fails when it reads no avoided word, and milestone 1 makes two checks say what they read and report "could not run"; a check that declares what it may read, on every check, is planned
- Links: 1.9 (status); 1.10 (unknown, defined there; this section adds what a check may read to it); 2.8; 2.18; 0.21 (a count of all of it); 12.17 (a step that reports a check it does not do); 15.16 (the absence route)
- Leans on: dictionary (0.4); entry (0.5); fact (2.3); check (2.8); run (4.7); report (6.26); score (8.11)

### 2.11 What would count is written before the run
- Asks: How is a result kept from being fitted to the answer that was wanted?
- Situation: A test computes its expected value with the same formula as the code it tests. It has never failed and never could. A trial is run first, and the bar for passing is chosen after the numbers are in.
- Structure: Whoever sees the outcome first will find a reading of it that passes. So the expected result, the result that would refute the claim, the parts that make up what is measured, and who or what judges are all written before the run, from a source that is not the thing under test. A claim not yet tested is written in this form, and the riskiest one is tested first. The report then keeps what the run set out to show apart from what it happened to find, and a declaration that is incomplete refuses to run.
- Arrives at: answer key (new; from Karant; the judge is the test oracle of software testing, Weyuker 1982; the section also defines the existing entry hypothesis, whose test of refutation is Popper's)
- Ideas: b02-014, b02-033, b02-035, b02-036, b02-085, b02-091, b02-106, b02-180, b02-303, b02-312, b02-372, b06-013, b07-045
- Gaps: D3
- Sources: karant/CONTEXT.md:1475; karant/.claude/skills/tdd/SKILL.md:31; karant/docs/experiments/TEMPLATE.md:39; org-brain/knowledge/decisions/CD-070.md:23
- Analogy: "judgment is graded against a fixed yardstick rather than the grader's mood" | karant/CONTEXT.md:1476
- State: part: a hypothesis is recorded with its prediction, refuting result and judge before any run, and a grader is calibrated against a rule written before the check; the entry, and the same rule for every check, are planned
- Links: 2.8; 2.12; 2.15; 4.4 (what must be true and how it will be checked, agreed before the work); 8.12 (the line is drawn before the score is read); 8.18 (links here for hypothesis); 8.19 (experiment)
- Leans on: claim (2.1); run (4.7); report (6.26); reading (8.1); value (10.1)

### 2.12 A check that has never failed has not yet checked anything
- Asks: Why believe a check that says yes?
- Situation: An instrument is made deliberately inert and run three times. It gives the same answer each time, and each time the wrong one. A quiet week of testing is offered as a sign that the alarm works.
- Structure: Agreement across repeats shows steadiness, never truth. A check is believed only after it has been tried on cases whose answer is known: one where it must say yes, one where it must say no, and a redrawn boundary that the conclusion must survive. An empty result needs a known-present case in the same command. Tidy test data hides faults, so irregular and generated cases are used; a pass that came about because a default happened to be right is tried again where the default is wrong; a probe that cannot tell two causes apart is not run; and counter-evidence is looked for on purpose.
- Arrives at: control (new; from Karant; borrowed from experimental science: positive and negative control)
- Ideas: b02-034, b02-038, b02-039, b02-041, b02-043, b02-048, b02-053, b02-056, b02-076, b02-183, b02-210, b02-219, b02-244, b02-321, b02-390, b02-402
- Gaps: none
- Sources: karant/docs/record/conclusions.jsonl:3; karant/docs/experiments/TEMPLATE.md:44; karant/docs/record/desk-verification-2026-0921.md:77; ss-automation/docs/guides/speculative-pruning.md:121
- Analogy: "a broken instrument is perfectly repeatable" | karant/docs/record/precondition-failures.jsonl:5
- State: part: a grader is calibrated on good work, the same work with one planted defect, and trick cases; for checks it was done once by hand (18 planted defects in milestone 0) and is not yet a rule
- Links: 2.8; 2.11; 8.15 (agreeing with itself is not being right); 8.16 (a test that could not have failed); 8.17 (calibrate); 12.14 (a check never seen failing, gap D2); 12.15 (control case)
- Leans on: check (2.8); truth (2.20); default (3.14); run (4.7); boundary (5.5)

### 2.13 Same means that nothing on a stated list of observations tells them apart
- Asks: When may two things be called the same?
- Situation: A renamed table is accepted because the checks pass and the row counts are equal. Counts do not change when rows are reordered or swapped. A copy is compared with another copy, and both are broken in the same way.
- Structure: Sameness is never absolute. It is a claim that no observation on a declared list distinguishes the two, checked in layers (what is there, how it looks, how it is arranged, how it behaves) against a stated tolerance, with the strongest comparison that can be afforded. It needs the original and not a second copy, two readings from the same moment, and the very thing that was tested and not a rebuild of it. A pass is dated to the list used, and the list grows with every case that got through. Every "A is B" owes a pass that looks for where A is not B.
- Arrives at: sameness (new; from SS Automation; borrowed from observational equivalence in programming-language theory; Karant's parallel word is seatworthiness, from seaworthiness)
- Ideas: b02-011, b02-063, b02-093, b02-187, b02-205, b02-217, b02-398
- Gaps: D10
- Sources: karant/.claude/skills/refactor/SKILL.md:45; ss-automation/.claude/invariants/behavior-invariants.md:196; karant/docs/record/bending-semantic-space.md:154; karant/CONTEXT.md:3692
- Analogy: "seaworthiness — certified fit to leave harbor" | karant/CONTEXT.md:3697
- State: part: a parity test exists for obligations; a rename is accepted today on the checks and equal row counts, and the entry and the layered check against a stated list are planned
- Links: 1.3 (what makes a thing the same thing); 1.19 ("same", taken for granted there); 2.2; 2.15; 2.22; 9.17 (parity); 14.26 (a move made in steps, each shown equal)
- Leans on: claim (2.1); observation (2.4); check (2.8); reading (8.1)

### 2.14 The one who made it cannot be the one who says it is right
- Asks: Whose yes counts?
- Situation: A suite is written, run and judged by one worker on one machine, and reports itself sound. Two reviews by the same model are counted as two approvals.
- Structure: Asked whether it is finished, a maker answers from what it meant to do; a checker reads what is there. Trust in a verdict comes from what the checker does not share with the checked, and that is never all or nothing. It is stated per axis: who wrote it, on what machine, with what state, by what engine, with what to gain. An axis that does not hold is said. Two checks that share a cause are one. A second helper repeats the first one's blind spot, so the checker's task is to break the thing. A worker's own report is evidence only of what the worker said; a step is either verified by the platform or attested by its doer, never both; and reviewing evidence the maker supplied moves trust without creating any.
- Arrives at: independence (new; from Karant; borrowed from independent verification and validation, NASA and IEEE 1012)
- Ideas: b02-007, b02-046, b02-067, b02-071, b02-084, b02-101, b02-110, b02-229, b02-283, b02-284, b02-290, b02-308, b02-317, b02-331, b02-340
- Gaps: D4
- Sources: karant/CONTEXT.md:2328; karant/docs/record/bending-semantic-space.md:178; org-brain/docs/agent-bus/README.md:140; org-brain/docs/reporting-standard/README.md:46
- Analogy: "a second body helping produces the same blind spot twice in parallel" | karant/docs/record/gaps.jsonl:531
- State: part: a claimant never discharges its own obligation, a grader is a separate subagent, and the writer's checker is a different party that is handed the writer's grounds; saying which axes hold is planned
- Links: 2.8; 2.15; 2.18; 3.9 (no one decides on their own work); 4.17 (the one who did it does not accept it); 8.10 (grader); 12.20 (shared fate); 14.8 (separation of duties)
- Leans on: evidence (2.7); check (2.8); verdict (2.18); approval (3.11); doer (4.6); run (4.7); report (6.26); step (7.7)

### 2.15 A reader test shows agreement on the questions asked, and nothing more
- Asks: How do we know that a book, a rule or a brief was understood?
- Situation: A book is given to a fresh reader, who answers ten questions correctly. The writer of the book wrote the questions. The report says "the reader understood".
- Structure: Understanding cannot be observed; answers can. A reader test is a sameness claim between what the writer meant and what the reader took, and it holds only for the questions put. The questions and their key are written before the run by someone other than the writer. Each wrong option names one particular misreading, so a wrong answer is a diagnosis. Where writer and reader run on the same model, that axis of independence does not hold, and it is said. The report reads "agreed with the key on N of M questions, for this version", never "understood".
- Arrives at: reader test (new; from Org Brain, the fresh-reader practice; borrowed from conformance testing, as in Karant's "Semantic conformance")
- Ideas: b02-010, b04-152
- Gaps: D5
- Sources: karant/CONTEXT.md:3605; karant/.claude/skills/quizz/SKILL.md:34; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:96
- Analogy: "A conformance suite an agent wrote for itself certifies nothing." | karant/CONTEXT.md:3617
- State: part: every book is judged by a writer, an editor and a fresh reader; the word, the key written beforehand and the stated limit of the result are planned
- Links: 2.11; 2.13; 2.14; 0.8 (book); 0.20 (write for a reader who saw nothing that came before)
- Leans on: book (0.8); given (0.16); claim (2.1); sameness (2.13); independence (2.14); rule (3.18); run (4.7); brief (6.19); report (6.26)

### 2.16 Only a first-hand source can settle a claim; the rest can point to it
- Asks: Which sources may a claim rest on?
- Situation: A feature is built to an interface's documentation. The interface sends something else, and the code does nothing, silently. A summary of a discussion keeps a possibility that was raised as if it were what was decided.
- Structure: Sources differ by how many hands the matter has passed through. The thing itself, or a record of it, is first-hand. Documentation, a summary, a relayed test result, a remembered line and a model's answer are further off, the model's answer last. Far sources are for finding the near one. Each is graded by its kind and its interest, apart from its argument; a relayed result keeps who ran it, on what and when, and is never restated as one's own; material taken from elsewhere records the exact version taken; a status rests on a first-hand source or takes a named lower value; and a source that does not bear on the question is said not to.
- Arrives at: primary source (new; from Karant and SS Automation; borrowed from historiography)
- Ideas: b02-006, b02-032, b02-044, b02-047, b02-098, b02-113, b02-163, b02-202, b02-291, b02-306, b02-310, b02-325, b02-326, b02-333, b02-335, b02-367, b08-139
- Gaps: none
- Sources: karant/.claude/skills/ask-matt/PHASE-BOUNDARIES.md:44; karant/docs/spec/RUNNER.md:358; ss-automation/.claude/commands/explore.md:444; org-brain/docs/reporting-standard/AGENT-INSTRUCTIONS.md:36
- Analogy: "must not launder someone else's assertion into its own" | karant/docs/spec/RUNNER.md:358
- State: part: a report's status is set from a primary source, and a person's word alone gives the lower status unverified; outside knowledge is read where it lives with its revision recorded; a ranked list of source kinds is planned
- Links: 2.3; 2.4; 2.17; 0.10 (citation and quotation); 6.28 (where a text came from); 6.29 (out-of-band)
- Leans on: record (1.1); status (1.9); claim (2.1); value (10.1)

### 2.17 What the system wrote itself may guide a search and may never be quoted back as evidence
- Asks: How is the platform kept from citing itself?
- Situation: The product writes a draft. Someone downloads it and uploads it again among the customer's documents. The next answer quotes it as a source.
- Structure: Each piece of text carries a mark of what it may be used for: quoted as evidence, used to inform and to find but not quoted, or not used at all. The mark shows the class of the source, and it travels inside the content, because that is the only place that survives the route a person takes. Generated records and received records are kept in separate stores with one vocabulary. Whether a thing has been run, and what may be done with it once it has, are two separate fields.
- Arrives at: citable (new; from Karant; its pair "admissible" is borrowed from the law of evidence)
- Ideas: b02-081, b02-082, b02-096, b02-097, b02-107, b02-115, b02-314, b00-063, b06-081
- Gaps: none
- Sources: karant/docs/spec/FACTORY.md:466; karant/docs/spec/SPRINTS.md:4579; karant/docs/record/fact-graph-toolbox-recon-2026-0915.md:35; karant/docs/record/gaps.jsonl:393
- Analogy: none
- State: planned
- Links: 1.16 (a statement and its author); 2.3; 2.16; 6.28 (relay); 7.8 (deliverable); 7.12 (what is delivered says what is missing)
- Leans on: record (1.1); person (1.12); evidence (2.7); run (4.7); done (4.20); store (5.1); route (15.1)

### 2.18 A check ends in one of three words, and "looks right" is not one of them
- Asks: What may a check say when it is over?
- Situation: A reviewer writes "confirmed with caveats" on six claims. Nobody can tell which of the six were observed and which were only read. Elsewhere an unscored metric is shown as 0 and an unrecognised decision as approved.
- Structure: The result of a check is a record with a value from a closed list. The sources agree on three: observed to be so, observed not to be so, could not be settled. The third names the probe that would settle it, what is missing and the risk of going on without it. Not enough evidence is the third value, never the first. A run that was done wrongly is a separate matter: it is kept and left out. A partial pass on a condition that matters counts as a failure. A verdict quotes the observation and states its scope so that nobody widens it, lists the evidence for, against and missing, reports the smaller true set and what was dropped, and says what follows from each outcome.
- Arrives at: verdict (new; from Karant, the verifier's contract; narrowed from the courtroom word)
- Ideas: b02-003, b02-012, b02-017, b02-042, b02-140, b02-181, b02-182, b02-184, b02-203, b02-225, b02-230, b02-280, b02-281, b02-338, b02-339, b02-358, b02-388, b04-062
- Gaps: D8
- Sources: karant/.claude/agents/verifier.md:27; ss-automation/.claude/commands/README.md:119; ss-automation/docs/guides/thinking-tuple-protocol.md:234; org-brain/harness/skills/web-app-grader/SKILL.md:38
- Analogy: "A covered verdict without named carriers is a mood, not a verdict." | karant/.claude/skills/scenario-test/SKILL.md:46
- State: part: partial values exist in two places ("partly met" in a delivery report; PASS, REVISE or BLOCKED from a grader), a piece of evidence is nothing yet, produced, verified or rejected, and an invalid experiment is kept and left out; one stated set of verdict values is planned
- Links: 1.9 (status); 1.10 (unknown); 2.8; 2.10; 2.19; 2.20; 4.17 (acceptance); 4.20 (done is read from one named record); 8.14 (known verdict); 8.21 (invalid experiment)
- Leans on: record (1.1); claim (2.1); scope (2.2); observation (2.4); evidence (2.7); check (2.8); decision (3.7); run (4.7); done (4.20); report (6.26); metric (8.3); value (10.1)

### 2.19 How sure is not how right
- Asks: What does a confidence figure or a confidence word tell us?
- Situation: A model answers a question with high confidence, and the answer is wrong. A low figure comes back, and it could mean that the documents are silent, that the file is missing or that the question was unclear.
- Structure: Confidence describes the judgment and not the world: how concentrated the answer was. It is not the chance of being right and not permission to act, and where it has been calibrated it holds over a group of decisions and certifies no single one. A confidence word in a report is therefore tied to something that can be checked: it may not exceed the strongest evidence reached, and it is given together with what the remaining doubt consists of.
- Arrives at: confidence (new; from Org Brain and Karant, the guidance on typed judgments; narrowed from statistics)
- Ideas: b02-016, b02-144, b02-216, b02-279, b02-329, b02-330, b02-378, b02-389
- Gaps: none
- Sources: org-brain/.claude/skills/typesafe-ai/SKILL.md:194; karant/docs/record/typesafe-smart-software-recon-2026-0920.md:486; ss-automation/.claude/validations/2026-01-03-validate-requires-progressive-evidence.md:515; ss-automation/.claude/invariants/TEMPLATE.md:86
- Analogy: none
- State: part: the guidance on judgments from models is written and in use; a confidence word tied to the evidence reached is planned
- Links: 2.7; 2.18; 8.11 (score); 8.17 (calibrate); 11.9 (how sure it is says whether to act)
- Leans on: given (0.16); evidence (2.7); decision (3.7); report (6.26)

### 2.20 A truth is concluded and can be overturned; the facts under it cannot
- Asks: When may we say that something is known?
- Situation: A memory line says a piece of work is pending. The tracker closed it a month ago. Nothing tied the line to the fact it was formed on, so nothing told the line to change.
- Structure: What is known about a claim is never stored as a bare line. It is worked out from the verdicts on record: this is so, within this scope, by evidence of this strength, as of this date. It names the facts and assumptions it rests on, so that when one is replaced everything standing on it can be found. It goes stale when its scope changes; a verdict put off names what would reopen it; and "unchanged", after something underneath has changed, is itself a verdict that was checked. A fact is a record and stays. A truth is a projection and moves.
- Arrives at: truth (new; from Karant, findings F-003 and F-009; the dependence on recorded grounds is Doyle's truth maintenance, 1979)
- Ideas: b02-086, b02-169, b02-295, b02-302, b02-334
- Gaps: C6
- Sources: karant/docs/record/bending-semantic-space.md:202; karant/CONTEXT.md:1626; org-brain/knowledge/decisions/CD-070.md:19; karant/docs/record/maturity-ladders.md:162
- Analogy: "Truth has units, and they are scope-bearing" | karant/docs/record/bending-semantic-space.md:202
- State: part: a hypothesis's status is computed from valid findings within its scope and is never set by hand; the same for any claim, and "rests on" links for knowledge records, are planned
- Links: 1.4 (projection); 1.9 (status); 2.2; 2.3; 2.18; 2.23; 9.4 (saying that something is so does not make it so); 13.15 (stale)
- Leans on: record (1.1); projection (1.4); claim (2.1); scope (2.2); fact (2.3); evidence (2.7); verdict (2.18); memory (11.5); stale (13.15)

### 2.21 Two sound readings that disagree are a finding, not a fault
- Asks: What is done when two things we have reason to believe cannot both be so?
- Situation: The document says the time limit is 30 seconds and the settings file says 60. A fresh browser shows the new page and the developer's browser shows the old one. A workflow is marked failed, and the file it was meant to write is there and correct.
- Structure: The first move is not to pick a winner and not to average. Both readings are kept, the conflict is flagged where a reader will see it, and a direct look is taken. The result is recorded in three parts: what conflicted, which side the look supported, and why the conflict existed. Often both were sound and something changed between them, or the difference lay in the one looking. Putting sources together is this act: resolving what conflicts and naming what is still missing and open. A list of sources is not that.
- Arrives at: contradiction (new; from SS Automation, the consolidate command)
- Ideas: b02-054, b02-136, b02-137, b02-138, b02-297, b02-327, b02-345, b06-099
- Gaps: none
- Sources: ss-automation/.claude/commands/consolidate.md:423; karant/docs/record/desk-verification-2026-0921.md:87; karant/docs/record/scouting-memory-2026-0917.md:30; ss-automation/.claude/bug-hunts/2026-01-05-flag-patterns-not-rendering-in-browser.md:115
- Analogy: none
- State: part: one rule exists (outside documents never override approved ones; a clash is recorded and asked); recording a conflict in three parts is planned
- Links: 2.4; 2.7; 2.22; 2.23; 3.21 (when two rules apply, the winner was named beforehand)
- Leans on: done (4.20); setting (5.11); reading (8.1)

### 2.22 The disagreement ends when the missing dimension is named, and the name is new knowledge
- Asks: How can two views that contradict each other both be right, and what is gained by finding out how?
- Situation: The person in charge says the test passed; the log says it failed. A limit is written down as a property of the product; it was a property of the machine it was measured on. A run is reported as completed, and the customer asks why nothing was achieved.
- Structure: Each of two conflicting claims leaves out the same thing: where, when, as whom, about which subject, at which layer, or whether it speaks of what is or of what ought to be. Stated without it, they collide. Once it is named, each is true at its own place along it, and the conflict is gone without either having been wrong. The named thing is then knowledge in its own right: from now on every claim of that kind states it, as one more line of scope, and axes once told apart are reported apart and never folded into one winner. The owner ties this to thesis, antithesis and synthesis, the triad of dialectic usually credited to Hegel, whom the sources do not name. The sources carry the mechanism in three records: attach the scope to the claim (F-003); every "A is B" owes where A is not B, because likeness is noticed unasked and difference only when hunted (F-007); and facts are ordered by directness while values are ordered by who is in charge, two orderings and not one (F-011, which cites Hume on is and ought).
- Arrives at: none (links to scope, 2.2)
- Ideas: b02-008, b02-083, b02-311
- Gaps: none
- Sources: karant/docs/record/bending-semantic-space.md:65; karant/docs/record/bending-semantic-space.md:154; karant/docs/record/bending-semantic-space.md:241; org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:78
- Analogy: "Analogy compresses along the *matched* dimension and silently drops unmatched ones" | karant/docs/record/bending-semantic-space.md:168
- State: planned
- Links: 2.2; 2.7; 2.13; 2.21; 3.22 (on what is so the record wins; on what is wanted the principal does); 11.14 (an "X or Y" question has a fixed set of answers; the thinking side, if the owner's earlier work on the triad is found)
- Leans on: record (1.1); person (1.12); claim (2.1); scope (2.2); fact (2.3); knowledge (2.28); run (4.7); ask (4.12); value (10.1); mechanism (12.1)

### 2.23 Being wrong is put right by adding, and the reason is kept
- Asks: What happens to a conclusion that turns out to be wrong?
- Situation: A fact in a specification is found to be wrong and is mentioned in conversation. The document is not changed, and the error is copied into three later decisions.
- Structure: A truth that is overturned is not erased, because the record of having concluded it is a fact. A later verdict is added that names the earlier one, says what kind of reversal it is, and keeps three things: what was believed, what is so, and why the confusion arose. The earlier record stays as written, with the confidence it stated. A correction given to a person says what they had right before what they had wrong, and misreadings of the same kind are queued to be checked. Saying it in conversation is not correcting it.
- Arrives at: none (links to verdict, 2.18)
- Ideas: b02-072, b02-346, b02-385, b02-393, b02-394, b04-078
- Gaps: none
- Sources: karant/docs/record/gaps.jsonl:445; ss-automation/.claude/bug-hunts/2026-01-05-pdf-s3-upload-timeout.md:148; ss-automation/.claude/validations/2026-01-04-pdf-generation-two-path-understanding.md:191; karant/CLAUDE.md:1177
- Analogy: "'we were wrong once' becomes an audit trail, not an apology" | karant/docs/record/gaps.jsonl:445
- State: part: a record is never rewritten, and a changed rule is a new record that supersedes the old one; the three parts of a correction are planned
- Links: 1.1 (what was written stays written); 1.16 (a statement is taken back by a second statement); 2.20; 2.21; 2.25; 3.26 (supersede)
- Leans on: given (0.16); record (1.1); person (1.12); fact (2.3); verdict (2.18); confidence (2.19); truth (2.20); decision (3.7)

### 2.24 Why it happened is a claim like any other
- Asks: How do we know the cause of a fault?
- Situation: A fault is explained in a fluent paragraph, a fix is proposed in the same breath, and both are accepted. The same fault returns a week later: the explanation was a story fitted to the fix.
- Structure: A chain of causes is a story, and a story persuades whether or not it is true. So each link cites its evidence or is marked as inferred; what was known at the time is kept apart from what is known now; a cause is told from a coincidence by a written "had this been different"; several guesses are ranked and each ends as ruled out, confirmed or uncertain, with the trail of what was ruled out; the fault is made to happen again before anything is fixed; and the explanation is kept apart from the remedy. A past fault has three stretches (what seeded it, what hid it, what exposed it), and the hiding says most about the system. The order in which evidence is strong is not the order in which to look. An inquiry may also end in "not a fault".
- Arrives at: none (links to claim, 2.1)
- Ideas: b02-018, b02-019, b02-020, b02-021, b02-022, b02-023, b02-049, b02-058, b02-133, b02-142, b02-143, b02-145, b02-146, b02-172, b02-178, b02-179, b02-218, b02-272, b02-273, b02-343
- Gaps: none
- Sources: karant/.claude/skills/why/SKILL.md:38; karant/.claude/skills/why/SKILL.md:52; ss-automation/.claude/commands/trace.md:88; ss-automation/.claude/analyses/2026-01-03-metacognition-skill-analysis.md:412
- Analogy: "A cause that required knowing the future is not a cause; it is a wish." | karant/.claude/skills/why/SKILL.md:45
- State: part: the skill for finding why a run failed names the cause with its record, apart from the fix, and says what was not checked; the rest is planned
- Links: 2.7; 2.11; 2.25; 11.15 (a fault gets several explanations before any is tested); 13.14 (experience); 15.17 (the investigation route)
- Leans on: link (0.7); claim (2.1); evidence (2.7)

### 2.25 A mistake carries a kind, and the kind is what travels
- Asks: How does one failure teach anything about the next?
- Situation: Lessons are written one per incident. A founding list of kinds drawn from memory has eight, all from one week. A blind draw over the record finds the kind that dominates its whole history, which memory had hidden completely.
- Structure: What carries evidence to a claim is nearly always unstated, and it is silent while it holds and loud when it fails. So the unstated steps are found by mining failures and kept as a register: one row per kind, with the tacit claim, the check that exposes it and the dated cases that earned it. A kind with no case does not enter; the register is reseeded by a mechanical draw and not from recall; and after a failure every assumption is asked two things: was it checked, and did it hold.
- Arrives at: none (links to warrant, 0.23)
- Ideas: b02-079, b02-132, b02-141, b02-190
- Gaps: C10
- Sources: karant/docs/agents/assumption-types.md:8; karant/docs/record/gaps.jsonl:439; karant/scripts/mistake.mjs:19; ss-automation/.claude/analyses/2026-01-03-metacognition-skill-analysis.md:435
- Analogy: "presuppositions are SILENT when satisfied and LOUD on FAILURE" | karant/docs/record/gaps.jsonl:439
- State: planned
- Links: 2.9; 2.23; 2.24; 2.26; 0.23 (warrant: the step from grounds to claim is written down)
- Leans on: record (1.1); claim (2.1); evidence (2.7); check (2.8); step (7.7); memory (11.5)

### 2.26 A note is what was learned in passing, good enough to get through
- Asks: Where does what is noticed during the work go, before anyone has had time to check it?
- Situation: A fault is fixed late in the day. Why one path was taken and two were dropped is clear for an hour and written nowhere. Three weeks later the same fault returns: the one line left as an open item was never acted on.
- Structure: The one doing the work learns things no later reader can rebuild: why a path was taken, what a tool really did, what went wrong and what was done about it. A note takes this down at once, in a few minutes, in one of a small number of stated kinds, each with its own short form, ending where it can in one sentence. It is the writer's interpretation, kept apart from the observation it rests on, and it makes no claim to have been checked: it is good enough to get through, and is marked so. Kept in order, notes are a journal. A ledger with one row per failure of one's own, and a list of gaps noticed and left standing, are things of the same kind.
- Arrives at: note (new; from Org Brain, the owner's words of 22 Dec 2026, and SS Automation's journal command; the tradition he named is Andy Matuschak's working notes; the section also defines journal, new, from SS Automation)
- Ideas: b02-025, b02-126, b02-149, b02-151, b02-152, b02-164, b02-165, b02-287, b02-318, b02-364, b02-386, b01-083, b01-089, b13-027
- Gaps: G7
- Sources: ss-automation/.claude/commands/journal.md:68; ss-automation/.claude/journals/README.md:5; karant/docs/record/precondition-failures.jsonl:1; org-brain/docs/agent-bus/profiles/TEMPLATE.md:20
- Analogy: "Think of journals as lightweight, fast decision logs" | ss-automation/.claude/journals/README.md:5
- State: part: a platform agent's profile keeps its lessons and mistakes, a work item on the bus keeps dated progress entries, and a run keeps its findings; a journal with kinds and forms is planned, and its store is built with its first reader
- Links: 1.16 (statement); 2.4; 2.25; 2.27; 13.14 (experience); 15.7 (the journal route, which links here for journal)
- Leans on: claim (2.1); observation (2.4); check (2.8); done (4.20); ledger (10.15)

### 2.27 A note becomes knowledge by a stated path, not by being repeated
- Asks: When does something one worker noticed become something everyone may rely on?
- Situation: Five journal entries are written in four weeks. Two became decision records, and those two were written after the decision. None carries the tag that was meant to send it onward, and the weekly review never ran.
- Structure: Between a note and knowledge lies a path with named steps: what happened, how to make it happen again, what it was taken to mean, the pattern across several cases, the rule. Each step has its own home and its own test: counted cases, a stated confidence that decides how far the pattern travels, and a count of how often it was used and how often it worked. Many notes saying the same thing are the signal to move one up. What arrives names the note or incident it came from. The one who wrote the note does not move it up and does not approve its own change.
- Arrives at: none (said in plain words; the word for it is promote, defined later at 3.20)
- Ideas: b02-134, b02-153, b02-155, b02-157, b02-170, b02-176, b02-196, b02-255, b02-276, b02-307
- Gaps: G7
- Sources: ss-automation/.claude/commands/journal.md:829; ss-automation/.claude/commands/README.md:344; ss-automation/.claude/evolution/2026-01-05-data-visualization-principles.md:321; org-brain/knowledge/standards/STD-GOV-007.md:12
- Analogy: "Inboxes only work if you trust how they're drained" | org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:91
- State: part: a lesson binds only once a decision promotes it into a standard or a default, and an AI agent never promotes a project's answer into company knowledge; the steps before that are planned
- Links: 2.26; 2.28; 3.20 (promote: a proposal binds only after a decision promotes it); 12.26 (a mechanism is earned by a recorded breach); 14.29 (nothing is generalised ahead of need); 15.8 (the graduation route)
- Leans on: record (1.1); confidence (2.19); note (2.26); journal (2.26); knowledge (2.28); decision (3.7); rule (3.18); decision record (3.24); signal (6.12); step (7.7); pattern (14.1)

### 2.28 What is known is kept apart from what happened
- Asks: What is knowledge here, and how does it differ from the record of events?
- Situation: One folder holds "we chose this store on this date because of that" beside "this store supports clustering", with the same header on both. A reader cannot tell which of the two a later event could make untrue.
- Structure: One line tells what happened: it has a date and a because, and nothing later changes it. The other says how things are: it stands without a story, can be put together with others, and can stop being so. The test of Book 1 sorts them: could anything that happens later change whether it is true? What can is knowledge. It is what the dictionary and the books keep, sorted by how often it changes and by who may override it. It is distinct from the record of events and from the engine that applies it: two workers with different records disagree about facts and can repair it; two with different knowledge mean different things by the same word, and nothing is raised.
- Arrives at: knowledge (new; from Karant, "Knowledge base", borrowed from expert systems: knowledge base, working memory, inference engine; SS Automation's split of episodic from semantic memory is from cognitive science)
- Ideas: b02-174, b02-298, b06-163
- Gaps: B6
- Sources: ss-automation/docs/guides/memory-systems.md:357; karant/CONTEXT.md:3574; org-brain/knowledge/README.md:7; ss-automation/.claude/diagrams/thinking-process-architecture.md:1125
- Analogy: "I remember when I tried to deploy on Friday and it failed..." | ss-automation/docs/guides/consciousness-architecture.md:107
- State: part: knowledge records exist in six classes and decision records are dated, in one folder with one header; the rule that tells the two kinds apart, and its reason, are planned
- Links: 0.4 (dictionary); 0.5 (entry); 0.8 (book); 1.1 (record); 1.17 (age test); 2.20; 2.27; 2.29; 11.5 (memory); 16.1 (the four sides)
- Leans on: dictionary (0.4); book (0.8); record (1.1); event (1.2); fact (2.3); store (5.1)

### 2.29 Written knowledge drifts from practice, and is read against it at set times
- Asks: How is knowledge kept true once it is written?
- Situation: A rule says a check is run before every release. For two months nobody has run it, and nothing failed, so nothing brought the rule back to anyone's mind.
- Structure: Knowledge can stop matching what is done without any failure. So it is read against practice at set times, from the notes and records of the period, and the next reading is dated. What is found falls into four classes: practice got better than the text, practice got worse, a new pattern, an abandoned one. The direction decides the act: the text is brought up to practice, or practice is brought back to the text. Written principles describe what is done, not what is wished, and learned patterns that are no longer used expire.
- Arrives at: none (links to drift, 0.14)
- Ideas: b02-154, b02-197, b02-198, b02-252, b02-365, b08-067
- Gaps: W3
- Sources: ss-automation/.claude/evolution/2026-01-04-principle-first-architecture-complete.md:559; ss-automation/.claude/commands/evolve.md:1393; ss-automation/.claude/evolution/2026-01-04-principle-first-architecture-complete.md:603; karant/CLAUDE.md:249
- Analogy: "A BANNER DOES NOT HAVE TO DRIFT TO BECOME FALSE. THE PRODUCT CAN MOVE UNDERNEATH IT." | karant/CLAUDE.md:249
- State: part: a knowledge record carries a retirement trigger; reading knowledge against practice at set times is planned
- Links: 0.14 (drift, defined there; this section links to it for knowledge against practice); 2.5; 2.28; 12.19 (a check fires at a change, on a clock from outside, or not at all); 13.15 (stale); 15.19 (a route nobody has run lately)
- Leans on: drift (0.14); record (1.1); check (2.8); note (2.26); knowledge (2.28); rule (3.18); run (4.7); done (4.20); reading (8.1); pattern (14.1); mind (16.1)

## Fates

b02-001 placed 2.7
b02-002 placed 2.8
b02-003 placed 2.18
b02-004 placed 2.5
b02-005 placed 2.4
b02-006 placed 2.16
b02-007 placed 2.14
b02-008 placed 2.22
b02-009 out local: how one skill resumes its reading of session logs
b02-010 placed 2.15
b02-011 placed 2.13
b02-012 placed 2.18
b02-013 placed 2.10
b02-014 placed 2.11
b02-015 placed 2.7
b02-016 placed 2.19
b02-017 placed 2.18
b02-018 placed 2.24
b02-019 placed 2.24
b02-020 placed 2.24
b02-021 placed 2.24
b02-022 placed 2.24
b02-023 placed 2.24
b02-024 placed 2.10
b02-025 placed 2.26
b02-026 placed 2.10
b02-027 merged b02-098
b02-028 placed 2.8
b02-029 placed 2.10
b02-030 placed 2.3
b02-031 placed 2.10
b02-032 placed 2.16
b02-033 placed 2.11
b02-034 placed 2.12
b02-035 placed 2.11
b02-036 placed 2.11
b02-037 placed 2.3
b02-038 placed 2.12
b02-039 placed 2.12
b02-040 placed 2.10
b02-041 placed 2.12
b02-042 placed 2.18
b02-043 placed 2.12
b02-044 placed 2.16
b02-045 placed 2.2
b02-046 placed 2.14
b02-047 placed 2.16
b02-048 placed 2.12
b02-049 placed 2.24
b02-050 placed 2.8
b02-051 merged b02-002
b02-052 merged b02-003
b02-053 placed 2.12
b02-054 placed 2.21
b02-055 merged b02-005
b02-056 placed 2.12
b02-057 merged b02-005
b02-058 placed 2.24
b02-059 placed 2.10
b02-060 placed 2.10
b02-061 placed 2.6
b02-062 placed 2.8
b02-063 placed 2.13
b02-064 placed 2.8
b02-065 placed 2.1
b02-066 merged b02-082
b02-067 placed 2.14
b02-068 placed 2.4
b02-069 placed 2.8
b02-070 placed 2.7
b02-071 placed 2.14
b02-072 placed 2.23
b02-073 placed 2.1
b02-074 placed 2.5
b02-075 merged b02-043
b02-076 placed 2.12
b02-077 placed 2.10
b02-078 merged b02-035
b02-079 placed 2.25
b02-080 placed 2.7
b02-081 placed 2.17
b02-082 placed 2.17
b02-083 placed 2.22
b02-084 placed 2.14
b02-085 placed 2.11
b02-086 placed 2.20
b02-087 placed 2.8
b02-088 placed 2.5
b02-089 moved 12: it records how a rule became a mechanism
b02-090 placed 2.2
b02-091 placed 2.11
b02-092 merged b02-113
b02-093 placed 2.13
b02-094 moved 8: a count that misleads is a question of measuring
b02-095 merged b02-074
b02-096 placed 2.17
b02-097 placed 2.17
b02-098 placed 2.16
b02-099 merged b02-026
b02-100 placed 2.10
b02-101 placed 2.14
b02-102 placed 2.4
b02-103 placed 2.1
b02-104 placed 2.2
b02-105 placed 2.2
b02-106 placed 2.11
b02-107 placed 2.17
b02-108 merged b02-026
b02-109 merged b02-096
b02-110 placed 2.14
b02-111 placed 2.2
b02-112 merged b02-063
b02-113 placed 2.16
b02-114 merged b02-113
b02-115 placed 2.17
b02-116 placed 2.1
b02-117 placed 2.3
b02-118 placed 2.6
b02-119 placed 2.8
b02-120 placed 2.2
b02-121 placed 2.2
b02-122 moved 5: finding an untested boundary is a method for infrastructure
b02-123 moved 5: kinds of boundary between running parts belong to infrastructure
b02-124 placed 2.7
b02-125 placed 2.7
b02-126 placed 2.26
b02-127 moved 12: a scan that refuses stand-ins in what ships is a mechanism
b02-128 merged b02-121
b02-129 merged b02-368
b02-130 merged b02-193
b02-131 merged b02-194
b02-132 placed 2.25
b02-133 placed 2.24
b02-134 placed 2.27
b02-135 merged b02-149
b02-136 placed 2.21
b02-137 placed 2.21
b02-138 placed 2.21
b02-139 merged b02-166
b02-140 placed 2.18
b02-141 placed 2.25
b02-142 placed 2.24
b02-143 placed 2.24
b02-144 placed 2.19
b02-145 placed 2.24
b02-146 placed 2.24
b02-147 out later: a retrieval command; belongs to the tools phase
b02-148 placed 2.4
b02-149 placed 2.26
b02-150 merged b02-149
b02-151 placed 2.26
b02-152 placed 2.26
b02-153 placed 2.27
b02-154 placed 2.29
b02-155 placed 2.27
b02-156 merged b02-134
b02-157 placed 2.27
b02-158 placed 2.4
b02-159 out duplicate-of-book: Book 1 already says a record is never edited
b02-160 merged b02-146
b02-161 placed 2.4
b02-162 placed 2.8
b02-163 placed 2.16
b02-164 placed 2.26
b02-165 placed 2.26
b02-166 placed 2.7
b02-167 placed 2.7
b02-168 placed 2.2
b02-169 placed 2.20
b02-170 placed 2.27
b02-171 placed 2.4
b02-172 placed 2.24
b02-173 merged b02-162
b02-174 placed 2.28
b02-175 merged b02-176
b02-176 placed 2.27
b02-177 merged b02-022
b02-178 placed 2.24
b02-179 placed 2.24
b02-180 placed 2.11
b02-181 placed 2.18
b02-182 placed 2.18
b02-183 placed 2.12
b02-184 placed 2.18
b02-185 placed 2.1
b02-186 merged b02-136
b02-187 placed 2.13
b02-188 placed 2.4
b02-189 placed 2.4
b02-190 placed 2.25
b02-191 merged b02-124
b02-192 merged b02-368
b02-193 placed 2.2
b02-194 placed 2.2
b02-195 placed 2.3
b02-196 placed 2.27
b02-197 placed 2.29
b02-198 placed 2.29
b02-199 merged b02-166
b02-200 merged b02-166
b02-201 moved 3: weighing a decision against earlier decisions is governing
b02-202 placed 2.16
b02-203 placed 2.18
b02-204 placed 2.8
b02-205 placed 2.13
b02-206 placed 2.4
b02-207 placed 2.4
b02-208 merged b02-189
b02-209 moved 8: a rule about how a measure is computed and shown
b02-210 placed 2.12
b02-211 merged b02-067
b02-212 moved 12: where and how often limits are checked is enforcement
b02-213 placed 2.2
b02-214 placed 2.7
b02-215 merged b02-359
b02-216 placed 2.19
b02-217 placed 2.13
b02-218 placed 2.24
b02-219 placed 2.12
b02-220 merged b02-367
b02-221 placed 2.7
b02-222 merged b02-113
b02-223 placed 2.2
b02-224 merged b02-181
b02-225 placed 2.18
b02-226 moved 8: a number shown against its own history is measuring
b02-227 merged b02-124
b02-228 moved 15: fill-in checklists per domain are manual material
b02-229 placed 2.14
b02-230 placed 2.18
b02-231 moved 8: where a threshold comes from is a question of measuring
b02-232 merged b02-117
b02-233 merged b02-219
b02-234 merged b02-213
b02-235 placed 2.2
b02-236 merged b02-216
b02-237 merged b02-124
b02-238 merged b02-359
b02-239 placed 2.7
b02-240 merged b02-368
b02-241 out later: storage tiers of a memory tool
b02-242 placed 2.10
b02-243 merged b02-242
b02-244 placed 2.12
b02-245 out local: a detail of dead-code detection in one project
b02-246 merged b02-270
b02-247 merged b02-270
b02-248 merged b02-213
b02-249 merged b02-270
b02-250 merged b02-204
b02-251 merged b02-198
b02-252 placed 2.29
b02-253 merged b02-162
b02-254 merged b02-270
b02-255 placed 2.27
b02-256 out later: a retrieval setting; belongs to the tools phase
b02-257 out too-thin: one configuration line; nothing shows agreement makes a derivation sound
b02-258 merged b02-153
b02-259 merged b02-155
b02-260 merged b02-367
b02-261 merged b02-368
b02-262 moved 5: sorting a failure by the boundary it crossed is infrastructure
b02-263 merged b02-359
b02-264 merged b02-273
b02-265 placed 2.5
b02-266 merged b02-364
b02-267 merged b02-255
b02-268 out local: a routing table in one kernel file
b02-269 merged b02-124
b02-270 placed 2.1
b02-271 merged b02-368
b02-272 placed 2.24
b02-273 placed 2.24
b02-274 merged b02-162
b02-275 merged b02-367
b02-276 placed 2.27
b02-277 merged b02-377
b02-278 moved 8: a test for the question put to a judging model
b02-279 placed 2.19
b02-280 placed 2.18
b02-281 placed 2.18
b02-282 placed 2.1
b02-283 placed 2.14
b02-284 placed 2.14
b02-285 placed 2.9
b02-286 merged b02-023
b02-287 placed 2.26
b02-288 moved 3: what may be kept of a person's typed words is governing
b02-289 placed 2.4
b02-290 placed 2.14
b02-291 placed 2.16
b02-292 merged b02-283
b02-293 placed 2.10
b02-294 placed 2.3
b02-295 placed 2.20
b02-296 moved 4: acceptance, and what only informs it, belong to closing work
b02-297 placed 2.21
b02-298 placed 2.28
b02-299 placed 2.4
b02-300 merged b02-102
b02-301 merged b02-042
b02-302 placed 2.20
b02-303 placed 2.11
b02-304 moved 8: versioning the method of an experiment is measuring
b02-305 out duplicate-of-book: the glossary entry Grounded case says this
b02-306 placed 2.16
b02-307 placed 2.27
b02-308 placed 2.14
b02-309 placed 2.7
b02-310 placed 2.16
b02-311 placed 2.22
b02-312 placed 2.11
b02-313 placed 2.1
b02-314 placed 2.17
b02-315 placed 2.3
b02-316 placed 2.3
b02-317 placed 2.14
b02-318 placed 2.26
b02-319 merged b02-076
b02-320 merged b02-043
b02-321 placed 2.12
b02-322 merged b02-096
b02-323 moved 6: an act in public that cannot be withdrawn is communication
b02-324 placed 2.10
b02-325 placed 2.16
b02-326 placed 2.16
b02-327 placed 2.21
b02-328 out later: retrieval tuning; belongs to the tools phase
b02-329 placed 2.19
b02-330 placed 2.19
b02-331 placed 2.14
b02-332 merged b02-071
b02-333 placed 2.16
b02-334 placed 2.20
b02-335 placed 2.16
b02-336 out later: a retrieval method; belongs to the tools phase
b02-337 merged b02-003
b02-338 placed 2.18
b02-339 placed 2.18
b02-340 placed 2.14
b02-341 merged b02-037
b02-342 merged b02-145
b02-343 placed 2.24
b02-344 placed 2.5
b02-345 placed 2.21
b02-346 placed 2.23
b02-347 merged b02-218
b02-348 merged b02-203
b02-349 merged b02-158
b02-350 placed 2.4
b02-351 placed 2.7
b02-352 merged b02-390
b02-353 placed 2.2
b02-354 moved 11: what a run loads, and when, is how it thinks
b02-355 placed 2.9
b02-356 out local: a copywriting rule for sales pages
b02-357 moved 0: a writing rule: the form of a sentence follows its evidence
b02-358 placed 2.18
b02-359 placed 2.7
b02-360 merged b02-239
b02-361 merged b02-210
b02-362 merged b02-272
b02-363 placed 2.10
b02-364 placed 2.26
b02-365 placed 2.29
b02-366 moved 8: scoring a run by likeness to past runs is measuring
b02-367 placed 2.16
b02-368 placed 2.2
b02-369 merged b02-206
b02-370 placed 2.4
b02-371 merged b02-276
b02-372 placed 2.11
b02-373 moved 6: understanding and telling as two acts is communication
b02-374 merged b02-134
b02-375 merged b02-145
b02-376 merged b02-143
b02-377 placed 2.2
b02-378 placed 2.19
b02-379 placed 2.10
b02-380 placed 2.7
b02-381 placed 2.10
b02-382 merged b02-181
b02-383 placed 2.2
b02-384 placed 2.1
b02-385 placed 2.23
b02-386 placed 2.26
b02-387 merged b02-174
b02-388 placed 2.18
b02-389 placed 2.19
b02-390 placed 2.12
b02-391 placed 2.10
b02-392 placed 2.7
b02-393 placed 2.23
b02-394 placed 2.23
b02-395 placed 2.9
b02-396 placed 2.9
b02-397 out duplicate-of-book: the glossary entry Stop reason says stopping is not finishing
b02-398 placed 2.13
b02-399 placed 2.2
b02-400 placed 2.8
b02-401 placed 2.7
b02-402 placed 2.12
b02-403 merged b02-210
b02-404 placed 2.6

## Received

b00-063 placed 2.17
b01-042 merged b02-202
b01-083 placed 2.26
b01-089 placed 2.26
b04-062 placed 2.18
b04-078 placed 2.23
b04-109 merged b02-213
b04-110 merged b02-093
b04-152 placed 2.15
b06-013 placed 2.11
b06-081 placed 2.17
b06-099 placed 2.21
b06-163 placed 2.28
b07-045 placed 2.11
b08-067 placed 2.29
b08-082 merged b02-401
b08-139 placed 2.16
b11-027 merged b02-134
b12-094 placed 2.2
b12-119 merged b02-121
b12-121 merged b02-399
b12-178 out too-thin: its source is one heading of one checklist
b12-194 merged b02-121
b13-027 placed 2.26
b14-091 merged b02-272

## Entries

claim | new | 2.1 | What a statement says is so, taken with its scope and its grounds as the thing to be checked; several statements may make one claim.
scope | new | 2.2 | The stated limits a claim is made within: which things, in which place, for which purpose, at which layer and level.
fact | new | 2.3 | The event itself, such as the approval being given. A reading taken by an instrument is not a fact: it is the instrument's statement, kept with its calibration (the owner's ruling of 22 Dec 2026).
volatile fact | new | 2.6 | A reading of something that keeps moving; it is true of its moment and is kept with the way to take it again.
evidence | existing | 2.7 | A fact, or the word of one who looked, offered for or against a claim and weighed by how directly it touches the thing (today's entry ties it to a goal).
check | new | 2.8 | An act that touches the thing a claim is about and could have come out against the claim.
confabulation | new | 2.9 | A confident account produced from habit when the real value was never fetched, about what is so or about how something works.
answer key | new | 2.11 | The expected results and the judge, written down before a run by someone other than the one tested.
hypothesis | existing | 2.11 | A claim not yet tested, written with the result that would refute it before any run.
sameness | new | 2.13 | The claim that nothing on a declared list of observations tells two things apart.
independence | new | 2.14 | What the one who checks does not share with what is checked, stated axis by axis.
reader test | new | 2.15 | A check of a text by a fresh reader against questions and a key written beforehand by someone else; it shows agreement on those questions only.
primary source | new | 2.16 | The thing itself, a record of it, or the word of one who looked, as against any account that has passed through another hand.
verdict | new | 2.18 | The record of how a check ended: observed to be so, observed not to be so, or could not be settled.
truth | new | 2.20 | What the verdicts on record add up to about a claim, within its scope and as of a date; a projection, which a later fact can overturn.
note | new | 2.26 | What the one doing the work learned or noticed in passing, written at once, good enough to get through and not yet checked.
journal | new | 2.26 | One worker's notes kept in order, each of a stated kind with its own short form.
knowledge | new | 2.28 | What is taken to be so in general, apart from the record of what happened; it is what the dictionary and the books keep.
citable | new | 2.17 | Marked as fit to be quoted as evidence; other text may inform or help to find, or may not be used at all.
confidence | new | 2.19 | How concentrated a judgment was; not the chance of being right and not permission to act.
contradiction | new | 2.21 | Two readings, each with grounds, that cannot both be so as stated; kept and flagged, never silently resolved.
control | new | 2.12 | A case whose answer is known beforehand, on which a check is tried before its yes or no is believed.
observation | new | 2.4 | A statement by one who looked, saying what was looked at, how, as whom and when, with nothing of what it is taken to mean.
reach | new | 2.10 | The sources a check may consult, declared before it looks; absence means something only inside it.

## Disagreements and doubts

- The poles, and why fact and truth. Nine tenths of the ideas placed (248 of 276, Parts I to V) are about one passage: from what is on record to what may be concluded from it. A fact is a record and stays; a truth is a projection and can be overturned. That is also the direction rule the owner named (a view may be produced from a fact, a fact never concluded from a view). Note and knowledge is the same pair one level up: a note is taken down as it happens and is not yet checked, knowledge is what has been concluded and may be relied on, and graduation is to a note what a check is to a claim. So Part VI closes the book on the second pair instead of naming the book by it. A third candidate the material shows, "said and so", is the tension most single ideas sit in, but it is the closing given of Book 1 ("Saying that something is so does not make it so") and would name the book by its starting point.
- Fact and note are kept with their narrow meanings, as the second pass ruled. Both are listed today under Avoid in the Statement entry of Book 1 (and note also under Knowledge record; "notes (alone)" under Run findings and Subagent log; "ground truth" under Known verdict). What changes in the Statement entry if the owner allows them:
  - Fact, line 1. The Avoid line drops "fact", because the entry form lets no avoided word be another entry's term; "assertion" stays.
  - Fact, line 2. The Differs from line names its neighbour by its new word: "Differs from: [fact], by what: a statement is someone's word about how things are, which may be otherwise; a fact is the thing done or the reading taken, and is not a word about it." Today it says the same of "a record that is not a statement".
  - Fact, line 3. A definition may not link to a later book, so if Statement's Differs from points at fact, fact has to be an entry of Book 1 (arrived at in 1.16, where the distinction is already drawn in plain words) and Book 2 links to it; if fact stays a Book 2 entry, Differs from keeps "[record]" and only the Avoid line changes.
  - Note, line 1. The Avoid line drops "note"; the Knowledge record entry drops it too, and the two "(alone)" marks elsewhere can stay as they are.
  - Note, line 2. Nothing else in the Statement entry changes: a note is a statement (its "Is a" line would read statement), the worker's own word about what was learned, so Statement gains a kind below it as Projection has Status. The rule that separates them goes on the Note entry: a note is marked as not yet checked.
  - Note, line 3. The check that no avoided word is another entry's term fails until these Avoid lines change, so they change in the same pull request that adds the two entries; the vocabulary lint is not affected, since a single avoided word with no mark is guidance it does not read.
- What a fact is, given Book 1. Book 1 says a program that checks the site and reports it healthy makes a statement. So an observation is a statement, and only the thing done or the captured reading itself is a fact. The outline follows that (2.3 and 2.4), but the sources use "fact" more loosely (SS Automation's "observation (facts)"; Org Brain's "Evidence: one fact that shows progress"). The owner should rule whether fact means the narrow thing or also a first-hand observation.
- Gap D1 (a view from a fact, never a fact from a view) is assigned to Book 1 in the merged list, and the owner's notes for this book ask for it here. The outline carries its knowing side in 2.3 and leaves the as-of stamp and "a projection declares which records it reads" to Book 1.
- Evidence exists as an entry about goals ("one fact that shows progress toward a goal"). The book needs it for any claim. Marked existing; the entry has to be widened, and its states (nothing yet, produced, verified, rejected) are close to verdict values and should be reconciled with 2.18.
- How many values a verdict has. Karant: confirmed, false, unverifiable, "never a fourth". SS Automation: true, false, partially true, inconclusive, and pass, partial, fail with "partial on a critical condition is a failure". Karant's answer contract: answered, silent, absent. Org Brain: PASS, REVISE, BLOCKED, and "partly met". The outline states three and treats "partial" and "run wrongly" as separate matters; the owner's wording was "three or more", so this needs his ruling.
- Strength of evidence. SS Automation gives a single ladder of four layers (one file adds a fifth) and ties a confidence word to the layer reached; Karant says strength is a partial order and warns against one number. The two ladders also measure different things (how far a result was followed into the world; how direct the source is). 2.7 keeps both and does not merge them.
- Cause. Karant: keep every surviving condition, "rather than electing one". SS Automation: name a primary cause and list contributing factors at every link. 2.24 follows Karant and records the other.
- Independence. Karant makes the reviewer independent by hiding the maker's reasoning from it; Org Brain's standard hands the checker the writer's ground truth and decision record on purpose (independence of author kept, of state given up). One SS Automation line asks for agreement of three AI agents for a critical derivation, while Karant says two approvals from one model are one. 2.14 states the axes and lets each case say which hold; b02-257 is left out as too thin.
- Outside sources. One Org Brain decision says outside knowledge is read where it lives and nothing is copied; one standard says an outside source is kept as a dated snapshot. Both are placed in 2.16; they need one rule.
- A note may not be a record. SS Automation's journal says entries "can edit freely" until they graduate, which fails Book 1's test for a record. Org Brain's nearest things (progress entries, profiles) are append-only. The book has to say which a note is. The journal as practised also differs from its design: five entries in four weeks, none of the error or pattern kind, entries of 78 to 267 lines against a stated two to five minutes, no tags, and the two graduated entries written after the fact. The situation of 2.27 uses this.
- Graduation or promotion. Org Brain already has promote (3.20) for the decision that makes a proposal binding, and the manual has the graduation route (15.8). Graduation is demoted here: 2.27 says the path in plain words and links to both.
- Volatile fact contradicts Book 1 in its name: a record never becomes untrue. What perishes is the use of an old reading as a present one. "Perishable reading" would be truer; the gap list says "perishable fact" and Karant says "volatile fact".
- Control and canary. Book 12 defines planted breach (12.14) and control case (12.15), and Book 8 defines stability (8.15) and inert (8.16). Control is demoted here; 2.12 says in plain words what a check is tried on before it is believed, and those four sections can link back to 2.12.
- Hypothesis is defined here, by the second pass, at 2.11, beside answer key; Book 8 links to it from 8.18. Answer key and hypothesis are two entries in one section because a record treats them differently: a hypothesis is a claim with its refuting result, an answer key is the expected outcomes of a check and names no claim. Gap D3's agreed fill keeps answer key; if the owner wants fewer words still, it is the next one to go, into known verdict (8.14) and hypothesis.
- Scope is defined here. Book 0 uses the idea for the meaning of a word (0.3) without an entry of its own, so 0.3 would lean on a later book's word; either scope moves to Book 0 or 0.3 says it in plain words.
- Thesis, antithesis, synthesis. The words are in none of the three source repositories; the owner's remark is recorded as a remark and not a ruling. "Dimension" is his word, used in 2.22 in its plain sense; the sources say "scope" and "axis", and use "dimension" once, in F-007. The credit to Hegel is common knowledge and not from the sources. None of the three findings describes a resolved conflict turning into a new stated line of scope in so many words: that step is the owner's.
- Reality. No source defines the word. 2.5 is assembled from the uses of it that the readers collected in 83 notes ("AWS reality", "Current Reality", "observable reality", "the world moved under it"). The claim that the look outranks the person in charge on facts (gap C3) is placed in 2.7, with the half about values left to 3.22.
- A counter-case inside the sources: one SS Automation design shows evidence only when it supports the recommendation and hides its source (b02-225). It is placed in 2.18 as the practice the rule forbids; the owner may prefer it left out.
- Twenty-one ideas are moved (ten to Books 8 and 12, as instructed; eleven to Books 0, 3, 4, 5, 6, 11 and 15). The least certain moves are b02-278 (the test for a question put to a judging model, to Book 8) and b02-354 (what a run loaded, to Book 11).
- Three ideas are out as duplicates of the glossary and still serve as examples: Grounded case, Stop reason ("stopping is not finishing", used in 2.22) and "a record is never edited".
- No place in any book as far as this outline can see: the retrieval ideas (b02-147, 256, 328, 336), which belong to the later tools phase. Drift is one entry, defined at 0.14; 2.29 links to it for knowledge against practice.
- One idea placed in 2.23 (b02-385) comes from a file marked as holding a plain-text secret. The idea is carried without quotation and the file is not among the section's sources.
- The opening quotation uses "note" in its everyday sense, wider than the entry of 2.26. It was chosen because it sets the record against what is there, which is the book, and happens to carry the second pair's word.
- Second pass: words demoted from entries (twelve), each now said in plain words in its section, with the nearest word a rule, record or check already treats the same way. Observation (2.4; SS Automation's observe command): a first-hand statement, covered by statement (1.16) and primary source. Reality (2.5; SS Automation and Karant): no rule, record or check carries the word; the owner named it as a subject, so he may want it back. Reach (2.10; coined in Karant): gap C7 asks only that unknown gain it, and unknown is defined at 1.10. Control (2.12; experimental science): Book 12's control case. Citable (2.17; Karant, with "admissible" from the law of evidence): nothing in Org Brain carries the mark yet. Confidence (2.19; statistics): a field of a judgment, used at 8.11 and 11.9. Contradiction (2.21; SS Automation's consolidate command): Org Brain's rule says "clash". Dimension (2.22; the owner's word, from geometry): once named it is one more line of scope, so scope carries it; it is his own word for his own idea, so this is the demotion he is most likely to reverse. Correction (2.23): a later record that overturns an earlier one, which Book 1 and supersede (3.26) cover. Cause (2.24; the counterfactual test): an ordinary word that no record treats specially. Assumption (2.25; Karant's register): the Hypothesis entry lists it under Avoid, and warrant (0.23) is the same slot. Graduation (2.27; SS Automation, from schooling): promote (3.20) and the graduation route (15.8).
- Second pass: two entries removed because another book defines them: unknown (1.10) and drift (0.14). Entries went from 32 to 18.
- Second pass: of the 25 ideas received, one is left out (b12-178: its source is a single heading of one checklist) and none is returned. Three came from Book 12 on boundaries and stand-ins (b12-119, b12-121, b12-194) and are merged into the ideas of 2.2 on testing the crossing and on what a stand-in shows; in the first pass this outline had sent three neighbouring ideas on kinds of boundary to Book 5 (b02-122, b02-123, b02-262), so the two books should be read together on that subject. b06-163 (lasting facts about people kept apart from dated impressions) is placed in 2.28 and not in 2.6 as its sender suggested: it is the rule that tells what is so in general from what was seen on a day, and it is not a reading of a moving thing. b13-027 (a memory states whom it is for) is placed in 2.26 with some doubt; it would sit as well with recipient (6.3).
