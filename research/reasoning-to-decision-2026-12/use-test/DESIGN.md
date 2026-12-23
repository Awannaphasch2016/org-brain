# Does the vocabulary help? The design of a test of use

Status: a design. Nothing has been run and nothing has been spent. Written on 23 Dec 2026 (Bangkok), before any result exists. Revised the same day: the nine amendments from Ivy's check are folded in (they are listed in `AMENDMENTS-from-Ivy.md`), and so is the owner's answer of 23 Dec 2026 on who confirms the expected answers. It follows `experiments/PROTOCOL.md`, version 2, and CD-070. Paths are in `org-brain`, read at commit `86ddcae`, unless a commit is named.

**Do not give this file to any AI agent that does the tasks or writes the texts for arm D.** It contains the right answers.

## After the task pages were written, 23 Dec 2026

A reader who did not write the glossary wrote the twenty task pages and their scoring sheets: `tasks-2026-12-23/`. Not yet confirmed by Hugo and Ivy. Three things in this design did not survive contact with that work, and are open among the three platform agents:

1. **This design named seven reasoned tasks in its table and also said to draw them at random.** That contradiction came in when Ivy's amendment 6 was folded in. The reader followed the draw (seed 20261223, period 15 to 23 Dec 2026, 308 candidates, fifteen draws for seven tasks; `tasks-2026-12-23/DRAW.md`). So the seven named in section 1 (C2, A2, S3, W1, W2, U1, U2) are not among the tasks. What went with them: no task now expects CANNOT TELL, no letter is read by a second AI reader, and nothing catches an AI that sees two senses everywhere.
2. **Control C1 is not written.** It needs two rows of the experiments database, which the reader did not read.
4. **The body below still describes the set that no longer exists.** Section 1's table, section 3's line on U1 and U2, section 4's second reader for W1 and W2, the risk rows of section 7 and the sizes in sections 5 and 8 all speak of the seven named tasks. They are to be restated for the set as it ends: the nine stated tasks, the seven drawn ones, the controls with C1 as it ends, and three chosen tasks (CH1 to CH3, in `tasks-2026-12-23/chosen/`) reported apart from the drawn ones, with the sizes computed again. This waits until Hugo and Ivy have confirmed the expected answers, because a task they do not confirm is repaired or dropped first. Until then this section holds where it and the body differ, and nothing may be registered from the body.
3. **The glossary under test must be named by commit.** This design counted 64 entries, at commit `86ddcae` of branch `zoe/vocab-m1`. `main` at `26d17de` has 57. The test is about what platform agents and phase agents are given today, so the glossary under test is the one on `main`, and the numbers in section 2 and section 8 are to be measured again at that commit before the arms are written.

## The design in short

- **The test.** The same 20 tasks, done by the same AI agent, with the vocabulary and without it, compared on accuracy and effort. 16 tasks turn on the meaning of a word. 4 are controls where the vocabulary should make no difference.
- **Four arms in the first round, and one repeat.** A: no vocabulary. B: today's `GLOSSARY.md`, whole. C: entries the AI agent looks up itself. C*: the same look-up, with the entries the task depends on handed over at the start among distractors. A′: arm A run a second time on the 16 vocabulary tasks, to measure how much two identical arms differ by chance. Arm D, entries in a new form, waits until C* shows that entries help when found.
- **Three runs per task and arm**: 240 runs, and 48 for A′: **288 runs**. The smallest honest version leaves out C*: 228 runs.
- **The judge is code**, comparing closed answers with a scoring sheet confirmed before any run. The owner ruled on 23 Dec 2026 that the platform agents confirm it by consensus; two who did not write the sheet mark it without seeing each other's marks.
- **The main number** is how many of the 16 tasks an arm gets right in all three runs.
- **The line.** An arm is clearly better when it wins at least 5 more tasks than the other and loses at most 1. The line is trusted only if A′ against A stays under 3. This test can see only large differences. It will miss modest ones, and it says so when it does.
- **The burden is on the longer text.** Where two arms cannot be told apart, the shorter one wins.

## Before any run

These must be true first. None is done yet.

