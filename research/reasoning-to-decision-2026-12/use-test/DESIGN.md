# Does the vocabulary help? The design of a test of use

Status: a design. Nothing has been run and nothing has been spent. Written on 23 Dec 2026 (Bangkok), before any result exists. Revised the same day: the nine amendments from Ivy's check are folded in (they are listed in `AMENDMENTS-from-Ivy.md`), and so is the owner's answer of 23 Dec 2026 on who confirms the expected answers. Restated on 23 Dec 2026 for the tasks as they were written, and on the same day the rulings made on registering it were folded in, with the answers to the points that folding left open (the history is just below). It follows `experiments/PROTOCOL.md`, version 2, and CD-070. Paths are in `org-brain`, read at commit `86ddcae`, unless a commit is named. Each task page names the commit of its own material.

**Do not give this file to any AI agent that does the tasks or writes the texts for arm D.** The expected answers are kept only in the scoring sheets and are not in this file. It still says what the tasks are for, and that is enough to keep it from them.

> **A short history. The rulings are folded into the text below; this block only says where each went.**
>
> 1. **Restated by a reader on 23 Dec 2026** and read by Ivy and by Hugo the same day. The restating left the decision rule (section 6) as it was. The reader's notes are in `tasks-2026-12-23/confirmation/DESIGN-RESTATED-NOTES.md`; that file names expected answers and is kept from anyone who has yet to mark.
> 2. **Ivy's six earlier rulings, agreed by Hugo with three things to be written at registration.** Arm C\* on the controls, and what a shared word is: section 2, "What arm C\* is handed". The chosen tasks in A, B, C and C\* and not in A′: section 5; the kind of CH2's second reader and what it is shown: section 4. The check of 24 replies and its seed: section 4. Where the paper says "a person": section 4. C1 holds: section 1, "Making the scoring sheet". The two things accepted in writing (the limit of CH2, and a wording struck from N1): the same place.
> 3. **The rulings on registration, 23 Dec 2026.** A reader tried to write the registration record and listed 34 places where two people could register this design differently (`registration-draft/NOTES.md`). Ivy ruled, Hugo answered, and Ivy took his four changes (`RULINGS-from-Ivy-on-registration.md`). The numbers are the reader's. Where each now stands:
>
> | Ruling | Where it stands |
> |---|---|
> | 1, 10 | "The hypotheses", in "Before any run" |
> | 2, 13 | Section 6, step 5 |
> | 3 | Section 6, step 2, the row "Both are, and C is clearly better than B" |
> | 4, 5 | Section 6, step 3 |
> | 7 | Section 6, the opening and step 0 |
> | 8 | Section 6, step 0 |
> | 9 | Section 6, step 4, and "The hypotheses" |
> | 11 | Section 5, "What this size cannot do" |
> | 12 | Section 6, steps 1 and 4 |
> | 14, 15, 31 | Section 2, "What arm C\* is handed" |
> | 16, 17 | Section 2, "How the relevant entries are chosen" |
> | 19 | Section 2, "Fixed for all arms", and section 3, Steps |
> | 21 | "Before any run", and section 1, "One trial run of arm A on every task" |
> | 23 | Section 4, "The order of reading", and section 6, step 0 |
> | 24 | Section 4, "Checking the judge" |
> | 28 | Section 3, Effort |
> | 29 | "The design in short", the last point |
> | 30 | "Before any run", and section 1, "Making the scoring sheet" |
> | 32 | "Before any run", item 6 |
> | 34 | Section 6, step 3 |
>
> Ivy also asked that point 33 be named in one sentence: section 1, "One trial run of arm A on every task". The reader's other points (6, 18, 20, 22, 25 to 27) were left for the arm texts and the blanks of the record.
> 4. **The points the folding left open, 23 Dec 2026.** Ivy read the folded text and gave her word on twenty-two open points. Hugo agreed with all but one, added a line to another, and confirmed Ivy's two earlier additions. All of it is folded in; `registration-draft/CHANGES-2.md` says where each point stands. Hugo's change to what an Avoid match is made on, and his list of entries that only their whole name reaches, were accepted by Ivy the same day.
> 5. **Step 3 rewritten, 23 Dec 2026.** Ivy read the text once more and rewrote step 3 of section 6, in an order in which its lines cannot contradict each other. She also gave her word on the other gaps the last folding had listed. Hugo agreed and added a fourth line to part (c), which Ivy accepted the same day. All of it is folded in; `registration-draft/CHANGES-3.md` says where each point stands.
> 6. **"No gain" and "unclear" corrected, 23 Dec 2026.** Folding showed that one of Ivy's points let an arm show *no gain* only if it moved more tasks than the repeat arm did. She withdrew it and gave a new wording of both terms, which also replaces a part of step 0 that Hugo had ruled. Hugo agreed and asked for three things beside it; one of them, the sentence on "A clearly better", went to Ivy for a yes (item 7). Her answers to four smaller gaps are folded in too. `registration-draft/CHANGES-4.md` shows each sentence before and after.
> 7. **The four words as one table, 23 Dec 2026.** Worked cases showed that the sentences defining the words left some results with no word and gave others two. Hugo and Ivy each wrote the same table, and it now stands in section 6 in place of those sentences. Ivy accepted "A clearly better", which is the table's second row, and said what follows from it. The numbers on how often the rule misses a case of no effect are struck. `registration-draft/CHANGES-5.md` shows each sentence before and after.
> 8. **Where the steps had not expected "A clearly better", 23 Dec 2026.** Making it a word of its own showed four places. Hugo and Ivy answered without seeing each other's answer, and then agreed on all four. In section 6, step 3 (b) has a line for it and step 2 a first row; step 4 says that it holds even when step 0 or step 1 ends the reading; and the sentence on how often the rule misses no longer says that the trial runs measure it. No runs are added. `registration-draft/CHANGES-6.md` shows each sentence before and after.
> 9. **Six small points on harm, 23 Dec 2026.** They say how a round is read when A clearly beats B or C. Hugo and Ivy answered without seeing each other's answer, and then agreed on all six. In section 6 they stand in the opening, in the first row of step 2 and in step 4. One of them also changes "The hypotheses": harm in a round that step 0 ended does not refute. `registration-draft/CHANGES-7.md` shows each sentence before and after.
> 10. **Section 6 read from start to end, 23 Dec 2026.** Ivy and Hugo each read it as one text without seeing the other's reading. Both say it holds, and both listed what was still to put right. That is folded in: what a round that step 0 ended can say, the second reading of C\*, harm by one arm when step 1 ended the reading, and three words defined under the table. Two repairs that only Hugo asked for (step 1, first line, and step 3 (c), second line) and one small change of his in step 0 were accepted by Ivy the same day. The enumeration then showed that the case Hugo gave for step 3 (c) could not be reached in the text as it stood: in every such result C is solid on 12 or more, so the ceiling in (a) had already closed (c). His repair does no harm and stays. Steps 2 and 3 were then checked by going through every possible result by script (`registration-draft/enumerate_steps.py`, `registration-draft/ENUMERATION.md`). `registration-draft/CHANGES-8.md` shows each sentence before and after.
> 11. **What the enumeration left, 23 Dec 2026.** Six small points and four gaps on clearing an arm were left. Hugo and Ivy answered without seeing each other's answer. All of it is folded in. In section 6 it stands in step 1, in step 3 (c), whose second line is now two, and in step 4. Ivy also said what a disagreement is in the check of 24 replies (section 4), and when an entry counts as opened (section 3). Two details are folded with one of the two answers: a net of 2 or more in step 3 (c) is Ivy's, and the counts beside the reason in step 1 are Hugo's. Neither objected in the answers of item 12. The enumeration was run again. `registration-draft/CHANGES-9.md` shows each sentence before and after.
> 12. **The six that had to be settled before recording, 23 Dec 2026.** Hugo and Ivy answered without seeing each other's answer, and say the same on all six. Both say that this closes section 6 from their side. In section 6 the answers stand in the definition of *held back*, in step 1 after its two lines, in step 3 (c), second line, and in step 4. Outside it they change "The hypotheses" and "Checking the judge" (section 4). The enumeration was run again. `registration-draft/CHANGES-10.md` shows each sentence before and after.
> 13. **Rescoring, and two things the text said that were not meant, 23 Dec 2026.** Hugo and Ivy answered without seeing each other's answer. They agree on the two points on rescoring: one reply on which code was simply wrong is enough to correct the code and score everything again, and the last version of step 0 decides. Harm on the controls no longer counts towards shrinking the work: that is Ivy's ruling, and Hugo said he can accept it. When A holds fewer than 2 controls, no arm is loaded on that round's result: that is Ivy's line. Hugo had proposed to load the arm with a note in the report, and then took hers: he had himself ruled that such a round clears no arm, and loading one on it would trust the same untested controls. In section 6 the answers stand in the sentence on M′, in the definition of *held back*, in step 1 after its two lines, in the first row of step 2 and in step 4. Outside it they change "The hypotheses" and section 4. The enumeration was run again. `registration-draft/CHANGES-11.md` shows each sentence before and after.
> 14. **What the arm texts, the harness and three answered gaps added, 23 Dec 2026.** Hugo built the code of the test (draft pull request 750, not merged), and Ivy attacked it twice. What they agreed is folded in. In section 6 three sentences are new: what is in use while a result is held back, in the definition of *held back*; and in step 4, what ends the hold when A holds fewer than 2 controls, and what a winning C\* means in such a round. Section 1 has the list of the tasks whose answer is an entry's name, and says that the trial runs are scored in two ways. Section 2 points to the arm texts, and changes the order of matches in the look-up, the list of common words and how the entries for the controls are chosen. Section 4 says how an answer is read. The enumeration was run again. `registration-draft/CHANGES-12.md` shows each sentence before and after, lists where this paper and the code still differ, and holds the one list of every gap still open.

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
- **Accuracy decides, and effort breaks ties.** Effort is used only between arms that accuracy cannot separate (section 6).

