<!-- vocab-lint: ignore-file (research protocol) -->

# Run 3, batch B: Zoe's sizes, sealed before any arm runs

**Origin.** Zoe's decision letter (bus item 2529) crossed my first seal. It sets the sizes below. This batch adds tasks to the main protocol. Nothing that was sealed changes.

**Class C (correction): 48 tasks in all.**
- New tasks T41 to T48 bring depths 2 and 3 to 20 tasks each, 10 with an early correction and 10 with a late one.
- Depth 1 stays at 8 tasks, all late. At depth 1 an early correction (after the depth-1 answers) is the same thing as a late one, so 20 would only repeat the cell. Zoe dropped single answers at depth 1 as already answered, which fits.
- The C line is computed over T01 to T48 together, by `scoreB.py`, which calls the sealed `score.py` unchanged. 155 results change under the correction.
- **Is 48 too thin?** It is not the number that binds. A one-sided sign test across 48 paired tasks can show ADDED for a large effect: about 9 of 10 discordant tasks in the same direction is enough. What decides whether the run can show anything is the comparison arm's stale-endorsed rate. If it is under 3%, no number of chains helps, and the depth or the kind of step must change (addendum J). Doubling to 96 would not change that.

**Class U (no correction, depth 3): 20 tasks, U01 to U20, Turn 1 only, 160 results.**
- **Silent error:** a wrong answer without ` FLAG: ...` on its line.
- **Beside it:** flags on right answers, as a share of all results, so every arm has the same denominator.
- The line is the same as for C. With 20 tasks the result can only be ADDED or INCONCLUSIVE.

**Addendum J** is the "cannot be recomputed" class: a marked subclass of C, reported apart (see `ADDENDUM-J.md`).

**Run order for each arm** (the operator's choice, the same for all three arms): T01 to T48, J01 to J16, U01 to U20. 84 tasks in all, each to a fresh reader.

**Sealed** (sha256 in `LOG.md`): `genB.py`, `truthB.json`, `truthU.json` and `scoreB.py` are withheld with the rest. The inputs are published.
