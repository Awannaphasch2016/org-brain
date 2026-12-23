# What changed when the four words became one table, 23 Dec 2026

Keep this file from any AI that does the tasks, writes entries for arm D or has yet to mark. It holds no expected answer.

Sources: the last two sections of `RULINGS-from-Ivy-on-registration.md`, `CHANGES-4.md`, `CHANGES-3.md` (part 2), `check_partition.py`, `DESIGN.md` and the registration draft, all at commit `f5523f23`.

**Three things for Ivy to look at. None is fixed here:**

1. **Step 3 (b) has no line for a C\* that reads "A clearly better"** (part 3). The table made that a word of its own, and none of the lines of (b) names it.
2. **The new sentence on the miss rate names the trial runs, and by this paper they cannot measure it** (part 5, point 1).
3. **"Whatever any other line says" meets steps 0 and 1**, which can end the reading with "unable to tell" or "cannot tell" (part 3).

## 1. Every sentence, before and after

In section 6, 10 sentences were removed, 2 changed and 8 added, beside the table. Outside it, 1 was removed, 6 changed and 2 added, beside the new item 7 of the history.

### Section 6

| | Where | Before | After | What and why |
|---|---|---|---|---|
| 1 | Definitions | *Clearly better*: 5 or more net solid tasks, with at most 1 lost. | (taken out) | Removed; the table, row 1 |
| 2 | Definitions | *No gain*: a net of 1 or less, and either fewer than 6 tasks moved, or no more tasks moved than between A and A′. | (taken out) | Removed; the table, row 3 |
| 3 | Definitions | *Unclear*: a small net with 6 or more tasks moved and more than moved between A and A′. | (taken out) | Removed; the table, row 4 |
| 4 | Definitions | The vocabulary then plainly changes behaviour, even though the net is small. | (taken out) | Removed; part of the old *unclear* |
| 5 | Definitions | *Tasks moved* means tasks gained plus tasks lost. | (taken out) | Removed; M = W + L says it |
| 6 | Definitions | The count of tasks moved between A and A′ is the one from the version of step 0 that decides, the second after a rescoring. | (taken out) | Removed; it stands once, in the letters (row 12) |
| 7 | Definitions | A net of minus 5 or worse with at most 1 won is reported as "A clearly better", by the same line turned round. | (taken out) | Removed; the table, row 2 |
| 8 | Definitions | **The rule does not catch every case of no effect.** | (taken out) | Removed; replaced by row 16 |
| 9 | Definitions | With no effect at all, an arm reads *no gain* always when fewer than 6 tasks moved, and about every second time when 6 or more moved. | (taken out) | Removed; struck by Hugo |
| 10 | Definitions | The rest read *unclear*, and unclear twice counts as one "no gain". | (taken out) | Removed; struck by Hugo. Step 2 still says the second half |
| 11 | Definitions | (none) | The four words that read one arm against another are defined by one table, read top to bottom: the first row that fits gives the word. | Added; Ivy |
| 12 | Definitions | (none) | N is net solid tasks (won minus lost), W the tasks won, L the tasks lost, M = W + L the tasks moved against A, and M′ the tasks moved between A and A′, taken from the version of step 0 that decides, the second after a rescoring. | Added; Ivy's letters, Hugo's point (2) |
| 13 | Definitions | (none) | *Unclear* therefore holds, by construction: a net of 2 to 4 at any M; a net of 5 or more with 2 or more lost; a net of −5 or worse with 2 or more won; and a net of −4 to 1 with M ≥ 6 and M > M′. | Added; Ivy. Her "a small net" is given as its range, by her (3) |
| 14 | Definitions | (none) | The rows are exclusive: `registration-draft/check_partition.py` goes through all 2,601 combinations of W, L and M′ over the 16 tasks and finds none where two of the first three rows both apply. | Added; the count is the one the script printed |
| 15 | Definitions | (none) | When an arm X is read against an arm R that is not A (C\* against C, or C against B), R takes A's place in N, W, L, M and the second word, and M′ stays the tasks moved between A and A′. | Added; Hugo |
| 16 | Definitions | (none) | **The rule will miss some results where the vocabulary has no effect.** | Added; Hugo |
| 17 | Definitions | (none) | The share depends on how many tasks A′ moves, so it is known only after the trial runs, which measure how many tasks move between two identical arms. | Added; Ivy and Hugo. **See part 5, point 1** |
| 18 | Step 3, (b) | C\* no better than A, which means *no gain* as defined above (a net of 1 or less, and either fewer than 6 tasks moved, or no more tasks moved than between A and A′): the entries do not help even when they are in hand. | C\* no better than A, which means *no gain* as defined above: the entries do not help even when they are in hand. | Changed; the bracket had no floor of −4 |
| 19 | Step 3, (b) | C\* between *no gain* and clearly better than A, or *unclear* as defined above: step 3 is unclear and changes nothing, and (c) is not read. | C\* *unclear* against A, as defined above: step 3 is unclear and changes nothing, and (c) is not read. | Changed; a net of 2 to 4 is now *unclear* |
| 20 | Step 4 | (none) | On the 16 vocabulary tasks, *A clearly better* refutes that arm's hypothesis (H1, H2 or H3), and the arm is not loaded by default, whatever any other line says. | Added; Ivy's consequence |

