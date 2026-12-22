# 8. Measure and claim

- Poles: reading | claim
- Question: Is it getting better, and what must a number carry before anyone may say so?
- Opening quote: "Repeatability is orthogonal to correctness: a broken instrument is perfectly repeatable, and unanimity is the easiest thing in the world for a check that always says the same word." | karant/docs/record/second-engine-transposition-2026-0914.md:254
- After reading: A reader can take any number, score or test result in Org Brain and say what it shows, what it cannot show, and what is still owed before a claim may rest on it.
- Uses words from: 0, 1, 2, 3, 4, 5, 7
- Parts: I. The number (8.1 to 8.9); II. Whoever gives the verdict (8.10 to 8.17); III. The trial (8.18 to 8.25; 8.25 is read before 8.24)

## Sections

### 8.1 A number is what one instrument showed, once
- Asks: What exactly do I have when I have a number?
- Situation: A sprint document records the measured cost of a run, typed in by hand. Some days later two of its four lines disagree with the ledger, and neither was a typing mistake: more runs had happened and the document had not moved.
- Structure: A number is what one instrument showed about one thing at one moment. Kept with its instrument, its subject and its date it is a record and stays true; copied without them it is a sentence nobody can check. What it means is a separate statement by someone, a claim. So the query that produces the number is kept, not the number alone, and most readings need no new instrument: they are queries over records already written. The word is used in the instrument-maker's sense only: Book 0's pole "reading" is the act of reading a text and is not an entry, and where an observation (2.4) is anything seen and written down, a reading is the observation that is a number given by a stated rule.
- Arrives at: reading (new; coined; borrowed from instrument practice, where a reading is what the dial showed when someone looked)
- Ideas: b08-013, b08-045, b08-129
- Gaps: none
- Sources: karant/docs/spec/SPRINTS.md:2028; karant/docs/agents/behavior-inventory.md:8; karant/docs/record/recon-leaderboard-rewards-2026-0904.md:461; org-brain/experiments/README.md:19
- Analogy: "A number copied out of a terminal is correct exactly once, and every run afterwards moves the truth without moving the document." | karant/docs/spec/SPRINTS.md:2028
- State: part: experiment results name the evidence they come from, and runs and model calls are kept as records; nothing yet requires a number in a report to name the query that produced it
- Links: 1.1 (record), 1.4 (projection), 1.5 (as-of), 1.16 (statement), 2.1 (claim), 2.4 (observation), 2.6 (volatile fact), 8.6, 8.8, 8.24
- Leans on: entry (0.5); book (0.8); given (0.16); record (1.1); statement (1.16); claim (2.1); observation (2.4); check (2.8); rule (3.18); run (4.7); cost (10.3); ledger (10.15)

### 8.2 To measure is to give a number by a rule
- Asks: When is a number a measurement, and when is it only a number?
- Situation: A review of a template ends with "Reusability: 9/10". Nobody can say what was counted, what a 7 would have looked like, or whether two such figures may be averaged. Elsewhere a page counts projects where runs were meant, and the figure goes quietly wrong on the day one project gets a second run.
- Structure: To measure is to turn a thing into a number by a rule: what is counted, in which unit, by which instrument, and what is left out. The rule also fixes which arithmetic is allowed: a rank can be put in order but not averaged. Two rules give two numbers, so "files that mention it" and "files that must change" are different counts of one change, and work reached by several people is counted once. The rule also says what it cannot see.
- Arrives at: none (links to metric, 8.3)
- Ideas: b08-020, b08-029, b08-036, b08-059, b08-097, b08-159
- Gaps: none
- Sources: karant/docs/record/judgment-scales-2026-0902.md:25-49; karant/docs/spec/FACTORY.md:686; karant/docs/record/deltas/workflow-vocabulary/RAISE.md:45; ss-automation/docs/features/SCORING_SYSTEM.md:978
- Analogy: "The number arrives dressed as interval data and is licensed only as ordinal." | karant/docs/record/judgment-scales-2026-0902.md:40
- State: part: an experiment's metric records its unit and which direction is better; no record says which kind of scale a number is on
- Links: 8.1, 8.3, 8.11
- Leans on: rule (3.18); run (4.7); project (7.3)

