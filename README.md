# org-brain

Thirteen Eve agents: one per karant.ai step, plus a build reviewer and change control. Each opens a GitHub pull request. The model tools never merge. A merge happens only in the Slack gate, and only when a recorded human approval matches that pull request and commit.

| Phase | Agent | Role | In the Slack router |
| --- | --- | --- | --- |
| 1 | TOR | Sets up the project from a TOR pasted in Slack, interviews for missing fields, and freezes the approved TOR. | yes |
| 2 | Project Planner | Drafts the project plan from the approved TOR, with final person-days from the gate approver. | yes |
| 3 | Specification | Turns the approved TOR and plan into an elicited, validated Software Requirements Specification. In the UI/UX workflow it writes a web design specification from the brief instead, graded by three independent graders. | yes |
| — | UI/UX | UI/UX workflow only: builds the screens as a static web app from the approved web design specification, graded by three independent code graders, in one run. | after the SRS card |
| 4 | Architecture | Drafts an architecture from an approved SRS baseline. | yes |
| 4 | Planning | Turns that architecture into a feature-issue plan. | yes |
| 5 | Implementation | Builds the feature issues as one commit each, in dependency order, and opens one build pull request after the tests pass. | yes |
| 5 | Reviewer | Reviews the build pull request issue by issue, runs its tests, and posts one evidence-only comment. It never approves or blocks. | yes (after the build card) |
| — | Change control | Reviews implementation feedback against the frozen TOR and the approved SRS. A contradiction is rejected and the TOR is not edited. | not planned |
| 6 | Tester | Writes system tests and test cases for every requirement, logs defects by severity, and opens a test pull request whose report the tool writes from the run. An open Critical defect blocks the gate. | yes |
| 7 | Acceptance Evaluator | Gives every in-scope TOR item and SRS acceptance criterion a result (met, partly met, not met) backed by approved test cases, records client feedback as input, and opens a UAT pull request. Acceptance is the owner's Approve. | yes |
| 8 | Release | Hands over the accepted build as source and docs only. Writes release notes with every limitation from UAT; the tool checks every approved baseline against the delivered files and writes the delivery record with a file manifest. It never deploys. | yes |
| 9 | Closure | Closes the project after delivery: the outcome, every open item handed over with an owner, and every finding cited as a lesson learned. The tool checks the report against the record and adds the baselines; the owner's Approve closes the project. | yes |

Each step agent's instructions, skills, subagents, model and reasoning effort come from the harness registry (`harness/README.md`). The UI/UX workflow (Setup, SRS, UI/UX design, Release, Closure) is described for its users in `docs/uiux-workflow-manual.md`.

The workspace layout is one Eve agent per stage under `agents/`. `agents/factory/` is reserved and is not implemented. Routes, permissions, and stage notes are in `docs/prototypes/README.md`.

## Slack

The Slack app is karant.ai. Humans use one thread. `lib/orchestrator.mjs` is the Phase 1–3 router: an open TOR goes to the TOR agent, an approved TOR goes to the Project Planner, and an approved project plan or an SRS in `needs-review` goes to the Specification Agent. An approved SRS goes to the Architecture Agent, an approved architecture to the Planning Agent (Phase 4), an approved feature-issue plan to the Implementation Agent (Phase 5), an approved build to the Tester (Phase 6), an approved test baseline to the Acceptance Evaluator (Phase 7), an approved UAT baseline to the Release Agent (Phase 8), and an approved delivery to the Closure Agent (Phase 9). The phase order is `lib/phases.mjs`. A new project starts with Setup, step 0 of every workflow (CD-047, `lib/project-start.mjs`): a top-level message that mentions karant.ai, alone for the menu or with a request, opens Setup in a thread. The platform's own code runs it: connections, workflow, starting input, team, and the project's name. Create project makes the project's repository, saves the starting input there, and starts the workflow's first step; nobody approves Setup. A gate card that a phase tool returns in a handed-over session is posted in the thread. A Slack message does not advance the phase. The next agent starts from the gate transition, and the bot identity is karant.ai.

- Events and interactivity: `https://wewebplus-software-factory.vercel.app/eve/specification/v1/slack`
- Health: `https://wewebplus-software-factory.vercel.app/eve/specification/v1/health`

The app manifest is `docs/slack-app-manifest.yaml`. Direct messages are disabled in code. The only allowlisted channel is `C0CG6SG8PNW` and the only allowlisted user is `U0CFRUV378D`. An empty allowlist denies everyone. The channel never uses `{ auth: null }`.

Phase 4 and later agents still serve `/eve/architecture/v1/slack`, `/eve/planning/v1/slack`, `/eve/implementation/v1/slack`, `/eve/change-control/v1/slack`, and `/eve/release/v1/slack`. They are not in the Phase 1–3 router. Every agent's channel still imports the same gate handler (`lib/slack-gate.ts`).

