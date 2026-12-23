# What changed when the second round was folded in, 23 Dec 2026

Keep this file from any AI that does the tasks, writes entries for arm D or has yet to mark. It holds no expected answer.

Sources: the last three sections of `RULINGS-from-Ivy-on-registration.md`, `CHANGES-after-the-rulings.md` part 3 (whose numbers are used here), `DESIGN.md`, `AMENDMENTS-from-Ivy.md` and the registration draft, all at commit `d5a4584`.

**Two things await Ivy's yes**, both Hugo's: what an Avoid match is made on (14), and the list and number of the entries that only their whole name reaches (16). Both are folded in and marked in the paper. Ivy's two earlier additions no longer await anything: Hugo has confirmed them, and the note saying otherwise is gone from the paper.

## 1. The twenty-two points

| No. | The point as finally agreed | Where it stands in DESIGN.md |
|---|---|---|
| 1 | The opening of section 6 says how lines are read: in steps 0 to 2 the first line that applies decides; in steps 3 to 5 every line that applies is read. | Section 6, opening: "in steps 3 to 5 every line that applies is read" |
| 2 | The hold-back leaves the "no gain" line of step 3 and becomes a line of its own, so that no earlier line can pass it by. | Section 6, step 3, fifth line: "- If B or C is clearly better than A while C\* shows no gain" |
| 3 | The hold-back covers C as well as B: finding entries cannot help when having them does not. | The same line: "Finding entries cannot help when having them does not." |
| 4 | The ceiling moves to the top of step 3: if C is solid on 12 or more, the lines comparing C\* with C are not read. The line "between no gain and clearly better" stays last. | Section 6, step 3, first line: "- If C is solid on 12 or more"; last line: "- C\* between *no gain* and clearly better than A" |
| 5 | In the second reading of C\*, to win means clearly better than A. The line stays 5 net with at most 1 lost on the smaller set. If C\* is clearly better on all 16 and not without the marked tasks, step 3's lines on C\* are not read as "entries help". | Section 6, step 3, the paragraph "C\* is read twice": "To win means here to be clearly better than A." |
| 6 | Step 5 is read for C\* too, when it is clearly better than A. | Section 6, step 5, first sentence: "and for C\* too when it is clearly better than A" |
| 7 | Step 4 is read when step 0 ends the round as well, and is then reported as weak, because the noise is not measured. | Section 6, step 4: "It is read when step 0 ends the round as well" |
| 8 | A round in which 6 or more tasks moved between A and A′ cannot refute H1 to H3 and does not count towards "unclear twice". | Section 6, step 0: "Such a round cannot refute H1 to H3"; "The hypotheses", last paragraph: "A round in which 6 or more tasks moved between A and A′ cannot refute H1, H2 or H3" |
| 9 | "Reaches" compares sizes: the size of A′'s net, whatever its sign. For tasks moved, A′'s count reaches a real arm's when it is equal or larger. No band is needed, and none is written. | Section 6, step 0, last sentence: "and it compares sizes" |
| 10 | As folded: "This is hypothesis H0" stays, and the split by arm is in the table of hypotheses. | Section 6, step 4 (unchanged): "This is hypothesis H0." |
| 11 | The definition is the text of the meaning only, without the Avoid and In code lines. | Section 2, "What arm C\* is handed", first point: "The definition is the text of the meaning only" |
| 12 | The two nearest neighbours are two different entries. | The same place, second point: "The two neighbours are two different entries" |
| 13 | The controls use the same measure as the neighbours: name and definition together, by the share of words in common. | The same place, "On each of the 4 controls": "those with the highest share of words in common with the page" |
| 14 | **Hugo's version; awaits Ivy's yes.** An Avoid match is on the avoided term itself, the text before any bracket, whole or by one of its words, after the common-word list. The order is Ivy's, and Hugo agrees with it: whole name; a word of a name (fewest words, then alphabetical); Avoid matches; names in code. | Section 2, "How the relevant entries are chosen", rule 3: "The match is on the avoided term itself"; rule 5: "then Avoid matches; then matches on a name in code" |
| 15 | Settled inside point 14: names in code stay in the look-up and come last. | The same place, rule 4 (unchanged): "A word that equals one of an entry's names in code"; rule 5: "then matches on a name in code" |
| 16 | Reachable means returned among the three, by the whole name or by at least one word of the name; being listed after the three does not count. Where a word stands in more than three names, another word or the whole name must reach the entry, and the test says which. **Hugo's addition, awaits Ivy's yes:** the test also lists the entries that only their whole name reaches, and their number goes into the record. | The same place, the paragraph after the rules: "*Reached* means returned among the three"; the same paragraph: "The test also lists the entries that only their whole name reaches" |
| 17 | As left: the words Hugo gave as examples, on which two tasks turn, stay out of the paper and the record. No text changed. | Nowhere, by its nature |
| 18 | When the arm texts are written, arm C's text says that the tool returns up to three entries and the names of the other matches. | Section 2, table of arms, row C: "When the arm texts are written, this text says what the tool returns" |
| 19 | Step 0 is computed again after any rescoring, and both versions are recorded before the table of task by arm. The check of 24 is done even when step 0 ends the round. | Section 4, "The order of reading", point 4: "Step 0 is computed again after any rescoring"; "Checking the judge", first sentence: "This check is done even when step 0 ends the round" |
| 20 | The owner's yes comes before the trial runs, because they spend money, and the trial runs come before registration. | "Before any run", opening: "The order is: the owner's yes, the trial runs, registration, the run."; Section 1, "The trial runs come before registration": "They spend money, so the owner's yes comes before them." |
| 21 | As folded: "Effort for a result" stays beside the new measure of effort, which breaks ties. | Section 3, table (unchanged): "Effort for a result \| All tokens of an arm" |
| 22 | As folded: "the shorter one wins" stays struck, and the row of step 2 that names "on demand" stays. | "The design in short", last point (unchanged): "Effort is used only between arms that accuracy cannot separate (section 6)."; Section 6, step 2, third row (unchanged): "On demand, because its cost stays level" |