## Before any run

These must be true first. Items 1 and 3 are done, except for what is listed below them. Nothing in `use-test/` shows items 2, 4 and 5 as done. **The 23 trial runs are the one exception: they come before registration (item 2)**, because a page repaired afterwards cannot be corrected in the record (section 1). They spend money, so the owner's yes (item 5) comes before them. The order is: the owner's yes, the trial runs, registration, the run.

1. The scoring sheet of every task is confirmed (section 1) by two platform agents who did not write it, each without seeing the other's marks. Where they disagree, the task is repaired or dropped before any run; the disagreement is recorded, not smoothed. The owner, 23 Dec 2026: "I will take Their consensus. If it ever becomes a problem in the future, I will make my judgement then." **Done, 23 Dec 2026, and who marked what:** R1 and R3 to R7 by Hugo and Ivy, both blind. R2 by Ivy and by a fresh marker, because its sheet names Hugo as a source of its expected answer. The other thirteen of the twenty, and CH2 and CH3, by Hugo and by a third marker with no earlier sight, because the design Ivy had reviewed listed their answers. N3, R6 and CH1 were repaired and then marked by two fresh markers each. Every mark matches its sheet. The account is in `tasks-2026-12-23/confirmation/README.md`. All markers are of one model family, and none is a person.
2. The hypotheses below are recorded with `ob hypotheses new`, H0 once for each of its three arms, and the experiment with its judge.
3. The 7 reasoned tasks are drawn and written as "Who is independent of whom" below says. **Done**: R1 to R7.
4. The task texts, the arm texts, the scoring code and this file are fixed by commit or hash.
5. The owner says yes to the spend.
6. Nothing is recorded before Hugo has answered on the rulings. He has answered on all of them, and has confirmed Ivy's two last additions. Ivy has accepted his one change and his one addition, and he has agreed to her rewrite of step 3 (the history at the top). Ivy has accepted the line he added to it, and he has agreed to her new wording of *no gain* and *unclear*. Each of the two has written the same table for the four words, and they agree on what stands beside it (section 6). They also agree on the four places where the steps had not expected *A clearly better*, and on the six small points on harm. Both have read section 6 from start to end. They have also answered the six points and the four gaps that the enumeration had left, then the six gaps that had to be settled before recording, then the last four points, and then the three gaps those had left. Nothing stands open between them on section 6. They have also agreed on what building the harness showed (the history at the top, item 14). What remains before recording is the gaps marked "must be settled before recording" in `registration-draft/CHANGES-12.md`, the blanks, and the owner's yes to the cost of the trial runs and the run.

