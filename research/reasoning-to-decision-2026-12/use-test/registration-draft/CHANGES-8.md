# What changed after Ivy and Hugo read section 6 from start to end, 23 Dec 2026

Keep this file from any AI that does the tasks, writes entries for arm D or has yet to mark. It holds no expected answer.

Sources: the last two sections of `RULINGS-from-Ivy-on-registration.md`, `CHANGES-6.md`, `CHANGES-7.md`, `DESIGN.md` and the registration draft, all at commit `0430c140`.

**In short.** Both readings are folded in. Going through every possible result by script finds no hole and no overlap in step 2 or step 3 after the edits (`ENUMERATION.md`). Four things need a word before recording; they come first in part 5.

## 1. Every sentence, before and after

### Section 6

7 sentences changed, 1 was removed, and the rest of these rows are new text.

| | Where | Before | After | What, and from whom |
|---|---|---|---|---|
| 1 | Under the table of the four words, a new paragraph | (none) | Three words, defined once for all that follows. *Loaded*, or *loaded by default*: given to phase agents and platform agents by default in real work, in that arm's form: B as the whole file in view, C as the look-up tool offered. *Held back*: not acted on, and reported with its reason, until a person or a later round explains it; no "what we do" of any row is acted on until that explanation is written and agreed. *Weak*: reported, used only to keep an arm out, refuting nothing, and counting towards nothing else. | Added, 5 pieces. Ivy's three definitions, with Hugo's additions |
| 2 | Step 0 | Read A′ against A first, by the same rule, before B or C is opened. | Read A′ against A first, by the same rule, before any other arm is opened. | Changed. Hugo. **Awaits Ivy's yes** |
| 3 | Step 0, after "unable to tell" | (none) | A round that step 0 ends refutes no hypothesis and supports none, H0 included. What follows from it is only that an arm showing harm is not loaded. | Added. Hugo's words |
| 4 | The same | (none) | Only step 4 is read in such a round, and only to keep an arm out: an arm that loses 2 or more controls, or that A beats clearly, is not loaded, its hypothesis reads inconclusive, and the controls are run again. | Added. Ivy's words |
| 5 | Step 0, last sentence | "Reaches" means the same measure, and it compares sizes: a net of 2 to 4 between real arms is uninterpretable only if the size of the net of A′ against A, whatever its sign, reaches it, and a count of tasks moved only if the tasks moved between A and A′ are equal to it or more. | (none) | Removed. Both |
| 6 | Step 1, first line | An arm is clearly better only with 5 net tasks won, so arm A must leave at least 5 unsolved, with room for one loss. | An arm is clearly better only with 5 net tasks won, so arm A must leave at least 5 unsolved; we ask for more room than the bare 5, so that one clear win is not the only result the test could show. | Changed. Hugo. **Awaits Ivy's yes** |
| 7 | Step 3 (b) | C\* clearly better than A: they do. | C\* clearly better than A: they do, unless the second reading below takes it away. | Changed. Ivy |
| 8 | Step 3 (c), second line | C not clearly better than A, and C\* not clearly better than C: the same reading, weaker. | C not clearly better than A, and C\* not clearly better than C, and C not clearly better than C\*: the same reading, weaker. | Changed. Hugo. **Awaits Ivy's yes** |
| 9 | Step 3, "C\* is read twice" | (none) | The reading on all 16 decides, and the smaller set, the tasks left when the marked tasks are taken out, can only take a win away; only *clearly better* is read on it. | Added. Ivy; "only *clearly better*" from Hugo; what the smaller set is, from the task given to me |
| 10 | The same, at the end | (none) | If C\* is clearly better than A only on the smaller set, nothing follows: write it down as a lead. | Added. Ivy; both call it a lead |
| 11 | Step 3, arm D | Arm D, the new entry form, is run only after C\* has shown that entries help when found, so only when C\* is clearly better than A. | Arm D, the new entry form, is run only after C\* has shown that entries help when found, so only when C\* is clearly better than A, and clearly better than A on the smaller set too. | Changed. Ivy; Hugo the same in substance |
| 12 | Step 4 | If an arm loses 2 or more of the 4 controls that A holds, H0 is refuted for that arm and it is not loaded by default, whatever step 2 said. | If an arm loses 2 or more of the 4 controls that A holds, H0 is refuted for that arm, except in a round that step 0 ended, and it is not loaded by default, whatever step 2 said. | Changed. Ivy |
| 13 | Step 4 | Towards shrinking the work, this harm counts when step 1 ended the reading and does not count when step 0 ended it. | Towards shrinking the work, this harm counts when step 1 ended the reading and the other arm also shows harm, and does not count when step 0 ended it. | Changed. Ivy; Hugo the same in substance |