Gate buttons are Approve, Reject, and Request revision. Plain code renders only the actions that are valid for the stage. With the platform's database, a gate is decided by the people named for that phase of the project whose role is eligible for it (`lib/authorize.mjs`, CD-045, plan #347); a phase nobody is named for is decided by nobody. An absent approver is replaced for that one step of that one project (CD-049). While the step's card waits, only an organisation admin can do that, on the web in Settings → Approvals with a written reason; the card then goes to the new approvers, and approvals given on it by the people taken off stop counting (CD-050). Without the database, only `U0CFRUV378D` decides (`lib/gate-actions.mjs`). `FACTORY_GATE_APPROVER_IDS` cannot add approvers. `FACTORY_GATE_DENY_SLACK_IDS` can still exclude an id. A bot or assistant click does not count. A TOR can be pasted as text or attached to the new-project message as one `.md` or `.txt` file up to 1 MB. The Slack channel downloads the file, and Setup saves its text unchanged in the project's repository with its SHA-256. That default is overridable later; this change does not accept PDF or DOCX.

## CI: the platform and the projects are checked separately

| Check | Workflow | Runs when | Checks |
| --- | --- | --- | --- |
| `check` | `.github/workflows/ci.yml` | a pull request changes anything outside `projects/` (otherwise it passes at once) | the karant.ai platform: knowledge, unit tests, types, and the Eve build |
| `project` | `.github/workflows/project-ci.yml` | a pull request changes `projects/**` | each changed project with its own `projects/<id>/ci.json` (runtime, version, install and test commands), run from a copy of the project folder outside this repository |

A project's documents (`project.yaml`, `intake/`, `docs/`) are karant.ai output; its `src/`, `tests/`, `ci.json`, and `package.json` belong to the project. The gate waits for `check`, and for `project` as well on a build or test pull request. The platform's Vercel preview is not built for a change to `projects/` only, and it never decides a project's gate.

## Organizational brain

`knowledge/` is the company's organizational brain (`knowledge/README.md`): standards no project can waive, the owner's decisions, the defaults catalogue that seeds every project's open-items register, lessons learned from earlier runs, the design system, and the shared `load-knowledge` skill. Every phase agent gets the entries for its phase in its sandbox. The owner approves a change by merging its pull request; agents never write there.

## Workflow findings

What a project's run teaches about karant.ai itself is a workflow finding, recorded in the platform's database with `ob findings record` (CD-061; `ob findings list` shows them). A client project also keeps its own in `projects/<id>/findings.md`: where the workflow went wrong or asked too late, the phase that should have caught it, and what was done (fixed with its pull request, planned, temporary with a removal condition, or accepted). `tests/findings.test.mjs` checks every project's file. Closure (Phase 9) reads it for lessons learned and proposes lessons for `knowledge/lessons/`, and the next iteration of the workflow is built from it.

## Environment

Secrets stay in the host environment. None are required to install, typecheck, verify knowledge, or run `pnpm build` (that command skips sandbox snapshot preparation). A deployable snapshot is `pnpm build:release`, which Vercel runs with its own credentials.

