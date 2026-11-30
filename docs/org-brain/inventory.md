# What we have learned, classified

Status: proposal, 2026-11-30. Sources are the two runs (`projects/task-tracker-lite/`, F-001 to F-029, and `projects/task-tracker-lite-7655/`, F-030 to F-043), the owner's decisions in `docs/improvement-plan.md`, the guidelines, the operator notes, and the code. Ids (`STD-`, `DEF-`, `CD-`, `L-`) are proposed and assigned for real in the work packages.

"Enforced by" says what stops a violation today: **code** (a check with a test), **prompt** (instruction text only), or **none**.

## 1. Company standards (mandatory, not overridable)

### Governance and gates

| Id | Standard | Source | Enforced by |
| --- | --- | --- | --- |
| STD-GOV-001 | A person approves every gate. Only the pinned approver's click on the gate card counts. A bot or assistant click, or a Slack message, is never an approval. | README, CLAUDE.md | code: `lib/gate-actions.mjs`, `lib/slack-gate.mjs` |
| STD-GOV-002 | Agents open pull requests and never merge. The gate merges the exact approved commit; the baseline is recorded after the merge. | README, AGENTS.md | code: GitHub client refuses `/merge`; `lib/stage-gate.mjs`, `lib/baseline.mjs` |
| STD-GOV-003 | An approved baseline is frozen. The TOR is never edited. Feedback that contradicts the TOR or the approved SRS is rejected through change control. | `change-control.md`, `precedence-and-conflicts.md` | code and prompt |
| STD-GOV-004 | Every open question names the phase that needs it. The gate refuses Approve while an item due there is open. Only a person resolves an item, with their Slack id and the date. | T1, F-001 to F-005, F-026, F-027 | code: `lib/open-items.mjs` |
| STD-GOV-005 | A default is a proposal, never a decision. A decision that appears in the SRS or the architecture needs explicit confirmation. | T1, owner's design 2026-11-30 (F-005) | code (register) and prompt |
| STD-GOV-006 | An agent's state change counts only when a tool makes it and the gate can see it. A block an agent reports must be in the register at the pull request's head. | F-035, F-036 | partly code (#182, #184) |
| STD-GOV-007 | Agents never approve their own knowledge changes. The owner approves every guideline change. A project answer is never promoted into company knowledge by an agent. | `agent-ownership.md`, `precedence-and-conflicts.md` | prompt and pull-request review |
| STD-GOV-008 | A gate pull request is merged only from its card. A merge on GitHub skips the gate. | F-009 (twice in one run) | partly: the card reports it (#183). Preventing it needs a branch rule, which is the owner's setting. |

### Security

| Id | Standard | Source | Enforced by |
| --- | --- | --- | --- |
| STD-SEC-001 | Secrets stay in the host environment. Agents never read, print, or commit them, and never pull Vercel environment variables. | CLAUDE.md | prompt |
| STD-SEC-002 | Slack access is an allowlist of channels and users. An empty allowlist denies everyone. Direct messages are off. Never `{ auth: null }`. | README, AGENTS.md | code: `lib/authz.mjs`, `generated/config.ts` |
| STD-SEC-003 | The gate approver is pinned in code. No environment variable or data file can widen it; a deny list can only narrow it. | README | code: `lib/gate-actions.mjs` |
| STD-SEC-004 | Reference documents are stored as extracted text with provenance. No PDF binaries. A snapshot is never edited; a refresh is a new dated snapshot. | `knowledge/sources/README.md` | code: `verify-source-immutability` |
| STD-SEC-005 | The build sandbox reaches only the npm registry, for a frozen-lockfile install (OD-8; no network until WP-13 lands). Commands that deploy, push, or fetch anything else are refused. Agents never deploy. | `implementation.md`, `release.md` | code: `assertTestCommand` in `lib/implementation.mjs` |

### Quality and evidence

| Id | Standard | Source | Enforced by |
| --- | --- | --- | --- |
| STD-QUA-001 | Every step is an Intelligent Unit: a writer and a different verifier, a rubric of 1 to 10 scores, every criterion at least 8, no averaging, an unscored criterion fails, at most three rounds, a deterministic check first. A score never replaces the gate. | `docs/agent-architecture/README.md` | code: `lib/intelligent-unit.mjs` |
| STD-QUA-002 | The verifier gets the writer's ground truth and decision record. A draft is not accepted while a question waits for a person; a question left after the last round goes to the register. | F-028, F-034 | code (#152, #166) |
| STD-QUA-003 | Traceability: every TOR item and every FR and NFR is traced to components, issues, and test cases, or marked N/A with a reason. | `traceability.md`, `architecture-design.md` | code: validators |
| STD-QUA-004 | Technology is decided at the architecture gate (runtime, framework, storage, sign-in, hosting for UAT and release, install and test commands). No row is deferred, and the build must be able to install and test the stack. | F-004, F-022, F-037 | code (#186) |
| STD-QUA-005 | The build is reviewed against the architecture statements each issue implements, before the card is posted. The card shows each issue as met, partly met, or not met. | F-014, F-015, F-025 | code (#187) |
| STD-QUA-006 | Acceptance results rest on approved test cases. An open Critical defect blocks the test gate. Release notes and the release card list every UAT limitation and open defect with its severity. | README, F-023 | code |
| STD-QUA-007 | UAT has a walkthrough link and release has a production link, or a person's stated reason there is none. | D-2, F-021, F-042 | code (#188) |
| STD-QUA-008 | Every project records workflow findings in `findings.md` in the fixed format. Closure cites every finding. | README | code: `tests/findings.test.mjs` |

### Documents

| Id | Standard | Source | Enforced by |
| --- | --- | --- | --- |
| STD-DOC-001 | Document structures: TOR (`tor-structure.md`), project plan (template section 3), SRS (16 sections, WP-SR-RS-01), architecture (WP-SA-SD-01, structure 2), feature issues. | `knowledge/guidelines/` | code: validators |
| STD-DOC-002 | Precedence of sources, as in the proposal's precedence section. | `precedence-and-conflicts.md` | prompt |

### Project code (delivery audience)

| Id | Standard | Source | Enforced by |
| --- | --- | --- | --- |
| STD-DEV-001 | One commit per feature issue, in dependency order, made only when the project's tests pass. Tests check the issue's acceptance statement. | `implementation.md` | code |
| STD-DEV-002 | A project owns its `src/`, `tests/`, `ci.json` and `package.json`. `ci.json` is written from the architecture's technology decisions. The project check runs from a copy of the project folder, with plain `node --test` inside it, and runs `tests/system/` when it exists. | F-012, F-016, F-022 | code: `project-ci.yml`, `scripts/project-ci.mjs` |
| STD-DEV-003 | Only the newest run of each required check counts. A build or test gate also waits for the project's own check. | F-013, README | code |

## 2. Company defaults (a project may override)

Today's catalogue is `DEFAULTS_CATALOGUE` in `lib/open-items.mjs`. Some entries are questions with no default answer; those are standards ("this must be asked"), with the answer left to the project.

| Id | Question | Needed by | Proposed default | Status | Source |
| --- | --- | --- | --- | --- | --- |
| DEF-001 | UAT hosting | architecture | Vercel preview deployment behind Deployment Protection | decided | D-1, D-3 |
| DEF-002 | Release hosting | architecture | Vercel production deployment | decided | D-1 |
| DEF-003 | UAT sign-in | architecture | Named demo identities behind Deployment Protection | decided | D-3 |
| DEF-004 | Who triggers production | project-plan | The gate approver | proposed | D-4 |
| DEF-005 | UAT participants | project-plan | The gate approver | proposed | catalogue |
| DEF-006 | Runtime | architecture | Node.js 24 LTS | proposed; confirmed in 7655 | catalogue, 7655 OI-001 |
| DEF-007 | Account provisioning | architecture | UAT: seeded demo accounts; production: through the production sign-in | proposed | D-5 |
| DEF-008 | Storage | architecture | Neon (managed Postgres from the Vercel Marketplace), one database per environment. A local file is not durable on Vercel. | decided (OD-4); needs WP-13 (npm registry for the build, OD-8) | OD-4, 7655 D-001, F-021 |
| DEF-009 | Framework | architecture | Next.js (App Router) | decided (OD-4); needs WP-13 (npm registry for the build, OD-8) | OD-4, 7655 OI-004, F-037 |
| DEF-010 | Test runner and command | architecture | `node --test`, no dependencies | in force as a platform limit | `implementation.md`, `architecture-design.md` |
| DEF-011 | Install command | architecture | A frozen-lockfile install from the npm registry (`pnpm install --frozen-lockfile`), or `none` for a stack with no packages | decided (OD-8); `none` until WP-13 lands | `architecture-design.md`, F-037 |
| DEF-012 | Agent model | platform | `anthropic/claude-opus-5.5` per agent, overridable by environment variable | in force | README |
| DEF-013 | Design system | architecture | The WeWebPlus design system (Figma file wewebplus-org `yIl12IFrLKh7T89RNHJYvl`, page "Design System" `86:2811`) | decided (OD-5) | OD-5 |

Questions that must always be asked and have no default (standards with project answers): users and roles (D-5), production sign-in, post-closure owner (F-026), UAT walkthrough link and production link (D-2).

DEF-010 and DEF-011 are not preferences. They are what the platform can do. A default must stay inside what the platform can do, which is the lesson of F-037: the owner confirmed Next.js and managed Postgres, and the build could not install either. The catalogue should record platform limits next to the defaults, and the architecture validator should refuse a choice outside them.

## 3. Company decisions (dated owner decisions)

| Proposed id | Decision | Date | Supersedes |
| --- | --- | --- | --- |
| CD-001 | Reusable knowledge corpus approved, on the owner's delegation (the 9 Nov manifest record, kept as history) | 2026-11-09 | — |
| CD-002 | Project plan template approved | 2026-11-13 | — |
| CD-003 | The pilot delivers source and docs only | 2026-11-13 | superseded by CD-005 |
| CD-004 | D-1: Vercel is the default host for UAT and release; a project may choose another at the TOR, SRS, or architecture discussion, recorded at the architecture gate | 2026-11-30 | — |
| CD-005 | D-2: walkthrough links at UAT and at release | 2026-11-30 | CD-003 |
| CD-006 | D-3: named demo identities behind deployment protection until the real identity provider is in place | 2026-11-30 | — |
| CD-007 | D-4: production is triggered from Slack by the role the plan names | 2026-11-30 | — |
| CD-008 | D-5: a multi-user SRS states how accounts are created and whether they are real or simulated | 2026-11-30 | — |
| CD-009 | Open items are gate criteria; defaults are proposals; SRS and architecture decisions need explicit confirmation | 2026-11-30 | — |
| CD-010 | Every step is an Intelligent Unit; the gate passes on Approve whatever the scores, and Request revision runs up to three more rounds | 2026-12-01 (as written in `docs/agent-architecture/README.md`) | — |
| CD-011 | Cost rule: stop and plan a cost reduction when the gateway balance falls below 10 | 2026-11-30 | — |

## 4. Project-specific knowledge (stays in `projects/<id>/`)

- The TOR, plan, SRS, architecture, feature issues, code, tests, and every report.
- The open-items register and its resolutions, including a confirmed or overridden default.
- Raw findings (`findings.md`). They feed lessons; they do not move.
- 7655's design choices: one user, server sessions in Postgres with an 8-hour sliding window (D-003), `crypto.scrypt` password hashing (D-004), provisioning at deploy (D-005), last save wins (D-006). These can become **reference patterns** (shared resources) once a second project needs them. They are not defaults.
- Person-days, roles, participants, and the post-closure owner of a project.

## 5. Shared skills and resources

| Resource | Today | Target |
| --- | --- | --- |
| `load-knowledge` skill | 10 copies, each different | One shared skill that reads `index.json` and loads what is tagged for the agent's phase |
| Phase skills (`draft-architecture`, `implement-issue`, `evaluate-acceptance`, ...) | One per agent | Stay with their agent. Not shared. |
| Tools `glob`, `grep`, `no_reply` | 12 identical copies | One module each, re-exported per agent (if Eve allows) |
| Tools `web_fetch`, `web_search` | 10 identical copies | Same |
| Tools `ask_question`, `open_items` | 10 and 9 identical copies, plus one variant each (the read-only register tool, #184) | Shared module with an option for the variant |
| Intelligent Unit loop and skeleton | `lib/intelligent-unit.mjs`, `docs/agent-architecture/README.md` | Already shared; recorded as a resource |
| Rubrics | `srs-verification-rubric.md`, `architecture-verification-rubric.md` | Stay in guidelines; class standard |
| Reference sources | TOR, SRS, plan template | Unchanged |
| Defaults catalogue | Code | `knowledge/defaults/defaults.yaml` |
| Project CI contract | `ci.json` format, `project-ci.yml` | Documented as a shared resource |
| Design systems | Figma only: wewebplus-org, "Design System" page (OD-5) | `knowledge/design-systems/wewebplus/` describing it (tokens, text styles, components, Figma links), plus a UX baseline: no sideways scrolling at phone width (7655 NFR-002); a refused person sees a page that explains the refusal, never raw JSON (F-024); journeys, refusal screens included, are walked in a real browser at UAT (F-024, F-042) |

## 6. Organizational memory: lessons

Proposed lessons, each distilled from findings. Delivery lessons are packaged into phase agents; platform lessons are for coding agents working on ISO Workflows.

### Delivery

| Id | Lesson | Findings | Phases |
| --- | --- | --- | --- |
| L-001 | Ask about the delivery context at the TOR: hosting for UAT and release, sign-in, where users come from, who owns work after closure. Asked later, it reaches the build undecided. | F-001, F-002, F-003, F-005, F-026 | tor, project-plan, srs |
| L-002 | Decide technology at the architecture and check that the build can install and test it. A deferred choice is made by the build, without a gate. | F-004, F-022, F-037 | architecture, implementation |
| L-003 | An acceptance criterion that only a live deployment can show needs an environment the workflow can reach, decided at the architecture. Otherwise it is approved on someone's word. | F-021, F-042 | architecture, tester, acceptance |
| L-004 | Walk the UI in a real browser, refusal screens included. Correct behaviour can still be an unusable page. | F-024 | tester, acceptance |
| L-005 | A risky claim with pending proof must become an open item due at the test or UAT gate, or no later phase returns to it. | F-043 | architecture, tester |
| L-006 | A gate card must show acceptance and evidence, not counts. | F-015, F-023 | all |
| L-007 | A document's own index of document status goes stale; keep status in `project.yaml`. | F-027 | project-plan |

### Platform (how ISO Workflows is built)

| Id | Lesson | Findings |
| --- | --- | --- |
| L-101 | Every merge to `main` deploys production and can strand a running phase. Do not merge while a phase runs until the run records its start. | F-029, F-031 |
| L-102 | Build each agent on its own before merging. The root build does not apply a single agent's checks. | F-031, F-032 |
| L-103 | A workflow tool's body must import only modules that import nothing (no `node:crypto`). | F-031 |
| L-104 | Eve state does not survive between calls of a workflow tool; keep such state in a workspace file. | F-041 |
| L-105 | A failed external call is reported, never read as an empty result. Slack read calls are form-encoded. Every scheduled run logs what it did. | F-033, F-017 |
| L-106 | A session reader ignores transport records (heartbeats). | F-030 |
| L-107 | Run a project's tests from inside its own folder, with its own settings. Node 24 does not search a folder argument. | F-012, F-016 |
| L-108 | Only the newest run of a required check counts; a reopened pull request can replay a stale failure. | F-013 |
| L-109 | One click can reach the gate twice; recording must be idempotent. | F-010 |
| L-110 | Production logs need a team-scoped Vercel token saved as a network secret in the form `Bearer <token>`. | F-020 |

## 7. Things found out of date while reviewing

These are small and can go in WP-10:

- `README.md` says the first Task Tracker Lite tree "is not on this branch"; `projects/task-tracker-lite/` is present.
- `package.json` describes the repository as "Software Factory Prototypes 1-6 ... They do not deploy the sample application", which predates D-2.
- `knowledge/manifest.json` names its agent "specification" while every agent uses it.
- `docs/agent-ownership.md` says Phase 4 and later agents are not covered.
- `release.md` says "Do not deploy it from this prototype", which needs restating after D-2 and D-4 (agents still never deploy; a person or the named role does).
- `implementation.md` fixes the test runner, while architecture structure 2 lets the test command be decided. Both hold only because of the platform limit (DEF-010); the text should say so.