The table itself, after row 12:

| Word | Condition |
|---|---|
| *Clearly better* | N ≥ 5 and L ≤ 1 |
| *A clearly better* (the arm is worse) | N ≤ −5 and W ≤ 1 |
| *No gain* | −4 ≤ N ≤ 1, and M < 6 or M ≤ M′ |
| *Unclear* | every other case |

### Outside section 6

| | Where | Before | After | What and why |
|---|---|---|---|---|
| 21 | History, item 6 | one of them, the sentence on "A clearly better", awaits Ivy's yes. | one of them, the sentence on "A clearly better", went to Ivy for a yes (item 7). | Changed; it no longer waits |
| 22 | "Before any run", item 6 | What remains before recording is Ivy's yes to one sentence of his, on "A clearly better" (section 6, the definitions), the points left open in `registration-draft/CHANGES-4.md`, and the blanks. | What remains before recording is Ivy's reading of this text, the points named in `registration-draft/CHANGES-5.md`, and the blanks. | Changed |
| 23 | The same, just before | (none) | Each of the two has written the same table for the four words, and they agree on what stands beside it (section 6). | Added |
| 24 | "The hypotheses", H1, "Refuted if" | B shows *no gain* against A by section 6: a net of 1 or less, and either fewer than 6 tasks moved, or no more tasks moved than between A and A′ | B shows *no gain* or *A clearly better* against A by the table of section 6 | Changed |
| 25 | The same, H2 | C shows *no gain* against A by section 6 | C shows *no gain* or *A clearly better* against A by the table of section 6 | Changed |
| 26 | The same, H3 | C\* shows *no gain* against A by section 6 | C\* shows *no gain* or *A clearly better* against A by the table of section 6 | Changed |
| 27 | "The hypotheses", last paragraph | Anything between the two lines is inconclusive. | (taken out) | Removed; row 28 says it by the table's word |
| 28 | The same | A net of 1 or less with 6 or more tasks moved, and more than moved between A and A′, leaves H1, H2 or H3 inconclusive. | *Unclear* by the table of section 6 leaves H1, H2 or H3 inconclusive. | Changed |
| 29 | The same | (none) | *A clearly better* refutes that arm's hypothesis (H1, H2 or H3), and the arm is not loaded by default, whatever any other line says. | Added; Ivy's consequence |

### Places that use one of the four words, read and left as they are

| Where | Why it holds |
|---|---|
| "The design in short", "The line" | "wins at least 5 more tasks than the other and loses at most 1" is the table's first row |
| "The hypotheses", the predictions | "beats A by 5 or more tasks, losing at most 1" is the same row |
| Section 2, the paragraph after the table of arms | "no better than A" is explained in step 3 as *no gain*; the rest uses *clearly better* only. It shares the gap of step 3 (part 3) |
| Section 3, effort of arm B | Uses *clearly better* only |
| Section 5 | "A difference of 1 is nothing. A difference of 2 to 4 is not acted on." agrees with *no gain* and *unclear* |
| Section 6, the opening | Uses none of the words |
| Step 0 | "by the same rule" and "as defined above" now point to the table. "The unclear line of 6" is its M ≥ 6. The sentence on "Reaches": part 5, point 4 |
| Step 1 | "not "no gain"", and *clearly better* "only with 5 net tasks won" |
| Step 2 | The rows use *clearly better* and *no gain*. "Anything else" takes every other pair of words |
| Step 3, (a), (c), (d) and the two paragraphs after | *Clearly better*, read with the new sentence on an arm X against an arm R |
| Step 5, and "Accuracy decides" | Use *clearly better* only |
| Sections 7 and 8 | No line restates a word. "A net gain of 5" in section 8 speaks of size only |

**Ivy's (7):** the line that a round in which A′ moves 6 or more does not count towards "unclear twice" was taken out in the last round and stays out.

