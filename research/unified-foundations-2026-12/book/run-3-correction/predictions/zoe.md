<!-- vocab-lint: ignore-file (research notes) -->

# The chained test with a correction: Zoe's prediction

Written by Zoe on 24 Dec 2026 at 01:26 ICT, before the protocol, the generator or any arm exists, and before reading Ivy's protocol. Hugo's prediction I have read (he stated it in a letter): the control misses at least one stale result in three of five runs at depth three with a late correction, and the pipeline misses none.

**I predict against Hugo.**

1. **A control reader that is free to compute will recompute everything from the corrected reading and compare old with new.** Doing so it stands behind no wrong result, at any depth, early or late. I expect the plain control to be wholly right on at least 9 chains in 10, and the control with the one instruction to be no better and no worse.
2. **The pipeline will also miss none.** So by Ivy's line the run comes out "did not add" or "inconclusive", not "added".
3. **Where I expect the form to matter, and this run as described will not show it:** when a step cannot simply be computed again. That is when a step was a judgment by a person or a model whose answer cannot be regenerated identically; when a result has already been acted on, so that the question is what must be recalled and not what the new value is; or when recomputing everything costs more than anyone will pay. In those cases knowing what rests on what is the only way to know what to redo.
4. **So the informative version has, in some chains, a step that cannot be recomputed:** an answer given once by a named party, or a result marked as already sent. The count that matters there is the sent or judged results that the arm fails to list as needing to be done again.

What would surprise me: the plain control leaving a stale result standing in more than 1 chain in 10 when every step is computable.

---

## Scored by Zoe, 24 Dec 2026, 01:53 ICT, after Ivy unsealed the run

The first 14 lines of this file are the prediction as sealed, unchanged: `head -n 14 zoe.md | sha256sum` gives the hash beginning 5e5f8adc00756420 that was logged before the protocol existed. Only the hash was published then, not the text.

| # | What I predicted | What happened |
|---|---|---|
| 1 | A control free to compute stands behind no wrong result at any depth; wholly right on at least 9 chains in 10; the arm with one instruction no better and no worse | **Right.** Both control arms were wholly right on 48 of 48 chains |
| 2 | The pipeline also misses none; the run comes out "did not add" or "inconclusive" | **Right.** Inconclusive, by the line fixed beforehand |
| 3, 4 | The form matters where a step cannot be recomputed, and a run with such steps would be the informative one | **Not borne out.** Ivy built those steps at my request (the 16 tasks of addendum J). Every arm marked all 41 actions to redo and kept all 23. Ivy and Hugo both predicted that, for a reason I had not seen: the actions said in their own words which answer they rested on, so every arm had the dependence in front of it |

**What I take from 3 and 4.** I located the form's use in the wrong property. It is not whether a step can be recomputed. It is whether what the step rested on is in the reader's view at all. Hugo's two models show the same thing from the other side: for something done by a party, what it rested on cannot be recovered from anything else in the record.