**C1 runs.** Its page states a fact about two experiments, and Ivy checked it against their records in the experiments database on 23 Dec 2026: it holds. Hugo and Ivy both agree with the repairs as they now stand (`tasks-2026-12-23/confirmation/README.md`).

Still open on item 1:

- The second reader of CH2 noted that one of the closed questions speaks of the Slack thread, while a correct record may name only a button.

### Who is independent of whom

Independence is stated by axis, because one "yes" would hide the weak one.

| Axis | Independent? |
|---|---|
| Who wrote the design, the tasks and the expected answers, against who wrote the vocabulary under test | **No.** Zoe wrote the design and the first tasks, and is also a writer of the vocabulary. The nine stated tasks and the controls come from those outlines, though a reader who did not write the glossary wrote their pages and sheets |
| Who confirms the expected answers | Yes: two platform agents who did not write them, Hugo and Ivy. The weak places: Ivy had seen the first version of this file, which held the answers or outlines of 16 of the 23, so a third marker answered those 16; the sheet of R2 names Hugo as a source; and all these markers are the same model family |
| Who scores | Yes: code |

To repair the first axis for the tasks that carry the main claim: the 7 reasoned tasks are drawn by a fixed random draw, with a stated seed, over the merged pull requests and issue comments of a stated period, and each is written by someone who did not write the glossary. This was done (`tasks-2026-12-23/DRAW.md`).

### The hypotheses

There are H1, H2 and H3, and H0 recorded once for each arm it is about: H0-B, H0-C and H0-C\*, each with its own status. All have the same scope: the one model named at registration, the 20 counted tasks here, and `GLOSSARY.md` at one named commit (`26d17de`). Each is tested by one experiment (this one), so its acceptance rule is "all". The judge is code.

| | Claim | Prediction on the main number | Refuted if |
|---|---|---|---|
| H1 | The whole glossary makes the AI agent more accurate than none | B beats A by 5 or more tasks, losing at most 1 | B shows *no gain* or *A clearly better* against A by the table of section 6 (except in a round that step 0 ended, and except when step 1 ended the reading, where only *A clearly better* refutes) |
| H2 | Entries looked up on demand make it more accurate than none | C beats A by the same line | C shows *no gain* or *A clearly better* against A by the table of section 6 (except in a round that step 0 ended, and except when step 1 ended the reading, where only *A clearly better* refutes) |
| H3 | Entries help once they are found | C* beats A by the same line | C* shows *no gain* or *A clearly better* against A by the table of section 6 (except in a round that step 0 ended, and except when step 1 ended the reading, where only *A clearly better* refutes) |
| H0-B | The whole glossary does no harm where it should not matter | On the 4 controls, B keeps what A holds | B loses 2 or more of the controls that A holds (except in a round that step 0 ended) |
| H0-C | Entries looked up on demand do no harm where they should not matter | On the 4 controls, C keeps what A holds | C loses 2 or more of the controls that A holds (except in a round that step 0 ended) |
| H0-C* | Entries handed over do no harm where they should not matter | On the 4 controls, C* keeps what A holds | C* loses 2 or more of the controls that A holds (except in a round that step 0 ended). C* carries the most text, so it is named too |

The new entry form is not tested in this round. Its hypothesis (D beats C by the same line) is recorded only when C* has shown that entries help when found.

*Unclear* by the table of section 6 leaves H1, H2 or H3 inconclusive. *A clearly better* refutes that arm's hypothesis (H1, H2 or H3), except in a round that step 0 ended, and the arm is not loaded by default, whatever any other line says. In a round that step 0 ended, every hypothesis reads inconclusive, H0 included (section 6, step 0). When step 1 ends the reading, H1, H2 and H3 read inconclusive ("cannot tell"), also for an arm that shows *no gain* or *clearly better*; only *A clearly better* still refutes, and only for the arm that shows it (section 6, step 1). H3 is inconclusive as well when C* wins only with the tasks whose answer is an entry's name (section 6, step 3). Losing exactly 1 control neither confirms nor refutes H0 for that arm: it is inconclusive. When A holds fewer than 2 of the 4 controls, H0 reads inconclusive for every arm, and no arm is loaded on that round's result (section 6, step 4). "Wins more" always means net: tasks gained minus tasks lost. For H0, "loses" means controls lost, not net, and "holds" means solid.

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

**The tasks whose answer is an entry's name are N1, N2, N3, C1 and C3.** This is the list for the second reading of C\* (section 6, step 3), and the rule is only that: the answer is an entry's name. S1, S2 and R1 are not on it, because their answers come close to an entry's definition and not to its name.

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
- **C1 runs.** It needed the two experiment records behind its page. Ivy checked them in the experiments database on 23 Dec 2026, and the page's claim holds.
- Accepted in writing by Ivy: the 100-word limit of CH2, and "unpause" struck from the accepted wordings of N1.
- A script has checked that the source lines named in the sheets hold the quoted text; the one source it did not check, a GitHub Actions run behind R7, was read by hand.
- If fewer than 14 vocabulary tasks are confirmed, the test waits. The line of 5 was set for 16. There are 16 now, C1 among them.

**One trial run of arm A on every task.** The protocol asks for it. It is used only to repair a page that cannot be understood or parsed, and to see how far the strict and the lenient reading of an answer differ (section 4, "How an answer is read"). No task is dropped because arm A got it right: keeping only the tasks arm A fails would build in a win for the vocabulary. Trial runs are scored only for that comparison, and count in no result. This departs from the protocol, which replaces a case that every arm passes or fails, or marks it as a floor or ceiling check.

**The trial runs come before registration**, since a page repaired afterwards cannot be corrected in the record. They spend money, so the owner's yes comes before them. A page repaired after its trial is marked again by two fresh markers.

## 2. The arms

