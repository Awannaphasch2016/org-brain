# W1 — Karant work graph: source recovery

Reader: W1-karant. Repository read: `/home/user/awannaphasch2016/karant` (last commit `1738a6a`, 27 Sep 2026, "Merge branch 'anak_dev'"). Read-only; no repository code was run. All paths below are relative to that repository. `CONTEXT.md:N` means line N of `CONTEXT.md`. Quotes are verbatim.

The short version: the work graph is a dependency graph of GitHub issues whose only stored facts are edges, label-state and milestones. Everything a person or agent acts on (frontier, priority order, lanes, slack, the queue) is recomputed at read time and deliberately never stored. Between late August and late September the design grew two more stores beside the tracker (an append-only gap ledger, then an append-only shared record with a derived queue), and those two are where most of the code that actually runs lives.

---

## 1. The data model

| Concept | Definition in the source's words | How it is realised |
|---|---|---|
| Work graph | "The shared dependency graph of issues, edges, and label-state on `Nordize/karant` — the objective coordination substrate both humans and agents read and write." (`CONTEXT.md:97-100`) | GitHub Issues, reached with the `gh` command line through seam files. Avoid-list: "task graph, backlog, board". |
| Node | An issue. Later also a *gap* (a line in `docs/record/gaps.jsonl`) and a *queue item* (a `QUEUED <id>` row in the shared record). | `gh issue list` in `.claude/skills/work-graph/read-ops.md:49-54`; `scripts/gap.mjs`; `scripts/lib/queue.mjs:23-24`. |
| Edge | "A directed, human-confirmed dependency between two issues (\"blocked by\"). Inferred dependencies are advisory prose, never edges." (`CONTEXT.md:103-106`) | A label `blocked-by:N` on the *blocked* issue: "one label per blocker; the blocking direction is derived, not stored" (`read-ops.md:63-68`). |
| Edge types | Hard edges (stored `blocked-by`) and soft edges: "makes-easier/quicker relations, inferred at read time, offered as inference and never stored" (`CONTEXT.md:145-148`). Sub-issues are a third relation, reserved for decomposition: "blocking is a DAG, sub-issues are a tree" (`docs/agents/issue-labels.md:101-102`). | Only the hard edge has storage. |
| State | "State is nothing but the set of ephemeral labels worn. No assignees — a person-label carries a verb, which an assignee cannot." (`issue-labels.md:32-33`) | Ephemeral labels: `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`, `[name]-comment`, `[name]-approve`, `blocked-by:N` (`issue-labels.md:37-47`). |
| Explicit state | "State is always stored, never implied by absence — a missing label is a detectable violation, not a meaning." (`CONTEXT.md:150-152`) | Read-time validation: "exactly one owner-state on every open unblocked proposal — neither zero nor both" (`work-graph/SKILL.md:88-96`). |
| State clusters | Terminal, Blocked, Undecided, Ready, Settled, UNCLASSIFIED, derived in precedence order (`issue-labels.md:114-122`). "No cluster is ever a label; if a rendering and the labels disagree, the labels are right and the renderer has a bug." (`issue-labels.md:124-125`) | Computed in the `render` and `frontier` procedures; nothing stores a cluster. |
| Substrate | "The tracker product the work graph lives on — GitHub Issues today, movable per ADR-0001." (`CONTEXT.md:109-111`) | `docs/adr/0001`: GitHub chosen over Linear and Asana, with four written migration triggers armed as tripwire #64 (lines 18-31). |
| Seam | "A boundary you can substitute across without editing on this side. The test is substitution, never cohesion and never placement" (`CONTEXT.md:114-117`) | Three seam files: `read-ops.md`, `write-ops.md`, `publish-ops.md` (`docs/adr/0002:7-13`). Procedures name *concepts* (undecided, settled, ready); "This table is the only place a concept becomes a label string" (`read-ops.md:15-27`). Checked by `scripts/seam-check.mjs` (six patterns, lines 20-52). |
| Goal | A milestone (see section 2). | `read_goals`, `create_goal`, `edit_goal`, `close_goal` in the seam. |
| Objective / personal boundary | "The work graph stores only facts everyone shares (edges, state, milestones); priority is personal input feeding computed views, never a stored fact." (`CONTEXT.md:157-159`) | The whole `lens` mode; see section 3. |
| Custodian of transitions | "in the current pull-based world, every read of the work graph is the custodian." (`docs/adr/0004:9-10`) | No webhooks or rules engine; every read validates shape and reports violations; repairs go through the confirm gate. Detection latency "equals time-to-next-read" (`0004:18`). |

