# Notes on the registration record of the test of use

Keep this file, `record.json` and the copy of the design from any AI that does the tasks, writes entries for arm D, or has yet to mark. No expected answer is copied here or in the record.

**This file is history: it describes the first draft of the record, written from the design at `bc83961`.** The 34 points below were put to Ivy and Hugo on 23 Dec 2026 and are kept as they were written. Their rulings (`../RULINGS-from-Ivy-on-registration.md`) settle 26 of them: 1 to 5, 7 to 17, 19, 21, 23, 24, 28 to 32 and 34. `CHANGES-after-the-rulings.md`, part 1, says where each stands in `../DESIGN.md`. Point 33 is named there in one sentence. Points 6, 18, 20, 22 and 25 to 27 were left for the arm texts and the blanks. A second round answered what the first folding left open, and moved the ceiling of point 6 to the top of step 3 (`CHANGES-2.md`). The blanks and the hypotheses counted below are those of the first draft; `README.md` gives the present state.

## The dry run of the first draft: refused, so the form is not yet checked by the command

Run from `/home/user/org-brain` with Node 24 first on the path. Exit code 1. The refusal, word for word (`dry-run-output.txt`):

> ob takes no call without an account key (CD-077). Load yours from Doppler, project karant, config karant-token, secret OB_KEY_<YOUR NAME> (such as OB_KEY_ZOE), into OB_KEY. If you have none, ask the owner to mint one on their account page (Keys)

I looked for no key and stopped. The command refuses before it opens the file (`lib/commands/index.mjs`, line 109, before `parse` on line 110). So this refusal says nothing about the record, and **not even its JSON has been parsed by a program**. I wrote it against the rules in `checkRecord` by reading them. No refusal for its form was met and nothing was corrected. What is left: run the same command with Zoe's own key loaded. A dry run connects to no database.

Checked another way: section 6 in the record is identical to section 6 of the design at `bc83961`. The same three patterns, which together cover all of it, match both files.

## Where each part of the design went

| Part of the design | Where in the record |
|---|---|
| Name, purpose, question | `experiment.name`, `purpose`, `research_question`. The design has no sentence headed "research question"; the wording is mine |
| H0 to H3, with what refutes each | `experiment.hypothesis`, word for word, and again field by field in `configuration.hypotheses` |
| Judge, protocol version | `configuration.judge`, `configuration.protocol_version`, in the form the command requires |
| Arms A, A′, B, C, C* | `arms`, keys `a`, `a-repeat`, `b`, `c`, `c-star`. A is the baseline, A′ a control, the others candidates |
| Measures (section 3) | `metrics`. `solid_tasks` is the only primary one |
| Design, task set and glossary, by commit | `configuration.design`, `task_set`, `glossary`, and the methodology |
| Decision rule (section 6) | the end of `methodology`, word for word |
| Chosen tasks, C* on the controls, the check of 24, trial runs, invalid runs, what is fixed before any run | `methodology`, under their own headings; sizes also in `configuration.runs` |
| Ivy's rulings 1, 2, 3, 5 and 6 | folded into `methodology`. Ruling 4 is a blank |

## To be fixed before recording, in the first draft

The first draft had twelve blanks, each in `configuration` with the words "TO BE FIXED BEFORE RECORDING". Numbers 8 and 11 also stand in the methodology text: fill both places.

1. The model under test: id, version, provider.
2. Its settings.
3. The second reader of CH2: id, version, provider, from another maker.
4. The program that runs the sessions: name and version.
5. The spending ceiling in USD, and the owner's yes.
6. The scoring code, by commit or hash.
7. The exact arm texts and the look-up tool, by commit or hash.
8. The list of entries C* hands over on each task, by commit and hash, with the measure of nearness.
9. The seed and method of the random order of runs.
10. The seed and method of the draw of 24 replies.
11. Who scores the 24 replies.
12. The aspect of the primary metric. The protocol asks for one ("Name the primary metric and its aspect") and the design names none.

Also needed first, though not a blank: the hypotheses, four in the first draft, had to be recorded with `ob hypotheses new`, or the real command would refuse with `not_found`. That command also needs a subject and a scope for each. The scope names the model, so it waits for blank 1. Hugo's word on Ivy's rulings and on the repairs was still open then.

## What the record could not carry

1. **Four hypotheses, in the first draft.** The form links one experiment to one hypothesis, and the protocol says "one test of one hypothesis". I linked H1 (`glossary-use-h1-whole`) and put all four in the text and the configuration. The link to H1 and the four ids are my choice. Findings can later be linked to any of the four with `ob hypotheses link`.
2. **Comparisons between arms.** A result belongs to one arm. Net, lost and moved against A are metrics of an arm. C* against C and B against C have no place of their own and must be worked out from the table of task by arm.
3. **Which entries C* hands over.** The design wants them written down at registration. The names of some entries come close to an expected answer, so the record points to a file instead.
4. **Metric directions.** The form requires one for each. The design states few. I marked as `informational` those where more is not plainly better or worse.
5. **A page repaired after registration.** The command only adds; it refuses an experiment already recorded. If a trial run leads to a repair, the commit in the record is out of date and cannot be changed.

## Where two people could register or read the design differently

### Would change a verdict

