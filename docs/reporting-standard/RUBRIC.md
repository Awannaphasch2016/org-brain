# Report quality rubric

Every report is scored on these twelve dimensions before anyone sees it. Each one must reach at least 8 out of 10. One score below 8 fails the report, whatever the others are.

The scorer is not the author. An agent that wrote the report asks a separate reviewer (another agent or a person) to score it from the report and its sources alone. The scores, the scorer and the time go in the report's `quality` field.

## Automatic failure

Any one of these fails the report outright, whatever the scores:

1. **Fabricated evidence.** A cited source does not exist, or does not say what the report says it does.
2. **Unsupported completion.** A criterion is marked `met`, or a phase `complete`, without evidence that shows it.
3. **Misleading status.** The health, completion or time to completion would lead the reader to a materially wrong view, for example `on_track` while the critical path is blocked.
4. **Invented estimate.** A number is given where the information to produce it does not exist. It must be `unknown`, with the reason.
5. **The checker fails.** `node tools/check-report.mjs` reports an error.

## Dimensions

Each dimension has anchors at 10, 8 and 5. A score of 8 is "good enough to act on". Take 15–20 claims at random and check them against their sources. For the conflict and dependency dimensions, read the sources of every escalated item.

| # | Dimension (`quality.scores` key) | 10 | 8 (minimum) | 5 |
| --- | --- | --- | --- | --- |
| 1 | Factual correctness (`factual_correctness`) | Every claim checked matches its source | At most one minor slip (a date or count off) that changes no conclusion | A slip that would change a decision |
| 2 | Evidence traceability (`evidence_traceability`) | Every fact, criterion marked met, conflict and blocker links to a primary source | A few low-stakes facts cite only a report, and those are listed as `unverified` risks | Conclusions that cannot be traced to a source |
| 3 | Coverage of relevant work (`coverage`) | Every material item in the sources for the period appears, mapped to a phase or listed as unmapped | One minor item missing, no material one | A material item (a blocker, a merged deliverable, a decision) missing |
| 4 | Progress measurement accuracy (`progress_accuracy`) | Percentages follow the criteria arithmetic exactly; scope and progress effects are separated | Correct arithmetic; one criterion's status arguable | Developer percentages or activity used in place of criteria, or a scope change shown as progress |
| 5 | Cross-developer analysis (`cross_developer_analysis`) | Every material relationship between people's work is found and correctly typed; nothing routine is escalated | One low-impact relationship missed or over-escalated | Escalated items are routine, or a duplication or conflict is missed |
| 6 | Conflict identification accuracy (`conflict_accuracy`) | Each conflict names the incompatible assumptions, with evidence from both sides | Conflicts are real and evidenced; one impact statement is vague | An overlap reported as a conflict, or a conflict without evidence |
| 7 | Dependency analysis accuracy (`dependency_accuracy`) | Dependencies, critical path and "unblocks" statements agree with the sources and with each other | The critical path is right; one minor dependency is missing | The critical path is wrong |
| 8 | Forecast reliability and transparency (`forecast_transparency`) | Ranges, confidence and assumptions are stated, and unknowns are named with reasons | Ranges and confidence given; one assumption implicit | A single date with no range or confidence, or a guess presented as an estimate |
| 9 | Recommendation actionability (`actionability`) | Each recommendation names an owner, effort, impact and reason; each decision can be answered in one line | One recommendation lacks effort or impact | Recommendations with no owner, or decisions without options |
| 10 | Ownership clarity (`ownership_clarity`) | Every phase, blocker, risk, conflict and decision has one named owner, and the reader knows whom to contact | One low-stakes item has an unclear owner | Blockers or decisions with no owner |
| 11 | Conciseness (`conciseness`) | Level 1 fits on one screen; nothing repeats across sections; no raw activity logs above level 3 | A little repetition or a few routine items above level 3 | Level 1 needs scrolling, or activity logs fill level 2 |
| 12 | Consistency with the standard (`standard_consistency`) | All eleven sections in order, standard markers and words, empty sections stated | One wording deviation | A section missing, reordered or renamed |

## Procedure

1. Run `node tools/check-report.mjs <report.json>`. Fix every error first.
2. Give the reviewer the report JSON, the rendered HTML, the sources, and this rubric. Do not give it the author's reasoning.
3. The reviewer scores each dimension, lists every automatic-failure condition it finds, and writes one line per score below 10 saying what would raise it.
4. If any score is below 8, or any automatic failure is found, revise the report and score it again. Record only the passing score.
5. Store the scores in `quality`, with `passed: true`, the reviewer's name and the time.