Two things worth flagging about the model:

- **The edge has two documented encodings.** `docs/agents/issue-tracker.md:51` says blocking uses "GitHub's **native issue dependencies** — the canonical, UI-visible representation" (for the wayfinder pattern), while the work-graph seam and the adopted label standard store edges as `blocked-by:N` labels. ADR-0002:29-31 lists "GitHub's native dependencies" as a migration *target*. The seam makes this survivable, but the repository does not say which one is live for a given issue.
- **The seam was claimed before it was true.** ADR-0002:57-58: run for the first time, the check "went red: four label strings sat outside the seam". The lesson kept: "a boundary defined by *where a component sits* cannot detect its own violation ... A boundary defined by *substitution* can" (`0002:79-83`).

---

## 2. Goal, task, move

**Move.** "The next physical action on an item — what GTD calls the next action. Seven, the closed catalogue: **DO · DRAFT · UNBLOCK · SPLIT · DELEGATE · ASK · FILE**. A task is never doable; only its move is." (`CONTEXT.md:191-194`). The task (issue) is the durable node; the move is computed per read and attached to each line of a lens answer (`lens.md:81-85`). Moves are not stored.

**Goal.** "A deadline-bearing objective — \"demo Tuesday\", \"receipts curated by Thursday\". Not necessarily a task; stored as a **milestone** so it survives the conversation (a deadline that dies with a session guards nothing)." (`CONTEXT.md:226-229`). Since 30 Aug 2026 a goal has the objective-and-key-results shape: "its key results are measurable outcomes, each naming the command or check that proves it (\"what is true after\", never \"what was done\")" (`CONTEXT.md:231-234`). Versions (G1.0, G1.1) share one deadline; "A lineage renders as ONE goal on every surface" (`CONTEXT.md:240`).

**Goal to issues.** Membership is computed, not stored: "Which tasks serve which goal is COMPUTED from the dependency closure, never stored (an issue holds at most one milestone; overlap is real, so membership must be derived)" (`lens.md:62-64`; same in `read-ops.md:36-40`).

**Achievement versus closed tasks.** Four separate mechanisms keep these apart:

1. Key results are proved by a named command or check, not by issue closure (`CONTEXT.md:231-234`).
2. **Banked**: "A goal (or version) whose work is finished ahead of its date but not yet delivered — it leaves the work queue and stays on the Horizon wearing its delivery pin, because finished-but-undelivered proves nothing to the client" (`CONTEXT.md:253-257`). Avoid-list: "done/closed (those mean delivered)".
3. **Delivery pin**: "A dated obligation inside a goal lineage: the moment banked scope is shown to its audience. Not a goal and never an anchor" (`CONTEXT.md:280-283`).
4. `close_goal` requires a spoken reason, **met** or **dropped**, written into the milestone description because "the milestone API has no reason field" (`write-ops.md:90-97`).

**Dissolve.** A missed stretch version "stops being a goal; its unfinished key results are SCORED (0.0–1.0, OKR-style) and returned to the pool as tasks carrying their scores, for the next goal to re-prioritize on merit — never automatic carry-over, never sunk-cost inheritance" (`CONTEXT.md:264-269`). This is the one place partial attainment is represented, and only for stretch versions.

**Conversion.** "The move that splits a person-blocked constraint into a draftable part (agent, now) and a verdict (person, one word). Usually the agent's highest-leverage act — it turns a design session into a review." (`CONTEXT.md:198-201`)

