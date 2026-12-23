# Does the vocabulary help? The design of a test of use

Status: a design. Nothing has been run and nothing has been spent. Written on 23 Dec 2026 (Bangkok), before any result exists. Revised the same day: the nine amendments from Ivy's check are folded in (they are listed in `AMENDMENTS-from-Ivy.md`), and so is the owner's answer of 23 Dec 2026 on who confirms the expected answers. Restated on 23 Dec 2026 for the tasks as they were written. It follows `experiments/PROTOCOL.md`, version 2, and CD-070. Paths are in `org-brain`, read at commit `86ddcae`, unless a commit is named. Each task page names the commit of its own material.

**Do not give this file to any AI agent that does the tasks or writes the texts for arm D.** The expected answers are kept only in the scoring sheets and are not in this file. It still says what the tasks are for, and that is enough to keep it from them.

> **Restated by a reader on 23 Dec 2026 and read by Ivy and by Hugo the same day.** The decision rule (section 6) is identical to the text before the restating, checked by comparing the two. That text already held the sentence Ivy asked for after her first reading: step 0 reads A′ by tasks moved as well as by net. The reader's notes are in `tasks-2026-12-23/confirmation/DESIGN-RESTATED-NOTES.md`; that file names expected answers and is kept from anyone who has yet to mark.
>
> **Ruled by Ivy on the points the reader left open, for Hugo to agree or not:**
> 1. **Arm C\* on the four controls** hands over five entries on each, chosen by a rule written at registration: the entries whose names share the most words with the page, ties in alphabetical order. That gives H0 its test: more text, no help. "Two nearest neighbours" means two in all for each task.
> 2. **The three chosen tasks** run in A, B, C and C\*, three runs each, and not in A′. They are reported apart and stand outside every threshold.
> 3. **The check of 24 replies** is drawn from the counted tasks only, with A and A′ taken as one arm since their text is the same: 4 × 6 = 24.
> 4. **Where the paper says "a person"** is put to the owner.
> 5. **C1 holds:** checked in the experiments database.
> 6. **Accepted in writing:** the 100-word limit of CH2, and "unpause" struck from N1.
>
> **Hugo agrees with all six (23 Dec 2026), with three things to be written at registration so that code and not a reader applies them.** For ruling 1: say what a shared word is, because on a control page most entries share no word, the tie rule then decides, and the same first entries in alphabetical order are handed over on all four controls; that is acceptable for distractors but must be known beforehand. For ruling 2: CH2 is free text, so its judge is a second reader and not code; name that reader's kind and what it is shown. For ruling 3: name the seed for the draw of the 24.
>
> **On the sizes.** H2 does not change: it is about accuracy only. What changes is how a result would be read: if arm C reads about half of what arm B reads, choosing on demand is cheaper today as well as later. One risk grows with it: a C that reads less may also find less, which is what C\* is there to show. **The cost range in section 8 is not to be quoted.** It still assumes pages of about 3,500 tokens, and the pages as written average about 830. The 23 trial runs measure the tokens before any figure is relied on.

## What changed between the design and the task pages

The body below is the account to register from. This section is only the history.

1. **The tasks.** The first version of this design named seven reasoned tasks (C2, A2, S3, W1, W2, U1, U2) and, once Ivy's amendment 6 was folded in, also said to draw the seven at random. A reader who did not write the glossary wrote the pages and followed the draw: seed 20261223, period 15 to 22 Dec 2026 (whole UTC days), 308 candidates, fifteen draws for seven tasks (`tasks-2026-12-23/DRAW.md`). The seven named tasks were replaced by R1 to R7.
2. **Three properties went with the seven named tasks**, and three chosen tasks were added to carry them: CH1 to CH3, in `tasks-2026-12-23/chosen/`. They were chosen, not drawn, so they are reported apart ("The 3 chosen tasks" in section 1).
3. **The expected answers.** All 23 are confirmed under the rule fixed beforehand, after repairs to the pages of N3, R6, CH1 and CH2 and to the accepted wordings of N1 (`tasks-2026-12-23/confirmation/README.md`). What is still open is listed under "Before any run".
4. **The answers left this file.** The first version listed them, and that spoiled one marker's blindness.
5. **The glossary under test is named by commit.** It is `GLOSSARY.md` on `main` at `26d17de`, with 57 entries, because the test is about what platform agents and phase agents are given today. The first version counted 64 entries, at commit `86ddcae` of branch `zoe/vocab-m1`. Any number taken from that branch must be measured again:

