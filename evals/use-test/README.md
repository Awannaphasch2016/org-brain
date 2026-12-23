# The test of use: its code

The code of the test that asks whether the vocabulary helps. The design is `research/reasoning-to-decision-2026-12/use-test/DESIGN.md` on the branch `research/reasoning-to-decision-2026-12`. Nothing here calls a model, spends money or writes a record. The test has not run, and the owner has not yet said that it may.

Keep `tests/fixtures/use-test/` and `handed-over.json` from any model that does the tasks: the first holds the expected answers, the second the entries each task depends on.

| File | What it is |
|---|---|
| `score.mjs` | The judge. `scoreReply(sheet, reply)` compares a reply with a task's sheet. `scoreRecord(sheet, record, readerAnswers)` scores CH2 through its second reader |
| `look-up.mjs` | The tool of arms C and C\*: `lookUp(entries, call)`, and `reachability(entries)` |
| `neighbours.mjs` | What arm C\* is handed: two nearest neighbours for a task, and for a control five entries drawn at random with the seed 20261223 |
| `handed-over.json` | What that script gives for the 23 tasks on the glossary at `26d17de`. A test holds it equal to the script's output |
| `words.mjs` | What counts as a word, the fixed list of common words, and the share of words |
| `glossary.mjs` | Reads `GLOSSARY.md` in the form it has at `26d17de` |
| `check_partition.py`, `enumerate_steps.py` | The two checks of the decision rule (section 6), as the design's reader wrote them. `tests/use-test.test.mjs` runs both, with Python 3 |

Run the tests with `node --test tests/use-test.test.mjs`. They read copies of the glossary and the 23 sheets (the 23 task pages are copied beside them) under `tests/fixtures/use-test/`; `SOURCE.json` there names the commits and holds each file's hash, and a test compares them.

## What the builder chose, and nobody has ruled

Each is one constant or one short rule in the file named, so a ruling changes one place.

1. (Settled: the common words are the English stop set of Apache Lucene, 33 words, ruled by Ivy on 23 Dec 2026. Compared word for word with `ENGLISH_STOP_WORDS_SET` in `EnglishAnalyzer.java` on the main branch of `apache/lucene` the same day.)
2. **Punctuation separates words**, except the apostrophe, which is dropped (`words.mjs`). So "acted-for" is the words "acted" and "for". The design says punctuation is removed, which could also make it one word, "actedfor"; then looking up "acted" would not find "Acted-for record".
3. (Settled: the words the look-up gives back are now those of `registration-draft/arm-texts/ARM-TEXTS.md` on the research branch, word for word.)
4. **A phrase's words are taken together** and ordered by the design's rule 5, not one word's matches after another's (`look-up.mjs`).
5. **A name in code is compared whole**, capitals ignored, and matches of that kind are ordered by the entry's name (`look-up.mjs`).
12. **When several avoided terms of one entry match**, the one with the fewest words gives the entry its place among the Avoid matches (`look-up.mjs`).
6. **"The fewest words" of a name** counts every word of it, common words included (`look-up.mjs`).
7. **Text around the asked-for lines of a reply is ignored.** A line given twice with two different values cannot be read (`score.mjs`).
8. **The lenient reading of a one-token answer** (`score.mjs`), built as Ivy proposed after her attack on pull request 750 and not yet written into the design: where a line expects a letter, yes or no, or a number, a reply that fails the strict reading is read again, and every such reading is counted as a form fault. Where the words are the answer (N1 to N3, A1) only the strict reading counts. It never accepts a line that names two answers of the same kind.
11. **What a score holds** (`score.mjs`, `scoreReply`): `right` is the lenient score and `rightStrictly` the strict one, so a report can give both for each arm. `formFault` is set whenever a line was read leniently, whether the reply is right or not. `saysCannotTell` is set on any reply that says it, right or wrong; `cannotTell` only on a wrong one.
9. **CANNOT TELL**: counted on any wrong reply that says it in any wording ("I can't tell"). Where a sheet expects it, the value may go on after the words, as the arm text invites. A bare one is a reply that says it and gives no value for the other lines.

