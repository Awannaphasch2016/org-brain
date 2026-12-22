# What does this word mean here? (no definitions given)

For each word below you are given only how often it is used and a few real lines in which it is used. Nothing here is a definition.

## age test
- Uses: Org Brain 0 in 0 files; Karant 32 in 18; SS Automation 0 in 0
- [Karant] `docs/agents/storage.md` — the age test (record · rule · procedure ·
- [Karant] `docs/agents/storage.md` — the age test (record · rule · procedure ·
- [Karant] By the age test this is a preference — it is about one person's screen, and
- [Karant] ## 1. The age test: what would make this untrue?

## Agent Playground
- Uses: Org Brain 53 in 16 files; Karant 0 in 0; SS Automation 0 in 0
- [Org Brain] import { runPlayground } from "../../../../lib/agent-playground.mjs";
- [Org Brain] // Writes the Agent Playground's catalog and the SRS pair's texts from the code
- [Org Brain] // The Agent Playground from the command line (lib/agent-playground.mjs).
- [Org Brain] // Zoe, 18 Dec 2026: Agent Playground runs are no customer's project, so

## approval
- Uses: Org Brain 1289 in 372 files; Karant 165 in 56; SS Automation 154 in 46
- [Org Brain] Thirteen Eve agents: one per karant.ai step, plus a build reviewer and change control. Each opens a GitHub pull request. The model tools never merge. A merge happens only in the Slack gate, and only when a recorded human approval matches that pull request and commit.
- [Org Brain] - Do not post in Slack as the owner. A message sent through a Slack connector is never a gate approval.
- [Org Brain] - 1.1 holds no approval status because project.yaml is the approval record.
- [Org Brain] - The agent does not deploy. A tool approval consents to the release record, not to a live deploy. The production link, or the reason there is none, is recorded in the open-items register.
- [Karant] | Getting people in | ✅ request-to-join with approval · add-by-email (`0040`, `0042`–`0045`) |
- [Karant] Approval   · confirm   · may this go
- [Karant] Approval   · confirm   · may this go
- [Karant] **A brief that asks for approval of work presents requirements + acceptance
- [SS Automation] - Server processes the approval
- [SS Automation] # Test 1: Approval → Sending Logic

## check
- Uses: Org Brain 2870 in 582 files; Karant 1071 in 209; SS Automation 2942 in 450
- [Org Brain] | 8 | Release | Hands over the accepted build as source and docs only. Writes release notes with every limitation from UAT; the tool checks every approved baseline against the delivered files and writes the delivery record with a file manifest. It never deploys. | yes |
- [Org Brain] - Platform agents merge their own pull requests only where the owner has allowed it, and only once the checks are green (CD-054). Otherwise the owner reviews and merges on GitHub.
- [Org Brain] - `pnpm build:agents` (part of `pnpm check`) also builds each agent as Vercel does, up to its sandbox templates, with Vercel's token set empty. Eve checks the agent's sandbox graph there, so a graph Vercel would refuse fails the check. It never makes a sandbox.
- [Org Brain] 5. Call `create_closure_pull_request`. It checks the report, adds the Record section, and returns the gate card.
- [Karant] | `npm run db-checks` | **9** read-only checks against the live schema |
- [Karant] find another decision in a `CHECK` constraint with no prose behind it, that is
- [Karant] - Run tests, check logs, and demonstrate correctness.
- [Karant] find another decision in a `CHECK` constraint with no prose behind it, that is
- [SS Automation] | `ValueError: Invalid response` | API call failed | Check access token, ad account ID |
- [SS Automation] "1. Check your Slack channel for the draft review message",

## citable
- Uses: Org Brain 0 in 0 files; Karant 54 in 21; SS Automation 0 in 0
- [Karant] are stored `citable = false`: they inform an answer and may never be quoted.
- [Karant] `citable = false` — such chunks may inform an answer, never be quoted.
- [Karant] `citable = false` — such chunks may inform an answer, never be quoted.
- [Karant] - A result with `citable=false` came from a vision caption or a document whose

## citation
- Uses: Org Brain 12 in 2 files; Karant 203 in 55; SS Automation 43 in 10
- [Org Brain] //   citations  a code comment that cites a decision (CD-nnn) names a record
- [Org Brain] test("plan W2-6: the repository's knowledge records, their mechanisms and the code's citations point at each other", () => {
- [Karant] | Citations | ✅ validated against retrieved passages; unresolvable ones dropped |
- [Karant] src/lib/answer/cite.ts                 five drop reasons; an unresolvable citation is never rendered
- [Karant] src/lib/answer/cite.ts                 five drop reasons; an unresolvable citation is never rendered
- [Karant] - [[_COMMUNITY_Citation Anchors & Highlighting|Citation Anchors & Highlighting]]
- [SS Automation] **Problem**: LLM output needs enrichment (news citations, transparency footer, number injection).
- [SS Automation] - **Reference numbers** matching narrative citations
- [SS Automation] The Daily Report LINE Bot now includes **high-impact news integration** from Yahoo Finance API. This feature automatically fetches, filters, and incorporates relevant news into the narrative reports with proper citations.
- [SS Automation] │     → Verify news citations                                │

## decided by a person only
- Uses: Org Brain 29 in 11 files; Karant 0 in 0; SS Automation 0 in 0
- [Org Brain] // step marked "decided by a person only" refuses a delegate agent's gate
- [Org Brain] // Only a step can be decided by a person only, so only an action taken on a step is limited by it.
- [Org Brain] // A step marked "decided by a person only": no gate decision there, whoever the person is; run actions stay.
- [Org Brain] //     step. A step marked "decided by a person only" keeps the records

## derivation
- Uses: Org Brain 0 in 0 files; Karant 44 in 15; SS Automation 126 in 16
- [Karant] #   the derivation then replaces the rulings/mistakes/verdicts section with
- [Karant] #   the derivation then replaces the rulings/mistakes/verdicts section with
- [Karant] Cluster derivation, in precedence order:
- [Karant] | watch-state ladder | AMEND Channel-watch | it is finest-truthful-grain applied to watch claims — a derivation |
- [SS Automation] | **Affect/Valence** | Gradient derivation | Compute emotional valence from gradient components |
- [SS Automation] **Derivation**: This principle derives from axioms A2 (verify don't assume), A5 (evidence hierarchy), and A8 (completeness requires enumeration). See [principles.yaml](../../.claude/kernel/principles.yaml) for full derivation chain.
- [SS Automation] See [Universal Property Verification Guide](docs/guides/universal-property-verification.md) for full methodology, [sameness-testing skill](.claude/skills/sameness-testing/), and [principles.yaml](.claude/kernel/principles.yaml) for derivation chain.
- [SS Automation] │   ├── principles.yaml    # Principle derivation graph (derives from axioms)

## done
- Uses: Org Brain 624 in 169 files; Karant 388 in 128; SS Automation 326 in 122
- [Org Brain] - Take work from your queue with `agentctl claim`. Record progress before and after each external action, and finish with `done` or `fail`. End your GitHub comments with your marker, `<!-- agent:<name> -->`.
- [Org Brain] If both answers are yes, that part of the work is done. If not, we improve one of two things:
- [Org Brain] If both answers are yes, that part of the work is done. If not, we improve one of two things:
- [Org Brain] If both answers are yes, that part of the work is done. If not, we improve one of two things:
- [Karant] interface that reports a check as done is worse than one that never offered it,
- [Karant] ### 4. Verification Before Done
- [Karant] interface that reports a check as done is worse than one that never offered it,
- [Karant] Then say plainly whether the sprint is done. **If it is not, do not start the
- [SS Automation] 5. Done - no password required!
- [SS Automation] │         └─ All tests pass? → You're done! ✅

## Environment update
- Uses: Org Brain 22 in 6 files; Karant 0 in 0; SS Automation 0 in 0
- [Org Brain] test("environment updates: the runner's lines are read, other output is ignored", () => {
- [Org Brain] // ---- environment updates (15 Dec 2026, cloud-env/updates/README.md) ----
- [Org Brain] An **environment update** is a change to the machines platform agents run on: a tool, a dependency or a setting. Each one is a script in this folder. One mechanism rolls every update out, so nobody coordinates it by hand (owner, 15 Dec 2026). Claude-Mem (`0001-claude-mem.sh`) is the first.
- [Org Brain] Every platform agent's machine has the official CLI, `agentmail` (environment update `cloud-env/updates/0002-agentmail-cli.sh`).

## Eve trace id
- Uses: Org Brain 16 in 5 files; Karant 0 in 0; SS Automation 0 in 0
- [Org Brain] test("migration 048 renames the correlation id to the request trace id and Eve's trace to the Eve trace id, keeping every value", async () => {
- [Org Brain] title: The id that follows one request is the request trace id; Eve's per-session trace id is the Eve trace id
- [Org Brain] // the Eve trace id and Eve span id. Only names change: every value stays,
- [Org Brain] // 20 Dec 2026, CD-056), so that it does not clash with the Eve trace id,

## experiment
- Uses: Org Brain 645 in 47 files; Karant 123 in 43; SS Automation 40 in 21
- [Org Brain] "Reading old session transcripts is blocked (CD-069). Use the tool for what you need instead: CLAUDE.md lists them (keys in Doppler, `node scripts/ob.mjs --help` for experiments). If no tool covers it, say so to the owner; this attempt is logged as a tool gap.";
- [Org Brain] const INSERT = "begin;\ninsert into experiments (id) values ('x');\ncommit;\n";
- [Org Brain] // repository that copies what a database holds, or an experiment's results
- [Org Brain] for (const table of ["platform.gate_cards", "agent_bus.work_items", "agent_bus.agent_identities", "experiments.experiments", "developer_reports.report_revisions", "platform.agents", "agent_bus.agents"]) assert.ok(inventory.tables.includes(table), table);
- [Karant] **Revisit it for exactly one thing:** if the 26-clause experiment (§13) says the
- [Karant] one substrate or the experiment measures two different worlds
- [Karant] **Audience C — Adjacent "curious but capable" (scale/experiment, lower prior).**
- [Karant] experiment with a declared pass criterion.
- [SS Automation] 3. Run experiments against prompt versions
- [SS Automation] - Easy to experiment (can destroy/recreate)

## Grader prompt
- Uses: Org Brain 90 in 9 files; Karant 0 in 0; SS Automation 0 in 0
- [Org Brain] // CD-078 (owner, 21 Dec 2026; docs/grader-prompt-versions.md): each grader prompt
- [Org Brain] // database gains grader_prompts and experiment_runs.grader_prompt. Applying
- [Org Brain] | `grader_prompts` | The exact text a grader was given (a grader prompt), named by its sha256 | What scored a run: `experiment_runs.grader_prompt` names it, so a result traces to the exact prompt. The hash is checked against the text. Never changed or deleted (`ob prompts record`, `ob prompts show`)
- [Org Brain] -- Each exact text given to a grader (its grader prompt), stored once and

## Invalid experiment
- Uses: Org Brain 11 in 9 files; Karant 0 in 0; SS Automation 0 in 0
- [Org Brain] // An invalid experiment's finding stops counting.
- [Org Brain] - **Invalid experiment**: run incorrectly, so it counts for nothing (GLOSSARY.md, CD-064).
- [Org Brain] -- finding_valid is false for a finding from an invalid experiment or arm:
- [Org Brain] experimentInvalidReason: closed("What was wrong with an invalid experiment (experiment_validity_events.reason_kind, CD-064).", ["setup", "methodology", "measurement", "data", "analysis"]),

## maturity ladder
- Uses: Org Brain 0 in 0 files; Karant 130 in 20; SS Automation 0 in 0
- [Karant] - `docs/record/maturity-ladders.md` — Maturity ladders — the theory, and the foundation for a maturity-ladder agent — *Synthesised 2026-09-03 with Anak, from the many ladders named acro…
- [Karant] - `docs/record/maturity-ladders.md` — Maturity ladders — the theory, and the foundation for a maturity-ladder agent — *Synthesised 2026-09-03 with Anak, from the many ladders named acro…
- [Karant] grew its meta-layer (visual algebra · maturity ladder · priming · the
- [Karant] ### Unification with the maturity ladder (2026-09-17, Anak)

## metric
- Uses: Org Brain 407 in 43 files; Karant 82 in 27; SS Automation 698 in 219
- [Org Brain] import { AUTHOR_SCHEMA, formatScore, roundLines, runGradeRefineLoop, scoreLines, type LoopOutcome, type Metric } from "../../../../lib/grade-refine-loop.mjs";
- [Org Brain] // every metric reaches 8 of 10 within three rounds, and handed to the
- [Org Brain] import { AUTHOR_SCHEMA, formatScore, roundLines, runGradeRefineLoop, scoreLines, type LoopOutcome, type Metric } from "../../../../lib/grade-refine-loop.mjs";
- [Org Brain] // A browser for the code graders: their metric 8 (browser and device
- [Karant] `~/.claude/cockpit/metrics.md`; the ratio is its first demoted entry.
- [Karant] | Metric | Question it answers |
- [Karant] Canary-tested both ways, because a metric that has never fired is not a
- [Karant] generation, video, framed around marketing metrics**.
- [SS Automation] Automated daily sync of Meta (Facebook) Ads campaign metrics to Google Sheets dashboard.
- [SS Automation] # - Risk metrics (20% of content)

## pace
- Uses: Org Brain 0 in 0 files; Karant 78 in 17; SS Automation 5 in 5
- [Karant] | `goal` | instrument | the work-graph pace line — a CACHE of the last lens read (`pace.json`, the lens's third dual-write): slack recomputed time-fresh every render, trend arrow, head + turns since the read, provenance stamp `(run N · age)` always shown |
- [Karant] | cockpit boards + pace | `~/.claude/cockpit/` | golden copies live in `docs/record/home-carry/` |
- [Karant] 6. ① Pace panel — "how am I doing?" (fuel · pace · traction)
- [Karant] on the table, or nothing yet — at their pace. A discovery meeting that ends
- [SS Automation] ❌ DRIFT RECURRING: Manual updates can't keep pace
- [SS Automation] - ✅ Max 5 messages/hour (human-like pace)
- [SS Automation] - ✅ Each agent works at own pace
- [SS Automation] - ✅ Each agent works at own pace

## Person
- Uses: Org Brain 3053 in 727 files; Karant 630 in 128; SS Automation 9 in 8
- [Org Brain] - Every session here is an agent on the agent bus (`docs/agent-bus/README.md`). The SessionStart hook says which agent you are, or asks you to find out. Do that first: ask the person, then run `node scripts/agentctl.mjs join`.
- [Org Brain] - Only a person resolves an item. Ask with `ask_question`. When an item has a `proposed` default, offer it as the recommended option and say it is a default. Then call `resolve` with the answer and the `responder` that ask_question returned. Never resolve an item yourself.
- [Org Brain] Class each finding: `writer` when a revision can fix it, `person` when it needs a person's decision, `unit` when an input is missing or a criterion cannot be judged.
- [Org Brain] Verify a completed application and record acceptance. Agents never deploy: the platform deploys production when the person approves the release gate (company decisions CD-005, CD-022).
- [Karant] | `KARANT_MCP_TOKEN` | `krnt_v1.…`, issued by a person for themselves on **/mcp**. Does not expire | the MCP server |
- [Karant] supabase/migrations/0040_add_member_by_email  add a person WITHOUT the Supabase editor
- [Karant] supabase/migrations/0040_add_member_by_email  add a person WITHOUT the Supabase editor
- [Karant] 23 had. Take the figure from the run, not from the last person who wrote it
- [SS Automation] "lead_name": "Real Person",
- [SS Automation] /task-manager block "title" --reason="why blocked" [--waiting-for="person/event"]

## person of record
- Uses: Org Brain 21 in 9 files; Karant 0 in 0; SS Automation 0 in 0
- [Org Brain] import { CONTROL_RECORDS, DELEGABLE_ACTIONS, EXECUTED_BY, PERSON_OF_RECORD, holdersOf, isNamedForStep, isNewProjectsOnly, isPersonOnlyLimited, recordOf } from "../lib/control-records.mjs";
- [Org Brain] title: The ob command line accepts a delegate agent's key, and the key's issuer is the person of record
- [Org Brain] //   responsibility  who answers for the action (the person of record, even
- [Org Brain] //   responsibility  for whom: the person of record (the person themselves, or

## potential
- Uses: Org Brain 0 in 0 files; Karant 53 in 9; SS Automation 93 in 59
- [Karant] Registrable potential: client-facing demo/explainer video (sprint-completion
- [Karant] the spend create something with future service potential (capitalise, then
- [Karant] Potential ฿280K unbilled revenue
- [Karant] screening process instituted by the Company," evaluated against: potential
- [SS Automation] echo "⚠️  Layer 3 WARNING: Found $ERRORS potential errors in logs"
- [SS Automation] 3. Detect unusual social media volume (potential catalysts)
- [SS Automation] Bollinger: Price near upper band - Potential resistance
- [SS Automation] - **60-74:** "Good investment potential. Most indicators are positive."

## preference
- Uses: Org Brain 7 in 4 files; Karant 196 in 65; SS Automation 92 in 32
- [Org Brain] These are the owner's preferences for karant.ai screens:
- [Org Brain] 1. **A genuine question.** The agent needs to understand the user's preferences or intentions. It asks an open question, says why it is asking (what the answer changes), and says what would help in the answer. It does not dress the question up as a list of choices.
- [Org Brain] <Preferences the owner stated to this agent, in their words where possible, with the date. Preferences that apply to every agent belong in the shared memory notes instead.>
- [Karant] person to answer carry a handle — `preferences/report-handles.md`.
- [Karant] person to answer carry a handle — `preferences/report-handles.md`.
- [Karant] - `CONTEXT.md`, `.claude/skills/*`, `docs/agents/*`, `preferences/*` — the
- [Karant] `CLAUDE.md` and `README.md` — this preference supersedes the *delivery
- [SS Automation] - Purpose: Global app state (user preferences, selected tickers, theme)
- [SS Automation] -f client_payload='{"linear_id":"TEST-1","title":"Add user preference settings","description":"Users need a way to configure notification settings, theme, language, and timezone preferences","linear_url":"https://linear.app/test","team_key":"TEST"}'
- [SS Automation] - User preferences (user-specific data)

## Projection
- Uses: Org Brain 3 in 3 files; Karant 136 in 44; SS Automation 15 in 7
- [Org Brain] test("state changes are an append-only history; obligations.state is only their projection", async () => {
- [Org Brain] obligationState: closed("Where an obligation stands (obligations.state, the projection of obligation_events.state).", ["open", "discharged", "expired", "waived"]),
- [Org Brain] // never changed; obligations.state is their projection, written only by the
- [Karant] npm run notify-checks  # the Slack notify projection (#46/#54), PURE + STUBBED: an
- [Karant] npm run notify-checks  # the Slack notify projection (#46/#54), PURE + STUBBED: an
- [Karant] I added the projection from a fleet state to a Slack payload, rendered through
- [Karant] **Established.** The projection from a fleet state to a Slack payload is pure
- [SS Automation] - `projections: ProjectionBand[]`
- [SS Automation] projections: apiResponse.projections,      // Might be []!
- [SS Automation] - Scenario analysis (bull/bear/sideways market projections)

## Request trace id
- Uses: Org Brain 161 in 22 files; Karant 0 in 0; SS Automation 0 in 0
- [Org Brain] //   node scripts/run-story.mjs --request-trace <request trace id>
- [Org Brain] // W3-3: one request trace id follows a piece of work from what started it (a
- [Org Brain] // revision's run carries its id as its request trace id. Without one, none is
- [Org Brain] assert.equal(row.request_trace_id, out.requestTraceId);

## rule
- Uses: Org Brain 842 in 330 files; Karant 1134 in 225; SS Automation 329 in 126
- [Org Brain] # Working rules for coding agents
- [Org Brain] - The organizational brain is `knowledge/` (`knowledge/README.md`). Platform rules: `knowledge/engineering/`. Platform lessons: `knowledge/lessons/` L-101 and up. `pnpm knowledge:report` lists the standards no code enforces.
- [Org Brain] | Any input from a user | The validation rules: required, length, format, allowed values; and what the user sees when it fails |
- [Org Brain] A gate pull request is merged only from its gate card. A merge with GitHub's button skips the gate: the card reports it and says what to do. Preventing it needs a branch rule on GitHub, which is the owner's setting.
- [Karant] The rules about what the environment may *contain* are identical either way:
- [Karant] the shadcn rules, which catch a repository that
- [Karant] - Write rules for yourself that prevent the same mistake
- [Karant] the shadcn rules, which catch a repository that
- [SS Automation] 3. Create EventBridge rule (daily trigger)
- [SS Automation] Core rule: Replace ALL numbers with {{PLACEHOLDERS}}.

## Stop reason
- Uses: Org Brain 64 in 22 files; Karant 8 in 3; SS Automation 0 in 0
- [Org Brain] 3. **Stop reason:** "all medians ≥ 8 at Round k" or "round cap (N) reached".
- [Org Brain] const runs = await rows(db, "select kind, status, stop_reason, legacy_status from runs order by kind");
- [Org Brain] assert.deepEqual((await db.query("select status, stop_reason from runs where id = $1", [run.id])).rows[0], { status: "stopped", stop_reason: "budget_exhausted" });
- [Org Brain] const STOP_REASONS = valuesOf("stopReason");
- [Karant] - **Two fields the documentation names for Stop were not sent**: `stop_reason`
- [Karant] `stop_reason` and `tool_use_count`. This is the predicted failure made concrete:

## terms of reference
- Uses: Org Brain 149 in 43 files; Karant 3 in 3; SS Automation 0 in 0
- [Org Brain] - **Based on:** the agreed Terms of Reference (TOR), {TOR title or date}
- [Org Brain] - **Based on:** the agreed Terms of Reference (TOR), {TOR title or date}
- [Org Brain] - **Based on:** the agreed Terms of Reference (TOR), {TOR title or date}
- [Org Brain] - **Based on:** the agreed Terms of Reference (TOR), {TOR title or date}
- [Karant] # ข้อกำหนดของงาน (Terms of Reference)
- [Karant] documents per project — terms of reference, MOUs, meeting minutes, amendment
- [Karant] tor        | en |  4 | bidder | evaluation criteria | procurement | terms of reference

## thinking tuple
- Uses: Org Brain 0 in 0 files; Karant 4 in 2; SS Automation 186 in 50
- [Karant] each declares a **Thinking Tuple** binding. This is a literal ontology / IR of
- [SS Automation] │                  (Thinking Tuple Framework)                 │
- [SS Automation] - [Thinking Tuple Protocol](guides/thinking-tuple-protocol.md) - Working memory and reasoning protocol
- [SS Automation] # Thinking Tuple Protocol Guide
- [SS Automation] | **Attention/Salience** | Tuple extension | Add `focal_object` and `salience_scores` to Thinking Tuple |

## unit of work
- Uses: Org Brain 29 in 2 files; Karant 12 in 6; SS Automation 2 in 2
- [Org Brain] assert.deepEqual(linksIn("a [unit of work] and [units][unit of work], not `[code]`"), [
- [Org Brain] "Org Brain,Obligation,GLOSSARY.md:10,keep,obligation,unit of work,4,,Owed work its requester may not do.,zoe",
- [Karant] criteria; implementation stays opaque.** Per unit of work: one requirement
- [Karant] Updated at the close of any unit of work that changed the plan.
- [Karant] | bead / issue | *"Git-backed atomic work unit"* (gastown glossary); hash-ID'd, dependency-aware (`bd` README) | a station's unit of work; closest to a run's persisted rows |
- [Karant] description: Drive one unit of work through the PALAD state machine, resolving every transition through the active binding.
- [SS Automation] description: "Atomic unit of work assigned to a worker"
- [SS Automation] - Completed a logical unit of work

## Unknown
- Uses: Org Brain 649 in 186 files; Karant 139 in 48; SS Automation 139 in 65
- [Org Brain] There is no default definition and no fallback. A project whose `workflowDefinition` is missing or unknown follows nothing: no agent is started for it, and its thread says that the project names no valid workflow definition.
- [Org Brain] const sandbox = (await ctx.getSandbox()) as unknown as Sandbox;
- [Org Brain] kind: z.enum(FINDING_KINDS as unknown as [string, ...string[]]),
- [Org Brain] There is no default definition and no fallback. A project whose `workflowDefinition` is missing or unknown follows nothing: no agent is started for it, and its thread says that the project names no valid workflow definition.
- [Karant] `labelKey` beside them. An unknown value prints RAW rather than a guessed
- [Karant] `labelKey` beside them. An unknown value prints RAW rather than a guessed
- [Karant] receipt; absence of evidence prints UNKNOWN, never a guess. — *"When you
- [Karant] refresh itself could not be observed and records that as an open unknown still
- [SS Automation] **Purpose:** Comprehensive guide for database schema migrations with focus on reconciliation patterns for unknown database states.
- [SS Automation] raise ValueError(f"Unknown MCP server: {server}")

## warrant
- Uses: Org Brain 0 in 0 files; Karant 22 in 11; SS Automation 7 in 7
- [Karant] A **[[Warrant]]** is the unstated license carrying evidence to a claim. Toulmin
- [Karant] run has enough events to warrant it.
- [Karant] Derived from the sources above; each clause carries its warrant.
- [Karant] formal warrant is Condorcet's jury theorem (*Essai sur l'application de
- [SS Automation] # May not be fatal, but warrants investigation
- [SS Automation] **Interpretation**: Not a critical hotspot, but medium complexity warrants cleanup during maintenance.
- [SS Automation] The `/evolve` command detects drift and proposes Agent Kernel updates, but when updates are significant enough to warrant an ADR, there's no automatic documentation of the decision-making process that led to the ADR.
- [SS Automation] When `/evolve` detects an Agent Kernel update that would warrant an ADR:

## workflow finding
- Uses: Org Brain 88 in 36 files; Karant 0 in 0; SS Automation 0 in 0
- [Org Brain] title: Every project records its workflow findings
- [Org Brain] "Returns every approved baseline and whether it still matches, the items to hand over open (UAT results not fully met and open defects), and every workflow finding recorded for this project in the platform's database, which the report must cite as lessons.",
- [Org Brain] // CD-063 (owner, 21 Dec 2026): the Closure Agent writes a workflow finding it
- [Org Brain] title: Every project records its workflow findings

## assignment
- Uses: Org Brain 4 in 4 files; Karant 44 in 25; SS Automation 25 in 17
- [Org Brain] // The assignment fits what they already did: every approved step is a phase of the definition.
- [Org Brain] // The owner names a person (a role assignment, kept in authority_records); their newer label counts.
- [Org Brain] // known_verdict_confirmer (a role assignment, kept with its history in
- [Karant] supabase/migrations/0003_roles.sql     5-role ladder, clearance vs assignment
- [Karant] supabase/migrations/0003_roles.sql     5-role ladder, clearance vs assignment
- [Karant] Nodes (14): /agents — running-agent dashboard, Clearance vs Assignment — two axes, never merged, agent_cage policies (RESTRICTIVE, every tenant table), ask_required_rank(text, text[]), asks table, decisions, karant_clearance(uuid), org_member_projects(uuid) (+6 more)
- [Karant] privilege. That is Resource algebra law 4 (assignment to the cheapest venue
- [SS Automation] - Generator assignments (which script generates which file)
- [SS Automation] - Risk level assignment (LOW/MEDIUM)
- [SS Automation] - Error 2: Loop type assignment unclear → Reference abstraction file for mapping

## binding
- Uses: Org Brain 316 in 88 files; Karant 176 in 45; SS Automation 21 in 13
- [Org Brain] // workflow (harness/bindings.mjs); otherwise this agent's default applies.
- [Org Brain] - Priority is `Must` (required by the TOR) or `Should` (a proposed decision, binding once approved).
- [Org Brain] // workflow (harness/bindings.mjs); otherwise this agent's default applies.
- [Org Brain] - Priority is `Must` (required by the TOR) or `Should` (a proposed decision, binding once approved).
- [Karant] #   reported, because binding must not become blindness.
- [Karant] #   reported, because binding must not become blindness.
- [Karant] nothing binding them — the label case is now closed by `vocab-check`, but
- [Karant] native binding). Nothing here needs Python or a subprocess — which matters,
- [SS Automation] These primitives are **domain-polymorphic**—same command, different implementation per domain (website, api, codebase, database). See [domain_packs/registry.yaml](../../.claude/domain_packs/registry.yaml) for domain bindings.
- [SS Automation] - **Orchestration is formal routing**: Messages route by tuple binding

## channel
- Uses: Org Brain 804 in 205 files; Karant 517 in 84; SS Automation 51 in 18
- [Org Brain] The app manifest is `docs/slack-app-manifest.yaml`. Direct messages are disabled in code. The only allowlisted channel is `C0CG6SG8PNW` and the only allowlisted user is `U0CFRUV378D`. An empty allowlist denies everyone. The channel never uses `{ auth: null }`.
- [Org Brain] Slack access is an allowlist of channels and users. An empty allowlist denies everyone. Direct messages are off. A channel never uses `{ auth: null }`.
- [Org Brain] import { localDev, vercelOidc } from "eve/channels/auth";
- [Org Brain] Slack access is an allowlist of channels and users. An empty allowlist denies everyone. Direct messages are off. A channel never uses `{ auth: null }`.
- [Karant] npm run line-checks             # the LINE channel, PURE + STUBBED: known-vector signature HMAC
- [Karant] npm run line-checks             # the LINE channel, PURE + STUBBED: known-vector signature HMAC
- [Karant] control channel**: everything flows through the relay, the agent bounds its own
- [Karant] - [[_COMMUNITY_GIT Omni Channel|GIT Omni Channel]]
- [SS Automation] "1. Check your Slack channel for the draft review message",
- [SS Automation] **Questions?** Ask in #llm-engineering Slack channel or message @prompt-lead

## consistency
- Uses: Org Brain 19 in 10 files; Karant 24 in 14; SS Automation 216 in 93
- [Org Brain] | 29110B-SI2-03 | SI.2 Software Requirements Analysis | process | Requirements specification | The specification is verified for correctness, testability and consistency with the product description, and the result is recorded, before it goes to the customer. | grader | srs |
- [Org Brain] 3. Clarity and consistency: requirements have stable IDs, use consistent terms, and give
- [Org Brain] 10. Build readiness and consistency: decisions are explicit and in the register with their
- [Org Brain] "Build readiness and consistency",
- [Karant] order they are appended — 4 secrets, 1 auth, 2 Thai, 10 consistency checks, 5 UI
- [Karant] - Built ReWeaver: scans code+design together, reports **"drift"** across named dimensions (design consistency, code quality, performance, accessibility — worked example: a missing ARIA live region, found and auto-fixed). **CLAIM**: "zero extra token cost," local-LLM-based — vendor's own claim, unver
- [Karant] trust. A 2025 large-scale audit adds the **consistency–bias paradox**: the
- [Karant] into a habit; rituals derive their value from **consistency, not creativity**
- [SS Automation] - [ ] Thai tone consistency maintained
- [SS Automation] ### 6.3 Error Handling Consistency

## Evaluate
- Uses: Org Brain 54 in 19 files; Karant 41 in 22; SS Automation 192 in 88
- [Org Brain] 3. **Prototype** — design and build a prototype from that research, and evaluate it against the requirements.
- [Org Brain] 3. **Prototype** — design and build a prototype from that research, and evaluate it against the requirements.
- [Org Brain] 3. **Prototype** — design and build a prototype from that research, and evaluate it against the requirements.
- [Org Brain] 3. **Prototype** — design and build a prototype from that research, and evaluate it against the requirements.
- [Karant] Assessment · evaluate  · how serious is it
- [Karant] Assessment · evaluate  · how serious is it
- [Karant] 5 evaluate   6 decide     7 plan        8 execute
- [Karant] decision it guards* and *has an observer that evaluates its condition*. A gap
- [SS Automation] console_logs = page.evaluate("() => window.consoleErrors || []")
- [SS Automation] | **Lack of framework** | "It depends" | No systematic way to evaluate trade-offs |

## firing
- Uses: Org Brain 0 in 0 files; Karant 29 in 15; SS Automation 4 in 4
- [Karant] | the harness runs identically on a machine that is not this one | the same suites green on a fresh clone, with the automatic programs firing |
- [Karant] --porcelain --untracked-files=all` empty *and* the drift test not firing, and
- [Karant] phase-2 wake-up tripwire (#55) consumes, and firing it is what brings Nordize's
- [Karant] rejected rather than silently never firing
- [SS Automation] **Symptom**: `ApproximateAgeOfOldestMessage` alarm firing
- [SS Automation] concepts with specific neural firing patterns, agents like "coder" and
- [SS Automation] - **Impact**: Cannot confirm EventBridge is firing events

## Guarded write
- Uses: Org Brain 5 in 4 files; Karant 0 in 0; SS Automation 0 in 0
- [Org Brain] // passed (plan W2-5: the owner wants the guarded writes shown to behave the
- [Org Brain] // Plan W2-5: the guarded writes of the command layer (lib/commands/, the
- [Org Brain] // Plan W2-5: guarded writes. Platform agents write through named commands
- [Org Brain] # Commands and guarded writes (`ob`)

## Mechanism
- Uses: Org Brain 253 in 66 files; Karant 300 in 86; SS Automation 226 in 74
- [Org Brain] // The mechanisms this run has an executor for (lib/step-execution.mjs).
- [Org Brain] // The mechanisms this run has an executor for (lib/step-execution.mjs).
- [Org Brain] | Execution mechanism | How the step's team runs: as Eve agents, or in a Claude Code routine | `harness/bindings.mjs`, `harness/routines.mjs` |
- [Org Brain] //   execution       { mechanism, claudeHarness: { routine } }: how the step's team runs,
- [Karant] mechanism* only. Every rule about what the environment may CONTAIN stays
- [Karant] within the constraints". No file lists, no step sequences, no mechanism baked
- [Karant] Two independent mechanisms, deliberately not merged:
- [Karant] without it the test passed vacuously against a completely dead mechanism.
- [SS Automation] - Caching is NOT part of CDN (different mechanisms)
- [SS Automation] Use MySQL native `COMMENT` syntax as the primary documentation mechanism, supplemented by migration file documentation and optional schema validation tooling. This provides the best balance of:

## Status
- Uses: Org Brain 5359 in 1242 files; Karant 1446 in 101; SS Automation 1759 in 400
- [Org Brain] | `FACTORY_REQUIRED_CHECK` | Name of the platform's GitHub check that must be green before a gate merge. Unset pins `check`. A build (`impl/`) or test (`test/`) pull request also needs the project's own `project` check. No other check or commit status decides a project's gate. |
- [Org Brain] - `pnpm check` runs the vocabulary lint (`scripts/lint-vocabulary.mjs`): on the lines you add or change, it fails on a phrase the glossary lists under "Avoid", on "agent" alone after a word like "the", and on a status word `lib/vocabulary.mjs` does not declare. `--older` lists the findings on older 
- [Org Brain] - 1.1 holds no approval status because project.yaml is the approval record.
- [Org Brain] Record the states in `docs/tor-analysis.md`. Do not put an approval status in section 1.1.
- [Karant] supabase/migrations/0088_restore_not_admin  A STATUS WORD IS A CONTRACT. 0083 renamed
- [Karant] supabase/migrations/0088_restore_not_admin  A STATUS WORD IS A CONTRACT. 0083 renamed
- [Karant] status `proposed`), `plan.md`, `AGENTS.md`.
- [Karant] **Status: a proposal only.** Nothing implements this. It is written here
- [SS Automation] Session Status                online
- [SS Automation] **Status**: ✅ 100% Complete - Ready for Testing

## watch
- Uses: Org Brain 271 in 58 files; Karant 187 in 67; SS Automation 75 in 41
- [Org Brain] // so the watch can take the run over if this read never finishes.
- [Org Brain] assert.match(both[1], /watch for pia is not running \(last heartbeat 900 s ago\)/);
- [Org Brain] // What the watch says for one heartbeat. seen: the counts it last announced
- [Org Brain] test("a 'continue' reads on from the run's own status, and a later watch run posts nothing twice", async () => {
- [Karant] And a check that cannot fail is not a check: break the thing on purpose, watch
- [Karant] And a check that cannot fail is not a check: break the thing on purpose, watch
- [Karant] watches per-file progress. Everything with a text layer becomes queryable
- [Karant] clean until you plant something and watch it find that.**
- [SS Automation] gh run watch $(gh run list --workflow=claude-implement.yml --limit 1 --json databaseId -q '.[0].databaseId')
- [SS Automation] - ⚠️ Risk warnings (what to watch)