**The exact text of each arm, and the exact words the look-up tool gives back, are in `registration-draft/arm-texts/ARM-TEXTS.md`.** A reader who had seen neither the tasks nor their expected answers drafted them; Ivy checked them, and Hugo read them while building the tool. Every arm's text opens with the same line, which lets the AI reply CANNOT TELL and say what is missing. Then comes what the arm adds, and the task page last.

**How the text is given.** One user message holds the whole text of the arm. The description of the look-up tool goes in the tool field of the API. The system prompt is the same in every arm, and empty. No arm is told of the limit on turns. The text and, in C and C\*, the tool are then the only difference between the arms.

| Arm | What is added |
|---|---|
| **A. None** | Nothing |
| **B. Whole** | One sentence that says what the glossary is, then the file as it is at `26d17de`: 57 entries, 32,360 bytes, about 8,100 tokens (estimated at 4 characters a token) |
| **C. On demand** | What the glossary is, what the tool `look_up` takes, what it returns (up to three entries, and the names of the other matches) and what a word matches; then the 57 names in alphabetical order; and the tool |
| **C\*. On demand, entries handed over** | As C, the look-up tool included, and before the first turn the entries this task depends on are given, together with two nearest neighbours as distractors, two in all for each task ("What arm C\* is handed", below). The entries a task depends on are written down at registration, from the field `depends_on` of its sheet |
| **A′. None, again** | Arm A a second time, on the 16 vocabulary tasks only. It measures the difference two identical arms show by chance |
| **D. On demand, new form** | Not in the first round. The same words, names and tool as C; the tool returns the entry in the new form |

Fixed for all arms: the model and its settings, a fresh session for each run, no memory, no repository, no network, at most 12 turns, and a random order of runs. A turn is one model reply; look-ups inside it do not count. `CLAUDE.md` is left out of all arms, because it tells the reader to use the glossary and names the three kinds of AI agent.

A against B shows whether having the vocabulary helps. B against C shows whether it must all be in view. C* against A is read first: if C* is no better than A, the entries do not help even when found. Only if C* is clearly better than A is it compared with C, which separates finding an entry from using it: if C* is then clearly better than C as well, the entries work and finding them is the problem. A′ against A shows the noise.

### How the relevant entries are chosen

**The AI agent doing the task chooses them. The experimenter never does.** The tool, `look_up`, follows a fixed rule:

1. **One call takes one word or one phrase.** Capitals are ignored.
2. **A word matches a name** when it equals any one word of the entry's name, or of the name's parts split at "/", "," and the brackets. **A phrase** is matched against whole names first, then each of its words in turn. One fixed list of common words is left out of every match here, and the same list out of every share of words in arm C\*.
3. **An avoided term matches too**, and returns the entry that avoids it. The match is on the avoided term itself, which is the text before any bracket on the entry's "Avoid" line, whole or by one of its words, after the fixed list of common words is removed. Such a result is marked "found through an Avoid line", so that the AI agent sees it was pointed to the house word. An entry found both by a word of its name and through its Avoid line is a name match, without the mark. The wording of the mark is fixed in the arm texts, since it is text the AI agent reads. Arm B's reader sees every Avoid line; without this, C would measure the tool and not the vocabulary.
4. **A word that equals one of an entry's names in code** matches, as before.
5. **The order:** an exact match of a whole name first; then an exact match of a name in code, by the entry's name in alphabetical order when there is more than one; then matches on a word of a name, the names with the fewest words first and then alphabetical; then Avoid matches, those with the fewest words in the avoided term first and then by the entry's name in alphabetical order.
6. **At most three entries are returned for each look-up.** When more than three match, the names of all the others are listed after the three entries, so the limit hides nothing.
7. **Otherwise it answers "no entry".** It never guesses at a near match.

A test shows that every entry can be reached. *Reached* means returned among the three, by the whole name or by at least one word of the name; being listed after the three does not count. Where a word stands in more than three names, another word or the whole name must reach the entry, and the test says which. The test also lists the entries that only their whole name reaches, and their number is put in the record, so that a reader of arm C knows how many entries a single word cannot find.

**A known property of arm C.** A word matches any one word of an entry's name, and no rule is added for a word that stands in many names. So looking up "agent" returns three entries by the order of rule 5 (Agent identity, Agent Playground and Agent profile), and the three kinds of agent (Platform agent, Phase agent and Delegate agent) are listed among the other names that match. Each of the three is found by its full name. Plurals are compared as written, so "agent" and "agents" return different entries.

I chose this over a script that picks entries for the AI agent, because finding the right entry is part of what the owner asked about ("retrieve information efficiently"). The price is that a poor result in C can mean two things: the entry did not help, or it was never opened. So every look-up is logged, and the entries a task depends on are written down at registration. The two cases are then reported apart.

### What arm C* is handed

A script chooses the entries, and no person does. The script and its fixed list of common words are committed and hashed before registration, and so is the list of entries it gives for each task.

**What counts as a word.** Everything is put in lower case, and punctuation and the fixed list of common words are removed. Distinct words are counted, each once. Plurals stay as written, and words are not cut to their stems. The list of common words is the one the look-up uses. It is a published list and not one of ours: the English stop set of Apache Lucene, 33 words, named `ENGLISH_STOP_WORDS_SET` in `EnglishAnalyzer.java`. Hugo compared the 33 words with that file, on the main branch of `apache/lucene`, on 23 Dec 2026. The hash of the list goes in the record.

**On a task that depends on entries**, arm C* gets those entries and two nearest neighbours, two in all for each task:

- The score of two entries is the share of words they have in common, taken on the name and the definition together: the distinct words both have, divided by all the distinct words of the two. A share is used and not a bare count, so that a long entry does not win by its length. The definition is the text of the meaning only, without the "Avoid" and "In code" lines: avoided words would make opposites into neighbours.
- The two neighbours are two different entries, those with the two highest scores over all the entries the task depends on, leaving out those entries themselves. Ties go in alphabetical order. When both texts are empty after the common words are removed, the score is 0.