10. **How far the lenient reading goes** (`score.mjs`, `candidates`): what stands in brackets is not read, unless a word of choice stands in them (or, maybe, perhaps, also, rather, actually, final); up to the first full stop every answer named counts, except one after "not"; after the full stop an answer counts only when it stands alone. A negation before the answer, a sign or a decimal on a number, and the key named again with another value make the line wrong. A hedge passes ("Could be C" is C), and the check of 24 should not count it as a disagreement. "C, no B" cannot be read. Any negation before the answer refuses the reading ("isn't C", "anything but C"). A key named again inside a sentence counts only when the sentence gives one answer and ends there ("My final answer is B."): in capitals for every key, and for the key ANSWER in small letters too, with a colon, "=", a dash or "is" within 30 characters. Code judges no other prose. Instead the flag `otherCandidate` is set when, outside the asked-for lines, another answer of a line's kind stands (a capital letter other than the one read, the other of yes and no, or another number standing alone), and a person reads every flagged reply (Ivy, 23 Dec 2026). A number written out and "the second option" are flagged too. What the flag cannot see: an answer given in other words ("On reflection, the older run counts"), which is meaning and is left to the check of 24; and anything on N1, N3 and A1, where the words are the answer and no flag is built. "No" negates only directly before the answer; yes or no is read as the first word or where it stands alone. The same answer given twice is one answer. Known and accepted: "8 of the 10" is wrong; and a key named again without a colon is not seen ("On reflection, the ANSWER is B." before "ANSWER: C" scores C), which the check of 24 would catch.

## Found by Ivy's attack and left for a ruling

- **N1, the table's name.** `no_pause_log` scores right, because the sheet's own pattern takes any name that holds "pause". The sheet is the confirmers' to change.
- **N3, a name run together.** `evetraceid` scores wrong for the second name, as the sheet's note says, while `requesttraceid` scores right for the first.
- **The look-up, plurals.** "agent" and "agents" return different entries, as "plurals as written" has it. Ivy and Hugo would leave it and say so in the paper.
- **A1 with semicolons, and N1 with "to pause" or "pauses"**, score wrong: the strict reading only.

## What the code shows about the rulings

- **The look-up, the word "agent".** It stands in eight names. By rule 5 the three returned are Agent identity, Agent Playground and Agent profile; Platform agent, Phase agent and Delegate agent are named after them, not shown. Each of those three is reached by its other word.
- **Every entry is reached by at least one single word of its name.** No entry is reached by its whole name only: the number for the record is 0.
- **An Avoid match that is also a name match carries no mark**, as ruled. So looking up "correlation id" returns Request trace id and Eve trace id as name matches, through the word "id". The Avoid line is still in each entry's text. <!-- vocab-lint: ignore (the looked-up word is quoted) -->
- **An exact name in code comes second**, right after a whole name: looking up `delegation_pauses` returns Pause / resume, whose table it is, and then Stop switch through an avoided term. The design's rule 5 put names in code last; Ivy and Hugo agreed to change it after her attack, and the design is to say so.
- **The nearest neighbours: no task's two were chosen by a tie.** The lowest share among them is 0.091.
- **On the four controls the share of words with the page favoured length**, when it was the measure: entry length and score moved together on every control page (r from 0.38 to 0.70 over the 57 entries), and the longest entry, Obligation, was among the five on all four. Ivy ruled a random draw instead, 23 Dec 2026. With the seed 20261223, fixed before the draw was looked at, the five drawn average 29.6, 33.2, 30.2 and 24.4 words on X1 to X4, against 32.6 for all entries.
- **How the draw is made**, so that it can be made again: the entries in alphabetical order are shuffled (Fisher and Yates) with numbers from mulberry32, seeded by the first four bytes of the SHA-256 of "20261223:" and the control's id, and the first five are taken. The method is the builder's; the seed and the rule are ruled.
