# W9: what Org Brain already has for a Work Graph, and what it lacks

Read-only inventory of `/home/user/org-brain` at commit `9ecfaeb` (22 Dec 2026). Nothing was changed, no code that writes was run, no database was queried: every statement below is from source text, not from data. It extends R8 (the ontology inventory) and does not repeat it.

Short names: **BUS** = `docs/agent-bus/schema.sql`, **CTL** = `scripts/agentctl.mjs`, **README** = `docs/agent-bus/README.md`, **PS** = `lib/platform-schema.mjs`, **EXP** = `experiments/schema.sql`, **GL** = `GLOSSARY.md`.

A correction to R8 first: there are **four** databases, not three. README:5 says the bus database is "separate from the app's `neondb`, like `developer_reports`", and `docs/reporting-standard/sql/developer_reports.sql:1` defines that fourth one (report history). It holds no unit of work.

---

## 1. Inventory, one row per Work Graph concept

| Concept | What exists (where) | Definition in the source's words | States | Missing or broken |
|---|---|---|---|---|
| **Goal** | `goals` (PS:830-836), platform DB. Columns: `key`, `position`, `name`, `kind`, `deadline text`. | GL:258 "Something the owner wants to be true, of one kind (capability, deliverable or outcome), defined by the evidence that would show it is done." | None stored. The page computes `verified: n, total: m` (`lib/web-goals.mjs:66-67`). | No status, no owner, no organisation. `deadline` is free text ("Today (minimum)", PS:856). Written only by migration seed (PS:855, 861, 879): no command or route creates or changes a goal. No link to any work. |
| **Task (unit of work)** | Thirteen representations, section 2. For platform agents: `work_items` (BUS:71-87), bus DB. | README:17 "Queue / work item: Each subscriber's copy, one row in `work_items`, processed by one session." | pending, claimed, done, failed, cancelled, parked, withdrawn (BUS:984). Kinds task, update, ack (BUS:986). | It is a delivery copy, not a task: one row per recipient per event. No creator column, no acceptance, no due date. |
| **Dependency between tasks** | Only in the product: feature issues `ISS-nnn` with a `Depends:` field in `docs/feature-issues.md` (Git), parsed at `lib/issues-validate.mjs:15-19`, enforced at `lib/build.mjs:137-150`. | `lib/build.mjs:137` "The next issue may be built only once every issue it depends on is built". | n/a | Nothing for platform agents' work. Untyped (one meaning: build order). Lives in Markdown. |
| **Decomposition (parent/child)** | None as such. `runs.parent_run_id` (PS:1232) is a follow-on attempt, not a part. A request fans out to recipients (`requests`, BUS:988). The plan→issues step is decomposition by document. | GL:177 "A revision, a continue, a fix or a restart is a new run that names the run it follows (its parent run)". | n/a | No parent column or link on any work table. |
| **Actor** | Bus `agents` (BUS:5-17); platform `users`, delegate `agents` (PS:688), `account_keys` (PS:2148); phase agents are folders under `agents/`. | BUS:18 "Persistent agent identities. A session operates an agent; the agent outlives its sessions." | active boolean; session `end_reason` ended, expired, replaced, handed_off, lost (BUS:464). | No shared actor id across databases. The nearest universal form is the obligation's text reference: `lib/obligations.mjs:60` `"<kind>:<id>"`, and it has no `platform_agent` kind (PS:1119). |
| **Assignment** | `work_items.agent_id NOT NULL` (BUS:73), set by routing at delivery; `claimed_session_id` (BUS:80). `goal_evidence.produced_by text` (PS:842). `phase_approvers` (PS:259). `obligations.discharger_kind` (PS:1119). | README:16 "Each subscription gets its own copy of every matching event (fan-out)." | pending→claimed | Assignment is a side effect of subscription or address, never a recorded decision. `agent_id` is never updated by any function: work cannot move to another agent. `produced_by` holds display names ("Zoe, Farah", "Not assigned", "The tester", PS:863-889). |
| **Run / attempt** | Platform `runs` (PS:1220-1243) over legacy `step_runs`, `design_runs`. Bus `workflow_runs` (BUS:346). Bus `work_items.attempts integer` (BUS:82). EXP `experiment_runs` (EXP:225). | GL:177 "One attempt at a piece of work by the platform, from its start until it stops, kept as one record with why it stopped." | runs: running, stopped + `stop_reason` (12 words, `lib/vocabulary.mjs:61-74`) + `verdict`. workflow_runs: running, completed, failed, timed_out, superseded (BUS:353). | A platform agent's attempt is a counter, not a row. `runs.kind` is only step or design (`lib/vocabulary.mjs:44`). |
| **Step within a run** | Bus `workflow_steps` (BUS:363-373); platform `run_events` (PS:913, append-only); `work_items.progress jsonb` (BUS:83). | BUS:374 "One row per checkpoint reached, recorded once. verified_by: bus = the bus checked the facts itself; agent = an agent attested it." | passed, failed, timed_out | Three unrelated shapes. Progress notes are free text. |
| **Progress and time** | `work_items.progress` notes; `lease_until`; `workflow_runs.done` of `steps`; `requests.respond_by` (BUS:995); `obligations.due_at` (PS:1120); step `deadline_seconds`; goal `verified/total`. | BUS:90 "progress holds checkpoints so a replacement session can resume." | n/a | No estimate, no remaining work, no due date on a work item. The only estimates are money (`spend_reservations.estimate_usd`, PS:1327). |
| **Evidence** | `goal_evidence` + `evidence_judgments` (PS:837-853); `obligations.discharge_evidence jsonb` (PS:1125); `work_items.result text` (BUS:84); EXP `experiment_evidence`, `hypothesis_evidence`. | GL:268 "One fact that shows progress toward a goal... Finished work is not evidence until someone checks that it shows what the goal needs." | nothing_yet, produced, verified, rejected, computed (`lib/web-goals.mjs:32-36`) | A work item's `result` is unstructured and self-written. Production of goal evidence is matched by a regular expression on a bus event title (`lib/web-goals.mjs:25`). |
| **Acceptance criterion** | `goal_evidence.statement` (goal level). `Acceptance:` field of a feature issue (`lib/issues-validate.mjs:26`). Rubrics inside phase loops. | PS:862 "The use cases to show are approved" (an evidence statement, typical). | n/a | None on `work_items`, none on `obligations`. REPORT R4 already says: "A claim with a lease exists. No due date, no criterion." |
| **Blocker** | `park_work(... p_waits_for)` (BUS:1287-1300); `obligations.blocks_gate` (PS:1121); stop reasons blocked, needs_decision, needs_answer; `step_questions` (PS:615). | BUS:1293 "an item can wait for the owner or for nobody in particular". | parked | A blocker is a reason string plus owner-or-nobody, stored in the last element of a jsonb array and read back that way (`lib/web-platform-agents.mjs:41`: `w.progress -> -1 ->> 'waits_for' = 'owner'`). It cannot name another task, another agent or a decision. |
| **Priority** | None. | Claim order is `ORDER BY id` (BUS:1093). | n/a | No column in any schema (search for "priorit" in BUS, CTL, PS: no hit). |
| **Discovered work and intake** | `start_own_work` / `agentctl own` (BUS:1302-1313, CTL:924); `work-add` (CTL:1513-1522); `workflow_finding_proposals` (PS:1990) → `ob findings record`; EXP `experiment_findings.kind = 'follow_up'` (EXP:96-99); `docs/defects.md` (CD-030). | BUS:1310 "started; this work did not come from the queue". | n/a | Five unrelated side doors. None records what the discovery came from. `own` creates work already claimed by its discoverer, who then closes it alone. |
| **Actor-specific focus view** | `agentctl mine` (CTL:880), `queue` (CTL:1524); view `agent_status` (BUS:571-589, counts only); for a person `GET /eve/v1/web/waiting` (GL:253). | GL:253 "Everything that waits on one person, in every organization they belong to". | n/a | An agent's view is its inbox in arrival order. Nothing says what it should look at now: no ordering by priority, readiness or due date. |
| **Interruption and hand-back** | `release` = `finish_work(…,'pending',…)` (CTL:908-912); `park`/`unpark`; sweep release of lost sessions (BUS:1150-1154); `start_session` and `commit_takeover` move claimed items to the new session (BUS:168, 712); `handoffs` (BUS:248); stop reason `interrupted`. | README:19 "An expired lease returns the item to the queue." | see work item | Hand-back is only to the same agent's own queue. No return to the requester, no reassignment. A release writes its reason into `result`. |
| **Goal achievement, apart from task completion** | Only the computed count. | `lib/web-goals.mjs:4` "defined by the evidence that would show it is done". | none | No achieved record, no maintain-versus-achieve mark, no link from goal to tasks. Section 3. |

