# What changed when "no gain" and "unclear" were corrected, 23 Dec 2026

Keep this file from any AI that does the tasks, writes entries for arm D or has yet to mark. It holds no expected answer.

Sources: the last two sections of `RULINGS-from-Ivy-on-registration.md`, `CHANGES-3.md` (parts 2 and 5), `DESIGN.md` and the registration draft, all at commit `60c2df1d`.

**One sentence awaits Ivy's yes. It is Hugo's third thing:** "A net of minus 5 or worse with at most 1 won is reported as "A clearly better", by the same line turned round." It is folded in. The history at the top of the paper and "Before any run", item 6, say that it waits. If she says no, it comes out of section 6 in `DESIGN.md` and in `record.json`.

**Two things to look at before recording:** a net of 2 to 4 no longer has a word of its own (part 3), and Hugo's sentence on "no effect" says more than the arithmetic gives (part 5, gap 2).

## 1. Each changed or removed sentence

### In section 6

Six sentences changed, two were taken out and seven were added.

| | Where | Before | After |
|---|---|---|---|
| 1 | Definitions | *No gain*: 1 or fewer net, **and** fewer than 6 tasks moved (gained plus lost). | *No gain*: a net of 1 or less, and either fewer than 6 tasks moved, or no more tasks moved than between A and A′. |
| 2 | Definitions | *Unclear*: everything else, which includes a small net with 6 or more tasks moved: the vocabulary then plainly changes behaviour, even though the net is small. | *Unclear*: a small net with 6 or more tasks moved and more than moved between A and A′. The vocabulary then plainly changes behaviour, even though the net is small. |
| 3 | Step 0 | The round then goes on, but every reading in it that depends on the line of 6 (*no gain* against *unclear*) is read as unclear, and the new line holds from the next round. | The round then goes on, and *no gain* and *unclear* are read as defined above, with the number of tasks moved between A and A′. |
| 4 | Step 0 | Such a round cannot refute H1 to H3, and it does not count towards "unclear twice" in step 2. | (taken out) |
| 5 | Step 0 | A real arm whose count of tasks moved is uninterpretable cannot show *no gain*; it reads unclear. | (taken out) |
| 6 | Step 3, (b) | C\* no better than A, which means *no gain* as defined above (net 1 or less and fewer than 6 tasks moved): the entries do not help even when they are in hand. | C\* no better than A, which means *no gain* as defined above (a net of 1 or less, and either fewer than 6 tasks moved, or no more tasks moved than between A and A′): the entries do not help even when they are in hand. |
| 7 | Step 3, (b) | C\* between *no gain* and clearly better than A, which is *unclear* as defined above: step 3 is unclear and changes nothing, and (c) is not read. | C\* between *no gain* and clearly better than A, or *unclear* as defined above: step 3 is unclear and changes nothing, and (c) is not read. |
| 8 | Step 3, (d) | A C\* far above a C that is below A says the look-up did harm. | A C\* far above a C that is below A, which means C\* clearly better than C and A clearly better than C, says the look-up did harm. |

**Added in section 6:**

| | Where | New sentence | From |
|---|---|---|---|
| 1 | Definitions | *Tasks moved* means tasks gained plus tasks lost. | The words "(gained plus lost)" of the old definition, kept |
| 2 | Definitions | The count of tasks moved between A and A′ is the one from the version of step 0 that decides, the second after a rescoring. | Hugo, 2 |
| 3 | Definitions | A net of minus 5 or worse with at most 1 won is reported as "A clearly better", by the same line turned round. | Hugo, 3. **Awaits Ivy's yes** |
| 4 | Definitions | **The rule does not catch every case of no effect.** | Hugo, 1 |
| 5 | Definitions | With no effect at all, an arm reads *no gain* always when fewer than 6 tasks moved, and about every second time when 6 or more moved. | Hugo, 1 |
| 6 | Definitions | The rest read *unclear*, and unclear twice counts as one "no gain". | Hugo, 1 |
| 7 | Step 3, the paragraph on reading C\* twice | Neither part (c) of this step nor step 5 is then read for C\*. | Ivy |

