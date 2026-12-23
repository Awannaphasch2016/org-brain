# Steps 2 and 3 of the decision rule, checked by going through every result

Keep this file from any AI that does the tasks, writes entries for arm D or has yet to mark. It holds no expected answer.

**In short.** Every one of the 245,157 results still gets exactly one line in step 3, and exactly one row for each arm in step 2. None gets no line, and none gets two. **All counts are the same as on the text before this one.** That was expected. What changed is what harm counts for, and what is done when A holds fewer than 2 controls. When a row or a line applies did not change.

These are the results on the text folded in `CHANGES-11.md`. Compared line by line, the output differs from the output before it in two places only, and neither is a count of results: a new second line, on four sentences that the script now looks up in the paper, and the heading of step 2.

**Do the new points touch what the script models?**

- *Harm on the controls never counts towards shrinking the work.* This changes words in the first row of step 2, and not when that row applies: it always applied on *A clearly better* over the 16 tasks alone. The script never counted harm on the controls.
- *No arm is loaded when A holds fewer than 2 controls.* This stands in step 4 and in the definition of *held back*. No row of step 2 and no line of step 3 reads the controls. The hold comes after the row is read.

So no condition in the script was changed.

Of the 8,814 results that once shared one line of step 3 (c), 7,354 are now the lead that finding the entries is probably the problem, and 1,460 are the lead under which step 3 changes nothing. Neither is acted on.

## The results

| Step 3 | Results | Exactly one line | No line | Two or more |
|---|---|---|---|---|
| All results, the ceiling in (a) applied, as the text says | 245,157 | 245,157 | 0 | 0 |
| All results, the ceiling left out | 245,157 | 245,157 | 0 | 0 |
| The ceiling and the first line of step 1 applied | 162,591 | 162,591 | 0 | 0 |

| Where the results of the old second line of (c) went | The old line | Net of 2 or more: a lead that finding is probably the problem | Net of less than 2: step 3 changes nothing, a lead |
|---|---|---|---|
| The ceiling applied | 8,814 | **7,354** | **1,460** |
| The ceiling left out | 10,018 | 7,742 | 2,276 |
| The ceiling and step 1 applied | 8,792 | 7,332 | 1,460 |

For every result that reached the old line, the script tests that exactly one of the two new lines fits.

The 1,460 are 765 where C\* is 1 ahead of C, 356 where the two are level, and 339 where C is ahead. None of the 339 reads that finding the entries is the problem.

| Step 2, for each arm | Results | Exactly one row | No row | Two or more |
|---|---|---|---|---|
| All results | 245,157 | 245,157 | 0 | 0 |
| The first line of step 1 applied | 162,591 | 162,591 | 0 | 0 |

The words of the first row of step 2 were edited, and not when it applies. No line of step 3 was edited.

| Step 1: A is solid on | Ways for an arm to be clearly better |
|---|---|
| 9 | 5 (won 5 lost 0, won 6 lost 0, won 6 lost 1, won 7 lost 0, won 7 lost 1) |
| 10 | 3 (won 5 lost 0, won 6 lost 0, won 6 lost 1) |
| 11 | 1 (won 5 lost 0) |
| 12 | 0 |

These are the four counts in Hugo's sentence. The script stops if they are not.

| Step 4: controls that A holds, of 4 | Possible states |
|---|---|
| none | 1 |
| exactly 1 | 4 |
| **fewer than 2, so H0 cannot be tested and no arm is loaded on that result** | **5 of 16** |

This is a count of states, not a chance: the 4 controls are meant to be easy, so A should hold most of them.

**Two planted faults were found.** With the line for a net of less than 2 taken out, the script reports 1,460 results with no line. With the other line widened to a net of 1 or more, it reports 765 results with two lines.

## What the script models

- **A result.** Each of the 16 vocabulary tasks is solid or not in each of three arms: 8 patterns. A result is how many tasks have each pattern: 245,157 ways. For step 3 the arms are A, C and C\*; for step 2 they are A, B and C.
- **The words.** For every pair of arms a step reads, it counts tasks won and lost and reads the word from the table of section 6. M′, the tasks moved between A and A′, is set to 0, 3, 6 and 16 in turn. It shifts results between *no gain* and *unclear*. The counts of one line, none, or more did not change with it.
- **The lines.** Each line is tested by itself, so a result with no line and a result with two would both show. In step 3 a result has "exactly one line" when one of the four readings in (b) fits and, where (c) is read, one line of (c) as well. The hold-back line of (b) and the lead in (d) are read on top of these by design, and are not counted.
- **The ceiling, step 3 (a),** and **the first line of step 1** (A solid on 10 or more ends the reading: 82,566 results) are applied or left out, and both are shown.

