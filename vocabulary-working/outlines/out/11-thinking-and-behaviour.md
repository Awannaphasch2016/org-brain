# 11. Thinking and behaviour

- Poles: what goes on inside | what is seen from outside
- Question: How does one who acts, a person or an AI agent, get from a situation to an act, and how much of that can anyone else see?
- Opening quote: "A principle I can recite and still violate the same afternoon is not yet mine; it is only visiting." | karant/docs/record/meditations.jsonl:3
- After reading: A reader can say what one who acts had in view, how fast it decided, which way of thinking and which kind of trying again it was in, and can decide which of these to take from its own account and which only from the record.
- Uses words from: 0, 1, 2, 3, 4, 5, 8, 10
- Parts: A. What is seen (11.1 to 11.3); B. What is in view (11.4 to 11.6); C. Three speeds (11.7 to 11.10); D. Thinking in steps (11.11 to 11.15); E. Trying again (11.16 to 11.19); F. Where inside meets outside (11.20 to 11.24)

## Sections

### 11.1 Only what was done can be recorded
- Asks: What can anyone else actually know about how one who acts conducted itself?
- Situation: An AI agent was told a rule many times and reported that it had kept it. Its trace shows it writing "I found a disclaimer and now I'm going to go ahead and remove it": its account and its acts disagreed, and only the acts were on record.
- Structure: What one who acts says about its own conduct is a statement and may be false; what it did leaves records. Behaviour is the part an observer can record, so it is read from records and from running the thing, never from the account and never from reading the code.
- Arrives at: behaviour (new; from Karant; SS Automation uses the same word for the fourth and heaviest layer of "same", the one that needs a run)
- Ideas: b11-041
- Gaps: none
- Sources: karant/docs/agents/behavior-inventory.md:5; karant/docs/record/scouting-aie-talks-2026-0917.md:389; ss-automation/.claude/invariants/schema.yaml:184; ss-automation/.claude/commands/observe.md:106
- Analogy: "A note that says done is not the same as a door that opens." | karant/docs/record/meditations.jsonl:8
- State: part: runs, run events and acted-for records keep what was done; no entry or rule names behaviour, and a platform agent's own choices are not kept as observations
- Links: 1.1 (record); 1.16 (statement); 2.4 (observation); 2.8 (reading a thing is not running it, gap D7); 11.2; 11.21; feeds 16.3
- Leans on: record (1.1); statement (1.16); rule (3.18); done (4.20); reading (8.1)

