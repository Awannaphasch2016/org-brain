---
name: investigate-run
description: Find out why a karant.ai workflow run failed, stalled, or cost more than expected, from the records the platform keeps. Use when a step run failed or went silent, a unit stopped early, a gate never came, or someone asks "why did the run stop?".
---

# Investigate a workflow run

Name the root cause with the record that shows it. Don't guess from memory or from chat. Studies of automatic failure attribution find it right about one time in ten when it works from raw transcripts. Evidence makes the difference.

## 1. Read the run story first

```bash
node scripts/run-story.mjs <project> [--stage <stage>] [--since <ISO time>]
```

It merges `run_events`, the run record (`run_messages`), gate cards, step runs and model spend into one timeline, oldest first. It opens with a diagnosis. Each finding has a label and its evidence:

| Label | What it means | Usual next step |
|---|---|---|
| `writer-schema-failure` | The writer never called its reply tool (`OUTPUT_SCHEMA_NOT_FULFILLED`). The evidence holds its last output. | Read the last output. A long draft written as plain text usually means the context or the task is too big for one reply. |
| `writer-failed` / `verifier-failure` | A subagent's turn failed. | Read the error. Check for `provider-or-key-error`. |
| `provider-or-key-error` | A model provider refused calls (credits, key, rate). | This needs a person. Escalate with the key's name, never its value. |
| `context-growth` | One session's input passed 150k tokens. | Find what it re-reads each call: tool output or files. |
| `new-blocking-items-each-round` | The verifier raises new findings each round instead of confirming fixes. | Compare the rounds' findings. The rubric or the material may be moving. |
| `rounds-exhausted` | The unit used every round below the threshold. | Read the last scores. The gate still gets the draft. |
| `waiting-on-person` | A gate card, a question or an agent's ask is open. | Nothing is broken. Say who is waiting and on what. |
| `step-runner-silent` | A step run has sent no signal for 20 minutes or more. | Open its `session_url`. A routine marked "Succeeded" can still have stopped. |
| `orphaned-resource` | The phase watch stopped a sandbox nothing kept alive. | Check which session left it. A `stop-failed` needs a person. |

The rules can miss things. If no label fits, read the timeline from the end backwards to the first event that went wrong.

## Follow one piece of work by its request trace id

Every decision and effect in the story shows its acted-for record id and its request trace id. To see one decision's whole chain, from what started the work to each effect:

```bash
node scripts/run-story.mjs --decision <acted-for record id>
node scripts/run-story.mjs --request-trace <request trace id>
```

It lists what started the work (a Slack message or press `slack:<team>:<channel>:<ts>`, an Org Brain UI request `web:<id>`, a delegate agent's API call `agent-api:<id>`, or an earlier decision's acted-for record id), its runs, its gate cards, each decision, each effect (the merge or close, the decision comment on the pull request, the Slack card's update), the decisions' obligations, and the work its decisions started next (the next step after an approval). A revision is the same piece of work and keeps the id. Records written before migration 046 (W3-3) have no request trace id: `--decision` still shows the decision, its effects and the runs it started (`lib/request-trace.mjs`).

## Cost of a run

The story's **Cost** section totals `model_calls`: one row per model call, with the cost OpenRouter reported. `run_events` has a `cost_usd` column too, but eve does not pass OpenRouter's cost to its lifecycle events, so it is empty; take cost from the Cost section, not from events. Each call is counted to the run in one of three ways: `session` (the call carried the project), `parent` (a subagent's call matched to its parent agent's calls of the hour before, when it was stored) or `window` (a subagent's call stored without a project, counted because it came while its parent agent worked on this run). A large `window` share means the stored attribution missed; say so in the report.

## 2. Go deeper only where the story points

- **The whole trace of a session**: `vercel traces search` / `vercel traces inspect` for the platform's Vercel project (the one this repository deploys to). Search by the session or root-session id that the story shows. Traces show each model call's tokens and finish reason and each tool call, but not their inputs or outputs: eve drops content for a non-public audience (checked 18 Dec). The text a model or tool returned is in `run_events.payload`.
- **Logs around a time**: `vercel logs -p <platform project> --since <ISO> --json`. Search for `"event":"karant.run-event"` and `[trace] project=<project>`.
- **Rows the story leaves out**: `select * from run_events where project_key = '<project>' order by at desc limit 50`. Read only: never update or delete `run_events`; history is appended.

## 3. Report

Use three parts:

1. **What failed**: the label, the stage, the round.
2. **The evidence**: times, ids and the quoted error or output.
3. **What would fix it**, and who must act: the platform, a phase agent's instructions, or a person.

Keep the cause and the fix apart. Say what you didn't check.
