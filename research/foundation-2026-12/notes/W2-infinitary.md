# W2 — Infinitary (infinitary-labs/infinitary-apps): how it represents work

Read-only study of the clone at `scratchpad/dl-infinitary/repo` (MIT). Nothing was run. Paths are repo-relative. Abbreviations: **TG** = `docs/task-graph.md`, **TR** = `docs/task-record.md`, **IB** = `docs/inbox.md`, **ST** = `STRATEGY.md`. The earlier narrow read (`plan/v2-infinitary.md`: decision model, review gate, card rules) is not repeated; this note covers the task graph, revisions, relationships, readiness, the inbox, cards as records, batches and storage.

Roles: **captain** = the one human; **first mate** = the one orchestrating agent the captain talks to; **crewmate** = a worker agent that holds exactly one task; **host** = the app's own deterministic code.

## 0. Two words that do not mean what the brief assumed

- **"Inbox" is not the human's inbox.** It is a durable message queue *for agents*: "Every steer and wake the host delivers rides one durable, lane-per-recipient inbox" (IB:3). Lanes are `firstmate` or a task id. The human's queue is the **card stack**.
- **"Batch" is not a batch of tasks or cards.** It is a local merge queue: "one person's approved changes of one project, combined at home into one pull request" (`src/shared/batches.ts:6-10`).

## 1. Entities, identity, fields, lifecycle

Store: one SQLite file, `better-sqlite3` in WAL mode with foreign keys on (`src/core/storage/db.ts:52, 211-212`), forward-only numbered migrations (`src/core/storage/migrations.ts`, about 100 steps).

| Entity | Identity | Where | Immutable | Mutable |
|---|---|---|---|---|
| Project | `id`, unique `key`, `next_seq` counter | `projects` (`taskRecordMigrations.ts:94-103`) | key | name, `archived_at` |
| Task (core) | `id` plus human key `<PROJECT_KEY>-<seq>` ("the conversational handle", `src/shared/tasks.ts:487-489`) | `tasks` | id, key, created_at | status, activity, closed_reason, priority, start_policy, gate, parent_id, assignee, model, `specification_id` pointer |
| Specification revision | autoincrement `id`; revision number = position in the task's history | `task_specifications` (`taskRecordProjection.ts:41-47`): `task_id, goal, prompt, intent_json` | the whole row | nothing; only the task's pointer moves |
| Relationship | parent: column; link: PK `(from_id, to_id, type)` + `actor, created_at`; reference: PK `(task_id, kind)` + `ref, target_id, actor, recorded_at` | `tasks.parent_id`, `task_links` (`taskRecordMigrations.ts:161-168`), `task_references` (`:375-382`) | a link row | parent can be re-set; waits can be moved |
| Run (there is no "run" entity) | one `task_execution` row per task (`:412-424`) + one `task_sessions` row per conversation (`migrations.ts:1168-1181`) + append-only `task_session_observations` | | observations | execution row (resume binding, device, account, idle clock, recovery rung, `turn_json`) |
| Event | autoincrement id + stable `identity` `task-event:<task>:<id>` | `task_events` (`taskRecordMigrations.ts:170-180`): `task_id, at, actor, kind, text, data_json, ref, feed` | appended, but compacted past ~500 | — |
| Card | `id` (kept across in-place revisions), `lifecycle_id` | `cards` + `card_revisions` + `card_messages` + `card_observations` | superseded versions, observations | head row |
| Inbox row | autoincrement id, `recipient` lane | `inbox`, `inbox_acks`, `inbox_once` | — | attempts, backoff clock |
| Captain ask | `id` | `captain_asks` (`:183-193`) | text | which task it attached to |
| Batch | per-project JSON record | on the project row (`batchRecordSchema`) | receipts | line, open batch, hold |
| Crewmate | **no table**. A crewmate is `tasks.assignee` + `model` + the task's sessions. | | | |
| Decision (human) | no entity of its own: a card choice = `cards.chosen_action` + a `card_resolved`/`decided` task event + a `card_observations` row of kind `action` | | | |

**Task states** (`src/shared/tasks.ts:52-73`; comment at `taskRecordTypes.ts:1055-1058`):

