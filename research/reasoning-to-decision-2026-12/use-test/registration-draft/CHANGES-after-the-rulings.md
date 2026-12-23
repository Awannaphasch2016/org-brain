# What changed when the rulings were folded in, 23 Dec 2026

Keep this file from any AI that does the tasks, writes entries for arm D or has yet to mark. It holds no expected answer.

Sources: `DESIGN.md`, `RULINGS-from-Ivy-on-registration.md`, `AMENDMENTS-from-Ivy.md` and the registration draft, at commit `d5d62b2`. The numbers are those of the reader's notes.

**Two things await Hugo's confirmation:** the mark "found through an Avoid line" (16) and the share of words in common (14). Both are folded in.

## 1. The rulings, and where each stands in DESIGN.md

**On the count.** The rulings file says twenty-four. Its messages carry 26 numbers. The two agree if 16 and 17 are one ruling, as in Hugo's reply, and 32 is left out, since it is an instruction about when to record and Hugo's reply does not name it. All 26 are below.

| No. | The ruling as finally agreed | Where it stands |
|---|---|---|
| 1 | Refuted means *no gain* by section 6: net 1 or less and fewer than 6 moved. A net of 1 or less with 6 or more moved leaves the hypothesis inconclusive. | "The hypotheses", table, H1 to H3: "against A by section 6: net 1 or less"; the paragraph under it: "A net of 1 or less with 6 or more tasks moved leaves H1, H2 or H3 inconclusive." |
| 2 | The lines of step 5 are not alternatives. Lines 1 and 2 split the net gain; line 3 is always read in addition. | Section 6, step 5: "Each line of step 5 is read" |
| 3 | New row for step 2: both beat A and C is clearly better than B. On demand, and stop loading the whole file. | Section 6, step 2, table, fifth row: "Both are, and C is clearly better than B" |
| 4 | "C* no better than A" means *no gain* as defined. Between that and clearly better, step 3 is unclear and changes nothing. | Section 6, step 3, third line: "which means *no gain* as defined above"; step 3, last line: "step 3 is unclear and changes nothing." |
| 5 | A C* *no gain* counts against C and D only, never against B, and is not one of the two "no gain" rounds unless step 2 itself says both show no gain. Hugo's addition, taken by Ivy: if B is clearly better than A while C* shows no gain, the result is held back until explained, in the words of step 4. | Section 6, step 3, third line: "This counts against the on-demand forms only (C and D), never against B"; the same line: "If B is clearly better than A while C* shows no gain" |
| 7 | Hugo's version, taken by Ivy: if A′ moves 6 or more, the round goes on, every reading in it that depends on the line of 6 is unclear, and the new line holds from the next round. Step 0 can end the reading, as step 1 can; only a win or loss by 3 or more does so. | Section 6, opening: "Steps 0 and 1 can end the reading."; Section 6, step 0: "The round then goes on, but every reading in it" |
| 8 | "Reaches" means the same measure: net against net, tasks moved against tasks moved. | Section 6, step 0: ""Reaches" means the same measure" |
| 9 | "Loses" means controls lost, not net. "Holds" means solid. | Section 6, step 4: ""Loses" means controls lost, not net, and "holds" means solid."; "The hypotheses": "For H0, "loses" means controls lost" |
| 10 | H0 is recorded for each arm, each with its own status. Losing exactly 1 control is inconclusive. | "The hypotheses", table: "H0-B \| The whole glossary does no harm"; the paragraph under it: "Losing exactly 1 control neither confirms nor refutes H0 for that arm" |
| 11 | No change to the rule. The limit is written: the noise on the controls is not measured, so H0 refuted on exactly 2 is weak. | Section 5, "What this size cannot do", last line: "The noise on the controls is not measured" |
| 12 | A′ is not an arm for the floor in step 1. Step 4 is read even when step 1 ends the reading. | Section 6, step 1, second line: "(A′ is not an arm for this line)"; Section 6, step 4: "It is read even when step 1 ends the reading" |
| 13 | Step 5 is read separately for each arm that step 2 found clearly better. | Section 6, step 5: "It is read separately for each arm that step 2 found clearly better." |
| 14 | Hugo's version, with Ivy's addition: a committed and hashed script scores two entries on name and definition together, by the share of distinct words in common after lower case, punctuation and a fixed list of common words. Two in all per task, ties alphabetical, shown in alphabetical order. **The share, and not the bare count, awaits Hugo's confirmation.** | Section 2, "What arm C* is handed": "The score of two entries is the share of words they have in common"; the same: "The entries are shown in alphabetical order" |
| 15 | On the controls, "the page" is the whole page with its question. Distinct shared words are counted by the same word rule and script. Plurals as written, no stemming. | Section 2, "What arm C* is handed": "The page is the whole page, the question included."; the same: "Plurals stay as written" |
| 16 | With 17, Hugo's version, taken by Ivy. A word matches when it equals any one word of the name or of its parts; exact whole names first, then fewest words in the name, then alphabetical. Avoid words match too. A test shows every entry is reachable by each word of its name. **The mark "found through an Avoid line" awaits Hugo's confirmation.** | Section 2, "How the relevant entries are chosen", points 2, 3 and 5: "when it equals any one word of the entry's name"; point 3: "found through an Avoid line"; after the points: "A test shows that every entry can be reached by each word of its name." |
| 17 | At most three entries per look-up, with the names of all other matches after them. One word or one phrase per call; a phrase matches a whole name first, then each of its words in turn. | The same place, points 1, 2 and 6: "One call takes one word or one phrase."; point 6: "At most three entries are returned for each look-up." |
| 19 | A turn is one model reply; look-ups inside it do not count. | Section 2, "Fixed for all arms": "A turn is one model reply; look-ups inside it do not count. "; Section 3, Steps: "look-ups inside it do not count as turns" |
| 21 | Trial runs come before registration. A page repaired after its trial is marked again by two fresh markers. | "Before any run", opening: "The 23 trial runs are the one exception"; Section 1, "Making the scoring sheet": "The trial runs come before registration"; Section 5: "one of arm A on every task, before registration." |
| 23 | The order of reading is fixed in six points. "Opened" means a score seen, not a reply read blind. | Section 4: "The order of reading is fixed:"; Section 6, step 0: "*Opened* means a score seen, not a reply read blind. If A′" |
| 24 | Three of the six replies from each arm are ones code scored wrong; if fewer, all it has, filled from its others. A and A′ are drawn as one, unweighted. | Section 4, "Checking the judge": "Three of the six from each arm are replies that code scored wrong" |
| 28 | Effort is tokens read plus produced, cache included, over the 20 counted tasks. The line of three times stays, and the paper says B meets it almost always. | Section 3, table: "\| **Effort** \| Tokens read plus tokens produced"; under the table: "Arm B will meet that line almost always" |
| 29 | Accuracy decides, then effort. "The shorter one wins" is struck, so one rule is written. | "The design in short", last point: "Effort is used only between arms that accuracy cannot separate (section 6)." |
| 30 | C1 runs. | "Before any run": "it holds. Hugo and Ivy both agree"; Section 1, "Making the scoring sheet": "It needed the two experiment records behind its page." |
| 31 | Two nearest neighbours means two in all for each task. | Section 2, table of arms: "two in all for each task ("What arm"; "What arm C* is handed": "two nearest neighbours, two in all for each task:" |
| 32 | Nothing is recorded before Hugo answers. | "Before any run", item 6: "Nothing is recorded before Hugo has answered on the rulings." |
| 34 | C* is read twice: on all 16, and without the tasks whose answer is an entry's name. If it wins only with them, it was given answers, not entries. | Section 6, step 3, after the lines: "C* is read twice: on all 16 vocabulary tasks" |