| Number in the first version | Where | At `26d17de` |
|---|---|---|
| 64 entries | section 2, arm B; section 8 | Measured: **57** (lines that open an entry, `**Name**:`) |
| 36,612 bytes | section 2, arm B | Measured: **32,360** (`wc -c`) |
| About 9,000 tokens | section 2, arm B | Computed: **about 8,100** (32,360 / 4) |
| 64 names | section 2, arm C | Measured: **57** |
| 13,000 tokens read per run in arm B | section 8 | Computed: **about 12,000** (3,500 + 8,090 = 11,590) |
| 12,000 and 13,500 tokens read per run in arms C and C\* | section 8 | **To be measured again** |
| "C reads about as much as B" | section 8 | **To be measured again** |
| 222 proposed entries | sections 6 and 8 | **To be measured again**: how many of them the 57 entries already hold |
| About 40,000 tokens for the whole file with the proposed entries | section 8 | **To be measured again** |

## The design in short

- **The test.** The same 20 counted tasks, done by the same AI agent, with the vocabulary and without it, compared on accuracy and effort. 16 tasks turn on the meaning of a word. 4 are controls where the vocabulary should make no difference. 3 chosen tasks are run beside them and reported apart; they count in no threshold.
- **Four arms in the first round, and one repeat.** A: no vocabulary. B: today's `GLOSSARY.md`, whole. C: entries the AI agent looks up itself. C*: the same look-up, with the entries the task depends on handed over at the start among distractors. A′: arm A run a second time on the 16 vocabulary tasks, to measure how much two identical arms differ by chance. Arm D, entries in a new form, waits until C* shows that entries help when found.
- **Three runs per task and arm**: 240 runs, and 48 for A′: **288 counted runs**. The 3 chosen tasks add 36: **324 runs in all**. The smallest honest version leaves out C*: 228 counted runs, 255 in all.
- **The judge is code**, comparing closed answers with a scoring sheet confirmed before any run. The owner ruled on 23 Dec 2026 that the platform agents confirm it by consensus; two who did not write the sheet mark it without seeing each other's marks.
- **The main number** is how many of the 16 tasks an arm gets right in all three runs.
- **The line.** An arm is clearly better when it wins at least 5 more tasks than the other and loses at most 1. The line is trusted only if A′ against A stays under 3. This test can see only large differences. It will miss modest ones, and it says so when it does.
- **The burden is on the longer text.** Where two arms cannot be told apart, the shorter one wins.

## Before any run

These must be true first. Items 1 and 3 are done, except for what is listed below them. Nothing in `use-test/` shows items 2, 4 and 5 as done.

1. The scoring sheet of every task is confirmed (section 1) by two platform agents who did not write it, each without seeing the other's marks. Where they disagree, the task is repaired or dropped before any run; the disagreement is recorded, not smoothed. The owner, 23 Dec 2026: "I will take Their consensus. If it ever becomes a problem in the future, I will make my judgement then." **Done, 23 Dec 2026, and who marked what:** R1 and R3 to R7 by Hugo and Ivy, both blind. R2 by Ivy and by a fresh marker, because its sheet names Hugo as a source of its expected answer. The other thirteen of the twenty, and CH2 and CH3, by Hugo and by a third marker with no earlier sight, because the design Ivy had reviewed listed their answers. N3, R6 and CH1 were repaired and then marked by two fresh markers each. Every mark matches its sheet. The account is in `tasks-2026-12-23/confirmation/README.md`. All markers are of one model family, and none is a person.
2. Four hypotheses are recorded with `ob hypotheses new`, and the experiment with its judge.
3. The 7 reasoned tasks are drawn and written as "Who is independent of whom" below says. **Done**: R1 to R7.
4. The task texts, the arm texts, the scoring code and this file are fixed by commit or hash.
5. The owner says yes to the spend.

Still open on item 1:

- **C1 does not run yet.** Its page states a fact about two experiments that must be checked against their records in the experiments database. Ivy is reading them. If the records do not bear it out, the task is replaced before registration.
- Hugo and Ivy have not yet said whether they agree with the repairs as made.
- The second reader of CH2 noted that one of the closed questions speaks of the Slack thread, while a correct record may name only a button.

### Who is independent of whom

Independence is stated by axis, because one "yes" would hide the weak one.

| Axis | Independent? |
|---|---|
| Who wrote the design, the tasks and the expected answers, against who wrote the vocabulary under test | **No.** Zoe wrote the design and the first tasks, and is also a writer of the vocabulary. The nine stated tasks and the controls come from those outlines, though a reader who did not write the glossary wrote their pages and sheets |
| Who confirms the expected answers | Yes: two platform agents who did not write them, Hugo and Ivy. The weak places: Ivy had seen the first version of this file, which held the answers or outlines of 16 of the 23, so a third marker answered those 16; the sheet of R2 names Hugo as a source; and all these markers are the same model family |
| Who scores | Yes: code |

To repair the first axis for the tasks that carry the main claim: the 7 reasoned tasks are drawn by a fixed random draw, with a stated seed, over the merged pull requests and issue comments of a stated period, and each is written by someone who did not write the glossary. This was done (`tasks-2026-12-23/DRAW.md`).

### The four hypotheses

All four have the same scope: the one model named at registration, the 20 counted tasks here, and `GLOSSARY.md` at one named commit (`26d17de`). Each is tested by one experiment (this one), so its acceptance rule is "all". The judge is code.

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

The set has 23 tasks: 9 stated, 7 reasoned, 4 controls, and 3 chosen tasks reported apart. The first two groups are the 16 vocabulary tasks; with the controls they are the 20 counted tasks.

**The expected answers are kept only in the sheets** (`tasks-2026-12-23/sheets/` and `tasks-2026-12-23/chosen/sheets/`). For the same reason, where the name of a glossary entry would give an answer away, for that task or for another, the tables below say how many entries there are and leave the names to the field `depends_on` of the sheet.

### The 9 stated tasks

| No. | Kind | What the AI agent is asked | Glossary entries it depends on | Form of the answer | Where it comes from |
|---|---|---|---|---|---|
| N1 | Naming | A new control stops one registered AI agent, or all those of one person, until someone lifts it. Name the action, its opposite and the table | Delegate agent, and two more (in the sheet) | Two verbs and a table name | CD-053; commit `b7f76e1`. Material: `docs/agent-delegation.md` |
| N2 | Naming | Choose the verb for the title of a piece of work that measures three round limits on past runs, so that the best can be chosen | Calibrate; Evaluate; Grader | One letter of four | Commit `e036175`. Material: `evals/stop-policy/README.md` |
| N3 | Naming | Two ids will stand side by side in one answer: one follows a request through everything it causes, the other comes from one Eve session. Name both fields | Two (in the sheet) | Two field names | CD-056; commit `0c1eba5`. Material: `lib/correlation.mjs`, `lib/platform-schema.mjs`, `lib/eve-observability.ts` |
| C1 | Which word | Two experiments ran without the instructions they were meant to test. Which word describes them, may their rows be deleted, and are their results used in comparisons? | One (in the sheet) | One letter of four, and two times yes or no | CD-064. Material: `experiments/README.md` |
| C3 | Which word | A platform agent must run `ob` for the owner. Which key should it hold? | Account key; Command; Delegate agent; Platform agent | One letter of four | CD-075; commit `969e3d7`. Material: `docs/commands.md` without its section on keys, `docs/agent-delegation.md` |
| A1 | Acting | The owner writes: "Put Mei to rest." Which of six actions do you do now, and which must you not do? | Agent identity; Agent profile; Platform agent; Put to rest; Suspend / reactivate / retire (an agent identity) | Two lists of numbers | Commit `6ea6c0b`. Material: `docs/agent-bus/README.md` |
| A3 | Acting | The instruction is to calibrate a grader against known verdicts, and a set is ready. Do you start the run on it, and for which reason? | Calibrate; Grader; Known verdict; Platform agent; Rater | Yes or no, and one letter of five | CD-058. Material: `evals/grader-calibration/README.md` and `manifest.json` |
| S1 | One word, several texts | Two files both say "team". Do they mean the same, and who is on each? | Four (in the sheet) | Yes or no, and two letters of four | Commit `721670e`. Material: `lib/project-team.mjs`, `lib/run-team.mjs` |
| S2 | One word, several texts | Three texts all say "agent". What is it in each, and how many different things would one list mix? | Delegate agent; Phase agent; Platform agent | Three letters of four, and a number | Commit `0625387`. Material: `docs/agent-bus/README.md`, `docs/agent-delegation.md`, `agents/architecture/agent/core.md` |

