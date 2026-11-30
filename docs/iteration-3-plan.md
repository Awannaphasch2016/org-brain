# ISO Workflows: next iteration proposal (draft for discussion)

Status: direction agreed, 2026-11-30. The owner answered Q-1 to Q-9 (section 4, Wave 0). The overnight runbook is section 6. The overnight results, and where they differ from this plan, are in `docs/iteration-3-report.md`.

## 1. Summary

The 7655 run proved the gates, baselines and traceability work. What it did not give the user was something to **look at**: no document they could open, no app they could click, no picture of a screen. They got long text instead. Three root causes explain most of the ten requests:

1. **The agents run in a sandbox with `networkPolicy: "deny-all"`** (`agents/*/agent/sandbox/sandbox.ts`). The build could not install Next.js or `pg` (F-037). The Tester could not build, open a browser, or reach a deployment. As a result, nine acceptance criteria were approved on the owner's word (F-042). Previews, screenshots, videos, PDF rendering and a design step all need a browser, packages, or a deployment, so all of them depend on this.
2. **Every project lives inside the platform repository** (`projects/<id>/`). There is no repository, and so no Vercel project, that a product can deploy from. Previews and production URLs need one.
3. **The Slack layer posts what the platform needs as well as what the user needs**: JSON binding records, resume markers, refs, head SHAs, "Commits by people", duplicated replies and cards, and agent replies of 300–500 words before every card.

Recommended order: clean up the thread and the gate card first (these need no decisions), then open the sandbox network and move each project into its own repository (one decision each), then add previews, evidence and the design step on that base.

## 2. What the 7655 thread actually showed

Read from the Slack thread of the run (Phase 4–9 part):

