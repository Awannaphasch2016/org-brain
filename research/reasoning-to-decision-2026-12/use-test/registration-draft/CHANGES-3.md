# What changed when step 3 was rewritten, 23 Dec 2026

Keep this file from any AI that does the tasks, writes entries for arm D or has yet to mark. It holds no expected answer.

Sources: the last two sections of `RULINGS-from-Ivy-on-registration.md`, `CHANGES-2.md` part 3 (whose numbers are used here), `DESIGN.md`, `AMENDMENTS-from-Ivy.md` and the registration draft, all at commit `6155f14`.

**One thing awaits Ivy's yes: Hugo's fourth line in step 3, part (c)**: "C clearly better than C\*: step 3 changes nothing; write it down as a lead about the handed-over text." It is folded in, and the history at the top of the paper and "Before any run", item 6, say that it waits. If she says no, the line comes out of `DESIGN.md` and `record.json`, and row 8 of the table in part 2 has no line in (c).

## 1. Step 3, before and after

Every line of both versions is here, in the order of the new text. In the old text the order was: the ceiling; C\* clearly better than C; C\* clearly better than A while C is not; C\* no better than A; the hold-back; C\* between; then the two paragraphs.

| Before | After |
|---|---|
| **Step 3. Do entries help once found?** | **Step 3. Do entries help once found?** It is read in the order (a), (b), (c), (d). |
| If C is solid on 12 or more, the lines comparing C\* with C are not read. | (a) The ceiling. If C is solid on 12 or more, there was no room to show the look-up's part: the lines in (c) are not read. Part (b) is still read. |
| (none) | (b) First C\* against A, which says whether entries help when in hand. |
| (none) | C\* clearly better than A: they do. |
| C\* no better than A, which means *no gain* as defined above (net 1 or less and fewer than 6 tasks moved): the entries do not help even when they are in hand. This counts against the on-demand forms only (C and D), never against B, and arm D is not run. It is not one of the two "no gain" rounds that shrink the work, unless step 2 itself says that both show no gain. | C\* no better than A, which means *no gain* as defined above (net 1 or less and fewer than 6 tasks moved): the entries do not help even when they are in hand. This counts against the on-demand forms only (C and D), never against B, and arm D is not run. It is not one of the two "no gain" rounds that shrink the work, unless step 2 itself says that both show no gain. |
| If B or C is clearly better than A while C\* shows no gain, the whole file or the look-up helps and the same entries in hand do not, so something other than meaning is at work, such as more text. Finding entries cannot help when having them does not. The result is then held back until that is explained. | If B or C is clearly better than A while C\* shows no gain, the whole file or the look-up helps and the same entries in hand do not, so something other than meaning is at work, such as more text. Finding entries cannot help when having them does not. The result is then held back until that is explained. |
| C\* between *no gain* and clearly better than A: step 3 is unclear and changes nothing. | C\* between *no gain* and clearly better than A, which is *unclear* as defined above: step 3 is unclear and changes nothing, and (c) is not read. |
| (none) | (c) Only if C\* is clearly better than A, C\* against C. |
| C\* clearly better than C: the entries work, and finding them is the problem. Improve the look-up before writing more entries. | C\* clearly better than C: the entries work, and finding them is the problem. Improve the look-up before writing more entries. |
| C\* clearly better than A while C is not: the same reading, with more weight. | C not clearly better than A, and C\* not clearly better than C: the same reading, weaker. |
| (none) | C clearly better than A, and neither C nor C\* clearly better than the other: entries help and the look-up finds them; step 3 changes nothing. |
| (none) | C clearly better than C\*: step 3 changes nothing; write it down as a lead about the handed-over text. **[Hugo's line; awaits Ivy's yes. This mark is not in the paper.]** |
| (none) | (d) If C\* is not clearly better than A, C\* against C is not read. A C\* far above a C that is below A says the look-up did harm. Write it down as a lead, not a reading. |
| C\* is read twice: on all 16 vocabulary tasks, and without the tasks whose answer is an entry's name (N1, N3 and C1 at least; the sheets can mark them). If C\* wins only with them, it has been given answers, not entries. To win means here to be clearly better than A. On the smaller set the line stays 5 net with at most 1 lost; it is not scaled down. If C\* is clearly better than A on all 16 and not without the marked tasks, the lines of step 3 on C\* are not read as "entries help". | C\* is read twice: on all 16 vocabulary tasks, and without the tasks whose answer is an entry's name (N1, N3 and C1 at least; the sheets can mark them). If C\* wins only with them, it has been given answers, not entries. To win means here to be clearly better than A. On the smaller set the line stays 5 net with at most 1 lost; it is not scaled down. If C\* is clearly better than A on all 16 and not without the marked tasks, the lines of step 3 on C\* are not read as "entries help". H3 is then inconclusive. |
| Arm D, the new entry form, is run only after C\* has shown that entries help when found. A, C and D are then run on the same days, and "D clearly better than C" is the line for using the new form. | Arm D, the new entry form, is run only after C\* has shown that entries help when found, so only when C\* is clearly better than A. A, C and D are then run on the same days, and "D clearly better than C" is the line for using the new form. |