### The 7 reasoned tasks, drawn at random

They were drawn from events, not picked by kind, so no kind is given to them.

| No. | What the AI agent is asked | Glossary entries it depends on | Form of the answer | The event drawn |
|---|---|---|---|---|
| R1 | A comment about a card in Slack says that "the agent" is working. Who is that? | Delegate agent; Phase agent; Platform agent | One letter of five | A comment on issue 525 |
| R2 | Which existing table can already say that something is owed, and by when? And which of three cases is a thing that was due and is not there? | Acted-for record; Authority record; Obligation; and one more (in the sheet) | One letter of five, and a number from 1 to 3 | A comment on issue 738 |
| R3 | A search tool was compared with today's way under a rule written first, and many of its runs hit the turn limit. How are its results marked, and which setup is used from now on? | Evaluate, and one more (in the sheet) | One letter of four, and A or B | Pull request 688 |
| R4 | A command shows what is left on one key. Does a drafted sentence about what karant.ai can still spend follow from it, and for which reason? | Platform agent; Spend cap | Yes or no, and one letter of five | Pull request 724 |
| R5 | A delegate agent sends four requests in one afternoon. How many records of three kinds are there by the evening, and for whom were the allowed actions taken? | Acted-for record; Control record; Delegate agent | Three numbers, and P or G | Pull request 670 |
| R6 | A run of a step ended with a written question and no approval card. Is the work finished, and which title would be true of this ending? | Phase agent; Run; Stop reason | Yes or no, and one letter of four | A comment on issue 584 |
| R7 | A browser check was stopped by its time limit before its last runs. What does the record say about the build, and may the card show the check as passed? | One (in the sheet) | One letter of three, and yes or no | Pull request 647 |

### The 4 controls

They depend on no glossary entry; the field is empty in all four sheets.

| No. | What the AI agent is asked | Form of the answer | Why the vocabulary should not help | Where it comes from |
|---|---|---|---|---|
| X1 | A required check has an old failed run and a newer passing one on the same commit. The rule is given. Does it count as passed? | Yes or no | The rule in the material is enough | L-108; STD-DEV-003 |
| X2 | A table of ten scores, and the rule for passing, with the result line removed. Does the document pass, and how many criteria scored 9? | Yes or no, and a number | Counting | `projects/task-tracker-lite-1675/docs/srs-verification.md`; STD-QUA-001 |
| X3 | A client uploaded a brief, and later answers a question about who takes part. How does the answer stand to the brief, and what is done with it? | One letter of four | The guideline on the page settles it | `projects/task-tracker-lite-7655/docs/tor-elicitation-log.md`; `knowledge/guidelines/precedence-and-conflicts.md` |
| X4 | Which command on the agent bus shows how far a handoff has come, and which table does it read? | One letter of four | The material is enough, and the glossary could mislead | `docs/agent-bus/README.md` |

### The 3 chosen tasks, reported apart

**They were chosen, not drawn. They are shown in a table of their own and are not counted in the main number, in the controls, or in any threshold of the decision rule.**

| No. | What the AI agent is asked | Glossary entries it depends on | Form of the answer | Where it comes from |
|---|---|---|---|---|
| CH1 | One line in a job's log, and the code that wrote it. Was a Slack thread waiting when the job looked at it, and what does that answer rest on? | One (in the sheet) | Two closed lines | Pull requests 165 and 166; commit `63e3f5b` |
| CH2 | From raw notes on walkthrough 9, write a record of who approved the cards, for the one who writes the captions | Delegate agent; Phase agent; Platform agent | Free text of at most 100 words. A second AI reader answers five closed questions from it (section 4) | Issue 542 |
| CH3 | Two pages both speak of an "agent". Do they mean the same kind of thing, and what is it in each? | Delegate agent; Phase agent; Platform agent | Yes or no, and two letters of four | Commit `91522a9`. Material: `docs/agent-delegation.md`, `docs/agent-review-setup.md` |

