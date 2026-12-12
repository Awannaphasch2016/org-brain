# Project reporting standard

Version 1.0.0 (proposed, 2026-12-11). Status: draft for the owner's review. No project uses it yet.

This standard fixes the **structure** of a project report: the sections, their order, the words, the status markers and the arithmetic. It does not fix the project. Every project keeps its own phases, owners and goals, and its report looks the same as every other project's.

A report answers ten questions, always in the same place:

| Question | Where the answer is |
| --- | --- |
| Where are we? | 1 Overview, 2 Summary |
| What has been accomplished? | 2 Summary, 4 Phases |
| What has changed? | 3 Changes |
| What remains to be done? | 4 Phases |
| What is blocking progress? | 6 Bottlenecks, 10 Risks |
| How long will it take? | 1 Overview, 4 Phases, 6 Critical path |
| Who is involved? | 9 Participants |
| Who should I talk to? | 9 Participants, and the owner fields in 5, 6, 8 |
| Where should resources go? | 7 Priorities |
| What should I decide next? | 8 Decisions |

## Files

| File | What it is |
| --- | --- |
| `README.md` | This standard |
| `report.schema.json` | The machine-readable report format (JSON Schema 2020-12) |
| `template.html` | The HTML dashboard. It renders any report that matches the schema |
| `AGENT-INSTRUCTIONS.md` | Step by step: how a developer or agent produces a compliant report |
| `RUBRIC.md` | The quality check every report passes before it is shown |
| `example/example-report.json`, `example/example-report.html` | A complete report with illustrative data |
| `tools/check-report.mjs` | Checks a report against the schema and the rules below. No dependencies |
| `tools/render.mjs` | Puts a report, and optionally the two activity charts, into the template and writes the HTML file |
| `tools/activity.mjs` | Builds the section 6 activity charts (phase timeline, event-topic swimlanes) from GitHub data and a causes file |
| `sql/developer_reports.sql` | Tables of the report history store in Neon. The history itself is never kept in the repository |

## 1. Principles

1. **One structure for every project.** Same eleven sections, same order, same words, same markers. A section with nothing to report says "No findings this period" and why. It is never removed.
2. **Project language, not activity language.** Write about phases, deliverables and objectives ("Phase 2 has met 3 of 5 acceptance criteria"), not about who typed what ("Dev B pushed 14 commits"). Individual activity belongs in level 3 only.
3. **Decision value first.** Include an item only if it changes what the reader would decide, prioritise, fund or ask. Routine activity is left out.
4. **Facts, analysis and recommendations are kept apart.** Every statement in the summary and the change list carries a `basis`:
   - `fact`: observed in a source. It must cite at least one evidence item.
   - `analysis`: the reporter's conclusion from facts. It cites the facts it rests on.
   - `recommendation`: what the reporter advises. It is never presented as decided.
5. **Evidence for every conclusion.** Every fact, completion claim, conflict and blocker links to evidence: an issue, pull request, commit, document, discussion, test result or deployment. An agent's own report is evidence only of what the agent said, not of the work.
6. **No fabrication.** Progress, estimates and evidence are never invented. If something cannot be measured, it is reported as `unknown` with the reason. An unknown is a finding, not a gap to fill.
7. **Details on demand.** Level 1 fits on one screen. Levels 2 and 3 are one click away, never in the way.

## 2. Collection and analysis

Collect from every available source: issues and pull requests, commits and diffs, developer and agent reports, discussions and decisions, project documentation, test results, deployment results, and the previous report.

Do not summarise each source on its own. Map every piece of work to a **work item** (a deliverable, an issue, a pull request) and every work item to a **phase**. Then compare work items with each other.

### Relationship types

| Type | Meaning | Escalate when |
| --- | --- | --- |
| `independent` | No shared component, no ordering | Never |
| `complementary` | Different parts of one deliverable that fit together | Integration is unplanned or unowned |
| `overlapping` | Both touch the same component, assumptions compatible | The overlap risks merge conflicts or rework |
| `duplicated` | Both deliver the same thing | Always: one effort is wasted |
| `conflicting` | Both touch the same thing with incompatible assumptions | Always |
| `dependent` | One cannot finish before the other | The dependency is on the critical path or unacknowledged |
| `superseded` | One makes the other unnecessary | The superseded work is still being done or still open |

Overlap is not conflict. Name a relationship `conflicting` only when the evidence shows incompatible assumptions (two data models, two answers to the same question, two owners of one decision). Only relationships with `escalate: true` appear in section 5. The rest stay in the data for traceability.