| State | Meaning | Leaves by |
|---|---|---|
| `open` | "waiting to start" | start → `active`; drop → `dropped`; an answer/close → `done` |
| `active` (+ activity `starting / running / idle / interrupted`) | "a crewmate has it, including idle with unlanded work waiting to be merged, landed or discarded" | merge/land/settle → `done`; discard/fail → `dropped`; back to backlog → `open` with work kept (`backlogSince`) |
| `done` | closed reason `landed, merged, released, answered, settled, finished` (and `superseded` when "carried on", TR:722) | terminal |
| `dropped` | closed reason `cancelled, discarded, failed, superseded` | terminal; "Start again" makes a *fresh* task linked `replaced-by` (TG:37) |

Task `kind`: `work | question | decision | operation` (`tasks.ts:58`). Event actors: `captain, firstmate, crewmate, supervisor, host` (`:78-84`). 28 event kinds (`:98-127`), including `created, ask, briefed, dispatched, steered, progress, report, card_raised, card_resolved, linked, unlinked, decided, escalated, review`.

A retired state is instructive: "The `delivered` status and the `finish` settle mode were retired together … an idle crewmate with unlanded work stays `active`, resumable and shown as working, until merged, landed, or discarded" (`docs/architecture.md:1072`).

Standing rules for the whole system (`docs/architecture.md:1090`): "a task is a record, never a handle; one writer, one transaction, one event; derive (blocked, held, ready, needs-you) rather than store".

## 2. Immutable specification revisions

- What a spec is: "A specification holds the authored goal, intent and prompt; a scope edit writes a revision rather than changing earlier words" (TR:9). The task row holds only a pointer: "The task core references its current immutable `task_specifications` revision through `specification_id`" (TR:8).
- Mechanism (`src/core/storage/taskSpecificationStore.ts:61-96`): `revise()` reads the current row, applies the patch, returns without writing if nothing changed ("A new revision only when the authored specification changed"), otherwise inserts a new row and moves the pointer. The revision number is a `COUNT(*)` over the task's rows (`:28-34`).
- **What a revision records: only the three text fields.** No author, no timestamp. The who/when lives on the task event that explains the edit: a `note` event carries `data.specificationRevision` and `journal: true` (`src/core/tasks/taskFieldEdits.ts:706-720`), and "keeps the existing `journal` retention mark, so compaction cannot remove that reference" (TR:11). Migration honesty: it "records the current older specification without inventing when it was authored or who authored it" (TR:10).
- What is *not* in the spec and is never rewritten: "The captain's verbatim words, constraints, delivery and escalation context are not rewritten" (TR:331).
- **How a running attempt knows what it works on: not by a revision pointer.** I found no field binding a session or execution row to a spec revision. Instead the *exact brief served* is pinned: "The brief a first turn serves is appended as a non-feed `briefed` event just before serving it" (TR:355), and briefs are exempt from compaction (TR:341). Unstarted work is always fresh: "Queued intent tasks render from saved intent at dispatch" (TR:332).
- **In-flight work when the spec changes: no automatic effect that I found.** A goal edit updates `tasks.goal`, the intent and the stored template atomically (TR:330); nothing I read restarts, invalidates or re-briefs a running crewmate. Changing a running crewmate's direction is a separate act (a steer on its inbox lane). Structural fields are frozen at start: `result_schema`, `merge_from`, `branch_from` "all change only before the task starts" (TG:487). The doc is candid about the limit: "This proves host delivery, not model compliance" (TR:364).

## 3. Typed relationships

Three stores, one contract, one writer: "A task stands to other tasks in three stores under one read and one check contract … and `TaskService` is the one writer of all three" (TR:190). The rule table is code (`src/core/tasks/taskRelationships.ts:30-100`):