**Hugo's three small requirements**, from his yes to Ivy's two earlier additions:

| Requirement | Where it stands |
|---|---|
| The wording of the Avoid mark is fixed in the script | Section 2, the look-up, rule 3: "The wording of the mark is fixed in the script" |
| The tie rule (alphabetical) is written again beside the share of words | Section 2, "What arm C\* is handed", second point, and again for the controls: "leaving out those entries themselves. Ties go in alphabetical order." |
| The score is 0 when both texts are empty after the common-word list | The same two places: "When both texts are empty after the common words are removed, the score is 0." |

## 2. Section 6, old and new

### 5 sentences changed

| Point | Old | New |
|---|---|---|
| 1, 2, 4 | Within a step, the first line that applies decides. | In steps 0 to 2 the first line that applies decides; in steps 3 to 5 every line that applies is read. |
| 9 | "Reaches" means the same measure: a net of 2 to 4 between real arms is uninterpretable only if the net of A′ against A reaches it, and a count of tasks moved only if the tasks moved between A and A′ reach it. | "Reaches" means the same measure, and it compares sizes: a net of 2 to 4 between real arms is uninterpretable only if the size of the net of A′ against A, whatever its sign, reaches it, and a count of tasks moved only if the tasks moved between A and A′ are equal to it or more. |
| 4 | - C already solid on 12 or more: there was no room to show it. | - If C is solid on 12 or more, the lines comparing C\* with C are not read. |
| 2, 3 | If B is clearly better than A while C\* shows no gain, the whole file helps and the same entries in hand do not, so something other than meaning is at work, such as more text. | - If B or C is clearly better than A while C\* shows no gain, the whole file or the look-up helps and the same entries in hand do not, so something other than meaning is at work, such as more text. |
| 6 | It is read separately for each arm that step 2 found clearly better. | It is read separately for each arm that step 2 found clearly better, and for C\* too when it is clearly better than A. |

### 6 sentences are new

| Point | Where | Old | New |
|---|---|---|---|
| 8 | step 0 | (none) | Such a round cannot refute H1 to H3, and it does not count towards "unclear twice" in step 2. |
| 3 | step 3 | (none) | Finding entries cannot help when having them does not. |
| 5 | step 3 | (none) | To win means here to be clearly better than A. |
| 5 | step 3 | (none) | On the smaller set the line stays 5 net with at most 1 lost; it is not scaled down. |
| 5 | step 3 | (none) | If C\* is clearly better than A on all 16 and not without the marked tasks, the lines of step 3 on C\* are not read as "entries help". |
| 7 | step 4 | (none) | It is read when step 0 ends the round as well, and is then reported as weak, because the noise on the controls is not measured. |

