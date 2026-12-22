# Stage A summary: what the nine readers found

Each reader's full notes are in `/home/user/org-brain-decisions/foundation/notes/`. This file holds the short hand-back of each, as it arrived. Reader summaries are the readers' claims, not yet checked by Zoe unless marked.

## W1 Karant Work Graph (`notes/W1-karant-workgraph.md`) — arrived 06:1x ICT

1. A node is a GitHub issue; an edge is a human-confirmed "blocked by", stored as a `blocked-by:N` label; state is "nothing but the set of ephemeral labels worn"; goals are milestones.
2. Priority is never stored: it is "personal input feeding computed views". Frontier, lens order, lanes, queue and slack are all recomputed per read.
3. "A task is never doable; only its move is": seven moves, computed per read.
4. Goal achievement is separate from closed issues: key results name a proving check, finished work is "banked" until its delivery pin, and close needs "met" or "dropped".
5. Slack = time to the goal line minus remaining chain work; buffer and velocity factor scale it. Prose only; no code computes it.
6. New work enters through intake's five-way verdict and a per-item confirm under one sponsor; gaps are a second, ungated, append-only tier.
7. Every read validates the graph ("the read path is the custodian"); the classifier has no catch-all.
8. By late September most running code is beside the tracker: gap ledger, shared record, derived queue with claim rows.
9. Assignment is defined but has "none yet" as its realisation; runs have no typed link to nodes.

Irreducible core: Work graph, Edge, Explicit state, Objective/personal boundary, Frontier, Move, Goal (banked versus delivered), Confirm gate with Sponsor, Gap.
Surprising: edges have two encodings (native GitHub dependencies and labels); "Lane" has two live meanings; work can exist in three node stores linked only by name; no model for several owners, scope growth or late-discovered dependencies.
Not read: about 2,500 lines of CONTEXT.md outside the named ranges, most script bodies, most migrations, docs/record/, src/, the live tracker.

## W6 Roles (`notes/W6-roles.md`)

