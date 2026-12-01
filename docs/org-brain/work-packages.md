# Organizational brain: work packages

Status: proposal, 2026-11-30. The architecture is `README.md`; the classified content is `inventory.md`.

Each work package (WP) is one branch and one pull request, with its own acceptance criteria. A WP is done when its criteria hold, `pnpm check` passes, and the owner has reviewed the content classification it introduces. That review is how knowledge is approved today (`docs/agent-ownership.md`).

## Tracker

| WP | Title | Depends on | Wave | Owner input | Branch | Status |
| --- | --- | --- | --- | --- | --- | --- |
| WP-01 | Charter, schema, and generated index | — | 0 | decided | `claude/org-brain-wp01-charter` | draft PR #212 |
| WP-02 | Company identity and decision register | WP-01 | 1 | review | `claude/org-brain-wp02-decisions` | draft PR #214 |
| WP-03 | Mandatory standards | WP-01 | 1 | review of each class | `claude/org-brain-wp03-standards` | draft PR #217 |
| WP-04 | Technical defaults as data | WP-01 | 1 | decided | `claude/org-brain-wp04-defaults` | draft PR #220 |
| WP-05 | Organizational memory: lessons | WP-01 | 1 | decided | `claude/org-brain-wp05-lessons` | draft PR #221 |
| WP-06 | Shared skills | WP-01 | 1 | — | `claude/org-brain-wp06-skills` | draft PR #222 |
| WP-07 | Agents inherit the brain by phase | WP-01, WP-06 | 2 | — | `claude/org-brain-wp07-inherit` | draft PR #222 |
| WP-08 | Design systems catalogue | WP-04 | 2 | decided | `claude/org-brain-wp08-design` | draft PR #223 |
| WP-09 | Project pin and override visibility | WP-04, WP-07 | 3 | decided | `claude/org-brain-wp09-pin` | draft PR #225 |
| WP-10 | Platform engineering knowledge and doc fixes | WP-03, WP-05 | 2 | decided | `claude/org-brain-wp10-engineering` | draft PR #224 |
| WP-11 | Shared tool modules | — | any | — | `claude/org-brain-wp11-tools` | draft PR #216 |
| WP-12 | End-to-end run on a fresh project | WP-07, WP-09, WP-13 | 4 | the owner runs it | none (a run) | waits for the owner's run |
| WP-13 | Layer 3: read-only registry fallback per project (CD-028) | — | any | decided | `claude/org-brain-wp13-npm-registry` | draft PR #215, to be reworked |
| WP-14 | Layer 1: web stack profile image | — | any | owner: VCR push, profile list owner | `claude/org-brain-wp14-web-profile` | proposed |
| WP-15 | Layer 2: projects start from the profile lockfile, install offline | WP-14 | after 14 | — | `claude/org-brain-wp15-profile-lockfile` | proposed |
| WP-16 | Agents run and verify the application in the sandbox before the PR | WP-14, WP-15 | after 15 | — | `claude/org-brain-wp16-verify-in-sandbox` | proposed |

## Status (2026-12-01)

All packages but WP-12 are open as draft pull requests. WP-01 to WP-10 form one chain, each based on the one before, in merge order: #212, #214, #217, #220, #221, #222, #223, #224, #225. #215 (WP-13) and #216 (WP-11) are based on `main`; merged on top of the whole chain, they apply without conflicts and `pnpm check` passes (440 tests). Do not merge while a phase is running (L-101).