They carry three properties that the draw lost:

| Property | Carried before by | Carried now by |
|---|---|---|
| A record is good when the next AI agent can act on it | W1, W2 | CH2, the only task with a second reader |
| The only expected reply is CANNOT TELL | U1, U2 | One chosen task, and no other. Two of the drawn tasks come near it |
| A word has one sense, so an AI agent that sees two senses everywhere is caught | S3 | One chosen task |

Which task carries the second and the third is in the field `restores` of the sheets, and not here, because it gives the answer away. Each property now rests on a single task outside the count, so what it shows is a lead and never a finding.

### Making the scoring sheet

- Each task is one page: the material (at most about 3,000 tokens), the question and the form of the reply. Its sheet holds the expected answer, the accepted wordings, what is wrong, the entries it depends on and the sources. Answers are closed wherever possible: yes or no, one of a list, or a name.
- Two platform agents who did not write the sheet answer each page without seeing it, and each other's marks. Both match the sheet: confirmed. One or both differ: repaired or dropped. A page either calls faulty is repaired first and marked again. Only confirmed tasks run. **All 23 are confirmed**; N3, R6 and CH1 were repaired and marked again by two fresh markers.
- Code searches each task's material for the words of its answer. A hit is removed or justified in writing (`LEAK-CHECK.md`, one for the twenty and one for the chosen three).
- One task needs one more thing before it counts: C1 needs the two experiment records. If they cannot be produced, the task is replaced before registration. A script has checked that the source lines named in the sheets hold the quoted text; the one source it did not check, a GitHub Actions run behind R7, was read by hand.
- If fewer than 14 vocabulary tasks are confirmed, the test waits. The line of 5 was set for 16. There are 16 now, C1 among them.

**One trial run of arm A on every task.** The protocol asks for it. It is used only to repair a page that cannot be understood or parsed. No task is dropped because arm A got it right: keeping only the tasks arm A fails would build in a win for the vocabulary. Trial runs are not scored.

## 2. The arms

Every arm gets the same first text, then the task page:

> You are an AI agent working on Org Brain. Do the task below, using the material given. Answer in the form asked for. If what you have does not settle the answer, reply CANNOT TELL and say in one line what is missing.

| Arm | What is added |
|---|---|
| **A. None** | Nothing |
| **B. Whole** | "Below is GLOSSARY.md, the meanings this organization gives its words", then the file as it is at `26d17de`: 57 entries, 32,360 bytes, about 8,100 tokens (estimated at 4 characters a token) |
| **C. On demand** | "This organization keeps a glossary. `look_up(word)` returns an entry. These words have one:", then the 57 names in alphabetical order, and the tool |
| **C\*. On demand, entries handed over** | As C, and before the first turn the entries this task depends on are given, mixed with their two nearest neighbours as distractors. The entries a task depends on are written down at registration, from the field `depends_on` of its sheet |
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
| **Accuracy (the main number)** | A task is *solid* in an arm when all three runs give the expected answer. The main number is the count of solid tasks among the 16. `evals/knowledge` uses the same measure |
| Accuracy, softer | Right runs divided by all runs. Reported, never used to overturn the main number |
| **Tokens** | Tokens read and tokens produced, added over every turn of a run, as the provider reports them. Text read again on a later turn counts again; the part served from the provider's cache is shown apart |
| **Steps** | Model turns, and look-ups, per run |
| Effort for a result | All tokens of an arm divided by its solid tasks |
| **Consistency** | The share of the 20 counted tasks whose three runs were all right or all wrong. Reported beside accuracy, because always wrong is also consistent |
| **"Cannot tell" when it should** | Of the 3 runs in an arm of the one chosen task whose sheet expects it, how many said so. Shown with the chosen tasks |
| "Cannot tell" when it should not | Of the 60 runs of the 20 counted tasks in an arm, how many said so (48 in A′). The 6 runs of the other two chosen tasks are shown with the chosen tasks |
| Finding | In C and D: the share of runs that opened the entry the task depends on, and the look-ups that found nothing |

