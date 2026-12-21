# Configuration inventory: where phases, steps and phase agents are defined

Owner, 21 Dec 2026: before designing one declared model of the workflow, list every place that configures it today, what each holds, how it is produced, and where they overlap. This is that list. It changes no behaviour.

## The places

| # | What it decides | Where | Written by | Read by |
|---|---|---|---|---|
| 1 | The steps: each step's phase agent, gate stage, project.yaml block, deliverable, first tool | `lib/phases.mjs` (`PHASES`, `EXTRA_STEPS`) | hand | router, gate chain, phase hop, web API |
| 2 | The workflows: which steps a workflow runs, in what order, and its revisions | `lib/workflows.mjs` | hand | router, gate chain, decision notice |
| 3 | Each step's harness: core instructions, instruction fragments, skills, subagents, model, grade-refine loop, execution mechanism, standard responsibilities, formats | `harness/bindings.mjs`, layered `all` → workflow → step → workflow/step → organisation (`harness/organizations/`) | hand | `pnpm prepare:harness` |
| 4 | The components named in 3 | `harness/instructions/`, `harness/skills/`, `harness/subagents/`, `harness/profiles.mjs`, `harness/models.mjs`, `harness/routines.mjs` | hand | `pnpm prepare:harness` |
| 5 | The standard and what each step answers for | `harness/baseline.mjs`, `harness/standards/`, `harness/responsibilities.mjs`, `harness/domains.mjs`, `harness/formats/`, `harness/work-products.mjs` | hand | `pnpm prepare:harness` |
| 6 | Each step's resolved harness | `harness/resolved.json`, `harness/standards-resolved.md`, `generated/harness/<agent>.ts`, `agents/<agent>/agent/{instructions,skills,hooks,subagents}/` | generated from 3–5 | phase agents at build |
| 7 | A phase agent's model when no binding sets one | `agents/<agent>/agent/agent.ts` (environment settings such as `IMPLEMENTATION_AGENT_MODEL`) and `harness/models.mjs` default | hand + Vercel environment | phase agents at start |
| 8 | Which model platform serves calls | `lib/model-route.mjs` (`KARANT_MODEL_ROUTE`) | hand + Vercel environment | every model call |
| 9 | Which company knowledge a phase agent loads: its phase and its guidelines | `lib/skills/load-knowledge.mjs` (`LOAD_KNOWLEDGE`) | hand | `pnpm prepare:knowledge`, the load-knowledge skill |
| 10 | Who receives each knowledge entry, decision records included | the header of each file under `knowledge/` (`audience`, `phases`, `status`); folder rules in `scripts/knowledge-entries.mjs` | hand | `pnpm prepare:knowledge` |
| 11 | The packaged knowledge per phase agent | `agents/<agent>/agent/sandbox/workspace/knowledge/` (with `index.json`), `generated/company-knowledge/<phase>.mjs` | generated from 9–10 | phase agents (read on instruction), writer and verifier subagents (pasted in) |
| 12 | The corpus approval and source order | `knowledge/manifest.json` | hand | `pnpm verify:knowledge` |
| 13 | The project's workflow and organisation | platform database, project.yaml (`workflowDefinition`, `workflowRevision`) | Setup, people | harness hook at run start, router |
| 14 | Rules for platform agents | `CLAUDE.md`, `AGENTS.md`, `.claude/settings.json` hooks | hand | Claude Code at session start |
| 15 | The catalogue of phase agents and subagents | `generated/agent-catalog.mjs` | generated from 3, 6, 7 | Agent Playground |

## What this shows

- **A layered, single-source config already exists for the harness.** `harness/bindings.mjs` decides each step's instructions, skills, subagents, model and loop in one place, with layers by workflow, step and organisation, and everything a phase agent loads is generated from it (rows 3–6). This is the "one config file" the owner asked about, for that part.
- **Knowledge and decisions are outside it.** Which knowledge a phase agent gets is decided by two other hand-kept sources: the `LOAD_KNOWLEDGE` map (row 9) and the tags in each file's header (row 10). They match on phase ids, not on steps, so a decision cannot be bound to one step of one workflow the way a skill can, and `reviewer`, `change-control` and `uiux` borrow the `implementation` phase's knowledge.
- **The phase agent still has to choose to read.** Row 11: phase agents get their knowledge as files and an instruction to read them; only the writer and verifier subagents have it pasted in.
- **Platform decisions have no packaging at all.** Entries with `audience: platform` reach platform agents only if a CLAUDE.md line repeats them (row 14), so the decision file and its CLAUDE.md line are two copies kept by hand.
- **Models are set in three places.** A binding's `model` (row 3), the phase agent's environment setting (row 7), and the default in `harness/models.mjs`, in that precedence.
- **Steps and workflows are defined apart from the harness.** Rows 1–2 are read by the router and gates; row 3 by the harness build. Both key on the same step ids, so they agree by convention, not by a check.

## Consequence for the approved plan

Moving decisions to the database (owner, 21 Dec 2026) should bind each decision the way `harness/bindings.mjs` binds a skill: to `all`, a workflow, a step or a workflow/step, so the query that pushes decisions into a phase agent at run start uses the same layers as everything else. The parity test then compares that query's output with what rows 9–11 produce today.
