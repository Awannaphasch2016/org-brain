# Registration of the test of use: a draft, not recorded

`record.json` is the draft of the registration record for the first round of the test of use. It is written from `../DESIGN.md`, with everything Ivy and Hugo have ruled folded in. The last thing folded is their answers to the six points and four gaps that the enumeration of every possible result had left. **It is not recorded, and nothing has run.** The owner has not yet said the test may run.

**The order, as ruled:**

1. the owner's yes to the spend;
2. the 23 trial runs, which spend money and may lead to a repair of a page;
3. registration;
4. the run.

The command only adds: a record cannot be corrected once it is written. That is why the trial runs come before it.

**What remains before recording:**

- **6 gaps that must be settled first.** `CHANGES-9.md`, part 5, has the one list of every gap still open, 16 in all. The 6 are: what the hypothesis of a harmless arm reads when step 1 ended the reading and another arm did harm; what "harm" takes in there; whether all replies are scored again after one accepted wording; whether harm is the exception to "held back"; what "weaker" means in step 3 (c); and what H0 reads when A holds 1 control or none.
- **No objection from Hugo or Ivy to two details.** In step 3 (c) the line is Ivy's (a net of 2 or more). In step 1 Hugo's counts stand beside the reason, where Ivy asked for no change.
- **The blanks: 20** in the record's configuration, each marked "TO BE FIXED BEFORE RECORDING". 19 are listed in `CHANGES-3.md`, part 7. The twentieth is `four_words_check`, the commit and hash of `check_partition.py` and of `enumerate_steps.py`. Some are named again in the text of the record, so there are 30 places to fill in all. One of them waits for the trial runs: the commit of the task pages and sheets after any repair.
- **The owner's yes** to the cost of the trial runs and of the run.

**Two steps of the recording itself:**

- **The dry run must be run again on this version.** The command's dry run accepted the version before this one (run by Zoe with her own account key on 23 Dec 2026; 30 statements, nothing written). The record has changed since: it has one more metric and one more field. Zoe runs it.
- **6 hypotheses** are recorded first: H1, H2, H3, and H0 once for each of the arms B, C and C\*.

**Arm C\* now has the role `control`,** as Ivy and Hugo both asked. By the command's code and the table's definition, nothing there depends on the role beyond its being `candidate`, `baseline` or `control`; the dry run will show it. The methodology says in one sentence what the word means here.

**Section 6 of the design, the decision rule, is in the record word for word,** by a script's comparison.

**The other files:**

- `check_partition.py`: goes through every combination of tasks won, tasks lost and tasks moved by the repeat arm, and shows that each falls in exactly one row of the table of the four words. It reads nothing and writes nothing.
- `enumerate_steps.py`: goes through all 245,157 ways in which 16 tasks can be solid or not in three arms, and counts for steps 2 and 3 how many results get one line, none, or more than one. It writes nothing but its report.
- `ENUMERATION.md`: what that script models, what it does not, and its full results.
- `SECTION-6-to-read.md`: section 6 word for word, after a list of the terms it uses, each quoted from the paper. For reading, not for registering.
- `CHANGES-9.md`: the last round: every sentence before and after, whose words were taken, and the one list of every gap still open, which replaces the lists in all earlier files.
- `CHANGES-8.md`: the eighth round: what Ivy and Hugo asked for after reading section 6 from start to end.
- `CHANGES-7.md`: the seventh round: the six small points on harm, and the whole table of step 2 with one reading for each arm, which still holds.
- `CHANGES-6.md`: the sixth round: what follows when an arm reads *A clearly better*. Its table of step 3 still holds; its table of step 2 is replaced by the one in `CHANGES-7.md`.
- `CHANGES-5.md`: the fifth round: the four words became one table. The three things at its top are settled by `CHANGES-6.md`.
- `CHANGES-4.md`: the fourth round: "no gain" and "unclear" corrected, and the cases that led to the table.
- `CHANGES-3.md`: the third round: step 3 before and after, and Ivy's other points. Its table of combinations is replaced by the one in `CHANGES-6.md`.
- `CHANGES-2.md`: the second round, point by point, with every changed sentence of section 6 in that round.
- `CHANGES-after-the-rulings.md`: the same for the first round. Its counts are those of that round.
- `NOTES.md`: the 34 places where two people could have registered the first design differently, kept as history.

Keep this folder from any AI that does the tasks, writes entries for arm D or has yet to mark.

The command's dry run accepts this version of the record (run by Zoe with her own account key on 23 Dec 2026; 31 statements, nothing written). Zoe also ran the enumeration again on this version: exactly one line for every result in steps 2 and 3.