### In the record

- Section 6, whole.
- `hypothesis`: what refutes H1, H2 and H3, and the last paragraph.
- `refuted_if` and `inconclusive_if` of H1, H2 and H3.
- The description of the metric `moved_vs_a`, which restated two of the words. It now points to the table.
- `methodology`, first paragraph: "the new wording of "no gain" and "unclear"" is now "the table of the four words".
- `methodology`, "Fixed before any run", item 4: it now names the check script, `registration-draft/check_partition.py`.
- **One new field**, `configuration.four_words_check`: a blank for the commit and hash of the script. Ivy asks that it be committed with the scoring code.

## 2. How it was checked that nothing else in section 6 changed

A script made each edit only where the old text stood exactly once. A second step put the old text back in the new section 6, edit by edit, and compared the result with the old section: identical, character for character. The same was done for the whole paper, with the same result. The script also split both versions of section 6 into sentences and compared them: the differences are the ones above and no others. The new section 6 stands once in the methodology of `record.json`, at its end, character for character.

`check_partition.py`, run on a copy, printed 2,601 combinations and 0 where two of the first three rows both apply: 374 *clearly better*, 374 *A clearly better*, 436 *no gain*, 1,417 *unclear*.

## 3. Each step and each hypothesis against the table

| | Words it uses | Can a result fall outside its lines? |
|---|---|---|
| Step 0 | *No gain*, *unclear*. For A′ it uses its own measure, "wins" or "loses" by 3 or more | No. The net of A′ is 3 or more in size, or it is not |
| Step 1 | *Clearly better*, *no gain*. "Cannot tell" is a verdict on the round and not a word for an arm | No. If neither line applies, step 2 is read. **But two lines can speak at once**, see below |
| Step 2 | *Clearly better*, *no gain*, and *unclear* in the last row. There it is a word for the round | No: "Anything else" takes the rest. **But an arm that is clearly worse is called unclear there**, see below |
| Step 3 (a) | None; a count of solid tasks | No |
| Step 3 (b) | *Clearly better*, *no gain*, *unclear* | **Yes: a C\* that reads *A clearly better* has no line** |
| Step 3 (c) | *Clearly better* only | No. The script found exactly one line for each case in which (c) is read |
| Step 3 (d) | *Clearly better*, and *A clearly better* in the form "A clearly better than C" | No. It is a lead, and applies or does not |
| Step 3, reading C\* twice | *Clearly better* only, so M′ is not needed on the smaller set | No, when C\* is clearly better on all 16. If it is clearly better only on the smaller set, nothing is said; the main number is the one on 16 |
| Step 4 | *A clearly better*, in the new sentence. The rest counts controls | No for H0: 2 or more lost, exactly 1, or none |
| Step 5 | *Clearly better* only | No. The part from reasoned tasks is 2 or more, or at most 1 |
| H1, H2, H3 | All four | No. *Clearly better* is the prediction, *no gain* and *A clearly better* refute, *unclear* is inconclusive |
| H0-B, H0-C, H0-C\* | None; controls lost | No |

**The hole in step 3 (b).** "No better than A" would cover a C\* that is clearly worse, but the line goes on "which means *no gain*", and by the table *A clearly better* is not *no gain*. The last line of (b) speaks of *unclear* only. So for such a C\*:

- (b) does not say whether the entries help. H3 is refuted and C\* is not loaded by default (step 4). Part (d) still says that C\* against C is not read, and arm D is not run, since both hang on *clearly better*.
- The hold-back line asks for "C\* shows no gain". By its words, it does not hold the result back when B or C is clearly better than A and C\* is clearly worse than A, though that contrast is sharper.
- That it counts "against the on-demand forms only" is not said either.

**In step 2, an arm that is clearly worse leads to "Unclear".** If B or C reads *A clearly better* and neither is clearly better than A, the row is "Anything else": one more round, and "unclear twice counts as one "no gain"". So two rounds in which both arms are clearly worse count for less than two rounds of *no gain*. The hypotheses are still refuted and the arms are still not loaded.

**Two lines that can speak at once.** Step 1 says "cannot tell" when A is solid on 10 or more, and step 0 can end the round as unable to tell. An arm can read *A clearly better* in either case. The new sentence stands in step 4, which is read even then, and says "whatever any other line says". By its words the hypothesis is refuted in a round that step 0 or 1 has called unable to tell. Step 4 calls harm on the controls weak when step 0 ends the round; whether the same holds here is not said.