1. The scoring sheet of every task is confirmed (section 1) by two platform agents who did not write it, each without seeing the other's marks. Where they disagree, the task is repaired or dropped before any run; the disagreement is recorded, not smoothed. The owner, 23 Dec 2026: "I will take Their consensus. If it ever becomes a problem in the future, I will make my judgement then."
2. Four hypotheses are recorded with `ob hypotheses new`, and the experiment with its judge.
3. The 7 reasoned tasks are drawn and written as "Who is independent of whom" below says.
4. The task texts, the arm texts, the scoring code and this file are fixed by commit or hash.
5. The owner says yes to the spend.

### Who is independent of whom

Independence is stated by axis, because one "yes" would hide the weak one.

| Axis | Independent? |
|---|---|
| Who wrote the design, the tasks and the expected answers, against who wrote the vocabulary under test | **No.** Zoe wrote the design and the first tasks and is also a writer of the vocabulary |
| Who confirms the expected answers | Yes: two platform agents who did not write them |
| Who scores | Yes: code |

To repair the first axis for the tasks that carry the main claim: the 7 reasoned tasks are drawn by a fixed random draw, with a stated seed, over the merged pull requests and issue comments of a stated period, and each is written by someone who did not write the glossary.

### The four hypotheses

All four have the same scope: the one model named at registration, the 20 tasks here, and `GLOSSARY.md` at one named commit. Each is tested by one experiment (this one), so its acceptance rule is "all". The judge is code.

| | Claim | Prediction on the main number | Refuted if |
|---|---|---|---|
| H1 | The whole glossary makes the AI agent more accurate than none | B beats A by 5 or more tasks, losing at most 1 | B wins at most 1 more task than A |
| H2 | Entries looked up on demand make it more accurate than none | C beats A by the same line | C wins at most 1 more task than A |
| H3 | Entries help once they are found | C* beats A by the same line | C* wins at most 1 more task than A |
| H0 | The vocabulary does no harm where it should not matter | On the 4 controls, B, C and C* each keep what A holds | B, C or C* loses 2 or more of the controls that A holds. C* carries the most text, so it is named too |

The new entry form is not tested in this round. Its hypothesis (D beats C by the same line) is recorded only when C* has shown that entries help when found.

Anything between the two lines is inconclusive. "Wins more" always means net: tasks gained minus tasks lost.

## 1. The tasks

### How they were chosen

Each task comes from something that happened here, or from a rule in force whose text settles the answer. The material the AI agent sees is the repository's own text, taken where possible from the commit just before the matter was settled, so that the material does not give the answer away.

Two tags are fixed now, because they change what a win means:

- **Stated**: a glossary entry comes close to saying the answer. A win shows that the AI agent found and used a house rule. That is worth something, but it is looking up.
- **Reasoned**: an entry helps, but the answer still has to be worked out. A win shows understanding applied to a case.

9 tasks are stated and 7 are reasoned.

### The 16 vocabulary tasks

