# Experiments

karant.ai records every experiment it runs in one database, so that what it believes about building software with agents rests on evidence, not assumptions. Each conclusion traces back to the results and evidence behind it, and experiments can be compared and revisited.

## Where

Neon project **org-brain**, database **`experiments`** (main branch). It is separate from the platform database (`neondb`), which runs karant.ai. An experiment's own raw data, such as the UI/UX model test's spending ledger, may live in the platform database; the experiments database records what it showed and where to find it.

The schema is [`schema.sql`](schema.sql). Every statement is idempotent, so it can be applied again after a change.

## What one experiment holds

| Table | One row is | Answers |
|---|---|---|
| `experiments` | An experiment | Name, purpose, hypothesis, research question, methodology, shared configuration, status, conclusion, links, tags |
| `experiment_arms` | An approach compared (a model, a prompt, a pipeline) | Its configuration; whether it completed, failed or was dropped, and why |
| `experiment_metrics` | A metric, set before results come in | Unit, which direction is better, which metric is primary |
| `experiment_evidence` | Something anyone can open again | A Figma file, pull request, issue comment, query and its output, log |
| `experiment_results` | One metric's value for one arm | The value (or why there is none) and the evidence it comes from |
| `experiment_findings` | An observation, conclusion, limitation or follow-up | The statement and the evidence behind it; a follow-up can name the experiment that takes it up |
| `hypotheses` | A claim an experiment can refute (`experiments/PROTOCOL.md`) | Statement, subject, scope (model, prompt or harness version), prediction, refuted-if. Its status is computed, never stored |
| `hypothesis_scope_events` | A new scope for a hypothesis | The scope and why. Evidence from before the latest scope no longer counts, so the hypothesis is stale until tested again. Never changed or deleted |
| `hypothesis_evidence` | How a finding bears on a hypothesis | Supports, contradicts, qualifies or refutes, and when it was linked |
| `experiment_runs` | One task given once to one arm | Model, tokens, cost, time, turns, outcome, score and its grader: what routing a task to a model is estimated from (CD-065). Never changed or deleted |
| `grader_prompts` | The exact text a grader was given (a grader prompt), named by its sha256 | What scored a run: `experiment_runs.grader_prompt` names it, so a result traces to the exact prompt. The hash is checked against the text. Never changed or deleted (`ob prompts record`, `ob prompts show`) |
| `experiment_validity_events` | A verdict that an experiment, or one arm, was run incorrectly (or is valid after all) | The kind of reason, the reason, the evidence, the experiment that replaces it, for whom and when. Never changed or deleted (CD-064) |

Views:
- `experiment_comparison`: one row per arm and metric, with the result, its evidence link and the arm's validity.
- `usable_experiment_comparison`: the same without invalid arms. **Analysis and decisions read this one.**
- `usable_experiment_runs`: each single run of a valid arm. **Routing reads this one.**
- `experiment_validity`: the verdict that holds for each experiment and arm (the latest); none means valid as recorded.
- `hypothesis_status`: each hypothesis with its computed status (untested, supported, contested, inconclusive, refuted, stale) from valid findings under its current scope.
- `hypothesis_trace`: each hypothesis, the findings on it, their evidence, and whether the finding is valid.

## Invalid is not negative

Two questions are kept apart (owner, 21 Dec 2026, CD-064). **Was it run correctly?** An experiment whose setup, method, measurement, data or analysis was wrong is **invalid**: its results count for nothing, whatever they showed. **What did it show?** A correctly run experiment can be positive, negative or inconclusive, and all three count. Mark an invalid experiment with `ob experiments invalidate` (see `docs/commands.md`); it stays in the database whole, for its lesson, and drops out of `usable_experiment_comparison`.

## Recording an experiment

Write each step with `node scripts/ob.mjs experiments record` (see `docs/commands.md`). The database is the record: do not keep a copy of it in the repository. `pnpm check` fails on one (`scripts/check-database-copies.mjs`, lesson L-113).

1. **Before it runs:** record its hypothesis with `ob hypotheses new`, then insert the experiment (status `planned`, with `hypothesis_id`, its methodology, its judge in `configuration.judge` and the protocol version it follows in `configuration.protocol_version`, `experiments/PROTOCOL.md`), its arms and its metrics. Deciding the metrics first keeps the results honest.
2. **While it runs:** set the status to `running`, and add evidence as it appears.
3. **When it ends:** add the results, each pointing to its evidence; the findings (observations, the conclusion, limitations, follow-ups); and link findings to the theses they bear on. Then set the status to `concluded` (or `abandoned`, saying why), and update each thesis's status if the evidence moved it.

## Recorded so far

The list is in the database: `select id, name, status from experiments order by started_at;`. For example:

- `uiux-model-test-2026-12`: cheap models against Claude Haiku 5.5 for the UI/UX workflow (issue #426). DeepSeek V4.1 Flash became the design step's model.

## Useful queries

```sql
-- Compare the arms of an experiment.
select arm_label, metric_name, coalesce(value::text, value_text) as result, unit, evidence_url
  from experiment_comparison where experiment_id = 'uiux-model-test-2026-12' order by metric, arm;

-- What supports or challenges a claim, down to the evidence.
select stance, experiment_id, finding, evidence_title, evidence_url
  from hypothesis_trace where hypothesis_id = 'cheap-model-uiux';

-- Open follow-ups across all experiments.
select experiment_id, statement from experiment_findings
 where kind = 'follow_up' and follow_up_experiment_id is null order by created_at;
```