---

## 2. How many representations of "a unit of work" exist, and are they linked?

Thirteen, in three databases plus Git and GitHub.

| # | Representation | Store | Who reads it |
|---|---|---|---|
| 1 | `work_items` (task, update, ack) | bus | platform agents (`claim`, `mine`); the owner's Platform agents page (`lib/web-platform-agents.mjs:22-47`) |
| 2 | `requests` (any, all, quorum, announcement) | bus | the requesting agent (`requests`) |
| 3 | `workflow_runs` + `workflow_steps` | bus | agents (`runs`, `run-wait`); subscribers get updates |
| 4 | `handoffs.payload` (task, context, decisions, outstanding, a snapshot of work) | bus | the successor session |
| 5 | `obligations` + `obligation_events` | platform | the gate (`assertNoBlockingObligations`, `lib/obligations.mjs:182`), the sweep |
| 6 | `runs` (+ `step_runs`, `design_runs`) | platform | watchers, the web, `investigate-run` |
| 7 | `gate_cards` and `step_questions` (a decision or an answer owed) | platform | approvers, delegate agents, Waiting on you |
| 8 | A project's steps (`PHASES`, `lib/phases.mjs:14-25`; no row per step) | code | the router; "where it stands" is derived |
| 9 | Feature issues `ISS-nnn` and the GitHub issues made from them (`lib/build.mjs:124-130`) | project Git + GitHub | the implementation phase agent |
| 10 | Open-items register, `docs/defects.md` | project Git | phase agents; mirrored into 5 at the gate |
| 11 | GitHub issues and pull requests of `org-brain` and `org-brain-ui` | GitHub | platform agents and the owner |
| 12 | `goal_evidence` rows, each with a named producer | platform | the owner's Goals page |
| 13 | `workflow_findings` (disposition planned or fixed, with pull requests), experiments and `experiment_runs` | platform, experiments | the closure agent, `ob` |