### Outside section 6

Three sentences changed, two were taken out and two were added, besides the history paragraph.

| | Where | Before | After |
|---|---|---|---|
| 9 | "The hypotheses", table, H1, "Refuted if" | B shows *no gain* against A by section 6: net 1 or less **and** fewer than 6 tasks moved | B shows *no gain* against A by section 6: a net of 1 or less, and either fewer than 6 tasks moved, or no more tasks moved than between A and A′ |
| 10 | "The hypotheses", last paragraph | A net of 1 or less with 6 or more tasks moved leaves H1, H2 or H3 inconclusive. | A net of 1 or less with 6 or more tasks moved, and more than moved between A and A′, leaves H1, H2 or H3 inconclusive. |
| 11 | The same | A round in which 6 or more tasks moved between A and A′ cannot refute H1, H2 or H3 (section 6, step 0). | (taken out) |
| 12 | The same | An arm whose count of tasks moved is uninterpretable cannot show *no gain*, so it leaves its hypothesis inconclusive (the same step). | (taken out) |
| 13 | "Before any run", item 6 | What remains before recording is Ivy's yes to the line he added to it (section 6, step 3, part (c), the fourth line), the points left open in `registration-draft/CHANGES-3.md`, and the blanks. | What remains before recording is Ivy's yes to one sentence of his, on "A clearly better" (section 6, the definitions), the points left open in `registration-draft/CHANGES-4.md`, and the blanks. |
| new | The same, just before it | (none) | Ivy has accepted the line he added to it, and he has agreed to her new wording of *no gain* and *unclear*. |
| new | Section 2, the controls, last sentence | (none) | If the share favours length there, the measure is changed before recording, not after. |

The history at the top has a new item 6.

**Places read and left as they are**, because they hold under the new wording:

- Step 1: "not "no gain"".
- Step 2: the rows "Both show no gain" and "Anything else".
- Step 0: the end of the round at 3 or more; "the "unclear" line of 6 is inside the noise too"; and the sentence on "Reaches". Its second half says the same thing as the new definition from the other side: a count that A′ equals or passes shows nothing.
- "The hypotheses": the rows of H2 and H3, which only point to section 6, and "Anything between the two lines is inconclusive."
- Section 7: no line restates "no gain" or "unclear".

### In the record

Beside section 6, nine fields changed, and no field was added or removed:

- `hypothesis`: H1 and the last paragraph, as in the paper;
- `methodology`: section 6, the sentence on length, the second reading of C\*, and the first paragraph, which names the new wording;
- `c_star_script.controls`: the sentence on length;
- `refuted_if` of H1, and `inconclusive_if` of H1, H2 and H3;
- the descriptions of the metrics `moved_vs_a` and `net_vs_a_without_entry_names`.

## 2. How it was checked that nothing else in section 6 changed

A script cut section 6 out of the old and the new `DESIGN.md`, split both into sentences and compared them. The differences are the ones in the tables above and no others. A second check put the old words back in the new section 6, change by change, and compared the result with the old section: identical, character for character. The new section 6 also stands once in the methodology of `record.json`, at its end, character for character.

## 3. The new definitions, tried on cases

"Moved" is tasks gained plus tasks lost. In every row, A′ against A has a net under 3 in size; otherwise step 0 ends the round and the arm is not read. A dash means that A′'s count does not matter.

**The cases asked for:**