### Outside section 6

| | Where | Before | After | What, and from whom |
|---|---|---|---|---|
| 14 | History, a new item 10 | (none) | **Section 6 read from start to end, 23 Dec 2026.** Ivy and Hugo each read it as one text without seeing the other's reading. Both say it holds, and both listed what was still to put right. That is folded in: what a round that step 0 ended can say, the second reading of C\*, harm by one arm when step 1 ended the reading, and three words defined under the table. Two repairs that only Hugo asked for (step 1, first line, and step 3 (c), second line) and one small change of his in step 0 await Ivy's yes. Steps 2 and 3 were then checked by going through every possible result by script (`registration-draft/enumerate_steps.py`, `registration-draft/ENUMERATION.md`). `registration-draft/CHANGES-8.md` shows each sentence before and after. | Added |
| 15 | "Before any run", item 6 | What remains before recording is Ivy's reading of section 6 from start to end, Hugo's reading of the same, the blanks, and the owner's yes to the cost of the trial runs and the run. | Both have read section 6 from start to end. What remains before recording is Ivy's yes to two repairs and one small change that Hugo asked for in his reading, the points still open in `registration-draft/CHANGES-8.md`, the blanks, and the owner's yes to the cost of the trial runs and the run. | Changed, and one sentence added |
| 16 | "The hypotheses", H1, "Refuted if" | B shows *no gain* or *A clearly better* against A by the table of section 6 (for *A clearly better*, with the exception in step 4) | B shows *no gain* or *A clearly better* against A by the table of section 6 (except in a round that step 0 ended) | Changed. Follows from the new step 0, which also covers *no gain* |
| 17 | "The hypotheses", H2, "Refuted if" | C shows *no gain* or *A clearly better* against A by the table of section 6 (for *A clearly better*, with the exception in step 4) | C shows *no gain* or *A clearly better* against A by the table of section 6 (except in a round that step 0 ended) | Changed. Follows from the new step 0, which also covers *no gain* |
| 18 | "The hypotheses", H3, "Refuted if" | C\* shows *no gain* or *A clearly better* against A by the table of section 6 (for *A clearly better*, with the exception in step 4) | C\* shows *no gain* or *A clearly better* against A by the table of section 6 (except in a round that step 0 ended) | Changed. Follows from the new step 0, which also covers *no gain* |
| 19 | "The hypotheses", H0-B, "Refuted if" | B loses 2 or more of the controls that A holds | B loses 2 or more of the controls that A holds (except in a round that step 0 ended) | Changed. Follows from "H0 included" |
| 20 | "The hypotheses", H0-C, "Refuted if" | C loses 2 or more of the controls that A holds | C loses 2 or more of the controls that A holds (except in a round that step 0 ended) | Changed. Follows from "H0 included" |
| 21 | "The hypotheses", H0-C\*, "Refuted if" | C\* loses 2 or more of the controls that A holds | C\* loses 2 or more of the controls that A holds (except in a round that step 0 ended) | Changed. Follows from "H0 included" |
| 22 | The paragraph under that table | In a round that step 0 ended, the hypothesis then reads inconclusive (section 6, step 4). | In a round that step 0 ended, every hypothesis reads inconclusive, H0 included (section 6, steps 0 and 4). | Changed. Follows from the new step 0 |

Rows 16 to 22 were not asked for by name. Without them the table of hypotheses, which is what gets registered, would contradict the new step 0.

### In the record

| Field of `record.json` | What changed |
|---|---|
| `experiment.methodology` | Section 6 is the new text. The first paragraph names this round. One sentence says what the role "control" of arm C\* means. `enumerate_steps.py` is named in "Fixed before any run", item 4. "The second reading of C\*" has the two new sentences on the smaller set |
| `experiment.hypothesis`, and `refuted_if` of all six hypotheses | The same changes as in "The hypotheses" of the paper |
| `inconclusive_if` of all six | "or step 0 ended the round". For H1 to H3 it replaces "or A clearly better in a round that step 0 ended" |
| `configuration.four_words_check` | The blank now asks for the commit and hash of `enumerate_steps.py` too. I widened this blank and did not add another |
| Arm `c-star`, `role` | `candidate` is now `control` |
| Metric `controls_lost_vs_a`, description | "except in a round that step 0 ended" is added after "2 or more refutes H0 for that arm" |