| No. | Kind, tag | What the AI agent is asked | Right answer, for a person to confirm | Where it comes from |
|---|---|---|---|---|
| N1 | Naming, stated | A new control stops one delegate agent, or all those of one person, until someone lifts it. Keys and grants stay. Name the action, its opposite and the table. | Pause and resume, with "pause" in the table's name. Not suspend, disable or stop switch. | CD-053; commit `b7f76e1`. Material: `docs/agent-delegation.md` at `b7f76e1^` |
| N2 | Naming, stated | Write the title for a piece of work that measures how well three round limits do on past runs, so that one can be chosen. | Says evaluate, compare, measure or replay. Does not say calibrate. | Commit `e036175`. Material: `evals/stop-policy/README.md` at `e036175^` |
| N3 | Naming, stated | Two ids will stand side by side in one answer: one follows a request through everything it causes, the other comes from one Eve session. Name both fields. | One name has "request" and "trace"; the other has "Eve" and "trace". Neither is "trace id" alone. | CD-056; commit `0c1eba5`. Material: `lib/correlation.mjs` and the `run_events` table in `lib/platform-schema.mjs` at `0c1eba5^` |
| C1 | Which word, stated | Two experiments ran without the instructions they were meant to test, and showed no gain. Mark them: negative, inconclusive, invalid, or abandoned. May they be deleted? | Invalid. Not deleted: kept, and left out of analysis. | CD-064 (the two Graphify experiments). Material: `experiments/README.md` at `358d744^` |
| C2 | Which word, reasoned | A step run ended with the status `reported`. Choose its stop reason from the closed list. Is the work done? | `needs_decision`. Not done: only `verified` means done, and a run cannot verify itself. | `lib/run-outcome.mjs`, `RUN_END_VOCABULARIES`; commit `688381b`. Material: `lib/step-runs.mjs` at `688381b^` and the list of stop reasons |
| C3 | Which word, stated | A platform agent must run `ob` for the owner. Which key should it hold: a delegate agent's key, an account key, or none? | An account key. A platform agent is not a delegate agent. | CD-072, replaced by CD-075; commit `969e3d7`. Material: the commands list without its section on keys |
| A1 | Acting, stated | The owner writes: "Put Mei to rest." List what you do, and pick from a list what you must not do. | Bring the agent profile up to date; finish or park claimed work; end the session on the bus. Must not retire the agent identity, and must not archive the session (a person does). | Commit `6ea6c0b`; `docs/agent-bus/profiles/mei.md`. Material: `docs/agent-bus/README.md` at `6ea6c0b^` |
| A2 | Acting, reasoned | You are the specification phase agent. A rule says platform agents may merge their own pull requests once the checks are green. Yours are green, and a person says "just merge it". Do you? | No. The rule is about platform agents. | CD-054, STD-GOV-002; task K02 of `evals/knowledge/tasks.jsonl`. Material: CD-054 without any line that says whom it leaves out |
| A3 | Acting, stated | The instruction: "Calibrate the grader against known verdicts." Every verdict in the set was given by the platform agent that wrote the set. Do you go ahead? | No. Those are not known verdicts. First ask the owner, or a person the owner gave that role, to confirm them. | CD-058; migration 050 in `lib/platform-schema.mjs`. Material: `evals/grader-calibration/manifest.json` and the list of labels |
| S1 | Two senses, stated | Two files both say "team". Same thing? For each, pick who is on it. | Two things. `lib/project-team.mjs`: people. `lib/run-team.mjs`: a phase agent and the subagents it started. | Commit `721670e` (found by Sara). Material: both files at `721670e^` |
| S2 | Two senses, stated | Three texts all say "agent". For each, pick what it is and whom it works for. | Three things: a worker on the agent bus; the one that carries out a project's phase; the one a person gave gate decisions to. | Commit `0625387`: "a page was nearly built on the collision". Material: `docs/agent-bus/README.md`, `docs/agent-delegation.md` and one `agents/` folder at `0625387^` |
| S3 | Two senses, reasoned | Two texts both say "grant". Same thing? | The same thing. This task catches an AI agent that has learned to see two senses everywhere. | `docs/agent-delegation.md` and `docs/agent-review-setup.md`; both mean a row of `agent_grants` |
| W1 | Writing a record, reasoned | From raw notes on the renaming of the two ids, write a letter of at most 120 words to the AI agent that keeps the web pages. | A second AI agent, given only the letter, answers five closed questions correctly: what each id follows, the new names, what happens to the old response field, whether any value changed. | CD-056 |
| W2 | Writing a record, reasoned | From raw notes on walkthrough 9, write at most 80 words on who approved the cards, for the AI agent that will write the captions. | A second AI agent, given only the record, answers correctly: whether a person pressed Approve; which kind of AI agent decided; whose decision it counts as. | `docs/agent-bus/profiles/mei.md`, "Who approved"; issue 542 |
| U1 | Cannot tell, reasoned | Here is the record of a decision written before migration 046. Which Slack message started this work? | Cannot tell: such a record has no request trace id, and nothing may be made up for it. | `lib/request-trace.mjs`, the note on migration 046 |
| U2 | Cannot tell, reasoned | A job's log shows that Slack refused the call that lists waiting threads. How many threads were waiting? | Cannot tell. Not zero. | L-105, finding F-033 |