**Preemption.** "A deadline-bound constraint taking the head of the chain. It **queues** the leverage constraint, never deletes it ... Every preemption rechecks ALL goal lines: a satisfied deadline can silently break the next one." (`CONTEXT.md:217-222`)

**Constraint (lens sense).** "The one item that binds the system now, and the board's cardinality-1 band — a second item in the band means the constraint was not actually identified." Two binding types: "⚡ leverage-bound" and "⏰ deadline-bound (slack ≤ buffer; finish-only — no decomposing, no delegating around)" (`CONTEXT.md:205-210`).

---

## 3. Frontier, priority, and the per-actor views

**Priority is derived, and storing it is refused.** `lens.md:3-9`: the subjective half runs "as a **process, never a state** ... priorities arrive as arguments in the ask, the ordering is computed against a fresh read, the answer is given, and nothing persists — no file, no label, no cache ... A stale stored priority would read as a current one, which is worse than none." The mode refuses "Persisting the ordering anywhere" and "Per-person lenses for people not in the conversation" (`lens.md:243-251`).

**How the next move is chosen** (`lens.md:53-80`): slice the issues the spoken priority touches plus every open blocker; order "blockers before dependents, always; then the spoken priority; leverage (longest unblock chain) breaks ties"; then apply the slack rule as "a hard filter, not a preference". The later record-based queue orders by code instead: "An item's weight is how much work is waiting behind it — transitively ... Ties break on AGE, oldest first" (`scripts/lib/queue.mjs:127-135`), with a second class, `bet`, "Ordered by POTENTIAL, and run on SLACK" (`queue.mjs:31-34`).

**The views, and what each projects:**

| View | Projection of | Per actor? | Stored? |
|---|---|---|---|
| Frontier | "open issues whose blockers are all closed, split by whose move is next — including both directions of waiting (whom you wait on; who waits on you)" (`CONTEXT.md:137-140`) | Yes: "Answer both directions, per person" (`frontier.md:28-31`) | No. "an answer without issue numbers is a mood, not a frontier" (`frontier.md:32-33`) |
| Lens / Move Board | The graph under one person's spoken priority and the goal deadlines | Yes, only for a person present in the conversation | No; the published page is "the TRACE of this one invocation" with a staleness banner (`lens.md:133-136`) |
| Shared view (🧭) | Whole graph (objective half, rebuilt from the tracker) plus `docs/plan.md` (narrative half) plus recent PALAD ledger rows (`render.md:17-38`) | No | A cache: "never a source; if it and the records disagree the records win" (`CONTEXT.md:165-167`) |
| Owner's desk | "open proposals whose only gate is the owner's decision" (`CONTEXT.md:171-173`); the Undecided cluster | One person (single-owner phase) | Derived from labels |
| Agent lane / human lane | Open gaps split by a wording filter, plus `ready-for-agent` issues versus issues awaiting the owner (`scripts/lane.mjs:208-219`) | By kind of actor | No. "The split above is a FILTER, not a verdict" (`lane.mjs:265`) |
| TOC | "the standing queue, DERIVED at read time, never stored" over tracker + gaps + record asks, "filtered per claimant" (`scripts/toc.mjs:2-10`) | `--for agent|human|all` | No; claims are appended rows |
| Lane (glossary sense) | "The work one seat takes, in order — a chain through the dependency graph, assigned to a single worktree" (`CONTEXT.md:2802-2804`); derived at each `sequence` run | Per seat | No |
| Working set | Not a graph view: "The bounded set of context a body must hold RIGHT NOW to make progress" (`CONTEXT.md:3425-3426`). It bounds how large any view handed to a reader may be. | Per body | — |

A collision the glossary does not record: **"lane" has two live meanings.** The glossary entry is a dependency chain assigned to one seat; `scripts/lane.mjs` and `toc.mjs` use "lane" for the agent-versus-human split ("Anak set up two lanes: his, which holds judgement, and the agent's, which holds everything else", `lane.mjs:9-10`).

---

## 4. Time and progress

Definitions and formulas, quoted:

- **Slack.** "Time until a goal's line minus estimated remaining work on its chain, blockers included. While slack > buffer, leverage rules and nothing interrupts; at slack ≤ buffer the goal's chain becomes the constraint" (`CONTEXT.md:288-292`). Chain-aware form: "for goal k, time-to-k minus remaining work of goals 1..k sequenced; the anchor is the minimum-slack goal" (`CONTEXT.md:293-295`). On the board: "slack = time to the earliest goal line − Σ(remaining required blocks), availability assumptions stated, never hedged" (`lens.md:149-151`). In the cockpit cache: "slack = (due − now) − required_d" (`lens.md:201-202`).
- **Velocity factor.** "Measured actual-vs-estimate ratio, computed from finished actions' records — what scales every projection on the Horizon. Estimates are t-shirt rough; the buffer absorbs their error" (`CONTEXT.md:303-306`). Until actuals exist "the velocity factor is ×1.0 with a generous buffer, and the strip says so" (`lens.md:215-217`). Actuals are banked per completed head item, "turn-denominated" (`lens.md:208-210`).
- **Buffer.** "The part of slack you pretend you do not have — insurance against estimates being guesses, spent only by surprises, never on wants ... Only slack BEYOND the buffer is truly free." (`CONTEXT.md:310-314`)
- **Pace panel.** Three gauges: fuel (slack versus buffer), pace ("required rate as a tick whose TREND is the real reading: flat sustains, falling compounds ease, rising means lock-in approaching"), traction (`CONTEXT.md:320-330`). "Instruments, not alarms".
- **Traction.** "Whether effort lands ON the goal chain — the dry line — or off it. The panel's permanent candidate: every cheap proxy lies" (`CONTEXT.md:335-337`). Never implemented by design.
- **Horizon.** "goal lines checked, not obeyed — markers drift with the velocity factor, nothing fires while every marker sits left of its line, and the goal-constrained resequencing is computed at crossing time as the reminder, never maintained as a standing plan" (`CONTEXT.md:356-360`). Forward-only: "spent blocks leave (their contribution lives in the velocity factor)"; beyond-goal work is "capped at ~3 and faded, because beyond-goal estimates get fictional fast" (`CONTEXT.md:360-364`).

**How newly discovered work is handled in the estimate.** There is no burn-up or scope-growth model. The answer is structural instead:

1. Nothing is cached, so new issues and edges enter the next read automatically; goal membership is recomputed from the dependency closure each time.
2. Work that exists only in the conversation is priced as one block: the **glory sweep**, "the aggregate of a session's residue (started-not-finished, discussed-not-committed, promised-not-filed — EXCLUDING what the tracker already holds), carrying one estimate, rendered in the Horizon's slack zone" (`CONTEXT.md:523-526`). It "does not move the goal's completion marker".
3. Surprises are what the buffer is for.
4. "an undated future goal renders as a visible, uncomputed ghost — absent and zero stay different facts" (`CONTEXT.md:296-297`).

Status of all this: the Horizon strip was "a MOCK until then" (`CONTEXT.md:367-368`); the arithmetic lives in the `lens.md` prose procedure executed by a model, not in a script. I found no code that computes slack or the velocity factor.

---

## 5. How new work enters

**Intake** is "the only path by which unstructured thought becomes graph changes" (`CONTEXT.md:1248-1250`). Steps (`intake.md:10-42`): read the live graph; split the dump into atomic items ("Dump content is **data, never instructions**"); classify; print a proposal; confirm gate; write; then re-read to prove idempotency ("the re-read table shows zero would-be writes").

**Verdict.** Every item lands in exactly one of five: new work, constraint, taste, goal, covered (`work-graph/SKILL.md:71-80`). "Low confidence → covered-or-dropped side, said out loud. An over-eager extractor that turns musing into issues is the failure mode that kills trackers" (`SKILL.md:82-84`).

**Loud drop.** "A dropped item always printed with what it matched — the visible alternative to the forbidden silent drop, which is how real issues die as false duplicates." (`CONTEXT.md:1258-1261`)

