# Rules of the draw, written before the candidates were listed

Written 23 Dec 2026. At this point the drawer had seen only how many closed pull requests exist, and three recent comments outside the period.

- **Seed:** `20261223`
- **Period:** 2026-12-15T00:00:00Z (inclusive) to 2026-12-23T00:00:00Z (exclusive). The glossary was added on 14 Dec 2026, 17:03 UTC (commit `0625387`), so the period is the first eight whole UTC days in which it existed.
- **Candidates:** every pull request of `Awannaphasch2016/org-brain` whose `merged_at` is in the period (key `pr:<number>`), and every issue comment (the `issues/comments` list, which includes comments on pull requests) whose `created_at` is in the period and whose author is not a bot (key `comment:<id>`).
- **Order:** candidates are sorted by `sha256("<seed>:<key>")`, as lower-case hexadecimal, smallest first. They are taken in that order until seven tasks are written.

A drawn item is passed over only for one of these reasons, and the reason is written down:

1. **No settled closed answer.** Nothing in the item, or in what it changed, gives a question with a closed answer that a source anyone can open settles.
2. **No word of the vocabulary matters.** The answer does not depend on what one of the glossary's words means.
3. **The entry says the answer.** The task would be "stated", not "reasoned".
4. **Already used.** The matter is that of a stated task, a control, or an item drawn earlier.
5. **Not fit to show.** The matter cannot be shown without a secret or private client material.