### Moved

- The line on the ceiling (C solid on 12 or more) moved from fourth place in step 3 to first, and was reworded as above.
- The hold-back left the line "C\* no better than A" and is now the fifth line of step 3. Its closing sentence, "The result is then held back until that is explained.", moved with it, unchanged.

### How it was checked

A script took section 6 (without its heading) from the old and the new `DESIGN.md`, cut both at the ends of sentences, kept each table row whole, and compared the two lists. The old text has 73 pieces and the new one 79; 68 are the same in both. 5 old pieces are gone and 11 new ones have come. The script stops if any of those is missing from the two tables above. The comparison is of the pieces and does not see their order, so the moves are listed by hand, and the new text was made from the old by 9 exact replacements only. Section 6 in `record.json` equals section 6 in the new `DESIGN.md`, character for character, by the same script.

## 3. Unclear, or could be folded two ways

**Left open by the words of the round. Nothing was filled in.**

1. **1 with step 3: lines that contradict each other can now apply together.** If C is much worse than A, C\* can be clearly better than C and still show no gain against A. The first says "the entries work", the other "the entries do not help even when they are in hand". The last line has the same trouble: C\* can be clearly better than C while it stands between *no gain* and clearly better than A. One line then says "improve the look-up" and the other says step 3 "changes nothing". No text says which holds.
2. **4, which lines are "the lines comparing C\* with C".** The first is clear. The second, "C\* clearly better than A while C is not", compares both with A, but its reading is "the same reading". I kept Ivy's words and named no line.
3. **5 and H3.** If C\* is clearly better than A on all 16 and not without the marked tasks, step 3 does not read it as "entries help". The prediction of H3 ("Entries help once they are found") is met all the same. Which status H3 gets is not said.
4. **9, what "uninterpretable" does to a count of tasks moved.** If few tasks moved in a real arm and as many between A and A′, the count is uninterpretable. Whether that arm can still show *no gain* is not said.
5. **7, what "weak" changes.** Whether an arm that loses 2 controls in such a round is still "not loaded by default" is not said.
6. **19, which version of step 0 holds.** Both are recorded. If the first ends the round and the second does not, or the reverse, no text says which decides.
7. **14, the order among Avoid matches.** "Fewest words, then alphabetical" stands beside the matches on a word of a name only. When several entries avoid the same term, their order is not said. Nor is it said whether an entry matched both by a word of its name and through its Avoid line carries the mark.
8. **14, the common-word list.** Hugo names it for Avoid matches only. For words of a name it is not mentioned, so a phrase that holds a common word can still match every name with that word in it. It is also not said that it is the same list as the one in "What arm C\* is handed"; I wrote "the fixed list of common words", which reads as the same.
9. **13, length on the controls.** The share was chosen so that a long entry does not win by its length. The longer the page, the less the divisor changes with the entry, so on the controls a longer entry may win by its length after all. This follows from the formula; I measured nothing.
10. **Points 23 and 24 of the earlier list** (the wording of the three H0 claims, and the corrected sentence on the repairs) got no answer from Ivy. Both stay as folded before.
11. **Step 3 still has a case with no line.** When C\* and C are both clearly better than A, neither is clearly better than the other, and C is solid on fewer than 12, no line of step 3 applies. The first draft's notes named this (their point 6); no ruling speaks of it.

**Could be folded two ways, and the way taken**

12. **4, the old reason.** The old line gave one: "there was no room to show it". Ivy's sentence does not have it. I took her sentence as the whole line.
13. **3, the middle of the sentence.** Ivy wrote "..." there. I kept the old words and changed "the whole file helps" to "the whole file or the look-up helps". Her reason became a sentence of its own.
14. **7, "weak" and "the noise".** I read "weak" as said of a round that step 0 ended, not of one that step 1 ended. I wrote "the noise on the controls", the words section 5 already uses, because A′ does measure the noise on the 16.
15. **8, in two places.** Ivy says "write that" and not where. It stands in step 0 and under the table of hypotheses.
16. **19, not in section 6.** Computing step 0 again is written in section 4, where the order of reading stands. Step 0 in section 6 does not mention it, because the point does not name section 6.
17. **13, two sentences taken out.** The paper said that on a control page most entries share no word, so that the tie rule decides, and that this is acceptable. That was said of names alone. With definitions counted it no longer has a ground, so I removed both sentences and put no new claim in their place.
18. **18, a note and not a new text.** Ivy says "when the arm texts are written", so the quoted text of arm C stays, with a note beside it.
19. **The wording of the Avoid mark.** The paper keeps Ivy's words, "found through an Avoid line". The exact wording in the script is a blank in the record.

