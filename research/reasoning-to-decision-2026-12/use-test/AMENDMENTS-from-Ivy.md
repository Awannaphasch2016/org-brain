# Amendments to the design of the test of use, from Ivy's check of 23 Dec 2026

Each of these changes DESIGN.md. **Folded into its text on 23 Dec 2026**; this file is kept as the record of what was asked. Ivy reads the design again against this list.

1. **Step 1 of the decision rule stops too late.** An arm is clearly better only with 5 net tasks won, so arm A must leave at least 5 unsolved. When A is solid on more than 9 of the 16 tasks, the verdict is "cannot tell", not "no gain".
2. **"No gain" must look at how many tasks moved.** If tasks gained plus tasks lost come to 6 or more, the verdict is "unclear", not "no gain": the vocabulary plainly changes behaviour even if the net is small.
3. **Step 5 needs a number.** "Nearly all of it comes from stated tasks" becomes: reasoned tasks give at most 1 of the net gain.
4. **One "no gain" must not shrink the work.** "Unclear" twice counts as no gain; "no gain" must also be found twice, on different tasks, before the 222 proposed entries are held and no section is written.
5. **Measure the noise first: a placebo comparison.** Run arm A a second time (A', on the 16 vocabulary tasks, 48 runs) and score A' against A by the same rule. If A' "wins" or "loses" by 3 or more tasks, the line of 5 is too low for this model's run-to-run noise, and that is known before B or C is read. The band of 2 to 4 is uninterpretable only if the placebo spread reaches it.
6. **Say who is independent of whom, by axis.** The writer of the design, the tasks and the right answers is also a writer of the vocabulary under test, so authorship is not independent. Only the person who confirms the answers and the code that scores are. For this round: the 7 reasoned tasks are drawn by a fixed random draw (a stated seed over merged pull requests and issue comments of a stated period), and each is written by someone who did not write the glossary.
7. **Separate finding an entry from using it.** In the first round, arm D (entries in the new form) is replaced by C*: the same look-up tool, with the entries the task depends on handed over at the start, mixed with their two nearest neighbours as distractors. C* clearly better than C: the entries work and finding them is the problem. C* no better than A: the entries do not help even when found. Arm D waits until C* shows that entries help when found.
8. **Harm is a hypothesis too.** Add H0: arm A is not worse than B and C on the 4 controls.
9. **The owner rules the entry form** that arm D would later test.