| Variable | Purpose |
| --- | --- |
| `SLACK_BOT_TOKEN`, `SLACK_SIGNING_SECRET` | Portable Slack credentials. Do not set these together with `SLACK_CONNECTOR`. |
| `SLACK_CONNECTOR` | Vercel Connect Slack connector UID. |
| `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_APP_INSTALLATION_ID` | Preferred GitHub identity. Our GitHub App. The private key is a PEM and stays in the host environment. All three are required together. |
| `GITHUB_CONNECTOR` | Optional GitHub App via Vercel Connect (`principalType: "app"`). Used when the app env above is not set. |
| `GITHUB_TOKEN` | Personal-token fallback for the authored GitHub tools. It remains until the GitHub App is verified. |
| `FACTORY_REQUIRE_APP` | Set to `1` to refuse the personal-token fallback. |
| `FACTORY_GATE_APPROVER_IDS` | Ignored for gate approval. Approvers are the people named per phase whose role is eligible; without the database, `U0CFRUV378D`. This variable cannot widen the list. |
| `FACTORY_GATE_DENY_SLACK_IDS` | Slack user ids that never count, even if they are also listed as approvers. |
| `FACTORY_REQUIRED_CHECK` | Name of the platform's GitHub check that must be green before a gate merge. Unset pins `check`. A build (`impl/`) or test (`test/`) pull request also needs the project's own `project` check. No other check or commit status decides a project's gate. |
| `GITHUB_PROJECTS_OWNER`, `GITHUB_PROJECTS_INSTALLATION_ID` | Optional, set together (CD-036). The GitHub organization where each project gets its own repository when its feature plan is approved, and the id of the GitHub App's installation in that organization. The App needs Administration, Checks, Contents, Issues, and Pull requests there, with access to all repositories. They need `GITHUB_APP_ID` and `GITHUB_APP_PRIVATE_KEY`. Unset: every project stays in this repository. The checks of project repositories run in this repository (`.github/workflows/project-repo-ci.yml`) and need two Actions secrets here: `ORG_BRAIN_APP_ID` and `ORG_BRAIN_APP_PRIVATE_KEY`. |
| `DATABASE_URL` | The platform's Postgres database (CD-038): organisations, members, roles, projects, connections. The schema and starting data (`platform/seed.json`) are created on first use. Until the entry points use it, nothing reads this. |
| `GITHUB_REPOSITORY` | Required `owner/repo`. The tools refuse to guess. This repository is `Awannaphasch2016/org-brain`. |
| `SPECIFICATION_AGENT_MODEL` | Model override where the harness sets none: the fixed subagents (SRS writer and verifier, architecture writer and verifier, build reviewer) and the agent of a step whose binding sets `model: null`. A model set in `harness/bindings.mjs` wins over it. Default: the `default` model in `harness/models.mjs`, DeepSeek V4.1 Flash (`deepseek/deepseek-v4.1-flash-1017`) at high reasoning effort. Architecture, planning, implementation, change control, and release fall back to this value unless `ARCHITECTURE_AGENT_MODEL`, `PLANNING_AGENT_MODEL`, `IMPLEMENTATION_AGENT_MODEL`, `CHANGE_CONTROL_AGENT_MODEL`, or `RELEASE_AGENT_MODEL` is set (the build reviewer reads `REVIEWER_AGENT_MODEL` first). |
| `KARANT_MODEL_ROUTE` | Which platform serves every model call (CD-048, `lib/model-route.mjs`). Unset or `gateway`: Vercel AI Gateway. `openrouter`: OpenRouter; Claude models are served by Anthropic only, and DeepSeek V4.1 Flash, the default model, by DeepInfra only (`OPENROUTER_HOSTS`). One platform at a time: a call that fails, for example for lack of credit, fails and says so in Slack; nothing moves it to the other platform. Any other value stops every model call with the reason. A change takes effect with the next deployment. |
| `OPENROUTER_API_KEY` | The OpenRouter API key. Needed when `KARANT_MODEL_ROUTE` is `openrouter`, and for the UI/UX model test's workflows, which always call OpenRouter (`lib/model-test.mjs`). Set a credit alert in OpenRouter: karant.ai does not fall back to AI Gateway when the credit runs out. A small balance also caps what can be spent at once; a call OpenRouter refuses for that is sent again after its wait, up to six tries. |
| `FACTORY_VERCEL_TOKEN` | Optional. A Vercel token for the projects karant.ai creates (PR-8). Without it, no Vercel project is created and cards show no preview. Scope it to one team. |
| `FACTORY_VERCEL_TEAM_ID` | Optional. The Vercel team the projects are created in. |
| `FACTORY_NEON_API_KEY`, `FACTORY_NEON_ORG_ID` | Optional, together. A Neon organisation API key and that organisation's id. With them, each project whose architecture stores data in Postgres gets its own Neon project (branches `production` and `preview`), and its Vercel project gets `DATABASE_URL` and `DATABASE_URL_UNPOOLED` for production and for previews. The code creates and reads; it never deletes. |
| `FACTORY_NEON_REGION` | Optional. The Neon region for new projects. Default `aws-ap-southeast-1` (Singapore). |
| `VERCEL_OIDC_TOKEN`, team id, project id | Sandbox, and AI Gateway while it serves the model calls. Supplied on Vercel. |

## Commands

```bash
pnpm install
pnpm verify:knowledge
pnpm prepare:knowledge
pnpm test
pnpm typecheck
pnpm build
pnpm check
```

`pnpm verify:source-immutability -- origin/main` rejects modifications of an existing knowledge snapshot.

In eve `1.0.0-rc.7`, `glob` and `grep` are opt-in, so this agent exports them. `no_reply` is included so a followed Slack thread can stay silent when a message is not for the agent.

## Knowledge approval

The reusable corpus is approved. `knowledge/manifest.json` records `approvedBy` as `Coding Agent on behalf of Anak Wannaphaschaiyong (U0CFRUV378D)` and states the delegation in `approval.delegation`. Reference PDFs are stored as extracted text plus `provenance.json` only.

## Sample project

The first Task Tracker Lite project is in `projects/task-tracker-lite/`. Its original `project.yaml` and `docs/tor.md` are also a byte-identical fixture at `fixtures/test/task-tracker-lite/` for the old-format tests. The rest of that project remains in git history. The fixture TOR is baseline TOR-001. `tor.gitCommit` in that yaml is `33df89bb531e635f8fea2f751d9559c15c3a4065`.

## Still outside this change

Linking the Vercel project, installing Slack and GitHub credentials, deploying, the live Slack and sandbox smoke, and the manual Task Tracker Lite end-to-end test remain for the deployment tasks. `project.yaml` records the TOR SHA-256 and `tor.gitCommit`.