1. An mcp-roles "role" is only a named set of MCP servers, chosen at launch; no identity, authority, skills or task.
2. Org Brain separates identity from session, but not from role: "Identity is the agent's name and role" (docs/agent-bus/README.md L65) contradicts the owner's rule.
3. Karant has the cleanest words (Identity, Body, Role, Assignment); Assignment's realisation is "none yet".
4. SS Automation and agent-kernel have profiles and no identities.
5. "Profile" is taken in Org Brain (an agent's lasting track record); reader proposes "loadout" for the per-task bundle.
6. A per-work-item runtime can be assembled without touching identity: a code rule table keyed by work type and part, intersected with licences, fingerprinted on the acted-for record.
7. It may only narrow. Tool hiding is "can", not "may"; the bound must sit in key scope, which today is the owner's full reach.
8. "The judge is not the doer" constrains two identities; no profile can express it.
9. Aspects are concern bundles, not cognitive roles.
10. "Role" has six meanings across the projects.

Proposed vocabulary: Identity (who an actor is across sessions); Role (standing position in the organisation); Part (what an actor does in one work item); Stance (a way of thinking for one step); Capability (what an actor is shown able to do); Skill (a packaged method; advises, cannot bind); Tool set (tools loaded for one work item); Permission (what a system lets a credential do); Authority (what an actor may do for someone, held as licences).
mcp-roles: borrow from, do not use.
Not read: mcp-roles test bodies; earlier notes only by outline; most of aspects.yaml and registry.yaml; agentctl.mjs, authority.mjs. No file listing the 14 agents found. Reader says plan3/REPORT.md has no Oracle plan (to check: the Oracle may live only in foundation/REPORT.md or chat).

## W2 Infinitary (`notes/W2-infinitary.md`)

1. "Inbox" is an agent-side message queue (one lane per recipient), not the human's; the human's queue is the card stack. "Batch" is a merge queue of approved changes.
2. Tasks have four stored states: open, active, done, dropped. Blocked, held and ready are derived at read, never stored.
3. A spec revision is an append-only row of goal, prompt and intent; the task holds a pointer. Author and time live on the edit event.
4. No running attempt is bound to a revision number; the served brief is pinned as an event instead. No automatic effect of a spec edit on in-flight work was found.
5. Eight relationship kinds. Only `blocks` gates readiness, and it gates both start and close. `parent` is decomposition and gates only close.
6. Cycles are refused at insert, counting a parent's open parts as prerequisites.
7. Readiness is one SQL query: open, work, no gate, when-ready, every blocker done. The orchestrator's "go", an unanswered card and model capacity also gate a start.
8. Discovered work enters automatically but inert, linked `discovered-from` and never as a child; the orchestrator must triage it.
9. There is no goal, milestone or estimate entity; container-parent counts and plan cards stand in.
10. The store is mutable SQLite with an explanatory, compacted event log, not event sourcing; boot reconciles rather than replays.

Borrow: one wait kind and one derived ready query; four distinct edge types; inert filing with a mandatory verdict; immutable spec plus served-brief receipt; ack-after-handling inbox with typed, deduplicated wakes; typed "Not until" deferral; close facts graded checked, stated or unread, with refusals that list their ways out.
Would not transfer: crewmates have no identity or roles; a single orchestrator is the only graph writer; one human holds all authority; one local SQLite process; goals rejected by design; delivery assumes git and pull requests.
Not read: docs on automation, delivery-rigor, fleet, programs, forge; most service and store code bodies; tests.

## W5 Blackboard (`notes/W5-blackboard.md`)

1. blackboard-mcp exposes eight tools over two YAML files per session; one commit (29 Jan 2026), no tests, no README.
2. A "fact" is a free string with a caller-typed source, optional free-text evidence and a self-rated confidence defaulting to 1.0, so it is a claim.
3. A claim on work is atomic only through one file lock on one disk; it never expires, cannot be released, records no completion.
4. Incremental reading compares timestamp strings; no cursor.
5. The ss-automation script is the same model; evidence of installation and playground tests only, not of use on real work.
6. That script's header says conclusions are promoted elsewhere; the MCP port lost that rule.
7. Against the classical architecture: the owner's blackboard has a weak shared space and no control; the Org Brain bus has control and no shared space.
8. Org Brain already has separate promotion acts: proposal to finding, produced to verified evidence, agent-attested to bus-verified step, computed hypothesis status.
9. Platform agents writing on GitHub were supplying the missing shared space themselves; a blackboard would have made self-closing work and offline queues worse.

Design judgement: keep four stores with explicit promotion acts. Each promotion adds a row in the destination that cites the source and never edits it. Org Brain has three of the stores; only shared information per unit of work is missing.
Smallest addition: notes on a subject, as bus events: a subject tag, a required basis field, one command that reads all notes for a subject after an event id. No new table, no confidence, no claims, no wake-up.
Not read: scripts/agentctl.mjs (the read command may partly exist); most function bodies in the bus schema; the literature is from the reader's own knowledge.

## W3 Paperclip (`notes/W3-paperclip.md`)

1. The task (an "issue") is the unit of coordination. Work is pushed by assignment; agents never pull from a pool.
2. Goals are a self-nested table with a declared status. Nothing computes progress; any company actor, agents included, can set "achieved".
3. A task gets its goal by fallback: its own, else its project's, else the company default.
4. Role is a fixed label list (ceo, cto…). The reporting tree carries almost no enforced authority ("does not grant access or authority").
5. Checkout is one conditional UPDATE with two run-keyed locks; a 409 must not be retried.
6. "Blocked" is accepted only with a typed blocker, a pending decision, or a named owner and action.
7. Budgets are money only, per company, agent or project. The hard limit pauses the scope and opens an approval only a person resolves.
8. Recovery keeps the owner: bounded retries, then a person-owned recovery action.
9. By default an agent can hire an agent without a person; board approval is off unless switched on.
10. Company isolation and append-only audit are application conventions; audit rows are deleted with the agent.

Fills a real gap: per-agent budgets, cost attribution to task and goal, typed blockers, owner-preserving recovery. Goals fill the gap only as structure.
Conflicts with "the judge is not the doer": default completion is the agent's own "done"; review policy defaults to "anyone"; a review stage whose only reviewer is the executor is silently skipped; one assignee both claims and completes.
Use as it is? MIT licence, self-hosted Node plus PostgreSQL, permitted. Reader would not adopt: doer/judge separation is per-task configuration, not a database rule; very large codebase (319 migrations).
Not read: heartbeat.ts and issues.ts searched only; SPEC.md after line 520; docs site, UI, adapters. CEO-strategy approval and manager-set budgets unverified in code.

## W4 Signals: Triagepipeline and Windmill (`notes/W4-signals.md`)

1. Triagepipeline has no model, notifier or scheduler; it is fully deterministic.
2. It keeps four baselines: file hash, row count, row hash, and a change-feed cursor written last.
3. A baseline moves only after validation: "a bad file never becomes the new normal".
4. Unknown is pending with a floor: "pending is never S0", re-evaluated every run.
5. Human answers return as data: a list edit, or `decided_by = 'person'`, which rules never overwrite. Nothing in the repository writes that value.
6. In Windmill, Kafka, NATS, SQS, GCP and Azure triggers are enterprise-only stubs; a pure AGPL build also lacks email.
7. Windmill's poll baseline is a state resource per (script, trigger); the script computes the difference itself.
8. Windmill's Postgres triggers use logical replication (slot plus publication).
9. Windmill has per-message filters and debounce, but no rule that folds events and no event vocabulary.
10. Org Brain already has hard-coded tripwires (`sweep()`, obligations) and a "work, not news" doorbell rule; `events.kind` is free text.

Recommendation: use what exists, add `event_kinds`, `watches` and `rules` tables, borrow ideas. Do not adopt Windmill: the gap is semantics, not infrastructure. Licence: AGPLv3 for source built without the "enterprise" flag; clients and the OpenFlow spec Apache 2.0; the Community Edition image includes proprietary code, free to use but "not to sell, resell, serve as a managed service, modify or wrap". A source needing a held-open listener would change the recommendation.
Patterns to borrow: baseline moved last after validation; unknown as pending with a floor; a self-rearming chain plus a reconciler that only starts things; capture separate from reaction (`suspended` mode); a budgeted statistical gate counted by resolved identity with a sticky human verdict.
Not read: most of Windmill (worker, flow executor, permissions, frontend, enterprise code); bodies of Org Brain's lib/phase-watch.mjs and other watchers; Eve internals. Costs are qualitative.

## W9 Org Brain as Work Graph base (`notes/W9-orgbrain-base.md`)

1. A goal has no stored state and no achieved record: the page computes "n of m verified" (lib/web-goals.mjs:66-67). A new publication flips a verified item back to produced.
2. Goals connect to no work. `goal_evidence.obligation_id` exists (lib/platform-schema.mjs:1194) and no code uses it.
3. A bus work item is a per-recipient delivery copy, not a task: no creator, due date or acceptance criterion; `done` is a self-claim.
4. A work item can never move to another agent.
5. The only task dependency is in the product: feature issues' `Depends:` in Markdown (lib/build.mjs:137-150).
6. All seven reported defects confirmed. The direct UPDATE to done is at scripts/agentctl.mjs:1307, not 1258.
7. Nothing schedules the sweep; it runs only inside a heartbeat (schema.sql:1219).
8. A blocker is a reason string plus "owner or nobody" (schema.sql:1293).
9. Claim order is `ORDER BY id`.
10. There are four databases, not three (`developer_reports`).

Units of work: thirteen representations across three databases, Git and GitHub. Foreign keys exist only inside one database; across them the joins are URLs, names, key strings and a title regex.
Single unit proposed: `obligations`, generalised. It already enforces claimant-is-not-discharger, event-sourced state, due date and evidence. `work_items` becomes the claim, `runs` the execution. Costs: the glossary puts "task" on the obligation's Avoid list; unit and claim sit in two databases.
No representation at all: typed dependency, decomposition, goal-to-work link in use, goal achievement record, priority, estimates, discovered-work intake, actor focus view, reassignment, a shared actor id.
Infinitary fork: identical to upstream at a46cd095, one branch, no change of the owner's.
Not read: most agentctl helper and handoff bodies, lib/platform-store.mjs, approvals/members/keys/spend tables, command bodies, 72 of 79 decision records, product grading code, org-brain-ui, GitHub itself.

## W8 Knowledge: LLM Wiki, Grokbot Notion, the chain (`notes/W8-knowledge.md`)

1. LLM Wiki is a method (ingest, query, lint), not a store; it assumes files, git, one maintainer, about 100 sources, and nobody accepting edits.
2. Grokbot's Notion is strongest as a human reading surface with a fixed handoff: input, output, responsible, completion, failure, retry.
3. Its own audit found drift, orphans, duplicates and one subject in three places, undetected until an agent was hired to audit.
4. Org Brain already holds the record: append-only findings, decision versions, computed hypothesis status, provenance by id and hash.
5. Org Brain has no maintained synthesis: a lesson is written once and never re-compiled when its finding changes.
6. The three are complementary; the only overlap to refuse is a second canonical store.
7. Knowledge reaches agents by phase only.
8. `plan3/REPORT.md` has no Oracle section; `foundation/REPORT.md` says the word "Oracle" is taken (Karant: the judge).
9. `knowledge/` has no principles index; F1–F11 are cited, not listed.

Key question (wiki compilation on database rows): yes. Raw rows are the existing ledgers; a compiled entry is an append-only revision row with sentence-level links to its sources; the index is a view, the log a table, the schema is vocabulary rows plus hashed compile instructions; a new source marks entries stale by shared concept or superseded source; the compiler cannot accept its own revision. CD-071 already works this way for decisions (draft file, version row, regenerated file); a rendered Markdown view repairs diffs and file fluency.
Chain arrows that exist: observation→finding; finding→lesson and lesson→standard (by hand); skill→capability (phase agents); execution→evidence (phase work). Planned only: principle→skill with a computed grade; evidence for platform agents; evidence→knowledge update (automatic only for hypotheses).
Not read: Notion pages Preferences, Principles, Findings, Idea Log, Registry; Fortémi; live databases. No Notion page failed.
TO TELL THE OWNER: one Notion page records a GitHub token inside a git remote URL on the Grokbot box; whether it was rotated is unverified. (Value not copied anywhere.)

## W7 Fortémi (`notes/W7-fortemi.md`)

1. A full application: Rust API, job worker, Node MCP server, Redis and local model services owning their own PostgreSQL 18 database. Not a library or schema add-on.
2. Needs long-running services and PostGIS, so it cannot run on Vercel. Neon compatibility not checked.
3. The atom is a note; the machine revises, tags, embeds and links it. No claim, decision, rule or authority entity.
4. "Hybrid" is two SQL lists fused in Rust by reciprocal rank (k = 20), optional MMR. The "BM25" is weighted `ts_rank`.
5. By the reader's reading, the lexical/semantic weights do not change fused order, and graph is not fused into default search.
6. Links are similarity above 0.7 or `[[wiki]]` syntax: untyped, never "supports" or "supersedes".
7. Vocabulary is genuine SKOS with a status workflow, but a concept is auto-approved after three uses, with no approver.
8. Provenance uses W3C PROV terms for AI revisions and records the model. The original is kept, though editable and capped at 50 versions.
9. "Validated" is only a tag anyone can apply.
10. Under a year old, single licensor, 95 releases, fast schema churn.

Licence (BSL 1.1), quoted: "You may use the Licensed Work without a separate commercial license solely as a single-user workstation tool — that is, run by and for one operator on that operator's own local machine". "Deploying the Licensed Work as a multi-user, networked, hosted, or otherwise shared server ... requires a commercial license from the Licensor." Converts to AGPL-3.0 on 16 February 2030.
Recommendation: ignore as a component; borrow ideas rebuilt from the public standards, not its SQL: SKOS-shaped vocabulary tables approved by a named actor; `tsvector` plus pgvector with RRF in one query; strict required/any/excluded filters before ranking; original beside machine output with activity and derivation tables; source-addressed idempotent import of the Markdown; a Postgres job table with a failure taxonomy.
Not read: 179 of 187 migrations, architecture docs and ADRs, MCP tool bodies, revision prompts, tests.

---

# Zoe's cross-reader synthesis (my reading of the nine hand-backs; inputs to Stage B)

1. STORE ACTS, DERIVE STATUS. Karant never stores priority; Infinitary stores four states and derives blocked, held and ready; Org Brain computes a goal's "n of m verified" on read. Three independent designs agree with distinction D1 (happening, record, projection). Schema rule: few stored states, status as views.
2. GOAL ACHIEVEMENT IS NOT CLOSED TASKS, and the sources split on how. Karant: key results each name a proving check; finished work is "banked" until delivered. Org Brain: evidence-defined, computed, but no achieved record and linked to no work. Paperclip: declared status anyone can set (the anti-pattern). Infinitary: no goals by design. The plan must pick: a goal is a condition proven by checks, with work linked to the evidence it is meant to produce.
3. THE UNIT OF WORK IS FRAGMENTED. Thirteen representations in Org Brain, joined across databases by URLs and names; Karant had three node stores joined by name. One unit plus one shared actor id is the central schema decision.
4. DOER IS NOT JUDGE survives only where the database enforces it. Paperclip and the blackboard both let the doer close its own work; Org Brain's obligations forbid it by constraint. So the single unit should be the obligation generalised, with the bus work item as the claim and the run as the execution (W9's proposal; to test in Stage B/C).
5. DISCOVERED WORK has the same two-tier shape in Karant (ungated append-only gaps; gated intake with a sponsor) and Infinitary (inert filing, mandatory verdict, `discovered-from` link, never a child). Adopt: cheap capture, gated admission, typed origin link.
6. SIGNALS: the gap is semantics, not infrastructure. A closed table of event kinds, watches with baselines, and rules; no Windmill.
7. KNOWLEDGE: three readers converge. Four stores with explicit promotion acts (W5) is the same design as wiki compilation on rows (W8) and as "no second canonical store" (W7). Only two things are missing: a per-subject shared notes space, and maintained synthesis (compiled entries that go stale when a source changes).
8. ROLES: identity, role, part, stance, loadout are separable; a loadout may only narrow; the real bound is the key's scope, which today is the owner's full reach.
9. NO NEW COMPONENT IS RECOMMENDED. Windmill (semantics gap; licence), Fortémi (BSL single-user workstation only), Paperclip (doer/judge is configuration, 319 migrations), mcp-roles (mechanism only), blackboard-mcp (no provenance, claims never expire): all "borrow ideas, do not install". This matches the owner's "do not simply recommend installing every useful tool" but must be re-checked by a critic so it is not a reflex.
10. WORD COLLISIONS to settle: Oracle (Karant: the judge; later use: context selector), Profile (Org Brain: track record), Lane (two live meanings in Karant), Role (six meanings), Inbox and Batch (Infinitary's meanings differ from ordinary use), "fact" (blackboard: a claim), "task" (on Org Brain's Avoid list for obligation).