**Also folded, outside the count:** Ivy asked that point 33 be named in one sentence. Section 1, "One trial run of arm A on every task": "This departs from the protocol, which replaces a case that every arm passes or fails".

## 2. Section 6, old and new

### Six sentences changed

| Ruling | Old | New |
|---|---|---|
| 7 | Step 1 can end the reading. | Steps 0 and 1 can end the reading. |
| 7 | A′ is read by tasks moved as well as by net: if 6 or more tasks moved between A and A′, the "unclear" line of 6 is inside the noise too, and it is set again in the same way. | A′ is read by tasks moved as well as by net: if 6 or more tasks moved between A and A′, the "unclear" line of 6 is inside the noise too. |
| 8 | A difference of 2 to 4 between real arms is uninterpretable only if the difference between A′ and A reaches it. | "Reaches" means the same measure: a net of 2 to 4 between real arms is uninterpretable only if the net of A′ against A reaches it, and a count of tasks moved only if the tasks moved between A and A′ reach it. |
| 12 | - No arm is solid on more than 3: the tasks are too hard or badly written. | - No arm is solid on more than 3 (A′ is not an arm for this line): the tasks are too hard or badly written. |
| 4 | - C* no better than A: the entries do not help even when they are in hand. | - C* no better than A, which means *no gain* as defined above (net 1 or less and fewer than 6 tasks moved): the entries do not help even when they are in hand. |
| 5 | This counts as a "no gain" for step 2, and arm D is not run. | This counts against the on-demand forms only (C and D), never against B, and arm D is not run. |