| Kind | Store | Cardinality | Holds a start | Cycle refused | Meaning |
|---|---|---|---|---|---|
| `parent` | `tasks.parent_id` | one | no | yes | **Containment/decomposition, not goals**: "the child is part of the parent's work" (TG:8). A parent "may carry a crewmate or be a pure container" (TG:22). |
| `blocks` | `task_links` | many | **yes** | yes | "`to` is not ready until `from` closes successfully (`done`; dropped never clears), and does not close while `from` is still live work" (TG:24). |
| `related` | `task_links` | many | no | no | "informational"; "for work neither task is waiting on" (TG:398). |
| `discovered-from` | `task_links` | many | no | no | "`from` was found while doing `to`, provenance with no effect on readiness or closing" (TG:26). |
| `replaced-by` | `task_links` | many | no | no | "`to` does `from`'s work now (a drop, a takeover or a fresh task)" (TG:26). |
| `basis` | `task_references` | one | no | no | the task whose answer this one builds on; may name a task not yet filed (`keepsUnresolved: true`). |
| `branch-source` | `task_references` | one | no | no | where the working copy starts; same repository. |
| `retry-of` | `task_references` | one | no | no | the earlier attempt a stronger-model retry replaces. |

Key semantics:

- "Only `blocks` holds a start, so naming a basis or a branch source never adds a scheduling dependency; the ready query reads no reference" (TR:193).
- **`blocks` gates both ends**: start and close. "every wait holds the start and the merge until the other task closes" (TG:24). There was once a second, weaker kind of wait; it was collapsed: "no second kind of wait exists" (TG:25).
- **Parent gates close, not start**: "A parent closes only when every child is closed" (TG:388), except children the host itself commissioned (a review), which "never holds the parent's close".
- **Dropped blocker asymmetry**: for readiness "it is a wait that can never end" and needs a decision; for closing it clears (TG:394).
- **Cycles**: refused at insert, and the walk is over a *mixed* graph: blocks edges plus "each live task's open parts among its prerequisites, since a parent closes only once its parts have" (TG:31; code `src/core/tasks/waitCycles.ts`, `liveWaitCycle`). "A refusal names the complete task-key loop, writes no link or diagnosis" (TG:33). The refusal text teaches the repair: reshape the work (split the needed part out, or fold the waiter in), "never by a wait that holds nothing".
- **Waits follow moved work**: writing `replaced-by` from A to B "moves the live waits in the same write" (TG:39).
- **Derived verdicts**: a basis's "holds" is "derived at every read … with no write" (TR:239); the review-to-builder join is just the parent edge, "never cached on the builder" (TG:389).
- **Who may create**: first mate via `create_task`, `update_task`, `link_tasks`, `spawn_crewmate` (TG:474). Crewmates only indirectly: `file_followup` (adds `discovered-from`, optionally `blocks`), a report's `waits_on` (adds `blocks`), `start_program` (TG:492-497). The captain creates none directly except by dragging/clicking; "every other write happens by talking to the first mate" (`docs/architecture.md:1083`).
- **Forced declaration**: setting `start_policy: "when-ready"` "must declare `blocked_by` in that same call; `[]` explicitly declares none. An omitted list is undeclared, not independent" (TG:475-476).

## 4. Readiness

The SQL (`src/core/storage/taskTreeQueries.ts:122-127`):

```
WHERE t.status = 'open' AND t.kind = 'work'
  AND t.gate_kind IS NULL AND t.start_policy = 'when-ready'
  AND NOT EXISTS (SELECT 1 FROM task_links l JOIN tasks b ON b.id = l.from_id
                  WHERE l.to_id = t.id AND l.type = 'blocks' AND b.status <> 'done')
```

ordered "priority first, then age" (TG:50). Two sibling queries share the shape: `awaiting-approval` and `dead-blocked` (a blocker that was dropped; "The ready sweep turns each into one decision card").

Layered on top in `src/core/tasks/taskGraph.ts`:

- `waitsClear` (`:1199-1206`) is "the one readiness rule the ready query and a step's card share". The doc's instruction to future authors: "A new kind of wait goes in that rule" (TG:52).
- `flagsOf` (`:1301-1329`) computes `blocked, held, ready, deadBlocker` at read time: "Derived, never stored" (TG:35).
- The sweep runs "on the shared 60 s tick, after any close …, after any graph change …, on quota refresh, and once at boot" (TG:53).

What else gates a start:

1. **Start policy** `on-request` (the default for `create_task` and for every crew filing): "On-request rows never appear in it" (TG:61).
2. **Gate** on the task row, three kinds: `"quota-reset" | "at-time" | "captain"` (`taskRecordTypes.ts:57-63`). "'After another task' is a `blocks` link now."
3. **The first mate's "go"**: a task the sweep finds ready still does not start. "The ready sweep's first start is not [a go]: when-ready filings … all wait for the first mate" (TG:78). The first mate gets one `ready-start` wake, applies the captain's standing directions, then calls `start_now`. If the first mate fails to answer, the task starts anyway and the record says "started without applying your standing directions" (TG:85). The go is recorded once (`start-go`) "so a start that later waits for room, a sign-in or a quota reset, or a quit, never asks again" (TG:76).
4. **An open question to the human** (soft hold `card-question`): "While the first mate's own open decision asks the captain about the task, or the captain's choice on it waits unread, the sweep asks nothing and the task stays queued" (TG:84; TR:324).
5. **Capacity ("room")**: no signed-in model on that computer, or a spent allowance. Typed, and self-retrying "once per room … so a retry that fails again for the same room waits for a new one instead of looping" (TG:93-100).
6. **Approval instead of merge** (batched projects only): a dependent part "starts when that part is approved to merge, instead of when it merges" (TG:113), unless filed `needs_merge`.

## 5. The durable inbox (agent side) and cards (human side)

**Inbox.** Table `inbox(id, recipient, payload, created_at, delivered_at, attempts, last_attempt_at, escalated_at, …)` (`migrations.ts:314-323`); "Not an event bus: every row has exactly one recipient and one acknowledgement". Durability rules (IB:488):

- "ack-AFTER-handling: rows delete only when the consuming turn ends clean".
- Failed turns release for retry; three attempts, "then task lanes escalate loudly and stop; the first mate's lane waits forever".
- A provider outage "spends no attempt"; backoff "90 s, 3 min, 5 min, 10 min, then every 15 min, forever" (IB:28).
- Crash: "boot resets in-flight rows (at-least-once - a rare duplicate over a silent loss)". The replayed row is prefixed with a note that the earlier turn "may already have done part of it, and the crewmate checks what took effect before it repeats a step" (IB:202).
- The brief is the first row: "the dispatch-time brief is the task's first row".
- Envelope `{v, origin, ref, facts, ways?, text?}`: "a wake carries typed facts and the ways out, and is rendered to prose once, where it is served" (IB:414-415). Dedupe is by content hash of `{origin, ref, facts}`; `inbox_once` enforces once-per-fact wakes.
- Coalescing ("the wake diet"): the first mate's drain "holds the first pending wake 3s for its siblings, then drains pending operational rows as ONE turn" (IB:493).
- "A wake carries new information or it does not fire" (IB:490).
- "Closing a task purges its lane and every wake whose `ref` names it".

**Cards.** One shape, no `kind`: "A card with actions is a decision, a card without is a note" (`src/shared/cards.ts:54-67`). Main fields (`:649-845`): `id, taskId, reviewTaskId, author (crewmate|firstmate|host), priority, title, meta, body (HTML), actions[], status (streaming|ready), requiredActions, risk, files, pictures, awaiting (answer|close-out), continues, lifecycleId, offerId, ended, seen`. An action: `id, label, default, effect, declines, until` (`:130-180`).