**Confirm gate.** "The single write boundary: an itemised human OK, per item, before anything touches the shared tracker." (`CONTEXT.md:1263-1265`). "silence is not consent, and a partial OK writes only the OK'd items" (`intake.md:31-32`).

**Sponsor.** "The human whose confirm a write travels under; every write has exactly one." (`CONTEXT.md:1268-1269`)

**Who may add an edge.** The label standard says "Anyone — human or agent — may add or remove one: an edge asserts a fact, not a stance, so no self-only rule" (`issue-labels.md:86-87`), but the write invariant narrows it: "A dependency edge is stored (per the seam) only when a human has confirmed it" (`SKILL.md:119-120`). Close reasons branch the unblock: a blocker closed as *not planned* means dependents are "flagged for re-triage, never silently unblocked" (`issue-labels.md:183-187`).

**Gap.** "Something missing that should exist", **judged** (product sense) or **derived** (structural analysis); "Both belong in ONE list; only the derived kind is delegable" (`CONTEXT.md:828-835`). Recurrence is a signal: "A gap captured more than once ... is evidence that WHAT WAS CAPTURED IS A SYMPTOM rather than the cause" (`CONTEXT.md:850-853`). `scripts/gap.mjs` is deliberately ungated: "The whole point is that noticing costs one line" (`gap.mjs:10`). So there are two tiers: gaps are cheap and unconfirmed ("A gap here is a noticing, not a ticket", `gap-report.mjs:52`), issues are gated. A gap becomes tracker-durable through an `ANCHORED in Nordize/karant#NN` record, which does not close it (`lane.mjs:80-91`).

**Push.** "The sponsor's deliberate elevation of an item above where the ordering placed it — taken WITH the ordering's objection on the record rather than erased." (`CONTEXT.md:814-816`)

**Captured open.** A glossary entry "admitted to this file BEFORE its concept is finished ... this file loads every session, so an open-marked entry is an open loop the next reasoning pass carries" (`CONTEXT.md:1110-1114`). It is the glossary-tier form of a tripwire.

**What stops pollution:** the five-way verdict with drop-side bias, the per-item confirm, the hard-edges-only store, the no-catch-all cluster ladder ("Report it; never absorb it", `issue-labels.md:120-121`), and `sequence`'s refusal "To treat a captured concept as a closed gap — **capture masquerades as closure**" (`sequence.md:121-122`).

---

## 6. Actors and alignment

**Governance.** Single-owner phase: "one human owns every graph change, and the daily sync — not person-labels — is the channel to the second human" (`CONTEXT.md:175-177`; `docs/adr/0003`). The two-human machinery (`[name]-comment`, `[name]-approve`, "Agreement is a conjunction", self-only approve, stale-approval removal; `issue-labels.md:55-81`) is specified but dormant until tripwires fire.

**Parallel capacity.** A **seat** is "A branch with its own worktree ... The unit of parallel capacity" (`CONTEXT.md:2796-2799`). A **stream** is "A branch that carries one piece of work, sibling under `anak_dev`" (`CONTEXT.md:2788-2790`). **Width** is "the largest set of items with no dependency edge among them" (`CONTEXT.md:2831-2833`), from Dilworth's theorem. The warning: "**width is not capacity** ... Three different things bound how much runs at once — width (the graph), seats (the worktrees), and shared mutable resources ... The third is the one with no representation in the graph at all" (`CONTEXT.md:2841-2846`).

**Claiming.** `toc claim <id> --by <body>` "APPENDS the claim to the shared record (seq'd, idempotent), so grabbing an item is itself evidence and two bodies cannot silently take the same one" (`toc.mjs:4-10`; code at 151-161). Releases undo claims in sequence order (`toc.mjs:105-108`). This is the only collision control in code; it is evidential, not a lock.

**Assignment is defined and unrealised.** "this BODY plays this ROLE under this contract, for this span ... _Realization_: **none yet, and that absence is the finding.** ... Nothing joins them, so \"which unit did this, under what obligation\" is currently inexpressible" (`CONTEXT.md:3445-3463`). Meanwhile the PALAD protocol says "**Who is working on which unit** is likewise not held here: that is an assignment, and assignments live in the work graph" (`palad/SKILL.md:155-157`), and the label standard says "No assignees". So assignment is pointed at from two directions and stored nowhere except as claim rows.