**Links.** Real foreign keys exist only inside one database. Across representations the joins are text conventions:

- 1 → GitHub: `events.repo` + `events.subject integer` (the issue number, BUS:58) and `url text`. A work item made by `own` or `work-add` has no event at all.
- 2 = an `events.id` (BUS:989); its copies in 1 share `event_id`.
- 3 ↔ 4: `workflow_runs.ref = h.id::text` (BUS:714). 3 ↔ 1: none. `subject` is free text.
- 5 ↔ open items: key string `open-item:<project>:<id>` (`lib/obligations.mjs:240`); ↔ gate checks `check:<project>:<stage>:<sha>` (:213); ↔ decisions `effect:<actedForId>` (:291).
- 6 ↔ 7: `project_key` + `stage` text and the request trace id. 6 ↔ legacy: same id (PS:1234-1239).
- 12 ↔ bus: title match `'^(goal-[0-9]+)\.([0-9]+)(\s|:|$)'` on events tagged `evidence` (`lib/web-goals.mjs:25`). 12 ↔ 5: `goal_evidence.obligation_id` exists (PS:1194, "a goal's evidence = obligations + judgments", PS:1103-1104) and **no code in `lib/` reads or writes it**.
- 13 ↔ pull requests: `pull_requests integer[]` (PS:1942).
- Bus ↔ platform: nothing but the agent's name as text (an account key "is named for the platform agent that uses it", GL:53).

So: not one of the thirteen can be reached from a goal by keys, and platform agents' own work (1, 11) is joined to everything else by URLs and names.

---

## 3. "Evidence-defined goals": how a goal is defined and decided today