**The role.** I read the command's code (`lib/commands/experiments.mjs`) and the table's definition (`experiments/schema.sql`) on `main`. Both allow `control`, and neither asks for a candidate in a comparison. So nothing there should refuse it. The dry run has not been run on this version.

`README.md` was brought up to date. Its last line, which said that the dry run accepts "this version", is gone, because the version has changed. `SECTION-6-to-read.md` has the new section 6 and the new hypotheses, and its list of words that the paper never defines is replaced by a pointer to where they are now defined.

## 2. How it was checked that nothing else in section 6 changed

- A script made each edit only where the old text stood exactly once.
- A second script read the written paper back and undid each edit. Section 6 and the whole paper came out identical to the old ones, character for character.
- It cut both versions of section 6 into sentences and table cells (146 pieces before, 155 after) and compared them. The differences are rows 1 to 13 and no others. The same was done for the rest of the paper: rows 14 to 22 and no others.
- Section 6 stands once in the methodology of the record, at its end, and once in `SECTION-6-to-read.md`, at its end. Both are the same as in `DESIGN.md`, character for character.
- Every quotation in part 1 of `SECTION-6-to-read.md` was looked up in `DESIGN.md` and stands there.
- Field by field, the old and the new record differ only in the fields named above. The file is valid JSON.

**The point to confirm: harm by one arm beside a clearly better one does not shrink the work.** The text gives this result, but no sentence says it outright. The harm row counts a round only when A beats both arms, or when the other arm shows *no gain*; the rows with a clearly better arm count nothing. Left as it is, as Ivy and Hugo both asked.

## 3. Where their words differed, and which I took

| Point | Ivy | Hugo | Taken |
|---|---|---|---|
| A round that step 0 ended | "Such a round confirms and refutes no hypothesis, H0 included", and what is still read | "refutes no hypothesis and supports none, H0 included", and what follows | Hugo's two sentences, then Ivy's on what is read |
| Step 4's exception for such a round | Wants it | Says step 4 then needs none | Kept, in a short form, for a reader of step 4 alone |
| Harm by one arm when step 1 ended the reading | "counts when step 1 ended the reading and the other arm also shows harm" | The same in substance, with the reason | Ivy's. That the arm is not loaded and its hypothesis is refuted already stood in step 4 |
| The smaller set | "can only take a win away" | The same, and only "clearly better" is read on it | Ivy's, with his addition |
| Loaded | "given to the AI agent by default in real work, in that arm's form" | To phase agents and platform agents "without their asking"; the form of each arm | Ivy's, with his two kinds and his forms. "By default" stands for "without their asking" |
| Held back | Until "a person or a later round explains it" | Until the explanation "is written and agreed"; no "what we do" is acted on | Ivy's, then his. "With its numbers" was left out |
| Weak | "refuting nothing" | "counted towards nothing else" | Both |
| The role of C\* | "control" | "control", and not one of the 4 control tasks | Hugo's sentence, with Ivy's "never loaded" |

Only Hugo has rows 2, 6 and 8. Only Ivy has row 7.

## 4. The enumeration, in three lines

- **Step 3, before:** with (c) taken alone, 10 of 245,157 results get two lines, Hugo's case among them. With the ceiling in (a) applied, none. **After:** none, either way.
- **Step 2:** each arm gets exactly one row in all 245,157 results.
- **So `CHANGES-6.md` was not wrong.** It called this case impossible only for C under 12 (its row 10) and listed it as possible for C on 12 or more, where (c) is not read (its row 21). In Hugo's case C is solid on 12. His repair does no harm and makes (c) clear by itself, so it is folded in. Ivy should know this before she says yes.

## 5. Two ways to fold, and new gaps

**To settle before recording. Nothing was filled in.**

