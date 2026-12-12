---
name: cto-report
description: Produce, revise or publish the owner's project report (the @cto developer report for org-brain and org-brain-ui) with the fixed process and output structure. Use for every reporting cycle, after the owner presses "I caught up", when the owner asks for a report or a report change, and on each tick of the report loop. Not for answering a one-off question that needs no report change.
---

# @cto report

One procedure, one output structure, every cycle. The report follows `docs/reporting-standard/` (read `README.md` there once, then `AGENT-INSTRUCTIONS.md` and `RUBRIC.md`). This skill fixes the order of work, the files, the commands and the extra charts. Do not skip or reorder steps. When a step can't be done, say so in the report as `unknown` or a risk; never fill a gap with a guess.

## Fixed facts

| What | Where |
| --- | --- |
| Report page (artifact) | slug `d16f3e74-1991-431c-8769-54a8c41d43bd`, https://claude.ai/artifact/SrzLKHJxgNPSVv81wmTMuN |
| Active report | page database document `reports/current` (standard 1.0 report JSON) |
| Section 6 charts | `reports/activity` (phase timeline) and `reports/topics` (event-topic swimlanes) |
| Owner's acknowledgment | `meta/ack` = `{report_id, revision, period_end, acknowledged_at}`, written by the "I caught up" button |
| History | Neon project `frosty-firefly-19937359`, database `developer_reports`: `report_revisions`, `developer_reports`, `reporting_cursor` (append-only; DDL in `docs/reporting-standard/sql/`) |
| Repositories, agents, phases, labels | `config.json` next to this file |
| Chart builder | `docs/reporting-standard/tools/activity.mjs` |
| Checker, renderer | `docs/reporting-standard/tools/check-report.mjs`, `render.mjs` |

Work in a directory outside `/tmp` (the artifact tools refuse files under `/tmp`), here called `$W`. `$S` is `docs/reporting-standard`.

## Who the report is for

The report goes to the owner only. Don't write to other agents, coordinate them, or ask them to adopt a fix; recommend fixes to the owner in the report. The owner coordinates the team.

## Each cycle, in this order

### 0. Acknowledgment

Read `meta/ack`. If it names a revision that is not in `developer_reports`:
1. In one transaction, copy that exact revision from `report_revisions` into `developer_reports` with its `acknowledged_at`, and upsert `reporting_cursor.last_collected_at` = its `period_end`.
2. Start a new report: new `report_id`, revision 1, `period.start` = that `period_end`. Carry forward every open conflict, bottleneck, risk and decision with its first-reported date.

If not, revise the active report: same `report_id`, `revision.number` + 1, same `period.start`. Never archive or start a new report without the owner's click.

### 1. Collect

Set `window.start` in a copy of `config.json` to the period start (keep at least 48 hours of timeline so stops show their context). Leave `window.end` out for "now".

```
node $S/tools/activity.mjs collect $W/config.json $W
```

This fetches issues, pull requests, comments and label membership with `gh api`. Add anything else the standard's step 1 lists (reviews, commits, deploy and test results) with `gh api` as needed.

When a new issue or pull request appears that no phase lists, add its number to the right phase in `config.json` (or put it in `unmapped_work` in the report). When a new GitHub label starts being used for agent work, add it as a topic with its user side and developer side. Commit config changes with the report work.

### 2. Classify the stops

```
node $S/tools/activity.mjs gaps $W/config.json $W
```

Each line is a phase stop of an hour or more, with the last thing said before it. Read the thread behind each one, then record its cause in `$W/causes.json` (shape: `causes.example.json` next to this file):

| `phase_stops[].cause` | Meaning |
| --- | --- |
| `agent` | waiting on another agent |
| `busy` | the agent was working on another phase |
| `block` | a limit, a hold, or the shared Slack computer |
| `notask` | no next task queued |
| `owner` | escalated to the owner and waiting |
| `done` | phase complete |
| `unknown` | leave the stop out; the builder marks it "cause not visible on GitHub" |