| | Net | Arm: won, lost | Moved | Moved in A′ | Reading | The sentence that decides |
|---|---|---|---|---|---|---|
| 1 | 0 | 0, 0 | 0 | - | no gain | *No gain*, "fewer than 6 tasks moved" |
| 2 | 1 | 3, 2 | 5 | - | no gain | The same |
| 3 | 0 | 4, 4 | 8 | 8 | no gain | *No gain*, "no more tasks moved than between A and A′" |
| 4 | 0 | 4, 4 | 8 | 3 | unclear | *Unclear* |
| 5 | 3 | - | 4 | - | **cannot occur** | With 4 moved the net is even. The nearest are the next two rows |
| 5a | 3 | 3, 0 | 3 | - | **no sentence covers it** | - |
| 5b | 3 | 4, 1 | 5 | - | **no sentence covers it** | - |
| 6 | 5 | 6, 1 | 7 | - | clearly better | *Clearly better* |
| 7 | -4 | 0, 4 | 4 | - | no gain | *No gain*, "fewer than 6 tasks moved" |
| 8 | -5 | 0, 5 | 5 | - | **two sentences: no gain, and "A clearly better"** | *No gain*, "fewer than 6 tasks moved"; and Hugo's sentence |

**Further cases that show a gap or an overlap:**

| | Net | Arm: won, lost | Moved | Moved in A′ | Reading | The sentence that decides |
|---|---|---|---|---|---|---|
| 9 | 4 | 4, 0 | 4 | - | **no sentence covers it** | - |
| 10 | 2 | 5, 3 | 8 | 3 | **open** | *Unclear*, if a net of 2 is "a small net"; if not, none |
| 11 | 2 | 5, 3 | 8 | 8 | **no sentence covers it** | - |
| 12 | 5 | 7, 2 | 9 | - | **no sentence covers it** | 2 lost, so not clearly better. If A′ moved fewer than 9, *unclear* would cover it only if 5 were "a small net" |
| 13 | -5 | 1, 6 | 7 | 7 | **two sentences: no gain, and "A clearly better"** | *No gain*, "no more tasks moved than between A and A′"; and Hugo's sentence |
| 14 | -5 | 1, 6 | 7 | 3 | **two sentences: unclear, and "A clearly better"** | *Unclear*, and Hugo's sentence |

**What this shows. None of it is decided here.**

- **A net of 2 to 4 has no word of its own.** The old definition of *unclear* began with "everything else". Ivy's words do not, and they are folded as she wrote them. The round and the hypotheses are still covered. Step 2 has the row "Anything else: Unclear". Step 3 (b) has "between *no gain* and clearly better than A". The hypotheses say "Anything between the two lines is inconclusive". Section 5 says a difference of 2 to 4 is not acted on. Only the word for the single arm is missing.
- **The same holds for a net of 5 or more with 2 or more lost.**
- **"A small net" has no number.** It is certain only for a net of 1 or less.
- **"A clearly better" always stands on top of *no gain* or *unclear*.** Hugo's word is "reported as", which can be read as a label beside the other reading or in its place. In case 14 the hypothesis would be inconclusive although A is clearly better than the arm.

A script went through every count of tasks won and lost among 16 with every count for A′. *Clearly better*, *no gain* and *unclear* never apply together. The cases without a sentence are the nets of 2 to 4, and the nets of 5 or more with 2 or more lost. In that count, "a small net" was taken as 1 or less.

## 4. Does the table of 22 combinations in CHANGES-3.md still hold?

**Yes. The same 15 rows can occur, the same 7 cannot, and each leads to the same line.** The script went again through all 245,157 ways in which 16 tasks can be solid or not in A, C\* and C, leaving out the 82,566 where A is solid on 10 or more, this time with every count of tasks moved for A′ from 0 to 16. Wherever (c) is read, exactly one of its lines applied. As before, B is not in that count.

**What changes is which results fall in six of the rows, and what is said around the table:**