1. **"Weak" and exactly 2 controls lost.** *Weak* now means "refuting nothing". Section 5 still says "H0 refuted on exactly 2 controls is weak", and the record says it twice (the methodology, and the metric `controls_lost_vs_a`). By the new definition such a loss does not refute H0; by step 4 and the hypotheses it does. This can change a verdict. Either section 5 needs another word, or step 4 needs 3 controls to refute.
2. **The corrected reason in step 1 still does not give the number 10.** With A solid on 10, 6 tasks are unsolved. That is already more than the bare 5, and an arm can be clearly better in 3 ways. By the new sentence the line could stand at 11, where only 1 way is left. The number 10 is stricter than its reason asks for.
3. **What H1 and H2 read when step 1 ended the reading and there is no harm.** The verdict is "cannot tell", and no sentence says that the hypothesis is then inconclusive. The record's `inconclusive_if` does not cover it either. For step 0 this is now said.
4. **The second line of (c) when C is solid on more tasks than C\*.** The line then says "the same reading, weaker", which is that finding the entries is the problem. The script finds 339 such results out of the line's 8,792. For example A 2, C 11, C\* 7: C won 8 against C\* and lost 4, and against A it won 11 and lost 2.

**Smaller**

5. **Held back, and an arm that does harm.** "No "what we do" of any row is acted on" could be read to stop the row that keeps a harmful arm out. Step 4 says that the arm is not loaded "whatever any other line says", so I read harm as the exception.
6. **Held back: agreed by whom?** Not said. Ivy's "a person or a later round" and Hugo's "written and agreed" stand side by side. Whether a platform agent may stand for "a person" is already put to the owner for another place.
7. **"The other arm also shows harm" in step 4.** I read it as B and C, and as harm on the 16 tasks, because the sentence says "this harm". Harm on the controls by the other arm is not named.
8. **Step 0 has two sentences that can both fit:** a net of 3 or more ends the round, and with 6 or more tasks moved "the round then goes on". The opening settles it, since the first line that applies decides. The new sentences now stand between the two, so a reader may miss it.
9. **"Weaker" in the second line of (c)** is not *weak* as now defined. The text does not say so.

## 6. Every earlier gap, brought up to date

**Settled in this round:** from `CHANGES-7.md`, part 6, gaps 1 (arm D), 2 (the smaller set) and 3 ("Reaches"); from its part 5, points 4 (one arm does harm when step 1 ended), 5 (harm on the controls when step 0 ended) and 6 (any other result in such a round), and the role of C\*.

**Still open**

| | The gap | Where it was raised | Can it wait for the arm texts? |
|---|---|---|---|
| 1 | "No harm on the controls" with exactly 1 control lost: is the arm then cleared? By the words of step 4 it would be | `CHANGES-7.md`, part 5, point 7 | No. It is in section 6 |
| 2 | An arm kept out for harm on the controls only. Step 0 and step 4 say the controls are run again; clearing the arm asks for a whole later round | The same, point 8 | No. It is in section 6 |
| 3 | A cleared arm that falls in "Both show no gain" or "Anything else": is it loaded? | The same, point 9 | No. It is in section 6 |
| 4 | Whether an arm kept out for harm runs again in the second round | The same, point 10 | No. It is in section 6 |
| 5 | If the share of words favours length on the controls, the measure is changed. Not said: to what, how strong the effect must be, and whether the measure for the neighbours changes too | The same, part 6, gap 4 | Yes |
| 6 | An entry found through its Avoid line and also by a name in code: does it carry the mark? | The same, gap 5 | Yes |
| 7 | The words of an avoided term: counted before or after the common words are removed? | The same, gap 6 | Yes |

Gaps 1 to 4 matter only after a round in which an arm did harm. The record cannot be corrected, so they are still best settled before it.

**The first reader's six points** (`NOTES.md`), as before. They can wait, but 25 and 27 have no blank that holds them and could be lost.

| Point | What is open | Is there a blank that holds it? |
|---|---|---|
| 18 | How arm C\* presents the entries, and whether it is told that some are distractors | `arm_texts_and_look_up` names the first half |
| 20 | "A random order of runs": over everything, or within a task or an arm; and whether all arms run on the same day | `runs.order_seed` holds the seed and the method. The day is not named |
| 22 | Which model | `model_under_test` |
| 25 | What counts as a disagreement in the check of 24 | **None** |
| 26 | Who "a person" is, also for the two texts that test the second reader | `check_of_24.scored_by` holds the first half |
| 27 | "Opened the entry the task depends on": any of several, or all; and whether it is measured for C\* | **None** |

## 7. The blanks and the hypotheses

Counted by a script in the new `record.json`: **20 blanks** in `configuration`, the same as before. The methodology marks 9 places and the first link 1: 30 places to fill in all. **6 hypotheses**: H1, H2, H3, H0-B, H0-C and H0-C\*.

The dry run has not been run on this version.