## 4. The nine earlier amendments

All nine survive.

| No. | What it asked | Where it stands now |
|---|---|---|
| 1 | Step 1 stops when A is solid on 10 or more | Section 6, step 1, first line: "Arm A is solid on 10 or more of the 16" |
| 2 | "No gain" also looks at tasks moved | Section 6, definitions: "fewer than 6 tasks moved (gained plus lost)" |
| 3 | Step 5 has a number | Section 6, step 5, second line: "Reasoned tasks give at most 1 of the net gain" |
| 4 | One "no gain" does not shrink the work | Section 6, step 2, row "Both show no gain"; point 8 now says which rounds do not count as unclear: "does not shrink the work." |
| 5 | A second run of arm A measures the noise first | Section 2, table of arms, and section 6, step 0, as changed by points 8 and 9: "Read A′ against A first, by the same rule" |
| 6 | Independence by axis, and reasoned tasks drawn at random | "Who is independent of whom": "Independence is stated by axis" |
| 7 | C\* replaces arm D in the first round | Section 2, table of arms, and section 6, step 3, as changed by points 1 to 5: "C\* clearly better than C: the entries work" |
| 8 | Harm is a hypothesis | "The hypotheses", one H0 for each arm, and section 6, step 4, as changed by point 7: "This is hypothesis H0." |
| 9 | The owner rules the entry form | Section 2, "The new entry form": "The owner rules the entry form before anyone writes entries in it." |

## 5. The blanks

**19 blanks**, counted by a script in `record.json`: each is a field of `configuration` that begins "TO BE FIXED BEFORE RECORDING". Two are new in this round.

1. The model under test: id, version, provider (`model_under_test`).
2. Its settings (`model_settings`).
3. The second reader of CH2: id, version, provider (`second_reader_model`).
4. The program that runs the sessions: name and version (`harness`).
5. The spending ceiling in USD, and the owner's yes (`spending_ceiling_usd`).
6. The scoring code, by commit or hash (`scoring_code`).
7. The arm texts and the look-up tool, by commit or hash, with the test that every entry can be reached (`arm_texts_and_look_up`).
8. The list of entries arm C\* hands over on each task, by commit and hash (`c_star_entries`).
9. The seed and method of the random order of runs (`runs.order_seed`).
10. The seed and method of the draw of 24 replies (`check_of_24.draw_seed`).
11. Who scores the 24 replies (`check_of_24.scored_by`).
12. The aspect of the primary metric (`primary_metric_aspect`).
13. The script that chooses the entries, by commit and hash (`c_star_script.commit_and_hash`).
14. The fixed list of common words, with its hash (`c_star_script.common_words`).
15. The full list of the tasks whose answer is an entry's name (`task_set.answer_is_an_entry_name`).
16. The commit of the task pages and sheets after the trial runs (`task_set.commit_after_trial_runs`).
17. The commit of `DESIGN.md` with the rulings folded in (`design.commit`).
18. **New.** The exact wording of the Avoid mark, as fixed in the script (`look_up.avoid_mark`).
19. **New.** The number of entries that only their whole name reaches (awaits Ivy's yes) (`look_up.entries_only_whole_name_reaches`).

Blanks 8, 11 and 13 to 19 also stand in the methodology text (9 places), and 17 also in the first link (1 place). With the 19 fields that is 29 places to fill.

**6 hypotheses** must be recorded first: H1, H2, H3, H0-B, H0-C and H0-C\*.

**To take out once Ivy has answered:** the field `look_up.awaits_ivys_yes` and the two notes in the methodology text that something awaits her yes. The record cannot be corrected after it is written.

`record.json` is valid JSON. The dry run has not been run on it; Zoe runs it.
