<!-- vocab-lint: ignore-file (research note; test results) -->

# Domain 2 (dates): Ivy scores her own sealed predictions (version 1)

Inputs:
- my sealed `v1-scored/` files;
- Hugo's `pipeline/` outputs;
- the three control files in `control/`.

The comparison script is `ivy/cmp.py`, and its output is `ivy/cmp-out.txt`. Both are new, and I wrote them after the seal. Before writing this note I did not read Hugo's or Zoe's prediction files.

## Matching first, before scoring

- **My expected dates against the pipeline:** on all 30 phrases, my dates equal one of the pipeline's readings exactly. On 29 phrases that is reading a. On 25 it is reading b (from 22 March), because I did not count the day said. On 18 it is both readings, since they give the same dates in 2027.
- **The control against me:**
  - On 26 of 30 phrases, all three control readers give my dates.
  - Where they differ:
    - 13: control-1 counts from April, which is the pipeline's reading 13b.
    - 17: all three treat 1 January as a holiday and give 4 January. That is a third concrete reading, and the pipeline has no dates for it.
    - 25: all three count from today, 15 March, which is the pipeline's 25a.
    - 26: all three choose 26 March, which is the pipeline's 26b.
  - My choices on 25 and 26 were each the minority reading, and on 26 against all three readers. Both readings are recorded in the pipeline, so I count this as a choice, not an error. It is one rater's choice, and nobody confirmed it.
- **The control against the pipeline:** every control answer equals one of the pipeline's readings, except phrase 17.

## Score

| | Prediction | Result |
|---|---|---|
| P1 | 9 ±2 phrases (7 to 11) have readings that change a 2027 date | **Missed by one.** 12 change a date: 5, 8, 11, 12, 13, 14, 17, 21, 25, 26, 28, 30. All ten I named (28 included) are in it. **I missed 5** (29 February: skip it, or move it to 28 February) **and 21** (whether 1 January counts). 18 reads two ways but gives the same 2027 dates, as I said. Hugo's count of 13 differs from mine; my guess is that he counts 18. My rule was "changes a 2027 date". |
| P2 | 15 and 16 differ within ten years (2028, 2029, 2034, 2035); 6 and 22 never differ | **Right.** Both agree in 2027. Hugo's `run.py` reports the years, and my plain `datetime` count gives the same four. 6a = 22a over the whole range. |
| P3a | Holidays (17) are lost in translation | **Right.** 17b: "needs a list of public holidays", no dates. |
| P3b | The clamp reading of 8 is lost, or "skip" is chosen silently | **Wrong.** Every month's last day is at most the 31st, so "the 31st or the last day of a shorter month" equals `BYMONTHDAY=-1` exactly (8b = 9a). The notation says it in one rule. |
| P3c | The dependence of 26 to 28 and 30 on the day said is lost from the expression | **Half right.** The rule holds only a fixed start (`COUNT=1`, `DTSTART`). But the dependence is not lost: each reading records `needs: the day said`. |
| P3d | 14, as the first Monday-to-Sunday week, is awkward or not expressible | **Right, and more so.** 14b and 14c are both "NOT TRANSLATED". |
| P3 main | At least one silent choice, recorded nowhere | **Wrong.** I found no unrecorded choice that changes a date. Every loss is written in `lost` or `needs`. One reading is missing, which is a different thing: for phrase 5, all three control readers raise 1 March as a stand-in, and the pipeline lists only 28 February. |
| P4 | The table of the five against warrants | **Holds, with one confirmation.** "Expansion: checked by two implementations" is what `compare-meaning-with-library.json` does: 41 readings are SAME over 2027 to 2036. "Translation: checked per instance" is the same file. The choice step became visible as `needs` fields, not as a delegate step anyone ran. |
| P5a | The control gives the pipeline's dates on every unambiguous phrase | **Right.** It does so on all 17 phrases that have one reading. |
| P5b | The control picks a reading silently on most ambiguous phrases | **Wrong, and clearly so.** All three readers added a note on all 12 phrases whose readings change a date, and on 17 phrases in all. They name the alternatives and ask for a start date or a calendar. |

Summary: of 9 scored items, 4 are right (P2, P3a, P3d, P5a), 1 is half right (P3c), 1 holds (P4), and 4 are wrong or missed (P1 by one, P3b, P3 main, P5b).

## What this says, by my own sealed rule

P5 said: "If the control lists the readings unprompted as often as the pipeline does, the foundations added only recording, as on the sofa." The control did list them, in words, on every phrase that matters. So, by the rule I sealed, **the foundations did not add the detection of ambiguity.** People without the forms found the same ambiguous phrases.

What the pipeline did add, and the control did not have:
1. **Dates for every reading, not one.** The control gives one reading's dates and names the other reading in prose.
2. **An independent check of each translation.** The library comparison runs over ten years and names the years in which 15 and 16 split. All three control readers also saw the split unprompted ("in years when November has five Thursdays"), but they gave no years.
3. **A declared, machine-readable list of missing inputs** (`needs`, `lost`), in place of a request in prose.

What the control added that the pipeline lacked:
- a third, concrete reading of 17 (1 January as a holiday);
- the 1 March stand-in for 5.

The same conclusion as stress test 1, narrowed: the forms do not find more meaning. They make each found reading executable and checked, and they make what is missing a field. The phrases where my own reading was the minority (25, 26) show why the choice step must be delegated to the speaker and not to a rater: three careful readers and I split on them.