It also counts the states of the 4 controls in which A holds fewer than 2, the two sentences of step 0, and the second reading of C\* for 3 to 8 marked tasks, since the full list of them is still a blank.

## What it does not model

- **How likely a result is.** It counts ways, not chances. "1,460 of 245,157" is not a probability.
- **All four arms at once.** B is not in the count for step 3. B can only add the hold-back line there.
- **The second line of step 1** ("no arm is solid on more than 3") needs all four arms, so no result is left out for it.
- **The effect of the second reading on step 3.** Where it takes a win away, (c) is not read. The script counts how often that can happen, and does not run step 3 on it.
- **"Anything else" in step 2** is by the paper's own words what is left over. So a result with no row cannot occur in step 2, by construction. What the script tests there is that no arm gets two rows.
- **The rest:** the reading of harm, on the 16 tasks and on the controls, and what a round then counts for; holding a result back; clearing an arm; step 5, rounds one after the other, and whether another reader would read a line in the same way. The conditions were written by hand from the text. The script checks that the lines it applies stand in `DESIGN.md` word for word (21 of 21), not that they were understood. It also looks up four sentences that it does not apply, on shrinking the work and on loading, so that a change to them is noticed (4 of 4).

## The full output

The command: `python3 enumerate_steps.py DESIGN.md`, with the new paper. "Before" is an older text, with one second line in (c); it is kept for comparison. The line on harm under step 1 counts harm on the 16 tasks only, which is now the only harm that counts towards shrinking the work.