### Twelve sentences and one table row are new

| Ruling | Where | New |
|---|---|---|
| 23 | step 0 | *Opened* means a score seen, not a reply read blind. |
| 7 | step 0 | The round then goes on, but every reading in it that depends on the line of 6 (*no gain* against *unclear*) is read as unclear, and the new line holds from the next round. |
| 3 | step 2 | Both are, and C is clearly better than B / The vocabulary helps, and it need not be in view / On demand, and stop loading the whole file |
| 5 | step 3 | It is not one of the two "no gain" rounds that shrink the work, unless step 2 itself says that both show no gain. |
| 5 | step 3 | If B is clearly better than A while C* shows no gain, the whole file helps and the same entries in hand do not, so something other than meaning is at work, such as more text. |
| 5 | step 3 | The result is then held back until that is explained. |
| 4 | step 3 | - C* between *no gain* and clearly better than A: step 3 is unclear and changes nothing. |
| 34 | step 3 | C* is read twice: on all 16 vocabulary tasks, and without the tasks whose answer is an entry's name (N1, N3 and C1 at least; the sheets can mark them). |
| 34 | step 3 | If C* wins only with them, it has been given answers, not entries. |
| 12 | step 4 | It is read even when step 1 ends the reading, because harm does not need the test to see gains. |
| 9 | step 4 | "Loses" means controls lost, not net, and "holds" means solid. |
| 13 | step 5 | It is read separately for each arm that step 2 found clearly better. |
| 2 | step 5 | Each line of step 5 is read: the first two split the net gain by kind, and the third is read in addition, always. |

### How it was checked

Both texts of section 6 were cut into sentences and compared by a script, with each table row and each line of a list kept whole or cut at its full stops. The old text has 60 pieces and the new one 73. 6 old pieces are gone, each replaced by the one beside it above; 54 stand unchanged; 13 are new. The script stops if a changed piece is missing from these tables. Section 6 in `record.json` equals section 6 in the new `DESIGN.md`, character for character.

## 3. Unclear, or could be folded two ways

**Section 6**

1. **2, against the opening.** The opening still says "Within a step, the first line that applies decides." Step 5 now says that each of its lines is read. I left the opening alone, because no ruling names that sentence.
2. **5, against the same sentence.** The hold-back stands inside the line "C* no better than A". If C* is clearly better than C and yet shows no gain against A, the first line of step 3 decides and the hold-back is never reached. It could stand outside the lines instead. Not ruled.
3. **5, what "counts against C" does.** No text says what happens when step 2 finds C clearly better than A and C* shows no gain.
4. **4, the place of the new line.** I put "between no gain and clearly better" last, so that "C already solid on 12 or more" is still read before it.
5. **34, its place and its line.** Ivy does not say where it belongs. I put it in section 6, step 3, because it changes what a win of C* means. Not said: whether the line of 5 stays 5 on the smaller set of tasks, and which "win" is meant, against A or against C.
6. **13 and C\*.** Step 2 reads only B and C, so by the words of the ruling step 5 is not read for C*.
7. **12 and step 0.** Harm is read when step 1 ends the reading. Nothing is said for when step 0 ends it.
8. **7, two effects.** In a round where A′ moves 6 or more, no arm can show *no gain*, so H1 to H3 cannot be refuted in it. And "Unclear twice counts as one 'no gain'" does not say whether a round made unclear this way counts.
9. **8, two details.** Whether a net of A′ below zero "reaches" by its size is not said. For tasks moved, no band is named, so I wrote the ruling's words and no number.
10. **10.** "This is hypothesis H0" in step 4 stays as it was; the split by arm is in the table of hypotheses.

**The arms and the look-up**

11. **14, the "definition".** Not said whether it includes the "Avoid" and "In code" lines or only the meaning.
12. **14, "the two highest".** With several entries, one neighbour could be near two of them. I read it as two different entries.
13. **15 after the change to 14.** Ruling 14 moved to name and definition, and to a share. Ruling 15 was agreed as written, so the controls still use names only and a bare count. If the change was meant for both, section 2 needs one more edit.
14. **16, Avoid words.** Not said: whether a word must equal the whole Avoid wording or any one word of it, and whether matches by name come before matches through an Avoid line.
15. **16, names in code.** The old rule matched them, and no ruling speaks of them. I kept them. Their place in the order is not said.
16. **16, "reachable".** Some words stand in more than three names. The test can then pass only if an entry whose name is listed after the three counts as reached. Not said.
17. **16, a choice of Hugo's examples.** He names words that two tasks turn on. I left them out of the paper and the record.
18. **Arm C's text** still says that `look_up(word)` "returns an entry", while the tool may now return three and a list of names. The arm texts are a blank, so I left it.