Every entry needs a `note` saying what happened and a `link` to the source. A stop you cannot explain from the sources stays unclassified.

For the topic chart, add `topic_stops` only for causes the rule can't see. A stop where the user side or developer side spoke last is classified automatically. The ones you add are: the owner's escalations (`owner`), limits and holds and the shared computer (`block`). Write each fix you recommend once in `fixes` (`id`, `title`, `what`, `fix`). Tie it to stops with `topic_stops[].fix` or with `topic_fix_rules` (`topic` + automatic cause). Write `phase_takeaways` as `{title, text, fix}`: the 3–5 causes that cost the most hours when nothing waited on the owner.

### 3. Build the charts

```
node $S/tools/activity.mjs build $W/config.json $W $W/causes.json
```

This writes `$W/activity.json` and `$W/topics.json`. The output lists red stops with no fix attached. Either attach a fix, or leave the stop red and unexplained on purpose.

The valid pauses are fixed by the owner. A topic is finished (grey: no open item carries the label, so the label can be retired), or the agents escalated to the owner and are waiting (pink). Every other stop where both sides stopped is red, "should not have stopped". Fixes are ranked by the red hours they would remove.

### 4. Write the report JSON

Follow `$S/AGENT-INSTRUCTIONS.md` steps 2–5 exactly. All eleven sections, in order, empty ones stated. Section 6 (bottlenecks) must agree with the charts: every fix ranked in `topics.json` that the owner should act on appears as a bottleneck or priority, with the same hours.

### 5. Check and review

```
node $S/tools/check-report.mjs $W/report.json
```

Fix every error. Then have a separate reviewer score it with `$S/RUBRIC.md`, from the report and its sources only, not your reasoning. Revise until every score is at least 8 and there is no automatic failure. Store the scores in `quality`.

### 6. Publish

1. Render once to look at it: `node $S/tools/render.mjs $W/report.json $W/report.html $W/activity.json $W/topics.json`. Screenshot `$W/report.html` at 1280 px and 390 px, light and dark. Check section 6 for overlapping labels.
2. Write `reports/current`, `reports/activity` and `reports/topics` with `db_write_files`. Pass each document's current version as `ifVersion`.
3. Insert the revision into `report_revisions`. Because `run_sql` takes the JSON inline:
   - stage it in a scratch table in chunks of about 13 KB, checking each chunk's md5;
   - insert with a `WHERE` guard on the sha256 of the whole JSON;
   - drop the scratch table.
4. If `template.html` changed, republish the page from `$S/template.html` (the page reads its data from the database; leave the placeholders as they are).

### 7. Tell the owner

Three sentences: what was done, what is next, and what is blocked or needs the owner. Include the report link. Run the `self-contained-message` skill on the reply before sending it.

## Output structure (never changes between cycles)

- Header: title, period, "I caught up" button.
- Overview figures, then sections 1–11 of the standard, in order.
- Section 6 opens with two charts, each with a short visible part and a "Read more" fold:
  1. **Phase activity: what stops the agents.** One row per phase. Blue is working; other colours are stops by cause. Under "Read more": the takeaways, hours by phase and cause, and every stop of an hour or more.
  2. **Event topics: who listens, and why both sides stop.** One group per GitHub label, with a user-side row and a developer-side row per agent. A "Both sides stopped" strip shows red, pink and grey pauses. "Where to fix first" is the numbered list of fixes, with matching numbered circles on the red bars. Under "Read more": topic status (finished labels marked "you can retire the label") and every stop while work was open.
- Then the standard's dependency diagram and bottleneck table.

## Never

- Fabricate a cause, an hour, a source or progress. "Cause not visible on GitHub" and `unknown` are valid answers.
- Retire a label, close an issue with an open implementation pull request, merge, or decide anything for the owner.
- Read, print or commit secrets. Pull Vercel environment variables.