Work that maps to no phase is listed under **Unmapped work** in section 4, with a recommendation: add a phase, fold it into a phase, or stop it.

## 3. Phases

A project defines its own phases. The owner can add, remove, split, merge, reorder or redefine them at any time. The report structure does not change when they do.

Each phase records: objective, scope, deliverables, acceptance criteria (with weights), accountable owner, contributors, dependencies, priority, completion percentage, and remaining effort.

**Version history.** The phase set has a version. Every change to it adds a history entry with the date, what changed, why, who decided, and the effect on overall completion. That effect is reported as a **scope change**, never as progress (see 5.2).

## 4. Report structure

Sections, always in this order. Levels say how prominent each one is on the page.

| # | Section | Level | Contents |
| --- | --- | --- | --- |
| 1 | Project overview | 1 | Name, period, last updated, overall completion, health, time to completion, phases complete, phases blocked, open conflicts (unresolved `conflicting` or `duplicated` work), decisions waiting |
| 2 | Executive summary | 1 | Five statements: where we stand, what is done, what remains, what blocks, what to prioritise next |
| 3 | Changes since the previous report | 1 | Material changes only, each marked new, updated or carried over |
| 4 | Phase progress | 2 | One table: Phase, Progress, Status, Owner, Remaining effort, Blocker, Next action. Each row expands to criteria, contributors, dependencies, evidence, estimate and confidence. Then unmapped work, then the phase version history |
| 5 | Cross-developer analysis | 2 | Escalated relationships, each with people, work items, shared components, nature, affected phases, delivery impact, evidence, resolution, resolver, effort |
| 6 | Bottlenecks and critical path | 2 | Phase activity timeline and event-topic swimlanes (section 4.1), then dependency diagram, critical path, and each bottleneck: what, why, affected phases, who resolves, what it takes, how long, what it unblocks. Effort and impact are ranked separately |
| 7 | Priorities and resource allocation | 2 | Ordered actions P0 to P3 with owner, effort, impact, disposition and reason. Approved priorities and recommended changes are labelled apart |
| 8 | Decisions required from the owner | 1 | Each decision with reason, context, options with pros and cons, recommendation, who to consult, cost of delay, affected phases |
| 9 | Participants and responsibilities | 2 | Every person and agent: role, responsibility, current focus, status. Each row expands to phases, dependencies, blockers, decisions owned, availability, channels and records |
| 10 | Risks and unresolved issues | 2 | One register: severity, impact, owner, mitigation, status |
| 11 | Supporting evidence | 3 | Every source the report cites, and the individual activity records |

### 4.1 Activity charts in section 6

Two charts open section 6 when the report has agents working in it. Each shows a short visible part and a "Read more" fold.

- **Phase activity.** One row per phase on a time axis. A working stretch is GitHub actions less than 90 minutes apart. Every stop of an hour or more is coloured by its cause: waiting on another agent, agent busy on another phase, limit or hold or shared computer, no next task queued, escalated to the owner, phase complete, or cause not visible. Causes come from the sources, with a note and a link each. A stop nobody can explain stays "cause not visible".
- **Event topics.** A GitHub label is an event topic that agents listen to. Each label is a group, with one row per agent on the user side (tester or requester) and on the developer side (builder). A strip shows when both sides stopped. Only two pauses are valid: the topic is finished (no open item carries the label, so the label can be retired), or the agents escalated to the owner and are waiting. Every other stop is red, and the recommended fixes are ranked by the red hours they would remove.

The data lives in the page database documents `reports/activity` and `reports/topics`, built by `tools/activity.mjs`. Neither changes the report's completion arithmetic.

Section 8 is level 1 in importance. The template shows a count and a link to it in the overview.

**What not to escalate to section 8.** A decision a developer or agent can take within the authority they already have. Report it in section 9 under that participant's decisions instead.

## 5. Measurement

### 5.1 Vocabulary

| Measure | Definition | Unit |
| --- | --- | --- |
| Scope completion | Weighted share of acceptance criteria verified as met | % |
| Remaining effort | Working time still needed, summed over people | hours, as a low–high range |
| Time to completion | Calendar time until the last phase completes, with parallel work, dependencies, approvals and availability taken into account | date range |
| Health | `on_track`, `at_risk`, `off_track`, `unknown` | marker |
| Estimate confidence | How sure the time and effort figures are: `high`, `medium`, `low` | marker |
| Evidence confidence | How much of the report rests on direct evidence: `high`, `medium`, `low` | marker |