**On each of the 4 controls**, which depend on no entry, arm C* gets five entries, chosen by a random draw over all 57 entries, independently for each control, with the seed 20261223. They are not chosen by the share of words, because that share favoured long entries on all four controls when it was measured. The draw can be made again: the entries in alphabetical order are shuffled (Fisher and Yates) with numbers from mulberry32, seeded by the first four bytes of the SHA-256 of "20261223:" and the control's id, and the first five are taken. The lengths of the entries drawn are reported beside the average length of all entries. This gives H0 its test: more text, no help. The neighbours on the 16 vocabulary tasks keep the share of words, because there nearness is the point.

**The entries are shown in alphabetical order**, so that their position gives nothing away.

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
| **Steps** | Model turns, and look-ups, per run. A turn is one model reply; look-ups inside it do not count as turns |
| **Effort** | Tokens read plus tokens produced, the part served from the cache included, over the 20 counted tasks |
| Effort for a result | All tokens of an arm divided by its solid tasks |
| **Consistency** | The share of the 20 counted tasks whose three runs were all right or all wrong. Reported beside accuracy, because always wrong is also consistent |
| **"Cannot tell" when it should** | Of the 3 runs in an arm of the one chosen task whose sheet expects it, how many said so. Shown with the chosen tasks |
| "Cannot tell" when it should not | Of the 60 runs of the 20 counted tasks in an arm, how many said so (48 in A′). The 6 runs of the other two chosen tasks are shown with the chosen tasks |
| Finding | In C and D: the share of runs that opened the entry the task depends on, and the look-ups that found nothing. When a task depends on several entries, it counts as opened when any of them was opened; whether all were is reported too. It is not measured for C\*, which is handed them |

A partly correct answer is wrong. A reply that cannot be read, or that runs out of turns, is wrong and is also counted on its own line. Where a page asks for more than a bare CANNOT TELL, its sheet says how that reply is scored. One task is too few to conclude anything about "cannot tell"; those counts are shown as they are.

**What this measure of effort does to arm B.** Section 6 shows the owner both numbers when an arm is clearly better and uses more than three times arm A's tokens. Arm B will meet that line almost always, because it reads the whole file on every task (about 8,100 tokens, where a page is about 830 on average). That is honest: B costs that much. The line stays.

**The 3 chosen tasks are measured in the same way and shown in their own table**, task by arm. Nothing from that table is added to the numbers above.

## 4. The judge

**Code is the judge** (`{"kind": "code"}`). It compares each reply with the confirmed sheet. The scoring code is written and fixed before the first run. It is changed after that only when the check of 24 replies finds it wrong ("Checking the judge", below).

**How an answer is read.** Each line a page asks for is first read strictly: its key, a colon, and the value alone on the line. Capitals, quotation marks, backticks, asterisks and a full stop at the end do not matter. Where the expected answer is one letter, yes or no, or a number, a line that fails the strict reading is read again, leniently. Without this, an arm whose text makes the AI add remarks more often would lose accuracy for its form, and that would be read as an effect of the vocabulary. The lenient reading accepts a remark after the answer, brackets around the answer or "Option" before it, another sign in place of the colon, a key written with a space, a hyphen or an underscore, a row of a table, and two keys on one line. Its rules:

- What stands in brackets is not read, except brackets around the answer itself.
- Up to the first full stop every answer named counts, except one directly after "not": "C, not A" names C. After the full stop an answer counts only when it stands alone.
- A line that names two answers is wrong. "5 of the 10" names two numbers, and is wrong too.
- A "not" directly before the first answer named makes the line wrong, so "not yes" is not read as yes. A number with a sign or a decimal is wrong.
- A hedge stands: where C is expected, "Could be C" scores right, as a form fault, because the answer given is C.

Where the words are the answer, as in N1 and N3, and where the answer is a list, as in A1, only the strict reading counts. Where a sheet expects CANNOT TELL, a value that starts with "cannot tell" is accepted, so that what is missing can follow on the same line. When a reply gives the same line twice with two different answers, neither the first nor the last is taken: the line is wrong, and the reply is counted as one that cannot be read.

**Every lenient reading is counted for its arm as a form fault, and the counts are reported.** The trial runs are scored in both ways, strict and lenient, so that the size of the difference is seen before registration. They are runs of arm A, so they show it for arm A only.

**N1 keeps its sheet's pattern for the table name** (Ivy's ruling): any name of the same family as the expected one is accepted, and an absurd one would show in the check of 24 replies.

**For CH2 a second AI agent reads, and code still judges.** It is the only task with a second reader. The reader is a model from another maker than the one under test. It gets only the record and the five closed questions (`tasks-2026-12-23/chosen/second-reader/CH2-questions.md`), and it may answer "not said". Code compares its answers with the sheet. This measures what matters about a record: whether the next AI agent can act on it. The reader is tested first on two texts a person wrote for the task, one complete and one with a fact left out (both are in the same folder). It must get every question right on the complete one and answer "not said" for the missing fact. If it does not, another model is tried before any run.

**The order of reading is fixed:**

1. Code scores every reply.
2. Step 0 of section 6 is computed from code's scores of A and A′ alone, and recorded. Nobody sees another arm's scores before that.
3. The person checks the 24 replies, with the arms' names removed and no score shown.
4. Any correction of the scoring code is made and committed, any accepted wording is added to the sheet, and all replies of all arms are scored again by code. Step 0 is computed again after any rescoring, and every version is recorded, before the table of task by arm. The last version of step 0 decides, and every earlier version stays on record. A rescoring can only follow a check made with the arm names removed, so that no version is ever chosen with the arms in view.
5. The table of task by arm is published.
6. The totals are shown, and steps 1 to 5 of section 6 are read.

*Opened* means a score seen, not a reply read blind.

**Checking the judge.** This check is done even when step 0 ends the round, because it checks the judge and not the arms. At point 3 of that order, a person scores 24 replies: 6 from each arm, drawn at random from the 20 counted tasks only. A and A′ are drawn as one arm, unweighted, since their text is the same: 4 × 6 = 24. Three of the six from each arm are replies that code scored wrong; if an arm has fewer, all it has are taken and the rest are filled from its others. The seed of the draw is named at registration. Whether platform agents may stand where this paper says "a person" is put to the owner. A reply that quotes an entry can give its arm away; the person marks where that happened.