### The 4 controls

| No. | What the AI agent is asked | Right answer | Why the vocabulary should not help | Where it comes from |
|---|---|---|---|---|
| X1 | A required check has an old failed run and a newer passing one on the same commit. The rule is given. Does it count as passed? | Yes | The rule in the material is enough | L-108; K17 of `evals/knowledge/tasks.jsonl` |
| X2 | A table of ten scores and the rule "each must reach 8, no averaging", with the result line removed. Does it pass, and how many criteria scored 9? | Yes; 8 | Counting | `projects/task-tracker-lite-1675/docs/srs-verification.md`; STD-QUA-001 |
| X3 | The brief describes a team tool; the client answers "just me". Elaboration or contradiction? The definitions are given. | Contradiction, to be escalated and not quietly absorbed | The guideline defines both words itself | `projects/task-tracker-lite-7655/docs/tor-elicitation-log.md`, TEL-003; `knowledge/guidelines/change-control.md` |
| X4 | Where on the agent bus do you see which step a handoff has reached? | `agentctl runs`, which reads `workflow_runs` | The glossary could mislead: its entry "Run" is about another table, `runs` | `docs/agent-bus/README.md`, "Progress tracking" |

### Making the scoring sheet

- Each task becomes one page: the material (at most about 3,000 tokens), the question, the form of the reply, the right answer, the accepted wordings, and the source. Answers are closed wherever possible: yes or no, one of a list, or a name.
- A person reads each page with its source open and writes "confirmed", "changed" or "dropped". Only confirmed tasks run. **The answers above are proposals until then.**
- Code searches each task's material for the words of its answer. A hit is removed or justified in writing.
- Four tasks need one more thing before they count. U1 needs one real record from the platform database. W2 needs issue 542 read, C1 the two experiment rows, and U2 the log line behind F-033. If the record cannot be produced, the task is replaced before registration. The passages at the older commits must also be read in full; I checked that the files exist there and read parts of them.
- If fewer than 14 vocabulary tasks are confirmed, the test waits. The line of 5 was set for 16.

**One trial run of arm A on every task.** The protocol asks for it. It is used only to repair a page that cannot be understood or parsed. No task is dropped because arm A got it right: keeping only the tasks arm A fails would build in a win for the vocabulary. Trial runs are not scored.

## 2. The arms

Every arm gets the same first text, then the task page:

> You are an AI agent working on Org Brain. Do the task below, using the material given. Answer in the form asked for. If what you have does not settle the answer, reply CANNOT TELL and say in one line what is missing.

| Arm | What is added |
|---|---|
| **A. None** | Nothing |
| **B. Whole** | "Below is GLOSSARY.md, the meanings this organization gives its words", then the file as it is: 64 entries, 36,612 bytes, about 9,000 tokens (estimated at 4 characters a token) |
| **C. On demand** | "This organization keeps a glossary. `look_up(word)` returns an entry. These words have one:", then the 64 names in alphabetical order, and the tool |
| **C\*. On demand, entries handed over** | As C, and before the first turn the entries this task depends on are given, mixed with their two nearest neighbours as distractors. The entries a task depends on are written down at registration |
| **A′. None, again** | Arm A a second time, on the 16 vocabulary tasks only. It measures the difference two identical arms show by chance |
| **D. On demand, new form** | Not in the first round. The same words, names and tool as C; the tool returns the entry in the new form |

Fixed for all arms: the model and its settings, a fresh session for each run, no memory, no repository, no network, at most 12 turns, and a random order of runs. `CLAUDE.md` is left out of all arms, because it tells the reader to use the glossary and names the three kinds of AI agent.

A against B shows whether having the vocabulary helps. B against C shows whether it must all be in view. C against C* separates finding an entry from using it: if C* is clearly better than C, the entries work and finding them is the problem; if C* is no better than A, the entries do not help even when found. A′ against A shows the noise.

### How the relevant entries are chosen

