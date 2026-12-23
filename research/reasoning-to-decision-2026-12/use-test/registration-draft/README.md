# Registration of the test of use: a draft, not recorded

Org Brain has a glossary, `GLOSSARY.md`, which says what its words mean. This test asks whether the glossary helps an AI do the work. The same 20 tasks are done with it and without it, and the results are compared. The design is in `../DESIGN.md`; its section 6 is the rule that says, before any result exists, what each result will mean and what will be done.

`record.json` is a draft of the record that fixes all this before the run. **It is not recorded, and nothing has run:** no trial run, no counted run, no money spent. A record cannot be corrected once it is written, so everything in it has to be settled first.

Keep this folder from any AI that does the tasks, writes entries for arm D (the new entry form, a later round) or has yet to mark a task.

## The order, as ruled

1. The owner's yes to the cost.
2. The 23 trial runs, one for each task (the 20, and 3 reported apart). They come before registration because they may lead to a repair of a task page.
3. Registration.
4. The run: 324 runs, of which 288 count.

## What was checked, and how

- **Two full readings.** Ivy, who checks the design, and Hugo, the engineer, each read section 6 from start to end without seeing the other's reading. Both said that it holds. That was before the last four rounds of changes, the first of which folded in what they asked for. They have answered every question in the rounds since, and they agree on all but one point (below). No reading of the whole text as it now stands is on file.
- **The enumeration.** A script goes through all 245,157 ways in which 16 tasks can come out in three arms. In steps 2 and 3 every one of them gets exactly one line of the rule. It was run on this version, and all its counts are the same as before (`ENUMERATION.md`).
- **The four words.** Another script, `check_partition.py`, shows that every comparison of two arms gets exactly one of the four words the rule uses. It covers 2,601 combinations.
- **The dry run.** The command that will write the record can first check it and write nothing. Zoe runs it with her own account key. It accepted the version before this one on 23 Dec 2026 (31 statements, nothing written). **It has not been run on this version, and must be run again,** because the text of the record has changed.
- **Word for word.** A script compared section 6 in the paper, in the record and in `SECTION-6-to-read.md`. They are the same.

## What remains before recording

**1. Nothing between Hugo and Ivy.** The last point was what happens when arm A, which has no glossary, gets fewer than 2 of the 4 control tasks right in all three runs, so that the test cannot show whether the glossary did harm. Ivy's line, which the text follows: no arm is loaded on that round's result; an arm that is clearly better than A is held back until a round in which A holds at least 2 controls and step 4 finds no harm by it; the controls are repaired first. Hugo had proposed to load the arm with a note in the report, and then agreed with her line.

**2. The owner's yes** to the cost of the trial runs and of the run.

**3. 20 blanks** in the record's configuration, each marked "TO BE FIXED BEFORE RECORDING". Ten more places in the record repeat some of them, so there are 30 places to fill in. The design does not say who fills most of them. Where it does not, the table says "not named".

| | Blank | What goes in | Who fills it |
|---|---|---|---|
| 1 | `scoring_code` | the commit or hash of the code that scores the replies | whoever writes the scoring code; not named |
| 2 | `four_words_check` | the commit and hash of `check_partition.py` and `enumerate_steps.py` | whoever commits them, with the scoring code; not named |
| 3 | `model_under_test` | the one model that is tested | not named; it goes with the spend, so the owner should see it |
| 4 | `model_settings` | its settings | whoever sets up the runs; not named |
| 5 | `second_reader_model` | the second reader of CH2, from another maker | whoever sets up the runs; not named |
| 6 | `harness` | the program that runs the sessions, with its version | whoever sets up the runs; not named |
| 7 | `spending_ceiling_usd` | the ceiling in dollars, and the yes to spend it | the owner |
| 8 | `primary_metric_aspect` | the aspect of the main number, from the protocol's catalogue | whoever records it, Zoe if nobody else is named |
| 9 | `design.commit` | the commit of `DESIGN.md` | whoever records it, Zoe if nobody else is named |
| 10 | `task_set.commit_after_trial_runs` | the commit of the task pages and sheets after the trial runs | whoever records it, once the trial runs are done |
| 11 | `task_set.answer_is_an_entry_name` | the full list of tasks whose answer is an entry's name | someone who may see the sheets; not named |
| 12 | `arm_texts_and_look_up` | the exact arm texts, and the look-up tool with its test | Hugo for the look-up, which he has said he can build; the arm texts are not named |
| 13 | `look_up.avoid_mark` | the exact words of the mark on a result found through an Avoid line | Hugo, with the look-up |
| 14 | `look_up.entries_only_whole_name_reaches` | how many entries only their whole name finds | Hugo, from the test of the look-up |
| 15 | `c_star_entries` | the list of entries that arm C\* is handed on each task | the script that chooses them; who runs it is not named |
| 16 | `c_star_script.commit_and_hash` | that script | whoever writes it; not named |
| 17 | `c_star_script.common_words` | its list of common words, which the look-up uses too | whoever writes the script; not named |
| 18 | `runs.order_seed` | the seed and method of the order of the runs | whoever sets up the runs; not named |
| 19 | `check_of_24.scored_by` | who scores the 24 replies by hand | the owner, who is asked whether platform agents may do it |
| 20 | `check_of_24.draw_seed` | the seed and method of the draw of the 24 | whoever sets up the runs; not named |