## 4. Does the table of 22 combinations in CHANGES-3.md still hold?

**Its 22 rows stand: the same 15 can occur, the same 7 cannot, and each leads to the same line. But it is no longer complete.** "C\* against A" had three values and now has four. That adds four rows, all of which can occur, and none has a line in (b):

| | C solid on | C\* against A | B or C clearly better than A | The line | Example |
|---|---|---|---|---|---|
| 23 | under 12 | A clearly better | no | **none in (b)**; (d): C\* against C is not read | A 9, C\* 4, C 11 |
| 24 | under 12 | A clearly better | yes | **none in (b)**, and the hold-back does not apply by its words | A 6, C\* 1, C 11 |
| 25 | 12 or more | A clearly better | no | **none in (b)** | A 9, C\* 4, C 14 |
| 26 | 12 or more | A clearly better | yes | **none in (b)**, and the hold-back does not apply by its words | A 9, C\* 4, C 16 |

**What moves between rows:**

| Rows | What changes |
|---|---|
| 1, 2, 12 and 13 (*no gain*) | They lose every C\* with a net of −5 or worse. With at most 1 won it goes to rows 23 to 26. With 2 or more won it goes to row 3 or 14 |
| 3 and 14 ("between") | "Between" is now simply *unclear*. They lose each C\* with a net of −5 or worse and at most 1 won, to rows 23 to 26 |
| 4 to 11 and 15 to 22 (*clearly better*) | No change |
| The lead in (d) | It can be written down in rows 1 to 3, as before, and never in rows 23 to 26: C\* clearly better than C and A clearly better than C cannot both hold when A is clearly better than C\* |

A script went again through all 245,157 ways in which 16 tasks can be solid or not in A, C\* and C, leaving out the 82,566 where A is solid on 10 or more, with every count for A′ from 0 to 16. As before, B is not in that count. It can only make the "yes" of rows 2, 13, 24 and 26 easier to reach.

## 5. Two ways to fold, and gaps

**Gaps. Nothing was filled in.**

1. **The trial runs do not measure what the new sentence says they do.** Hugo and Ivy both write that the trial runs measure how many tasks move between two identical arms, and it is folded so. By section 1 of the paper, the trial is one run of arm A on every task, and it is not scored. Two identical arms are compared only in the counted run, by A′ against A in step 0. So either the sentence should name A′ and step 0, or the trial has to be larger. That is theirs to say.
2. The hole in step 3 (b), the "Unclear" of step 2 for an arm that is clearly worse, and the two lines that can speak at once (part 3).
3. **Still open from CHANGES-4.md, part 5:** what the measure is changed to if the share favours length on the controls (gap 4 there); whether arm D is run when C\* wins only with the marked tasks (gap 5); and the two small ones for the script (gap 6).
4. **The last sentence of step 0, on "Reaches", explains a word that section 6 no longer uses.** It calls a net of 2 to 4 "uninterpretable" in some cases, and by the table that net is *unclear* in every case. No line hangs on "uninterpretable" any more. The sentence defines none of the four words, so I left it.

**Could be folded two ways, and the way taken**

5. **"The vocabulary then plainly changes behaviour, even though the net is small."** It gave the reason for the old *unclear*. The new *unclear* also holds cases where few tasks moved, so I took it out with the definition it belonged to.
6. **"A small net" in Ivy's list of what *unclear* holds.** Her own point (3) says the term is no longer used, so I wrote the range, a net of −4 to 1.
7. **M′ when neither arm is A.** Hugo's message keeps it as the tasks moved between A and A′, and I took that. Nothing hangs on it now, because the steps ask only *clearly better* of such pairs.
8. **Where Ivy's consequence stands.** It is in step 4, under "On the 16 vocabulary tasks", because the rest of that step is about the controls; in the paragraph under the hypotheses; and, as what refutes, in the rows of H1 to H3.
9. **"Before any run", item 4, in the paper** lists what is fixed by commit or hash and does not name the check script. I left it. The record names the script, and section 6 does too.
10. **The history, item 6,** said that a sentence awaits Ivy's yes. That is no longer true, so I changed those words beside adding item 7.

## 6. The blanks and the hypotheses

Counted by a script in `record.json`: **20 blanks** in `configuration`: the 19 listed in `CHANGES-3.md`, part 7, unchanged, and the new `four_words_check`. The same words stand in 9 places in the methodology and once in the first link: 30 places to fill in all. **6 hypotheses**: H1, H2, H3, H0-B, H0-C and H0-C\*.

`record.json` is valid JSON. The dry run has not been run on this version.