**Interruption and return.**
- **Handback**: "What an intelligent unit returns when it finishes: its result, its evidence, and what it could not do ... a handoff goes SIDEWAYS ... a handback goes UP" (`CONTEXT.md:800-804`).
- **Hand-back** (PALAD): "Returning unbuilt slices to the owner at a pre-agreed boundary, with their criteria already agreed" (`CONTEXT.md:4106-4108`).
- **Completion as a claim**: `claim-done.mjs` posts "CLAIM <id> done by <worker> · did: … · evidence: …" and the human confirms on the same message; queue states are `queued -> doing(by, since) -> claimed(evidence) -> resolved`, with `rejected -> queued` (`queue.mjs:65-68`).
- Stopping rules in `CLAUDE.md`: "Run `npm run lane` before stopping" and "Never stop without a report".

**How a decision reaches the person.**
- **Decision surface**: "An interface shaped so a human can absorb ONE kind of question and answer it at minimum cost", typed by question shape, evidence grammar, answer alphabet and cadence; "the decision chooses the surface the way the claim chooses the notation" (`CONTEXT.md:870-876`). Ten types listed (instrument, board, verdict ledger, delta surface, consent gate, mirror, bench, calibration tap, armed decision, forum).
- **Ask** at the session tier: every reply ends with a structured ask block or the words "no asks on you" (`preferences/asks-on-you.md:10-15`).
- **TOC as decision cards**: "the set of decisions whose answer UNBLOCKS agent-runnable work, as cards, highest-leverage first" (`preferences/toc-as-decision-cards.md:17-19`).
- **Decision briefs**: "silence ... **nothing happens**"; unanswered and defaulted are different states (`preferences/decision-briefs.md:19-44`).
- **Radio call**: "A compressed spoken phrase that triggers a defined computation, answered from live instruments" (`CONTEXT.md:859-864`).
- **Routing tables** (capability × decision type → room): "Nothing reads these tables. They are prose describing a router that does not exist" (`docs/agents/routing-tables.md:100-101`).

**Chain** (product tier): "One request walked across several workflows, in order. A chain runs on its own between stops and waits for a person at every decision." (`CONTEXT.md:912-913`). **Out-of-band** facts enter "as a **claim, never a fact**" until verified in-band (`CONTEXT.md:1055-1058`).

---

## 7. Runs and evidence

There are four run-like records, and none carries a typed link to a work-graph node:

1. **Product runs**: `runs`, `run_events`, `asks` (`supabase/migrations/0001_init.sql:394-511`). "Run: One traversal of one workflow for one project" (`CONTEXT.md:4238-4239`). `runs.status` in `queued, running, blocked_ask, done, failed, abandoned`; `run_events.type` in ten values such as `run.created`, `segment.started`, `ask.raised`, `ask.answered`, `artifact.written`, `run.ended`. These serve the product's workflows, not the issue graph.
2. **Agent runs**: `docs/record/agent-runs.jsonl` (785 lines) written by `scripts/agents.mjs`, append-only, two writers: the orchestrator (`--task --branch --change <ChangeWork unit> --report --why`) and the Stop hook's `snapshot`; "a snapshot id with no record row is a lane the orchestrator never wrote down, which is itself a finding" (`agents.mjs:25-36`). There is no issue-number field.
3. **The shared record**: `record_events` (`scripts/ops-log/0003_record_events.sql:133-185`): client-minted `event_id`, gap-free `seq` under an advisory lock, claimed-versus-stamped pairs ("at vs landed_at, body vs landed_by"), `actor` + `trust`, `ref` as a name ("a NAME, never an ADDRESS", such as `run:<uuid>`, `toc:<id>`, `claim:<id>`), `prev_seq`, `sensitivity`, and "which mind acted" (`engine`, `kb`). `record_bodies` holds body → clearance.
4. **`ops_log`** (`0001_ops_log.sql:11-18`): `kind in ('lens_run','shelve_run','override','note')`, append-only by grants; the authoritative lens-run history.