| Observation | Example | Cause |
| --- | --- | --- |
| Internal records shown to the user | A ```json `factory-thread-project` block after every approval | `renderThreadProjectBinding` posts it as message text |
| Plumbing in user text | `(resume implementation wrun_41M8… 9072)`, `(ref a:wrun_…-ask-1)` | `thread-work.mjs` keeps state in visible text |
| Duplicates | Tester reply posted twice, testing gate card posted twice, "Gate recorded approved for #191" twice | Two readers (request handler and 2-min watch) delivering the same turn |
| Long replies before each card | Build reply about 450 words; UAT reply about 400 | No limit on the final reply; card and reply repeat each other |
| Card leads with internals | `Head 8135f38…`, "The model cannot merge", "Commits by people: none" | `renderGateCard` layout |
| No link to the deliverable | The card names the PR number but has no link to the document | Not implemented |
| Questions the user cannot answer usefully | "Run `npm install && npm run build` on a Vercel preview… What were the results?" | The agent cannot reach a deployment |
| Messages that do not say who is working | "Working on it" plus a separate "still working" message, then silence | Two message types; F-038 |

## 3. Analysis of each proposal

Effort: **S** about half a day of agent work, **M** about 1 day, **L** 2–4 days. Value: user-facing value, from 1 (low) to 5 (high).

### 3.1 Approval experience and PDF deliverables

- **Today.** `renderGateCard` (`lib/slack-gate.mjs:95`) gives a header `Gate <stage>`, then repo/PR/head SHA, a fixed sentence, a per-phase `note` of metrics, "Commits by people", then the buttons. The agent's free-text reply is posted before the card. Documents exist only as Markdown in the PR.
- **Missing.** A decision-first layout. A link to the document. A short reply. A rendered, client-ready document with document control (ID, version, status, approver, revision history).
- **Options.**
  - Card: (a) restyle only; (b) restyle, move the agent's summary into a structured `summary` field returned by the phase tool, and post **only the card**, with no free reply.
  - PDF renderer: (a) Chromium print-to-PDF of an HTML template, in the agent's sandbox (Playwright); (b) pure-JS PDF (pdfmake) in a Vercel function; (c) a GitHub Action in the project repo.
  - PDF delivery: Slack file upload in the thread (the app already has `files:write`); GitHub Release asset per baseline; Vercel Blob.
- **Recommendation.**
  - Card (b). Layout: title in plain words ("Software Requirements Specification: ready for your decision"), a 2–3 line summary, **"What needs your attention"** (open items due, criteria below 8, choices the agent made), 3–5 key facts, link buttons (**Open PDF**, **View changes on GitHub**, later **Open preview** and **Watch walkthrough**), the decision buttons, and a small grey context line with repo, PR and commit.
  - PDF (a). The SRS has Mermaid diagrams, which only a browser renders well, and the same browser is needed for screenshots and videos (3.2, 3.3), so one capability serves all three.
  - Each gate posts a **DRAFT – for approval** PDF. After Approve, the gate chain posts the **Approved** PDF, with the approval block filled from the recorded decision: approver, time, PR, merge commit, SHA-256 of the source Markdown.
  - The PDF is not committed (AGENTS.md). It is regenerated from the baselined Markdown, and its footer carries the source SHA-256, so it stays traceable.
  - Template: a cover page with a document control table (ISO 9001:2015 §7.5 control of documented information), a revision history, headers and footers with document ID and page X of Y, and the SRS section order kept from `srs-structure.mjs`.
- **Dependencies and risks.** Chromium in the sandbox snapshot needs the build-time `prepare` step to install it (spike: confirm `prepare` has network). PDF fidelity of large tables. Owner and client wording is refined in the next run.
- **Effort.** Card: M. PDF: M–L.  **Value.** 5.
- **Verify.** Snapshot tests of the Block Kit JSON for each stage. A test that the card has no SHA in a section block and no free reply is posted. PDF golden test: page count, presence of the doc-control table and of the SHA in the footer. Visual check of the PDF for the 7655 SRS, attached to the PR.

### 3.2 Interactive software previews (Vercel)

- **Today.** T3 part 1: two open items ask a **person** to supply the UAT and production links. Release "never deploys" (`agents/release/agent/instructions.md`). `project.yaml` has `release.deployed: false`.
- **Missing.** A Vercel project for each product, and a way for the platform to learn the preview and production URLs.
- **Options.**
  - (a) **Vercel Git integration on a per-project repository.** Every PR gets a preview automatically and a merge to `main` deploys production. The platform reads the URL from the GitHub deployment statuses Vercel posts, so it needs no Vercel token.
  - (b) The platform deploys through the Vercel API from the sandbox (needs a token in production, and more code).
  - (c) A Vercel project per `projects/<id>` folder in this monorepo (root directory setting). It works without a repo split, but every platform PR then touches those projects' build queues, and handover to a client is harder.
- **Recommendation.** (a). The mapping becomes:

  | Stage | Deliverable | Source |
  | --- | --- | --- |
  | Implementation | Preview of the build PR | Vercel preview deployment of `impl/…` |
  | UAT | Preview of the accepted build, with demo accounts | Preview of the UAT PR (same commit as the build) |
  | Release | Production URL | Merge of the release PR to `main`; the release gate's Approve is the production trigger (this settles D-4 without a new role) |

  For outside reviewers on a protected preview, use Vercel's shareable preview links. Setting up the Vercel project stays a one-time manual step for the owner at first (an open item due at the architecture gate, with a checklist). Automating it via the Vercel API is lower priority.
- **Dependencies.** 3.7 (per-project repo). The owner creates the Vercel project. The architecture must choose a Vercel-deployable stack (T2 already requires the decisions).
- **Risks.** Preview databases: the next run needs a preview database (for example a Neon branch per preview via the Vercel integration), or the app must use a simple store. Q-6.
- **Effort.** M (after 3.7).  **Value.** 5.
- **Verify.** The gate card of a build PR shows a working preview link (integration test with stubbed GitHub deployment statuses). The live run's UAT card opens the app.

### 3.3 Video walkthroughs and visual evidence

- **Today.** Nothing visual. AC-023/024 (browsers, phone width) were "passed (owner report)".
- **Missing.** A browser that can reach the preview.
- **Options.** (a) Playwright scripts that walk the user journeys from the acceptance criteria against the preview: screenshots (desktop and phone) plus `recordVideo`, converted to MP4 for inline Slack playback; (b) AI screen-recording services (extra vendor, cost); (c) a Figma prototype recording (design stage only).
- **Recommendation.** (a), in two steps.
  - **Screenshots first** (cheap, and they close F-042: the evidence AC-023/024 lacked).
  - **Video second:** one 30–90 s MP4 per main journey.
  - Where it pays off most:

    | Stage | Video? |
    | --- | --- |
    | Design | No; the clickable option previews do this job |
    | Implementation | Yes; the first time the user sees the product move |
    | UAT | Yes; the journeys mapped to acceptance criteria, with refusal screens |
    | Release | No new video; a production smoke screenshot plus a link to the UAT video |

  Files go to the Slack thread and to the GitHub Release of that baseline. The evidence record lists each file with its SHA-256.
- **Dependencies.** 3.2 (a URL to visit) and the sandbox network (Q-1: allow the preview host). Demo identities for sign-in (D-3).
- **Risks.** Flaky scripts against a fresh preview; video size limits in Slack. Keep the videos short.
- **Effort.** Screenshots M, video M.  **Value.** 4.
- **Verify.** The UAT card carries one screenshot per AC that needs a live check. The evidence file lists AC → file → SHA-256. A video plays inline in Slack.

### 3.4 Progress indicator in Slack

- **Today.**
  - `runPhaseWork` posts "Working on it. (ref …)".
  - If the read budget runs out, a second message is posted: "The agent is still working… (resume …)".
  - `phase-watch` runs every 2 minutes, rewrites that notice with "Last activity HH:MM UTC", and after 10 minutes without progress marks it stalled (#183, F-038).
  - Eve's own Slack thread status and task card do not apply here: phase sessions are started by the hop, not by Eve's Slack channel.
- **Missing.**
  - One message per run.
  - Elapsed time.
  - What the agent is doing.
  - An honest terminal state (finished, waiting for you, failed, stalled).
- **Options.**
  - (a) Extend the existing notice.
  - (b) **One status message per run, posted at hop start and only ever edited (`chat.update`, which sends no notification).** Run state lives in Slack message `metadata` instead of the visible text. Updates come from the request handler while it reads (every ~30 s within its budget), then from `phase-watch` (every 2 min). Text is derived from the session stream:
    - the latest tool call mapped to a human label ("Running the tests", "Writing SRS section 7", "Checking the architecture against the rubric", round 2 of 3)
    - a question → "Waiting for your answer"
    - the end of the stream → "Done – ready for your review" with a link to the card
    - an error event → "Failed: …"
    - no new stream lines for 10 min → "No progress for 10 min, may have stopped"
  - (c) A per-minute cron for finer updates (costs invocations; not needed).
- **Recommendation.** (b). The state shown is always read from the stream, never from a timer alone, so it cannot say "working" for a run that ended or failed. An F-029-style stop shows as "no progress".
- **Dependencies.** None. Shares the metadata change with the thread clean-up (3.1/PR-1).
- **Risks.** Slack `metadata` must be read back with `include_all_metadata` on `conversations.replies` (verify in a test with a recorded payload).
- **Effort.** M.  **Value.** 4.
- **Verify.** Unit tests that drive the stream reader through running → question → ended / error / stalled, and assert exactly one status message is posted and the rest are `chat.update` calls.

### 3.5 UI/UX design step

- **Today.** None. The 7655 UI is plain CSS written by the implementation agent with no visual brief.
- **Missing.** A phase, an agent, a choice interaction (A/B/C), a design system, and an approved design as input to planning and the build.
- **Options for producing alternatives.**
  - (a) **Coded options**: three small Next.js + Tailwind variants of the 2–3 key screens, each deployed as a preview, with screenshots on a choice card.
  - (b) **Figma-first** through the Figma MCP server, as an Eve MCP connection with the owner's OAuth.
  - (c) Images only (generated mockups).
- **Recommendation.** (a) as the core, (b) as an experiment that mirrors the chosen option into Figma.
  - Why (a): the options are clickable (the "interactive prototype" for free); the approved design is code the build starts from, not a picture to re-implement; it works without a Figma seat or OAuth in a headless agent; the tests can screenshot it.
  - Figma then holds the traceable record designers can edit:

    | Figma page | Contents |
    | --- | --- |
    | `00 Brief` | The design brief |
    | `01 Round 1` | Options A/B/C |
    | `02 Round 2` | The refined options |
    | `✅ Approved` | The approved design |
    | `Design system` | Tokens and components |

  - Flow:
    1. Design brief questions: audience, tone, density, brand colours, examples they like.
    2. References: Mobbin links the **user** pastes (Mobbin has no public API, and scraping breaks its terms).
    3. A choice card: three screenshots plus preview links, with buttons *Choose A / B / C* and *Another round* (with a feedback field).
    4. Up to 3 rounds.
    5. The approved option becomes `design/tokens.json` plus `design/screens/*`.
    6. Planning cites the screens in each UI issue.
  - Place: **after architecture, before planning**, so the feature issues can reference the screens. In `lib/phases.mjs` that is one new entry; the rest is a new agent and a document entry.
- **Dependencies.** Sandbox network and a browser (Q-1) for screenshots; 3.2 for option previews (screenshots alone work as a first version). The choice card is a new kind of decision: CLAUDE.md asks the owner before adding approval infrastructure (Q-7).
- **Risks.** The step adds cost and time per run; three coded options take about 3× a single build of 2–3 screens. Keep the options to the key screens.
- **Effort.** L (agent, rubric, choice card, design system output). Figma mirror: M, experiment.  **Value.** 5 for the "visually polished" goal.
- **Verify.** In the Task Tracker run: three options shown, one chosen with feedback, a second round shown, approval recorded, and the build's screens match the approved tokens (screenshot comparison at UAT).

### 3.6 Modular, extensible agent capabilities

- **Today.**
  - **Good:**
    - `lib/phases.mjs` and `lib/documents.mjs` are single registries.
    - `lib/intelligent-unit.mjs` is a shared writer–verifier loop with rubrics.
    - `docs/agent-architecture/README.md` defines the six dimensions.
  - **Weak:**
    - 12 agents each carry their own copies of the same tools: `glob`, `grep`, `no_reply` (12 identical copies each), `web_fetch` (10). `ask_question` has 2 variants and `get_pr_status` 3.
    - Knowledge is copied into each agent folder by `prepare:knowledge`.
    - The sandbox policy is copy-pasted.
    - Nothing declares a step's deliverables, evidence, or capabilities in one place.
- **Missing.** A per-step definition and reusable **capability packs**. Each pack is skill + tools + sandbox network allowance + secrets reference.
  - Examples: `browser` (Playwright/Chromium: PDF, screenshots, video), `vercel` (read deployments, preview links), `figma` (MCP connection), `npm` (package install).
- **Options.**
  - (a) A full framework that generates agent folders.
  - (b) **Incremental:**
    - a shared `tools/` and `skills/` library, with one-line re-exports in each agent
    - a step registry that extends `phases.mjs` with `deliverables`, `rubric`, `capabilities`, `evidence`, and a gate-card summary function
    - a test that checks each agent folder against the registry
  - (c) Leave as is.
- **Recommendation.** (b). Proof of the design: adding the design step (3.5) should touch only the registry entry, the new agent folder, its rubric and its knowledge. If it needs orchestration changes, the registry is incomplete.
- **Dependencies.** None; best done just before 3.5.
- **Risks.** Eve requires tools to live in each agent folder. Re-exports keep that true; confirm with `pnpm build:agents` (each agent built on its own, F-032).
- **Effort.** M.  **Value.** 2 to the user directly, 4 to us (every later improvement is cheaper).
- **Verify.** Duplicate tool files gone; a registry test fails when an agent lacks a declared capability; `pnpm check` green.

### 3.7 One GitHub repository per project

- **Today.** All projects sit in `org-brain/projects/<id>`. `GITHUB_REPOSITORY` is one fixed repo (`lib/github.mjs:179`). Two CI checks separate platform and project. Baseline and recording PRs, branches (`tor/<id>/…`) and gate merges all target this repo.
- **Missing.** Isolation; a repo a client can receive; a repo Vercel can deploy from.
- **Scenarios and the recommended rule.**

  | Scenario | Repository | History |
  | --- | --- | --- |
  | New software project | **New repo** `<org>/<project-slug>`, created at the setup gate from a template | Fresh |
  | Rerun of the workflow on an existing project (for example redo from SRS) | **Same repo** | New iteration: baselines get a new version (`SRS v2`); the earlier baseline stays in git and in `project.yaml` history |
  | Change request on an existing project | **Same repo** | Change-control flow: `CR-nnn` record, affected baselines re-approved; the Release produces a new production deploy |
  | Experiment that tests ISO Workflows itself | **New repo** with an `isowf-exp-` prefix (same code path as a real project), archived after closure | Workflow findings stay in org-brain |

  The thread decides the scenario: a top-level "New project" creates a repo; a message in an existing project's thread, or "change request for <project>", reuses it. org-brain keeps a small registry (`projects/registry.yaml`: id → repo, Slack thread, status) and the workflow findings (`runs/<id>/findings.md`), which are about the workflow, not the client's product.
- **Options for creating the repo.**
  - (a) The GitHub App creates it in a GitHub **organisation**. An App cannot create repos in a personal account; it needs an org with Administration: write.
  - (b) The owner creates it by hand (from a template) when the setup card asks for it, and the platform continues once it exists.
  - (c) A personal access token (refused by `FACTORY_REQUIRE_APP`, and not wanted).
- **Recommendation.** (a) if the owner can create an org (for example `wewebplus-projects`) and install the App there; otherwise (b) for now. Q-3.
- **Code impact.** The GitHub client is chosen per project from the registry instead of `GITHUB_REPOSITORY`. Branch names lose the `<id>/` prefix. The `project` CI moves into the project repo's own workflow (from the template); the gate waits for that repo's checks. Existing projects stay where they are (read-only history).
- **Dependencies.** Q-3. Must come before 3.2.
- **Risks.**
  - This is the largest change.
  - The gate's merge guards (`merge-auth`, recorded decision, CI) must hold for a second repo. Keep the same code path and add tests for a second repo.
  - Platform deploys no longer occur on project merges, which also removes one F-029 trigger.
- **Effort.** L, split into two PRs.  **Value.** 4 (indirect: it enables previews, clean handover, and clean history).
- **Verify.** A gate test suite run against two repos. A live run creates `isowf-exp-task-tracker-…`, and every PR, branch and baseline of that run is in that repo.

### 3.8 Project folder structure

- **Today.** `projects/<id>/docs/` holds 24 flat files. The stage that produced each is only implied by its name. `intake/`, `open-items.md`, `findings.md`, `project.yaml`, `ci.json`, `src/` and `tests/` sit side by side. Approvals live in PR comments and in `project.yaml`.
- **Proposal** (for new project repos; paths come from `lib/documents.mjs`, so nothing is hard-coded):

  ```
  README.md                    what the product is, current stage, links (preview, production, PDFs), generated
  iso/
    project.yaml               workflow state and baselines (as today)
    open-items.md
    approvals.md               generated ledger: gate, decision, who, when, PR, commit, SHA-256
    01-initiation/             tor-source.md, tor.md, tor-analysis.md, tor-elicitation-log.md
    02-project-plan/           project-plan.md, plan-elicitation-log.md, plan-feedback.md, validation.md
    03-requirements/           srs.md, traceability.md, elicitation-log.md, validation.md
    04-architecture/           architecture.md, validation.md
    05-design/                 design-brief.md, design-decisions.md (rounds, choices, feedback), design-system.md, figma.md (links)
    06-build-plan/             feature-issues.md, validation.md
    07-implementation/         implementation-report.md, review.md
    08-testing/                test-cases.md, test-report.md, defects.md
    09-acceptance/             uat-report.md, uat-feedback.md, evidence.md (screenshots and videos: link and SHA-256)
    10-release/                release-notes.md, delivery-record.md
    11-closure/                closure-report.md
  design/                      tokens.json, screens/ (code of the approved design)
  src/  tests/  package.json  .github/workflows/ci.yml
  ```

  Each stage folder has a short README listing its expected deliverables and their status (generated). Binary evidence (PDFs, screenshots, videos) is not committed. It goes to the GitHub Release of that baseline, and `evidence.md` records each file's link and hash.
- **Choice.** Numbered folders show the order at a glance. Inserting a step later means renumbering, which `documents.mjs` absorbs for new projects only. Q-8.
- **Effort.** M (path registry, generated READMEs and ledger).  **Value.** 3.
- **Verify.** A project-files test that every document type lands in its stage folder; the generated README lists every baseline with status and link.

### 3.9 User experience before refactoring

Agreed, and the plan follows it. The two structural changes it does include are each **required** by a user-facing goal:

- The sandbox network: previews, evidence, PDFs, design.
- Per-project repos: previews, handover.

A database, a rewrite of the gate chain or of the hop, and Eve-native Slack sessions for phases are **not** proposed. The registry work (3.6) is kept to what the design step needs.

### 3.10 Next test project: Task Tracker, polished

- Same TOR, plus a short **design brief** in the intake: who uses it, the feel (for example "calm, focused, Linear-like density"), light and dark mode, and phone use.
- Run it as an experiment repo (`isowf-exp-task-tracker-<date>`).
- What we measure:

  | Measure | How |
  | --- | --- |
  | Messages per gate | Count in the thread |
  | Words before each decision | Count in the thread |
  | Time from card to decision | Card and decision timestamps |
  | Stale-status reports | "Is it still working?" questions (target 0) |
  | Criteria approved without evidence | Count (target 0) |
  | Design rounds | Count |
  | Owner's 1–5 rating per gate | Asked in the closure feedback |

## 4. Prioritised plan

### Wave 0: owner decisions (answered 2026-11-30)

| # | Decision | Owner's answer |
| --- | --- | --- |
| Q-1 | Open the sandbox network for build, test, UAT and design agents: npm registry, the project's preview host | **Superseded: keep offline** (owner, later on 2026-11-30, after #197 moved installs and browsers to the GitHub verify job) |
| Q-2 | A browser (Playwright/Chromium) in the sandbox snapshot | **Superseded: not in the sandbox** (the GitHub verify job has browsers) |
| Q-3 | Where project repos live | **A GitHub organisation**, created by the owner; ISO Workflows' own GitHub App is installed there with Administration: write |
| Q-4 | How Vercel projects are created | **Automatically**: the platform creates the Vercel project for each new product repo through the Vercel API (Git integration), with an owner-provided token |
| Q-5 | Release Approve merges to `main` and so deploys production (replaces D-4's separate trigger role) | **Yes** |
| Q-6 | Preview data | **Neon branch per preview** |
| Q-7 | The design choice card is a new kind of decision, recorded like a gate decision | **Yes** |
| Q-8 | Numbered stage folders | **Yes** |
| Q-9 | Free agent replies before cards are removed; the card carries the summary | **Yes** |

Q-4 changes PR-8: it now also creates the Vercel project, links it to the repo, and attaches the Neon integration (Q-6). Whether the Vercel API can attach a Marketplace integration (Neon) to a new project without the dashboard is unverified. If it cannot, the fallback is that the platform creates the Neon branch per preview through the Neon API and sets `DATABASE_URL` on that preview. A spike decides this before PR-8 is built.

What the owner sets up (not code):

| Item | Needed by |
| --- | --- |
| The GitHub organisation | PR-6b |
| ISO Workflows' GitHub App installed on the organisation with Administration: write | PR-6b |
| Vercel's GitHub integration installed on the organisation | PR-8 |
| A Vercel token scoped to the team, as a production environment variable | PR-8 |
| A Neon account linked to Vercel, or a Neon API key | PR-8 |
| A template repository, or permission for the platform to create one | PR-6b |

### Wave 1: quick wins (no decisions needed; can run overnight)

| PR | Content | Effort | Depends on | Acceptance criteria |
| --- | --- | --- | --- | --- |
| PR-1 Thread hygiene | Binding JSON, resume and ref markers move into Slack message `metadata`; dedupe a turn delivered by two readers; one "Approved" line per decision | S | – | No JSON or `wrun_` text in any user-visible message (test over all renderers); a turn read twice posts once (test); the existing gate and watch tests are green |
| PR-2 Live status message | One status message per run, edited in place; elapsed time; current activity label from the stream; terminal states done / waiting / failed / stalled | M | PR-1 | One `chat.postMessage` per run plus N `chat.update` calls (test); each terminal state is reached from a stubbed stream; an error event never shows "working" |
| PR-3 Gate card v2 | Decision-first layout; "What needs your attention"; link buttons; context line for repo/PR/commit; phase tools return `summary`; the agent's free reply is not posted when a card is | M | – | Block Kit snapshot per stage; no SHA in a section block; card under ~120 words (test); instructions updated for all phase agents |
| PR-4 Request revision for all gates | Send the revision instruction to planning, build, test, UAT, release and closure (F-039) | S | – | A test per stage that Request revision reaches the agent |

### Wave 2: necessary foundations (each needs one decision)

| PR | Content | Effort | Depends on | Acceptance criteria |
| --- | --- | --- | --- | --- |
| PR-5 Capability packs and sandbox network | Shared `tools/` and `skills/` with re-exports; step registry with `capabilities`; packs `npm`, `browser`; per-agent network allowlist | M | Q-1, Q-2 | Duplicate tool files removed; `pnpm build:agents` green; a sandbox smoke test that installs a package and launches Chromium (run locally with `eve dev`) |
| PR-6a Per-project GitHub client | Registry `projects/registry.yaml`; client per project; gate, recording and CI checks work on a second repo; org-brain stays the default for old projects | L | – | The whole gate test suite runs for two repos; the old projects are unchanged |
| PR-6b Project repo creation and layout | The setup gate creates (or waits for) the repo from a template with the `iso/` layout, CI workflow and README generator; findings move to `runs/<id>/` | M | PR-6a, Q-3, Q-8 | A stubbed setup creates the repo and the first PR there; document paths come from `documents.mjs` |
| PR-7 PDF documents | HTML template with document control; render in the sandbox; DRAFT PDF on the card; Approved PDF after the merge; Release asset | M–L | PR-3, PR-5 | Golden test on the 7655 SRS: cover page, control table, revision history, page X of Y, source SHA in the footer; Slack upload test |

### Wave 3: product capabilities on the foundation

| PR | Content | Effort | Depends on | Acceptance criteria |
| --- | --- | --- | --- | --- |
| PR-8 Vercel previews | Read preview and production URLs from GitHub deployment statuses; **Open preview** on build and UAT cards; production URL on the release and closure cards; replace the manual link open items when a URL exists | M | PR-6b, Q-4, Q-5 | Stubbed deployment statuses produce the right link per stage; a missing deployment shows "Preview not ready", never a broken link |
| PR-9 Visual evidence | Playwright journeys from acceptance criteria; desktop and phone screenshots; `evidence.md`; attached to the UAT card | M | PR-5, PR-8 | Every AC tagged "live" has a screenshot or is listed as not met; no "owner report" passes without evidence |
| PR-10 Design step | New phase between architecture and planning; brief questions; 3 coded options; choice card; up to 3 rounds; tokens and screens as output; planning cites screens | L | PR-5 (screenshots), Q-7; previews from PR-8 if present | One registry entry plus the agent folder; a choice is recorded with feedback; the planning loader reads `design/` |

### Wave 4: experiments and lower priority

- **PR-11 Walkthrough videos** (M): MP4 per main journey at build and UAT. Depends on PR-9.
- **PR-12 Figma mirror** (M, experiment): push the chosen option into Figma through an Eve MCP connection; page layout as in 3.5. Depends on PR-10 and a Figma OAuth decision.
- Automatic Vercel project creation (Vercel API with an owner-scoped token).
- F-043: pending architecture proofs become open items due at test or UAT.
- A cost line per run (F-040).

### Dependency graph

```
PR-1 ─► PR-2
PR-3 ─────────────► PR-7 (PDF)
PR-4
Q-1/Q-2 ─► PR-5 ─┬─► PR-7
                 ├─► PR-9 ─► PR-11 (video)
                 └─► PR-10 (design) ─► PR-12 (Figma)
PR-6a ─► PR-6b ─► PR-8 (previews) ─► PR-9
```

Independent of each other: PR-1, PR-3, PR-4, PR-5, PR-6a.

### What an overnight run can finish without you

PR-1, PR-2, PR-3 and PR-4 fully. PR-6a fully (no decision needed; behaviour is unchanged for old projects). PR-5 and PR-7 once you answer Q-1 and Q-2. All of these are verified by unit and snapshot tests and `pnpm check`. The live Slack behaviour is only seen after you merge (a merge deploys production), so the next Task Tracker run is the live check. PR-6b, PR-8 and PR-10 need Q-3, Q-4 and Q-7 answered, plus the org and Vercel set-up on your side, and are better done in a second session.

## 5. Risks across the plan

- **Merges mid-run strand runs (F-029).** Merge the overnight PRs before starting the next project run, not during it.
- **Cost.** The design step and evidence add model and sandbox time. Measure per run before widening.
- **Slack limits.** Max 50 blocks per message; uploads go through `files.getUploadURLExternal`/`completeUploadExternal`; edits do not notify, so a final state that needs attention is posted as a new message (the card) rather than an edit.
- **Network opening.** Keep the network allowance per agent and per host. The Reviewer and the verifiers stay offline.

## 6. Overnight runbook

### Scope

| Tonight | PR | Mode |
| --- | --- | --- |
| Yes | PR-1 Thread hygiene | Ready for review |
| Yes | PR-2 Live status message | Ready for review |
| Yes | PR-3 Gate card v2 | Ready for review |
| Yes | PR-4 Request revision for all gates | Ready for review |
| Yes | PR-5 Capability packs and sandbox network | Ready for review |
| Yes | PR-7 PDF documents | Ready for review |
| Yes | PR-6a Per-project GitHub client | Ready for review |
| Stretch | PR-6b Project repo creation and layout | Draft: organisation name from `FACTORY_PROJECT_ORG`; tested with stubs only |
| Stretch | PR-8 Vercel previews and automatic Vercel project | Draft: tested with stubbed GitHub and Vercel APIs; the Neon spike result is written in the PR |
| No | PR-9 to PR-12 | Next session, after the live run of PR-1 to PR-8 |

### Rules for the run

1. **Branches and PRs.** One branch and one pull request per PR row: `claude/iter3-<nn>-<slug>`. Independent PRs branch from `main`. A dependent PR branches from its parent's branch, with the parent as its base, and its description names the merge order.
2. **Never** merge, deploy, post in Slack, pull Vercel environment variables, or read or print secrets (CLAUDE.md).
3. **Tests first.** Each acceptance criterion in section 4 becomes a test before the code.
4. **Before every push**, run `pnpm check` on Node 24 (`npx node@24`), including `build:agents` (F-032).
5. **Eve APIs.** Read `node_modules/eve/docs` before using any Eve API not already used in the repo.
6. **Stop rule.** If a PR cannot get `pnpm check` green after three focused attempts, push it as a draft with the failure in its description, and move on to the next independent PR.
7. **New decisions.** A question that needs a new owner decision goes in the PR description under "Questions". Take the conservative choice, or skip that part. Do not guess.
8. **Findings.** Record platform findings found during the work in the PR description. Do not add them to project `findings.md` files.

### Morning report

One file, `docs/iteration-3-report.md`, on the plan branch. It lists:

- each PR with its link, its status (ready or draft), and its tests
- what is verified only by tests and needs the live run
- open questions
- the merge order: PR-1, then PR-2, PR-3, PR-4, PR-5, PR-7, PR-6a, then PR-6b and PR-8 after the owner's setup

Merge everything before the next project run starts, and nothing during a run (F-029).

### Live check in the next Task Tracker run

| Check | Expected |
| --- | --- |
| Messages the user sees | No JSON, no `wrun_` or ref text, no duplicates |
| Status messages | One per run, edited in place, ends in done, waiting, failed, or no progress |
| Gate cards | Decision first, with an **Open PDF** link; no free reply before the card |
| PDFs | DRAFT PDF at each gate, Approved PDF after each merge; diagrams render |
| Request revision | Reaches the agent at every gate |
| Build and test agents | Install packages and run a browser |
| New project (if PR-6b and PR-8 are merged and set up) | Gets its own repository in the organisation, a Vercel project, and a preview link on the build and UAT cards |