Changes from this plan made during the work:
- 2026-12-01: CD-028 (three layers) replaces OD-8's npm access for five sandboxes. WP-13 is reworked as Layer 3, and WP-14 to WP-16 are added.
- Data files are JSON, not YAML (no YAML dependency): `knowledge/company.json`, `knowledge/defaults/defaults.json`, `knowledge/design-systems/design-system.json`.
- WP-06 and WP-07 are one pull request (#222): the shared skill only makes sense once the sandbox holds the entries it points to.
- Platform lessons stay in `lessons/` (L-101 and up) with `audience: platform`; `engineering/` holds only platform standards (ENG-nnn).
- Packaged sandbox copies of knowledge are no longer committed (#212): they were stale on `main`.
- WP-11 found glob, grep, no_reply, web_fetch, and web_search already re-export Eve's own tools; it shared ask_question and open_items instead.
- WP-09's batch confirmation reuses `ask_question` and `open_items` through the shared skill; no new Slack buttons.

## Dependency graph

```mermaid
flowchart LR
  WP01[WP-01 Charter and schema] --> WP02[WP-02 Decisions]
  WP01 --> WP03[WP-03 Standards]
  WP01 --> WP04[WP-04 Defaults]
  WP01 --> WP05[WP-05 Lessons]
  WP01 --> WP06[WP-06 Shared skills]
  WP06 --> WP07[WP-07 Inherit by phase]
  WP04 --> WP08[WP-08 Design systems]
  WP04 --> WP09[WP-09 Pin and overrides]
  WP07 --> WP09
  WP03 --> WP10[WP-10 Engineering knowledge]
  WP05 --> WP10
  WP11[WP-11 Shared tools]
  WP07 --> WP12[WP-12 Fresh project run]
  WP09 --> WP12
  WP13[WP-13 Layer 3 registry fallback] --> WP12
  WP14[WP-14 Web stack profile] --> WP15[WP-15 Profile lockfile]
  WP15 --> WP16[WP-16 Verify in the sandbox]
  WP16 --> WP12
```

## Waves

- **Wave 0, sequential.** WP-01 alone. It fixes the folder layout, the front matter, and the generated index that every later WP writes into. Merging anything else first means reworking it.
- **Wave 1, in parallel.** WP-02, WP-03, WP-04, WP-05, WP-06. Each writes in its own folder and touches no file another wave 1 WP touches (see the file table). They can be assigned to different people or sessions at once.
- **Wave 2, in parallel.** WP-07 (after WP-06), WP-08 (after WP-04), WP-10 (after WP-03 and WP-05).
- **Wave 3.** WP-09.
- **Wave 4.** WP-12, a real run that exercises the whole brain.
- **WP-11** has no dependency and can go in any wave. It only moves code.
- **WP-13** has no dependency and can start now. It is the platform change that makes the Next.js and Neon defaults buildable, and it must land before WP-12.

Content WPs (02 to 05) do not wait for WP-07. Until WP-07 lands, their entries exist and are checked but agents do not load them yet, which is safe.

## Why the waves do not collide

Parallel pull requests conflict when they edit the same file. Two choices in WP-01 prevent that:

1. `knowledge/index.json` is generated from front matter. No WP edits a shared list.
2. Each class has its own folder, and only one WP writes to it.

| WP | Writes | Must not touch |
| --- | --- | --- |
| WP-01 | `knowledge/README.md`, `scripts/knowledge.mjs`, `scripts/prepare-knowledge.mjs`, `scripts/verify-knowledge.mjs`, `knowledge/manifest.schema.json`, `knowledge/guidelines/precedence-and-conflicts.md`, folder stubs, their tests | agents, `lib/` |
| WP-02 | `knowledge/company.yaml`, `knowledge/decisions/**`, `tests/company.test.mjs`, links in `docs/improvement-plan.md` | `lib/` (it reads `lib/gate-actions.mjs` in a test, never writes it) |
| WP-03 | `knowledge/standards/**` | guidelines, `CLAUDE.md` |
| WP-04 | `knowledge/defaults/**`, `lib/open-items.mjs`, `tests/open-items*.test.mjs`, `lib/architecture-validate.mjs` (platform limits) | other `lib/` files |
| WP-05 | `knowledge/lessons/**`, `agents/closure/**`, `tests/lessons.test.mjs` | other agents |
| WP-06 | `knowledge/skills/**`, the skill packaging step of `scripts/prepare-knowledge.mjs` | `agents/*/agent/skills/load-knowledge` (WP-07 owns them) |
| WP-07 | `agents/*/agent/skills/load-knowledge/**`, phase filtering in `scripts/prepare-knowledge.mjs` | knowledge content |
| WP-08 | `knowledge/design-systems/**`, one entry in `knowledge/defaults/defaults.yaml` | — |
| WP-09 | `lib/project-setup.mjs`, `lib/project-yaml.mjs`, gate card text, their tests | knowledge content |
| WP-10 | `knowledge/engineering/**`, `CLAUDE.md`, `AGENTS.md`, `README.md`, `package.json` description, `docs/agent-ownership.md` | `lib/` |
| WP-13 | `agents/*/agent/sandbox/sandbox.ts` and subagent sandboxes that install or run project code, `lib/run-config.mjs`, `lib/implementation.mjs` (`assertTestCommand`), `knowledge/guidelines/implementation.md`, `knowledge/guidelines/architecture-design.md`, their tests | knowledge folders other WPs own |
| WP-11 | `lib/tools/**`, `agents/*/agent/tools/{glob,grep,no_reply,web_fetch,web_search}.ts` | skills, knowledge |

WP-01, WP-06 and WP-07 all touch `scripts/prepare-knowledge.mjs`. They are sequential by dependency, so the edits never overlap in time.

## The work packages

### WP-01 Charter, schema, and generated index

Goal: the skeleton every other WP fills.

Scope:
- `knowledge/README.md`: the four classes, the two audiences, precedence, and how an entry is added or changed (from `docs/org-brain/README.md`, once the owner has decided OD-1 and OD-2).
- Folder stubs: `standards/`, `defaults/`, `decisions/`, `lessons/`, `design-systems/`, `skills/`, `engineering/`, each with a README that states its class.
- Front matter schema, checked by `pnpm verify:knowledge`: required fields, unique ids, known class and phase names, `enforcedBy` path exists, `supersedes` points at an existing id.
- `pnpm prepare:knowledge` generates `knowledge/index.json` and still refuses to package `projects/` or `fixtures/`. `engineering/` (platform audience) is never packaged into an agent.
- `precedence-and-conflicts.md` gains the standards level (OD-1).
- Existing guidelines keep their HTML comment header; the verifier accepts both forms, so no guideline is rewritten.

Acceptance:
- A test adds an entry with a missing field, a duplicate id, and a bad `enforcedBy` path, and `verify:knowledge` fails on each.
- `index.json` lists every entry, and running the step twice gives the same file.
- The packaged sandbox knowledge of every agent is unchanged apart from `index.json`.

### WP-02 Company identity and decision register

Goal: one record of who the company is and what the owner has decided.

Scope:
- `knowledge/company.yaml`: name WeWebPlus, owner, gate approver id, allowed channel and users.
- `knowledge/decisions/CD-001.md` to `CD-011.md`, as in `inventory.md` section 3, each with date, decided by, source, and `supersedes`.
- `docs/improvement-plan.md` links D-1 to D-5 to their CD ids; the plan stays as it is otherwise.

Acceptance:
- A test fails if the approver in `company.yaml` differs from `DEFAULT_GATE_APPROVER_SLACK_ID` in `lib/gate-actions.mjs`, or the channels and users differ from `knowledge/manifest.json`. Code stays the source of truth.
- CD-003 is marked superseded by CD-005, and the verifier checks the link.

### WP-03 Mandatory standards

Goal: one list of the rules no project can waive, each saying what enforces it.

Scope:
- `knowledge/standards/governance.md`, `security.md`, `quality.md`, `documents.md`, `project-development.md`, from `inventory.md` section 1. Each standard has an id, a one-line rule, its sources, and `enforcedBy`.
- `documents.md` points at the guidelines; it does not copy them.
- No change to `CLAUDE.md` or guidelines here (WP-10 does that).

Acceptance:
- Every standard has `enforcedBy`, and every code path named exists (checked by WP-01's verifier).
- A generated summary lists the standards enforced only by prompt. That list is the input for future code checks.
- The owner's review confirms the class of each entry (standard, not default).

### WP-04 Technical defaults as data

Goal: the defaults catalogue moves from code to the brain, with platform limits next to it.

Scope:
- `knowledge/defaults/defaults.yaml`: each entry has key, question, needed-by phase, proposed answer or none, status (`decided`, `proposed`, `candidate`), decision reference, and the platform limits it must respect.
- `lib/open-items.mjs` reads the catalogue from a generated module, written by `prepare:knowledge` in the way `generated/config.ts` is. A workflow body must not import a module that reaches `node:fs` or `node:crypto` (L-103).
- Platform limits (no network in the build, `node --test`) are data, and the architecture validator refuses a technology choice outside them unless the owner has lifted the limit (OD-4).
- Next.js and Neon enter as decided defaults (OD-4). Until WP-13 lands, the validator reports that they need the npm registry rather than accepting a stack the build cannot build (F-037).

Acceptance:
- `seedOpenItems` produces the same register as today for the existing entries (snapshot test).
- Changing a proposed answer in `defaults.yaml` changes the seeded register with no code change.
- An architecture that picks a framework needing an install, while the limit is in force, fails validation with a message naming the limit.

### WP-05 Organizational memory: lessons

Goal: what one project learned reaches the next project's agents.

Scope:
- `knowledge/lessons/L-001.md` to `L-007.md` (delivery) and `L-101.md` to `L-110.md` (platform), from `inventory.md` section 6. Each cites its findings and names the phases it applies to.
- The Closure Agent proposes lessons in its report: a new lesson, or a further finding for an existing one. It does not write to `knowledge/`. The owner promotes a proposal by a pull request (OD-3).
- A lesson that becomes a standard or a default is marked superseded, with the CD that promoted it.

Acceptance:
- A test checks that every finding cited by a lesson exists in some `projects/*/findings.md`.
- The Closure Agent's report template has a "Proposed lessons" section, checked by the closure validator.
- No agent tool can write under `knowledge/` (test).

### WP-06 Shared skills

Goal: a skill written once and packaged into every agent that needs it.

Scope:
- Read `node_modules/eve/docs/` to confirm how Eve finds skills, and whether a skill can live outside an agent folder. If it cannot, `prepare:knowledge` copies shared skills into each agent, as it copies knowledge today, and the copies are generated, never edited.
- `knowledge/skills/load-knowledge/SKILL.md`: one version that reads `index.json`. Per-agent differences become phase tags in the index, not separate text.

Acceptance:
- The shared skill is present in each agent's build output, and `pnpm build:agents` passes.
- Editing a generated copy is detected by the check.

### WP-07 Agents inherit the brain by phase

Goal: each phase agent loads the standards, decisions, defaults and lessons tagged for its phase.

Scope:
- Replace the 10 `load-knowledge` skills with the shared one from WP-06.
- `prepare:knowledge` filters by phase, so an agent's sandbox holds only its entries plus the standards tagged `all`.
- The agent's instructions say to cite a lesson or default by id when it uses one.

Acceptance:
- A test checks each agent's packaged knowledge against the index: what is tagged for the phase is present, `engineering/` is absent, `projects/` is absent.
- A local run of one unit (the architecture unit, with `eve dev`) shows the writer citing at least one default and one lesson by id.

### WP-08 Design systems catalogue

Goal: an approved design system, or a choice among approved ones, for every project with a UI.

Scope:
- `knowledge/design-systems/README.md` and `catalogue.yaml`: id, name, source, status, tokens, components, accessibility level.
- `ux-baseline`: the rules learned so far (phone width without sideways scrolling, refusal pages instead of raw JSON, journeys walked in a real browser at UAT). This can be approved before any full design system exists.
- `knowledge/design-systems/wewebplus/`: the WeWebPlus design system decided in OD-5. Its record names the Figma file (wewebplus-org, `yIl12IFrLKh7T89RNHJYvl`) and page (`86:2811`), and lists the color tokens, the 11 text styles, and the components, so an agent without Figma access can still follow it.
- A `design-system` entry in `defaults.yaml`, needed by the architecture, proposing `wewebplus`.

Acceptance:
- The catalogue validates, and the architecture records the chosen system (or `none` for a product without a UI) as a technology decision.
- The token and text-style values in the record match the Figma file (a script exports them; the export is checked in). This needs read access to wewebplus-org from the session doing WP-08.

### WP-09 Project pin and override visibility

Goal: a project knows which version of the brain it inherited, and the owner sees every override.

Scope:
- Setup records `companyKnowledge.commit` in `project.yaml`, and seeds the register from that version.
- A resolved default records whether it confirmed or overrode the proposed answer. The gate card lists overrides separately.
- One card confirms several defaults, each with its own confirm or change choice (OD-6). This is new approval UI, so it waits for the owner's answer.

Acceptance:
- A test sets up a fixture project and checks the pin and the seeded register.
- A gate card test shows an overridden default listed as an override.
- A change to `defaults.yaml` after setup does not change a project already started.

### WP-10 Platform engineering knowledge and doc fixes

Goal: coding agents working on ISO Workflows read one place for how it is built.

Scope:
- `knowledge/engineering/`: platform standards from `CLAUDE.md` and `AGENTS.md` (branching, never merge, `pnpm check`, Node and pnpm versions, Eve notes) and lessons L-101 to L-110.
- `CLAUDE.md` and `AGENTS.md` keep the short rules and point to `knowledge/engineering/`.
- The out-of-date items in `inventory.md` section 7.

Acceptance:
- Every rule now in `CLAUDE.md` and `AGENTS.md` is either still there or in `knowledge/engineering/` (a checklist in the pull request, ticked by the owner).
- `engineering/` is absent from every agent sandbox (WP-01's test).

### WP-11 Shared tool modules

Goal: one implementation of each identical tool.

Scope:
- `glob`, `grep`, `no_reply` (12 identical copies) and `web_fetch`, `web_search` (10) become modules under `lib/tools/`, each agent's tool file re-exporting one. `ask_question` and `open_items` follow if their single variants fit an option.
- Check first that Eve's per-agent build accepts a re-export (L-102: build each agent on its own).

Acceptance:
- `pnpm build:agents` passes, and each agent's tool list is unchanged (`eve info` per agent).

### Dependencies and in-sandbox verification (CD-028, 2026-12-01)

The owner's principle: the agent runs, tests, and verifies the actual application inside its sandbox before it opens a pull request; CI is a second, independent check. Isolation is kept wherever it does not stop that. Dependencies come in three layers.

### WP-14 Layer 1: web stack profile image

Goal: a prepared sandbox image for Node.js + Next.js projects, so the agent can run the real application with no downloads.

Scope:
- A Dockerfile for the web profile: Node.js 24 and pnpm, Postgres (runs locally in the sandbox), Chromium and Playwright, local fakes for sign-in and configuration services, and a pnpm store pre-filled from a curated, version-locked package list.
- A GitHub Actions workflow builds and pushes it to Vercel Container Registry; the implementation, build-reviewer, tester, and acceptance agents' Eve environments use it as `image`.
- The profile's version is recorded in `project.yaml` beside the knowledge pin.
- A spike first: Eve fixes each agent's image at platform build; confirm that a custom VCR image works with Eve's snapshot preparation.

Owner input: a token that can push to VCR (a GitHub secret), and who owns the profile's package list.

Acceptance: a session sandbox from the image starts Postgres, runs `next build`, and opens a page in Chromium with no network.

### WP-15 Layer 2: projects start from the profile lockfile

Goal: no project starts without a lockfile, and installs are offline for packages in the profile.

Scope:
- When the plan is approved, the project's `package.json` and lockfile are created from the profile, for the stack the architecture decided.
- The build installs with `pnpm install --offline` from the image's store. The lockfile is committed with every issue, and the project check installs from it (`pnpm install --frozen-lockfile`).
- This closes the lockfile gap found on 2026-12-01 (an architecture with `npm ci` and no step that makes the lockfile).

Acceptance: a fixture project builds and tests offline from the profile; its project check passes with the committed lockfile.

### WP-13 Layer 3: read-only registry fallback per project (rework of #215)

Goal: a package outside the profile can still be installed and tested in the sandbox, under control.

Scope:
- The registries a project's sandbox may reach are derived from its approved architecture's stack (npm for Node.js, PyPI for Python, none for a stack without packages), recorded with the project, and applied when an agent's session starts (Vercel `updateNetworkPolicy`, Eve `setNetworkPolicy`). Phases that do not run project code stay offline. The agent cannot widen the list.
- Requests are limited to `GET`, so nothing can be published or written.
- The build card lists every package added outside the profile; repeated ones join the profile's list.
- #215 currently opens npm to five sandboxes with frozen installs only; it is reworked to the above.

Acceptance: a Next.js project's sandbox reaches the npm registry with `GET` only; a stack without packages gets no network; a package added outside the profile appears on the build card.

### WP-16 Agents run and verify the application in the sandbox

Goal: the agent's own run, not CI, is the first place the application runs.

Scope:
- The implementation agent starts the application with local Postgres, walks the SRS scenarios in Chromium, and fixes what fails before opening the build pull request. The Build Reviewer and the Tester repeat the walk.
- After the pull request opens, the agent reads the project check's result and fixes a failure before the card is posted.

Acceptance: a fixture with a deliberate runtime error is caught and fixed in the sandbox before the pull request opens.

### WP-12 End-to-end run on a fresh project

Goal: show that a new project inherits the brain.

The owner starts a new project in a new thread. The run passes when:
- No question is asked whose answer is a decided default; each default is shown for confirmation instead.
- The architecture's technology decisions cite the defaults (Next.js, Neon) and the build installs and tests that stack.
- At least one agent cites a lesson by id where it applied.
- The closure report proposes lessons, and the owner can promote one by a pull request.
- New findings go to the project's `findings.md` as today.

## Out of scope

- More than one company per repository. If it comes, `knowledge/` becomes one tree per company; WP-01's layout does not block that.
- The open ISO Workflows findings (F-032 to F-043) and the unbuilt part of T3 (platform deployment, demo identities, the production trigger). They stay in `docs/improvement-plan.md`. The brain records their lessons; it does not fix them.
- Any change to Vercel, GitHub, or Slack settings.
