# What changed where the steps had not expected "A clearly better", 23 Dec 2026

Keep this file from any AI that does the tasks, writes entries for arm D or has yet to mark. It holds no expected answer.

Sources: the last section of `RULINGS-from-Ivy-on-registration.md` (Hugo's message, Ivy's message, and Ivy's second message after reading his), `CHANGES-5.md`, `CHANGES-3.md` part 2, `DESIGN.md` and the registration draft, all at commit `6cbba311`.

**In short.** All four agreed points are folded in. Every combination of step 3 that can occur has its line. Every combination of step 2 has its row, but two need an agreed sentence to be read in one particular way, and one row does not say what comes next (part 4). Ivy should look at those three.

*A clearly better* always means that the arm is clearly worse than arm A.

## 1. Every sentence, before and after

### Section 6

Two sentences changed (rows 1 and 11). Everything else is new. No sentence was removed.

| | Where | Before | After | What, and from whom |
|---|---|---|---|---|
| 1 | After the table of the four words | The share depends on how many tasks A′ moves, so it is known only after the trial runs, which measure how many tasks move between two identical arms. | The share depends on how many tasks A′ moves, so it is known only after the round, from step 0's own A′ against A; the trial runs cannot give it, because whether a task moved depends on its being solid in all three runs of an arm, and they are one run of each task. | Changed. Point 4; Hugo, taken by Ivy |
| 2 | Step 2, a new first row, "Result" | (none) | An arm that A beats clearly (it reads *A clearly better*) | Added. Point 2; Ivy. The bracket ties her words to the table |
| 3 | The same row, "What it means" | (none) | That arm does harm on these tasks | Added; Ivy |
| 4 | The same row, "What we do" | (none) | It is not loaded by default, whatever the other rows say. | Added; Ivy |
| 5 | The same | (none) | If A beats both clearly, neither is loaded. | Added; Ivy ("neither is loaded"). It is a sentence in the row and not a row of its own |
| 6 | The same | (none) | One round is enough for harm, unlike "no gain", because on harm we err to the safe side. | Added; Ivy |
| 7 | The same | (none) | Harm counts at least as much as a "no gain" towards shrinking the work. | Added; Hugo, taken by Ivy |
| 8 | The same | (none) | The other arm is read by the remaining rows as if alone | Added; Ivy |
| 9 | Step 3 (b), a new first line | (none) | C\* reads *A clearly better*: handing over the entries did harm. | Added. Point 1; Ivy's words, Hugo's place |
| 10 | The same | (none) | This counts against the on-demand forms as *no gain* does, and more: (c) is not read, arm D is not run, C\* is not loaded by default, and the hold-back line below applies as for *no gain*. | Added; Ivy, with Hugo's "(c) is not read" |
| 11 | Step 3 (b), the hold-back line | If B or C is clearly better than A while C\* shows no gain, the whole file or the look-up helps and the same entries in hand do not, so something other than meaning is at work, such as more text. | If B or C is clearly better than A while C\* shows no gain or reads *A clearly better*, the whole file or the look-up helps and the same entries in hand do not, so something other than meaning is at work, such as more text. | Changed; Ivy |
| 12 | Step 4, after "whatever any other line says." | (none) | This holds even when step 0 or step 1 ends the reading, as it does for harm on the controls. | Added. Point 3; both |
| 13 | The same | (none) | When step 0 ended the round, it is reported as weak, because the noise was too large to trust the line, and the arm still is not loaded until a later round clears it. | Added; both, the reason from Hugo |
| 14 | The same | (none) | When step 1 ended the reading because A was already solid on 10 or more, it is not weak: an arm that loses tasks A holds solidly has plainly done harm. | Added; Hugo, taken by Ivy |

### Outside section 6

| | Where | Before | After | What |
|---|---|---|---|---|
| 15 | History, a new item 8 | (none) | **Where the steps had not expected "A clearly better", 23 Dec 2026.** Making it a word of its own showed four places. Hugo and Ivy answered without seeing each other's answer, and then agreed on all four. In section 6, step 3 (b) has a line for it and step 2 a first row; step 4 says that it holds even when step 0 or step 1 ends the reading; and the sentence on how often the rule misses no longer says that the trial runs measure it. No runs are added. `registration-draft/CHANGES-6.md` shows each sentence before and after. | Added |
| 16 | "Before any run", item 6 | (none) | They also agree on the four places where the steps had not expected *A clearly better*. | Added |
| 17 | The same | What remains before recording is Ivy's reading of this text, the points named in `registration-draft/CHANGES-5.md`, and the blanks. | What remains before recording is Ivy's reading of this text, the blanks, and the owner's yes to the cost of the trial runs and the run. | Changed |

### In the record

Only one field of `record.json` differs, `methodology`. In it, section 6 is the new text, and one phrase of the first paragraph changed:

| Before | After |
|---|---|
| the rewrite of step 3, and the table of the four words, folded into its text | the rewrite of step 3, the table of the four words, and what follows when an arm reads "A clearly better", folded into its text |

`README.md` of the draft was brought up to date. Its last line, which said that the dry run accepts "this version", is gone: it contradicted the line above it, and it is not true of this version.

## 2. How it was checked that nothing else in section 6 changed

- A script made each edit only where the old text stood exactly once.
- It then read the written file back, put the old text in place of each edit, and compared. Section 6 came out identical to the old one, character for character. So did the whole paper.
- It split both versions of section 6 into sentences and table cells and compared the two lists. The differences are rows 1 to 14 above and no others.
- It compared every field of the old and the new record: `methodology` alone differs. The new section 6 stands there once, at the end, character for character. The file is valid JSON.

## 3. The whole table of step 3

A dash means that the fact does not choose the line. The examples are counts of solid tasks; the counts alone do not decide, since the words also ask how many tasks were won and lost. "Hold-back" is the line of (b) that begins "If B or C is clearly better than A while C\*". The lines of (b) are named by their words here, because a new first line has moved the others down.

| | C solid on | C\* against A | B or C clearly better than A | C\* clearly better than C | C clearly better than A | C clearly better than C\* | The line that applies now | Example |
|---|---|---|---|---|---|---|---|---|
| 1 | under 12 | no gain | no | - | - | - | **(b), "no better than A"**: the entries do not help even in hand | A 9, C\* 10, C 11 |
| 2 | under 12 | no gain | yes | - | - | - | **(b), "no better than A"**, with the hold-back on top | A 6, C\* 7, C 11 |
| 3 | under 12 | unclear | - | - | - | - | **(b), "unclear"**: changes nothing | A 9, C\* 14, C 11 |
| 4 | under 12 | clearly better | - | yes | yes | yes | cannot occur: reason 1 | - |
| 5 | under 12 | clearly better | - | yes | yes | no | (b), "clearly better", then **(c), first line**: finding is the problem | A 6, C\* 16, C 11 |
| 6 | under 12 | clearly better | - | yes | no | yes | cannot occur: reason 1 | - |
| 7 | under 12 | clearly better | - | yes | no | no | (b), "clearly better", then **(c), first line**: finding is the problem | A 9, C\* 16, C 11 |
| 8 | under 12 | clearly better | - | no | yes | yes | (b), "clearly better", then **(c), fourth line**: a lead about the handed-over text | A 1, C\* 6, C 11 |
| 9 | under 12 | clearly better | - | no | yes | no | (b), "clearly better", then **(c), third line**: entries help and the look-up finds them | A 6, C\* 15, C 11 |
| 10 | under 12 | clearly better | - | no | no | yes | cannot occur: reason 3 | - |
| 11 | under 12 | clearly better | - | no | no | no | (b), "clearly better", then **(c), second line**: the same reading, weaker | A 9, C\* 15, C 11 |
| 12 | 12 or more | no gain | no | - | - | - | **(b), "no better than A"**: the entries do not help even in hand | A 9, C\* 10, C 14 |
| 13 | 12 or more | no gain | yes | - | - | - | **(b), "no better than A"**, with the hold-back on top | A 9, C\* 10, C 16 |
| 14 | 12 or more | unclear | - | - | - | - | **(b), "unclear"**: changes nothing | A 9, C\* 14, C 16 |
| 15 | 12 or more | clearly better | - | yes | yes | yes | cannot occur: reason 1 | - |
| 16 | 12 or more | clearly better | - | yes | yes | no | cannot occur: reason 2 | - |
| 17 | 12 or more | clearly better | - | yes | no | yes | cannot occur: reason 1 | - |
| 18 | 12 or more | clearly better | - | yes | no | no | cannot occur: reason 2 | - |
| 19 | 12 or more | clearly better | - | no | yes | yes | **(b), "clearly better"** only; the ceiling (a) closes (c) | A 6, C\* 11, C 16 |
| 20 | 12 or more | clearly better | - | no | yes | no | **(b), "clearly better"** only; the ceiling (a) closes (c) | A 9, C\* 16, C 16 |
| 21 | 12 or more | clearly better | - | no | no | yes | **(b), "clearly better"** only; the ceiling (a) closes (c) | A 4, C\* 9, C 14 |
| 22 | 12 or more | clearly better | - | no | no | no | **(b), "clearly better"** only; the ceiling (a) closes (c) | A 9, C\* 16, C 14 |
| 23 | under 12 | A clearly better | no | - | - | - | **(b), new first line**: handing over the entries did harm | A 9, C\* 4, C 11 |
| 24 | under 12 | A clearly better | yes | - | - | - | **(b), new first line**, with the hold-back on top | A 6, C\* 1, C 11 |
| 25 | 12 or more | A clearly better | no | - | - | - | **(b), new first line**: handing over the entries did harm | A 9, C\* 4, C 14 |
| 26 | 12 or more | A clearly better | yes | - | - | - | **(b), new first line**, with the hold-back on top | A 9, C\* 4, C 16 |

**Yes: every row that can occur has exactly one line of (b), and where (c) is open, exactly one line of (c).** 19 of the 26 rows can occur and 7 cannot. In rows 2, 13, 24 and 26 the hold-back is read on top of that line, by design; it does not contradict it.

**Why 7 rows cannot occur** (from `CHANGES-3.md`):

- *Reason 1.* C\* and C cannot each be clearly better than the other.
- *Reason 2.* If C is solid on 12 or more, C\* clearly better than C would need 17 solid tasks, and there are 16.
- *Reason 3.* C\* clearly better than A and C clearly better than C\* put C at least 10 above A. With C on 11 or fewer, A is solid on 1 at most, so C can lose 1 at most, and C is then clearly better than A.

**How it was checked.** A script written for this round went through all 245,157 ways in which 16 tasks can be solid or not in A, C\* and C, left out the 82,566 where A is solid on 10 or more (step 1 ends the reading there), and tried every count for A′ from 0 to 16. It found the same 19 rows and no others, and exactly one line of (c) in every case where (c) is read. B is not in that count; it can only make the "yes" of rows 2, 13, 24 and 26 easier to reach.

## 4. The whole table of step 2

Each arm reads one of four words against A. B against C matters only when both are clearly better than A. "Harm row" is the new first row. The examples are solid tasks of A, B and C.

| | B against A | C against A | B against C | The row that applies | Example |
|---|---|---|---|---|---|
| 1 | clearly better | clearly better | B clearly better | "Both are, and B is clearly better than C" | 6, 16, 11 |
| 2 | clearly better | clearly better | C clearly better | "Both are, and C is clearly better than B" | 6, 11, 16 |
| 3 | clearly better | clearly better | no gain | "Both are, and neither is clearly better than the other" | 7, 12, 12 |
| 4 | clearly better | clearly better | unclear | "Both are, and neither is clearly better than the other" | 7, 12, 12, with 3 tasks solid only in B and 3 only in C |
| 5 | clearly better | no gain | - | "B is clearly better than A, C is not" | 7, 12, 7 |
| 6 | clearly better | unclear | - | "B is clearly better than A, C is not" | 7, 12, 9 |
| 7 | clearly better | A clearly better | - | Harm row for C; for B, "B is clearly better than A, C is not" | 7, 12, 2 |
| 8 | no gain | clearly better | - | "C is clearly better than A, B is not" | 7, 7, 12 |
| 9 | no gain | no gain | - | "Both show no gain" | 7, 7, 7 |
| 10 | no gain | unclear | - | "Anything else" | 7, 7, 9 |
| 11 | no gain | A clearly better | - | Harm row for C; for B, **two ways: see (a)**. Way taken: "Both show no gain" | 7, 7, 2 |
| 12 | unclear | clearly better | - | "C is clearly better than A, B is not" | 7, 9, 12 |
| 13 | unclear | no gain | - | "Anything else" | 7, 9, 7 |
| 14 | unclear | unclear | - | "Anything else" | 7, 9, 9 |
| 15 | unclear | A clearly better | - | Harm row for C; for B, "Anything else" | 7, 9, 2 |
| 16 | A clearly better | clearly better | - | Harm row for B; for C, "C is clearly better than A, B is not" | 7, 2, 12 |
| 17 | A clearly better | no gain | - | Harm row for B; for C, **two ways: see (a)**. Way taken: "Both show no gain" | 7, 2, 7 |
| 18 | A clearly better | unclear | - | Harm row for B; for C, "Anything else" | 7, 2, 9 |
| 19 | A clearly better | A clearly better | - | Harm row, for both arms. **What comes next is not said: see (b)** | 7, 2, 2 |

**All 19 combinations can occur** (the same kind of script, with A, B and C). **Rows 1 to 10, 12 to 16 and 18 have exactly one row for each arm.** The other three:

- **(a) Rows 11 and 17: one arm does harm and the other shows no gain.** The other arm is read "by the remaining rows as if alone", but the row for *no gain* says "Both show no gain". Read strictly, only one arm shows it, so the row is "Anything else". Read "as if alone", and with harm counting "at least as much as a "no gain"", the row is "Both show no gain". I took the second. The first would make this round worth half a "no gain", so harm would count for less than no gain, which the new row forbids. Either way a second round on at least 16 different tasks is run; the two ways differ in how much this round counts towards shrinking the work.
- **(b) Row 19: both arms do harm.** Neither is loaded. The harm row does not say whether a second round is run, as the rows for *no gain* and for "Anything else" do. By "at least as much as a "no gain"", the round counts as at least one of the two that shrink the work. Whether it can count for more is not said.

## 5. The other steps and the hypotheses

| | Is "A clearly better" handled, or can it not arise? |
|---|---|
| Step 0 | Cannot arise as a word for an arm: it reads only A′, by its own line of 3 net tasks. An arm that reads it when step 0 ends the round is handled in step 4: not loaded, reported as weak |
| Step 1, A solid on 10 or more | Handled in step 4: not loaded, and not weak |
| Step 1, no arm solid on more than 3 | Cannot arise: A must hold at least 5 tasks to beat an arm by 5 |
| Step 4 | Handled for the 16 vocabulary tasks, by the sentence of the last round and the three new ones. The part on the 4 controls counts controls lost, so the word cannot arise there |
| Step 5 | Cannot arise: it is read only for arms that are clearly better than A |
| H1, H2, H3 | Handled: it refutes the hypothesis of that arm, by the table of hypotheses, the paragraph under it and step 4 |
| H0-B, H0-C, H0-C\* | Cannot arise: they count controls lost |

## 6. Two ways to fold, and gaps

**The three messages and my instructions agree.** I found no point on which the messages say something else.

**Could be folded two ways, and the way taken**

1. **Rows 11 and 17 of step 2**: part 4, (a).
2. **"The first line that applies decides."** The opening of section 6 says this of steps 0 to 2. The new row of step 2 sends the other arm on to the remaining rows. The opening stays word for word, as asked, and I read the row's own sentence as the exception.
3. **What "holds" in point 3.** The agreement names loading. The sentence it follows in step 4 says two things: the hypothesis is refuted, and the arm is not loaded. "This holds" takes both, so a round that step 0 ended can refute H1, H2 or H3, reported as weak. If only loading was meant, the sentence should say so.
4. **Which arms the harm row of step 2 speaks of.** "An arm that A beats clearly" could include C\*. Step 2 reads B and C, and the row speaks of "the other arm", so I read it as B and C only. Harm by C\* is in step 3 (b), and it counts there "as *no gain* does": against the on-demand forms, and towards shrinking the work only if step 2 itself says so.
5. **Where point 3 stands.** Only in step 4, beside the sentence it extends. Steps 0 and 1, and the paragraph under the hypotheses, stay as they were. That paragraph already says "whatever any other line says", and does not mention "weak".
6. **Section 2, the paragraph after the table of arms**, still says "if C\* is no better than A, the entries do not help even when found". In plain words that is also true of a C\* that does harm, so I left it.

**Gaps. Nothing was filled in.**

7. **What comes after a round in which both arms do harm**: part 4, (b).
8. **What "clears" an arm** after a weak reading of harm: any later round in which it does not read *A clearly better*, or only one in which it is clearly better than A. And whether harm that is not weak can be cleared by a later round at all.
9. **Whether harm counts towards shrinking the work when step 0 or step 1 ended the reading.** That sentence stands in step 2, which is then not read.
10. **Still open from earlier rounds**, and not touched by the four points: what the measure is changed to if the share of words favours length on the controls; whether arm D is run when C\* wins only with the marked tasks; the two small points for the script (`CHANGES-4.md`, part 5, gaps 4 to 6); and the last sentence of step 0, which explains the word "uninterpretable" that no other line uses (`CHANGES-5.md`, part 5, point 4).

## 7. The blanks and the hypotheses

Counted by a script in the new `record.json`: **20 blanks** in `configuration`, the same as before. They are named again in 9 places in the methodology and once in the first link: 30 places to fill in all. **6 hypotheses**: H1, H2, H3, H0-B, H0-C and H0-C\*.

The dry run has not been run on this version.
