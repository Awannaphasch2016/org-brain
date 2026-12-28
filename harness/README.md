# Agent harness registry

Each workflow step is run by one Eve agent. Its **harness** is everything that agent works with besides its tools:

| Component | What it is | Kept in |
|---|---|---|
| Instructions (CLAUDE.md) | Operating rules, added to the agent's system prompt | `harness/instructions/<name>.md` |
| Core instructions | The step agent's own identity and rules, first in its prompt | `agents/<agent>/agent/core.md` |
| Skills | Procedures the agent loads when a task needs one | `harness/skills/<name>/SKILL.md` |
| Subagents | Specialists the agent (or its grade-refine loop) delegates to | `harness/subagents/<name>.md` |
| Model and reasoning effort | Which model the step's agent and each subagent run on, and how hard they think | `harness/bindings.mjs`, `harness/models.mjs` |
| Grade-refine loop | Which grader scores the step's work, how many graders per round, the pass mark, the round budget | `harness/bindings.mjs` |
| Execution mechanism | How the step's team runs: as Eve agents, or in a Claude Code routine | `harness/bindings.mjs`, `harness/routines.mjs` |
| Standard and output formats | Which requirements of the company's standard the step answers for, and the content structure of the documents it writes | `harness/baseline.mjs`, `harness/standards/`, `harness/formats/`; see [Standards and output formats](#standards-and-output-formats) |

Each component is written once and reused by name. Which step gets which component is decided in one place, `harness/bindings.mjs`, so a step's harness changes without touching any other step.

## Folder structure

```text
harness/
  README.md                 this guide
  bindings.mjs              which step gets what (platform layers)
  profiles.mjs              named bundles of components
  models.mjs                model aliases (opus, sonnet, haiku, deepseek) and the default model
  routines.mjs              Claude Code routines a step's team can run in (claude-harness)
  baseline.mjs              the company's standard, and the workflows that claim it
  standards/<id>.mjs        a standard, as data: processes, activities, objectives, requirements
  work-products.mjs         the company's names for what a project produces
  responsibilities.mjs      what a step can answer for: the work products it produces
  domains.mjs               a step's context: the requirements it adds
  formats/<id>.mjs          an output format: a document's sections, and where each requirement is met
  organizations/<org>.mjs   an organisation's own layers (optional)
  instructions/<name>.md    CLAUDE.md fragments
  skills/<name>/SKILL.md    skills, with any supporting files beside SKILL.md
  subagents/<name>.md       subagents, in Claude Code's agent format
  resolved.json             generated: every step's harness, for review
  standards-resolved.md     generated: the standard and output formats as each step sees them
generated/harness/<agent>.ts                generated: what the agent loads
agents/<agent>/agent/core.md                the step's own core instructions
agents/<agent>/agent/{instructions,skills,hooks}/harness.ts   generated loaders
agents/<agent>/agent/subagents/<name>/      generated: one folder per subagent the step may get
```

The component formats are Claude Code's, so a CLAUDE.md, a skill folder or an agent file from a Claude Code project can be copied in unchanged:

- **Instructions** are Markdown. Optional front matter (`description:`, `source:`) is for people; the agent gets the body.
- **Skills** are Agent Skills: `SKILL.md` with `description:` front matter, plus any supporting files.
- **Subagents** are Claude Code agent files: front matter `name`, `description`, `model` (`opus`, `sonnet`, `haiku`, `inherit`, or a gateway id), `tools` (Claude Code tool names: `Read, Write, Edit, Glob, Grep, Bash, WebFetch, WebSearch`), and `skills` (a list of skill names). The body is the subagent's instructions. A subagent gets exactly the tools it lists; every other file tool is switched off. It works in its lead's workspace, so files one writes the other reads. Tools that do not exist in a karant.ai sandbox (Figma, for example) are ignored. The skills a subagent lists reach it as text at the end of its instructions (each skill's `SKILL.md`, not its other files): Eve refuses a skill on a subagent that shares its lead's sandbox, and the deployment fails if one has any.

## How a step's harness is resolved

The agent's step is its phase in `lib/phases.mjs` (`srs` is the Specification agent, `uiux` the UI/UX agent). An agent that is not a phase is a step named after itself (`reviewer`, `change-control`).

Layers apply in this order; each adds to, removes from, or replaces what came before:

1. `all` (every step)
2. `workflows["<workflow>"]` (every step of one workflow)
3. `steps["<step>"]` (one step, in any workflow)
4. `workflowSteps["<workflow>/<step>"]` (one step in one workflow)
5. then the same four from `harness/organizations/<org-key>.mjs`, for that organisation's projects

A layer can set:

| Key | Effect |
|---|---|
| `core` | An instruction fragment that **replaces** the step's core instructions. `"@step"` puts the step's own back. |
| `profiles` | Adds every component of each named profile. |
| `instructions`, `skills`, `subagents` | Adds components by name. |
| `model` | `{ id, reasoning }` for the step's agent. `id` is an alias from `models.mjs` or a gateway id; `reasoning` is `provider-default`, `none`, `minimal`, `low`, `medium`, `high` or `xhigh`. The `all` layer sets the `default` of `models.mjs` (owner, 2026-12-11: DeepSeek V4.1 Flash at high reasoning effort) for every step's agent and subagent. Where no layer leaves a model (the steps on a Claude Code routine set `model: null`), the step's Eve agent, if it runs, takes that default too, as do the fixed subagents (srs-writer, srs-verifier, architecture-writer, architecture-verifier, build-reviewer), unless an environment setting such as `SPECIFICATION_AGENT_MODEL` names another model. |
| `subagentModels` | `{ "<subagent>": { id, reasoning } }`, overriding the subagent's own `model`. |
| `loop` | `{ grader, graders, threshold, maxRounds }`. Unset fields default to 3 graders, threshold 8 and 3 rounds: karant.ai's iteration policy (`lib/intelligent-unit.mjs`). |
| `execution` | `{ mechanism, claudeHarness: { routine } }`: how the step's team runs. `mechanism` is `eve-agent` (the default) or `claude-harness`; `routine` names an entry in `routines.mjs`. Each key replaces the earlier value; `null` puts back the default. See [How a step's team runs](#how-a-steps-team-runs). |
| `remove` | `{ profiles, instructions, skills, subagents }` to take away what an earlier layer added. Removing a profile removes everything it added. |

The agent's prompt is its core, then each instruction fragment in the order bound.

At run time the agent learns the project's workflow and organisation before its first model call: a hook reads the project id from the task message, looks the project up in the platform's database (organisation and workflow), and uses the message's `Workflow <key>.` when the database has no record. From then on, every model call of the session uses that variant. Every message the router sends a session that is already running names the project and its workflow too, before the person's words, so a session that lost them (a production deployment can reset one) finds them again.

There is no default in place of a workflow nobody named (owner, 2026-12-10). The `"*"` entry of a table is the variant of the workflows that change nothing about the step, such as the ISO workflow's SRS; it is never used for a session that does not know its workflow. When an agent's variants differ and its session still does not know the project's workflow (and, once an organisation has a table of its own, its organisation), no step runs:

- **A step's session** (started by karant.ai with a task message): the hook stops the turn before the model runs, and the Slack thread is told that the step did not start, why, and that nothing was changed.
- **A Slack message the router hands to the agent itself** (a mention it does not route to a step's session): the turn runs with no step loaded, and the agent replies that it stopped, why, and that nothing was changed, or stays silent when the message was not meant for it. eve posts nothing for a cancelled turn in Slack, so stopping it there would leave the person with no answer. When the router has loaded the message's project, it names the project and its workflow in eve's guidance for the message, and the hook reads them there; it never reads a project or workflow from people's words, display names or edits.

The step tools stop the same way when the project's workflow is not recorded. An agent with one variant runs the same way in every workflow, so it never stops for this.

## Change a step's harness

1. Edit `harness/bindings.mjs` (or an organisation's file).
2. Run `pnpm prepare:harness`. It checks every name, resolves every step for every workflow and organisation, and writes the generated files.
3. Read the change in `harness/resolved.json`, then commit everything it wrote. `pnpm check` fails while a generated file is out of date.

Examples:

```js
// One step, one workflow: replace the core, add a team, a grader and a loop.
workflowSteps: {
  "uiux/srs": {
    core: "web-design-spec-lead",
    profiles: ["web-team"],
    skills: ["web-design-spec"],
    subagents: ["web-design-spec-grader"],
    model: { id: "opus", reasoning: "high" },
    loop: { grader: "web-design-spec-grader" },
    remove: { skills: ["elicit-requirements", "generate-srs", "map-tor-analysis"] },
  },
},

// Every step of every workflow: one more rule.
all: { profiles: ["phase-agent"], instructions: ["house-style"] },

// One organisation: Sonnet for its UI/UX designs, and no Haiku coder.
// harness/organizations/acme.mjs
export default { workflowSteps: { "uiux/uiux": { model: { id: "sonnet" }, remove: { subagents: ["haiku-coder"] } } } };
```

## Register a component

- **Instructions:** add `harness/instructions/<name>.md`, then name it in a layer's `instructions` (or `core`) or in a profile.
- **Skill:** add `harness/skills/<name>/SKILL.md` with a `description:`, then name it in `skills`.
- **Subagent:** add `harness/subagents/<name>.md` in Claude Code's format, then name it in `subagents`. Any skill it lists must be in `harness/skills/`. A new grader starts from `harness/skills/web-app-grader/grader-template.md`.
- **Profile:** add an entry to `profiles.mjs` with `instructions`, `skills` and `subagents`.

Names are lowercase letters, digits and hyphens. Run `pnpm prepare:harness` after each change.

## Update or remove a component

Edit the file in place: every step that uses it gets the new text at the next build. To stop a step using it, remove it from that step's layer (or add it to a later layer's `remove`). Delete the file only when no layer or profile names it; `pnpm prepare:harness` says which do.

## Configure a step: a checklist

1. Find the step's id (`lib/phases.mjs`) and decide where the change belongs: every workflow (`steps`), one workflow (`workflowSteps["<workflow>/<step>"]`), or one organisation (`harness/organizations/<org>.mjs`).
2. Pick or register the components (below). Prefer a profile when several steps need the same set.
3. Set the model and reasoning effort for the step's agent (`model`) and, where a subagent needs another, `subagentModels`.
4. If the step's work is graded, set `loop: { grader }`, and make sure the step's run calls the loop (next section).
5. Run `pnpm prepare:harness`, read the step's variant in `harness/resolved.json`, and run `pnpm test`.

## The grade-refine loop in a step's run

`loop` says which grader scores the step and how; the step's own workflow tool runs the loop. Every graded step uses the same code:

- `lib/grade-refine-loop.mjs`: the rules no agent may bend. Each round, the configured number of graders score the same version in parallel and never see each other; a metric's score is the median; two not-applicable marks leave a metric out; a round needs two usable verdicts; the loop stops when every median reaches the threshold or the round cap is reached; the version with the highest total is kept (the earliest on a tie). It writes the report with every round's scores (`progressTable`, `roundLines`).
- `lib/graded-run.ts`: the durable run steps around it. Start the run on the step's branch (or its open pull request for a revision), commit the version each round grades, put the approved inputs back before grading, keep the best version, and open the pull request with the grading record and the gate card.
- `lib/graded-step.mjs`: which files each graded step commits (`GRADED_STEPS`), its inputs, its branch prefix, and its grading record.

The two graded steps today:

| Step (workflow) | Tool | Author | Grader (metrics) | Inputs kept as approved |
|---|---|---|---|---|
| SRS (`uiux`) | `run_web_design_spec_loop` (specification agent) | a copy of the step's agent | `web-design-spec-grader` (10) | `docs/brief.md` |
| UI/UX design (`uiux`) | `run_uiux_build` (uiux agent) | a copy of the step's agent | `figma-design-grader` (8) | `docs/brief.md`, `docs/srs.md` |

`uiux` is UI/UX v2 (Eve). UI/UX v1 (`uiux-v1`) has no graded step: the designer routine draws the screens in Figma from the brief (`lib/design-runs.mjs`). In v2, once the screens are kept, the same routine imports them into Figma unchanged (a design run of kind `import`), and the approval card carries the Figma link.

The author is a copy of the step's agent (`ctx.agent("agent")`), so it runs with the same harness: the same instructions, skills, coders, model and effort. The grader is a subagent the model cannot call (`tool: false`): only the loop calls it, so its rules always hold. The run's tool is hidden from copies and subagents and refuses to start inside one.

A new graded step needs: a grader in `harness/subagents/` with a `METRICS` section; an entry in `GRADED_STEPS`; a workflow tool that runs the loop through `runStep` with the `lib/graded-run.ts` steps (copy one of the two tools above); and `loop: { grader }` in its binding.

## How a step's team runs

The harness says **what** the team is: its instructions, skills, subagents, models and loop. `execution` says **how** it runs (owner, 2026-12-09; the design is in `docs/agent-architecture/subagent-execution.md`):

| Mechanism | Who runs the loop | Each subagent | Built for |
|---|---|---|---|
| `eve-agent` (default) | the step's Eve workflow tool (`lib/grade-refine-loop.mjs`) | an Eve agent in a session of its own | every step |
| `claude-harness` | a Claude Code routine from `routines.mjs`, with Karant checking its report | a Claude Code subagent, from the same `harness/` files | `tor`, `project-plan`, `planning`, and `closure` in the ISO workflow (routine `step-runner`) |

```js
// harness/bindings.mjs: every step runs as Eve agents unless a later layer says otherwise.
all: { profiles: ["phase-agent"], execution: { mechanism: "eve-agent" } },
```

- Both mechanisms take the same **run request** and return the same loop outcome (`lib/step-execution.mjs`). The step's code before and after the loop does not change with the mechanism: branch, commits, grading record, pull request, gate card.
- `pnpm prepare:harness` fails when a step names a mechanism its run is not built for (`MECHANISM_STEPS` in `lib/harness.mjs`), when `claude-harness` names no routine, or when the routine is not in `routines.mjs`. The step's run also stops before it starts if it reaches one (`mechanismUnavailable`).
- Each run writes one **run record** to the log, a JSON line with `"event": "karant.step-run"`: the mechanism, the harness fingerprint, each round's total, the kept round, why it stopped, failures in shared codes, start and end times. The fields are the same for every mechanism, so runs can be compared.
- Each model call through the OpenRouter route also leaves a **usage record** (`lib/model-usage.mjs`, issue #453): the calling agent (from eve's `x-title` header), the model, input, output and cached tokens, OpenRouter's reported cost, duration and status. It is logged as a JSON line with `"event": "karant.model-call"` and kept in the platform database's `model_calls` table; `modelCallSummary` in `lib/platform-store.mjs` sums it per agent and model. Each record also names the project, workflow and organisation of the session that made the call (from the harness scope, `setCallScope` in `lib/harness-runtime.ts`), its architecture (`v2-eve`, or `v1-claude-routine` for a step-runner run with its `step_run_id`) and whether its cost is `measured` or `estimated` (issue #465). `costReport({ since, until })` returns the cost dashboard's figures: per run (one project, with the person who started it and its status: complete once Closure is approved, abandoned after 7 days without activity, else in progress), per step (with the gate's Revise count as extra attempts), per person, per-architecture statistics over complete runs only, and the date of the first recorded call. eve gives a subagent's session no harness scope (each subagent names its agent: `harnessSubagent`, or `routedModel(id, { subagent, parent })` for the fixed ones), so a subagent's call takes its parent agent's project when that agent's calls of the last hour name exactly one project; `attributed_by` records `session`, `parent` or nothing. Recording never fails a call. Calls through AI Gateway are not recorded.
- Each variant in `resolved.json` has a **fingerprint**: a hash of its team (core, instructions, skills, subagents, models, loop) and the text of every file it loads, including its subagents' skills. It leaves out `execution`, so both arms of an A/B comparison have the same fingerprint when they ran the same team.
- `routines.mjs` names a routine and the prefix of its settings (`<env>_TASK`, `<env>_TOKEN`), never their values. The owner sets the values in Vercel.

## Standards and output formats

The owner's rule (2026-12-09): the standard the company works to, and the content structure of each document, are configuration. No agent names a standard or restates its requirements.

| Part | What it is | Kept in |
|---|---|---|
| Standard | Written once: processes, activities, objectives and numbered requirements. Each requirement is a **process** requirement (how the work is done) or an **output** requirement (what a work product contains), governs one company work product, and cites where it comes from, in the company's own words | `harness/standards/<id>.mjs` |
| Baseline | The standard the company works to, and the workflows that claim it | `harness/baseline.mjs` |
| Work product | The company's names for what a project produces. A standard maps its own work products onto them | `harness/work-products.mjs` |
| Responsibility | What a step can answer for: the work products it produces | `harness/responsibilities.mjs` |
| Domain | A step's context, with the requirements it adds | `harness/domains.mjs` |
| Output format | A document's content structure: its sections, and the sections that meet each output requirement | `harness/formats/<id>.mjs` |

A step gets them through four more keys in `bindings.mjs`, layered like the others:

```js
steps: {
  srs: { responsibilities: ["requirements-specification"], formats: ["iso-srs"], requirementsTo: ["agent", "grader"] },
},
workflowSteps: {
  "uiux/srs": { domain: "web-app", formats: ["web-design-spec"] },
},
```

- `responsibilities` add up across layers; `remove: { responsibilities }` takes one away.
- `domain` replaces the one before it; `null` clears it.
- `formats` lay out the work products each one covers, over what an earlier layer set for those work products; `null` clears them all.
- `requirementsTo` says who is told the step's requirements, and replaces the one before it; `null`: no one. See "Telling a step its requirements" below.

The step then answers for every requirement of the baseline standard, and of its domain, that governs a work product it produces. `pnpm prepare:harness` writes `harness/standards-resolved.md`: the coverage of each workflow, what each step answers for, every requirement, each format with the requirements its sections meet, and what each step is told. The first three keys leave the step's team as it is.

`pnpm prepare:harness`, and so `pnpm check`, fails when:

- a name is unknown, a requirement is malformed, or a format places a requirement in a section it does not have;
- a workflow that claims the baseline has a requirement that no step answers for, or an output requirement that its step's format has no section for. Only an owner decision takes a requirement out: `claims.<workflow>.tailoring["<id>"] = { decision: "CD-nnn", reason }`, with the decision in `knowledge/decisions/`.

Only the ISO workflow claims the baseline. The other workflows are reported, not enforced (owner, 2026-12-09).

**Replace the standard.** Add its file to `harness/standards/`, change `standard` in `baseline.mjs`, run `pnpm prepare:harness`, and close each gap it lists: give the work product to a step, add the requirement's sections to a format's `meets`, or tailor it out by decision.

**Change a document's content structure.** Edit its format's `sections` and `meets`, or add a format and name it in the step's `formats`. The format's `source` is the file that teaches the agent the layout; keep the two in step (`tests/standards.test.mjs` checks both formats here against theirs).

### Telling a step its requirements

A step whose `requirementsTo` names someone is told the requirements it answers for, **but only once the baseline standard's `status` is `"approved"`**. While it is `"draft"`, no agent is told any of it, and `pnpm prepare:harness` writes the same agent files as without the key (owner, 2026-12-09: draft wording never reaches an agent). A domain still in `draft` is left out the same way, even under an approved standard.

| Recipient | What it gets | Where |
|---|---|---|
| `agent` | The step's brief: what it answers for, how it works, and the section of its document that meets each output requirement | The end of the step agent's instructions (`lib/harness-runtime.ts`), and so of every copy of it the step's run starts, such as the UI/UX specification's author |
| `agent` | Its documents' requirements: each output requirement a grader checks, with its sections | The task of a writer the step's run starts: the ISO SRS's `srs-writer`, through `run_srs_unit` |
| `grader` | Its documents' requirements, to check: one it does not meet is a required revision, named by its id | The ISO SRS's `srs-verifier` (`run_srs_unit`), and the UI/UX specification's graders (`run_web_design_spec_loop`) |

`lib/standards.mjs` writes both texts (`stepBrief`, `documentBrief`), and `harness/standards-resolved.md` shows them for each step that names someone. Once the standard is approved, `pnpm prepare:harness` puts them in the step's harness variants, so the agent files and the step's harness fingerprints change, and a pull request shows the change. Only the SRS step's runs pass a grader its requirements so far (`RECIPIENT_STEPS` in `lib/standards.mjs`). `"grader"` on any other step fails the check, so nothing is told to no one. In the ISO SRS unit the verifier also reads the writer's task, so it sees the requirements whenever the writer does.

**Turn it on.** Set `status: "approved"` in the standard's file (and in a domain's entry in `domains.mjs` for its requirements), run `pnpm prepare:harness`, and commit what it writes.

**Status.** The ISO/IEC 29110 Basic profile in `harness/standards/iso-29110-basic.mjs` is a starting structure built from public summaries, marked `draft`, and every clause it cites is still to be checked. The SRS step names `agent` and `grader`, so its agent and graders are told its requirements once the owner marks the standard approved (owner, 2026-12-09). Other steps follow one by one.

## Check that an agent loads its configuration

- `harness/resolved.json` lists every step's variants and which workflow and organisation get which.
- `tests/harness.test.mjs` checks the registry, the generated files, and that every agent loads its core, instructions, skills and model through the harness.
- `tests/uiux-workflow-steps.test.mjs` checks the UI/UX workflow's two steps: their variants, that both reuse the same team components and loop, that the lead can call the coders and only the loop calls the grader, and the loop's stop rules.
- `tests/standards.test.mjs` checks the standards configuration: the ISO/IEC 29110 structure, the ISO workflow's coverage, that replacing the standard or a document's format is configuration only, the layering, tailoring by decision, that each format matches the layout its agent learns, that no step's team changes, and who is told a step's requirements: no one while the standard is a draft (every agent file the same, byte for byte), and once it is approved, the SRS step's agent, writer and graders, with no other agent changed.
- `tests/step-execution.test.mjs` checks the run request, that a mechanism a step's run is not built for never starts, the shared failure codes, the run record, and that both graded steps run their loop through `runStep`.
- At run time, the step's first message names the project and the workflow (`Project <id>. Workflow <key>.`, `lib/phase-hop.mjs`); the hook in `agents/<agent>/agent/hooks/harness.ts` picks the variant from it.

## What is registered

| Component | Kind | From |
|---|---|---|
| `slack-writing` | instructions | karant.ai, moved from `packages/iso-agent-shared` |
| `team-lead` | instructions | `uiux-workflow-experiments` `CLAUDE.md`, unchanged (Opus lead, Haiku and Sonnet coders) |
| `karant-team` | instructions | karant.ai: how the imported team setup runs inside a step |
| `web-design-spec-lead` | instructions (a core) | karant.ai: the Specification agent's core in the UI/UX workflow |
| `self-contained-message` | skill | karant.ai, moved from `packages/iso-agent-shared` |
| `grade-refine-loop`, `web-app-grader` | skills | `uiux-workflow-experiments`; the round cap set to karant.ai's (`LOOP_DEFAULTS`, checked by `scripts/check-derivatives.mjs`) |
| `web-design-spec` | skill | karant.ai: the web design specification's structure and rules |
| step skills (`generate-srs`, `draft-tor`, ...) | skills | karant.ai, moved from each agent's `skills/` |
| `haiku-coder`, `sonnet-coder`, `code-grader`, `srs-grader` | subagents | `uiux-workflow-experiments`, unchanged |
| `web-design-spec-grader` | subagent | karant.ai, in the `web-app-grader` grader format: ten metrics for a web design specification |
| `figma-design-grader` | subagent | karant.ai, in the `web-app-grader` grader format: eight metrics for screens designed to be imported into Figma |
| `phase-agent`, `web-team` | profiles | `harness/profiles.mjs` |

Who gets what:

| Step | Every workflow | UI/UX v2 (`uiux`) |
|---|---|---|
| Every phase agent | `phase-agent` (Slack writing rules, self-contained message) | the same |
| SRS (specification) | its own core and the ISO SRS skills | core `web-design-spec-lead`, `web-team`, `web-design-spec`, `web-design-spec-grader`; DeepSeek at high effort (the default of every step) |
| UI/UX design (uiux) | `web-team`, `figma-design-grader`; DeepSeek at high effort | the same (the step exists only in this workflow; UI/UX v1 runs no Eve agent for it: the designer routine draws in Figma) |

The files imported from `uiux-workflow-experiments` match its commit `34cea9e`. To take a newer version, copy the file over and run `pnpm prepare:harness`; karant.ai-specific differences belong in `karant-team`, not in the imported files.