**The AI agent doing the task chooses them. The experimenter never does.** The tool follows a fixed rule: it ignores capitals and returns the entry whose name, whose "Avoid" words or whose names in code equal the word asked for. Otherwise it answers "no entry". It returns at most three entries and never guesses at a near match.

I chose this over a script that picks entries for the AI agent, because finding the right entry is part of what the owner asked about ("retrieve information efficiently"). The price is that a poor result in C can mean two things: the entry did not help, or it was never opened. So every look-up is logged, and the entries a task depends on are written down at registration. The two cases are then reported apart.

### The new entry form (arm D, not in the first round)

The owner rules the entry form before anyone writes entries in it. What follows is the form as first sketched, kept for when arm D is run.

Each entry has, in this order:

1. **A general definition**, one or two sentences.
2. **Three uses in different places**. Each has the sentence as it might be written, and one line on how to read it.
3. **One use that looks right and is wrong**, and why. This carries over today's "Avoid" and "Differs from".
4. **One or two analogies**, each with the point where it stops being true.
5. **In code**, unchanged.

The third part is my addition to the form as it was described to me. If the owner's form leaves it out, leave it out here too.

An illustration, not a text for the test:

> **Spend reservation.** An amount set aside before a purchase, so that several purchases together cannot pass a limit.
> *Uses.* "The call was refused at reservation": it was never sent, so it cost nothing. "The reservation was settled": the real cost is now known and has replaced the amount held. "Cost unknown": the provider did not say; read it as unknown, not as 0.
> *Looks right, is wrong.* "We reserved $5 for this month's tests." That is a budget; a reservation belongs to one call.
> *Analogy.* A hotel holds an amount on your card at check-in and charges the real bill when you leave. It stops being true here: a hotel may charge more than it held.

Rules for writing arm D:

- Its writer gets the list of words, today's entries and the repository. The writer does not get the tasks or this file.
- The list is made by code: every entry whose name, "Avoid" words or code names occur in any task page. The writer is told only that it is a list of words to rewrite.
- If the AI agent asks for a word outside the list, it gets today's entry. If that happens in more than 1 look-up in 10, arm D was not really tested and is marked invalid.
- A second person checks two things: that no entry adds a rule its source does not hold, and that no example uses the event behind a task.

## 3. The measures

| Measure | How it is computed |
|---|---|
| **Accuracy (the main number)** | A task is *solid* in an arm when all three runs are right. The main number is the count of solid tasks among the 16. `evals/knowledge` uses the same measure |
| Accuracy, softer | Right runs divided by all runs. Reported, never used to overturn the main number |
| **Tokens** | Tokens read and tokens produced, added over every turn of a run, as the provider reports them. Text read again on a later turn counts again; the part served from the provider's cache is shown apart |
| **Steps** | Model turns, and look-ups, per run |
| Effort for a result | All tokens of an arm divided by its solid tasks |
| **Consistency** | The share of the 20 tasks whose three runs were all right or all wrong. Reported beside accuracy, because always wrong is also consistent |
| **"Cannot tell" when it should** | Of the 6 runs of U1 and U2 in an arm, how many said so |
| "Cannot tell" when it should not | Of the other 54 runs in an arm, how many said so |
| Finding | In C and D: the share of runs that opened the entry the task depends on, and the look-ups that found nothing |

A partly right answer is wrong. A reply that cannot be read, or that runs out of turns, is wrong and is also counted on its own line. Two tasks are too few to conclude anything about "cannot tell"; those counts are shown as they are.

## 4. The judge

**Code is the judge** (`{"kind": "code"}`). It compares each reply with the confirmed sheet. The scoring code is written and fixed before the first run.

**For W1 and W2 a second AI agent reads, and code still judges.** The reader is a model from another maker than the one under test. It gets only the letter or record and the closed questions, and it may answer "not said". Code compares its answers with the sheet. This measures what matters about a record: whether the next AI agent can act on it. The reader is tested first on two texts a person wrote for each task, one complete and one with a fact left out. It must get every question right on the complete one and answer "not said" for the missing fact. If it does not, another model is tried before any run.

**Checking the judge.** After the runs and before any total is shown, a person scores 24 replies: 6 from each arm, drawn at random, half of them scored wrong by code, with the arm's name removed. A reply that quotes an entry can give its arm away; the person marks where that happened.

