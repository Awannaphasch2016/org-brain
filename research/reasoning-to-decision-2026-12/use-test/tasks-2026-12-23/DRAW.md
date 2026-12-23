# The draw of the 7 reasoned tasks

- **Seed:** `20261223`
- **Period:** 2026-12-15T00:00:00Z (inclusive) to 2026-12-23T00:00:00Z (exclusive), the first eight whole UTC days in which the glossary existed.
- **Candidates:** 308: 137 merged pull requests and 171 issue comments by people's accounts (comments by bots are left out; comments on pull requests are included).
- **Draws needed:** 15, for seven tasks. Eight were passed over.

## How to repeat it

1. `python3 draw/draw.py <output file>` lists the candidates and puts them in order. It uses only REST:
   - `gh api "repos/Awannaphasch2016/org-brain/pulls?state=closed&per_page=100&page=N"`, keeping those whose `merged_at` is in the period, as `pr:<number>`;
   - `gh api "repos/Awannaphasch2016/org-brain/issues/comments?since=2026-12-15T00:00:00Z&sort=created&direction=asc&per_page=100&page=N"`, keeping those whose `created_at` is in the period and whose author's type is not `Bot`, as `comment:<id>`.
2. The order is by `sha256("20261223:<key>")`, smallest first. An item's place depends only on its own key, so a comment that is deleted later does not change the order of the others.
3. Take the items in that order. The list as drawn is kept in `draw/candidates.tsv`.

The order repeats exactly. Whether an item can make a task is a judgment, so a second person could pass over a different item. The five reasons for passing over were written before the candidates were listed; they are in `draw/RULES.md`:

1. No settled closed answer. 2. No word of the vocabulary matters. 3. The entry says the answer. 4. Already used. 5. Not fit to show.

## The items, in the drawn order

| Draw | Item | Outcome |
|---|---|---|
| 1 | [`comment:7949055100`](https://github.com/Awannaphasch2016/org-brain/issues/738#issuecomment-7949055100) | Passed over, reason 2. It settles the form of dictionary entries (where seven starting words may stand). None of today's glossary entries decides it. |
| 2 | [`comment:7727918565`](https://github.com/Awannaphasch2016/org-brain/issues/525#issuecomment-7727918565) | **Task R1.** The comment names platform agents and a delegate agent, and quotes a card that says only "the agent". |
| 3 | [`pr:725`](https://github.com/Awannaphasch2016/org-brain/pull/725) | Passed over, reason 4. It is the event behind the stated task C3. |
| 4 | [`comment:7954819130`](https://github.com/Awannaphasch2016/org-brain/issues/738#issuecomment-7954819130) | **Task R2.** Its section on gap B7 says which existing table already holds "owed, and by when". Zoe accepted the point in comment 7954899130. |
| 5 | [`pr:688`](https://github.com/Awannaphasch2016/org-brain/pull/688) | **Task R3.** Setup B did worse in an evaluation whose rule was written first. Does the result count? |
| 6 | [`comment:7718991856`](https://github.com/Awannaphasch2016/org-brain/pull/582#issuecomment-7718991856) | Passed over, reason 2. A review of an import: which file a selector matches, and in what order to merge. The words of the glossary do not decide it. |
| 7 | [`comment:7795390320`](https://github.com/Awannaphasch2016/org-brain/issues/584#issuecomment-7795390320) | Passed over, reason 1. A report that the website is up again. Nothing is asked or decided. |
| 8 | [`comment:7956952235`](https://github.com/Awannaphasch2016/org-brain/issues/738#issuecomment-7956952235) | Passed over, reasons 1 and 2. A status report on dictionary outlines. Its open points wait for the owner's rulings, so no answer is settled. |
| 9 | [`comment:7948134104`](https://github.com/Awannaphasch2016/org-brain/issues/738#issuecomment-7948134104) | Passed over, reason 2. It settles which lines a dictionary entry has. No entry of today's glossary decides it. |
| 10 | [`pr:724`](https://github.com/Awannaphasch2016/org-brain/pull/724) | **Task R4.** "$19.84 left" on a key at OpenRouter, beside the platform's own monthly limit. |
| 11 | [`comment:7721270572`](https://github.com/Awannaphasch2016/org-brain/issues/584#issuecomment-7721270572) | Passed over, reason 1. A report that pages still load. |
| 12 | [`comment:7960571912`](https://github.com/Awannaphasch2016/org-brain/issues/738#issuecomment-7960571912) | Passed over, reason 2. A check of how far two evaluators agree. It turns on method, not on a word of the glossary. |
| 13 | [`pr:670`](https://github.com/Awannaphasch2016/org-brain/pull/670) | **Task R5.** The pull request that added acted-for records: what is written, when, and for whom. |
| 14 | [`comment:7718740227`](https://github.com/Awannaphasch2016/org-brain/issues/584#issuecomment-7718740227) | **Task R6.** Its first point: a step that ends without an approval card no longer shows a green tick (pull request 587). |
| 15 | [`pr:647`](https://github.com/Awannaphasch2016/org-brain/pull/647) | **Task R7.** A browser check cut off by its time limit, which recorded no result. |

## What the drawer knew

The drawer had read the design, with its expected answers, and the glossary before the draw, and wrote neither. Seed, period and rules were fixed after that reading and before the list was made. The drawer had seen the number of closed pull requests and three comments of 23 Dec 2026, which are outside the period.