```
Lines applied here that stand word for word in the file given: 21 of 21
Sentences on shrinking the work and on loading, not applied here, that stand there word for word: 4 of 4

Ways to split 16 tasks among 8 patterns: 245,157. With A solid on 10 or more: 82,566

STEP 3, BEFORE (c) line 2 was split
  M'=0, all results, ceiling (a) left out: results 245,157; exactly one line 245,157; no line 0; two or more 0
    (c) is read in 23,777. Results per line: (b) harm 23,777; (b) clearly better 23,777; (b) no gain 40,339; (b) unclear 157,264; (c) line 1 7,045; (c) line 2 10,018; (c) line 3 6,363; (c) line 4 351
    M'=3: the same counts of one, none and two or more; (b) no gain 40,339, (b) unclear 157,264
    M'=6: the same counts of one, none and two or more; (b) no gain 52,637, (b) unclear 144,966
    M'=16: the same counts of one, none and two or more; (b) no gain 114,357, (b) unclear 83,246
  M'=0, all results, ceiling (a) applied: results 245,157; exactly one line 245,157; no line 0; two or more 0
    (c) is read in 19,718. Results per line: (b) harm 23,777; (b) clearly better 23,777; (b) no gain 40,339; (b) unclear 157,264; (c) line 1 7,045; (c) line 2 8,814; (c) line 3 3,846; (c) line 4 13
    M'=3: the same counts of one, none and two or more; (b) no gain 40,339, (b) unclear 157,264
    M'=6: the same counts of one, none and two or more; (b) no gain 52,637, (b) unclear 144,966
    M'=16: the same counts of one, none and two or more; (b) no gain 114,357, (b) unclear 83,246
  M'=0, ceiling (a) and step 1's first line applied: results 162,591; exactly one line 162,591; no line 0; two or more 0
    (c) is read in 19,377. Results per line: (b) harm 4,583; (b) clearly better 23,356; (b) no gain 24,404; (b) unclear 110,248; (c) line 1 6,726; (c) line 2 8,792; (c) line 3 3,846; (c) line 4 13
    M'=3: the same counts of one, none and two or more; (b) no gain 24,404, (b) unclear 110,248
    M'=6: the same counts of one, none and two or more; (b) no gain 31,455, (b) unclear 103,197
    M'=16: the same counts of one, none and two or more; (b) no gain 71,223, (b) unclear 63,429

STEP 3, AFTER (c) line 2 was split
  M'=0, all results, ceiling (a) left out: results 245,157; exactly one line 245,157; no line 0; two or more 0
    (c) is read in 23,777. Results per line: (b) harm 23,777; (b) clearly better 23,777; (b) no gain 40,339; (b) unclear 157,264; (c) line 1 7,045; (c) line 2, net 2 or more 7,742; (c) line 2, net less than 2 2,276; (c) line 3 6,363; (c) line 4 351
    M'=3: the same counts of one, none and two or more; (b) no gain 40,339, (b) unclear 157,264
    M'=6: the same counts of one, none and two or more; (b) no gain 52,637, (b) unclear 144,966
    M'=16: the same counts of one, none and two or more; (b) no gain 114,357, (b) unclear 83,246
  M'=0, all results, ceiling (a) applied: results 245,157; exactly one line 245,157; no line 0; two or more 0
    (c) is read in 19,718. Results per line: (b) harm 23,777; (b) clearly better 23,777; (b) no gain 40,339; (b) unclear 157,264; (c) line 1 7,045; (c) line 2, net 2 or more 7,354; (c) line 2, net less than 2 1,460; (c) line 3 3,846; (c) line 4 13
    M'=3: the same counts of one, none and two or more; (b) no gain 40,339, (b) unclear 157,264
    M'=6: the same counts of one, none and two or more; (b) no gain 52,637, (b) unclear 144,966
    M'=16: the same counts of one, none and two or more; (b) no gain 114,357, (b) unclear 83,246
  M'=0, ceiling (a) and step 1's first line applied: results 162,591; exactly one line 162,591; no line 0; two or more 0
    (c) is read in 19,377. Results per line: (b) harm 4,583; (b) clearly better 23,356; (b) no gain 24,404; (b) unclear 110,248; (c) line 1 6,726; (c) line 2, net 2 or more 7,332; (c) line 2, net less than 2 1,460; (c) line 3 3,846; (c) line 4 13
    M'=3: the same counts of one, none and two or more; (b) no gain 24,404, (b) unclear 110,248
    M'=6: the same counts of one, none and two or more; (b) no gain 31,455, (b) unclear 103,197
    M'=16: the same counts of one, none and two or more; (b) no gain 71,223, (b) unclear 63,429

WHERE THE RESULTS OF THE OLD LINE 2 WENT (M'=0; M' does not enter these lines)
  all results, ceiling (a) left out: old line 10,018; net 2 or more 7,742; net less than 2 2,276 (of these C* ahead by 1: 1,003, level: 526, C ahead: 747); C ahead among net 2 or more: 0
  all results, ceiling (a) applied: old line 8,814; net 2 or more 7,354; net less than 2 1,460 (of these C* ahead by 1: 765, level: 356, C ahead: 339); C ahead among net 2 or more: 0
  ceiling (a) and step 1's first line applied: old line 8,792; net 2 or more 7,332; net less than 2 1,460 (of these C* ahead by 1: 765, level: 356, C ahead: 339); C ahead among net 2 or more: 0
    example, net 2 or more: 1 solid in none; 9 solid in C* only; 4 solid in C only; 1 solid in A and C* only; 1 solid in all three. Solid: A 2, C 5, C* 11. C against A: won 4, lost 1. C* against A: won 9, lost 0. C against C*: won 4, lost 10
    example, net less than 2: 2 solid in none; 1 solid in C* only; 3 solid in C only; 7 solid in C and C* only; 1 solid in A only; 1 solid in A and C* only; 1 solid in all three. Solid: A 3, C 11, C* 10. C against A: won 10, lost 2. C* against A: won 8, lost 1. C against C*: won 3, lost 2

PLANTED FAULTS, ceiling and step 1 applied, M'=0
  1. The line for a net of less than 2 taken out. The script must report results with no line.
  planted: results 162,591; exactly one line 161,131; no line 1,460; two or more 0
    example, none: 3 solid in C only; 6 solid in C and C* only; 5 solid in A and C* only; 1 solid in A and C only; 1 solid in all three. Solid: A 7, C 11, C* 12. C against A: won 9, lost 5. C* against A: won 6, lost 1. C against C*: won 4, lost 5. Lines: ['(b) clearly better']
    example, none: 3 solid in C only; 6 solid in C and C* only; 1 solid in A only; 4 solid in A and C* only; 2 solid in all three. Solid: A 7, C 11, C* 12. C against A: won 9, lost 5. C* against A: won 6, lost 1. C against C*: won 3, lost 4. Lines: ['(b) clearly better']
    example, none: 3 solid in C only; 7 solid in C and C* only; 5 solid in A and C* only; 1 solid in A and C only. Solid: A 6, C 11, C* 12. C against A: won 10, lost 5. C* against A: won 7, lost 1. C against C*: won 4, lost 5. Lines: ['(b) clearly better']
  2. The other line widened to a net of 1 or more. The script must report results with two lines.
  planted: results 162,591; exactly one line 161,826; no line 0; two or more 765
    example, many: 3 solid in C only; 6 solid in C and C* only; 5 solid in A and C* only; 1 solid in A and C only; 1 solid in all three. Solid: A 7, C 11, C* 12. C against A: won 9, lost 5. C* against A: won 6, lost 1. C against C*: won 4, lost 5. Lines: ['(b) clearly better', '(c) line 2, net 2 or more', '(c) line 2, net less than 2']
    example, many: 3 solid in C only; 6 solid in C and C* only; 1 solid in A only; 4 solid in A and C* only; 2 solid in all three. Solid: A 7, C 11, C* 12. C against A: won 9, lost 5. C* against A: won 6, lost 1. C against C*: won 3, lost 4. Lines: ['(b) clearly better', '(c) line 2, net 2 or more', '(c) line 2, net less than 2']
    example, many: 3 solid in C only; 7 solid in C and C* only; 5 solid in A and C* only; 1 solid in A and C only. Solid: A 6, C 11, C* 12. C against A: won 10, lost 5. C* against A: won 7, lost 1. C against C*: won 4, lost 5. Lines: ['(b) clearly better', '(c) line 2, net 2 or more', '(c) line 2, net less than 2']

STEP 2 (the words of its first row were edited, not when a row applies)
  M'=0, all results: results 245,157; exactly one line 245,157; no line 0; two or more 0
  M'=3, all results: results 245,157; exactly one line 245,157; no line 0; two or more 0
  M'=6, all results: results 245,157; exactly one line 245,157; no line 0; two or more 0
  M'=16, all results: results 245,157; exactly one line 245,157; no line 0; two or more 0
  M'=0, step 1's first line applied: results 162,591; exactly one line 162,591; no line 0; two or more 0
  M'=3, step 1's first line applied: results 162,591; exactly one line 162,591; no line 0; two or more 0
  M'=6, step 1's first line applied: results 162,591; exactly one line 162,591; no line 0; two or more 0
  M'=16, step 1's first line applied: results 162,591; exactly one line 162,591; no line 0; two or more 0

  The combinations met, step 1's first line applied, M'=6 (word of B; word of C; row for B; row for C; results):
    A clearly better; A clearly better; harm; harm; 345
    A clearly better; clearly better; harm; C only; 291
    A clearly better; no gain; harm; both no gain; 1,028
    A clearly better; unclear; harm; anything else; 2,919
    clearly better; A clearly better; B only; harm; 291
    clearly better; clearly better; both, B better; both, B better; 341
    clearly better; clearly better; both, C better; both, C better; 341
    clearly better; clearly better; both, neither better; both, neither better; 6,351
    clearly better; no gain; B only; B only; 3,670
    clearly better; unclear; B only; B only; 12,362
    no gain; A clearly better; both no gain; harm; 1,028
    no gain; clearly better; C only; C only; 3,670
    no gain; no gain; both no gain; both no gain; 6,920
    no gain; unclear; anything else; anything else; 19,837
    unclear; A clearly better; anything else; harm; 2,919
    unclear; clearly better; C only; C only; 12,362
    unclear; no gain; anything else; anything else; 19,837
    unclear; unclear; anything else; anything else; 68,079
  Different combinations: 18

STEP 1, first line: the ways an arm can still be clearly better than A, by the tasks A is solid on
  A solid on 9, 7 not solid: 5 way(s): won 5, lost 0; won 6, lost 0; won 6, lost 1; won 7, lost 0; won 7, lost 1
  A solid on 10, 6 not solid: 3 way(s): won 5, lost 0; won 6, lost 0; won 6, lost 1
  A solid on 11, 5 not solid: 1 way(s): won 5, lost 0
  A solid on 12, 4 not solid: 0 way(s): none
  A solid on 10 or more, arms B and C: no harm in 50,878; harm by one arm in 24,988; harm by both in 6,700
STEP 1, second line: A, B and C all solid on 3 or fewer: 436; an arm that A beats clearly or that is clearly better than A among them: 0

STEP 0, the ways A' can differ from A (tasks won, tasks lost), by its two sentences
  ways 153; the round ends (net of 3 or more either way) 112; 6 or more tasks moved, 'the round then goes on' 132; both sentences apply 104, for example won 0, lost 6; won 0, lost 7; won 0, lost 8; neither applies 13

THE SECOND READING OF C* (A and C* only: 4 patterns inside the marked tasks, 4 outside), for each possible number of marked tasks from 3 to 8
  marked | results | clearly better on both | on all 16 only | on the smaller set only, and its word on the 16 with M'=0 and M'=16 | on neither
  3 | 11,200 | 973 | 200 | 487 unclear 487 // unclear 487 | 9,540
  4 | 15,925 | 1,183 | 387 | 812 unclear 812 // unclear 798; no gain 14 | 13,543
  5 | 20,384 | 1,288 | 645 | 1,120 unclear 1120 // unclear 1074; no gain 46 | 17,331
  6 | 24,024 | 1,273 | 955 | 1,331 unclear 1331 // unclear 1231; no gain 100 | 20,465
  7 | 26,400 | 1,141 | 1,282 | 1,379 unclear 1379 // unclear 1219; no gain 160 | 22,598
  8 | 27,225 | 913 | 1,578 | 1,232 unclear 1232 // unclear 1031; no gain 201 | 23,502

STEP 4, the controls: possible states of which of the 4 controls A holds: 16; A holds fewer than 2 in 5 (none in 1, exactly 1 in 4)
```