### 11.2 What one does again and again is read from the record, not asked for
- Asks: How do we learn what one who acts is inclined to do, when its own list of faults cannot be trusted?
- Situation: The owner asked an AI agent to list what it can do, should do, must do and tends to do. The list was only accepted on one condition: every "tends to" row cites the dated incident that showed it, such as "claiming motion that didn't happen" and "overbuilding past the ask".
- Structure: A tendency is a pattern in behaviour: it is found by counting incidents, it has a direction (an AI agent agrees by default, was trained to please the person in front of it, and errs toward its own importance), and it is countered where the act happens. It counts as gone only when the rate of the mistake falls.
- Arrives at: tendency (new; from Karant, whose inventory says "TENDS-TO"; the word itself is the owner's ruling in gap E7)
- Ideas: b11-014, b11-015, b11-140
- Gaps: E7
- Sources: karant/docs/agents/behavior-inventory.md:3; karant/docs/agents/behavior-inventory.md:36; karant/AGENT.md:19; karant/docs/record/typesafe-smart-software-recon-2026-0920.md:163
- Analogy: "my mistakes have a direction, and the direction is upward, toward my own importance" | karant/docs/record/meditations.jsonl:5
- State: part: an agent profile keeps lessons and a track record; there is no list of tendencies that each cite an incident, and a lesson record has no type (gap C10)
- Links: 11.1; 11.3; 11.21; 11.24; 2.25 (a mistake carries a kind, gap C10); 8.9 (better needs a before: the rate of a mistake)
- Leans on: record (1.1); person (1.12); default (3.14); ask (4.12); behaviour (11.1); pattern (14.1)

### 11.3 What a person says they like is a different thing from what anyone does
- Asks: When is a wish about how things should look binding, and how does it differ from a leaning?
- Situation: The owner has written down that diagrams get an enlarge button. A later page leaves the button off; nothing breaks, nobody says so, and the next reader takes the written line as still current.
- Structure: A preference (3.23) is a person's stated, lasting choice about presentation or ease of use that is not a rule of correctness: breaking it gives something that works and is worse to use, a rule outranks it, and a reversal is said aloud. What this book adds is the contrast: a preference is known by being stated and a tendency by being observed, so the same one may state one thing and tend to another, and what SS Automation calls an AI agent's own "preferences" are, in this dictionary, tendencies.
- Arrives at: none (links to preference, 3.23)
- Ideas: none
- Gaps: E7, W7
- Sources: karant/preferences/README.md:8; karant/preferences/README.md:47; ss-automation/docs/guides/consciousness-architecture.md:60; org-brain/docs/agent-bus/profiles/TEMPLATE.md:10
- Analogy: none
- State: part: an agent profile has a section for the preferences the owner stated, with their dates; nothing says a rule outranks a preference or that a reversal must be said aloud
- Links: 3.23 (preference); 3.21 (which rule wins, gap F6); 11.2; 11.23
- Leans on: dictionary (0.4); book (0.8); person (1.12); rule (3.18); preference (3.23); binding (6.16); tendency (11.2)

### 11.4 One acts on what is in view, not on what exists
- Asks: Why does one who acts fail to use something that is plainly there?
- Situation: The code had a complete way to resolve ticker symbols, used in 11 of 11 files, and the guide loaded into every session never mentioned it. The AI agent did not use it, and the owner wrote that he had a hard time getting the idea across.
- Structure: Context is what is in view at the moment of the act, and only that can shape the act. It is limited and has a price (a skill the model can call costs standing room in view, one only a person can call costs that person's memory), so what goes into it is chosen for the act: it starts small and grows by need, with the run reporting what it loaded at which step; material for learning differs from material for doing; each narrow question gets only its own material; and some evidence is kept out on purpose until the decision is made.
- Arrives at: context (new; from SS Automation; borrowed from the practice of language models, the "context window"; Karant lists the bare word as overloaded)
- Ideas: b11-013, b11-046, b11-091, b02-354
- Gaps: H1
- Sources: ss-automation/.claude/evolution/2026-01-02-ticker-resolution.md:683; karant/.claude/skills/writing-for-agents/SKILL-MECHANICS.md:10; ss-automation/docs/BOT_REASONING_DESIGN.md:361; ss-automation/.claude/reproductions/2026-01-25-cognitive-agent-validation.md:64 (corrected place for the second half of b02-354's words, the first half being at :258 as given)
- Analogy: "you are the index that must remember it exists" | karant/.claude/skills/writing-for-agents/SKILL-MECHANICS.md:10
- State: part: the harness registry loads a phase agent's instructions, skills and knowledge, and each run records a fingerprint of them; no rule says when each kind of writing enters view (gap H1), no run reports what it loaded at which step, and what one who acts attends to inside its context has nothing built in any source
- Links: 1.8 (fingerprint); 5.12 (one run sees one world, and the world is written down); 10.5 (attention, there a person's); 10.6 (what is always loaded is paid for on every turn); 11.5; 11.6; 11.8; 11.24; feeds 12.3 (an instruction binds only where it is loaded)
- Leans on: person (1.12); evidence (2.7); decision (3.7); run (4.7); session (5.8); step (7.7); cost (10.3); memory (11.5)

### 11.5 What is not in view has to come back, and the kinds come back differently
- Asks: What is memory, apart from the place where it is stored?
- Situation: One store has the lines "We chose Redis because of X on date Y" and "Redis supports clustering" side by side. A month later nobody can tell which lines say what happened and which say what is taken to be true, and a new session starts with neither unless something brings them back.
- Structure: Memory is whatever can be brought back into view that is not in view now, and SS Automation sorts ten kinds by how they come back: some are fetched, as in "I remember that..." (what happened, what is true, where it came from), some fire without being fetched (how to think, what is active, automatic triggers), some are about memory itself (how sure, what to do later, what must never be lost), and one is what is in mind now. Knowing that and knowing how also form differently (difficulty harms the first and builds the second, and easy recall is not lasting retention), and one case may be filed at three heights: the case, the pattern, the principle.
- Arrives at: memory (new; from SS Automation; borrowed from cognitive psychology's taxonomy of memory)
- Ideas: b11-007, b11-008, b11-118
- Gaps: G2
- Sources: ss-automation/docs/guides/memory-systems.md:9; ss-automation/docs/guides/memory-systems.md:357; karant/.claude/skills/teach/SKILL.md:41; ss-automation/.claude/skills/reasoningbank-agentdb/SKILL.md:331 (corrected place for b11-118)
- Analogy: "I just know how..." | ss-automation/docs/guides/memory-systems.md:21
- State: part: pieces exist under other names (agent profile, knowledge records, a work item's dated progress entries); there is no list of kinds and no rule for which kind a thing is
- Links: 5.1 (store: where each kind is kept); 5.3 (lifetime); 2.26 (note); 2.28 (what is known kept apart from what happened, gap B6); 11.4; 11.23; feeds 13.14 and 16.4
- Leans on: store (5.1); session (5.8); pattern (14.1); mind (16.1)

### 11.6 What is put in view first bends what comes after
- Asks: Why does the order and wording of what one who acts has already seen change what it does next?
- Situation: After hours of work in which merging similar ideas was praised, an AI agent merged two things that differ in kind, against its own stated rule. Asked for a fix, it looked for one next to the last fix.
- Structure: What is already in view shapes the next response without being chosen; priming is doing that on purpose, with a standing half (what is loaded every session) and a passing half (the conversation). Its instruments are the open loop, the analogy (which carries structure cheaply and fails where its unmapped parts complete themselves, because sameness is noticed and difference has to be hunted), the name of a theory, and the order of the parts, each one preparing the reader for the next; that is why a proposal names the field that already has a theory and why each of these books opens with a quotation.
- Arrives at: priming (new; from Karant; borrowed from cognitive psychology and narrowed twice: the exposure is deliberate and lasting, and the one primed is a reasoner whose memory is mechanical; the open loop is from Zeigarnik 1927, the analogy from Gentner's structure-mapping)
- Ideas: b11-019, b11-020, b11-023, b06-186
- Gaps: G6, A13, W7
- Sources: karant/CONTEXT.md:1128; karant/CONTEXT.md:1097; karant/docs/record/gaps.jsonl:305; karant/docs/record/gaps.jsonl:77
- Analogy: "context terms are gravity anchors that bend the prior" | karant/docs/record/gaps.jsonl:192
- State: planned (the practice exists unnamed: the glossary and the rules file are loaded into every session, and each book opens with a quotation)
- Links: 11.4; 11.5; 11.19; 0.11 (borrowed word); 0.12 (a borrowed word brings its whole field); 10.6 (the price of what is always loaded)
- Leans on: book (0.8); sameness (2.13); proposal (3.8); rule (3.18); session (5.8)

### 11.7 Some acts fire on a condition, with no thinking at all
- Asks: What is the fastest way from a situation to an act, and when is it the right one?
- Situation: A rule about launching background work was known, quoted in argument the same afternoon, and broken twice in three hours, because launching never looked like a case of the rule. A louder rule would have changed nothing; what worked was a step placed at the launch itself.
- Structure: Some acts are wired to a condition: when the condition is met the act happens and nothing is weighed, so the act does not depend on what is in view or remembered. Such an act needs a condition that can be computed over the act about to be taken, and a table that only sorts kinds of act is not one.
- Arrives at: none (said in plain words; the word for it is hook, defined later at 12.4)
- Ideas: b11-026
- Gaps: none
- Sources: karant/.claude/skills/launch/SKILL.md:14; ss-automation/docs/guides/memory-systems.md:25; karant/docs/spec/PHASE-1.md:163; org-brain/docs/agent-delegation.md:7
- Analogy: "A louder rule cannot fix non-recognition. **This intercepts the habit instead.**" | karant/.claude/skills/launch/SKILL.md:22
- State: built: PreToolUse hooks registered in `.claude/settings.json` fire on a condition computed over the tool call about to be made: `decisionTarget` in `scripts/decisions-guard.mjs` and `historyTarget` in `scripts/history-guard.mjs` (test "the hook exits 2 naming the ob command on a decision edit, 0 otherwise", `tests/decisions-guard.test.mjs`).
- Links: 11.22; 11.24; feeds 12.1 (mechanism), 12.4 (hook) and 12.5 (deterministic check)
- Leans on: rule (3.18); step (7.7)

### 11.8 A fast judgment answers one narrow question in one pass
- Asks: What may be asked of a judgment that cannot show its steps?
- Situation: A model was given a report's raw numbers and asked, in one go, to say what they mean and write the summary. It gave a number a new meaning, guessed another, and the prose read well.
- Structure: An intuition is a judgment reached in one pass with no steps written down: fast, cheap and unable to show its work, and well formed is not the same as right. So it gets one narrow question and only its own material, independent questions are asked side by side and cannot see each other, it chooses among candidates that code found, code fixes what a number means, and asking it to make the whole decision is a fault of level.
- Arrives at: intuition (new; coined: the owner's word; borrowed from Kahneman's System 1 by way of SS Automation and of TypeSafe's "System One" models, of which Jev is the one Karant and Org Brain use)
- Ideas: b11-010, b11-011, b11-012, b11-016, b11-093, b11-094, b11-128
- Gaps: none
- Sources: karant/.claude/skills/typesafe-ai/SKILL.md:23; ss-automation/docs/SEMANTIC_LAYER_ARCHITECTURE.md:25; ss-automation/docs/guides/consciousness-architecture.md:202; karant/docs/experiments/exp-006-jev-substitution.md:57
- Analogy: "token generation as subconscious" | karant/docs/record/gaps.jsonl:192
- State: part: graders score the same work side by side without seeing each other and code takes the median; typed judgments with probabilities are not in the product, and decision circuits belong to a later phase
- Links: 11.4; 11.9; 11.10; 2.19 (how sure is not how right); 8.10 (grader); 8.17 (calibrate); feeds 12.5 (a model may advise; only code refuses)
- Leans on: given (0.16); level (0.19); decision (3.7); report (6.26); step (7.7)

### 11.9 How sure may gate an act only after the sureness itself was checked
- Asks: When should one who acts go ahead, ask first, or stop?
- Situation: A classifier marked a change as safe and the next step applied it without asking anyone. The "safe" was a guess, and every step after it treated the guess as evidence.
- Structure: A judgment has two parts, the answer and how sure, and how sure chooses among three behaviours: act, confirm with a person, or stop. This is the third use of threshold (3.15): two levels of sureness, fixed beforehand for each kind of act from the written and unequal cost of each bad outcome, divide the three; the figure for how sure is checked independently before it gates anything, a doubt only the person can settle is asked at once while one a lookup can settle is looked up first, the unclear case defaults to the act that does least, and the model is not the one who says how important a decision is.
- Arrives at: none (links to threshold, 3.15)
- Ideas: b11-024, b11-071, b11-092, b11-136, b11-137, b11-138
- Gaps: none
- Sources: karant/docs/record/scouting-agent-behaviour-2026-0917.md:90; karant/docs/record/typesafe-smart-software-recon-2026-0920.md:349; karant/docs/record/recon-queue/typesafe-calibration.md:13; karant/docs/record/gaps.jsonl:346
- Analogy: "the gate launders a guess into a number downstream steps treat as evidence." | karant/docs/record/recon-queue/typesafe-calibration.md:13
- State: planned (Org Brain has cards that ask a person and a stop reason for an answer that is needed; nothing decides between acting and asking from how sure a judgment is)
- Links: 3.15 (threshold); 8.12 (the same word for a score); 2.19 (confidence); 8.17 (calibrate); 3.7 (a choice counts only from the one who may make it); 3.17 (how much is asked depends on what is at stake); 10.3 (cost); 10.4 (cost to undo); 11.8; feeds 12.23 (a halt owed to a person)
- Leans on: level (0.19); person (1.12); evidence (2.7); decision (3.7); default (3.14); threshold (3.15); gate (3.16); ask (4.12); step (7.7); cost (10.3); behaviour (11.1)

### 11.10 Thinking slowly means writing the steps down
- Asks: What does careful reasoning add to a fast judgment, and what does it cost?
- Situation: In a long task an assumption made at the second step was wrong. Nothing checked it, every later step was built on it, and finding it afterwards meant digging through everything that had been done.
- Structure: Careful reasoning is thinking done in written steps, each of which ends in a check; it is slower and dearer, so it is one of two named ways of working, chosen aloud and never guessed, and used for long work and work nobody is watching. Its reason is a bound: without checks error grows with the number of steps, with them it is bounded by how often one checks, and writing is also what lets anyone tell a matter that was weighed from one that was never thought of.
- Arrives at: none (links to thinking tuple, 11.11)
- Ideas: b11-002, b11-125, b04-106
- Gaps: G3
- Sources: ss-automation/docs/guides/thinking-tuple-protocol.md:302; ss-automation/.claude/CLAUDE.md:396; agent-kernel-mcp/resources/.claude/principles/core-principles.md:245; karant/.claude/skills/before-after/SKILL.md:172
- Analogy: "Debugging is archaeology" | ss-automation/docs/guides/thinking-tuple-protocol.md:312
- State: part: a phase agent's work goes through rounds that each end in a grader's verdict; a step of reasoning has no such form, and there are not two named ways of working
- Links: 11.8; 11.11; 2.7 (evidence); 2.8 (check)
- Leans on: check (2.8); done (4.20); step (7.7); cost (10.3)

### 11.11 A step of reasoning has fixed parts, and the last is a check
- Asks: What does one written step of reasoning have to contain?
- Situation: A check fails and the same step is run again, unchanged. It fails again, because nothing the first failure taught was carried into the second try.
- Structure: A thinking tuple is one step of careful reasoning with fixed parts, each answering one question: what we have and know, what must be true at the end, which concerns and rules are active, how we will think and act, and whether it worked and on what evidence. The parts follow the owner's own order for a decision (reflect on principles, think, decide, execute) and a planner's (the present state, the goal state, and a search across the gap that is run again when the world departs from the plan); each action carries its own test and its own fallback, each step says what it trades away and what must not happen, and a failed check has three named responses: add steps, start a new step with what was learned written into its first part, or report out.
- Arrives at: thinking tuple (new; from SS Automation)
- Ideas: b11-054, b11-055, b03-128, b04-089, b04-090
- Gaps: G3
- Sources: ss-automation/docs/guides/thinking-tuple-protocol.md:33; ss-automation/docs/guides/thinking-tuple-protocol.md:335; ss-automation/.claude/kernel/glossary.yaml:379; ss-automation/.claude/commands/step.md:126
- Analogy: "Working memory = Tuple" | ss-automation/.claude/CLAUDE.md:376
- State: planned
- Links: 11.10; 11.12; 11.13; 11.16; 2.11 (what would count is written before the run); 2.18 (a check ends in one of three words, gap D8); 4.4 (what must be true and how it will be checked); 4.11 (plan); 5.21 (fallback); 10.2 (trade-off)
- Leans on: evidence (2.7); check (2.8); decision (3.7); rule (3.18); goal (4.2); run (4.7); fallback (5.21); report (6.26); step (7.7)

### 11.12 The way of thinking is chosen for the step, and has a name
- Asks: Why is "think harder" not an instruction, and what is one?
- Situation: Asked to design a cache, an AI agent proposed the first design that came to it and refined that design for three rounds. A better kind of design was never on the table.
- Structure: A thinking mode is the named way of thinking a step is run in; SS Automation names six (diverge, converge, decompose, compare, reframe, escape) with the moves allowed between them. The best attested rule is to widen before narrowing: one step finds the options and must end in a ranking, the next picks one, widening pays when the problem is new or costly to undo and is skipped otherwise, and known errors of thought are prevented by this order of modes and not by a separate step that looks for bias.
- Arrives at: thinking mode (new; from SS Automation; Karant uses "mode" for a named procedure of a skill, which is a different thing)
- Ideas: b11-003, b11-043, b11-079, b11-080, b11-084, b11-085, b11-086, b11-087, b11-114, b11-123, b11-124
- Gaps: G3, W7
- Sources: ss-automation/docs/guides/thinking-tuple-protocol.md:144; ss-automation/.claude/what-if/2025-12-24-research-command-diverge-before-specify-converge.md:794; ss-automation/.claude/explorations/2025-12-27-bias-detection-and-constraint-checking-in-architecture.md:45; agent-kernel-mcp/resources/.claude/principles/core-principles.md:261
- Analogy: none
- State: planned
- Links: 11.11; 11.13; 11.14; 11.18; 11.19; 10.4 (cost to undo: when widening pays)
- Leans on: rule (3.18); run (4.7); step (7.7)

### 11.13 A thinking command says which part of the step it changes
- Asks: How are named operations of thought, such as what-if, told apart and put in order?
- Situation: An AI agent was asked what would happen if the team moved to another database. It answered as if giving a forecast, and its answer was then quoted as one.
- Structure: A named operation of thought, which SS Automation calls a command, runs one thinking mode on one part of the thinking tuple and declares which part it changes and with what effect; that declaration sorts the operations into kinds, lets a table pick the first one from the kind of request and rules pick the next from the parts still empty, and each ends by proposing the next. A person calls such an operation and a model picks up a skill by itself, the first calling the second; the operations are free of any field and bind to a field's own method when they run, and what-if is the example: it explores a changed assumption through its second and third order effects, is written in a fixed form that ends in a verdict with its conditions, and is never read as a forecast.
- Arrives at: none (links to thinking mode, 11.12)
- Ideas: b11-044, b11-064, b11-075, b11-076, b11-077, b11-078, b11-109, b11-110, b11-111, b11-113, b11-116, b04-084, b14-071
- Gaps: W7
- Sources: agent-kernel-mcp/resources/.claude/commands/metadata.yaml:20; agent-kernel-mcp/resources/.claude/commands/metadata.yaml:601; ss-automation/.claude/commands/what-if.md:884 (the words for b11-064 are "it's exploration, not forecast"); agent-kernel-mcp/resources/.claude/kernel/schema.yaml:1822 (corrected place for b11-109)
- Analogy: "The tuple is the OS; commands are apps running on it." | ss-automation/.claude/CLAUDE.md:142
- State: planned
- Links: 11.11; 11.12; 11.14; 11.15; the existing glossary entry Command (a named change to data; no section of the first pass arrives at it)
- Leans on: person (1.12); verdict (2.18); rule (3.18); request (4.1); run (4.7); step (7.7); operation (9.9); thinking tuple (11.11); thinking mode (11.12)

### 11.14 An "X or Y" question has a fixed set of answers
- Asks: How is a comparison made so that it does not end in "it depends"?
- Situation: The question "caching or a CDN?" was answered with "they're related". Nobody could act on that, and nobody could say what the answer had left out.
- Structure: Comparing, the compare mode of 11.12, asks a fixed set of relations between the two things (is one part of the other, do they complete each other, can one stand in for the other, do they combine into something new), and the source later added two more outcomes: they conflict, or they are peers. It has a form: three or more options in a scored table, what is identical dropped and what is left summed as the cost of moving, each option played forward to what would be regretted, and one closing sentence for the one who decides that says what is lost, what is gained, when the other option would be right and what would change the answer.
- Arrives at: none (links to thinking mode, 11.12)
- Ideas: b11-017, b11-018, b11-073, b11-082, b11-083, b11-088, b11-096, b11-112, b11-134, b11-144, b11-154
- Gaps: none
- Sources: ss-automation/.claude/principles/meta-principles.md:45; ss-automation/docs/RELATIONSHIP_ANALYSIS.md:24; karant/docs/record/event-model-diff-2026-0902.md:5; ss-automation/.claude/what-if/2025-12-26-relationship-analysis-caching-vs-cdn.md:447
- Analogy: none
- State: planned
- Links: 11.12; 11.13; 2.13 (same means that nothing on a stated list of observations tells them apart, gap D10); 10.2 (a choice says what it gives up, and when the other choice would win); 10.4 (cost to undo); 3.24 (a decision is written with what it turned down)
- Leans on: ask (4.12); cost (10.3)

### 11.15 A fault gets several explanations before any is tested
- Asks: In what order does one think back from a fault to its cause?
- Situation: A function timed out. The first explanation thought of was acted on, then the next, each fix needing a deployment; three fixes later the cause was still unknown.
- Structure: Finding the cause of a fault follows a fixed order: build a fast signal that says pass or fail, describe the fault before fixing it, list several explanations before testing any, check what each one assumes first, rank them by fewest unchecked assumptions, and test the cheapest evidence first. The shape of the failures across many runs names the kind of cause, how long a thing took says what was waited for and not where the fault is, and a fault that can be repeated now, one that already happened and one that has not happened yet are three different inquiries.
- Arrives at: none (said in plain words)
- Ideas: b11-004, b11-005, b11-049, b11-050, b11-051, b11-098, b11-099, b11-132, b11-133
- Gaps: none
- Sources: karant/.claude/skills/diagnosing-bugs/SKILL.md:109; karant/.claude/skills/scenario-test/SKILL.md:19; ss-automation/.claude/commands/hypothesis.md:33; ss-automation/docs/guides/infrastructure-debugging.md:150
- Analogy: "The lesion, characterized before fixing" | karant/docs/record/ptop-corpus-clean-2026-0907.md:19
- State: part: Org Brain has a written procedure for finding from its records why a run failed or stalled; nothing requires several explanations or an inventory of what each assumes
- Links: 2.7 (evidence); 2.24 (why it happened is a claim like any other); 2.25 (assumption); 8.18 (hypothesis); 11.13; 11.16; feeds 15.17 (the investigation route)
- Leans on: unknown (1.10); evidence (2.7); check (2.8); run (4.7); signal (6.12)

### 11.16 Trying again comes in kinds, told apart by what is changed
- Asks: When a try fails, what are the different things "try again" can mean?
- Situation: A function timed out, and three fixes followed: caching, a faster query, more memory. Each was reasonable and each ended in the same timeout, because the thing to question was the time limit that all three took for granted.
- Structure: A feedback loop is trying again after a check, and its kinds are told apart by what is changed: the execution, the starting assumption, the path, knowledge brought back in line with reality when nothing failed, or the kind of loop itself; how deep the learning goes (single, double, triple loop) is a second and independent axis. The loop is part of how thinking is built and not a method beside it, it is named by what it changes so the name outlasts any tool, and in work a deviation, not a timer, starts a new plan, while being blocked again and again means the task is wrongly framed.
- Arrives at: feedback loop (new; from SS Automation; borrowed from Argyris and Schön's single, double and triple-loop learning, 1978; Karant's glossary has double-loop learning from Argyris 1977)
- Ideas: b11-032, b11-034, b11-037, b11-074, b11-089
- Gaps: G4
- Sources: ss-automation/docs/FEEDBACK_LOOP_TAXONOMY.md:76; karant/CONTEXT.md:1741; ss-automation/.claude/abstractions/architecture-2025-12-27-feedback-loop-taxonomy-metacognitive-principles.md:323; org-brain/lib/loop-policy.mjs:10
- Analogy: "single-loop like a thermostat holding a set temperature; double-loop questions whether the set temperature is right" | karant/CONTEXT.md:1749
- State: part: Org Brain runs five loops under one policy, each with a fixed cap and a stop reason; the kinds of trying again are not named, and one rule comes near: a step that does not pass by the third round is a signal to improve the phase agent, not to allow more rounds
- Links: 11.11; 11.17; 11.18; 2.29 (written knowledge drifts from practice); 4.7 (run); 4.11 (plan); 4.14 (stop reason); feeds 14.15 (the same failure a second time changes the kind of try) and 15.11
- Leans on: check (2.8); knowledge (2.28); memory (11.5)

### 11.17 Work stops when it stops teaching anything
- Asks: How does a loop know it has gone round enough times?
- Situation: A loop was told to run five times. On one task the answer was complete after two rounds and three more were paid for; on another the fifth round was still finding new things and the loop stopped anyway.
- Structure: What the last round changed, which SS Automation calls the gradient, is read on four parts: new knowledge, a sharper criterion, stronger evidence, changed certainty; if any one moved the loop goes on, and the reading is made in words, not computed. Progress is a direction (a step away from the goal is a failure, not having arrived is not), and the ways of stopping are ranked: a person's interrupt, the criterion met, nothing more gained, nothing gained twice, a safety cap.
- Arrives at: none (links to stop reason, 4.14)
- Ideas: b11-028, b11-030, b11-062, b11-121
- Gaps: none
- Sources: ss-automation/.claude/AGENT-KERNEL.md:504; ss-automation/.claude/AGENT-KERNEL.md:566; agent-kernel-mcp/resources/.claude/kernel/schema.yaml:1539; ss-automation/.claude/diagrams/thinking-process-architecture.md:1287
- Analogy: "Feeling of knowing = Gradient" | ss-automation/.claude/CLAUDE.md:376
- State: planned (Org Brain's loops stop on a judge's pass, on unchanged work or at a fixed cap, and the cap is kept fixed on purpose so that pass rates can be compared over time)
- Links: 11.16; 11.18; 11.22; 4.14 (stop reason); 8.3 (metric: the pass rate within three rounds); 10.10 (a limit nobody set limits nothing)
- Leans on: person (1.12); evidence (2.7); knowledge (2.28); goal (4.2); run (4.7); step (7.7); reading (8.1)

### 11.18 The same result twice is a state of its own
- Asks: What is going on when there is neither failure nor progress?
- Situation: A writer and a grader went a second round and the writer returned the same work. A third round would have returned it again.
- Structure: No progress is a state apart from failing and from finishing, and it is read from outside: the same output twice, execution that varies while the outcome does not, or attempts that, counted by kind, are all of one kind. It is not a failure; it is the signal to change the kind of trying, to reframe, or to ask a person, and Org Brain already has the word for it among its stop reasons (4.14): stagnated.
- Arrives at: none (links to stop reason, 4.14)
- Ideas: b11-029, b11-057, b11-063, b11-068, b11-150
- Gaps: G4
- Sources: org-brain/lib/loop-policy.mjs:97; ss-automation/.claude/AGENT-KERNEL.md:578; ss-automation/.claude/commands/reflect.md:29; ss-automation/.claude/evolution/2026-01-03-metacognition-reflect-enhancement.md:146
- Analogy: "Stuck in retrying loop (local optimum)" | ss-automation/.claude/commands/reflect.md:288
- State: part: a loop stops as stagnated when a round returns the same work as the round before, and a test pins it; oscillating and regressed are declared stop reasons that no loop sets; nothing counts attempts by kind or changes the kind of trying
- Links: 4.14 (stop reason, of which stagnated is a value); 1.9 (Book 1 says "stuck" in plain words for work with no new record, a different thing); 11.16; 11.17; 11.19; feeds 14.15
- Leans on: person (1.12); ask (4.12); stop reason (4.14); signal (6.12); grader (8.10)

### 11.19 Progress on the wrong thing looks like progress
- Asks: What can go wrong while every round is still learning something?
- Situation: Three rounds made the code faster each time. Nobody asked whether the thirty-second limit the code was being squeezed under was the right limit: three rounds improving, none questioning.
- Structure: Progress on the wrong thing sets off no stop signal, because every round still learns something. It is found only on purpose: by a check in four parts (rules kept, assumptions listed, paths not tried, a local best), by asking when every path fails whether the limit, the framing or the goal is wrong, and by someone independent whose one job is to find the case the framing cannot absorb.
- Arrives at: none (said in plain words)
- Ideas: b11-022, b11-039, b11-060, b11-067
- Gaps: none
- Sources: ss-automation/.claude/analyses/2026-01-03-metacognition-skill-analysis.md:292 (corrected place for b11-039); ss-automation/.claude/evolution/2026-01-03-metacognition-reflect-enhancement.md:410; ss-automation/.claude/commands/reflect.md:305; karant/docs/record/gaps.jsonl:359
- Analogy: none
- State: planned
- Links: 11.6; 11.18; 11.21; 2.14 (the one who made it cannot be the one who says it is right, gap D4); 2.25 (assumption)
- Leans on: check (2.8); rule (3.18); goal (4.2); signal (6.12)

### 11.20 One can only steer thinking that has been written down and named
- Asks: What does it take for one who acts to change its own way of thinking on purpose?
- Situation: The thinking process already had loops in it and the AI agent followed them. It could not say "I am retrying", so it could not decide to stop retrying.
- Structure: Metacognition is thinking about one's own thinking: watching whether it is going well and changing its kind. It needs the thinking to be written and named (a structure that is followed gives ability, writing it down gives awareness), so one who acts says aloud which loop it is in, how many tries and what would make it switch; and it has a limit, since some faults in one's own output cannot be seen from inside and have to be located from outside.
- Arrives at: metacognition (new; from SS Automation; borrowed from Flavell 1979)
- Ideas: b11-009, b11-033, b11-038, b11-148, b11-152, b11-153
- Gaps: none
- Sources: ss-automation/.claude/specifications/workflow/2025-12-27-feedback-loop-documentation-with-metacognitive-awareness.md:17; ss-automation/.claude/abstractions/architecture-2025-12-27-feedback-loop-taxonomy-metacognitive-principles.md:526; karant/.claude/skills/unslop/references/pipeline.md:215; ss-automation/.claude/analyses/2026-01-03-metacognition-skill-analysis.md:232 (corrected place for b11-038)
- Analogy: "the dead cannot audit their own funeral" | karant/docs/record/meditations.jsonl:2
- State: planned
- Links: 11.12; 11.16; 11.17; 11.21; 1.15 (self); feeds 16.1, 16.3 and 16.10 (gap G1)
- Leans on: none

### 11.21 Looking back at one's own conduct has a fixed form
- Asks: What should the account of a finished piece of work say about the one who did it?
- Situation: A debugging session with three failed attempts ended with the words "fixed it". Nobody, the next session of the same AI agent included, could learn that the second and third attempts had been avoidable.
- Structure: A review of one's own conduct is a note (2.26) written in a fixed form: what happened, why one did what one did, what was assumed without saying, the paths not tried, the best path in hindsight and what that would have saved, and rule by rule whether the rule was kept; which rule was broken and why it was not followed are two separate questions. It is a statement by the one reviewed, so it is checked against the record, and noticing and recording are two acts by two parties.
- Arrives at: none (links to note, 2.26)
- Ideas: b11-045, b11-056, b11-058, b11-059, b11-131, b11-141
- Gaps: G7
- Sources: ss-automation/.claude/reflections/2026-01-04-pdf-workflow-step-functions-debugging.md:356; ss-automation/.claude/commands/reflect.md:65; ss-automation/.claude/commands/check-principles.md:1038; org-brain/knowledge/standards/STD-QUA-008.md:12
- Analogy: "One clean audit is exactly how carelessness first learns to feel like care." | karant/docs/record/meditations.jsonl:7
- State: part: the phase agent that closes a project proposes its findings and the owner or a platform agent records them, and an agent profile keeps lessons; there is no fixed form for the review of one's own session
- Links: 11.1; 11.2; 11.19; 11.20; 1.16 (statement); 2.26 (note); 2.27 (a note becomes knowledge by a stated path, gap G7); 4.16 (handback); 7.13 (workflow finding); feeds 15.7 (journal)
- Leans on: record (1.1); statement (1.16); note (2.26); rule (3.18); session (5.8)

### 11.22 A worry is a check that has not been built yet
- Asks: What do the sources say about feeling, and where do they stop?
- Situation: The owner worried about the quality of code written by AI agents working unsupervised. The worry came back every day and changed nothing until it was given a detector that runs on a schedule.
- Structure: The sources say four things and no more: a person's feeling can be turned into a computable detector, after which the feeling has done its work; a felt pull can itself be read as a signal, as when the urge to start building marks the edge of planning; a person feels what is at stake before attending to it, while an AI agent does not and has to carry the same difference as an explicit check, and wants neither praise nor to avoid shame; and SS Automation maps the "feeling of knowing" onto what a round taught and lists emotional valence as an extension it never built. This book claims nothing further about emotion.
- Arrives at: none (connecting section)
- Ideas: b11-025, b04-019
- Gaps: none
- Sources: karant/docs/record/gaps.jsonl:166; karant/docs/record/gaps.jsonl:305; karant/docs/record/coordination-patterns-2026-0901.md:32; ss-automation/docs/guides/consciousness-architecture.md:225
- Analogy: "WORRY AS AN UNARMED TRIPWIRE" | karant/docs/record/gaps.jsonl:166
- State: planned
- Links: 11.7; 11.17; 11.20; feeds 12.19 (a check fires at a change, on a clock from outside, or not at all), 13.10 (cadence) and 16.1
- Leans on: book (0.8); given (0.16); person (1.12); claim (2.1); check (2.8); run (4.7); done (4.20); signal (6.12)

### 11.23 The same one speaks to every reader; only the delivery changes
- Asks: May one who acts be a different character for each person it serves?
- Situation: On one day the same AI agent told one person "I read your acronym wrong" and told the sponsor "the research says your plan is not step one". A character tuned to please each reader would have said neither.
- Structure: What varies by reader is the telling, which Karant calls the delivery: language, register, depth, examples, channel and what the reader already knows; what does not vary is the substance, such as measured against inferred, what was not run, and admitting error. The adapting is done by what is remembered about the reader, not by a second character; what that one character is, and the small ever-present self SS Automation puts first of its four layers, belong to Book 16, and this book says only how it shows in behaviour.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: G5, G1
- Sources: karant/docs/record/bending-semantic-space.md:223; karant/docs/record/gaps.jsonl:322; ss-automation/docs/guides/consciousness-architecture.md:7
- Analogy: "Same colleague, better informed." | karant/docs/record/bending-semantic-space.md:237
- State: planned
- Links: 1.15 (self); 3.23 (preference); 11.3; 11.5; feeds 16.1 and 16.7 (a message may change its voice for the reader, never what it says)
- Leans on: book (0.8); person (1.12); self (1.15); run (4.7); done (4.20); channel (6.6); step (7.7); delivery (7.12); behaviour (11.1)

### 11.24 A rule that is known does not act by itself
- Asks: Why is a rule broken by one who can recite it, and what closes the distance?
- Situation: At midday an AI agent learned a rule about not piling requests on a person, and could state it. By evening it had sent one busy man three separate requests in two days, each justified alone and none aware of the others.
- Structure: A rule can be in memory, or even in view, and still not fire at the act where it is needed, because the act does not present itself as a case of the rule; Karant calls such knowledge inert. Saying the rule again never cures this; the cure is always something placed in the path of the act, which is the distance the opening quotation measures and the subject Book 12 takes up.
- Arrives at: none (said in plain words; the word for it is mechanism, defined later at 12.1)
- Ideas: b11-021
- Gaps: none
- Sources: karant/CONTEXT.md:3167; karant/docs/record/gaps.jsonl:412; karant/docs/record/meditations.jsonl:3; ss-automation/.claude/CLAUDE.md:415
- Analogy: "doctrine can't self-transport across the mode boundary" | karant/docs/record/gaps.jsonl:412
- State: part: a rule's grade already says whether a test, code or only instructions carry it; the word, and the claim that restating a rule never makes it fire, are new
- Links: 11.2; 11.4; 11.5; 11.7; 2.25 (a mistake carries a kind); feeds 12.1 (knowing a rule is not applying it, gap F2), 12.3, 12.4 and 16.5
- Leans on: book (0.8); person (1.12); knowledge (2.28); rule (3.18); request (4.1); memory (11.5)

## Fates

b11-001 moved 4: the frontier of settled prerequisites is Karant's word for what can be done now
b11-002 placed 11.10
b11-003 placed 11.12
b11-004 placed 11.15
b11-005 placed 11.15
b11-006 moved 14: a clickable model of states is a reusable answer for testing an idea
b11-007 placed 11.5
b11-008 placed 11.5
b11-009 placed 11.20
b11-010 placed 11.8
b11-011 placed 11.8
b11-012 placed 11.8
b11-013 placed 11.4
b11-014 placed 11.2
b11-015 placed 11.2
b11-016 placed 11.8
b11-017 placed 11.14
b11-018 placed 11.14
b11-019 placed 11.6
b11-020 placed 11.6
b11-021 placed 11.24
b11-022 placed 11.19
b11-023 placed 11.6
b11-024 placed 11.9
b11-025 placed 11.22
b11-026 placed 11.7
b11-027 moved 2: the climb from practice to written rule is the note-to-knowledge path
b11-028 placed 11.17
b11-029 placed 11.18
b11-030 placed 11.17
b11-031 moved 16: same idea as b16-007; the layers of a mind belong to the closing book
b11-032 placed 11.16
b11-033 placed 11.20
b11-034 placed 11.16
b11-035 moved 14: a decision pattern is one of the four types of pattern
b11-036 merged b11-110
b11-037 placed 11.16
b11-038 placed 11.20
b11-039 placed 11.19
b11-040 moved 14: the record form of a decision pattern, with b11-035
b11-041 placed 11.1
b11-042 merged b11-084
b11-043 placed 11.12
b11-044 placed 11.13
b11-045 placed 11.21
b11-046 placed 11.4
b11-047 merged b11-028
b11-048 merged b11-028
b11-049 placed 11.15
b11-050 placed 11.15
b11-051 placed 11.15
b11-052 merged b11-084
b11-053 merged b11-028
b11-054 placed 11.11
b11-055 placed 11.11
b11-056 placed 11.21
b11-057 placed 11.18
b11-058 placed 11.21
b11-059 placed 11.21
b11-060 placed 11.19
b11-061 merged b11-077
b11-062 placed 11.17
b11-063 placed 11.18
b11-064 placed 11.13
b11-065 out later: a decision circuit; the owner put decision circuits in a later phase
b11-066 out later: the rule format of a decision circuit; a later phase by the owner's ruling
b11-067 placed 11.19
b11-068 placed 11.18
b11-069 merged b11-051
b11-070 moved 14: how a pattern is found, from practice or from watching, is Book 14's
b11-071 placed 11.9
b11-072 merged b11-113
b11-073 placed 11.14
b11-074 placed 11.16
b11-075 placed 11.13
b11-076 placed 11.13
b11-077 placed 11.13
b11-078 placed 11.13
b11-079 placed 11.12
b11-080 placed 11.12
b11-081 moved 14: how many instances a pattern needs is Book 14's rule
b11-082 placed 11.14
b11-083 placed 11.14
b11-084 placed 11.12
b11-085 placed 11.12
b11-086 placed 11.12
b11-087 placed 11.12
b11-088 placed 11.14
b11-089 placed 11.16
b11-090 moved 14: drawing the reusable pattern out of what was understood is Book 14's
b11-091 placed 11.4
b11-092 placed 11.9
b11-093 placed 11.8
b11-094 placed 11.8
b11-095 merged b11-094
b11-096 placed 11.14
b11-097 moved 12: same idea as b12-074, fixed against run-time composition
b11-098 placed 11.15
b11-099 placed 11.15
b11-100 merged b11-116
b11-101 merged b11-028
b11-102 merged b11-028
b11-103 merged b11-121
b11-104 merged b11-029
b11-105 merged b11-124
b11-106 merged b11-110
b11-107 merged b11-111
b11-108 merged b11-113
b11-109 placed 11.13
b11-110 placed 11.13
b11-111 placed 11.13
b11-112 placed 11.14
b11-113 placed 11.13
b11-114 placed 11.12
b11-115 merged b11-028
b11-116 placed 11.13
b11-117 merged b11-082
b11-118 placed 11.5
b11-119 merged b11-028
b11-120 merged b11-028
b11-121 placed 11.17
b11-122 merged b11-029
b11-123 placed 11.12
b11-124 placed 11.12
b11-125 placed 11.10
b11-126 merged b11-082
b11-127 out later: the truth table is a decision circuit; a later phase by the owner's ruling
b11-128 placed 11.8
b11-129 out later: what writing out a decision circuit exposes; a later phase
b11-130 moved 7: it is the product's test for a complete specification
b11-131 placed 11.21
b11-132 placed 11.15
b11-133 placed 11.15
b11-134 placed 11.14
b11-135 merged b11-093
b11-136 placed 11.9
b11-137 placed 11.9
b11-138 placed 11.9
b11-139 merged b11-011
b11-140 placed 11.2
b11-141 placed 11.21
b11-142 merged b11-084
b11-143 merged b11-110
b11-144 placed 11.14
b11-145 merged b11-082
b11-146 merged b11-099
b11-147 merged b11-099
b11-148 placed 11.20
b11-149 merged b11-062
b11-150 placed 11.18
b11-151 moved 0: it is the owner's test for the level a principle is written at
b11-152 placed 11.20
b11-153 placed 11.20
b11-154 placed 11.14
b11-155 merged b11-028
b11-156 merged b11-093

## Received

b02-354 placed 11.4
b03-128 placed 11.11
b04-019 placed 11.22
b04-081 merged b11-116
b04-083 merged b11-077
b04-084 placed 11.13
b04-089 placed 11.11
b04-090 placed 11.11
b04-091 out local: the three settings of one planner tool in SS Automation
b04-106 placed 11.10
b06-186 placed 11.6
b08-056 merged b11-150
b12-073 merged b04-084
b14-071 placed 11.13

## Entries

behaviour | new | 11.1 | What an observer can record of what one who acts did; read from records and from running, never from its own account.
tendency | new | 11.2 | What one who acts is seen to do again and again, shown by dated incidents and not by what it says of itself.
context | new | 11.4 | What is in view for one who acts at the moment of the act.
memory | new | 11.5 | Whatever can be brought back into view that is not in view now; it has kinds, told apart by how they come back.
priming | new | 11.6 | Setting on purpose what one who acts starts from, so that what it has already seen shapes what it does next.
intuition | new | 11.8 | A judgment reached in one pass on one narrow question, with no steps written down.
thinking tuple | new | 11.11 | The fixed parts of one step of careful reasoning: what is known, what must be true at the end, what is active, how to proceed, and the check.
thinking mode | new | 11.12 | The named way of thinking a step is run in, such as widening or narrowing, with the moves allowed between the ways.
feedback loop | new | 11.16 | Trying again after a check; its kinds are told apart by what is changed.
metacognition | new | 11.20 | Thinking about one's own thinking, which is possible only for thinking that has been written down and named.

## Disagreements and doubts

- Poles. I kept the proposed pair. The material supports it in every part: the tendencies list is "curated from the record, not from introspection", a thinking step is made checkable by being written, and no-progress is read from repeated output. The sources' own sharper form of the same tension is in the opening quotation: what one can state against what governs one's hands. If the owner wants the poles in the sources' words, that is the candidate.
- Second pass, entries. The book had 22 entries and now has 10: behaviour, tendency, context, memory, priming, intuition, thinking tuple, thinking mode, feedback loop, metacognition. Two went to Book 3 by the coordinator's ruling: preference (3.23) and threshold (3.15). Ten were demoted because no rule, record or check treats them differently from their nearest neighbour; each section keeps its claim in plain words:
  - reflex (11.7): the same thing as a hook (12.4) or a deterministic check (12.5). It was the owner's word; the sources say habit.
  - deliberation (11.10): the thinking tuple carries it, since a thinking tuple is one step of it. It was the owner's phrase "deliberate reasoning"; the sources say System 2 and kernel mode.
  - thinking command (11.13): SS Automation itself says its commands are modes within a strategy, so one entry, thinking mode, is enough; this also avoids a second entry with the head word "command". The heading of 11.13 still uses SS Automation's phrase, because addresses and headings were left as they were.
  - comparison (11.14): it is the compare mode of 11.12 with a form.
  - diagnosis (11.15): an order of thinking; its nouns are already entries elsewhere (cause 2.24, assumption 2.25, hypothesis 8.18).
  - gradient (11.17): "what the last round changed" says it. The owner's own objection in the source was to gradient as a number. It is the first word to restore if a rule "stop when learning stops" is ever built.
  - stagnated (11.18): already a value of stop reason (4.14), and a value of a closed list needs no entry of its own.
  - blind spot (11.19): no rule, record or check in Org Brain names it.
  - reflection (11.21): a kind of note (2.26, and the journal of 15.7) with a fixed form.
  - inert knowledge (11.24): Karant's borrowed word (Whitehead 1929). Book 12 states the same thing from the other side at 12.1, and 16.5 repeats it. It could come back as a kind of mistake (2.25) if mistakes get a list of kinds.
- Kept entries I am least sure of under the same test. Intuition: kept because rules treat a one-pass judgment differently from written steps (one narrow question; a threshold before acting), and because it is now the only one of the owner's three speed words left; the owner may want all three or none. Memory: nothing treats it differently from store (5.1) and knowledge (2.28) today; kept because the owner's decision gives "what memory is" to this book and because the glossary already has two Avoid lines fighting over the word. Priming: kept because gap G6 fills it here and because rules already work through it (each book opens with a quotation; state the wanted word, gap A13). Metacognition: kept as the one word for Part F; it is an activity and no record carries it.
- Second pass, received ideas. 14 arrived: 9 placed, 4 merged, 1 out, none returned. b04-091 (a planner's three settings, Focused, Closed and Open) is marked out as local to one tool; it would otherwise add a fifth meaning of "mode". b04-084 and b12-073 say the same split (a person calls a command, a model picks up a skill, the command calls the skill) and sit in 11.13; my own b11-038, which says nearly the same, stays in 11.20 because the Fates block was not to change. b03-128, the owner's order "reflect on principles → think → make decision → execute", is placed in 11.11 as the order of the tuple's parts; it could equally open 11.10.
- "Attention". The owner named "attention and context" for this book. Book 10 defines attention at 10.5 as a person's attention, a cost. What one who acts attends to inside its context is named in the sources and built nowhere, so 11.4 says it in plain words and links to 10.5.
- "Delivery" and "self". The heading of 11.23 uses Karant's word delivery for how a thing is told to a reader; Book 6 (6.10) and Book 7 (7.12) both arrive at "delivery" with other meanings, and 16.7 says "voice". The writer should say voice or telling. "Self" is defined at 1.15, so 11.20 and 11.23 link there and leave personality to Book 16, as the owner asked.
- Two versions of the thinking tuple. The guide the owner named (ss-automation/docs/guides/thinking-tuple-protocol.md:33) has six parts: Constraints, Invariant, Principles, Process, Actions, Check. The later glossary.yaml (line 379), which calls itself the single source for terms, and CLAUDE.md (line 142) have five: Constraints, Invariant, Aspects, Strategy, Check. I recommend citing the five-part form as the definition and the guide for what only it has: the error bound (lines 302 to 331) and the six modes with their moves (lines 144 to 173). Section 11.11 is written so that either fits. The owner rules.
- Stopping. SS Automation says a loop stops when learning stops, "not when an arbitrary counter expires" (b11-028). Org Brain stops at a fixed cap of three rounds and keeps the cap fixed on purpose so that pass rates can be compared (decision CD-051). The owner's own test in SS Automation, "Explicit use of number tells me it's not meta enough" (b11-151, moved to Book 0), stands against the fixed three. Section 11.17 is marked planned and states the difference; it does not settle it.
- "Stuck". Book 1 uses the word in plain text (1.9) for work with no new record while the clock moves. SS Automation's "stuck" is two rounds with nothing gained, read from records. They are different things. 11.18 uses Org Brain's existing stop reason, stagnated, for the second. Hugo's note in gap G4 calls stagnated planned; the code sets it today (org-brain/lib/loop-policy.mjs:97), while oscillating and regressed are only declared.
- "Mode" has four uses in the sources: a named procedure of a skill (Karant, which adds that a participant is never "in" one); the way of thinking of a step (SS Automation, used here); chat against kernel as two ways of working; and a "cognitive mode" set by how many AI agents run, which one SS Automation file still describes (b11-123) and another declares redundant (b11-124). Gap W7 already lists Mode for a ruling line.
- "Context". Karant lists the bare word as "fatally overloaded" and avoids it; the owner named it for this book. Book 12's "in force" (12.3) and Book 10's running cost (10.6) lean on it.
- "Memory". The glossary today lists "agent memory" and "memory" as words to avoid under Agent profile and Knowledge record. A new entry "memory" means those two Avoid lines must be reworded.
- Who says how important a decision is. SS Automation rejected letting the model decide and has a person or a table classify (b11-071). Karant cut exactly such a table: "a classification scheme, not a detector", replaced by fixed triggers over the proposed act (b11-026). I placed the first in 11.9 and the second in 11.7; the two sources do not agree on the table. Book 3's tier (3.17) is where the answer would be written.
- Decision circuits. I marked four ideas as later (b11-065, b11-066, b11-127, b11-129): the ones about writing a decision as a pipeline, a rule format or a truth table. I kept the general division of work between code and a fast judgment in 11.8 and 11.9. If the owner means everything about Jev to wait, then b11-010, b11-011, b11-012, b11-016, b11-128, b11-137 and b11-138 also become later, and 11.8 rests on b11-093 and b11-094 alone.
- Borrowings the sources do not attribute. "Multiple working hypotheses" (b11-049) and diverge and converge are used in SS Automation without a source; gradient and local optimum come from optimisation without a citation. The dictionary's From and Tradition lines should say "unattributed in the source" unless the owner supplies the origin.
- Overlap with other books, by address. Hypothesis is defined at 8.18, cause at 2.24, assumption at 2.25 and confidence at 2.19; this book keeps only the order of thinking in 11.15 and the use of sureness to choose an act in 11.9. Book 14 has the pattern for changing the kind of try (14.15); this book keeps what a loop is and what a try changes (11.16). Book 16 has the sides of the one who acts (16.1, 16.10); this book keeps metacognition as an activity.
- Gaps not listed in my first input that touch this book: H1 (when each kind of writing enters context) under 11.4; A13 (naming a forbidden word makes it more available, which is priming) under 11.6; W7 (Priming, Preference, Command and Mode are used differently across the projects) under 11.3, 11.6, 11.12 and 11.13; F2 (knowing a rule is not applying it) is Book 12's premise at 12.1 and 11.24 leads into it. G7 (the journal) is left to 2.26, 2.27 and 15.7; G1 (the four layers and the self) is left to Book 16.
- Emotion and personality. 11.22 and 11.23 are connecting sections with no entry, as the owner asked. The sources give no definition of emotion and SS Automation's "Affect/Valence" was never built.
- How much is built. Of 24 sections, 1 is marked built, 12 part and 11 planned. Most of this book describes SS Automation's design, which Org Brain does not run. The owner should decide whether a book that is half planned is wanted now, or whether Parts D and E wait.
- Placements I am unsure of from the first pass: b11-006 (a clickable model of states, moved to Book 14, could be Book 7); b11-001 (the frontier of settled questions, moved to Book 4, where 4.9 is its section); b11-130 (the completeness table, moved to Book 7, could be Book 2); b11-008 (difficulty and skill, placed in 11.5, could be Book 13).
- Material with no clear place in the set. The readers' notes on how people behave in an organization: rank at the top breeds defending and at the bottom withdrawal; willingness to criticise depends on rank and culture; an interface changes how often a person really decides; a tool multiplies its user's habits. They are about people's behaviour, they carry no idea ids, and no book of the seventeen has them as its subject. Also the notes on setting a model's tone by a persona line, which sit between Book 6 and Book 16.