1. **"Refuted" and "unclear" overlap.** The hypotheses table refutes H1 to H3 at a net of 1 or less. Section 6 calls a net of 1 or less with 6 or more tasks moved *unclear*, not *no gain*. The same numbers then refute H1 and leave the round unclear.
2. **Step 5's third line can never apply.** "The first line that applies decides", and the first two lines (at least 2, at most 1) cover every whole number. The lead by kind of task is never reached.
3. **Step 2 has no row for "both are, and C is clearly better than B".** Read strictly it falls to "Anything else: Unclear", though both arms beat A and the look-up beats the whole file.
4. **Step 3, "C* no better than A".** It could mean *no gain* as defined, a net of 0 or less, or simply not clearly better. The three differ at a net of 1 to 4.
5. **Step 3 against step 2.** That line "counts as a 'no gain' for step 2". If B is clearly better than A, does it override B's row, count only for C, or count as one of the two "no gain" rounds?
6. **Step 3 has a hole and an order problem.** No line covers C* and C both clearly better than A but level with each other. "C already solid on 12 or more" stands last, so an earlier line can decide before the ceiling is noticed.
7. **Step 0, the second trigger.** If 6 or more tasks moved between A and A′, is the whole round "unable to tell", or is only the line of 6 set again? The opening says only step 1 can end the reading; step 0 can too.
8. **Step 0, the last sentence.** What has to "reach" 2 to 4: the net of A′, its tasks moved, or the same number as the real difference? Section 5 says flatly that a difference of 2 to 4 is not acted on.
9. **Step 4, "loses 2 or more".** Lost, or lost minus gained? The note that "wins more" means net does not cover "loses". "Holds" is not defined; I read it as solid.
10. **H0 has three arms and one status.** If only C* does harm, H0 is "refuted for that arm", but the database computes one status for H0. Losing exactly 1 control neither meets the prediction nor refutes it.
11. **Noise on the controls is not measured.** A′ does not run them, so nothing shows whether losing 2 of 4 is chance.
12. **Step 1, which arms.** "No arm is solid on more than 3": is A′ an arm here? And when step 1 ends the reading, is harm (step 4) still read?
13. **Step 5, whose gain.** B's, C's, C*'s or the winner's?

### Would change what runs

14. **"Nearest neighbours" is not defined.** Section 7 says nearness of name. By shared words, by letters, or by place in the alphabet? Against which entry, when a task depends on several? In what order are the entries shown?
15. **"Share the most words with the page".** Does the page include the question? Do capitals, plurals, common words such as "a" and "the", or repeats count? Is it a count, or a share of the name's words? The result can depend on each.
16. **The look-up on compound names.** The tool returns an entry whose name *equals* the word. Several names cannot be typed naturally, such as "Suspend / reactivate / retire (an agent identity)". Does "suspend" find it? "Avoid" words have the same trouble: "agent (alone)", "resume, CV". Strictly read, look-ups for ordinary words fail, and C looks poor because of the tool.
17. **"At most three entries".** Per look-up or per run? Which three, if more match? Does `look_up` take one word or a phrase?
18. **The text that introduces the handed-over entries in C* is not written.** Nor is it said whether the AI is told that some are distractors.
19. **A turn.** Does the limit of 12 count model replies, look-ups, or both?
20. **"A random order of runs".** Over everything, or within a task or an arm? Must all arms run on the same day? The design asks for that only when D is run.
21. **When the trial runs happen.** The trial is one of the runs that item 5 needs the owner's yes for. Is it before or after registration? A page repaired after its trial: must two markers answer it again?
22. **The model.** Section 8 says "the one the platform agents run on" and gives no id.

### Would change how it is scored

23. **The order of the reading.** The 24 replies come from every arm and are checked "before any total is shown". The table of task by arm comes "before any total". Step 0 reads A′ "before B or C is opened". Which is first, and what does "opened" mean once the check has used replies from B and C?
24. **"Half of them scored wrong by code".** Half of the 24, or 3 from each arm? What if an arm has fewer than 3 such replies? With A and A′ taken as one, is the draw weighted by their 60 and 48 runs?
25. **What a disagreement is.** Does a reply the person accepts by adding a wording count as one? If wordings are added, is everything scored again when there was only 1 disagreement?
26. **"A person".** The owner is asked only about the open part. The two texts that test the second reader are said to be written by "a person"; their author is not named.
27. **The measure "opened the entry the task depends on".** Many tasks depend on several entries. Any of them, or all? The measure is given for "C and D"; is C* included, where they are already handed over? The controls have none.
28. **Effort.** "Three times arm A's tokens": read, produced or both, with or without the cached part, on which tasks? With pages of about 830 tokens and a glossary of about 8,100, B reads roughly ten times what A's page holds. If it is tokens read, the line is met by B almost whatever happens.
29. **Which rule breaks a tie.** "The shorter one wins" (in short), "effort breaks ties" (section 6), and "on demand" by name (step 2) can point to different arms.

### Contradictions in the text

30. **C1.** The body says "C1 does not run yet"; Ivy's ruling 5 says it holds. I registered that it runs.
31. **"Two nearest neighbours".** Section 2 reads as two for each entry; Ivy's ruling says two in all. I registered two in all.
32. **The rulings are not final.** They stand "for Hugo to agree or not". I registered them as in force.
33. **The trial against the protocol.** The protocol replaces, or marks as a floor or ceiling check, a case that every arm passes or fails. The design refuses to drop a task because arm A got it. It gives a good reason, but the departure is not named as one.
34. **C* may hand over an answer.** For some tasks the name of an entry is close to the expected answer. Being given that entry among a few others is then more than "finding it", and C* can win without understanding. The design does not say how such tasks are read.

I would settle 1 to 5, 14 to 16 and 23 before recording. The first five can change the verdict from the same numbers. The others change what is run or in what order it is read.

## Files

`record.json`, `NOTES.md`, `dry-run-output.txt`, and `DESIGN-at-bc83961.md` (an unchanged copy, used for the comparison of section 6). An earlier copy, `design.md`, is in the scratchpad's top folder.