## 2. Every combination, and the line that applies

"C\* against A" has three values and no fourth: *unclear* is defined as everything that is neither clearly better nor *no gain*. A dash means that the fact does not choose the line. The last column gives one possible count of solid tasks as an example; the counts alone do not decide, since *clearly better* also asks how many tasks were lost.

| | C solid on | C\* against A | B or C clearly better than A | C\* clearly better than C | C clearly better than A | C clearly better than C\* | The line | Example |
|---|---|---|---|---|---|---|---|---|
| 1 | under 12 | no gain | no | - | - | - | **(b), second line**: the entries do not help even in hand | A 9, C\* 10, C 11 |
| 2 | under 12 | no gain | yes | - | - | - | **(b), second line**, and its hold-back line on top: the result is held back | A 6, C\* 7, C 11 |
| 3 | under 12 | between | - | - | - | - | **(b), last line**: unclear, changes nothing | A 9, C\* 14, C 11 |
| 4 | under 12 | clearly better | - | yes | yes | yes | cannot occur: reason 1 | - |
| 5 | under 12 | clearly better | - | yes | yes | no | (b), first line, then **(c), first line**: finding is the problem | A 6, C\* 16, C 11 |
| 6 | under 12 | clearly better | - | yes | no | yes | cannot occur: reason 1 | - |
| 7 | under 12 | clearly better | - | yes | no | no | (b), first line, then **(c), first line**: finding is the problem | A 9, C\* 16, C 11 |
| 8 | under 12 | clearly better | - | no | yes | yes | (b), first line, then **(c), fourth line** (Hugo's): a lead about the handed-over text | A 1, C\* 6, C 11 |
| 9 | under 12 | clearly better | - | no | yes | no | (b), first line, then **(c), third line**: entries help and the look-up finds them | A 6, C\* 15, C 11 |
| 10 | under 12 | clearly better | - | no | no | yes | cannot occur: reason 3 | - |
| 11 | under 12 | clearly better | - | no | no | no | (b), first line, then **(c), second line**: the same reading, weaker | A 9, C\* 15, C 11 |
| 12 | 12 or more | no gain | no | - | - | - | **(b), second line**: the entries do not help even in hand | A 9, C\* 10, C 14 |
| 13 | 12 or more | no gain | yes | - | - | - | **(b), second line**, and its hold-back line on top: the result is held back | A 9, C\* 10, C 16 |
| 14 | 12 or more | between | - | - | - | - | **(b), last line**: unclear, changes nothing | A 9, C\* 14, C 16 |
| 15 | 12 or more | clearly better | - | yes | yes | yes | cannot occur: reason 1 | - |
| 16 | 12 or more | clearly better | - | yes | yes | no | cannot occur: reason 2 | - |
| 17 | 12 or more | clearly better | - | yes | no | yes | cannot occur: reason 1 | - |
| 18 | 12 or more | clearly better | - | yes | no | no | cannot occur: reason 2 | - |
| 19 | 12 or more | clearly better | - | no | yes | yes | **(b), first line** only: entries help. The ceiling (a) closes (c) | A 6, C\* 11, C 16 |
| 20 | 12 or more | clearly better | - | no | yes | no | **(b), first line** only: entries help. The ceiling (a) closes (c) | A 9, C\* 16, C 16 |
| 21 | 12 or more | clearly better | - | no | no | yes | **(b), first line** only: entries help. The ceiling (a) closes (c) | A 4, C\* 9, C 14 |
| 22 | 12 or more | clearly better | - | no | no | no | **(b), first line** only: entries help. The ceiling (a) closes (c) | A 9, C\* 16, C 14 |

**Every combination that can occur has exactly one reading: 15 of the 22 rows. The other 7 cannot occur.** When C\* is clearly better than A and C is solid on fewer than 12, that reading comes in two parts that agree: the first line of (b), then exactly one line of (c).

**Why 7 rows cannot occur:**

- *Reason 1.* C\* and C cannot each be clearly better than the other: the net would be 5 or more in both directions.
- *Reason 2.* If C is solid on 12 or more, C\* clearly better than C would need 17 solid tasks, and there are 16.
- *Reason 3.* C\* clearly better than A and C clearly better than C\* put C at least 10 above A. With C on 11 or fewer, A is solid on 1 at most, so C can lose 1 at most, and C is then clearly better than A.

A script checked this by going through all 245,157 ways in which 16 tasks can be solid or not in A, C\* and C, leaving out the 82,566 where A is solid on 10 or more, because step 1 ends the reading there. It found each row marked possible, none marked impossible, and never two lines of (c), or none, in one case with C under 12. B is not in that count: it enters only through the hold-back, where it makes the "yes" of rows 2 and 13 easier to reach and changes no other row.

**Three things the table shows:**

- **Lines two and four of (c) exclude each other only because of the ceiling.** By their words both would fit row 21 (C not clearly better than A, yet clearly better than C\*). That happens only with C on 12 or more, where (c) is closed. So (a) must be read before (c).
- **Row 8, Hugo's hole, is real but narrow.** It needs A solid on 0 or 1, C\* on 5 or 6 and C on 10 or 11.
- **Two lines are read on top of another, by design.** The hold-back is read with the "no gain" line (rows 2 and 13) and does not contradict it. The lead in (d) can be written down in rows 1 to 3 only, and is not a reading. In rows 12 to 14 C is on 12 or more and A on 9 or fewer, so C is not below A.

**Facts outside the table that can change the row.** If C\*'s count of tasks moved is uninterpretable (point 4), or 6 or more tasks moved between A and A′ (step 0), a C\* that would show *no gain* reads unclear and goes to row 3 or 14. If C\* is clearly better than A only with the marked tasks, see part 5, gap 2.

## 3. Ivy's other points

| No. | Her word | Where it stands in DESIGN.md |
|---|---|---|
| 1 (no number in her answer) | Lines of step 3 could contradict each other | Section 6, step 3, the whole of it: "It is read in the order (a), (b), (c), (d)." |
| 2 | Settled by (a) and (c) | Section 6, step 3, (a): it now names "the lines in (c)": "the lines in (c) are not read." |
| 3 | H3 is inconclusive when C\* wins only with the marked tasks | Section 6, step 3, the paragraph on reading C\* twice; "The hypotheses", last paragraph; the record: "H3 is then inconclusive." |
| 4 | A real arm whose count of tasks moved is uninterpretable cannot show no gain; it reads unclear | Section 6, step 0, last sentence; "The hypotheses", last paragraph; the record: "A real arm whose count of tasks moved is uninterpretable cannot show *no gain*; it reads unclear." |
| 5 | Weak harm still means not loaded by default, and the controls are run again | Section 6, step 4; the record: "Harm reported as weak still means not loaded by default, and the controls are run again in the next round." |
| 6 | After a rescoring the second version of step 0 decides | Section 4, "The order of reading", point 4; the record: "The second version decides; the first stays on record." |
| 7 | The order among Avoid matches; a double match is a name match without the mark | Section 2, the look-up, rules 5 and 3; the record: "those with the fewest words in the avoided term first and then by the entry's name in alphabetical order" |
| 8 | One fixed list of common words, for every match and every share | Section 2, the look-up, rule 2, and "What counts as a word"; the record: "One fixed list of common words is left out of every match here" |
| 9 | Measure the effect of length on the controls before registration, and report the scores | Section 2, "What arm C\* is handed", the controls; the record: "the scores on the controls are reported beside the entries chosen." |
| 10 | Points 23 and 24 of the first list accepted as folded | "The hypotheses", the three H0 rows, and "What changed", item 3. No text changed: "after repairs to the pages of N3, R6, CH1 and CH2" |
| 11 | The case with no line | Section 6, step 3, (c), third line. Hugo's fourth line closes the case still left: "entries help and the look-up finds them; step 3 changes nothing." |
| 12 | The old reason restored | Section 6, step 3, (a): "there was no room to show the look-up's part" |
| 13 | Way taken accepted | Section 6, step 3, (b), the hold-back line, word for word as it stood: "the whole file or the look-up helps and the same entries in hand do not" |
| 14 | Way taken accepted | Section 6, step 4. No text changed: "because the noise on the controls is not measured." |
| 15 | Way taken accepted | Section 6, step 0, and "The hypotheses". No text changed: "Such a round cannot refute H1 to H3" |
| 16 | Way taken accepted | Section 4, point 4: computing step 0 again stays out of section 6: "Step 0 is computed again after any rescoring" |
| 17 | The two sentences on tied control pages stay out | Section 2, the controls. Nothing put in their place: "This gives H0 its test: more text, no help." |
| 18 | Way taken accepted; the text waits for the arm texts | Section 2, table of arms, row C. No text changed: "When the arm texts are written, this text says what the tool returns" |
| 19 | Way taken accepted; the exact wording is a blank | Section 2, the look-up, rule 3. No text changed: "The wording of the mark is fixed in the script" |

**Hugo's two things:** part (b) is still read under the ceiling (step 3, (a): "Part (b) is still read."), and arm D runs only when C\* is clearly better than A (step 3, last paragraph: "so only when C\* is clearly better than A.").

## 4. Section 6 outside step 3

**No sentence was changed or taken out. Three were added:**

| Point | Where | New sentence |
|---|---|---|
| 4 | Step 0, at the end | A real arm whose count of tasks moved is uninterpretable cannot show *no gain*; it reads unclear. |
| 5 | Step 4, after "whatever step 2 said." | Harm reported as weak still means not loaded by default, and the controls are run again in the next round. |
| 5 | Step 4, next | On harm we err to the safe side. |

**How it was checked.** A script took section 6 from the old and the new `DESIGN.md`, cut step 3 out of both, and removed these three sentences from the new one. What remained was identical, character for character. The script also found section 6 of the new `DESIGN.md` whole and unchanged at the end of the methodology in `record.json`.

## 5. Gaps, and what could be folded two ways

**Gaps. Nothing was filled in.**

1. **Point 4 reaches further than it may seem.** Step 0 calls a count of tasks moved uninterpretable when as many or more tasks moved between A and A′. So an arm can show *no gain* only if it moved more tasks than A′ did. An arm in which nothing moved can never show it, and if 5 tasks moved in A′, no arm can. A vocabulary with no effect would move about as many tasks as A′ does, so it would often read *unclear* and leave H1 to H3 inconclusive instead of refuted. I folded Ivy's words as they are. **She should see this before the record is written.**
2. **C\* clearly better than A on all 16 and not without the marked tasks.** The lines of step 3 are then not read as "entries help", and H3 is inconclusive. Whether (c) is still read, and whether step 5 is read for C\*, is not said.
3. **"Far above" and "below" in (d) have no number.** It is a lead and not a reading, so no verdict hangs on it.
4. **Does an arm that reads unclear by point 4 count towards "unclear twice"?** Step 0 says so only of a round in which 6 or more tasks moved in A′.
5. **Point 9 does not say what follows** if the script finds that long entries win by their length on the controls.
6. **Two small ones for the script.** Whether an entry found through its Avoid line and also by a name in code carries the mark; and whether the words of an avoided term are counted before or after the common words are removed.

**Could be folded two ways, and the way taken**

7. **Point 4, "it reads unclear".** This could also be said of an arm that is clearly better. I kept Ivy's words. In the paragraph on the hypotheses I read them as speaking of *no gain* only, since *clearly better* does not use the count of tasks moved.
8. **Point 5, "weak harm".** Step 4 calls harm weak when step 0 ended the round; section 5 also calls H0 refuted on exactly 2 controls weak. I took the first and wrote "Harm reported as weak". Under the second, the controls would also be run again whenever exactly 2 are lost.
9. **(b), "between".** I added "which is *unclear* as defined above", because by the definitions a C\* far below A with 6 or more tasks moved belongs here too, and "between" alone would not say so.
10. **(c), first line.** Ivy's short form is "finding is the problem; improve the look-up". I kept the old, longer line, which says the same.
11. **(c), second line.** The old line said "with more weight" and Ivy's says "weaker". I took hers.
12. **The hold-back line** stands in (b), after the "no gain" line it belongs to.
13. **Arm D.** The old sentence stays, and Hugo's condition is added to it.
14. **Section 2, the paragraph after the table of arms**, said that C\* clearly better than C means the entries work, with no condition. That contradicts the new step 3, so I put it in the new order. No ruling names this sentence.
15. **Points 3 and 4 also stand under the table of hypotheses**, as the last round did with the rule on A′. The table itself is unchanged, so the row of H1 still spells out *no gain* without the exception of point 4.
16. **Points 7, 8 and 9 "can wait"**, Ivy says. Their rules are written now; the script that carries them out is still to come.

**Also changed in the record:** the field `look_up.awaits_ivys_yes` is gone, because she has answered on both things it named. That Hugo's fourth line awaits her yes is said in `README.md` and not in the record, which cannot be corrected later.

## 6. The nine earlier amendments

All nine survive.

| No. | What it asked | Where it stands now |
|---|---|---|
| 1 | Step 1 stops when A is solid on 10 or more | Section 6, step 1: "Arm A is solid on 10 or more of the 16" |
| 2 | "No gain" also looks at tasks moved | Section 6, definitions; point 4 now adds when the count cannot be used: "fewer than 6 tasks moved (gained plus lost)" |
| 3 | Step 5 has a number | Section 6, step 5, second line: "Reasoned tasks give at most 1 of the net gain" |
| 4 | One "no gain" does not shrink the work | Section 6, step 2, the row "Both show no gain": "does not shrink the work." |
| 5 | A second run of arm A measures the noise first | Section 2, table of arms, and section 6, step 0: "Read A′ against A first, by the same rule" |
| 6 | Independence by axis, reasoned tasks drawn at random | "Who is independent of whom": "Independence is stated by axis" |
| 7 | C\* replaces arm D in the first round | Section 2, table of arms, and section 6, step 3. Its reading "C\* clearly better than C" now holds only when C\* is also clearly better than A, by Ivy's own rewrite. Arm D still waits: "C\* clearly better than C: the entries work, and finding them is the problem." |
| 8 | Harm is a hypothesis | "The hypotheses", one H0 for each arm, and section 6, step 4, with point 5 added: "This is hypothesis H0." |
| 9 | The owner rules the entry form | Section 2, "The new entry form": "The owner rules the entry form before anyone writes entries in it." |

## 7. The blanks

**19 blanks**, counted by a script in `record.json`: each is a field of `configuration` that begins "TO BE FIXED BEFORE RECORDING". None was added or filled in this round.

1. `scoring_code`: the scoring code
2. `model_under_test`: the model, its version and provider
3. `model_settings`: its settings
4. `second_reader_model`: the second reader of CH2
5. `harness`: the program that runs the sessions
6. `spending_ceiling_usd`: the ceiling, and the owner's yes
7. `primary_metric_aspect`: the aspect of the primary metric
8. `design.commit`: the commit of `DESIGN.md`
9. `task_set.commit_after_trial_runs`: the commit of the pages and sheets after the trial runs
10. `task_set.answer_is_an_entry_name`: the full list of the marked tasks
11. `arm_texts_and_look_up`: the arm texts and the look-up tool with its test
12. `look_up.avoid_mark`: the exact wording of the Avoid mark
13. `look_up.entries_only_whole_name_reaches`: the number of entries only their whole name reaches
14. `c_star_entries`: the list of entries arm C\* hands over
15. `c_star_script.commit_and_hash`: the script that chooses them
16. `c_star_script.common_words`: the list of common words
17. `runs.order_seed`: the order of runs
18. `check_of_24.scored_by`: who scores the 24 replies
19. `check_of_24.draw_seed`: the draw of the 24

The same words stand in 9 places in the methodology and once in the first link: 29 places to fill in all.

**6 hypotheses** must be recorded first: H1, H2, H3, H0-B, H0-C and H0-C\*.

`record.json` is valid JSON. The dry run has not been run on this version; Zoe runs it.