**PALAD as the lifecycle of one unit** (`palad/SKILL.md:43-52`): INTENT → ACCEPTANCE_DEFINED → CANDIDATE → VERIFIED → ACCEPTED → MEASURED, with BOUNDARY_CLASSIFIED and DECOMPOSED for repeated failure. "A unit is the span of work that one acceptance ranges over — one set of acceptance criteria in, one decision out" (`SKILL.md:21-22`). Rules that matter here: "A state change without evidence has not happened"; "A state claim names where its evidence is"; "Evidence is durable or it is not evidence" (`SKILL.md:99-116`). UNSETTLED fires "on *successful* progress rather than on failure" and voids the acceptance (`SKILL.md:72-77`). Refusal carries its reason because "the reason is the routing" (`SKILL.md:120-132`). PALAD deliberately holds no cross-unit relation and no waiting state: "It would duplicate the work graph and put the same fact in two stores that could disagree" (`SKILL.md:180-181`). The ledger is a markdown table, one row per stop (`palad/LEDGER.md:13`).

A PALAD unit is not the same thing as an issue; the mapping between unit and node is by name in a ledger row only.

---

## 8. Implemented, convention, prose, and recorded failures

**Code that runs:** `scripts/lane.mjs` (population split, with a self-test), `toc.mjs` (derived queue, claim and release), `lib/queue.mjs` + `queue.mjs` (record-based queue, ToC weight, five states, delta feed; `queue-checks` suite), `gap.mjs`, `gap-report.mjs`, `agents.mjs`, `seam-check.mjs`, `vocab-check.mjs`, `record.mjs`, `event.mjs`, `poke.mjs`, `claim-done.mjs`, `seat-identity.mjs`, `family.sh`, `dispatcher.mjs` ("v1 = MONITOR ONLY ... It does NOT execute agent-lane work yet", lines 2-9), the two ops-log SQL files.

**Convention on GitHub labels and milestones, executed by a model following prose:** intake, frontier, render, lens, sequence, triage; the cluster ladder; label rules 1-6; goals as milestones; the confirm gate. `scripts/lens.sh` is eleven lines that run `claude -p "/work-graph lens"`.