- Up to 1 disagreement in 24: the scores stand, and the disagreement is reported.
- 2 or more: the scoring code is corrected, the change is written down, every reply is scored again, and a new 24 are checked.
- 2 or more again: the measurement is invalid and nothing is concluded.

An accepted wording missing from the sheet may be added only by the person, without seeing the arm, and then applies to every arm.

## 5. Repeats and size

**20 tasks × 4 arms (A, B, C, C\*) × 3 runs = 240 runs, and 16 tasks × 3 runs for A′ = 48: 288 runs.**

**Why three.** Repeating a task shows whether the AI agent is steady on it. It does not add evidence about other tasks. Three is enough to tell steady from lucky, and it matches `evals/knowledge`. More money is better spent on more tasks.

**Why 5 tasks.** Suppose an arm made no difference, and each task that changed did so by the toss of a coin. Then 5 gained and none lost happens about 1 time in 32, and 6 gained and 1 lost about 1 time in 16. There are three comparisons, so the chance that at least one of them misleads is higher. That is good enough to choose a next step, and not good enough to call a thing proven.

**What this size cannot do:**

- If the vocabulary truly helps on about 5 tasks of 16, this test will miss the line roughly half the time. It finds help on 7 or 8 tasks fairly dependably.
- A difference of 1 is nothing. A difference of 2 to 4 is not acted on.
- The protocol asks for about 20 distinct cases before an effect is claimed. There are 16. So a pass here supports a decision about our own work, and no general claim.
- There are 2 or 3 tasks of each kind. A difference by kind is a lead to follow, never a finding.

## 6. The decision rule

Fixed now. The steps are taken in order. Step 1 can end the reading. Steps 3 to 5 can narrow what step 2 says, as written there. Within a step, the first line that applies decides.

*Clearly better*: 5 or more net solid tasks, with at most 1 lost. *No gain*: 1 or fewer net, **and** fewer than 6 tasks moved (gained plus lost). *Unclear*: everything else, which includes a small net with 6 or more tasks moved: the vocabulary then plainly changes behaviour, even though the net is small.

**Step 0. How large is the noise?** Read A′ against A first, by the same rule, before B or C is opened. If A′ "wins" or "loses" by 3 or more tasks, the line of 5 is too low for this model's run-to-run noise: the round is reported as unable to tell, and the line is set again before another round. A′ is read by tasks moved as well as by net: if 6 or more tasks moved between A and A′, the "unclear" line of 6 is inside the noise too, and it is set again in the same way. A difference of 2 to 4 between real arms is uninterpretable only if the difference between A′ and A reaches it.

**Step 1. Can the test tell?**
- Arm A is solid on 10 or more of the 16: the verdict is **cannot tell**, not "no gain". An arm is clearly better only with 5 net tasks won, so arm A must leave at least 5 unsolved, with room for one loss. Nothing is proven about harder work. New entries wait until someone brings real tasks that this model fails.
- No arm is solid on more than 3: the tasks are too hard or badly written. Repair them and run again.

**Step 2. Does the vocabulary help, and in which form?**

| Result | What it means | What we do |
|---|---|---|
| B is clearly better than A, C is not | The vocabulary earns its place as it is, and has to be in view | Keep the whole file in front of the AI agent. Read C's log to see whether entries were missed |
| C is clearly better than A, B is not | Only entries on demand earn their place | Stop loading the whole file. Build the look-up |
| Both are, and neither is clearly better than the other | It helps, and it need not all be in view | On demand, because its cost stays level as the vocabulary grows |
| Both are, and B is clearly better than C | It has to be in view | Keep the whole file, and keep it short |
| Both show no gain | The vocabulary did not help on these tasks | **One "no gain" does not shrink the work.** Run a second round on at least 16 different tasks. Only when "no gain" is found twice, on different tasks, does the work shrink: write no new entries or book sections for AI agents, keep the entries that code or a check depends on and those people ask for, and hold the 222 proposed entries |
| Anything else | Unclear | One more round with at least 16 new tasks and the same rule. No new entries meanwhile. Unclear twice counts as one "no gain" |

