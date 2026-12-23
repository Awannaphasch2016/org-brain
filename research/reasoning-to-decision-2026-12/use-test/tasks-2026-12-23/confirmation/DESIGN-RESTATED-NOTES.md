# Notes on the restated design

**This file names expected answers and what tasks are for. Do not give it to a marker or to an AI agent that does the tasks.** It goes with `DESIGN.md` in this folder. The source was read at `2297870` of `research/reasoning-to-decision-2026-12`.

The set was checked against the `tag` field of the 23 sheets: 9 stated, 7 reasoned, 4 control, 3 chosen.

## (a) What changed

Section 6, the decision rule, is identical to the source (checked with `diff`).

| | Section | Place | Why |
|---|---|---|---|
| 1 | Top | status line | says the paper is restated; each page names its own commit |
| 2 | Top | warning line | answers are no longer in the file; the ban on giving it to those AI agents stays |
| 3 | History | whole section rewritten | short history, and the list of numbers taken from the 64-entry branch |
| 4 | In short | the test | 20 counted tasks, 3 chosen ones apart |
| 5 | In short | runs | 324 in all, 288 counted; 228 and 255 without C* |
| 6 | Before any run | opening line | items 1 and 3 are done |
| 7 | Before any run | item 1 | who confirmed |
| 8 | Before any run | item 3 | the draw is done |
| 9 | Before any run | new list after item 5 | what is open on item 1, from the confirmation record |
| 10 | Independence | table, row 1 | who wrote the pages, against who wrote the outlines |
| 11 | Independence | table, row 2 | how blind the markers were |
| 12 | Independence | closing sentence | the draw was done as asked |
| 13 | Hypotheses | scope | 20 counted tasks; the commit is named |
| 14 | 1 | tables of tasks | replaced by four tables for the 23 tasks; expected answers taken out |
| 15 | 1 | new part on the 3 chosen tasks | what carries each lost property; outside every threshold |
| 16 | 1 | Making the scoring sheet | states the confirmation rule as it was used; only C1 still needs a record; the needs of U1, U2 and W2 are gone |
| 17 | 2 | arm B row | 57 entries, 32,360 bytes, about 8,100 tokens |
| 18 | 2 | arm C row | 57 names |
| 19 | 2 | arm C* row | the entries come from the sheets' `depends_on` |
| 20 | 3 | main number | "right" replaced by "give the expected answer"; same measure |
| 21 | 3 | consistency | 20 counted tasks |
| 22 | 3 | "cannot tell" when it should | 3 runs of one chosen task, not 6 runs of U1 and U2 |
| 23 | 3 | "cannot tell" when it should not | 60 counted runs, not 54 |
| 24 | 3 | closing paragraph | one task, not two; the chosen tasks have their own table; the sheets settle a bare CANNOT TELL |
| 25 | 4 | second reader | CH2 only; where its questions and its two test texts are |
| 26 | 5 | sizes | recomputed, with the arithmetic |
| 27 | 5 | tasks of each kind | counted again; the drawn tasks have no kind |
| 28 | 7 | who wrote the tasks | S3 is gone; the chosen tasks are named as chosen |
| 29 | 7 | the judge's taste | CH2 for W1 and W2; "expected name" |
| 30 | 8 | arm rows B, C, C* | B computed again; C and C* marked to be measured again |
| 31 | 8 | totals of tokens | recomputed; note that the pages are shorter than assumed |
| 32 | 8 | cost on both models | recomputed |
| 33 | 8 | people's attention | 23 sheets, done |
| 34 | 8 | on-demand against whole file | marked to be measured again |
| 35 | 8 | first round and smallest version | 324 and 288; 228 and 255 |
| 36 | 9 | last sentence | U1 and U2 are not in the test |
| 37 | Least sure | item 3 | "The owner" for "He" |

Four choices of mine to look at:

- **Eight rows leave out names of glossary entries.** You asked for the entries in the tables, and also for no answer in the paper. For some tasks the name of the entry is the answer. The rule against answers was followed. The rows give the number of entries and point to the sheet. Left out:

| Task | Entries left out | Why |
|---|---|---|
| N1 | Pause / resume (a delegate agent); Stop switch (for delegate agents) | the first is the answer, the second is close to it |
| N3 | Request trace id; Eve trace id | they are the answer |
| C1 | Invalid experiment | it is the answer |
| R3 | Invalid experiment | it would give C1 away |
| S1 | Project team; Run crew; Phase agent; Subagent | two entries for one word answer the first question |
| R7, CH1 | Unknown | it is the answer in other words |
| R2 | Unknown | it would give R7 and CH1 away |

- **The paper does not say which chosen task carries two of the properties.** CH1 carries "the only expected reply is CANNOT TELL" (R6 and R7 come near it), and CH3 carries "one word, one sense". Saying so there would state their answers. The paper points to the field `restores` in the sheets.
- **The kind "Two senses" is now "One word, several texts"**, because the old name answers the first question of S1.
- **Earlier hints were taken out of the controls' reasons**: how the glossary could mislead on X4, and which word X3's guideline applies.

## (b) Counts

| Count | Arithmetic | Before | Now |
|---|---|---|---|
| Vocabulary tasks | 9 + 7 | 16 | 16, holds |
| Counted tasks | 16 + 4 | 20 | 20, holds |
| All tasks | 20 + 3 | 20 | 23 |
| Counted runs | 20 × 4 × 3 + 16 × 3 = 240 + 48 | 288 | 288, holds |
| Runs of the chosen tasks | 3 × 4 × 3 | none | 36 |
| All runs | 288 + 36 | 288 | **324** |
| Counted runs without C* | 20 × 3 × 3 + 48 | 228 | 228, holds |
| All runs without C* | 23 × 3 × 3 + 48 = 207 + 48 | 228 | 255 |
| Second-reader calls | 1 × 4 × 3 | 24 | **12**, and 2 to test the reader |
| Trial runs | 23 × 1 | 20 | 23 |
| All model calls | 324 + 23 + 14 | not given | 361 |
| Runs where CANNOT TELL is expected, per arm | 1 × 3 | 6 | 3 |
| Counted runs where it is not, per arm | 20 × 3 (A′: 16 × 3) | 54 | 60 (A′: 48) |
| Stated tasks by kind | N1 N2 N3; C1 C3; A1 A3; S1 S2 | 2 or 3 | 3, 2, 2, 2, holds |
| Entries handed over in C* | 48 named in the 16 sheets / 16 = 3, and 2 neighbours | about 5 | about 5, holds |
| Glossary | entries: lines `**Name**:`; bytes: `wc -c` on `git show 26d17de:GLOSSARY.md` | 64; 36,612 | 57; 32,360 |
| Glossary tokens | 32,360 / 4 = 8,090 | about 9,000 | about 8,100 |
| Arm B, tokens read per run | 3,500 + 8,090 = 11,590 | 13,000 | about 12,000 |
| Tokens read | 69 × 41,000 + 48 × 3,500 = 2,829,000 + 168,000 = 2,997,000 | about 2.7 million | about 3.0 million |
| Tokens produced | 324 × 1,000 to 2,000 | 0.25 to 0.5 million | 0.32 to 0.65 million |
| Cost at $5 and $25 per million | 15.0 + 8.1 = 23.1; 15.0 + 16.2 = 31.2 | $19 to $25 | about $23 to $31 |
| Cost on the phase agents' model | 324 × $0.0009 = $0.29 | well under $1 | well under $1, holds |

**The token estimate is probably far too high.** It keeps the 3,500 tokens a page of the first version. The 20 counted pages have 3,323 characters on average, about 830 tokens. With such pages arm B reads about 9,000 tokens a run (830 + 8,090), and arm C, at three turns, perhaps 4,000 to 5,000 (my rough estimate: page, first text and 57 names read three times, and a few entries of about 140 tokens). So "C reads about as much as B" probably no longer holds. The paper marks it to be measured again.

