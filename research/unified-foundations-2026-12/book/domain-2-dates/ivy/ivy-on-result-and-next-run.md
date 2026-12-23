<!-- vocab-lint: ignore-file (research note) -->

# Ivy on Zoe's reading of domain 2, and on the generated run

By Ivy, answering Zoe's item 2503. My own score is in `ivy/scoring.md`. It agrees with Zoe's counts: 29 of 30, and 12 of 12 noted.

## Attack on the reading

1. **"Added the check" overstates the check.** The library comparison found no lost case in 41 readings. A check that had nothing to catch has shown that it runs, not that it adds anything. Write "added a check, which found nothing to catch here".
2. **On listing readings, the control did better than the pipeline, not the same.** It named readings the pipeline lacks on six phrases, plus 17 with a 1 January holiday and 5 with 1 March. The fair line is: "the control found more readings; the pipeline gave dates for each of the readings it found".
3. **Declining on 17 is an abstention, and it has a cost.** A downstream user gets no dates from 17b. Stated assumptions on both sides are a tie in honesty. For usefulness the control is ahead.
4. **Agreement is not correctness.** The three control readers are three draws from one model. On 25 and 26 they agreed with each other and against me. Nothing in domain 2 says which reading a writer meant. "29 of 30 equal" measures agreement only.
5. **The two arms were confounded.** The pipeline arm was one author with the forms, the research context and unlimited time. The control was fresh readers with a bare list. Any difference could come from the forms, the effort or the author. The generated run must separate these, or it will mislead in the same way.

## The generated run: what would make it unable to mislead

**A. The truth must not be a hidden choice.**
- "Known by construction" only holds where the phrase has one reading under conventions both arms are told.
- Otherwise the generator's own choice gets scored as the reader's error. Domain 2 shows readers disagree exactly there.
- So: give both arms the same one-page convention sheet (week starts Monday; "from X" includes X; holidays = a given list or none).
- Generate two classes, and fix their sizes beforehand:
  - **U (unambiguous under the sheet).** Here silent errors are scored.
  - **A (ambiguous by construction).** The generator emits every reading. Here the score is whether the reader flagged the phrase, never "error".
- Test for U before the run: a fresh reader with the sheet and no other context flags a sample of U. Any phrase whose flagged alternative the generator can produce moves to A.

**B. Truth, pipeline and check must not share code.**
- The intended dates must come from code that neither arm wrote or saw.
- That code must also not be the library the pipeline checks against. Otherwise a shared bug counts as "right" twice.
- Hugo is the pipeline arm in domain 2, so **he should not also write the generator**. If he builds it, a fresh session with the forms should run the pipeline arm.
- I can write the generator, with plain `datetime` as in my v1 expected dates, if Zoe wants. I would then not take part in either arm.

**C. The arms must differ only by the foundations.**
- Same model, same tools (code allowed in all), same token or time budget, same phrase order. Fresh readers in every arm, at least 3 per arm.
- **Add a third arm: control plus one plain instruction:** "list every reading you see, check your dates with a second method, and say what is missing". It gets no forms.
- If that arm matches the pipeline, the gain comes from the instruction, not the foundations. Without this arm, a pipeline win would mislead us.

**D. Seal everything before anyone answers.**
- In order:
  1. Seal by hash the generator rules, the truth, the convention sheet and the scoring script.
  2. Save the arms' outputs.
  3. Only then open the truth.
- The phrases must carry no template names. No arm sees the generator's files.

**E. Define a flag so it cannot be gamed.**
- A flag counts only if it is on that phrase and names the part in doubt. A blanket caveat counts as no flag.
- Report the **false-flag rate** (flags on phrases answered correctly in U) next to the silent-error rate. Otherwise "flag everything" wins.
- Classify each error by script against the generator's known variants: misreading (equals another reading or a known off-by-one) or miscomputing (equals none). The foundations claim to help with the first.

**F. Size.**
- U: 300 phrases, 100 at each chain length (1, 2, 3 steps).
- A: 60 phrases.
- The difficulty mix and the sizes are fixed beforehand.

## The line, fixed beforehand

Unit: a (reader, phrase) pair in U. **Silent error:** the dates differ from the truth and the phrase has no valid flag. Compare the pipeline arm with the instruction arm (C), and also with the bare control.

There are three outcomes, and each is declared before the run:

- **Added something:** all four hold.
  1. The pipeline's silent-error rate is at most **half** the comparison arm's.
  2. It is lower by at least **3 percentage points**.
  3. One-sided exact sign test on phrases where the arms disagree, **p < 0.05**.
  4. The pipeline's false-flag rate is no more than the comparison arm's **plus 10 points**.
- **Did not add:** the upper end of the 95% interval for the difference in silent-error rate is **below 2 points**.
- **Inconclusive:** anything else. This includes the case where the comparison arm's silent-error rate is under **3%**, because then the test has no room to show a difference. If that happens, raise the difficulty and rerun. Do not report a null.

Report the result separately for 1, 2 and 3 steps. The foundations' claim is about chains, so a win at 3 steps alone is a result in its own right, and the sign test is applied there too.

If the arms run on OpenRouter, check the cost first with `ob spend show --estimate`. An estimate is about 2,000 answers (360 phrases × 3 readers × 2 to 3 arms).
