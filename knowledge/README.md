# The organizational brain

This repository is one company, named in `company.json`. Every project under `projects/` belongs to it. `knowledge/` holds what the company already knows and has already decided, so an agent on a new project starts from it instead of asking the owner again.

## Classes

Every entry belongs to one class. The class decides whether a project can override it.

| Class | Folder | Meaning | Can a project override it? |
| --- | --- | --- | --- |
| Standard | `standards/`, `engineering/` | A rule every project and agent follows | No. A conflict is escalated to the owner, and only a company decision by the owner waives it. |
| Default | `defaults/` | The usual answer to a question every project must answer. A proposal until a person confirms it for the project. | Yes, in the project's open-items register, with `decided-by` |
| Decision | `decisions/` | A dated owner decision that creates or changes a standard or a default | — |
| Lesson | `lessons/` | Advice distilled from workflow findings. It binds only once a decision promotes it into a standard or a default. | — |
| Design system | `design-systems/` | An approved design system a project can choose | A project chooses one; it does not edit it |
| Skill | `skills/` | A shared agent skill: for the phase agents (`delivery`) or for the agents that build and run karant.ai (`platform`) | — |

`guidelines/` (document structures and rubrics) are standards too. They keep their own header format. `sources/` holds the immutable reference snapshots the guidelines cite.

A project's own knowledge (its TOR, plan, decisions, documents, register, and raw findings) stays in `projects/<id>/`. An agent never promotes a project answer into this folder.

## Audiences

- **delivery**: the phase agents that run a project. Approved delivery entries are packaged into their sandboxes.
- **platform**: coding agents that build and run karant.ai itself (`engineering/`, platform lessons and platform skills). Never packaged into a phase agent.

## Precedence

Standards govern how work is done: gates, evidence, document structure, security. A project cannot waive one. If a TOR or a person's answer conflicts with a standard, the agent records a conflict and escalates it (owner's decision OD-1, 2026-11-30).

For the content of a project, the order in `manifest.json` and `guidelines/precedence-and-conflicts.md` holds: the frozen TOR, then approved project decisions (including a confirmed or overridden default), then approved company knowledge (guidelines, defaults, decisions, lessons), then model suggestions.

## Entries

An entry is a Markdown file in a class folder. It opens with front matter, a flat list of `key: value` lines between two lines of `---`. A list is written on one line: `[a, b]`.

```
---
id: STD-GOV-001
title: A person approves every gate
class: standard
status: approved
audience: delivery
phases: [all]
sources: [D-1, F-009, lib/gate-actions.mjs]
enforcedBy: [lib/gate-actions.mjs, tests/gate.test.mjs]
---

The rule, in plain sentences.
```

| Field | Required | Rule |
| --- | --- | --- |
| `id` | yes | Unique. `STD-XXX-nnn` (standard), `ENG-nnn` (platform standard), `DEF-nnn`, `CD-nnn`, `L-nnn`, `DS-name`, `SK-name` |
| `title` | yes | One line |
| `class` | yes | Must belong in the entry's folder |
| `status` | yes | `proposed`, `approved`, or `superseded` |
| `audience` | yes | `delivery` or `platform`; fixed by the folder except in `decisions/`, `lessons/` and `skills/` |
| `phases` | yes | Phase ids from `lib/phases.mjs`, or `[all]`. A platform entry has `[]`. |
| `sources` | yes | Entry ids, findings (`F-nnn`, which must exist in a project's `findings.md`), repository paths, `D-n`, `OD-n`, `Q-n` (iteration-3 owner questions), or pull requests (`#n`) |
| `enforcedBy` | standards | Paths of the code and tests that enforce it, or `prompt`, `review`, or `none` |
| `supersedes`, `supersededBy` | no | Both ends must name each other. A superseded entry has `status: superseded`. |
| `files` | no | Data files in the same folder that belong to this entry. Every non-Markdown file in a class folder belongs to exactly one entry. |
| `date`, `decidedBy` | decisions | `YYYY-MM-DD` and the deciding person's Slack user id |

`company.json` records the company's name, its owner, and the gate approver. The company name is data: platform code, guidelines, and entries do not spell it out (`tests/orchestrator.test.mjs`). The gate approver stays pinned in code (`lib/gate-actions.mjs`); this file never widens what code allows.

## Changing the brain

- An agent proposes a change in a pull request. It never approves its own change.
- The owner approves by merging. An entry in an unmerged pull request is not company knowledge, whatever its `status` says.
- A changed rule gets a new decision (`CD-nnn`) that names what it supersedes. Decisions are not rewritten.
- `pnpm verify:knowledge` checks every entry. `pnpm prepare:knowledge` writes `index.json` into each agent sandbox from the front matter. The index is generated, never edited.