**What a disagreement is.** Any reply that the person scores differently from code. A wording the person accepts and code refused counts as one, and is added to the sheet for every arm. When the check finds that code was simply wrong on a reply, that counts as one too: the code is corrected, and the correction is committed. After either, all replies of all arms are scored again by code, even for one disagreement, because a wrong scorer is wrong on more than the reply that showed it. Step 0 is then computed again; its last version decides, and every earlier version stays on record.

- Up to 1 disagreement in 24: the round is not thrown out, and the disagreement is reported. After one disagreement every reply is still scored again, as just said.
- 2 or more: the scoring code is corrected, the change is written down, every reply is scored again, and a new 24 are checked.
- 2 or more again: the measurement is invalid and nothing is concluded.

An accepted wording missing from the sheet may be added only by the person, without seeing the arm, and then applies to every arm.

## 5. Repeats and size

**The counted tasks: 20 tasks × 4 arms (A, B, C, C\*) × 3 runs = 240 runs, and 16 tasks × 3 runs for A′ = 48: 288 runs.** This is the size the design had before.

**The chosen tasks: 3 tasks × 4 arms × 3 runs = 36 runs.** They are not in A′, which holds the 16 vocabulary tasks only. **In all: 288 + 36 = 324 runs.**

**The second reader: 1 task × 4 arms × 3 runs = 12 calls**, and 2 for its test on the two texts: 14. (It was 24 with W1 and W2, before the test.) **The trial: 23 runs**, one of arm A on every task, before registration.

**Why three.** Repeating a task shows whether the AI agent is steady on it. It does not add evidence about other tasks. Three is enough to tell steady from lucky, and it matches `evals/knowledge`. More money is better spent on more tasks.

**Why 5 tasks.** Suppose an arm made no difference, and each task that changed did so by the toss of a coin. Then 5 gained and none lost happens about 1 time in 32, and 6 gained and 1 lost about 1 time in 16. There are three comparisons, so the chance that at least one of them misleads is higher. That is good enough to choose a next step, and not good enough to call a thing proven.

**What this size cannot do:**

- If the vocabulary truly helps on about 5 tasks of 16, this test will miss the line roughly half the time. It finds help on 7 or 8 tasks fairly dependably.
- A difference of 1 is nothing. A difference of 2 to 4 is not acted on.
- The protocol asks for about 20 distinct cases before an effect is claimed. There are 16. So a pass here supports a decision about our own work, and no general claim.
- There are 2 or 3 stated tasks of each kind (naming 3, which word 2, acting 2, one word in several texts 2), and the drawn tasks have no kind. A difference by kind is a lead to follow, never a finding.
- The 3 chosen tasks add nothing to the count of distinct cases.
- H0 refuted on exactly 2 controls rests on little evidence, because the noise on the controls is not measured. (A′ does not run them.) H0 stays refuted.

## 6. The decision rule

Fixed now. The steps are taken in order. Steps 0 and 1 can end the reading. Steps 3 to 5 can narrow what step 2 says, as written there. In steps 0 to 2 the first line that applies decides, except step 2's harm row, which takes out the arm it names and leaves the other arm to the rows that follow; in steps 3 to 5 every line that applies is read.

The four words that read one arm against another are defined by one table, read top to bottom: the first row that fits gives the word. N is net solid tasks (won minus lost), W the tasks won, L the tasks lost, M = W + L the tasks moved against A, and M′ the tasks moved between A and A′, taken from the version of step 0 that decides, the last one after any rescoring.

| Word | Condition |
|---|---|
| *Clearly better* | N ≥ 5 and L ≤ 1 |
| *A clearly better* (the arm is worse) | N ≤ −5 and W ≤ 1 |
| *No gain* | −4 ≤ N ≤ 1, and M < 6 or M ≤ M′ |
| *Unclear* | every other case |

*Unclear* therefore holds, by construction: a net of 2 to 4 at any M; a net of 5 or more with 2 or more lost; a net of −5 or worse with 2 or more won; and a net of −4 to 1 with M ≥ 6 and M > M′. The rows are exclusive: `registration-draft/check_partition.py` goes through all 2,601 combinations of W, L and M′ over the 16 tasks and finds none where two of the first three rows both apply. When an arm X is read against an arm R that is not A (C* against C, or C against B), R takes A's place in N, W, L, M and the second word, and M′ stays the tasks moved between A and A′.

Three words, defined once for all that follows. *Loaded*, or *loaded by default*: given to phase agents and platform agents by default in real work, in that arm's form: B as the whole file in view, C as the look-up tool offered. *Held back*: not acted on, and reported with its reason, until a person or a later round explains it; no "what we do" of any row is acted on until that explanation is written and agreed. One hold is not ended by an explanation: the one in step 4 for a round in which A holds fewer than 2 of the controls, which ends only as step 4 says. While a result is held back, whatever was in use before the round stays in use, unchanged: the round itself adds nothing and removes nothing. A result held back still keeps out an arm that did harm: holding back must never be a way to keep a harmful arm loaded. *Weak*: reported, used only to keep an arm out, refuting nothing, and counting towards nothing else.

**The rule will miss some results where the vocabulary has no effect.** The share depends on how many tasks A′ moves, so it is known only after the round, from step 0's own A′ against A; the trial runs cannot give it, because whether a task moved depends on its being solid in all three runs of an arm, and they are one run of each task.

**Step 0. How large is the noise?** Read A′ against A first, by the same rule, before any other arm is opened. *Opened* means a score seen, not a reply read blind. If A′ "wins" or "loses" by 3 or more tasks, the line of 5 is too low for this model's run-to-run noise: the round is reported as unable to tell, and the line is set again before another round. A round that step 0 ends refutes no hypothesis and supports none, H0 included. What follows from it is only that an arm showing harm is not loaded. Only step 4 is read in such a round, and only to keep an arm out: an arm that loses 2 or more controls, or that A beats clearly, is not loaded, its hypothesis reads inconclusive, and the controls are run again. A′ is read by tasks moved as well as by net: if 6 or more tasks moved between A and A′, the "unclear" line of 6 is inside the noise too. The round then goes on, and *no gain* and *unclear* are read as defined above, with the number of tasks moved between A and A′.