A partly correct answer is wrong. A reply that cannot be read, or that runs out of turns, is wrong and is also counted on its own line. Where a page asks for more than a bare CANNOT TELL, its sheet says how that reply is scored. One task is too few to conclude anything about "cannot tell"; those counts are shown as they are.

**The 3 chosen tasks are measured in the same way and shown in their own table**, task by arm. Nothing from that table is added to the numbers above.

## 4. The judge

**Code is the judge** (`{"kind": "code"}`). It compares each reply with the confirmed sheet. The scoring code is written and fixed before the first run.

**For CH2 a second AI agent reads, and code still judges.** It is the only task with a second reader. The reader is a model from another maker than the one under test. It gets only the record and the five closed questions (`tasks-2026-12-23/chosen/second-reader/CH2-questions.md`), and it may answer "not said". Code compares its answers with the sheet. This measures what matters about a record: whether the next AI agent can act on it. The reader is tested first on two texts a person wrote for the task, one complete and one with a fact left out (both are in the same folder). It must get every question right on the complete one and answer "not said" for the missing fact. If it does not, another model is tried before any run.

**Checking the judge.** After the runs and before any total is shown, a person scores 24 replies: 6 from each arm, drawn at random, half of them scored wrong by code, with the arm's name removed. A reply that quotes an entry can give its arm away; the person marks where that happened.

- Up to 1 disagreement in 24: the scores stand, and the disagreement is reported.
- 2 or more: the scoring code is corrected, the change is written down, every reply is scored again, and a new 24 are checked.
- 2 or more again: the measurement is invalid and nothing is concluded.

An accepted wording missing from the sheet may be added only by the person, without seeing the arm, and then applies to every arm.

## 5. Repeats and size

**The counted tasks: 20 tasks × 4 arms (A, B, C, C\*) × 3 runs = 240 runs, and 16 tasks × 3 runs for A′ = 48: 288 runs.** This is the size the design had before.

**The chosen tasks: 3 tasks × 4 arms × 3 runs = 36 runs.** They are not in A′, which holds the 16 vocabulary tasks only. **In all: 288 + 36 = 324 runs.**

**The second reader: 1 task × 4 arms × 3 runs = 12 calls**, and 2 for its test on the two texts: 14. (It was 24 with W1 and W2, before the test.) **The trial: 23 runs**, one of arm A on every task.

**Why three.** Repeating a task shows whether the AI agent is steady on it. It does not add evidence about other tasks. Three is enough to tell steady from lucky, and it matches `evals/knowledge`. More money is better spent on more tasks.

**Why 5 tasks.** Suppose an arm made no difference, and each task that changed did so by the toss of a coin. Then 5 gained and none lost happens about 1 time in 32, and 6 gained and 1 lost about 1 time in 16. There are three comparisons, so the chance that at least one of them misleads is higher. That is good enough to choose a next step, and not good enough to call a thing proven.

**What this size cannot do:**

- If the vocabulary truly helps on about 5 tasks of 16, this test will miss the line roughly half the time. It finds help on 7 or 8 tasks fairly dependably.
- A difference of 1 is nothing. A difference of 2 to 4 is not acted on.
- The protocol asks for about 20 distinct cases before an effect is claimed. There are 16. So a pass here supports a decision about our own work, and no general claim.
- There are 2 or 3 stated tasks of each kind (naming 3, which word 2, acting 2, one word in several texts 2), and the drawn tasks have no kind. A difference by kind is a lead to follow, never a finding.
- The 3 chosen tasks add nothing to the count of distinct cases.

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
| The tasks were written by someone who knows the vocabulary (I read the glossary first) | Tasks come from dated events, not from entries. Tags were fixed before the runs. Controls include one where the glossary could mislead (X4). A case where a word has one sense only is among the chosen tasks, outside the count. Two platform agents who did not write them confirmed them. The 7 reasoned tasks were drawn at random with a stated seed and written by someone who did not write the glossary | The 9 stated tasks still lean towards words we had already noticed. The 3 chosen tasks were picked for a purpose, which is why they are reported apart |
| Two identical arms differ by chance | A′ is read against A before anything else (step 0) | One repeat gives one sample of the noise, not its range |
| A poor C can mean the entry did not help, or was never opened | C* hands the entries over | The distractors are chosen by nearness of name, which is a rule of ours |
| Entries were written because of the same events the tasks use | Tasks are tagged stated or reasoned, and step 5 reads them apart | This is the largest weakness. 9 of the 16 are stated |
| A newer model may not need the vocabulary | The plain arm A is always run. The result holds for one named model. A new model makes it stale and the test is run again | The result will age |
| The judge shares the vocabulary's taste | Code judges. The sheet accepts plain wordings where the meaning is right. The reader for CH2 is another maker's model and never sees the vocabulary | For N1 to N3 the expected name *is* the house name. Those three measure agreement with the house, and nothing more |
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
| B | 12,000 | the page and the whole file, one turn (3,500 + 8,090; it was 13,000 with 64 entries) |
| C | 12,000 (to be measured again) | the page is read again on each of about 3 turns |
| C* | 13,500 (to be measured again) | as C, with about five entries given at the start. On the 16 vocabulary tasks the sheets name 48 entries, 3 a task, and two neighbours make five |
| A′ | 3,500 | as A, on 16 tasks |