**4. 6 hypotheses, recorded before the record itself:** H1 (the whole glossary helps), H2 (entries looked up on demand help), H3 (entries help once they are found), and H0 (no harm where the glossary should not matter), once for each of three arms: H0-B, H0-C and H0-C\*.

**15 smaller gaps can wait** for the arm texts, the script, the blanks or a later round. `CHANGES-11.md`, part 5, has the one list of every gap. Its first, Hugo's yes, is now given. Gaps 2 to 4 come from that same point (what ends the hold, what is in use meanwhile, whether a winning C\* is held back too) and have been answered by Hugo and Ivy, who say the same on all three (the last section of `../RULINGS-from-Ivy-on-registration.md`). They are not yet in the paper: they go in at its next edit, when the blanks are filled.

## What could still be wrong

- Every reader of this rule is an AI of one model family. A mistake that they all make would not have been seen.
- The enumeration checks the comparison steps, 2 and 3. It does not check the reading of harm, what a round counts for, when a result is held back, the clearing of an arm that did harm, or the second reading of arm C\* on a smaller set of tasks.
- Nothing here has met real data. The first real replies may show a case that nobody thought of.

## The other files

- `SECTION-6-to-read.md`: the decision rule, after a list of the terms it uses. Start here to check the rule.
- `CHANGES-11.md`: the last round: each sentence before and after, and the list of gaps.
- `enumerate_steps.py`, `ENUMERATION.md`, `check_partition.py`: the two checks by script, and the full results of the first.
- `CHANGES-after-the-rulings.md`, `CHANGES-2.md` to `CHANGES-10.md`, `NOTES.md`: history. Their lists of gaps and their counts are those of their day.

**The dry run, on this version:** accepted (run by Zoe with her own account key on 23 Dec 2026; 31 statements, nothing written).

## Agreed since this account was written, and not yet folded into the paper or the record

They go in at the next edit, when Hugo's harness has been attacked by Ivy and the blanks are filled. All are in `../RULINGS-from-Ivy-on-registration.md`, last three sections.

1. What ends the hold when A held fewer than 2 controls: only the later round.
2. What is in use while a result is held back: whatever was in use before, unchanged.
3. A winning C\* in such a round: its reading in step 3 stands; nothing of it is held, since it is never loaded; what it implies for C waits with the hold, and arm D does not run on that round.
4. The five entries for each control are chosen by a seeded random draw over all 57 entries (seed 20261223, fixed before the result was looked at), not by a share of words, which favoured long entries. The neighbours for the 16 vocabulary tasks keep the share of words.
5. The one list of common words is Lucene's English stop set of 33 words, checked by Hugo against the published source.
6. A known property of arm C, to be written in the paper: a word matches any one word of an entry's name, so looking up "agent" returns three entries by the ranking and lists the three kinds of agent as other names.
7. The texts each arm is given are in `arm-texts/`, checked by Ivy and read by Hugo while building; the list for the second reading of C\* is N1, N2, N3, C1, C3, agreed by both.

8. **The judge reads simple answers leniently, and counts it.** Ivy's attack on the harness found that the scoring code marked many correct answers wrong for their form: a reason on the answer line, "(C)", "Option C", a table, another separator, "CANNOT TELL - reason". If one arm's text makes the model add remarks more often, accuracy would then differ by form and be read as an effect of the vocabulary. Agreed by Ivy and Hugo and built: where an answer is one letter, yes or no, or a number, the judge reads the value's first token leniently; where the words are the answer (N1 to N3) it stays strict; a value that starts with "cannot tell" is accepted; a line that names two answers stays wrong; every lenient reading is counted per arm as a form fault and reported. Section 4 of the paper does not say this yet. Zoe's addition, for the trial runs: score them both ways, strict and lenient, so the size of the difference per arm is seen before registration.

Hugo's harness is draft pull request 750, branch `hugo/use-test-harness` (scoring code, look-up tool, the draw and the neighbours, the two checks). Ivy has attacked it once and Hugo repaired what she found; and attacked the repair (23 Dec 2026). Her second attack found two faults that must be fixed before the harness counts: "ANSWER: not yes" scored right, the negation skipped; and a later answer line was not seen, so a model that changes its mind kept its first answer. Hugo has both, with a rule she proposed. She lets one hedge stand and asks that the paper say so: "ANSWER: Could be C" scores right as a form fault, since the answer given is C. Her rulings on the three small points, with which Hugo agrees: N1 keeps the sheet's pattern for the table name; an exact name in code ranks second in the look-up, right after the whole name; plurals stay as written, with one sentence in the paper beside the note on "agent". It is not merged and is not to be merged until the owner has said the test may run.