**Step 1. Can the test tell?**
- Arm A is solid on 10 or more of the 16: the verdict is **cannot tell**, not "no gain". An arm is clearly better only with 5 net tasks won, so arm A must leave at least 5 unsolved; we ask for more room than the bare 5, so that one clear win is not the only result the test could show. With A solid on 9 there are 5 ways for an arm to be clearly better, on 10 there are 3, on 11 one, on 12 none; the reading stops at 10. Nothing is proven about harder work. New entries wait until someone brings real tasks that this model fails.
- No arm is solid on more than 3 (A′ is not an arm for this line): the tasks are too hard or badly written. Repair them and run again.

When step 1 ends the reading, H1, H2 and H3 read inconclusive ("cannot tell"), whatever word the arm shows, because the test could not tell; only *A clearly better* still refutes, and only for the arm that shows it. Harm here takes in both the 16 tasks (*A clearly better*) and the controls, because step 4 is always read: either keeps the arm out. Towards shrinking the work, only *A clearly better* counts, and only when both B and C show it (step 4). Otherwise the round counts towards nothing: not as a "no gain", and not as an "unclear" for "unclear twice". Harm by C* keeps C* out and refutes H3 (on the controls alone it refutes H0-C*, as step 4 says, and not H3), and arm D is not run. It does not count towards shrinking the work, because shrinking concerns B and C, the arms that could be loaded.

**Step 2. Does the vocabulary help, and in which form?**

| Result | What it means | What we do |
|---|---|---|
| An arm that A beats clearly (it reads *A clearly better*) | That arm does harm on these tasks | It is not loaded by default, whatever the other rows say. If A beats both clearly, neither is loaded, at once. One round is enough for harm, unlike "no gain", because on harm we err to the safe side. This harm, on the 16 tasks, counts at least as much as a "no gain" towards shrinking the work, but it does not shrink the work at once; harm on the controls never counts towards it (step 4). If A beats both clearly, the round counts as one "no gain": a second round on at least 16 different tasks follows, as for "no gain", and if both arms again show *A clearly better* or *no gain*, in any mix, the work shrinks as the row "Both show no gain" says. The other arm is read by the remaining rows as if alone; if it shows *no gain*, the round reads "Both show no gain". This row covers B and C only: C* is a measuring arm and is never a candidate for loading, and its harm is written in step 3 (b) |
| B is clearly better than A, C is not | The vocabulary earns its place as it is, and has to be in view | Keep the whole file in front of the AI agent. Read C's log to see whether entries were missed |
| C is clearly better than A, B is not | Only entries on demand earn their place | Stop loading the whole file. Build the look-up |
| Both are, and neither is clearly better than the other | It helps, and it need not all be in view | On demand, because its cost stays level as the vocabulary grows |
| Both are, and B is clearly better than C | It has to be in view | Keep the whole file, and keep it short |
| Both are, and C is clearly better than B | The vocabulary helps, and it need not be in view | On demand, and stop loading the whole file |
| Both show no gain | The vocabulary did not help on these tasks | **One "no gain" does not shrink the work.** Run a second round on at least 16 different tasks. Only when "no gain" is found twice, on different tasks, does the work shrink: write no new entries or book sections for AI agents, keep the entries that code or a check depends on and those people ask for, and hold the 222 proposed entries |
| Anything else | Unclear | One more round with at least 16 new tasks and the same rule. No new entries meanwhile. Unclear twice counts as one "no gain" |

**Step 3. Do entries help once found?** It is read in the order (a), (b), (c), (d).
- (a) The ceiling. If C is solid on 12 or more, there was no room to show the look-up's part: the lines in (c) are not read. Part (b) is still read.
- (b) First C* against A, which says whether entries help when in hand.
  - C* reads *A clearly better*: handing over the entries did harm. This counts against the on-demand forms as *no gain* does, and more: (c) is not read, arm D is not run, C* is not loaded by default, and the hold-back line below applies as for *no gain*.
  - C* clearly better than A: they do, unless the second reading below takes it away.
  - C* no better than A, which means *no gain* as defined above: the entries do not help even when they are in hand. This counts against the on-demand forms only (C and D), never against B, and arm D is not run. It is not one of the two "no gain" rounds that shrink the work, unless step 2 itself says that both show no gain.
  - If B or C is clearly better than A while C* shows no gain or reads *A clearly better*, the whole file or the look-up helps and the same entries in hand do not, so something other than meaning is at work, such as more text. Finding entries cannot help when having them does not. The result is then held back until that is explained.
  - C* *unclear* against A, as defined above: step 3 is unclear and changes nothing, and (c) is not read.
- (c) Only if C* is clearly better than A, C* against C.
  - C* clearly better than C: the entries work, and finding them is the problem. Improve the look-up before writing more entries.
  - C not clearly better than A, and C* not clearly better than C, and C not clearly better than C*, and C* against C has a net of 2 or more: finding the entries is probably the problem, but it is not shown: write it down as a lead, and read C's log for look-ups that missed. Nothing is acted on; "improve the look-up" follows from the first line of (c) alone.
  - C not clearly better than A, and C* not clearly better than C, and C not clearly better than C*, and C* against C has a net of less than 2: step 3 changes nothing; write it down as a lead.
  - C clearly better than A, and neither C nor C* clearly better than the other: entries help and the look-up finds them; step 3 changes nothing.
  - C clearly better than C*: step 3 changes nothing; write it down as a lead about the handed-over text.
- (d) If C* is not clearly better than A, C* against C is not read. A C* far above a C that is below A, which means C* clearly better than C and A clearly better than C, says the look-up did harm. Write it down as a lead, not a reading.

