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

Each component is written once and reused by name. Which step gets which component is decided in one place, `harness/bindings.mjs`, so a step's harness changes without touching any other step.

## Folder structure

```text
harness/
  README.md                 this guide
  bindings.mjs              which step gets what (platform layers)
  profiles.mjs              named bundles of components
  models.mjs                model aliases: opus, sonnet, haiku
  organizations/<org>.mjs   an organisation's own layers (optional)
  instructions/<name>.md    CLAUDE.md fragments
  skills/<name>/SKILL.md    skills, with any supporting files beside SKILL.md
  subagents/<name>.md       subagents, in Claude Code's agent format
  resolved.json             generated: every step's harness, for review
generated/harness/<agent>.ts                generated: what the agent loads
agents/<agent>/agent/core.md                the step's own core instructions
agents/<agent>/agent/{instructions,skills,hooks}/harness.ts   generated loaders
agents/<agent>/agent/subagents/<name>/      generated: one folder per subagent the step may get
```

The component formats are Claude Code's, so a CLAUDE.md, a skill folder or an agent file from a Claude Code project can be copied in unchanged:

- **Instructions** are Markdown. Optional front matter (`description:`, `source:`) is for people; the agent gets the body.
- **Skills** are Agent Skills: `SKILL.md` with `description:` front matter, plus any supporting files.
- **Subagents** are Claude Code agent files: front matter `name`, `description`, `model` (`opus`, `sonnet`, `haiku`, `inherit`, or a gateway id), `tools` (Claude Code tool names: `Read, Write, Edit, Glob, Grep, Bash, WebFetch, WebSearch`), and `skills` (a list of skill names). The body is the subagent's instructions. A subagent gets exactly the tools it lists; every other file tool is switched off. It works in its lead's workspace, so files one writes the other reads. Tools that do not exist in a karant.ai sandbox (Figma, for example) are ignored.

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
| `model` | `{ id, reasoning }` for the step's agent. `id` is an alias from `models.mjs` or a gateway id; `reasoning` is `provider-default`, `none`, `minimal`, `low`, `medium`, `high` or `xhigh`. |
| `subagentModels` | `{ "<subagent>": { id, reasoning } }`, overriding the subagent's own `model`. |
| `loop` | `{ grader, graders, threshold, maxRounds }`. Unset fields default to 3 graders, threshold 8 and 3 rounds: karant.ai's iteration policy (`lib/intelligent-unit.mjs`). |
| `remove` | `{ profiles, instructions, skills, subagents }` to take away what an earlier layer added. Removing a profile removes everything it added. |

The agent's prompt is its core, then each instruction fragment in the order bound.

At run time the agent learns the project's workflow and organisation before its first model call: a hook reads the project id from the task message, looks the project up in the platform's database (organisation and workflow), and falls back to the message's `Workflow <key>.` when the database has no record. From then on, every model call of the session uses that variant.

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

// One organisation: Sonnet for its UI/UX builds, and no Haiku coder.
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

## What is registered

| Component | Kind | From |
|---|---|---|
| `slack-writing` | instructions | karant.ai, moved from `packages/iso-agent-shared` |
| `team-lead` | instructions | `uiux-workflow-experiments` `CLAUDE.md`, unchanged (Opus lead, Haiku and Sonnet coders) |
| `karant-team` | instructions | karant.ai: how the imported team setup runs inside a step |
| `self-contained-message` | skill | karant.ai, moved from `packages/iso-agent-shared` |
| `grade-refine-loop`, `web-app-grader` | skills | `uiux-workflow-experiments`, unchanged |
| step skills (`generate-srs`, `draft-tor`, ...) | skills | karant.ai, moved from each agent's `skills/` |
| `haiku-coder`, `sonnet-coder`, `code-grader`, `srs-grader` | subagents | `uiux-workflow-experiments`, unchanged |

The files imported from `uiux-workflow-experiments` match its commit `34cea9e`. To take a newer version, copy the file over and run `pnpm prepare:harness`; karant.ai-specific differences belong in `karant-team`, not in the imported files.
