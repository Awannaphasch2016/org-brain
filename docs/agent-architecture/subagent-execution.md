# How a step's team runs: Eve agents or a Claude Code routine

The owner asked on 2026-12-09 for each workflow step to choose how its team of agents runs:

- **`eve-agent`**: Karant's Eve workflow runs the step's loop, and each subagent is an Eve agent in a session of its own.
- **`claude-harness`**: a Claude Code routine runs the lead and its subagents natively. The "Karant designer" routine is kept as it is.

The owner also asked that the two be compared in A/B experiments on quality, time, tokens and cost, iterations, and reliability.

This page is the design. **Phase 1 is built**: the setting, the shared contract, and both graded steps running through it, with `eve-agent` everywhere, so behaviour does not change. Phases 2 to 4 are proposed and not built. Statements about Eve cite its documentation in `node_modules/eve/docs/` (version `1.0.0-rc.7`) or the spikes in [section 8](#8-spike-results-2026-12-09).

## 1. The idea in short

Each graded step is split into **what** and **how**:

- **What** the step asks for is the same for every mechanism. It covers the task, the approved inputs, the team and the loop's rule. The team is the lead's instructions and skills, plus the subagent definitions. The rule is three graders, every metric's median at 8 or more, at most three rounds, and the best round kept. All of it lives in `harness/` and `lib/grade-refine-loop.mjs`.
- **How** the team runs is one setting per step, `execution.mechanism`, set in `harness/bindings.mjs` like any other part of the step's harness.

Both mechanisms take the same **run request** and return the same loop outcome. The step's code before and after the loop does not depend on the mechanism: the branch, the commits, the grading record, the pull request and the gate card. Every run leaves one **run record** with the same fields, which is what an A/B comparison reads.

```mermaid
flowchart LR
  CFG["harness/bindings.mjs<br/>team and loop rule<br/>execution.mechanism"]

  subgraph STEP["The step's workflow tool in Karant"]
    direction TB
    P["prepare, start the run branch"]
    Q["build the run request<br/>lib/step-execution.mjs"]
    X{"runStep: the executor<br/>for the mechanism"}
    O["loop outcome: rounds, scores,<br/>kept round, why it stopped"]
    F["grading record, pull request, gate card"]
    P --> Q --> X
    O --> F
  end

  subgraph EVE["eve-agent (built)"]
    direction TB
    L["runGradeRefineLoop"]
    A["author: a copy of the step's agent"]
    G["graders: Eve subagents,<br/>a session each"]
    L --> A
    L --> G
  end

  subgraph CLA["claude-harness (phase 3)"]
    direction TB
    R["start the routine,<br/>wait for its report"]
    C["Claude Code session:<br/>lead and grader subagents"]
    V["Karant checks the reported scores"]
    R --> C --> V
  end

  CFG --> Q
  CFG --> X
  X -->|"eve-agent"| L
  X -->|"claude-harness"| R
  L --> O
  V --> O
  O --> RR[("run record<br/>karant.step-run")]
```

## 2. What phase 1 builds

| Part | Where | What it does |
|---|---|---|
| The setting | `harness/bindings.mjs`, `lib/harness.mjs` | `execution: { mechanism, claudeHarness: { routine } }` merges through the same layers as the rest of the harness. `all` sets `eve-agent`. |
| Routines | `harness/routines.mjs` | Names each routine a step's team can run in, the connectors it needs, and the prefix of its settings (`KARANT_DESIGNER` for `KARANT_DESIGNER_TASK` and `KARANT_DESIGNER_TOKEN`). Values are never kept here. |
| Checks | `pnpm prepare:harness` | The build fails for an unknown mechanism, for `claude-harness` without a routine or with a routine not in `routines.mjs`, and for a mechanism no step's run is built for yet (`MECHANISM_STEPS`: `claude-harness` is built for the TOR, the project plan, the feature-issue plan and closure, which the step runner does: [iso-step-runner.md](iso-step-runner.md)). |
| Fingerprint | `scripts/prepare-harness.mjs`, `harness/resolved.json` | Each variant gets `fingerprint: "sha256:…"`, a hash of its team and the text of every file it loads. It leaves out the mechanism, so both arms of a comparison share it when they ran the same team. |
| The contract | `lib/step-execution.mjs` | `stepRunRequest`, `runStep`, `mechanismUnavailable`, `loopFailures`, `stepRunRecord`, `endRecord`. It uses no Node.js built-ins, so a workflow body can import it. |
| The two graded steps | `run_web_design_spec_loop.ts`, `run_uiux_build.ts` | Their grade-refine loop now runs as the `eve-agent` executor of `runStep`. `prepare` stops the run before it starts if the step's harness names a mechanism the tool is not built for. |
| The run record | `lib/graded-run.ts` `recordStepRun` | One JSON line per run in the log, written by a workflow step that stamps the end time. |

**What does not change.** Every step resolves to `eve-agent`. The loop runs exactly as before, with the same graders, messages, commits and tool results. The only new output at run time is one log line per run.

**Phase 1 limits:**

- Only the grade-refine loop goes through `runStep`. The first version, and a revision the approver requested, are still written by the step's code before the loop. Phase 3 moves them behind the executor, because a routine writes its own first version.
- The run record goes to the log only. A store for comparisons comes with phase 4.
- The run record's `usage` is `null`. [Section 8](#8-spike-results-2026-12-09) shows where Eve records it, and phase 2 attaches it.

## 3. The run request

`stepRunRequest(...)` builds it. It is plain data, so a workflow step can record it and a routine can be sent it.

| Field | Meaning |
|---|---|
| `projectId`, `workflow`, `organization`, `step` | Which project and step, and the scope its harness was resolved for. |
| `kind`, `revisionReason` | `first`, or `revision` with the approver's reason. |
| `execution` | `{ mechanism, claudeHarness }` from the step's harness. |
| `team` | `core`, `instructions`, `skills`, `subagents`, `grader`, `model`, `subagentModels`: names from `harness/`, never copies of the text. |
| `loop` | `graders`, `threshold`, `maxRounds`. |
| `artifact` | `files`, `folders`, `document`: what the team writes (`GRADED_STEPS` in `lib/graded-step.mjs`). |
| `inputs` | The approved inputs as `{ path, ref }`, read at the commit they were approved at. |
| `branch` | `{ base, run }`: where each round's version is committed. |
| `harnessFingerprint` | Which definitions the team runs with. |

## 4. The run record

`stepRunRecord(...)` then `endRecord(...)` build it. The fields are the same whichever mechanism ran the step.

| Field | Meaning |
|---|---|
| `event` | Always `karant.step-run`, so the log can be searched. |
| `project`, `workflow`, `organization`, `step`, `kind`, `branch` | From the request. |
| `base`, `inputs` | What the run was given: the branch its own branch was made from, and each approved input as `{ path, ref }`, the commit it was read at. |
| `mechanism`, `harnessFingerprint` | What ran, and with which definitions. |
| `status` | `passed`, `below-threshold` or `failed`. |
| `rounds` | For each round: `round`, `snapshot` (the commit graded), `judged`, `total`, `passed`. |
| `keptRound`, `stop` | The round kept, and why the loop stopped. |
| `failures` | Each `{ code, round, detail }`, in the shared codes below. |
| `startedAt`, `endedAt`, `durationMs` | On Karant's clock, from the run's start to the end of the team's run. |
| `usage` | `{ inputTokens, outputTokens, costUsd }`, or `null` until a mechanism reports it. |

Failure codes, the same for every mechanism:

| Code | When |
|---|---|
| `mechanism-unavailable` | The step's run is not built for the mechanism its harness names. |
| `start-failed` | The mechanism did not start, such as a routine that was not accepted. |
| `stalled` | No sign of progress within the time allowed. |
| `grader-failed` | A grader returned no usable verdict. |
| `round-unjudged` | A round had too few usable verdicts to judge. |
| `report-invalid` | A mechanism's report disagrees with the loop's rule. |
| `timeout` | The run went past its time limit. |

## 5. The Eve agent mechanism

**Today.** The step's workflow tool runs the loop in code (`runGradeRefineLoop`):

1. It commits each round's version on the run branch.
2. It opens three grader sessions in parallel with `ctx.agent("<grader>")`. Each returns a typed verdict (`outputSchema`).
3. It takes each metric's median, decides whether to stop, and sends the merged findings to the author.

The author is a copy of the step's agent on the step's sandbox. Each grader shares its lead's sandbox (`defineParentSandbox()`), so Eve allows it no skill folder of its own: its skills reach it as text in its instructions.

**Phase 2: a sandbox for each grader.**

- Each grader gets its own sandbox (`defineSandbox`). It holds the grader's skill folders with their supporting files, and only the knowledge files its message names, as workspace seeds.
- A grader tool, `load_artifact`, writes the round's commit into that sandbox. It runs in Karant's app runtime, so no GitHub token enters the sandbox, and the sandbox can deny all network access.
- The helpers that write code (`haiku-coder`, `sonnet-coder`) stay on the author's sandbox. That is closest to Claude Code's default, a shared folder, and their work needs no hand-back.

Spike S1 ([section 8](#8-spike-results-2026-12-09)) shows that Eve accepts this setup and that each grader is isolated.

## 6. The Claude harness mechanism

The designer routine and its routes stay as they are (`lib/design-runs.mjs`, `agents/specification/agent/channels/design.ts`). Phase 3 fits a routine to the same contract:

1. The step's workflow tool starts the routine and waits for its report on an Eve hook (`createHook` from `eve/workflow`). A waiting hook holds no compute.
2. The routine's inputs route returns the run request.
3. The routine's lead runs the loop natively. Each round, it starts the grader subagents in parallel, takes the medians, revises, and stops by the same rule. It reports progress after each round and, at the end, every round's version and scores.
4. Karant recomputes the medians, the pass, the cap and the kept round with the same functions it uses for Eve. A report that disagrees is recorded as `report-invalid`. Karant, not the routine, decides that the run is complete.
5. Karant commits each reported version on the run branch, then finishes exactly as for Eve.

**How the team reaches the routine.** The generator writes a `.claude/` folder from `harness/`: agents, skills, and a short `CLAUDE.md` for the runner. That folder goes to a small repository attached to the routine. Attaching `org-brain` itself would load this repository's coding rules into the routine. The folder carries the fingerprint. The routine reports the fingerprint it loaded, and a mismatch is recorded.

**Routines.** "Karant designer" stays for the Figma design step. Other steps would use a new generic routine, "Karant step runner", which the owner creates and approves. The owner also sets its two values in Vercel.

## 7. A/B experiments (phase 4)

- **Paired design (recommended for the pilot).** The same task runs on both mechanisms, from the same inputs at the same commit, each on its own branch. The configured primary goes to the gate. The other run is recorded only, so the gate does not change.
- **Held equal:** the task, the inputs, the team definitions (checked by the fingerprint), the model and effort for each role, and the loop's rule.
- **Measured:**

| Metric | How |
|---|---|
| Quality | A referee panel, the same graders in fresh sessions, grades each arm's kept version without knowing which arm made it. The gate's outcome is recorded beside it. |
| Scores in the loop | The run record's rounds. A routine's scores are its own report, rechecked by Karant. |
| Time | `durationMs` on Karant's clock. For a routine, this includes its start-up. |
| Tokens and cost | Eve: the usage Eve records for the run ([section 8](#8-spike-results-2026-12-09)). A routine runs on the owner's Claude plan, and Karant cannot read its usage **(assumed; spike S3 checks it)**. |
| Iterations | Rounds until the stop, and the stop reason. |
| Reliability | The failure codes, restarts and timeouts. |

## 8. Spike results (2026-12-09)

Both spikes ran in this container with a throwaway Eve app (`1.0.0-rc.7`): a lead, a workflow tool, and a declared grader. Locally, Eve's default sandbox is `just-bash`, an in-process shell. Its timings say nothing about Vercel Sandbox.

**S1: graders in their own sandboxes.**

| Check | Result |
|---|---|
| Build as on Vercel (`VERCEL=1`, the check in `scripts/build-agents.mjs`): a grader with its own sandbox, a skill folder with a supporting file, and workspace seeds | Passed. Eve reached both sandbox templates and stopped only for the missing Vercel token. |
| Control: the same grader with `defineParentSandbox()` | Failed: `selects parent.sandbox but has managed workspace resources`. This is the class of error that failed the Vercel build of pull request #392. |
| Three graders in parallel, then a fourth, each writing a marker file | Each grader saw only its own marker. The lead's sandbox held none. |
| What each grader's sandbox held | The seeded `knowledge/rubric.md` under `/workspace`. The skill folder at `$HOME/.agents/skills/grading-method/`, with `SKILL.md` and its `checklist.md`. The skill was also listed in the grader's system prompt. |
| Typed results | All four returned `completed` with data matching `outputSchema`. |
| Time (local only) | Three graders in parallel: 1.5 s end to end. One grader alone: 0.5 s. Not representative of Vercel Sandbox. |

**S2: whether the step session's usage includes its graders.**

- Eve recorded the graders' spend on the parent session as **one** `usage.recorded` event for the workflow tool's call (`owner: { callId }`), not one per grader.
- With test models reporting fixed counts, that event held exactly the four graders' combined tokens: 800 input and 40 output.
- With a real model (`anthropic/claude-haiku-5.5` through AI Gateway), three graders asked for a one-field answer came to one event of 11,886 input tokens, 147 output tokens and `costUsd` 0.00155895. That is about 4,000 input tokens per grader, nearly all of it Eve's own prompt and tool definitions rather than the task.
- So the whole team's spend, with cost, is on the step session. It is recorded when the run tool's call ends, after the tool has returned. To fill the run record's `usage`, phase 2 reads that event by the call's id. Reading it from a session hook is the approach to check first.

**Not yet measured:**

- How long an own-sandbox grader takes to start on Vercel Sandbox from a prepared snapshot. That needs a deployed preview.
- S3: whether a routine with an attached repository loads `.claude/agents` and preloaded skills, and whether it can report usage. This needs the owner's routine.
- S4: whether an Eve MCP connection to Figma, signed in as the owner through Vercel Connect, can draw. This needs the owner's sign-in.

## 9. Plan

| Phase | Work | Changes behaviour? |
|---|---|---|
| 0. Spikes | S1 and S2 done ([section 8](#8-spike-results-2026-12-09)). S3 and S4 need the owner. | No |
| 1. Contract and setting | Built: [section 2](#2-what-phase-1-builds). | No: one log line per run |
| 2. Eve own sandboxes | The generator writes own-sandbox graders with skill folders and seeds; `load_artifact`; usage in the run record; Vercel start-up measured on a preview. | Graders move to their own sandboxes |
| 3. Claude harness | Step runs (the design runs, generalised); the `.claude/` bundle; the report check; the hook wait; the "Karant step runner" routine. `MECHANISM_STEPS` then lists the steps it is built for. | A new option only |
| 4. Experiments | Paired runs, the referee panel, a store for run records, and a comparison in the grading record. | Only where configured |

Pilot step (recommended): the web design specification, the SRS step of the UI/UX workflow. Both arms can be built without new outside access, and its artifact is one file in git. The Figma design step follows once S4 shows that an Eve author can draw in Figma.

## 10. Decisions

The owner accepted each recommendation on 2026-12-09 ("accept all").

| Decision | Options | Decided |
|---|---|---|
| Helpers' sandbox | **Shared** with the author: closest to Claude Code's default, and works today. **Own**: needs a hand-back of their code. | Shared for helpers, own for graders |
| Pilot step | **Web design specification**: both arms can be built now. **Figma design**: its Eve arm waits for S4. | Specification first |
| Experiment design | **Paired**: fair with few projects, but two runs per task. **Split** by project: cheaper, but needs many projects. | Paired for the pilot |
| Routine for other steps | A new generic **"Karant step runner"**, or a wider designer prompt. | New routine, which the owner creates and approves |