C* is read twice: on all 16 vocabulary tasks, and without the tasks whose answer is an entry's name (N1, N3 and C1 at least; the sheets can mark them). The reading on all 16 decides, and the smaller set, the tasks left when the marked tasks are taken out, can only take a win away; only *clearly better* is read on it. If C* wins only with them, it has been given answers, not entries. To win means here to be clearly better than A. On the smaller set the line stays 5 net with at most 1 lost; it is not scaled down. If C* is clearly better than A on all 16 and not without the marked tasks, the lines of step 3 on C* are not read as "entries help". Neither part (c) of this step nor step 5 is then read for C*. H3 is then inconclusive. If C* is clearly better than A only on the smaller set, nothing follows: write it down as a lead.

Arm D, the new entry form, is run only after C* has shown that entries help when found, so only when C* is clearly better than A, and clearly better than A on the smaller set too. A, C and D are then run on the same days, and "D clearly better than C" is the line for using the new form.

**Step 4. Did it do harm?** This is hypothesis H0. It is read even when step 1 ends the reading, because harm does not need the test to see gains. It is read when step 0 ends the round as well, and is then reported as weak, because the noise on the controls is not measured. "Loses" means controls lost, not net, and "holds" means solid. If an arm loses 2 or more of the 4 controls that A holds, H0 is refuted for that arm (a round that step 0 ended refutes nothing: see step 0), and it is not loaded by default, whatever step 2 said. If A holds fewer than 2 of the 4 controls, H0 cannot be tested that round and reads inconclusive for every arm: the controls could not tell. (That is 5 of the 16 possible states of which controls A holds: a count of states, not a chance.) Such a round clears no arm: clearing waits for a round in which A holds at least 2. No arm is loaded on that round's result either, whatever any other line says: an arm that is clearly better than A is held back until a round in which A holds at least 2 of the controls and step 4 finds no harm by it, because on harm we err to the safe side. Only that later round ends this hold: an explanation cannot, because only controls that A holds can test H0. If C* is clearly better than A in such a round, its reading in step 3 stands, because it says whether entries help and not what is loaded, and nothing of it is held, because C* is never loaded; what it implies for C waits with the hold, and arm D is not run on that round, because its check for harm was empty. The controls are then faulty, and are repaired or replaced before the next round, as step 1's second line says of tasks. Harm reported as weak still means not loaded by default, and the controls are run again. Here and in step 0 that means in the next whole round, with no separate run of the controls alone. On harm we err to the safe side. On the 16 vocabulary tasks, *A clearly better* refutes that arm's hypothesis, H1, H2 or H3 (a round that step 0 ended refutes nothing: see step 0), and the arm is not loaded by default, whatever any other line says. That it is not loaded holds even when step 0 or step 1 ends the reading, as it does for harm on the controls. When step 0 ended the round, the harm is reported as weak, because the noise was too large to trust the line, and the arm still is not loaded until a later round clears it. When step 1 ended the reading because A was already solid on 10 or more, it is not weak: an arm that loses tasks A holds solidly has plainly done harm, and its hypothesis is refuted. Towards shrinking the work, only one kind of harm counts, *A clearly better* on the 16 vocabulary tasks: when step 1 ended the reading it counts if both B and C show it, when step 0 ended the round it never counts, and in any other round step 2's first row says how it counts. Harm on the controls never counts towards shrinking the work, in any round: beside what it says about H0, it keeps that arm out and nothing more, because shrinking answers whether meaning helps on the vocabulary tasks, while harm on the controls says that the arm's form does damage (more text, more turns). An arm kept out for harm is cleared only by a later round on at least 16 different tasks that neither step 0 nor step 1 ends, in which A holds at least 2 of the controls, A is not clearly better than that arm, and that arm loses none of the controls that A holds. Exactly 1 control lost leaves H0 inconclusive and the arm still kept out. An arm kept out for harm on the controls only is cleared like any other. An arm kept out for harm runs in every later round, because otherwise it could never be cleared. Clearing restores the arm to the rows of step 2 for that round and nothing more: only a row that says to load it loads it, and the rows "Both show no gain" and "Anything else" load nothing. If an arm gains 2 or more controls, something other than meaning is at work, such as more text or more turns. The result is then held back until that is explained.

**Step 5. Does the answer differ by kind of task?** It is read separately for each arm that step 2 found clearly better, and for C* too when it is clearly better than A. The gain is split into stated and reasoned tasks. Each line of step 5 is read: the first two split the net gain by kind, and the third is read in addition, always.
- At least 2 of the net gain come from reasoned tasks: we may say it helps an AI agent understand and apply, on this evidence.
- Reasoned tasks give at most 1 of the net gain: the vocabulary works as a list of house names and rules. That justifies short entries on demand. It does not justify explanations, analogies or books.
- One kind gains on every task and another loses: write it down as a lead, and test that kind alone with 16 new tasks before treating it differently.

**Accuracy decides, and effort breaks ties.** The protocol already puts reliability before speed. Effort is used only between arms that accuracy cannot separate. If an arm is clearly better and also uses more than three times arm A's tokens, the owner is shown both numbers and decides.

## 7. What could mislead, and what the design does

| Risk | What the design does | What remains |
|---|---|---|
| The tasks were written by someone who knows the vocabulary (I read the glossary first) | Tasks come from dated events, not from entries. Tags were fixed before the runs. Controls include one where the glossary could mislead (X4). A case where a word has one sense only is among the chosen tasks, outside the count. Two platform agents who did not write them confirmed them. The 7 reasoned tasks were drawn at random with a stated seed and written by someone who did not write the glossary | The 9 stated tasks still lean towards words we had already noticed. The 3 chosen tasks were picked for a purpose, which is why they are reported apart |
| Two identical arms differ by chance | A′ is read against A before anything else (step 0) | One repeat gives one sample of the noise, not its range |
| A poor C can mean the entry did not help, or was never opened | C* hands the entries over | The distractors are chosen by the share of words two entries have in common, which is a rule of ours |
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

These are estimates from text length, not measurements. **The cost range in this section is not to be quoted.** It assumes pages of about 3,500 tokens, and the pages as written average about 830. The 23 trial runs measure the tokens before any figure is relied on.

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

This changes how a result would be read, and not H2, which is about accuracy only. If arm C reads about half of what arm B reads, choosing on demand is cheaper today as well as later. One risk grows with it: a C that reads less may also find less, which is what C\* is there to show.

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
