# The WeWebPlus organizational brain (proposal)

Status: proposal, 2026-11-30. Nothing here is approved yet. Open decisions for the owner are at the end. The classified inventory is `inventory.md`. The work packages are `work-packages.md`.

## Purpose

One repository is one company, WeWebPlus. Every project under `projects/` belongs to it. The organizational brain holds what the company already knows and has already decided, so an agent on a new project starts from that and does not ask the owner again.

Most of it already exists, spread over the wrong places:

| What | Where it is today | Problem |
| --- | --- | --- |
| Document structures, rubrics, precedence | `knowledge/guidelines/` | The right home, but the manifest describes only "the specification agent", and every agent gets every file. |
| Company defaults (Vercel, Node 24, demo identities) | `DEFAULTS_CATALOGUE` in `lib/open-items.mjs` | Knowledge kept as code. Changing a default needs a code change. |
| Owner decisions D-1 to D-5 | `docs/improvement-plan.md` | A plan, not a register. Nothing says which earlier decision each one replaced. |
| Mandatory rules (gates, secrets, never merge) | `CLAUDE.md`, `AGENTS.md`, `README.md`, guideline bullets, code | No single list, and no record of which rules code enforces and which are prompt text only. |
| Lessons learned | `projects/<id>/findings.md`, closure reports | Raw and per project. Agents of the next project never read them. |
| Shared skills | 10 copies of `load-knowledge`, each different | Copy and edit. Identical tools copied 10 to 12 times. |
| Design system | nowhere | Not started. |

## Four classes

Every entry in the brain belongs to exactly one class. The class decides who may change it and whether a project can override it.

| Class | Meaning | Can a project override it? | Who changes it |
| --- | --- | --- | --- |
| Standard | A rule every project and every agent follows. | No. A conflict is escalated to the owner. | The owner, through a reviewed pull request. |
| Default | The usual answer to a question every project must answer. It is a proposal until a person confirms it for that project. | Yes, through the project's open-items register, with `decided-by`. | The owner, through a reviewed pull request. |
| Project knowledge | What one project's TOR, plan, decisions and documents say. | It is the project. | The phase agents and the gates. It stays in `projects/<id>/`. |
| Shared resource | Skills, rubrics, templates, reference sources, design systems, the Intelligent Unit loop. Things agents use, not rules. | A project chooses among them. It does not edit them. | The owner, through a reviewed pull request. |

Two more record types support the classes:

- **Company decision** (`CD-nnn`): a dated owner decision that creates or changes a standard or a default, with what it supersedes. D-1 to D-5 become the first entries.
- **Lesson** (`L-nnn`): a pattern distilled from one or more findings. A lesson is advice. It binds only after the owner promotes it into a standard or a default by a decision.

Two audiences read the brain:

- **Delivery**: the phase agents that run a WeWebPlus project (TOR to closure). Packaged into their sandboxes.
- **Platform**: the coding agents that build ISO Workflows itself. Read from the repository and never packaged into a project agent.

## Precedence

Today `precedence-and-conflicts.md` has four levels: frozen TOR, approved project decisions, approved reusable guidelines, model suggestions. The proposal separates rules about how work is done from the content of a project:

1. **Standards** decide how work is done: gates, evidence, document structure, security. A project cannot waive one. If a TOR or a person's answer conflicts with a standard, the agent records a conflict and escalates it. It does not pick a side (open decision OD-1).
2. For the content of a project:
   1. the frozen project TOR
   2. approved project decisions, including a confirmed or overridden default
   3. company defaults, as proposals
   4. lessons and reference patterns, as advice the agent cites
   5. model suggestions

Two existing rules stay: a project answer is never promoted into company knowledge by an agent, and agents never approve their own knowledge changes.

## Proposed layout

Evolve `knowledge/` rather than add a second tree. It already has approval, immutability checks, and packaging into every agent's sandbox.

```
knowledge/
  company.yaml          name, owner, gate approver, allowed channel and users
  manifest.json         sources and the 9 Nov approval record (kept as history)
  index.json            generated from front matter; never edited by hand
  standards/            mandatory rules, one file per area
  guidelines/           document structures and rubrics (unchanged; class: standard)
  defaults/             defaults.yaml, the catalogue of questions and proposed answers
  decisions/            CD-001.md, ...
  lessons/              L-001.md, ... each citing its findings
  design-systems/       catalogue.yaml and one folder per approved system
  skills/               shared skill sources, packaged into each agent that needs them
  sources/              immutable reference snapshots (unchanged)
  engineering/          platform audience: how ISO Workflows itself is built
```