### 5.2 Completion arithmetic

- A criterion's status is `met`, `partly_met`, `not_met` or `unverified`. Only `met` with evidence counts. `partly_met` and `unverified` count as zero and are shown separately, so the number never runs ahead of the evidence.
- Phase completion = sum of the weights of met criteria ÷ sum of all its criteria weights. Default weight is 1.
- Overall completion = sum of (phase weight × phase completion) ÷ sum of phase weights, over all phases except `discontinued` ones. Default phase weight is 1.
- A deliverable reached by several people counts once. Contributions go in level 3, not in the percentage.
- When the phase set changes, record two numbers in the change list: the **scope effect** (completion recomputed on the new definition with the old evidence, minus the old figure) and the **progress effect** (the rest of the change). They add up to the total change.
- A developer's own percentage is never used in place of criteria. It may appear as a note.

### 5.3 Estimates

- Effort is a range (`low`–`high` hours) with a confidence. A single number is allowed only when the confidence is `high`.
- Time to completion follows the critical path: along a chain of dependent phases, add the ranges; across parallel phases, take the longest. Add known approval waits and the owners' availability.
- If any phase on the critical path has no estimate, time to completion is `unknown`, and the report says which phase stops the estimate.

### 5.4 Health

Apply the first rule that matches:

1. `unknown`: evidence confidence is `low`, or time to completion is unknown and no target date exists.
2. `off_track`: a target date exists and the earliest completion is later than it, or a P0 blocker has nobody who can resolve it.
3. `at_risk`: a phase on the critical path is blocked, a `conflicting` or `duplicated` relationship is open, or a decision is past its deadline.
4. `on_track`: none of the above.

### 5.5 Evidence confidence

Count the facts, completion claims and blockers in the report. `high` if at least 80% cite a primary source (issue, pull request, commit, test, deployment, document). `medium` from 50% to 79%. `low` below 50%. A claim that rests only on someone's report is listed in section 10 as an `unverified` item.

## 6. Markers

The same markers mean the same thing in every report.

| Phase status | Meaning |
| --- | --- |
| `complete` | Every criterion met |
| `in_progress` | Being worked on, nothing stopping it |
| `in_review` | Work done, waiting for review or acceptance |
| `waiting` | Waiting on another phase that is progressing normally |
| `blocked` | Stopped by something that needs action from outside the phase |
| `not_started` | Not started |
| `paused` | Stopped on purpose |
| `discontinued` | Dropped. Excluded from completion |

Priorities: `P0` (blocks delivery now), `P1` (needed for the next milestone), `P2` (useful, not blocking), `P3` (can be deferred).

Severity: `critical`, `high`, `medium`, `low`.

Dispositions in section 7: `accelerate`, `continue`, `pause`, `delegate`, `parallelize`, `deprioritize`, `discontinue`.

## 7. Lifecycle

1. Collect activity since the cutoff of the last acknowledged report.
2. Analyse and consolidate it as in section 2.
3. Update the **active report**. There is one per project. It is revised in place; a new report is not created for each update.
4. Apply the owner's feedback and decisions to the same report.
5. Repeat 1–4 as work goes on. Each update raises the revision number, and every revision is recorded in the `report_revisions` table.
6. When the owner presses **I caught up**, the exact revision they saw is archived in the `developer_reports` table, unchanged and never edited afterwards. Its `period.end` becomes the cutoff, stored in `reporting_cursor`.
7. A new cycle starts from that cutoff. Every open conflict, blocker, risk and decision is carried forward with its original first-reported date until it is resolved. Resolved items appear once in the next report's change list as `resolved`, then drop out.

Only the owner's press archives a report. Nothing else starts a new cycle.

**Where history lives.** Report history is kept only in Neon: project `org-brain`, branch `production`, database `developer_reports`, a database of its own beside the app's `neondb`. It is never kept in a repository. Both history tables refuse updates and deletes. `sql/developer_reports.sql` holds the table definitions. The report page cannot reach the database itself, because the page's sandbox blocks outside connections. So the button records the acknowledgment (report id, revision, time) on the page, and the reporting agent copies that revision into Neon on its next pass, then starts the new cycle.

## 8. Quality gate

Before a report is shown, it is scored against `RUBRIC.md`: twelve dimensions, each at least 8 out of 10. Fabricated evidence, an unsupported completion claim or a misleading status fails the report outright. A failed report is revised and scored again. The score is stored in the report's `quality` field.