- **Definition.** A row of `goals` plus ordered rows of `goal_evidence`, each a `statement`, a `type` (run_result, artifact, human_judgment), and two free-text names, `produced_by` and `checked_by` (PS:837-844). Four goals and their evidence lists were seeded by migrations 031 and 032 (PS:855-893).
- **Production.** A platform agent runs `agentctl publish --tag evidence --title "goal-3.2 …"` (README:330). That is a bus event; the Goals page finds the newest matching title per item.
- **Judgment.** `POST /web/goals/:goal/evidence/:position/judgment` appends `verified` or `rejected` to `evidence_judgments`; a rejection needs a note (`lib/web-goals.mjs:91`). Only an account allowed `platform.judge_evidence` may do it (`lib/web-goals.mjs:85`): "Only a platform owner can check the evidence of the goals."
- **State of one piece.** `evidenceState` (`lib/web-goals.mjs:32-36`): produced if something was published after the newest judgment, else the judgment, else nothing_yet. README:333: "Something published after the owner's judgment shows as produced again."
- **State of the goal.** There is none. The view returns the count of verified items and the total.

Answers to the three questions:

1. **Persistent or achieved once?** Neither is declared. No column says whether a goal is a standing condition or a bounded one (REPORT D4, maintain and achieve). In effect it behaves as a recomputed reading: a verified item falls back to produced when anything new is published under its number, so a goal can leave "all verified" without anyone deciding so. `kind` (capability, deliverable, outcome) is the nearest hint and no code branches on it.
2. **Achieved with tasks still open?** Yes, trivially, because goals and tasks are not connected. Every item can be verified while any number of work items, issues or runs remain open; and every related task can be done while the goal has zero verified items. This is the owner's "task completion is not goal achievement" in the worst form: the two are not even comparable.
3. **Who may declare it achieved?** Nobody declares it. The owner verifies each item; "n of n" is an arithmetic fact on a page. No record of achievement, of when, or of a later reopening exists. The producer cannot verify (producers are bus agents, judges are platform users with the owner's permission), which is the claimant rule holding by accident of two separate databases, not by a constraint.

Related but separate: `report_goal_readings` (PS:764) is, per GL:260, "an older count of GitHub issues per topic, not goals in this sense". It is exactly the confusion the owner wants gone, kept alive in a table.

---

## 4. Known defects a Work Graph must not inherit (each checked against source)

| Reported defect | Verdict | Where |
|---|---|---|
| The sweep runs only when a heartbeat is alive | **Confirmed.** `heartbeat()` does `PERFORM sweep('heartbeat:' …)` (BUS:1219). README:223: "It runs inside every heartbeat... `agentctl sweep` is for a scheduler when no agent may be alive." No workflow under `.github/workflows/` and nothing in `vercel.json` schedules it; the only other callers are a live test (`scripts/agent-bus.live-test.mjs:127, 250`). BUS:479: "A stale last_at means nothing is monitoring." | BUS:1219, 479; README:223 |
| Duplicate deliveries per comment | **Confirmed in mechanism** (not measured). The delivery id contains the action and the edit time: `gh:${repo}:comment:${comment.id}:${action}:${comment.updated_at}` (CTL:74), and the ingest fires on `issue_comment: [created, edited]`, so each edit is a new event and a new work item for every subscriber. A GitHub letter is delivered twice by design (comment and message); the guard covers only `issue_comment.created` with the same URL (BUS:1385-1387), so "an edit of the comment is delivered as any edit is" (README:82). The uniqueness index applies only where a subscription exists (BUS:88). | CTL:74; BUS:88, 1385 |
| A direct UPDATE to done near CTL:1258 | **Confirmed, at line 1307** (1258 is now a SELECT in `runs`). `updates --clear` runs `UPDATE work_items w SET status = 'done', result = 'read' …` on rows `IN ('pending', 'claimed')`, with no session check and without `finish_work`. Other direct writes: `work-add` INSERT (CTL:1517), agents (1010, 1015, 1019, 1367, 1381), subscriptions (1405, 1422). The file header claims the opposite: "All state changes are SQL functions in the database" (CTL:13). | CTL:1307, 1517 |
| Any bus login can write any row | **Confirmed.** README:228: "fencing is enforced by these functions, not by separate database logins, so it stops an out-of-date session using `agentctl`, not someone writing SQL by hand." Setup asks for one role "with read/write on `agent_bus`" (README:195). The schema has three GRANT lines (BUS:1315, 1349, 1350) and no REVOKE. `send_message(p_from text, …)` takes the sender as a plain argument (BUS:915) and `start_run(… p_actor text …)` likewise (CTL:1276). | README:228, 195 |
| The watch stops for one's own work | **Confirmed.** `watchNotices` emits a line when `claimed > seen.claimed` (CTL:149), and any line ends the watch: "the watch … stops here so that you are woken" (CTL:853-856). `own` creates an item already claimed (BUS:1308-1309), so recording one's own work wakes oneself. The pending count also includes one's own expired leases (BUS:1221). | CTL:149, 853 |
| Agents coordinate through GitHub comments, not the bus | **Confirmed as designed.** README:14 names GitHub as the producer. CD-079 (status: proposed) makes the comment the message: "A letter on a GitHub issue or pull request is one way to deliver a message". `scripts/signoff.mjs post` "still posts a letter without a bus message" (README:82). The work item keeps only a copy of title, summary and link. | README:77-82; CD-079 |
| Work queued to offline agents | **Confirmed.** Recipients are chosen by `a.active` alone (BUS:926-927, 1067-1068, 1379), never by a live session. README:205: "Nothing starts a session by itself: work for an agent with no live session waits in its queue." The sweep's "unresponsive" check requires a live session (BUS:1168), so work waiting on an agent with no session raises no event. | BUS:926, 1168; README:205 |

Further defects found on the way:

1. **`done` is a self-claim with a free-text result.** `finish_work` checks only that the caller holds the lease (BUS:1127-1132). The single content rule is 40 characters for an acknowledgement (BUS:1123-1126). REPORT R1: "Not for platform agents' work."
2. **A work item cannot change hands.** No function updates `work_items.agent_id`. A lost session's items return to the same agent's queue (BUS:1151), and are parked after `max_attempts` with nobody else offered them.
3. **No creator on a work item.** The requester is derivable only through `events.actor`, absent for `own` and `work-add`.
4. **The lease is hard-coded** as `interval '15 minutes'` at 13 places in the schema file (for example BUS:1104, 1218, 1309), outside `bus_settings`.
5. **Parked work is left out of a handoff brief.** The snapshot takes `status IN ('claimed', 'pending')` (BUS:273). The rows stay with the agent, but the successor is not told.
6. **A new run supersedes silently.** `start_run` sets any running run of the same workflow and subject to `superseded` (BUS:384).
7. **Request satisfaction counts `done` only**, and `done` is the self-claim of item 1 (BUS:1043).
8. **Only one agent profile exists in the repository** (`docs/agent-bus/profiles/mei.md`), so "persistent identity" for the others is a name plus a queue.

---

## 5. The honest gap list

Concepts with **no representation at all** for platform agents' work, and the smallest addition. "Unit" means the table chosen in section 6.

| Missing | Nearest thing today | Smallest change, and where it attaches |
|---|---|---|
| Typed dependency between units | `blocks_gate` (unit→gate); `Depends:` in Markdown | A link table on the unit: from, to, type (blocks, part of, discovered from, duplicates), append-only like `obligation_events`. The gate rule generalises: a unit does not close while a unit that blocks it is open. |
| Decomposition | none | Either a `part of` type in that link table, or a nullable parent column on the unit. The link table is smaller overall because it also carries the next row. Do not reuse `runs.parent_run_id`: it means "follows", not "is part of". |
| Goal-to-work link | `goal_evidence.obligation_id` (declared, unused) | Use the column that exists. If one evidence item needs several units, a link table on `goal_evidence` (goal key, position, unit). No new concept. |
| Goal achievement record | computed count | A `goal_events` table on `goals` (achieved, reopened, withdrawn; by whom), plus one column saying whether the goal is maintained or achieved once. The count stays a projection. |
| Priority | `ORDER BY id` | One column on the unit, settable only by whoever set the unit (REPORT R5), and the claim order reads it. |
| Estimate and remaining work | money estimates only | Estimate events on the unit (append-only, so re-estimates are history); remaining is a projection. `runs.budget_usd` already exists for cost. |
| Due date on taken work | `obligations.due_at`; `requests.respond_by` | Inherited if the unit is an obligation. Otherwise one column on `work_items`. |
| Acceptance criterion | `goal_evidence.statement`; `Acceptance:` in Markdown | A required text column on the unit, written when it is opened, with who checks it. |
| Discovered-work intake | `own`, `work-add`, finding proposals, follow-up findings | One intake path: a proposal row (the `workflow_finding_proposals` pattern, PS:1990) or a unit opened with the discoverer as claimant, plus a `discovered from` link. The claimant rule then stops an agent from inventing work and closing it alone. |
| Actor focus view | inbox in arrival order | A view per actor over the unit and its claims: open, mine or mine to discharge, nothing open blocks it, ordered by priority then due date. It needs the unit and the claim in one database, or a join in the API as `lib/web-platform-agents.mjs` does today. |
| Blocker as a relation | reason string, owner or nobody | The `blocks` link to a unit of kind decision or answer whose discharger is the person. "Waiting on you" then reads the same rows. |
| Attempt row for an agent's work | `attempts` counter | One row per claim (who, when, lease, how it ended), or let `runs.kind` gain a third value with a reference to the unit. |
| Reassignment and hand-back to the requester | release to one's own queue | A verb through a database function, recorded as an event on the unit; the creator column of defect 3 comes first. |
| Shared actor reference | `partyRef` text | Add `platform_agent:<name>` to the party kinds (PS:1119 and `lib/vocabulary.mjs`). |

Partly present, not missing: evidence, run, step, lease, heartbeat, interruption by lost session, hand-over between sessions of one agent.

---

## 6. Which existing table should be the single unit of work

| Candidate | For | Against |
|---|---|---|
| **`work_items`** (bus) | Where platform agents already work. Has claim, lease, heartbeat, attempts, progress, park. The owner's page reads it. | It is an inbox entry: `agent_id NOT NULL`, one row per recipient, and two of its three kinds are messages. Status is overwritten in place. `done` is a self-claim. Any login writes any row. It sits in a different database from goals, authority and acted-for records. No organisation. Making it the unit would build the graph on the weakest ground R8 named. |
| **`obligations`** (platform) | Already has what the owner asks of work: claimant is not discharger by constraint and by trigger (PS:1130: `constraint obligations_discharger_is_not_claimant check (discharged_by is null or discharged_by <> claimant)`; PS:1180-1181: "the claimant cannot discharge it"); state only through appended events, direct UPDATE refused (PS:1153-1157); `due_at`; `blocks_gate`; `discharge_evidence`; a kind `evidence`; a stable text key per organisation (PS:1128) usable across databases; and the goal link column already points at it. Same database as authority and acted-for records. | The glossary forbids the reading: GL:101 "_Avoid_: task, to-do, requirement". It means owed by another, not taken by oneself. No assignee (only a kind of discharger), no platform-agent discharger, no claim or lease, no in-progress state, `org_id` required. |
| **`runs`** (platform) | Typed stop reason, verdict by a non-claimant, parent, trace id. | It is an attempt. It answers "how did one try end", never "what is to be done". |
| **GitHub issue** | The de facto unit for platform work: the bus topic is a label, `events.subject` is an issue number. | Outside every database, no claimant rule, no closed vocabulary, and comment threads as coordination is a listed defect. |

**Recommendation: `obligations`, generalised, with one honest cost.** The argument is the owner's own distinction. A unit of work in this platform is something owed, to someone, by a point in time, shown by evidence that someone else checks. That is an obligation's definition word for word; a work item is the record that one actor has taken one up. So:

- **`obligations` becomes the unit** (the node: what, for whom, due, acceptance, evidence, state by events). It gains a kind for work, a platform-agent party, an acceptance text, and the links of section 5.
- **`work_items` becomes what it already is: the claim** (the edge from an actor to a unit, with lease, heartbeat and attempts). Updates and acknowledgements stay messages. This is also the actor's focus graph: the claims and offers of one agent, ordered.
- **`runs` stays the execution** of one attempt and gains a reference to the unit; `workflow_runs` is a run whose steps are checkpoints.
- **Gate cards and questions are already obligations in spirit** (a decision or answer owed; `askObligation` is "read from the run record, not stored", `lib/obligations.mjs:31-32`); they become projections.
- **Feature issues, open items and GitHub issues become projections or sources** mirrored in, as `syncOpenItems` already does for one of them (`lib/obligations.mjs:270`).
- **`goal_evidence` is the acceptance layer above**: a goal is achieved by judged evidence, never by closed units.

The cost: the unit and its claim would live in two databases with no foreign key between them. Either the claim tables move into the platform database, or they carry the obligation's text key the way evidence carries `goal-3.2` today. The first is right; the second repeats the title-match weakness of section 2. It also needs a glossary decision, since "task" is on the Avoid list, and "in progress" must be derived from an open claim rather than stored, which fits "state is a projection".

If the owner rejects widening the obligation's meaning, the fallback is a new table shaped exactly like `obligations`. `work_items` should not be the unit in either case.

---

## 7. Infinitary fork check

`git rev-parse HEAD` gives `a46cd095e7f43225746cd4465efeacb2ffa2ba76` in both clones. Remotes: the fork clone points at `github.com/Awannaphasch2016/infinitary-apps.git`, the other at `github.com/infinitary-labs/infinitary-apps.git`. `git ls-remote --heads` on the fork shows one branch, `main`, at the same commit. **Result: the fork carries no change of the owner's own; it is the upstream at `a46cd095`, with one branch.** Limits: both clones are shallow (76 and 20 commits) and nothing in either was run or read beyond `git` metadata; tags on the fork's remote and any unpushed local work of the owner's were not checked.

---

## 8. What I did not read

- **No database.** Row counts, how many duplicates exist, which agents are offline, whether `goal_evidence.obligation_id` holds values: all unknown. Section 4 is verified in mechanism only.
- BUS lines 426-440 and 626-694, 730-855 (name picking, candidate registration and heartbeat, `confirm_handoff`, cloud session id, the archived fifth step): skimmed by signature, bodies not read. The one-line "as applied" function bodies at BUS:376-420 were read only as far as the terminal width showed.
- CTL lines 186-778 (database helper, hooks' bodies, handoff texts, `candidateTakeover`), 990-1037, 1206-1253, 1362-1512: not read beyond the SQL-write lines found by search.
- `lib/platform-store.mjs` (who writes `runs`, obligations): only three matching lines. `lib/obligations.mjs` lines 61-170 and 190-332: exports list and three short spans only.
- Platform tables read in full: goals, goal evidence, judgments, obligations, obligation events, runs, step runs, step questions, gate cards, workflow findings and proposals. **Not read**: approvals and phase approvers, members and organisations, account keys, spend, decisions, acted-for records (taken from R8 and the glossary).
- EXP: experiments, findings, hypotheses header, experiment runs, grader prompts. Not read: arms, metrics, results, scope and validity events, the status view.
- `lib/commands/`: the registry header and each file's names, write flags and insert targets by search; no command body. The command layer has no command that touches work items, goals, obligations or the bus.
- Decision records: bodies of CD-009, 010, 029, 030, 054, 059, 079; titles only for the other 72.
- Product-side grading (`lib/intelligent-unit.mjs`, `lib/grade-refine-loop.mjs`, `lib/loop-policy.mjs`, `lib/readiness.mjs`): not opened; R8 section 5 covers them.
- `docs/agent-architecture/`, `docs/state-transitions/`, `docs/agent-identity/`, `docs/letters/`, `docs/commands.md`, `docs/agent-ownership.md`, the agent profile `mei.md`, `org-brain-ui`: not opened.
- GitHub itself (issues, labels, pull requests): not queried.
- REPORT.md: sections 2 (Org Brain part), 5 (tiers 1 and 2) and 12 only.
- The other sections of the prompts file, as instructed.