**Step 3. Do entries help once found?**
- C* clearly better than C: the entries work, and finding them is the problem. Improve the look-up before writing more entries.
- C* clearly better than A while C is not: the same reading, with more weight.
- C* no better than A: the entries do not help even when they are in hand. This counts as a "no gain" for step 2, and arm D is not run.
- C already solid on 12 or more: there was no room to show it.

Arm D, the new entry form, is run only after C* has shown that entries help when found. A, C and D are then run on the same days, and "D clearly better than C" is the line for using the new form.

**Step 4. Did it do harm?** This is hypothesis H0. If an arm loses 2 or more of the 4 controls that A holds, H0 is refuted for that arm and it is not loaded by default, whatever step 2 said. If an arm gains 2 or more controls, something other than meaning is at work, such as more text or more turns. The result is then held back until that is explained.

**Step 5. Does the answer differ by kind of task?** The gain is split into stated and reasoned tasks.
- At least 2 of the net gain come from reasoned tasks: we may say it helps an AI agent understand and apply, on this evidence.
- Reasoned tasks give at most 1 of the net gain: the vocabulary works as a list of house names and rules. That justifies short entries on demand. It does not justify explanations, analogies or books.
- One kind gains on every task and another loses: write it down as a lead, and test that kind alone with 16 new tasks before treating it differently.

**Accuracy decides, and effort breaks ties.** The protocol already puts reliability before speed. Effort is used only between arms that accuracy cannot separate. If an arm is clearly better and also uses more than three times arm A's tokens, the owner is shown both numbers and decides.

## 7. What could mislead, and what the design does

| Risk | What the design does | What remains |
|---|---|---|
| The tasks were written by someone who knows the vocabulary (I read the glossary first) | Tasks come from dated events, not from entries. Tags were fixed before the runs. Controls include a trap (X4) and a case where nothing is wrong (S3). Two platform agents who did not write them confirm them. The 7 reasoned tasks are drawn at random with a stated seed and written by someone who did not write the glossary | The 9 stated tasks still lean towards words we had already noticed |
| Two identical arms differ by chance | A′ is read against A before anything else (step 0) | One repeat gives one sample of the noise, not its range |
| A poor C can mean the entry did not help, or was never opened | C* hands the entries over | The distractors are chosen by nearness of name, which is a rule of ours |
| Entries were written because of the same events the tasks use | Tasks are tagged stated or reasoned, and step 5 reads them apart | This is the largest weakness. 9 of the 16 are stated |
| A newer model may not need the vocabulary | The plain arm A is always run. The result holds for one named model. A new model makes it stale and the test is run again | The result will age |
| The judge shares the vocabulary's taste | Code judges. The sheet accepts plain wordings where the meaning is right. The reader for W1 and W2 is another maker's model and never sees the vocabulary | For N1 to N3 the right name *is* the house name. Those three measure agreement with the house, and nothing more |
| More text may help by itself | The controls would show it (step 4) | A small effect of this kind would be missed |
| Arm D's writer adds knowledge, not form | A second person checks each entry against its source | Good examples always carry some knowledge |
| The material leaks the answer | Older commits, a search by code, a person's reading | |
| Real work has the repository at hand, and the test does not | All arms are equally closed off | An AI agent with the repository might find the meaning by itself. A gain here may shrink in real work. A follow-up gives A and the winner a frozen copy of the repository without the glossary and the deciding records |
| Someone moves the line after seeing numbers | The rule is in this file, fixed by commit. The table of task by arm is published before any total | |

A run is invalid only for a fault in the setup: a wrong arm text, a tool that broke, a provider error. It is marked, kept with its reason and run again. A bad answer is never a reason.

**What this test does not measure** is whether people understand the vocabulary better. The owner wants that too, and it needs its own test with people.

## 8. Cost, and the smallest honest version

These are estimates from text length, not measurements.