**The reading and the runs**

19. **23.** If the check of 24 replies leads to a rescoring, A and A′ may change after step 0 was recorded. Not said whether step 0 is computed again. Nor is it said whether the check is done when step 0 ends the round.
20. **21.** Not said whether the owner's yes to the spend is needed before the trial runs, which now come before registration.
21. **28.** The older measure "Effort for a result" (tokens divided by solid tasks) still stands beside the new one. I kept it. Ties are broken by the new one.
22. **29.** The reader named three wordings: "the shorter one wins", "effort breaks ties", and "on demand" by name in step 2. I struck the first, as Ivy says. The step 2 row stays.

**Changes I made that no ruling words exactly**

23. **10, the claims.** I worded one claim for each of H0-B, H0-C and H0-C*. The remark that C* carries the most text is kept from the old row.
24. **The repairs.** The paper said that Hugo and Ivy had not yet agreed to them. The confirmation README says both agree, so I corrected the paper and the record.

## 4. The record

- **H0 for each arm.** The form links an experiment to one hypothesis (`hypothesis_id`, still H1). It has no field for more, so H0-B, H0-C and H0-C* are carried in the text and in `configuration.hypotheses`, with an id and a status line each. Six hypotheses must now be recorded first, not four. The new ids are my choice.
- **New in it:** the order of reading, the look-up rule, what arm C* is handed, the second reading of C*, the trial runs before registration, and two metrics (`effort_tokens`, `net_vs_a_without_entry_names`).
- **Not checked by the command.** It is valid JSON, written against the rules in `lib/commands/experiments.mjs` by reading them. The dry run is Zoe's.
- `registration-draft/README.md` and `NOTES.md` still speak of twelve blanks and four hypotheses.

## 5. The nine earlier amendments

| No. | What it asked | Where it stands now |
|---|---|---|
| 1 | Step 1 stops when A is solid on 10 or more | Section 6, step 1, first line: "Arm A is solid on 10 or more of the 16" |
| 2 | "No gain" also looks at tasks moved | Section 6, definitions: "fewer than 6 tasks moved (gained plus lost)" |
| 3 | Step 5 has a number | Section 6, step 5, second line: "Reasoned tasks give at most 1 of the net gain" |
| 4 | One "no gain" does not shrink the work | Section 6, step 2, row "Both show no gain": "does not shrink the work." |
| 5 | A second run of arm A measures the noise first | Section 6, step 0, as changed by 7, 8 and 23; section 2, table of arms: "Read A′ against A first, by the same rule" |
| 6 | Independence by axis, and reasoned tasks drawn at random | "Who is independent of whom": "Independence is stated by axis" |
| 7 | C* replaces arm D in the first round | Section 2, table of arms; section 6, step 3, as changed by 4, 5 and 34: "C* clearly better than C: the entries work" |
| 8 | Harm is a hypothesis | "The hypotheses", now one H0 for each arm; section 6, step 4: "This is hypothesis H0." |
| 9 | The owner rules the entry form | Section 2, "The new entry form": "The owner rules the entry form before anyone writes entries in it." |

## 6. The blanks

Seventeen. Each is in `record.json` with the words "TO BE FIXED BEFORE RECORDING".

**Twelve from before**

1. The model under test: id, version, provider.
2. Its settings.
3. The second reader of CH2: id, version, provider.
4. The program that runs the sessions: name and version.
5. The spending ceiling in USD, and the owner's yes.
6. The scoring code, by commit or hash.
7. The arm texts and the look-up tool, by commit or hash, now with the test that every entry can be reached.
8. The list of entries arm C* hands over on each task, by commit and hash. The measure of nearness is no longer part of this blank.
9. The seed and method of the random order of runs.
10. The seed and method of the draw of 24 replies.
11. Who scores the 24 replies.
12. The aspect of the primary metric.

**Five new**

13. The script that chooses the entries, by commit and hash (14, 15).
14. The fixed list of common words, with its hash (14, 15).
15. The full list of tasks whose answer is an entry's name (34).
16. The commit of the task pages and sheets after the trial runs (21).
17. The commit of `DESIGN.md` with the rulings folded in.

Blanks 8, 11 and 13 to 17 also stand in the methodology text, and 17 in the first link. Fill every place.