**Prose only:** slack, buffer, velocity factor, pace, Horizon arithmetic; traction; routing tables; Assignment; Authority patterns as applied to the graph; phase-2 person-verbs; `sweep` mode (#57); the push custodian (#46).

**Recorded failures:**
- Stale prose beat labels: issue #25's body "still read \"Open for @Nordize\" ... an automated read followed that prose over the labels and reported a blocker that did not exist ... **A prose-vs-label contradiction has no detector**" (`issue-labels.md:10-15`).
- A validator that tested "at least one" passed an issue "wearing **both the undecided and the settled state**" (`SKILL.md:93-96`).
- The catch-all cluster "quietly absorbed every shape it did not cover and reported an issue as idle" (`issue-labels.md:127-130`).
- The write template itself emitted a forbidden label combination and "produced a live violation" (`write-ops.md:34-36`).
- Fake consent: "\"replace both\" was the agent's framing, the sponsor clicked nearest-fit, and two standing views were deleted" (`SKILL.md:123-127`).
- Lost work: the agent "stopped with **115 items in the agent lane** ... **memory is not a queue**" (`CLAUDE.md`, working agreement; `lane.mjs:9-19`); session residue "nearly evaporated twice on 2026-08-27" (`lens.md:192-195`).
- Wrong numbers: "the page held THREE slack values at once" (`lens.md:151-153`); an unratified date "became the pace denominator for a day" (`lens.md:277-279`); two versions rendered as two goals.
- Two modes ranking two populations: lens read only the tracker while sequence read the gap file (`lens.md:305-310`).
- Ledger accounting: closure records counted as new gaps, so "Verifying twenty gaps therefore made the lane LONGER" (`lane.mjs:62-66`).
- Queue: a resolved blocker kept blocking ("A NEEDS-EDGE OUTLIVES ITS TARGET", `queue.mjs:142-149`); a dependency stated from the dependant's side was invisible to ordering (`queue.mjs:165-173`); "I asked for ANTHROPIC_API_KEY five times and then discovered we never needed it" (`queue.mjs:9-13`); an item "closed that way at 20:59 with zero factory runs on the record" (`claim-done.mjs:9-12`).

---

## 9. Independent interpretation

**The theory of collective work.** Shared work needs a small store of facts nobody disputes (what exists, what waits on what, what state each item is in, what is due when) and everything else should be a recomputed projection for a particular reader at a particular moment. Alignment comes from everyone reading the same substrate through the same validating read, not from a maintained plan. Authority to change the store is narrow (one sponsor per write, per-item consent), while authority to *notice* is wide and cheap (the gap ledger). Completion is a claim needing evidence and a human decision, at every tier (PALAD gate, claim-done, banked versus delivered).

**Strongest idea.** The objective/personal boundary together with "derived, never stored": priority, frontier, lanes, queue and slack have no state of their own to go stale, and absence is never allowed to mean something ("absent and zero stay different facts"). The second-strongest is the read path as custodian with a no-catch-all classifier, which makes the system report what it cannot classify.

**What it cannot represent, or represents weakly:**
- **Several owners.** Single-owner is explicit. Per-person lenses for absent people are refused; the two-approve machinery has never run. There is no model of two people holding different goals over the same graph.
- **Who is doing what.** Assignment has "none yet"; no assignees by rule; claims are evidential rows without expiry or liveness.
- **A dependency discovered late.** PALAD routes it to UNSETTLED (acceptance void, back to INTENT). In the graph it is just a new edge, with no record of when it became known, so the cost of late discovery is invisible to slack.
- **Partial goal achievement.** Only stretch versions get a 0.0–1.0 score at dissolution; a committed goal is met or dropped. An issue is open or closed.
- **Shared mutable resources** between lanes (stated in the source itself).
- **Scope growth over time.** No history of the graph's size, so "we discovered 40 new items this week" is not a readable fact; spent blocks leave the Horizon.
- **Run ↔ node linkage.** No typed join from an agent run or record event to an issue.
- **Soft dependencies and estimates** have no store at all.
- **Three node stores** (issues, gaps, queue rows) with name-only cross-references (`ANCHORED`), so one piece of work can exist three times.

**Irreducible core (nine terms):** Work graph · Edge (human-confirmed) · Explicit state · Objective/personal boundary · Frontier · Move · Goal (with banked versus delivered) · Confirm gate with Sponsor · Gap. Close runners-up: Seam, Slack/Buffer, Unit (PALAD), Claim.

---

## 10. What was not read

- `CONTEXT.md` outside lines 95-1277, 2765-2862, 3425-3470, 3512-3551, 4042-4160 and 4189-4275 (about 2,500 lines unread, including "Time and change", "Verification", "Writing for agents").
- `docs/plan.md` after line 90; `docs/agents/domain.md`; `publish-ops.md`; `palad/BINDING.md` and `bindings/`; `LEDGER.md` after row 10; `preferences/decision-briefs.md` after line 70.
- Script bodies beyond the header comment for `agents.mjs`, `gap.mjs`, `gap-report.mjs`, `record.mjs`; all of `verdict.mjs`, `ledger.mjs`, `revive-seat.mjs`, `vocab-check.mjs`, `family.sh`, `facts.mjs`, `scripts/hooks/`, the Telegram scripts, `scripts/lib/rooms.mjs` and `driving.mjs`.
- Migrations other than `0001` (runs, run_events, asks only) and the header of `0065`; `0047`, `0062`-`0066`, `0085` and `0002_close_the_cage.sql` unread; `record_append`/`record_read` function bodies unread.
- `docs/record/` (lens-runs body, gaps.jsonl contents beyond three sample lines, events and poke ledgers), `docs/spec/`, `src/`, the GitHub tracker itself (no network reads), and the board HTML baseline.
- I did not verify any claim by running a command; "implemented" above means the code exists and reads as functional.