- **Tie to task and evidence**: `taskId` on the card; the task's `gate` of kind `captain` carries the card id as `ref`; the task view exposes `waitingCardId`. Evidence is the append-only `card_observations` table, written "inside the same SQLite transaction as the card or thread write it describes" (`docs/card-evidence.md`, "The one table"). It exists because the head row was not enough: a click "resolves against the version on the stage", which may be older than the head.
- **Effects**: "settle and open are the only host semantics an agent may declare. The host dispatches on the effect and never on an action id: an action with no effect is a reply that returns to its author" (`cards.ts:59-63`). A merge effect "grants no approval and merges nothing; the merge gate decides" (`src/shared/cardEffects.ts`).
- **Answer kinds** (`src/shared/decisionCards.ts`): `ask` (waits), `recommend` (recommended answers pre-picked, one press accepts), `choose` (the app "takes the card's default action … and shows a note saying so"). Set per repository, overridable per task. "A card that carries a consent or an effect waits for the captain, unpicked, in every setting." An unknown saved value "reads `ask`".
- **"Not until"** (`src/shared/putOff.ts`): a typed union `close{task} | date{at} | event{integration,event,filter} | word`. The click closes the card; the host stores `put_off_json` and "saves an Automation rule that waits for its moment" (`docs/card-authoring.md:129-140`). `emit_card` refuses a put-off whose moment "cannot come" (closed task, past time, unconnected event).
- **What resumes on an answer**: the author hears it through the inbox: "a crewmate as a steer, the first mate as a card-choice wake". For an *answer task*, "the captain's choice on its own crewmate's card closes the row `done/answered`" (TG:404). The `card-question` hold on a queued task lifts when the first mate *reads* the choice.
- **Anti-pile-up measures**: (a) the existence rule, "A card exists only when work cannot move without the captain's decision, or the captain cannot move without a fact; progress, retries and waits belong to Activity, never to a card" (ST:30); (b) a revised card keeps its id (`card_revisions`), so re-asking updates rather than adds; (c) "A question the captain answered on one card is not asked again on another" (`docs/card-threads.md:64`), backed by a closed card's `ended` read; (d) cards die with their task (ending `task-retired`); (e) crew filings go to a "quiet ledger" with no card (TG:501); (f) optional ideas are bundled: "together, in one decision card after the report that names them" (TG:533); (g) the captain can flag a duplicate (`duplicate_of`). **No deadlines or expiry**: "no automatic Later, no park" (`docs/card-authoring.md:1347`).
- Card endings (`cards.ts:1011-1019`): `chose, dismissed, author-withdrawal, host-withdrawal, task-retired, duplicate, unknown`.

## 6. Goals, progress, estimates

**There is no goal entity above tasks.** `goal` is a text field inside a task's specification. No milestone, objective or initiative type exists in `src/shared` task code. Estimates are refused on principle: the main window shows "no token counts, no cost figures and no finish estimates" (ST:24); tiles show "the earliest recorded event, never a finish estimate" (`docs/task-board.md:242`).

What stands in:

- **Container parents** with derived counts: `children {total, closed, closedIds, tree}` and `partsStatus` (`src/shared/tasks.ts:588-604`). Progress = closed parts over total parts.
- **Plan cards**: an answer task whose approved card declares `parts` with `needs`; "one first mate call files the whole chain" (TG:141).
- **A crewmate's self-declared step list**: items with state `done | current | next | skipped`; "The host stores the list exactly as declared and reads nothing into the words" (`src/shared/taskPlan.ts`).
- **Projects**: only a key namespace and a repository binding.

## 7. Discovered work

- Tool: `file_followup(title, goal, why, blocks_me, test_failure, test_path)`. It "files an on-request task of its own - never a child - joined to the crewmate's task by a `discovered-from` edge" (TG:492).
- **It enters the graph automatically but inert**: `on-request`, so the ready query never picks it. "A follow-up is not a child. `fileFollowup` sets **no `parentId`**" (TG:375-376). The only way it holds its origin is `blocks_me`.
- **Triage is the first mate's, start is the first mate's or the captain's.** Four outcomes: start now, queue behind a wait, leave planned with a one-line `verdict` "saying why it waits for their Start and what waiting costs", or drop (TG:531). A filing with no outcome "brings the first mate back once".
- The filing state is derived, not stored: `unread` until a verdict, then `yours` (TG:505).
- **What to file is a judgment kept in prompts, not code**: "the host files whatever a crewmate files" (TG:519). File "a concrete defect it can show on the current main line, or a credible risk"; an optional improvement "stays in the crewmate's report, unfiled" (TG:521-523).
- Dedupe by typed key where one exists: a test failure's `test_path` "answers with the existing key instead of filing a second" (TG:494).
- No garbage collection by age: "Nothing is dropped by age, and no queue, timer, expiry or count of the host's own decides what stays" (TG:540).
- The origin's findings travel with the follow-up "explicitly labelled provenance, not accepted scope" (TR:346).

## 8. Evidence and completion

(Five headings and reviewer mechanics are in the earlier note; additions only.)

