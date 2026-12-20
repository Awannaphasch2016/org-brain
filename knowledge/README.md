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
| `grade`, `mechanism`, `origin`, `retireWhen` | all four or none; decisions first | See "The write path" below |
| `owner` | no | Who answers for the record: `owner` or a Slack user id. Without it the knowledge index takes `decidedBy`, then the "who" of `origin` |
| `reviewBy` | no | `YYYY-MM-DD`: when the record is due for review |
| `validFrom`, `validUntil` | no | `YYYY-MM-DD`: the dates the rule holds between. `validFrom` defaults to a decision's `date` |

## The write path: grade, mechanism, origin, retirement

Plan W2-6 (principles F6, rules are enforced or retired, and F7, records are appended): a record says how strongly its rule is held, what holds it, where it came from, and what would retire it. Four fields, all or none. Decision records carry them first; the backlog gets them in batches the owner reviews (the first batch is CD-045 to CD-050).

```
grade: tested
mechanism: [lib/project-access.mjs#reasonOf, lib/web-approvals.mjs#putApprovals, tests/web-approvals.test.mjs]
origin: owner, 2026-12-19, #669
retireWhen: A waiting card can no longer be held by an absent approver
```

| Field | Rule |
| --- | --- |
| `grade` | One of four, strongest first. `tested`: code carries the rule and a test fails when it is broken; the mechanism names at least one test. `coded`: code carries it but no test pins it; the mechanism names no test. `prompted`: only instructions carry it (a prompt, a skill, a `core.md`); nothing fails when it is broken. `debt`: nothing carries it yet (knowledge debt). |
| `mechanism` | The files that make the rule hold, as tracked repository paths, each optionally with a symbol the file declares (`path#symbol`); or the word `debt`, exactly when the grade is `debt`. Each file named cites the record's id: a code file in a comment (`// CD-050: ...`), any other file anywhere in its text. |
| `origin` | `<who>, <YYYY-MM-DD>, <where>`. who: `owner` or a Slack user id. The date is the record's `date`. where: the pull request, plan or thread the decision was made or recorded in (`#669`, `plan #347 (recorded in #348)`). |
| `retireWhen` | In words, the condition that would make the rule unnecessary. When it holds, a new decision retires the rule; the rule does not stay on unenforced. |

`enforcedBy` stays on standards as it is. Moving standards to `mechanism` is a later batch.

`pnpm check` runs `node scripts/check-knowledge.mjs`, which fails on:

1. a record with some but not all four fields, a grade outside the four, an origin not in the form above, or a grade that disagrees with its mechanism;
2. a mechanism path that is not a tracked file, or a symbol its file does not declare (dangling);
3. a mechanism file that does not cite the record's id;
4. a code comment that cites a `CD-nnn` with no record, or a record with these fields whose mechanism does not list the citing file;
5. a code comment that records an owner decision (`Owner, 2026-12-10`, `(owner, 19 Dec 2026)`, `owner decision`) with no `CD-nnn` in the same comment, unless `scripts/check-knowledge.baseline.json` lists it. That list holds the comments that predate the check. It only shrinks: an entry that no longer matches a comment fails until it is removed (`node scripts/check-knowledge.mjs --shrink-baseline`), and an entry the main branch's list does not have fails.

So a new owner decision in code reaches `knowledge/`: write its record (or find it) and cite its id in the comment, then list the file in the record's mechanism.

`company.json` records the company's name, its owner, and the gate approver. The company name is data: platform code, guidelines, and entries do not spell it out (`tests/orchestrator.test.mjs`). The gate approver stays pinned in code (`lib/gate-actions.mjs`); this file never widens what code allows.

## The knowledge index

Step 3 of the approved knowledge plan. `lib/knowledge-index.mjs` copies every record into the platform's database (migration 052): each version of a record with its status, scope (audience and phases), owner, review date and validity dates; its body split into sections at its headings, with full-text search; what it names (supersedes, its sources, the record ids its text mentions); and a build per sync that changed something. `pnpm prepare:knowledge` writes the snapshot (`generated/knowledge-index.mjs`, not committed), and the phase agents' knowledge tool syncs it the first time an instance uses it, so each deploy with changed knowledge appends a build. `node scripts/kb.mjs sync` does the same by hand. The database refuses every change to these tables: the files here stay the source.

Tools: `search`, `get` (a record or one section), `related` (up to 2 hops), `catalogue` (for a role) and `propose` (a proposal row; never an edit). Phase agents reach them as the knowledge tool's `record_` actions, approved delivery records only; what they read by default is unchanged (their sandbox and the load-knowledge skill). Platform agents use `node scripts/kb.mjs` (to be folded into `ob kb`; `--local` builds an in-memory copy). Every read is logged to `knowledge_retrievals`. Whether the index replaces today's reading is decided by the knowledge evaluation's setup C (`evals/knowledge/README.md`).

## Changing the brain

- An agent proposes a change in a pull request. It never approves its own change.
- The owner approves by merging. An entry in an unmerged pull request is not company knowledge, whatever its `status` says.
- A changed rule gets a new decision (`CD-nnn`) that names what it supersedes. Decisions are not rewritten.
- `pnpm verify:knowledge` checks every entry. `pnpm prepare:knowledge` writes `index.json` into each agent sandbox from the front matter. The index is generated, never edited.
