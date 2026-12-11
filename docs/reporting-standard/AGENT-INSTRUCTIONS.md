# How to produce a compliant project report

For any developer or AI agent asked to report on a project. Read `README.md` once first; this page is the procedure.

## What you produce

One JSON file that matches `report.schema.json`, checked by `tools/check-report.mjs`, rendered with `tools/render.mjs` into the shared HTML template. Never change the template's layout for one project. If the standard is missing something, propose a change to the standard instead.

## Before the first report of a project

1. Get the phases from the owner or the project plan. For each phase: objective, scope, deliverables, acceptance criteria with weights, owner, contributors, dependencies, priority, weight.
2. If a phase has no acceptance criteria, ask the owner for them. Do not invent them. Until they exist, that phase's completion is reported as 0% with a `missing_information` risk.
3. List every participant: people, agents, reviewers, decision-makers. Write down how to reach each one.
4. Set `phase_set.version` to 1 and record it in `phase_set.history`.

## Each reporting cycle

### 1. Collect

Start from the cutoff: `period.start` is the `period.end` of the last report the owner acknowledged. Collect what changed since then:

- issues and pull requests: state, comments, reviews, links between them;
- commits and diffs on the main branches;
- developer and agent reports (status comments, run logs);
- discussions and decisions, with who decided and when;
- documentation changes;
- test results and deployment results;
- the previous report, for everything still open.

Fetch incrementally (`since=` the cutoff) to keep the cost down. Record each source you rely on as an `evidence` item with its URL and the time you looked at it.

### 2. Map

- Map each work item to a phase and, where it applies, to an acceptance criterion.
- Work that fits no phase goes in `unmapped_work`, with a recommendation.
- Set each criterion's status from evidence only: `met` needs a primary source that shows it (a merged PR, a passing test, a deployment, a signed document). Someone's statement that it is done makes it `unverified`, and you add an `unverified` risk.

### 3. Analyse

- **Relationships.** For every pair of work items that touch the same component, decision or deliverable, choose a type (README §2). Escalate only what affects progress, quality, resources or coordination. Open `conflicting` and `duplicated` items are always escalated.
- **Dependencies and the critical path.** Fill `depends_on`. Find the chain of phases that sets the end date; that is `critical_path`.
- **Bottlenecks.** For each thing holding up a phase: what, why, who can clear it, what it takes, how long, what it unblocks. Rank them twice: by impact on completion and by effort to clear.
- **Measurement.** Compute phase and overall completion from the criteria (README §5.2). Estimate remaining effort as ranges, and time to completion along the critical path (§5.3). Use `known: false` with a reason whenever you cannot estimate honestly. Set health with the rules in §5.4.
- **Changes.** Compare with the previous report. Mark each change `new`, `updated` or `carried`. When the phase set changed, split the change in completion into `scope_effect_pct` and `progress_effect_pct`.
- **Carry forward.** Every open conflict, bottleneck, risk and decision from the previous report stays, with its original `first_reported` date, until it is resolved. A resolved item appears once as a `resolved_problem` change, then drops out.

### 4. Recommend

- `priorities`: ordered P0–P3, each with owner, effort, impact, disposition and reason. Mark the owner's existing priorities `approved` and your proposals `recommended_change`. Never act on a recommended change before the owner agrees.
- `decisions`: only what needs the owner. Each has at least two options with pros and cons, your recommendation, whom to consult, the cost of waiting and a deadline if there is one. A choice that a developer or agent may make within their own authority goes in that participant's `decisions_owned`, not here.

### 5. Write

- `summary`: five statements, each marked `fact`, `analysis` or `recommendation`. Facts cite evidence. Do not repeat the tables. Say what they mean.
- Write about phases and deliverables, not about people's activity. Individual activity goes in `activity` (level 3).
- An empty section stays in the report. Its list is empty, and the template says "No findings this period".
- Set `illustrative: true` only for made-up example data.

### 6. Check and score

```
node docs/reporting-standard/tools/check-report.mjs report.json
```

Fix every error. Then have a reviewer other than yourself score the report with `RUBRIC.md`. Revise until every dimension scores at least 8 and there is no automatic failure. Store the result in `quality`.

### 7. Publish

```
node docs/reporting-standard/tools/render.mjs report.json report.html
```

`render.mjs` refuses a report that fails the checker. Where the report is published as a page with a database, write the JSON to the document `reports/current` instead. The template reads it from there.

Update the same active report on every cycle and raise `revision.number`. Each time you publish a revision, insert it into `report_revisions` in the Neon history store (project `org-brain`, database `developer_reports`; see `sql/developer_reports.sql`).

Do not start a new report until the owner presses **I caught up**. The button writes the acknowledgment to the page's `meta/ack` document (`report_id`, `revision`, `acknowledged_at`). At the start of your next pass, if `meta/ack` names a revision not yet archived:

1. In one transaction, copy that exact revision from `report_revisions` into `developer_reports` with its `acknowledged_at`, and set `reporting_cursor.last_collected_at` to its `period.end`.
2. Start the next cycle from step 1 with that cutoff, carrying forward everything still open.

Never archive a revision the owner did not acknowledge. Report history is never written to a repository.

## Rules that are never bent

- No fabricated progress, estimates or evidence. Unknown is a valid answer.
- No completion from developer percentages. Only criteria count.
- A deliverable reached by several people counts once.
- No priority is changed, and no decision is taken, without the owner.