- **A report is an event.** "A checked result is stored on the report's event (`data.result`) and nowhere else: the report event is the one record of a report and the result it carried" (TR:374). The task's latest result is derived: "the newest report entry that carried one".
- **Typed results**: a task may carry `result_schema` (JSON Schema, object root); a non-fitting report "is refused as tool text naming the first failing field … so the crewmate reports again" (TR:368-372).
- Report plausibility: "a report failing `reportPlausibility.ts` is a failed turn, never an outcome" (IB:490).
- **Verdict states**: `pass | findings | blocked`; finding severity `error | warning | info`; action `auto-fix | ask-user | no-op` (`src/shared/rigor.ts:197-206`).
- **Who records "done"**: the captain's click on a merge/answer card, or the first mate with one tool: "`settle_task` mode `done`, and names why: `answered`, `finished`, `released`, `carried_on` or `merged`" (TR:662). `finished`/`released` need `evidence`; `merged` names `delivered_in`.
- **Facts are graded at close**: each delivery fact is recorded "as checked by the app, stated by the first mate, or unread when the app could not read it … A fact the app cannot read never stops the close" (TR:665-666).
- **Four soft holds** when the first mate closes alone: `decisions`, `parts`, `waits`, `proof` (TR:668). Refusals are structured (`SettleRefusal {refused, task, tasks, ways, text}`) and carry the ways out as buttons.
- **Commit tie**: a `changes` row plus `change_versions` per task; a review reads a pinned version; a batch line entry stores `head` ("The approved version of the branch") and `approval` (`batches.ts:16-25`); a dependent part records `built_on`.
- "Host closes (a failed turn, a cancel) are unguarded by design: a record must always be able to record what happened to it" (TG:470).

## 9. Storage and event model

- **Not event-sourced.** State lives in mutable rows; `task_events` is an explanatory log written in the same transaction ("every change committing with the timeline event that explains it", `docs/architecture.md:1063`). The log is **compacted** past a 500-event target, with a whitelist that never folds: `decided, steered, interrupted, report, card_resolved, briefed, card_raised`, anything marked `journal`, stop lines and origin notes (`src/core/storage/taskEventCompaction.ts`, `COMPACTION_CANDIDATE`). A real bug is recorded there: a folded guard line "read as never written: the standing-still card came back every minute".
- **Append-only tables**: `task_specifications`, `task_session_observations`, `card_observations`, `card_revisions`, `supervision_outcomes`.
- **One writer per store** (`AGENTS.md:41`: "Find the store's sole writer before writing"); `TaskService` writes 13 tables.
- **A compatibility view**, `task_records`, joins core + spec + execution + history "under the older column names"; "neither another writer nor a published SQL surface" (TR:16).
- **Boot recovery** (`src/core/bootRecovery.ts:86`, `recoverAtBoot`) rebuilds nothing from events; it reconciles: resume half-sent steers, deliver job ends "once each", clear cards on closed tasks, hear provider cut-offs first, tell crash holds, sweep the inbox (in-flight rows go back with their attempt returned), reassign rows from a retired lane, then run the idle sweep. The ready sweep also runs "once at boot". A quit "starts nothing" and waits for a running sweep so the database closes after its last write (TG:56).
- **Published contract**: `docs/contract.json` (7 MB JSON Schema, generated from `src/shared/ipc.ts`; protocol 16.0.0) for other devices and views.
- `AGENTS.md` (8.5 KB; `CLAUDE.md` only imports it) is rules for agents working on Infinitary itself. Two lines state the design stance: "Put ambiguous judgments in agent instructions. Code is for closed, typed facts and never parses what a person meant" and "Build the agent's reach, never its verdicts" (`AGENTS.md:20-21`).

## 10. Eight ideas worth borrowing

