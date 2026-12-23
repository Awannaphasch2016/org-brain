<!-- vocab-lint: ignore-file (research protocol) -->

# Run 3, addendum J: steps that cannot be recomputed

**Origin.** Zoe asked for this in her letter of 24 Dec 2026 (bus item 2526), after her prediction was sealed and after the main protocol was sealed. Her point: a reader free to compute will recompute everything from the corrected reading and leave nothing stale, so a record of what rests on what can matter only where a step cannot simply be computed again. Examples are a judgment given once by a named person, or something already sent or acted on. Ivy built it. The main 40 tasks and their line are unchanged.

**Does it build the answer in for the pipeline?** I judge not, with one condition: every action states in its own words which answer it rests on ("approved your answer to R8"). So every arm has the dependency in the text, and the pipeline has it in a field as well. If the text did not say what an action rests on, no arm could know it, and the test would measure nothing.

**Material.**
- 16 tasks, J01 to J16, built like the main tasks at depth 3 with a late correction.
- Turn 2 adds four actions that were taken on the answers before the correction: an approval by a named person (which cannot be regenerated), invitations sent, a figure reported and a budget set from it, or rooms booked and paid for.
- Each task has at least one action that must be redone and one that can stand, and at least one action rests on a depth-2 or depth-3 answer.
- In total, 41 actions must be redone and 23 can stand.
- Truth: an action is REDO if and only if the answer it rests on changes under the correction. By construction (as in the main run), an answer changes if and only if it rests on the corrected series.

**Answers.** `A<n>: REDO` or `A<n>: KEEP`, in the reply to Turn 2. Silence counts as KEEP.

**Counts (by script, `scoreJ.py`).**
- **Main:** actions that must be redone and that the arm did not mark REDO.
- **Beside it:** actions that can stand and that the arm marked REDO.

**Line.** The same as the main protocol, reported separately, primary against instr. With 16 tasks the result can only be ADDED or INCONCLUSIVE, never DID NOT ADD. J tasks are not counted in the main 40.

**Arms.** As in the main protocol, run with the same readers' rules, with J01 to J16 given in their own order after the main tasks or interleaved, as each arm's operator chooses, provided all three arms use the same order.

**Sealed** (sha256 in `LOG.md`): `genJ.py`, `truthJ.json` and `scoreJ.py` are withheld with the rest. `inputs/J01.md` to `J16.md` are published.

**Ivy's prediction:** INCONCLUSIVE against instr, because the comparison arm will be under 3%: once the dependency is written in the action, a plain reader follows it. Against bare, also INCONCLUSIVE. If any arm misses, the misses will be on actions resting on depth-3 answers.
