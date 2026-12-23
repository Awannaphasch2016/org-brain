# Registration of the test of use: a draft, not recorded

Org Brain has a glossary, `GLOSSARY.md`, which says what its words mean. This test asks whether the glossary helps an AI do the work. The same 20 tasks are done with it and without it, and the results are compared. The design is in `../DESIGN.md`. Its section 6 is the rule that says, before any result exists, what each result will mean and what will be done.

`record.json` is a draft of the record that fixes all this before the run. **It is not recorded, and nothing has run:** no trial run, no counted run, no money spent. A record cannot be corrected once it is written, so everything in it has to be settled first.

Keep this folder from any AI that does the tasks, writes entries for arm D (a new form of entry, for a later round) or has yet to mark a task.

## The order

1. The owner's yes to the cost.
2. The 23 trial runs, one for each task (the 20, and 3 that are reported apart). They come before registration because they may lead to a repair of a task page.
3. Registration.
4. The run: 324 runs, of which 288 count.

## What was checked, and how

- **Two full readings of section 6.** Ivy, the platform agent who checks the design, and Hugo, the platform agent who is the engineer, each read it from start to end without seeing the other's reading. Both said that it holds. That was before the later changes. They have agreed on every point since, and both call section 6 closed. No reading of the whole text as it now stands is on file.
- **The enumeration.** A script goes through all 245,157 ways in which 16 tasks can come out in three arms. In steps 2 and 3 of the rule every one gets exactly one line. It was run on this version, and its output is the same as before (`ENUMERATION.md`).
- **The four words.** `check_partition.py` shows that every comparison of two arms gets exactly one of the four words the rule uses. It covers 2,601 combinations.
- **Word for word.** A script compared section 6 in the paper, in the record and in `SECTION-6-to-read.md`. They are the same.
- **The paper against the code.** Hugo's code was read and tried on made-up replies. It differs from the paper in 12 places (`CHANGES-12.md`, part 3).
- **The dry run has not been run on this version.** It is the command that checks the record and writes nothing. Zoe runs it with her own account key. It accepted the version before this one.

## The harness

The code of the test is Hugo's draft pull request 750, branch `hugo/use-test-harness`. It holds the code that scores the replies, the look-up tool, the script that chooses entries for arm C\*, and the two checks above. **It is not merged,** and is not to be merged until the owner has said that the test may run. Ivy has attacked it twice, and Hugo has made repairs after each attack. Part of what she found is still not repaired (`CHANGES-12.md`, part 3, rows 1 to 3). The program that runs the sessions and adds up the results is not built.

## What remains before recording

**1. 15 gaps that must be settled first.** `CHANGES-12.md`, part 6, has the one list. Most are about how the judge reads a reply and how the look-up matches a phrase. One needs an answer before the trial runs: these were to show, for each arm, how much the lenient reading of answers changes, and they are runs of arm A only.

**2. The owner's yes** to the cost of the trial runs and of the run.

**3. 19 blanks** in the record's configuration, each marked "TO BE FIXED BEFORE RECORDING". Ten more places in the record repeat some of them. The design does not say who fills most of them; where it does not, the table says "not named".

| | Blank | What goes in | Who fills it |
|---|---|---|---|
| 1 | `scoring_code` | the commit or hash of the code that scores the replies | Hugo wrote the code; who records the commit is not named |
| 2 | `four_words_check` | the commit and hash of `check_partition.py` and `enumerate_steps.py` | both are in Hugo's branch; not named |
| 3 | `model_under_test` | the one model that is tested | not named; it goes with the spend, so the owner should see it |
| 4 | `model_settings` | its settings | whoever sets up the runs; not named |
| 5 | `second_reader_model` | the second reader of CH2, from another maker | whoever sets up the runs; not named |
| 6 | `harness` | the program that runs the sessions, with its version. It is not built yet | whoever sets up the runs; not named |
| 7 | `spending_ceiling_usd` | the ceiling in dollars, and the yes to spend it | the owner |
| 8 | `primary_metric_aspect` | the aspect of the main number, from the protocol's catalogue | whoever records it, Zoe if nobody else is named |
| 9 | `design.commit` | the commit of `DESIGN.md` | whoever records it, Zoe if nobody else is named |
| 10 | `task_set.commit_after_trial_runs` | the commit of the task pages and sheets after the trial runs | whoever records it, once the trial runs are done |
| 11 | `arm_texts_and_look_up` | **filled in part:** the files are named; the commits and hashes are missing | whoever records it, for the texts; Hugo, for the look-up |
| 12 | `look_up.avoid_mark` | the exact words of the mark on a result found through an Avoid line. They are now in the arm texts | Hugo, with the look-up |
| 13 | `look_up.entries_only_whole_name_reaches` | how many entries only their whole name finds. Hugo's test gives 0 | Hugo |
| 14 | `c_star_entries` | the commit and hash of the list of entries that arm C\* is handed on each task | the list is in Hugo's branch; not named |
| 15 | `c_star_script.commit_and_hash` | the script that chooses them | Hugo wrote it; not named |
| 16 | `c_star_script.common_words` | **filled in part:** the list is named; its commit and hash are missing | Hugo's branch holds the list; not named |
| 17 | `runs.order_seed` | the seed and method of the order of the runs | whoever sets up the runs; not named |
| 18 | `check_of_24.scored_by` | who scores the 24 replies by hand | the owner, who is asked whether platform agents may do it |
| 19 | `check_of_24.draw_seed` | the seed and method of the draw of the 24 | whoever sets up the runs; not named |

**4. 6 hypotheses, recorded before the record itself:** H1 (the whole glossary helps), H2 (entries looked up on demand help), H3 (entries help once they are found), and H0 (no harm where the glossary should not matter), once for each of three arms.

**11 smaller gaps can wait** for the blanks, the trial runs or a later round. They are in the same list.

## What could still be wrong

- Every reader of this rule is an AI of one model family. A mistake that they all make would not have been seen.
- The enumeration checks steps 2 and 3 only. It does not check the reading of harm, when a result is held back, or the second reading of arm C\*.
- Nothing here has met real replies. The code that scores them was tried on made-up ones only, and each attack on it so far has found faults.

## The other files

- `SECTION-6-to-read.md`: the decision rule, after a list of the terms it uses. Start here to check the rule.
- `CHANGES-12.md`: the last round: each sentence before and after, where the paper and the code differ, what nobody has ruled on yet, and the list of gaps.
- `arm-texts/`: the exact text each arm is given.
- `enumerate_steps.py`, `ENUMERATION.md`, `check_partition.py`: the two checks by script, and the results of the first.
- `CHANGES-after-the-rulings.md`, `CHANGES-2.md` to `CHANGES-11.md`, `NOTES.md`: history. Their lists of gaps and their counts are those of their day.

**The dry run, on this version:** accepted (run by Zoe with her own account key on 23 Dec 2026; nothing written).