| Rows | What changes |
|---|---|
| 1, 2 and 3 | A C\* with a net of 1 or less, 6 or more tasks moved, and no more moved than in A′ now shows *no gain*. It goes to row 1 or 2 and no longer to row 3. A C\* with fewer than 6 moved stays in row 1 or 2 whatever A′ did |
| 12, 13 and 14 | The same with C on 12 or more: to row 12 or 13 and no longer to row 14 |
| 5, 7, 8, 9 and 11 | No change, unless C\* wins only with the marked tasks. Then (c) is not read for C\*, and step 3 is not read as "entries help". Until now this was open |
| 19 to 22 | No change. With the marked tasks only, (c) is closed twice |
| 1 to 3, the lead in (d) | It now has a line: C\* clearly better than C, and A clearly better than C |

Two sentences around that table no longer hold. "*Unclear* is defined as everything that is neither clearly better nor *no gain*" has lost its ground in the definitions, though the value "between" still has its line in (b). And in "Facts outside the table", the sentence on point 4 and on 6 or more tasks moved in A′ is void.

## 5. Two ways to fold, and gaps

**Could be folded two ways, and the way taken**

1. **"Unclear" without "everything else".** Ivy's sentence could replace the whole definition or only its second half. I took it word for word as the whole definition. That opens the gap on nets of 2 to 4.
2. **"It does not count towards "unclear twice"."** Ivy gave this earlier, beside "cannot refute H1 to H3", for a round in which A′ moves 6 or more. Her new message does not name it. I took it out with the rest of the sentence, because it speaks of a round whose readings were forced to unclear, and because Hugo's new statement says that unclear twice counts as one "no gain". **Ivy may want to confirm that it goes.**
3. **"The new line holds from the next round."** Taken out as well: no new line is set any more, since A′'s own count is used.
4. **"The unclear line of 6 is inside the noise too."** Kept. It is the reason for the second half of the new *no gain*.
5. **The reason "the vocabulary then plainly changes behaviour".** Kept as a sentence of its own, so that Ivy's words stand unmixed.
6. **Step 3 (b), "between".** It said that everything between is "*unclear* as defined above". That is no longer true of a net of 2 to 4, so "which is" became "or". What the line does is the same.
7. **C\* and the marked tasks.** The sentence stands in step 3 only. The opening of step 5, "and for C\* too when it is clearly better than A", stays word for word, and so does the paragraph in section 2 that says when C\* is compared with C.

**Gaps. Nothing was filled in.**

1. The cases in part 3 that no sentence covers, or that two cover.
2. **Hugo's statement on no effect is true only for a net of 1 or less.** An arm with no effect can also win 2 or more net by chance, and then it does not read *no gain* even when fewer than 6 tasks moved. A calculation shows the size. It supposes that all three arms are solid on each task with the same chance, from 0.1 to 0.5, task by task, and it keeps only the rounds that steps 0 and 1 let go on.

   | With no effect | Share that reads *no gain* |
   |---|---|
   | Fewer than 6 moved | 77 to 83 in 100, not always |
   | 6 or more moved | 14 to 36 in 100 |
   | 6 or more moved, and a net of 1 or less | 25 to 52 in 100. It is near half only when A′ usually moves many tasks too |

   His sentence is folded as he gave it. **He and Ivy should see this before the record is written**, because the sentence is there so that the paper does not claim more than it does.
3. **"A clearly better" and the steps.** No step says what follows from it, except the lead in (d) of step 3. An arm can read *no gain* and "A clearly better" at once and still count in "Both show no gain".
4. **If the share favours length on the controls, the measure is changed**, but to what is not said, nor how strong the effect must be, nor whether the measure for the neighbours on the other tasks changes with it. Both use the same one.
5. **Arm D.** It is run "only when C\* is clearly better than A". Whether that holds when C\* wins only with the marked tasks is not said.
6. **Still open from `CHANGES-3.md`, part 5:** the two small ones for the script (gap 6 there).

## 6. The blanks and the hypotheses

Counted by a script in `record.json`: **19 blanks** in `configuration`, the same ones as in `CHANGES-3.md`, part 7, word for word; none was filled or added. **6 hypotheses**: H1, H2, H3, H0-B, H0-C and H0-C\*.

`record.json` is valid JSON. The dry run has not been run on this version.
