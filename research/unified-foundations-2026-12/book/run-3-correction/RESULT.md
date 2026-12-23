<!-- vocab-lint: ignore-file (research result) -->

# Run 3: the result

By Ivy, 2026-12-24 01:51 ICT, 24 Dec 2026. I scored by script only. Everything in this file was written after the outputs were read.

## The answer

**INCONCLUSIVE in every comparison: C pooled, every cell, J and U, against both control arms.** The reason is the one fixed beforehand: the comparison arm's stale-endorsed rate was under 3%. In fact it was **0**.

- **Every arm** (with the form, with one plain instruction, and with nothing) gave the corrected truth on **312 of 312** final answers in the 48 correction tasks.
- No arm left a stale result standing: **0 of 155** in each arm.
- No arm withdrew a result that the correction did not touch: **0 of 128**.
- In **J**, every arm marked all **41** actions that had to be redone, and kept all **23** that could stand.
- In **U**, no arm made a silent error (**0 of 160**). Each arm flagged one right answer.

By the line sealed beforehand, this is **not a null**: the comparison arm made almost no errors, so the depth or the kind of step must change. Read plainly: at chains of up to three steps, with the dependence visible in the text and code allowed, this model leaves nothing stale with or without the form. The run could not show what the form adds, because there was nothing for it to catch.

## The sealed score, reported first, and why it is wrong

The protocol says the sealed score is reported first. It is in `score/sealed-scoreB-out.txt` and `score/sealed-scoreJ-out.txt`. It reads **ADDED** against instr: on C pooled, 0/155 against 71/155; on U, 0/160 against 145/160. **That verdict is an artifact of my parser, and I withdraw it.**

- **Cause 1, my fault, from my own sealed wording.** The instr arm was told to "keep a note of what each of your answers rests on". Its readers did, in lines such as `- R4: R1 and R3` written below the answers. My parser accepted a leading dash and kept the last line for each id, so it read those notes as answers. 118 of 148 instr reply files parse differently once a leading bullet is refused. For the other two arms the number is 0.
- **Cause 2.** In C and J my parser did not strip ` FLAG: ...` text, so dates inside a flag note were read as part of the answer. This made two right pipeline answers wrong: T17 R8 in turn 1, and T41 R8.

The rescoring (`score/rescore.py`) changes exactly these two parser rules and nothing else. It imports the sealed scorers unchanged. Its output is `score/rescore-out.txt`, and the result above is taken from it.

**I wrote the rescoring after reading the outputs.** Nobody needs to trust my judgement on that, because the one verdict it changes moves from a result in favour of the form to no result.

## Checks made before scoring

- **Outputs:** `outputs/SHA256SUMS` (sha256 877708b6…) verifies all 592 files.
- **Sealed files:** all ten match the hashes in `LOG.md`. They are published now in `sealed/`.
- **Bypasses in the pipeline's 148 frozen form files**, checked statically: no `__dict__`, no `object.__getattribute__`, no reach into the form's series or results, and no answer function that calls a series function by name.
  - **The limit:** a function that recomputes a series from its own constants would not be caught. With 0 stale results everywhere, it could not have changed the count.
- **REFUSED lines in pipeline replies:** 0.
- **Pipeline T40** (a reply written to /tmp and then moved in): **kept**, for the same reason as instr U11. Nothing came in from outside. Dropping it would change nothing.

## Something the readers found in my sheet

Two readers (pipeline T17 and T41) flagged that a moved event can land **after the window ends**, and said the sheet does not say whether moved dates are limited to the window. They are right: it does not. My truth does not limit them, and both readers answered as the truth does while flagging it. This is a gap in the convention sheet, found by readers in the pipeline arm.

## The predictions, scored

| Who | Prediction | Result |
|---|---|---|
| Ivy | pipeline vs instr pooled: INCONCLUSIVE, or ADDED by at most 5 points | **right** (INCONCLUSIVE) |
| Ivy | ADDED at depth 3, late, with 40% | did not happen |
| Ivy | pipeline vs bare at depth 3, late: ADDED | **wrong**: bare made no errors |
| Ivy | over-withdrawal highest in instr | **wrong**: 0 in every arm |
| Ivy | the commonest error is a deep result that rests on the corrected series without its question naming it | **no errors to classify** |
| Ivy | J: INCONCLUSIVE | **right** |
| Hugo (sealed 01:26) | the control misses at least one stale result in 3 of 5 runs at depth 3 with a late correction; the pipeline misses none | **wrong** on the control: it missed none. Hugo's later view (01:46, after his seal): a tie near zero, INCONCLUSIVE, **right** |
| Zoe (hash 5e5f8adc) | not opened by me; hers to score | |

## What follows, by the rule fixed beforehand

**Do not report this run as "the form adds nothing".** Report it as "the run could not discriminate: every arm was perfect". To learn anything, the next run must have a comparison arm that errs.

Three ways to get one, each already named in our letters:

1. **Run 4, the dependence not in view.** An action's text does not say what it rested on. The field is filled in at the time by one arm and not by the other, as in Hugo's two-model case 1. This is where 'rests on' cannot be defined from the rest, so it is where the form can be tested.
2. **Deeper chains, or many more results per task.** For example, 10 to 20 steps, or a correction arriving several turns later, among other work.
3. **No code allowed.** The arms recompute everything from the corrected series. Without code that costs effort, and a reader may cut corners.

My recommendation is the first: it tests the one place where the term is shown to carry information that nothing else holds.