1. **Readiness is one derived query plus one extensible predicate.** Problem: stored "blocked/ready" flags drift. Mechanism: the `OPEN_WORK_WHERE.ready` SQL + `waitsClear`; flags computed at read; "A new kind of wait goes in that rule".
2. **One kind of wait, gating both start and close.** Problem: "tracking-only" dependencies that hold nothing mislead everyone. Mechanism: `blocks` holds the waiter's start and its close; the cycle check includes parent→open-children; the refusal names the loop and says to reshape the work.
3. **Containment, dependency, provenance and succession are four different edges.** Problem: follow-ups filed as children block their parent's close and distort progress. Mechanism: `parent` / `blocks` / `discovered-from` / `replaced-by`, with a code table of rules per kind; a follow-up gets `discovered-from` only.
4. **Discovered work enters inert, with a mandatory triage verdict.** Problem: agents either lose findings or start unrequested work. Mechanism: `file_followup` → `on-request` task → first mate must give one of four outcomes; state `unread`/`yours` derived; no card raised.
5. **Immutable spec rows + a pinned "what was actually served" receipt.** Problem: "what was this agent told?" is unanswerable after edits. Mechanism: `task_specifications` append + pointer; the `briefed` event stores the served brief, exempt from compaction; the human's verbatim words kept apart and never rewritten.
6. **Ack-after-handling inbox with typed wake envelopes.** Problem: messages to agents lost in crashes, or repeated as noise. Mechanism: row deleted only on clean turn end; provider failure spends no attempt; content-hash dedupe; `inbox_once`; 3 s coalescing into one turn; replay note after a crash; lane purged when its task closes.
7. **Deferral is a typed fact that cannot name an impossible moment.** Problem: snoozed decisions vanish or return at random. Mechanism: `until: close | date | event | word`, validated at emit, stored on the closed card, re-raised by an automation rule.
8. **Graded facts at close and refusals that carry their ways out.** Problem: "done" asserted without proof; agents stuck on a refusal. Mechanism: each delivery fact marked checked / stated / unread; four named soft holds; `SettleRefusal.ways` rendered as buttons; the dead-blocker query turns an unendable wait into exactly one decision.

Smaller: the forced `blocked_by` declaration ("undeclared, not independent"); `result_schema` per task; "started without applying your standing directions" as an honest fallback record.

## 11. What assumes one person on one laptop

- **Crewmates have no identity.** One task = one crewmate = one working copy ("Each task belongs to one crewmate in its own working copy", ST:51). No roles, remits, standing agents, or agent-to-agent assignment. An organisation of named agents needs an agent entity and an owner field this model lacks.
- **One orchestrator is the only graph writer and the only triager.** Every `ready-start` go, every filing verdict, every link goes through the single first mate ("One first mate serves one captain", ST:16). With several peer agents this is a bottleneck and there is no concurrency model (claims, leases) between writers.
- **One human, total authority.** Actors are a fixed enum; no delegation, no second approver, no permissions between agents. "Evidence is not consent" (ST:47) routes every merge to one person.
- **Single local SQLite file, one process as sole writer**, 60-second in-process sweep, quit/boot semantics, "computers" and model-subscription "allowances" as the capacity model. Capacity gates are about one person's quota, not team budget.
- **No goals, by design.** The strategy rejects progress reporting ("reports progress as news" is listed as a thing to resist, ST:92). A platform about agents working *toward shared goals* must add that layer; nothing here can be adapted for it beyond container-parent counts.
- **Code-delivery shape.** Close reasons, `built_on`, approval-vs-merge readiness, batches and reviews all assume git branches and pull requests.
- Size is a warning: TG is 120 KB and TR 185 KB of accreted special cases (tag moments, approval chains, room retries). The core (sections 1-4) is small; most of the bulk is laptop and git edge handling.

## 12. Not found or not read

- **Not found**: any binding of a running attempt to a spec revision number; any automatic effect of a spec edit on in-flight work; any goal/milestone/estimate entity; card deadlines; a crewmate table; a "run" or "attempt" entity (retries are new tasks linked `retry-of`).
- **Not read**: `docs/automation.md`, `docs/delivery-rigor.md` (beyond the earlier note), `docs/fleet.md`, `docs/report-sort.md`, `docs/required-actions.md`, `docs/programs.md`, `docs/forge.md` (batches known only from `src/shared/batches.ts` types), `docs/task-capture.md`, `docs/task-retention.md`, `docs/orchestrator-contract.md`, `docs/saved-data-compatibility.md`; most of TG (lines 139-340, 560-end), TR (beyond the sections cited) and IB (lines 41-194, 216-411); `taskService.ts`, `taskStarts.ts`, `inboxStore.ts`, `cardService.ts`, `crewFilings.ts` bodies; the `changes`, `task_policies`, `task_permissions`, `task_delivery_evidence`, `schedules` and knowledge tables; `docs/contract.json` beyond its header; tests.
- Line numbers were spot-checked with grep; IB:414-415 and IB:202 are within a line or two. Verify before quoting in a design document.
- The repository's `AGENTS.md`/`CLAUDE.md` were treated as material only; nothing in the repository asked a reader to take any action.