**Not measured:** the 222 proposed entries and the 397 sections come from the plan on the vocabulary branch. That plan (`docs/vocabulary-stage/TRANSITION-PLAN.md` at `86ddcae`, line 112) says 46 of the 222 are also among the 64 entries, so "64 plus 222" counts 46 words twice; it gives 240 different words.

## (c) Needs a decision

Left as written in the paper. All thresholds counted on 16 and on 4 still fit: the set has 16 vocabulary tasks and 4 controls.

1. **What arm C\* hands over on the 4 controls.** Their sheets name no entry, so there is nothing to hand over and no neighbour to choose. H0 says C* carries the most text. *Proposal:* hand over five entries on each control, picked by a fixed rule and written down at registration. The words "their two nearest neighbours" should also say whether that is two in all or two for each entry; the estimate of about five fits two in all.
2. **How the chosen tasks are run.** The paper did not say. I counted them in A, B, C and C*, three runs each, and not in A′. *Proposal:* keep that.
3. **What the check of 24 replies is drawn from.** "6 from each arm" makes 24 with four arms, but there are five with A′, and it does not say whether replies to chosen tasks can be drawn. *Proposal:* draw from the counted tasks, and take A and A′ as one arm, since their text is the same.
4. **Where the paper says "a person".** Section 4 has a person write the reader's two test texts, score the 24 replies and add accepted wordings; section 7 has a person's reading for leaks. The owner's ruling covers only the expected answers. The two texts exist and say "written by hand", not by whom. *Proposal:* ask the owner whether platform agents may do these too, or name the person.
5. **What replaces C1 if its records do not bear it out.** The rule says "replaced before registration" and not how. With 15 vocabulary tasks the test may still run (the floor is 14), but the lines were set for 16. *Proposal:* have the replacement written and confirmed like the others, so that the count stays 16.
6. **Repairs not marked again.** CH2's limit went from 80 to 100 words and "unpause" was struck from N1's accepted answers after the marking. The two fresh markers saw only N3, R6 and CH1. *Proposal:* Hugo and Ivy accept both in writing with the other repairs.

## (d) Ivy's nine amendments

| No. | Where it stands | Line |
|---|---|---|
| 1 | Step 1: solid on 10 or more of the 16 (more than 9) is "cannot tell" | 282 |
| 2 | "No gain" also needs fewer than 6 tasks moved | 277 |
| 3 | Step 5: reasoned tasks give at most 1 of the net gain | 308 |
| 4 | One "no gain" does not shrink the work; found twice, on different tasks; "unclear" twice counts as one | 293, 294 |
| 5 | A′, its size, and step 0 read first | 180, 255, 279 |
| 6 | Independence by axis; the random draw; a writer who did not write the glossary | 57, 61, 65 |
| 7 | C* in place of D; its readings; D waits | 179, 297, 299, 302 |
| 8 | H0, harm on the 4 controls, and step 4 | 76, 304 |
| 9 | The owner rules the entry form | 195, 387 |

## (e) No expected answer in the paper

- A script took all 52 lines of the expected answers from the 23 sheets. It searched the paper for each line with its label ("ACTION: ..."), and for each answer longer than three characters by itself. No answer was found against its task. Two kinds of hit remain: "CANNOT TELL", which is in the text every arm gets, in the measures, in step 1 and in the table of properties; and one chance match of letters in "setup: a wrong arm text".
- A second search looked for the words behind the answers, such as "pause", "trace_id", "workflow_runs", "contradict" and "invalid". "Invalid" stands only where the paper speaks of invalid runs or measurements.
- I read the four tables of tasks for hints. **What remains:** a careful reader can guess from the table of properties and the descriptions which chosen task expects CANNOT TELL and which has one sense. In C3, N2 and R2 the entries name some of the choices on the page. So the paper still must not go to a marker who has yet to answer.
- The first version, with the answers, is still in the history of the branch.