Every new entry starts with front matter:

```yaml
---
id: STD-GOV-001
class: standard            # standard | default | decision | lesson | design-system | skill
status: approved           # proposed | approved | superseded
audience: delivery         # delivery | platform
phases: [all]              # which phase agents load it
enforcedBy: lib/gate-actions.mjs   # a code path with a test, or "prompt", or "none"
sources: [F-009, CD-004]
supersedes: null
---
```

`index.json` is generated by `pnpm prepare:knowledge`, so parallel branches add files in their own folders and never edit a shared list. `verify-knowledge` checks the front matter, the ids, and that every `enforcedBy` path exists.

## How a new project inherits it

1. **Setup** pins the brain version: `project.yaml` records the commit of `knowledge/` the project started from. A later change to the brain does not change a project mid-run.
2. **Setup** seeds the open-items register from `defaults/defaults.yaml`, as it does today from the code catalogue. Each item carries its proposed answer.
3. **Each phase agent** loads the standards, decisions, defaults and lessons tagged for its phase through one shared `load-knowledge` skill that reads `index.json`.
4. **The agent asks** only what has no default, and presents defaults for confirmation. A confirmed default and an override are both project decisions with `decided-by`. The gate card shows which defaults were overridden.
5. **Closure** proposes lessons from the project's findings. The owner decides whether they enter `lessons/`, and later whether a lesson becomes a standard or a default.

## Enforcement

A standard that matters for safety stays enforced in code, with the brain describing it. The gate approver, for example, stays pinned in `lib/gate-actions.mjs`. `company.yaml` records the same id, and a test fails if the two differ. Data in the brain never widens what code allows.

Each standard records `enforcedBy`. A standard enforced only by prompt text is visible as such and is a candidate for a code check.

## Owner's decisions (2026-11-30)

| Id | Question | Decision | Affects |
| --- | --- | --- | --- |
| OD-1 | Can a frozen TOR override a company standard? | No. The conflict is escalated; a waiver is a company decision by the owner. `verify-knowledge` currently requires the frozen four-step precedence model in `manifest.json`, so WP-01 changes that check. | WP-01 |
| OD-2 | Evolve `knowledge/` or start a separate `company/` tree? | Evolve `knowledge/`. | WP-01 |
| OD-3 | Lesson promotion: the Closure Agent proposes lessons, the owner approves them by reviewing a pull request. | Yes. No new gate type. | WP-05 |
| OD-4 | Company defaults for framework and storage | Next.js and Neon. The build sandbox opens with `networkPolicy: "deny-all"` and `lib/run-config.mjs` refuses any install command, so these defaults need the build to reach the npm registry (OD-8). | WP-04 |
| OD-5 | Which design system? | The WeWebPlus design system: the "Design System" page (node `86:2811`) of the owner's Figma file wewebplus-org, https://www.figma.com/design/yIl12IFrLKh7T89RNHJYvl/wewebplus-org. It was copied from org-brain-ui (`NdzDZgky3CWecu6psVKsB1`), whose design system has the "WeWebPlus Color" variables (19, Light mode), 11 text styles (Geist, Geist Mono), and the components of its "Foundations & Components" page. wewebplus-org is the source of truth; org-brain-ui is the origin only. Checked 2026-11-30: the file holds the "Design System" and "Foundations & Components" pages, all 144 component instances on the Design System page use the file's own components (none link back to org-brain-ui), and it has the 19 color variables and 11 text styles. | WP-08 |
| OD-6 | Confirm several defaults on one card? | Yes, each default with its own confirm or change choice. | WP-09 |
| OD-7 | Move platform engineering rules into `knowledge/engineering/`? | Yes; `CLAUDE.md` keeps the short list and points there. | WP-10 |

## Still open

| Id | Question | Recommendation | Blocks |
| --- | --- | --- | --- |
| OD-8 | May the build sandbox reach the npm registry, so it can run `pnpm install` for a Next.js project? | Allow the npm registry only, with a lockfile and a frozen install; everything else stays denied. | WP-04, and any Next.js build |