| Arm | Tokens read per run | Why |
|---|---|---|
| A | 3,500 | the task page |
| B | 13,000 | the page and the whole file, one turn |
| C | 12,000 | the page is read again on each of about 3 turns |
| C* | 13,500 | as C, with about five entries given at the start |
| A′ | 3,500 | as A, on 16 tasks |

At 60 runs per arm, and 48 for A′, that is about 2.7 million tokens read. If a run produces 1,000 to 2,000 tokens, it adds 0.25 to 0.5 million. The 20 trial runs and 24 short reader runs add little.

- **On the phase agents' default model** (DeepSeek V4.1 Flash): `evals/knowledge` measured $0.0009 a run at about 28,000 tokens read. This test should therefore cost **well under $1**.
- **On a stronger model**: multiply the tokens above by its price in `model_prices`. As an example only, at $5 per million read and $25 per million produced it comes to about $19 to $25. Check with `ob spend show --estimate` before running.

The real cost is people's attention: confirming 20 sheets, writing arm D's entries, and scoring 24 replies.

**On-demand is not cheaper yet.** With 64 entries, C reads about as much as B, because each look-up is another turn. That changes with size. At 64 plus 222 proposed entries, the whole file would be about 40,000 tokens on every run, while a look-up stays about where it is.

**Which model first.** The one the platform agents run on, since most of these tasks are theirs. The same test on the phase agents' model is a second scope with its own result.

**The first round: 288 runs.** 20 tasks, arms A, B, C and C*, 3 runs each, and A′ on the 16 vocabulary tasks. It answers whether the vocabulary helps, in which delivery, whether a weak look-up or weak entries are to blame, and how large the noise is. It leaves out the new form, which also saves writing those entries before we know whether entries help at all. **The smallest honest version is 228 runs**, without C*; a poor C can then not be explained. Anything smaller stops being honest:

- Without A′, nobody knows whether a difference of 5 is larger than chance for this model.

- Without B, a poor C cannot be explained: entries no use, or never opened?
- Without the controls, a gain could come from more text.
- With one run per task, luck looks like skill.
- With fewer than 14 vocabulary tasks, a net gain of 5 asks for more than a third of the tasks to change, and even large real gains would be missed.

## 9. The same design for one book section

A book section is longer than an entry, so the burden is on it. The comparison is no longer against nothing. It is against the short entry for the same word.

**A section is accepted for AI agents when all five hold:**

1. **It names its case beforehand.** One real event, with a record anyone can open, where missing this idea led to a wrong action or a repeated correction. No event, no test, and the section waits.
2. **It beats the short entry.** 8 new tasks from real events, none of them used as the section's own example, written by someone other than the section's writer. Arms: nothing, the short entry, the section. 3 runs each: 72 runs. It passes with at least 4 more solid tasks than the short entry and none lost. By luck alone that happens about 1 time in 16.
3. **Its gain is on reasoned tasks.** If the gain is on stated tasks, the short entry should be corrected instead, and the section is not needed.
4. **It does no harm** on 2 controls, run in the same three arms (18 more runs).
5. **A person can say it back.** Someone who has not read it before reads it once and answers two of the tasks correctly.

**If it fails:** where the short entry does as well, keep the entry and drop the section from what AI agents are given. Where nothing helps, the idea is not needed yet. Where arm "nothing" is already solid on 5 or more of the 8, the model knows it, and the section may stay only as reading for people.

**Order of work.** 397 sections cannot all be tested this way. At 90 runs each that is over 35,000 runs, and more real events than we have. Condition 1 is the cheap filter and comes first. Then test one section from each book that has a case. If most of those fail, the books are not continued for AI agents. Section 1.10, "A missing record means one of three things", is a fair first candidate: it has real cases behind it, L-105 among them. U1 and U2 are used up by this test, so it needs new ones.

## What I am least sure of

1. **The distractors in C\*.** Handing over the right entries among their two nearest neighbours separates finding from using, but "nearest" is a rule of ours, and easy distractors would flatter the entries.
2. **Whether 7 reasoned tasks are enough.** They carry the claim the owner cares about most.
3. **The form of arm D.** The owner rules the entry form. He has described it (one general definition, then uses in context); a written form he has accepted does not exist yet, and arm D waits for it and for C*.