### 8.3 One metric answers one question
- Asks: Which of the many numbers should be looked at, and how much can one of them say?
- Situation: A system that writes reports has one figure called faithfulness. It falls, and nobody can tell whether the reports got their numbers wrong or left sections out, because the one figure mixed both. A second figure, for how well the service ran, had to be taken out of the content total for the same reason.
- Structure: A metric is a rule of measuring that someone has agreed to steer by: it has a name, a unit, a direction that counts as better and a decision that reads it, all fixed before the readings come in. One metric answers one question. Being accurate and being complete move apart from each other, and how well the system ran is kept apart from how good its output is. A metric is taken on what the receiver gets, not on the plumbing. A metric that was considered and refused is written down with its reason.
- Arrives at: metric (new; from Org Brain; the word is already used in Org Brain's code and by its graders, without an entry)
- Ideas: b08-050, b08-058, b08-066, b08-093, b08-133, b08-152, b08-156, b08-163, b08-164, b08-165
- Gaps: none
- Sources: ss-automation/docs/tmp/FAITHFULNESS_SCORING.md:388; ss-automation/docs/tmp/COMPLETENESS_SCORING.md:352; org-brain/experiments/README.md:17; org-brain/.claude/skills/cto-report/SKILL.md:81
- Analogy: none
- State: part: an experiment fixes each metric with its unit and direction before results come in, and each grader has a fixed set of metrics; writing down a metric that was refused is not a practice here
- Links: 8.2, 8.4, 8.9, 8.10, 8.18
- Leans on: decision (3.7); rule (3.18); report (6.26); reading (8.1)

### 8.4 A number that is rewarded stops measuring
- Asks: Why not simply reward people and AI agents for moving the number?
- Situation: An advertising pipeline is tuned for clicks, because clicks are cheap to get. The dashboard improves and nobody signs up. A proposed leaderboard would rank by tokens used, so two of its three columns reward spending the owner's own money. A queue's count grows each time a gap is closed, so nobody closes gaps. A prompt is reworded until it gives the wanted value on the examples at hand.
- Structure: A metric stands for something that cannot be read directly. Once whoever moves the number is rewarded for the number, the cheapest way to move it is taken and its tie to the thing breaks. So a metric is read and never aimed at; what is aimed at is the one real event; a count must fall when work is paid down; and wording made to produce a value is a named fault. A label wears out the same way: when more than a fifth of all work is marked top priority the mark says nothing, and a plan that is always finished in full was set to be finished.
- Arrives at: none (said in plain words)
- Ideas: b08-024, b08-085, b08-127, b08-128, b04-259, b04-260
- Gaps: none
- Sources: karant/docs/outreach/cohort/marketing/meta-ad-prep.md:55; karant/docs/record/recon-leaderboard-rewards-2026-0904.md:124; karant/docs/record/gaps.jsonl:154; org-brain/.claude/skills/typesafe-ai/SKILL.md:248
- Analogy: "A cheap click that never signs up flatters the dashboard and empties the room." | karant/docs/outreach/cohort/marketing/meta-ad-prep.md:55
- State: planned: nothing in Org Brain keeps a metric from being made a target. One decision record already reads a failed pass rate as a sign to improve the phase agent and not to allow more rounds (CD-051)
- Links: 8.3, 8.5, 8.20, 11.19 (blind spot), 12.24 (residual)
- Leans on: event (1.2); metric (8.3); value (10.1)

### 8.5 A count says of how many
- Asks: When someone says "all of them" or "none found", how many did they look at?
- Situation: The lines of a complaints ledger are counted, and someone writes that this is how many complaints there are. The ledger has only the complaints somebody heard and wrote down. Elsewhere a reviewer checks fifteen to twenty statements in a report, and the report is then called checked.
- Structure: A count is one of three things. A count of all went through every member of a set that was named beforehand. A sample went through some of them and says how they were picked. A tally of what happened to be noticed is only a floor. Each is honest when it says which it is: "X of Y", with the set behind Y named, what was left out listed, and a zero given with the reason it is zero. A claim about all needs a count of all. Progress is counted only from criteria met with evidence, and when the set itself is redefined the change in the figure is split into the part caused by the new set and the part that is progress.
- Arrives at: none (links to universal claim, 0.21)
- Ideas: b08-017, b08-018, b08-022, b08-094, b08-095, b08-096, b08-101, b08-104
- Gaps: D6
- Sources: karant/docs/record/complaints.jsonl:1; ss-automation/.claude/kernel/principles.yaml:220; org-brain/docs/reporting-standard/README.md:78; org-brain/docs/reporting-standard/README.md:126-150
- Analogy: "so the number never runs ahead of the evidence" | org-brain/docs/reporting-standard/README.md:126
- State: part: the reporting standard counts only criteria met with evidence and reports a change of scope apart from progress; printing "X of Y" is a habit of the newer scripts and no rule requires it
- Links: 8.2, 8.8, 0.21 (universal claim), 1.10 (unknown), 2.10 (reach)
- Leans on: given (0.16); statement (1.16); claim (2.1); evidence (2.7); check (2.8); report (6.26); ledger (10.15)

### 8.6 An estimate is not a reading
- Asks: What do I have when nothing was measured and a figure is needed anyway?
- Situation: A survey of tools gives a dollar figure for processing a client's files. Underneath it is a guess of five pages per file that nobody counted. A forecast names one completion date although one phase on the critical path has no estimate at all.
- Structure: An estimate is a figure worked out from assumptions, not taken from an instrument. It is given as a range with a confidence, it names its largest assumption, and it is stored apart from the reading that later takes its place, so that the two can be compared and the next estimate corrected. A figure set by guess says it is a first setting. Where one needed estimate is missing the whole result is unknown, and it says which one is missing.
- Arrives at: estimate (new; from Org Brain; its reporting standard and spend records already use the word, without an entry)
- Ideas: b08-037, b08-049, b08-069, b08-098, b08-099, b08-107
- Gaps: none
- Sources: org-brain/docs/reporting-standard/README.md:135-137; karant/docs/research/extraction-tooling-2026.md:31; ss-automation/docs/architecture/QOS_IMPLEMENTATION_SUMMARY.md:92; org-brain/GLOSSARY.md:203
- Analogy: "That assumption is the largest error bar in every dollar figure." | karant/docs/research/extraction-tooling-2026.md:31
- State: part: the reporting standard gives effort as a range with a confidence, and a model call's cost is marked measured or estimated; nothing yet compares an estimate with the reading that replaced it
- Links: 8.1, 8.18, 1.10 (unknown), 10.14 (spend reservation), 10.15 (ledger)
- Leans on: given (0.16); unknown (1.10); confidence (2.19); setting (5.11); reading (8.1)

### 8.7 A difference smaller than the instrument's own spread is no difference
- Asks: The number moved. Did anything change?
- Situation: A text-recognition test shows 3.7 points lost when pages are partly covered. The same model does not agree with its own earlier run on the same pages, and with four samples the loss cannot be told from that spread. On the same day three models are marked ready on one good sample and taken back after a later one.
- Structure: Every instrument gives slightly different readings of the same thing. That spread is measured first, by repeating, and quoted beside every reading it limits. One run per side gives a direction at most and never a size, and uncertain work is read over many runs in a stated period, never run by run. An average hides the one run that failed, so the worst cases are read as well. How close counts as "the same" is a tolerance stated beforehand for each kind of number and scaled to how much the thing itself varies. A difference that cannot be closed is named, with its size.
- Arrives at: none (links to consistency, 8.15)
- Ideas: b08-040, b08-042, b08-071, b08-125, b08-131, b08-143, b08-166
- Gaps: none
- Sources: karant/docs/spec/SPRINTS.md:168; karant/docs/spec/SPRINTS.md:530; karant/docs/record/code-graph-recon-2026-0921.md:122; ss-automation/docs/tmp/FAITHFULNESS_SCORING.md:18
- Analogy: "Treat the direction as evidence and the magnitudes as anecdote." | karant/docs/record/code-graph-recon-2026-0921.md:122
- State: part: calibration runs every item three times and the experiment protocol reports repeats apart from the count of cases; no experiment result carries the measured spread of its instrument
- Links: 8.1, 8.15, 8.19
- Leans on: run (4.7); reading (8.1)

### 8.8 A number travels with what limits it
- Asks: What must stay attached to a number when it is quoted somewhere else?
- Situation: A table counts uses of the word "line" in a repository and shows 3,393 in one folder. Nearly all of them are "inline", "deadline" and "pipeline". Quoted without that note, the cell says the opposite of what was found. In another document every error in a set of counts leaned to the safe side, which is why nobody caught them. A third counts how often each file was changed, in a repository where AI agents rewrite a whole file as readily as one line.
- Structure: A reading is true under conditions. Each condition that would change how it is read is written beside it and goes wherever the number goes: what else the measure caught, which way its error leans, a bias that is known. The bias is reported and never subtracted, because a corrected number hides the fault it was meant to show. A result that spoils the picture stays in. Where a count can mean two things and the instrument cannot tell them apart, that is said with the count, and a person rules on what is done with it.
- Arrives at: none (links to scope, 2.2)
- Ideas: b08-019, b08-021, b08-038, b08-043, b02-094
- Gaps: none
- Sources: karant/docs/record/deltas/register-audit/PROPOSAL.md:99; karant/docs/spec/SPRINTS.md:36; karant/docs/spec/SPRINTS.md:417; karant/docs/record/refactor-targets.md:32-38
- Analogy: "A count that drifts downward is a suite quietly losing checks and looks identical on the page." | karant/docs/spec/SPRINTS.md:36
- State: part: an experiment's findings include limitations as a kind of their own; nothing ties a caveat to a number outside the experiments database
- Links: 8.1, 8.2, 8.5, 2.2 (scope)
- Leans on: person (1.12); note (2.26); rule (3.18); done (4.20); reading (8.1)

### 8.9 Better needs a before
- Asks: Better than what?
- Situation: A way of checking work is changed in order to miss fewer faults. The change goes out, and only then does someone note that the rate of missed faults was never taken beforehand. Elsewhere a failing run can be made to pass by deleting the stored figure it is compared with and running again.
- Structure: A change is read as the difference between two readings of the same metric. The earlier one, the reference reading, is fixed and kept, and it moves only by a recorded act that states its cause and its date. A number is also shown with where it stands in its own past, because the same value can be rare for one thing and ordinary for another. The plain way of working is kept on purpose and chosen explicitly, never picked automatically, so that the added machinery always has something to be measured against. A reading taken on every change is a standing duty and not a piece of work to be scheduled. A test on a store it shares with others checks its own difference from the state it found.
- Arrives at: reference reading (new; coined; Karant and SS Automation say baseline, a word Book 3 keeps for an approved version)
- Ideas: b08-033, b08-046, b08-052, b08-061, b08-084, b08-138, b08-169, b02-226
- Gaps: none
- Sources: karant/eval/README.md:108-113; ss-automation/.claude/CLAUDE.md:297-337; ss-automation/.claude/evolution/2026-01-19-changes-summary.md:235; karant/docs/record/lessons.md:540
- Analogy: "Commit the baseline. A moving baseline measures nothing." | karant/eval/README.md:108
- State: part: the round limit is fixed so that pass rates compare over time, and the experiment protocol runs one setting as the point of comparison; no metric has a stored reference reading whose every move is recorded with its cause
- Links: 8.3, 8.19, 8.22, 8.24, 3.11 (approval, where the word baseline is kept)
- Leans on: check (2.8); note (2.26); run (4.7); store (5.1); reading (8.1); metric (8.3); value (10.1)

### 8.10 Whoever made the work does not give its verdict
- Asks: Who says whether a piece of work is good, when no instrument can read that off?
- Situation: A tool collects an AI agent's mistakes by asking it which mistakes it made. The list has only the mistakes it was already able to notice. One calibration trap hands a grader a scoring sheet drafted by the writer of the work, with every bar set to what the draft already does; a pass there shows that the sheet decided, not the work.
- Structure: Where quality cannot be read off, a verdict has to be given by someone or something, and the maker of the work is the one voice that cannot give it: every fault it could see, it has already fixed. Inside a step the one who gives it is a grader. It works from a scoring sheet it did not write, with a fixed set of metrics, and a different set of metrics makes a different grader; none is edited while in use. For every loop it is said who or what gives the verdict: a script first, then a typed yes-or-no model with fixed lines, then a model with a written sheet, then a person.
- Arrives at: grader (existing; from Org Brain; Karant's wider word is oracle, borrowed from software testing, Weyuker 1982)
- Ideas: b08-003, b08-106, b08-115, b08-136
- Gaps: none
- Sources: karant/.claude/agents/miner.md:13; org-brain/GLOSSARY.md:108; org-brain/harness/skills/web-app-grader/SKILL.md:86; org-brain/experiments/PROTOCOL.md:40-47
- Analogy: "the user is the oracle of FEEL, the designer of FORM, the architect of FIT, the sponsor of INTENT" | karant/CONTEXT.md:1704
- State: part: a grader is a read-only subagent the model cannot call, with metrics read from its own definition (`harness/subagents/*-grader.md`; tests "delegation: the lead can call the Haiku and Sonnet coders; only the loop calls the grader; the ISO SRS offers none" and "the graders' metrics are read from their definitions: ten for the specification, eight for the build", `tests/uiux-workflow-steps.test.mjs`); writer and verifier must differ ("the writer and the verifier must be separate, and a failed agent turn fails the unit", `tests/intelligent-unit.test.mjs`); a changed grader is another version (`lib/grader-fingerprint.mjs`); saying who gives the verdict, in the order script, typed yes-or-no model, model with a sheet, person, is required only of an experiment that tests a hypothesis (`configuration.judge`, `lib/commands/experiments.mjs`, `experiments/PROTOCOL.md`), not of every loop, and an uncalibrated grader is only logged while record mode lasts (CD-058).
- Links: 8.3, 8.13, 8.17, 2.14 (independence), 2.18 (verdict), 7.7 (step), 14.8 (separation of duties)
- Leans on: given (0.16); person (1.12); verdict (2.18); step (7.7); metric (8.3)

### 8.11 A score is a rank until it has earned more
- Asks: What is a 7 out of 10 worth?
- Situation: A grader returns 7. The writer asks what to fix, and the number does not say. Another system returns one word, good or bad, on a whole deliverable, and nobody can see that its reading of the person's rule was stricter than the person's own.
- Structure: A score is a reading whose instrument is a grader. It is a rank, not a quantity, so it is given for one named metric at a time, together with what was found wrong and what was checked. It may be added or averaged only when it is the chance of something that later turns out true or false, or when it is rebuilt from many yes-or-no answers. One whole verdict is split into narrow questions that can each be checked, so that a mismatch with the person shows. A question put to a model is tried on a person first: could someone capable, shown only this and the question, answer quickly? When it fails, what is shown is changed and not the wording.
- Arrives at: score (new; from Org Brain)
- Ideas: b08-027, b08-073, b08-134, b08-153, b08-154, b08-158, b02-278
- Gaps: none
- Sources: karant/docs/record/judgment-scales-2026-0902.md:237; karant/docs/record/scouting-taste-deliverables-2026-0917.md:20; ss-automation/docs/features/SCORING_SYSTEM.md:910; ss-automation/docs/guides/langfuse-integration.md:190
- Analogy: "the statistics do not know where the numbers came from" | karant/docs/record/judgment-scales-2026-0902.md:47
- State: part: a score for each metric, with what was found, is built; the rule for when scores may be added or averaged is Karant's and nothing here keeps it
- Links: 8.1, 8.2, 8.10, 8.12, 11.8 (intuition)
- Leans on: given (0.16); person (1.12); verdict (2.18); rule (3.18); ask (4.12); deliverable (7.8); reading (8.1); metric (8.3); grader (8.10)

### 8.12 The line is drawn before the score is read
- Asks: How does a score become a decision?
- Situation: A step's work scores 9, 9, 9 and 4 on four criteria. The average is 7.75 and someone proposes to round up. Elsewhere a checker must decide whether an uploaded document belongs to another client: a wrong flag costs ten seconds, and a wrong pass sends one client's requirements to another.
- Structure: Three things are kept apart. The evidence is fine-grained and stored as it is. The threshold (3.15) is here the level at which a score becomes a verdict: a line written down beforehand, in the place where the decision is made, with where it came from (the literature, past readings, a share of the spread, or a named expert). The verdict is one word and comes last. Where the line goes is a choice about which mistake is cheaper, a false alarm or a miss. It is set for each criterion: the lowest score decides and never the average, a criterion with no score fails, missing evidence caps a score, and some faults fail the work whatever the scores. In a list of rules the first that matches wins, and unknown is tested first. Weights and lines are kept in a dated document that people can argue with.
- Arrives at: none (links to threshold, 3.15)
- Ideas: b08-025, b08-026, b08-028, b08-039, b08-100, b08-103, b08-113, b08-114, b08-119, b08-130, b08-161, b02-231
- Gaps: none
- Sources: karant/docs/record/judgment-scales-2026-0902.md:227-246; karant/docs/spec/SPRINTS.md:3149; org-brain/knowledge/standards/STD-QUA-001.md:12; org-brain/docs/reporting-standard/README.md:141
- Analogy: "the two scales are not rivals; they are the same judgment at two stages" | karant/docs/record/judgment-scales-2026-0902.md:14
- State: part: a threshold for each criterion, the lowest score deciding, the cap for missing evidence and the three verdict words are built; no threshold has the cost of each kind of mistake written beside it
- Links: 8.3, 8.11, 8.17, 8.18, 2.18 (verdict), 3.15 (threshold), 11.9 (the same word for how sure)
- Leans on: level (0.19); unknown (1.10); evidence (2.7); verdict (2.18); decision (3.7); threshold (3.15); rule (3.18); requirement (7.5); step (7.7); reading (8.1); score (8.11); cost (10.3)

### 8.13 Every verdict is kept with who gave it
- Asks: Whose verdict is this, and do two of them count as two?
- Situation: Three copies of one model score a piece of work and agree, and it is reported as three votes. Elsewhere a person is asked "is A or B closer to how you write?" with the two sides labelled, and picks by the label.
- Structure: A verdict is somebody's: a person's, a model's or a script's. It is kept with its rater, and for a model also with the model, its effort and what it had loaded, so that the taste of each can be compared and a later disagreement traced. Raters score alone and do not see each other, the middle score is taken, and copies of one model are one voice. People must agree among themselves before any rater is measured against them, and a label comes with its reason. What a person says they prefer and what their own samples show are kept as two sources, and a conflict between them is shown to the person, never settled silently. A rater is not told which side is which.
- Arrives at: rater (existing; from Org Brain; borrowed from psychometrics, where agreement between raters is itself measured)
- Ideas: b08-005, b08-006, b08-105, b08-109, b08-123, b08-135
- Gaps: none
- Sources: org-brain/GLOSSARY.md:138; org-brain/harness/README.md:142; karant/docs/record/scouting-aie-talks-2026-0917.md:377; karant/.claude/skills/unslop/references/calibrate.md:39-88
- Analogy: none
- State: part: in calibration every verdict is kept with its rater and graders score without seeing each other; elsewhere only the passing score is kept (the reporting rubric), and agreement among people is reported, not required first
- Links: 8.10, 8.14, 8.19, 1.13 (identity), 2.14 (independence), 3.23 (preference)
- Leans on: person (1.12); verdict (2.18); score (8.11)

### 8.14 The right answer is the one a person allowed to confirm it has confirmed
- Asks: Against what is a grader, or any rater, right or wrong?
- Situation: A calibration set is written by a platform agent, which also writes down the verdict each item should get. In an experiment, one case labelled sound rests on evidence too thin to be sound; both sides reject it every time, and it looks like a fault in them. Elsewhere 120 test questions drafted by a machine are in a file, about to be scored against.
- Structure: To check a rater there must be work whose verdict is fixed in advance. What fixes it is not that someone wrote it down but that a person with the right to confirm it did so. A label from anyone else is kept and compared, and does not count. A machine's draft does not turn into a measurement by being left alone: it is marked unreviewed and dropped from scoring until a person marks it reviewed. One field of a run's record is the person's own word and is never filled in for them. A person's reaction to a piece of work, kept as good or bad with the text it was about, is where such verdicts start.
- Arrives at: known verdict (existing; from Org Brain)
- Ideas: b08-004, b08-137, b06-024
- Gaps: none
- Sources: org-brain/GLOSSARY.md:133; org-brain/knowledge/decisions/CD-058.md:21; karant/eval/README.md:45; karant/.claude/skills/shelve/SKILL.md:100
- Analogy: "A draft cannot become a measurement by being left alone." | karant/eval/README.md:45
- State: part: the known verdict of a calibration item is the newest label from a rater allowed to confirm it (`knownVerdicts` in `lib/known-verdicts.mjs`; action `platform.confirm_known_verdict`; tests "a label counts as the known verdict only from a rater allowed to confirm: the owner, or a person the owner named" and "the runner refuses items with no confirmed known verdict, before any call", `tests/grader-calibrations.test.mjs`); marking a machine's draft unreviewed until a person reviews it, the one field of a run's record kept as the person's own word, and a person's good-or-bad reaction as where a verdict starts are Karant's and not built.
- Links: 8.13, 8.17, 8.20, 2.11 (answer key), 3.2 (authority)
- Leans on: record (1.1); person (1.12); evidence (2.7); check (2.8); verdict (2.18); run (4.7); platform agent (5.8); grader (8.10); rater (8.13); experiment (8.19)

### 8.15 Agreeing with itself is not being right
- Asks: The check gave the same answer three times. Is the answer right?
- Situation: An instrument that tests whether an instruction file reaches a session is broken on purpose, so that it always answers "loads". Run three times it gives the same answer three times, and the repeat check passes.
- Structure: Repeating a reading shows how steady the instrument is: its consistency. It cannot show that the instrument is right, because a broken one is the steadiest of all. Steadiness is still worth measuring, and first, since a difference between two things means nothing until the instrument agrees with itself. It is measured only on the parts meant to come out the same each time: the variation a model is set to have is a chosen setting and not a fault.
- Arrives at: consistency (new; from Org Brain, whose calibration and experiment protocol already use the word; Karant says stability; borrowed from psychometrics, which calls it reliability and keeps it apart from validity)
- Ideas: b08-030, b08-167
- Gaps: none
- Sources: karant/docs/record/second-engine-transposition-2026-0914.md:252-260; karant/CLAUDE.md:873; ss-automation/docs/tmp/QOS_SCORING.md:88; org-brain/evals/grader-calibration/README.md:93-94
- Analogy: "unanimity is the easiest thing in the world for a check that always says the same word" | karant/docs/record/second-engine-transposition-2026-0914.md:255
- State: part: calibration measures repeat consistency apart from agreement with the known verdict (`evaluateGrader` in `lib/grader-calibration.mjs`; "Metrics" in `evals/grader-calibration/README.md`; test "the decision rule", `tests/grader-calibration.test.mjs`), and an experiment's repeats are reported as consistency, never added to the case count (`experiments/PROTOCOL.md`); measuring it first, and only on the parts meant to come out the same each time, is not built.
- Links: 8.7, 8.16, 8.17
- Leans on: check (2.8); reach (2.10); run (4.7); session (5.8); setting (5.11); reading (8.1)

### 8.16 A test that could not have failed shows nothing
- Asks: The test passed. Could it have failed?
- Situation: A watchdog is on trial: it should raise an alarm when a long-running process dies. The trial period passes with no alarm, and it is about to be called a pass. Nothing in that period shows that the alarm can sound at all. Elsewhere a suite of tests passes, and nobody has counted how many of its checks touch anything that is running.
- Structure: A pass is evidence only if a fail was possible. So a test is shown one thing it must accept and one thing it must reject, and it counts only if its two answers differ. The thing to reject is made the way the fault really arrives: confident, well ordered and wrong. A pass that means "no alarm" is owed a deliberate kill first. A check of the form of an answer cannot see whether the answer was right; it checks the result and not that a call was made; and the half that was not run is reported as skipped, never as passed. A test whose answer would be the same whatever is true shows nothing, however often it passes. What the test is shown to find this out is a control (2.12). A hard test can rule a thing out without ruling it in.
- Arrives at: none (links to control, 2.12)
- Ideas: b08-002, b08-031, b08-035, b08-041, b08-063, b08-141, b08-142
- Gaps: D2
- Sources: karant/docs/record/second-engine-transposition-2026-0914.md:244-251; karant/docs/record/heartbeat-lifeline.jsonl:7; karant/evals/README.md:89-141; karant/CONTEXT.md:1467-1469
- Analogy: "A known-positive check without its negative twin is decoration." | karant/docs/record/second-engine-transposition-2026-0914.md:250
- State: part: every calibration set pairs each good item with a broken twin and adds traps; for the platform's own checks this was done once, by hand
- Links: 8.14, 8.15, 8.17, 2.8 (check), 2.12 (control); feeds 12.14 (planted breach), 12.15 (control case), 12.16 (live check), 12.17 (empty check)
- Leans on: evidence (2.7); check (2.8); control (2.12); rule (3.18); run (4.7)

### 8.17 A grader is measured before it is believed
- Asks: Why should anyone trust the grader?
- Situation: Every step's work is passed or sent back by a grader, and no grader has been checked against answers known in advance. Would one of them pass a polished document that contradicts its own source? Until that is tried, nobody can say.
- Structure: To calibrate is to give a grader work whose verdict is already known (good work, the same work with one planted fault, and traps) and count how often it is right, against a rule written before the run. What was calibrated is one exact grader: its instructions, what it loads, its model and its effort, named together by a fingerprint, and its exact prompt text, named by its own hash, so that a score traces back to the words that produced it. Change any of these and it is uncalibrated again. A step may use only a calibrated grader. Only a grader is calibrated; a confidence that a model reports may steer a decision only after it, too, has been checked against what happened.
- Arrives at: calibrate (existing; from Org Brain; borrowed from instrument-making, where an instrument is set against a known standard), with calibrated grader and grader prompt (both existing)
- Ideas: b08-011, b08-091, b08-116
- Gaps: none
- Sources: org-brain/GLOSSARY.md:113-126; org-brain/knowledge/decisions/CD-058.md:17; org-brain/evals/grader-calibration/README.md:99-105; karant/docs/agents/routing-tables.md:51
- Analogy: "an uncalibrated confidence carried into a routing decision is a guess wearing a number" | karant/docs/agents/routing-tables.md:51
- State: part: built, and enforced in record mode: a grader never calibrated is logged and its step still starts, while one calibrated before whose fingerprint has changed is refused. Not every grader has a calibration set yet
- Links: 8.10, 8.12, 8.14, 8.16, 8.23, 1.8 (fingerprint), 5.13 (fingerprint of what ships), 2.19 (confidence); feeds 12.27 (record mode)
- Leans on: fingerprint (1.8); verdict (2.18); confidence (2.19); decision (3.7); rule (3.18); run (4.7); report (6.26); step (7.7); grader (8.10); score (8.11)

### 8.18 What would count as wrong is written before the run
- Asks: How do I keep from reading the result I hoped for?
- Situation: An experiment asks whether adding an "attack the conclusion" step helps a cheap model review claims. The runs are done, a ten-point line is then chosen, and the result is read against it. Nothing can be concluded from it: the line was drawn after the numbers were seen.
- Structure: Knowing the outcome bends every judgment made afterwards. So the hypothesis (2.11) is written whole before any run: what it is about, the conditions it is claimed under, the expected effect on one named metric with a size, the result that would refute it, who gives each verdict, how many trials must pass, what is left out, and what will be recorded whether it succeeds or fails. Its status is then worked out from the findings and never set by hand. The same goes for a trial of a tool (a time limit, a cost and a number that can fail), for a live trial of a capability (its length, its pass rule and how a failure would be noticed), and for a change to a rule (its expected effect and the date to look again). A look back gives more than a verdict: it gives the expected figure beside the actual one.
- Arrives at: none (links to hypothesis, 2.11)
- Ideas: b08-034, b08-053, b08-057, b08-060, b08-090, b08-124, b08-132, b04-125
- Gaps: D3
- Sources: org-brain/experiments/PROTOCOL.md:9-16; org-brain/knowledge/decisions/CD-070.md:17-25; karant/docs/record/rnd-budget-recon-2026-0920.md:749; karant/CONTEXT.md:1510-1528
- Analogy: "Expected outcomes written down before a run, so judgment is graded against a fixed yardstick rather than the grader's mood." | karant/CONTEXT.md:1476
- State: part: a hypothesis is written before any run with its subject, scope, prediction, refuted-if line and acceptance rule (table `hypotheses` in `experiments/schema.sql`; `ob hypotheses new`, `lib/commands/hypotheses.mjs`), its judge is named in the experiment (`configuration.judge`), and its status is worked out by the view `hypothesis_status`, never stored (scenario "allowed: a hypothesis recorded first, tested, linked, invalidated and rescoped; its status follows the evidence", `tests/ob-scenarios.mjs`); the same for a trial of a tool, a live trial of a capability and a change to a rule, and the expected figure set beside the actual one, are Karant's and not built.
- Links: 8.3, 8.6, 8.12, 8.13, 1.9 (status), 2.1 (claim), 2.11 (hypothesis, answer key)
- Leans on: status (1.9); claim (2.1); hypothesis (2.11); verdict (2.18); rule (3.18); run (4.7); ask (4.12); done (4.20); capability (7.2); step (7.7); reading (8.1); metric (8.3); experiment (8.19); cost (10.3)

### 8.19 Two readings compare only if one thing differed
- Asks: Which of the two is better, and was the comparison fair?
- Situation: Two engines are asked to rate the same instruction file and they disagree. It is about to be read as a difference between the engines, until it turns out that one of them was given little more than half of the file. Elsewhere two tools are compared, each on the demonstration its maker chose.
- Structure: An experiment is one test of one hypothesis under fixed conditions. Its arms differ in exactly one thing. The task, the inputs, the rater and the rules are the same for every arm and frozen before the run, and the rater does not know which arm it is looking at. The method itself has a version, and each result records the version it was run under, so an older result is read by the rules of its day. Whether each arm really received the same input is itself checked first. The comparison is against the strongest cheap alternative and not a weak one, and one thing is changed at a time. Swapping one layer under an unchanged protocol is such a comparison, provided every run is recorded with the same fields. Where nothing was varied on purpose, what earned a result is listed apart from what was merely present.
- Arrives at: experiment (new; from Org Brain; its protocol already uses the word, without an entry), with arm (new; from Org Brain)
- Ideas: b08-001, b08-008, b08-009, b08-023, b08-032, b08-110, b08-126, b08-155, b02-304
- Gaps: none
- Sources: org-brain/experiments/PROTOCOL.md:17-18; karant/docs/record/second-engine-transposition-2026-0914.md:161; karant/.claude/skills/unslop/references/pipeline.md:5; karant/docs/record/events.jsonl:14
- Analogy: "a demo is chosen to flatter" | karant/docs/record/agent-ui-recon-2026-0920.md:356
- State: part: recording an experiment with its arms, metrics, single runs and findings is built; running one through the platform (`ob experiments run`) is not
- Links: 8.7, 8.9, 8.13, 8.18, 8.20, 2.24 (cause), 5.11 (setting), 5.12 (configuration)
- Leans on: given (0.16); record (1.1); hypothesis (2.11); rule (3.18); run (4.7); protocol (6.14); reading (8.1); rater (8.13)

### 8.20 A test speaks for what it was run on
- Asks: It passed here. Does that say anything about there?
- Situation: An experiment's six sound cases were all written for the test. One was mislabelled, and nobody could check, because no record stood behind it. A prompt gives the wanted value on five examples and breaks on the sixth. A test passes on the developer's machine, and the built image cannot import its own modules.
- Structure: A result carries over only as far as what was tested is like what is claimed. So a case is taken from something that really happened, names the record anyone can open that shows it, and carries its date; a case invented for the test does not count. A bad case met in use becomes a permanent case. The cases used to tune a setting are kept apart from the cases it is checked on, and a score that rises on the first while falling on the second is the mark of fitting the test. Test data keeps the shape of real data, and what is tested is the built thing, in the runtime it ships in, across the crossings between parts. Being grounded says a label is backed by what happened; it does not say a person confirmed it.
- Arrives at: grounded case (existing; from Org Brain)
- Ideas: b08-007, b08-012, b08-062, b08-064, b08-065, b08-086, b08-089, b08-140, b08-151
- Gaps: none
- Sources: org-brain/GLOSSARY.md:128; org-brain/experiments/PROTOCOL.md:31-34; karant/evals/README.md:23; karant/.claude/skills/unslop/references/mimic.md:132
- Analogy: "A passage lifted from a chunk is a query no user would ever type, and finding it proves only that the index is self-consistent." | karant/eval/README.md:30
- State: part: the rule is in the experiment protocol and its decision record (CD-070); no code checks that a case names its record, and nothing keeps tuning cases apart from checking cases
- Links: 8.4, 8.14, 8.19, 1.1 (record), 5.5 (boundary), 5.9 (environment), 5.13 (what was tested is what ships); feeds 12.16 (live check)
- Leans on: record (1.1); person (1.12); check (2.8); run (4.7); setting (5.11); score (8.11); experiment (8.19); value (10.1)

### 8.21 Run wrongly is not the same as came out badly
- Asks: The experiment went against us. May it be set aside?
- Situation: Two experiments on a code-graph tool are found to have run without their instructions. Their numbers are in the database beside every other result. Deleting them would lose the lesson, and leaving them as they are would let a later reader take them as sound.
- Structure: Two questions are kept apart: was it run correctly, and what did it show. An experiment run correctly that came out negative or unsettled counts as much as a positive one. One whose setup, method, measurement, data or analysis was wrong counts for nothing, whatever it showed: it is marked invalid by an added record with the reason and the evidence, kept whole, and left out of analysis. A result where every arm passes, or every arm fails, is neither: it is unsettled, because the cases could not tell the arms apart.
- Arrives at: invalid experiment (existing; from Org Brain)
- Ideas: b08-122
- Gaps: none
- Sources: org-brain/GLOSSARY.md:148; org-brain/knowledge/decisions/CD-064.md:17-21; org-brain/experiments/PROTOCOL.md:69; org-brain/docs/commands.md:65
- Analogy: none
- State: built: `ob experiments invalidate` and `reinstate` add a verdict, with its kind of reason, its reason and its evidence, to table `experiment_validity_events`, which trigger `experiment_validity_no_change` keeps unchanged; view `usable_experiment_comparison` leaves invalid arms out (`experiments/schema.sql`, `lib/commands/experiments.mjs`; scenario "allowed: an experiment marked invalid and reinstated, kept whole, and left out of the usable comparison (CD-064)", `tests/ob-scenarios.mjs`). "Every arm passes, or every arm fails, is unsettled" is a written rule ("Ceiling and floor", `experiments/PROTOCOL.md`); no code checks it.
- Links: 8.18, 8.19, 1.1 (record), 1.11 (retirement: nothing is removed)
- Leans on: record (1.1); evidence (2.7); run (4.7); experiment (8.19); arm (8.19)

### 8.22 A setting is chosen by its results, not by what changed in it
- Asks: Which model, prompt or tool should do this work?
- Situation: A prompt is edited, and the list of changes says exactly which words changed. Nobody can say whether the step still works. A cheaper model is proposed for a step, and people argue from impressions.
- Structure: A record of what changed is not a reading of whether it still works; only running it on tasks with known answers gives that. To evaluate is to do so for a setting (a model, a prompt, a tool, a harness, a limit), with the verdicts given by a calibrated grader or a script, so that the better setting can be chosen. It is done before release on a fixed set, and again in use. A doer or a setting is evaluated; only a grader is calibrated. The version that scored best is the one kept, and that may be the first. Not passing within the fixed number of rounds is a finding about the setting and not a reason for more rounds.
- Arrives at: evaluate (existing; from Org Brain)
- Ideas: b08-014, b08-108, b08-111, b08-121, b08-150
- Gaps: none
- Sources: org-brain/GLOSSARY.md:143; karant/docs/agents/skills-manifest.md:51; org-brain/knowledge/decisions/CD-051.md:19-21; org-brain/harness/skills/grade-refine-loop/SKILL.md:97
- Analogy: "don't dogfood until the dog is healthy" | org-brain/experiments/PROTOCOL.md:108
- State: part: evaluating a setting on tasks with known answers and keeping the best-scoring version are built; evaluating again in use, from what users do, is not
- Links: 8.9, 8.17, 8.19, 4.7 (run), 5.11 (setting), 7.7 (step)
- Leans on: given (0.16); record (1.1); verdict (2.18); doer (4.6); done (4.20); setting (5.11); step (7.7); reading (8.1); grader (8.10); calibrated grader (8.17)

### 8.23 What was shown is good only where it was shown
- Asks: It passed last month with the other model. Does that still count?
- Situation: A trial is prepared to show that a cheap model can do one sorting step as well as the costly one. Its first lines say what a pass would cover: this model, this scoring sheet, this step, this date, and no family of models. Without those lines the finding would soon be quoted for another step, and then for the model's next version.
- Structure: A result is a claim, and it is good inside its scope (2.2) and nowhere else: one setting, one scoring sheet, one step and one date. It does not pass to a family of models, to another step or to a later version. Org Brain already keeps this for two things: a calibrated grader is uncalibrated the moment its fingerprint changes, and a hypothesis goes stale when its scope is changed. For any other model call nothing does yet. What Karant calls a certificate would do it: the kept result that a named setting met a named bar on named cases on a date, named by whatever relies on it and cancelled by a change to the setting.
- Arrives at: none (links to scope, 2.2)
- Ideas: b08-015
- Gaps: M1
- Sources: karant/docs/experiments/exp-006-jev-substitution.md:3-5; karant/CONTEXT.md:2494-2502; karant/CONTEXT.md:2557; org-brain/knowledge/decisions/CD-070.md:19
- Analogy: "laws BIND ONLY WHERE MEASURED — without a ledger the algebra degenerates into vibes wearing notation" | karant/CONTEXT.md:2514
- State: part: built for graders (the fingerprint) and for hypotheses (stale after a new scope); no model call outside grading names the result that allows its model
- Links: 8.17, 8.18, 2.2 (scope), 5.13 (fingerprint); feeds 10.22 (substitution), 13.15 (stale)
- Leans on: fingerprint (1.8); claim (2.1); scope (2.2); hypothesis (2.11); setting (5.11); step (7.7); grader (8.10); calibrated grader (8.17); stale (13.15)

### 8.24 "Better" is a claim, and this is what it owes
- Asks: So, is it getting better?
- Situation: A weekly report says that quality rose from 82 to 86. Every reader nods, and nobody can say what would have had to be different for the sentence to be false.
- Structure: The sentence is a claim resting on two readings. Before anyone relies on it, it owes: the rule it was measured by and the metric by name; the reference reading it is compared with; of how many; the spread of the instrument; what limits it; that only one thing differed; who gave the verdicts and whether they were calibrated; and what was written beforehand as the result that would count against it. Whatever is missing is said to be missing. The readings stay records either way; the claim is a statement, with an author who can be asked.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: org-brain/docs/vocabulary-stage/ENTRY-FORM.md:33; karant/docs/record/gaps.jsonl:300; org-brain/experiments/PROTOCOL.md:68-71
- Analogy: none
- State: part: each piece exists somewhere in Org Brain; no check yet asks a report's "better" for all of them
- Links: 8.1 to 8.23, 8.25, 1.16 (statement), 2.1 (claim), 10.2 (trade-off: whether better was worth what it took)
- Leans on: record (1.1); statement (1.16); claim (2.1); verdict (2.18); rule (3.18); report (6.26); reading (8.1); metric (8.3); reference reading (8.9)

### 8.25 How far a thing has got is read from its runs on record
- Asks: This workflow is called settled. On what count?
- Situation: A review of working procedures finds one whose file has not been touched for nine days and is about to promote it as settled. It has one logged run in those nine days. Another is declared in code that nothing executes.
- Structure: Saying that a workflow or a capability has reached a level is a claim like "better", and it owes the same thing: runs on record at that level. A count of lines is not a count of runs; a thing that is unchanged because nobody used it has shown nothing; and a declaration that nothing runs has earned nothing. A new capability earns its first level where only its own throwaway output can be hurt, cheapest level first, and a dearer level cannot be priced until the cheap one has been allowed to fail.
- Arrives at: none (said in plain words)
- Ideas: b04-053, b04-054, b04-235, b04-240, b04-246
- Gaps: none
- Sources: karant/docs/record/ladder-run-2026-0901.md:45; karant/docs/record/ladder-run-2026-0901.md:136-138; karant/docs/outreach/cohort/session-plan.md:298; karant/docs/record/recon-computer-use-2026-0904.md:138
- Analogy: "stillness without recurrence is dormancy, not maturity" | karant/docs/record/ladder-run-2026-0901.md:137
- State: planned: Org Brain has no levels that a workflow or a capability climbs. Its nearest rules are that a new prompt step, skill, hook or tool feeds the platform itself only after a hypothesis about it is supported, and that a rule is switched on in record mode first
- Links: read after 8.23 and before 8.24; 8.16, 8.18, 8.22, 0.22 (finest truthful grain), 3.30 (autonomy); feeds 12.27 (record mode), 14.13 (maturity ladder)
- Leans on: level (0.19); record (1.1); claim (2.1); promote (3.20); run (4.7); capability (7.2)

## Fates

b08-001 placed 8.19
b08-002 placed 8.16
b08-003 placed 8.10
b08-004 placed 8.14
b08-005 placed 8.13
b08-006 placed 8.13
b08-007 placed 8.20
b08-008 placed 8.19
b08-009 placed 8.19
b08-010 merged b08-030
b08-011 placed 8.17
b08-012 placed 8.20
b08-013 placed 8.1
b08-014 placed 8.22
b08-015 placed 8.23
b08-016 merged b08-026
b08-017 placed 8.5
b08-018 placed 8.5
b08-019 placed 8.8
b08-020 placed 8.2
b08-021 placed 8.8
b08-022 placed 8.5
b08-023 placed 8.19
b08-024 placed 8.4
b08-025 placed 8.12
b08-026 placed 8.12
b08-027 placed 8.11
b08-028 placed 8.12
b08-029 placed 8.2
b08-030 placed 8.15
b08-031 placed 8.16
b08-032 placed 8.19
b08-033 placed 8.9
b08-034 placed 8.18
b08-035 placed 8.16
b08-036 placed 8.2
b08-037 placed 8.6
b08-038 placed 8.8
b08-039 placed 8.12
b08-040 placed 8.7
b08-041 placed 8.16
b08-042 placed 8.7
b08-043 placed 8.8
b08-044 merged b08-137
b08-045 placed 8.1
b08-046 placed 8.9
b08-047 merged b08-052
b08-048 out too-thin: one bullet in a failure analysis; no rule for the measure is given
b08-049 placed 8.6
b08-050 placed 8.3
b08-051 merged b08-057
b08-052 placed 8.9
b08-053 placed 8.18
b08-054 merged b08-052
b08-055 merged b08-147
b08-056 moved 11: noticing one's own repetition is behaviour; the source says no number is needed
b08-057 placed 8.18
b08-058 placed 8.3
b08-059 placed 8.2
b08-060 placed 8.18
b08-061 placed 8.9
b08-062 placed 8.20
b08-063 placed 8.16
b08-064 placed 8.20
b08-065 placed 8.20
b08-066 placed 8.3
b08-067 moved 2: about when a written rule may be relied on, not about measuring
b08-068 merged b08-163
b08-069 placed 8.6
b08-070 merged b08-167
b08-071 placed 8.7
b08-072 merged b08-152
b08-073 placed 8.11
b08-074 out local: a feature of one prompt-management tool
b08-075 merged b08-064
b08-076 moved 5: says what is real in each environment, an infrastructure matter
b08-077 out local: a folder in one project where the status of checks was kept
b08-078 merged b08-052
b08-079 merged b08-052
b08-080 merged b08-052
b08-081 merged b08-065
b08-082 moved 2: an order of strength among kinds of evidence, which Book 2 keeps
b08-083 moved 13: a planned loop from many users' experience back into shared knowledge
b08-084 placed 8.9
b08-085 placed 8.4
b08-086 placed 8.20
b08-087 merged b08-121
b08-088 merged b08-122
b08-089 placed 8.20
b08-090 placed 8.18
b08-091 placed 8.17
b08-092 merged b08-119
b08-093 placed 8.3
b08-094 placed 8.5
b08-095 placed 8.5
b08-096 placed 8.5
b08-097 placed 8.2
b08-098 placed 8.6
b08-099 placed 8.6
b08-100 placed 8.12
b08-101 placed 8.5
b08-102 merged b08-119
b08-103 placed 8.12
b08-104 placed 8.5
b08-105 placed 8.13
b08-106 placed 8.10
b08-107 placed 8.6
b08-108 placed 8.22
b08-109 placed 8.13
b08-110 placed 8.19
b08-111 placed 8.22
b08-112 merged b08-109
b08-113 placed 8.12
b08-114 placed 8.12
b08-115 placed 8.10
b08-116 placed 8.17
b08-117 merged b08-123
b08-118 merged b08-093
b08-119 placed 8.12
b08-120 moved 10: cost per round kept as a reference point is a cost matter
b08-121 placed 8.22
b08-122 placed 8.21
b08-123 placed 8.13
b08-124 placed 8.18
b08-125 placed 8.7
b08-126 placed 8.19
b08-127 placed 8.4
b08-128 placed 8.4
b08-129 placed 8.1
b08-130 placed 8.12
b08-131 placed 8.7
b08-132 placed 8.18
b08-133 placed 8.3
b08-134 placed 8.11
b08-135 placed 8.13
b08-136 placed 8.10
b08-137 placed 8.14
b08-138 placed 8.9
b08-139 moved 2: whether a citation backs its claim is a rule of evidence
b08-140 placed 8.20
b08-141 placed 8.16
b08-142 placed 8.16
b08-143 placed 8.7
b08-144 out local: one session report's own tally of its notes
b08-145 merged b08-009
b08-146 merged b08-083
b08-147 moved 14: a named recipe for where to rework code, a pattern
b08-148 moved 5: a dependency found from things changing together belongs with dependencies
b08-149 out later: the storage shape of model calls in one tracing tool
b08-150 placed 8.22
b08-151 placed 8.20
b08-152 placed 8.3
b08-153 placed 8.11
b08-154 placed 8.11
b08-155 placed 8.19
b08-156 placed 8.3
b08-157 merged b08-163
b08-158 placed 8.11
b08-159 placed 8.2
b08-160 merged b08-167
b08-161 placed 8.12
b08-162 out later: about drawing a chart on the right scale; interface phase
b08-163 placed 8.3
b08-164 placed 8.3
b08-165 placed 8.3
b08-166 placed 8.7
b08-167 placed 8.15
b08-168 merged b08-159
b08-169 placed 8.9
b08-170 merged b08-063

## Received

b02-094 placed 8.8
b02-209 out later: same as b08-162, already out; a chart-drawing rule for the interface phase
b02-226 placed 8.9
b02-231 placed 8.12
b02-278 placed 8.11
b02-304 placed 8.19
b02-366 out local: a feature of one learning library, not a practice of the projects
b04-053 placed 8.25
b04-054 placed 8.25
b04-125 placed 8.18
b04-131 merged b08-058
b04-235 placed 8.25
b04-240 placed 8.25
b04-246 placed 8.25
b04-259 placed 8.4
b04-260 placed 8.4
b04-285 merged b08-061
b06-024 placed 8.14

## Entries

reading | new | 8.1 | What one instrument showed about one thing at one moment, kept as a record with its instrument, subject and date.
metric | new | 8.3 | A rule of measuring that someone agreed to steer by, with a name, a unit, a direction that counts as better and a decision that reads it.
estimate | new | 8.6 | A figure worked out from assumptions and not read from an instrument, given as a range with a confidence.
reference reading | new | 8.9 | The fixed earlier reading of a metric that later readings are compared with; it moves only by a recorded act with a cause.
grader | existing | 8.10 | A subagent, or the scoring step it runs, that gives a verdict on work it did not make, against a scoring sheet.
score | new | 8.11 | A reading whose instrument is a grader: a rank on one named metric.
rater | existing | 8.13 | Whoever or whatever gave a verdict (a person, a model or a script); every verdict is kept with it.
known verdict | existing | 8.14 | The verdict an example should get, as confirmed by a person allowed to confirm it.
consistency | new | 8.15 | How far an instrument or rater agrees with itself when repeated; it says nothing about being right.
calibrate | existing | 8.17 | To check a grader against work whose verdict is already known, by a rule written before the check.
calibrated grader | existing | 8.17 | A grader whose newest calibration passed for its present fingerprint.
grader prompt | existing | 8.17 | The exact text a grader is given, kept once and named by its own hash.
experiment | new | 8.19 | One test of one hypothesis under fixed conditions, kept as a record.
arm | new | 8.19 | One setting compared in an experiment; arms differ in exactly one thing.
grounded case | existing | 8.20 | A case whose label rests on a record anyone can open of what really happened.
invalid experiment | existing | 8.21 | An experiment, or one arm, that was run wrongly, so it counts for nothing; it is kept whole and left out of analysis.
evaluate | existing | 8.22 | To measure a setting on tasks with known answers, so that the better setting can be chosen.

## Disagreements and doubts

- Second pass, words. Entries went from 28 to 17. Demoted to plain words, because no rule, record or check of Org Brain treats them differently from a neighbour: measure (8.2; the record is of a metric, and nothing keeps a measure apart from it), target (8.4; a rule Org Brain does not have), census and sample (8.5; the rule is Book 0's universal claim, 0.21), noise (8.7; the same thing as consistency seen from the other side), caveat (8.8), inert (8.16; Book 2's control, 2.12, already names it), held-out case (8.20; a guideline in one skill, no check), certificate (8.23; Book 2's scope, 2.2, applied to a result). Removed because another book defines them: hypothesis (2.11) and threshold (3.15). Renamed: baseline to reference reading (8.9) and stability to consistency (8.15).
- Kept, with the test each passed. reading: the pole word. metric: a record (`experiment_metrics`) and a grader's fixed set. estimate: a stored value (a model call's cost is marked measured or estimated) and a rule (a range with a confidence). reference reading: a rule (it moves only by a recorded act with a cause), though that rule is Karant's and Org Brain has only the fixed round limit. score: a rule (never averaged, a threshold for each criterion). consistency: a check (calibration counts repeat agreement apart from agreement with the known verdict). experiment and arm: records (`experiments`, `experiment_arms`), and the existing entry Invalid experiment already says "one of its arms". The ten existing entries are kept as they are.
- "reading" against Book 0's pole. I would keep reading. Book 0's pole is the plain act of reading a text and is not an entry there, so no two entries collide, and 8.1 now says how the two differ. If the owner wants the word used in one sense across all books, the fallback is "measurement", with one cost: Karant keeps that word for more than one look ("one sample is not a measurement", karant/docs/spec/SPRINTS.md:530), so it would claim more than a single reading gives. Book 2 also uses the plain word in two headings (2.6 and 2.21).
- "reference reading" against "baseline" (a conflict for the owner). The sources' own word is baseline ("Commit the baseline. A moving baseline measures nothing.", karant/eval/README.md:108; "Need baseline metric", SS Automation), and Org Brain's experiment protocol says "the baseline arm". Book 3 keeps baseline for an approved, frozen version. I found no better word in the sources: "benchmark" is under Avoid in the glossary, "control" is Book 2's, and "reference point" appears once, in a customer's sample document. One entry could still cover both uses (a state fixed at a stated moment, compared against afterwards, moved only by a recorded act); if the owner rules that way, 8.9 links to Book 3's word instead.
- "hypothesis" at 2.11. As instructed, 8.18 links to 2.11. The list of sections shows 2.11 arriving at answer key; Org Brain's existing entry Hypothesis is about a claim an experiment can refute, with seven parts written before the run. If Book 2 does not carry those seven parts, they have no home, and 8.18 is where the sources put them.
- "threshold". 8.12 links to 3.15 and describes its use: the level at which a score becomes a verdict. One point the general entry must not lose: for a score the level is set for each criterion and the lowest score decides, which is not a count of votes.
- Three books now state one claim. 8.16 ("A test that could not have failed shows nothing"), 2.12 ("A check that has never failed has not yet checked anything") and 12.14 ("A check never seen failing is not a check") say nearly the same. 8.16 keeps only what a pass may be read as; the owner may prefer to cut it to a paragraph of 8.17. The same is true, less strongly, of 8.23 against 2.2, 10.22 and 13.15.
- A source disagrees with Org Brain's own glossary: "judge". The glossary lists "judge" under Avoid for both Grader and Rater. The experiment protocol, decision record CD-070 and the code (`configuration.judge`) use "judge" for whoever decides each case. This outline says rater for that, which widens Rater from "on an example in a calibration set" to any verdict. The owner should rule: widen Rater, or admit a third word.
- Two senses of "calibrate". Org Brain: checking a grader against known verdicts, with "calibrate a model" under Avoid. Karant and the TypeSafe skill: a stated probability that matches how often the thing turns out true (b08-011, b08-027, b08-132). Section 8.17 keeps Org Brain's sense and says the other in plain words; 2.19 (confidence) carries the second sense.
- "Grade" and "grader". The glossary's Grade is how strongly a rule is carried, which Book 12 keeps (12.6). This outline never uses grade as a noun for a grader's output; it says score and verdict. The pair grader and grade will still confuse a reader, and the verb is in use ("grade-refine loop").
- Sources disagree on adding up scores. Karant: a rater's 1 to 10 is a rank and may not be averaged (karant/docs/record/judgment-scales-2026-0902.md:40 and 237). Org Brain: no averaging for the verdict, the median of three graders per metric, but the version with the highest round total is the one kept (org-brain/harness/README.md:142). SS Automation: weighted sums with a fixed penalty per fault, and accuracy given half the weight (b08-154, b08-161). Sections 8.11 and 8.12 state Karant's rule and Org Brain's floor; the round total is left as an open disagreement.
- b08-105 against Org Brain's own decisions. The reporting rubric says "Record only the passing score" (org-brain/docs/reporting-standard/RUBRIC.md:41). CD-058 keeps every verdict with its rater and CD-064 keeps a wrongly run experiment whole. I placed b08-105 in 8.13 as the contrary practice; it needs a ruling.
- SS Automation is not consistent with itself on cost: b08-153 lists cost among the dimensions of output quality, while b08-157 and b08-163 keep how the system ran apart from how good the output is. I followed the second.
- Received ideas. The five about rungs (b04-053, b04-054, b04-235, b04-240, b04-246) belong most naturally with the maturity ladder at 14.13; I may not send them on, so the new section 8.25 carries the measuring half (a level is earned by runs on record) in plain words and feeds 14.13 and 3.30. b02-278 (the human test for a question put to a model) sits in 8.11 but would sit better at 11.8. b02-209 says the same as my b08-162, which the first pass put out as a chart-drawing rule; I kept the two fates alike, and if the owner wants the idea it goes in 8.2 as part of the rule of measuring. b04-131 and b04-285 were marked miss: their words are at ss-automation/.claude/commands/task-manager.md:605-607 and ss-automation/docs/prompting/IMPLEMENTATION_PLAN.md:548 and 564; both are merged into ideas of mine that say the same. b02-366 is a feature of a learning library that neither project uses as a practice.
- Existing Org Brain material, as asked in the first pass. Entries already in GLOSSARY.md that this book takes over unchanged: Grader (line 108), Calibrate (113), Calibrated grader (118), Grader prompt (123), Grounded case (128), Known verdict (133), Rater (138), Evaluate (143), Invalid experiment (148); Hypothesis (153) now goes to Book 2. Knowledge records read: CD-051, CD-057, CD-058, CD-060, CD-064, CD-065, CD-070, CD-074, CD-078, STD-QUA-001, STD-GOV-003, L-113; also experiments/PROTOCOL.md, experiments/README.md and evals/grader-calibration/README.md. The protocol defines Experiment, Arm, Case, Aspect and Finding in its own "Words" list; this outline proposes entries for experiment and arm only.
- Placements I am unsure of. 8.20 carries three ideas about testing the built thing in its real runtime (b08-062, b08-064, b08-065), which 5.13 and 12.16 also claim. b08-131 (uncertain work read over many runs in a period) is placed in 8.7 but its source is about the worth of research spending, a Book 10 matter. b08-050, b08-058, b08-066 and b08-156 are lists of named metrics with wanted values from SS Automation; they are placed in 8.3 as examples only and a writer may drop them.
- Not in the input, found while reading. Karant orders test, trial and experiment as three sizes of evidence and says a result is true "in env E, for purpose P" and never plainly true (karant/docs/record/gaps.jsonl:300). Org Brain's protocol has no trial level. I used it as a source for 8.24 and proposed no word.
- Quote checks, first pass. b08-023 was marked miss; both quoted words are on karant/docs/record/events.jsonl:14 and the idea is placed in 8.19. The ideas marked nofile that I placed (b08-094, 095, 096, 098, 099, 100, 101) are all in org-brain/docs/reporting-standard/README.md at the lines given in 8.5, 8.6 and 8.12.
- State lines. I ran no code. "Built" rests on the glossary's "In code" lines, on decision records graded tested, and on the READMEs. Calibration is enforced in record mode only (CD-058), which 8.17 says.