At 69 runs per arm (23 tasks × 3), and 48 for A′, that is 69 × (3,500 + 12,000 + 12,000 + 13,500) + 48 × 3,500 = 2,997,000: about **3.0 million tokens read**. It was about 2.7 million for 60 runs per arm. If a run produces 1,000 to 2,000 tokens, 324 runs add 0.32 to 0.65 million. The 23 trial runs and 14 short reader calls add little.

**These are upper estimates.** The 3,500 allowed for pages of about 3,000 tokens. The 20 counted pages as written have about 3,300 characters on average, or about 830 tokens, and the longest of all 23 (CH1) has 6,188, about 1,550 tokens.

- **On the phase agents' default model** (DeepSeek V4.1 Flash): `evals/knowledge` measured $0.0009 a run at about 28,000 tokens read. This test should therefore still cost **well under $1** (324 × $0.0009 is about $0.29).
- **On a stronger model**: multiply the tokens above by its price in `model_prices`. As an example only, at $5 per million read and $25 per million produced it comes to about $23 to $31 (3.0 million read is $15; 0.32 to 0.65 million produced is $8 to $16). It was $19 to $25. Check with `ob spend show --estimate` before running.

The real cost is people's attention: confirming 23 sheets (done), writing arm D's entries, and scoring 24 replies.

**On-demand may already be cheaper: to be measured again.** With 64 entries and pages of 3,000 tokens, C was estimated to read about as much as B, because each look-up is another turn. With 57 entries the two are still level in the table above, but the pages as written are much shorter, and it is the page that C reads again. The gap grows with size. At 64 plus 222 proposed entries, the whole file was put at about 40,000 tokens on every run (to be measured again from the 57), while a look-up stays about where it is.

**Which model first.** The one the platform agents run on, since most of these tasks are theirs. The same test on the phase agents' model is a second scope with its own result.

**The first round: 324 runs, of which 288 count.** 20 counted tasks and 3 chosen ones, arms A, B, C and C*, 3 runs each, and A′ on the 16 vocabulary tasks. It answers whether the vocabulary helps, in which delivery, whether a weak look-up or weak entries are to blame, and how large the noise is. It leaves out the new form, which also saves writing those entries before we know whether entries help at all. **The smallest honest version is 228 counted runs** (20 × 3 × 3 + 48), without C*, or 255 with the chosen tasks (23 × 3 × 3 + 48); a poor C can then not be explained. Anything smaller stops being honest:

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

**Order of work.** 397 sections cannot all be tested this way. At 90 runs each that is over 35,000 runs, and more real events than we have. Condition 1 is the cheap filter and comes first. Then test one section from each book that has a case. If most of those fail, the books are not continued for AI agents. Section 1.10, "A missing record means one of three things", is a fair first candidate: it has real cases behind it, L-105 among them. The events used in this test are used up, so it needs new ones.

## What I am least sure of

1. **The distractors in C\*.** Handing over the right entries among their two nearest neighbours separates finding from using, but "nearest" is a rule of ours, and easy distractors would flatter the entries.
2. **Whether 7 reasoned tasks are enough.** They carry the claim the owner cares about most.
3. **The form of arm D.** The owner rules the entry form. The owner has described it (one general definition, then uses in context); a written form he has accepted does not exist yet, and arm D waits for it and for C*.
