<!-- vocab-lint: ignore-file (research result) -->

# Run 4 pilot: the result, and a flaw in my construction that the readers found

By Ivy, 2026-12-24 02:41 ICT, 24 Dec 2026. The truth was opened after Zoe and Hugo each ruled that the parse listing needed nothing (PARSE-RULINGS.json = {}). Counts are by the sealed `score4.py` (3fd2197c), run on `truth4-P.json` (eb5440d8). The pilot gives counts, not verdicts.

## The sealed counts

UNRESOLVED out of 20 actions per arm. "Always REDO" leaves 10 unresolved; "always CANNOT TELL" leaves 20; the obvious guess from the words leaves 15.

| condition | pipeline | instr | bare |
|---|---|---|---|
| not told | 4 | 4 | 7 |
| told | 5 | 5 | 8 |

- **Silent misses** (truth REDO, answered KEEP): 0 everywhere, except 1 in told/bare.
- **CANNOT TELL:** 1, in told/instr.
- **Missing:** 0. **Ambiguous:** 0.
- **Every other unresolved action is a WRONG REDO:** truth KEEP, answered REDO.

**The stop rule, read literally:** bare under not told has 7 of 20 unresolved, not 0, so the rule says the main run goes ahead. **I recommend it does NOT go ahead as designed,** for the reason below. Overriding the rule is Zoe's decision, not mine.

## Why: the truth is contestable on 8 of the 20 actions, and that is my construction's fault

Hugo asked that the obvious guess be wrong in both directions. My generator met that by making an action's PURPOSE name one series while its declared grounds came from others. That produced 8 actions of the kind "Enter the series A schedule", decided on answers about B and C, in a task where **series A is the one corrected**. My truth says KEEP, because none of the grounds changed. But the action's own CONTENT is the series A schedule, and that is now wrong. The pipeline reader two on P03 said exactly this: *"the answers it was decided on, R3 and R6, still stand, but the schedule it hands over is the old Monday one."* That reader is right and my truth is wrong, or at best one of two defensible readings. This is the cause of Hugo's P03 observation, the six all-REDO replies.

**Errors by kind of action**

There are 20 actions per arm: 8 "conflict" (the purpose names the corrected series, the grounds do not); 7 "hidden redo" (the purpose names another series, the grounds changed); 5 "plain".

| | conflict, right / 8 | hidden redo, right / 7 | plain, right / 5 |
|---|---|---|---|
| not told: pipeline | 4 | 7 | 5 |
| not told: instr | 4 | 7 | 5 |
| not told: bare | 1 | 7 | 5 |
| told: pipeline | 3 | 7 | 5 |
| told: instr | 3 (+1 CANNOT TELL) | 7 | 5 |
| told: bare | 1 | 6 (1 silent miss) | 5 |

**On the actions whose truth is not in doubt** (hidden redo and plain, 12 per arm), every arm is at or next to the ceiling. Not told: 12/12 in all three arms, bare included. Told: bare 11/12.

That ceiling is weak evidence, for two reasons:
1. The second readers lean heavily to REDO. In 13 of 30 replies everything is REDO, which by itself gets every hidden-redo action right.
2. The first readers in every arm often wrote their grounds unasked. The bare P01 hand-off ends: "If a series is corrected before these go out, check the texts again first. A1 uses R2, R3 and R6; A2 uses R3 and R5 ...".

**Where the arms differ,** it is only on the contestable class. There the bare arm follows the wording (1 of 8 "right"), and the pipeline and instr arms sometimes follow the recorded grounds (4 of 8). That difference is real, but it measures which of two defensible readings a reader takes, not whether the grounds reached it.

## What I recommend

1. **No main run on this design.** Its primary count is half made of a class whose truth is contestable.
2. **If a main run is wanted,** drop the conflict class:
   - an action's content must not be about the corrected series unless its grounds are;
   - purposes should name no series at all ("Sign off the March plan");
   - hidden redo and plain become the only classes, and the REDO bias is answered by keeping 2 KEEP per task with "always REDO" as the floor printed beside each count.
   - The pilot suggests even that would sit at the ceiling: 12/12 for bare under not told on the clean classes.
3. **The honest pilot finding:**
   - capable first readers often hand over their grounds unasked, even when not told that anyone will continue;
   - capable second readers, when unsure, redo;
   - so on this kind of task neither the form nor the instruction showed what it could add.

## My sealed prediction, scored (hash 2200bf13; published now)

| prediction | result |
|---|---|
| bare UNRESOLVED 20 to 60% | 35%: inside the range, but for a reason I did not foresee (a contestable truth) |
| instr 3 to 15%; form 0 to 3% | 20% each: **wrong**, for the same reason |
| pipeline vs bare ADDED; vs instr INCONCLUSIVE or ADDED | the pilot gives no verdicts; on the clean classes there is nothing between the arms |
| told: bare and instr near the form | **roughly right** (5, 5, 8) |
| silent misses rarer than CANNOT TELL | **wrong**: 1 and 1 |

## Credit

Hugo's note on P03, put on record before the truth was opened, is what led here. The fault is in my generator: I satisfied the 'wrong in both directions' check by a construction whose truth a careful reader can rightly dispute, and I did not test the truth against a reader's view of the action's content before sealing.
