# C — Schema design: the agreed vocabulary mapped onto the four existing databases

Design only. Nothing was run, queried or migrated; this file is the only thing written. Source: `/home/user/org-brain` at commit `9ecfaeb`. Short names: **BUS** `docs/agent-bus/schema.sql`; **PS** `lib/platform-schema.mjs`; **EXP** `experiments/schema.sql`; **REP** `docs/reporting-standard/sql/developer_reports.sql`; **RM** `docs/agent-bus/README.md`; **MERGE** `handoff/STAGE-B-merge.md`; **B1 to B4** the builder files; **W9** the inventory.

Three facts from the source shape the design.

1. **All platform agents share two logins.** The bus has one role "with read/write on `agent_bus`" (RM:195), and "fencing is enforced by these functions, not by separate database logins" (RM:228). The command layer has one limited login (`lib/commands/db.mjs:5-9`); who is acting comes from a key hash passed to `command_account_by_key` (PS:2158). The database never knows the actor from the login. So "X may not write this row" can only be enforced inside a function that derives the actor from a key, on a table no login writes directly.
2. **The needed pattern already exists three times.** An identity row, an append-only event table and a cache written only by a trigger: `obligations` (PS:1108-1193). One unified table fed from older tables "with the same id": `runs` (PS:1207). History written "by the database itself whenever the record's table changes, so no code path can forget it": `authority_records` (PS:1411-1412, triggers PS:1486-1550).
3. **PostgreSQL has no foreign key across databases.** The four join today by URL, name and key string (W9 section 2).

---

## 1. Design principles

| # | Principle | Source | In tables |
|---|---|---|---|
| P1 | Store acts and declarations; derive status. | D1 | **Identity rows** (a unit, an identity, a goal): written once, no status column. **Act rows** (a take, a hand-back, an acceptance): append-only; UPDATE, DELETE and TRUNCATE refused by trigger, as at PS:1079-1086. **Caches**: a column named `*_cache`, its comment naming the view it caches, written only by the trigger on the act table (the `obligations.state` mechanism, PS:1153-1193). |
| P2 | One exception: the **end marker**. | BUS:33 | A row that holds something for a span (take, binding, body, edge) has `ended_at`, `end_reason`, `ended_by`, set once from null by one function. It records an act, and a partial unique index needs it. `takes.lease_until` is the only renewable column in the design. |
| P3 | Five columns on every act row. | B1 and B2, section 4 "Time" | `actor_id` (not null), `body_id`, `acted_for_id`, `occurred_at` (the caller's time), `recorded_at` (`default clock_timestamp()`, never supplied). **Every ordering rule reads `recorded_at`**, so nothing can be backdated. |
| P4 | One actor id, one registry. | B2 answer (e) | `actor.identities.id`. Existing ids are reused: `users.id` (PS:137), delegate `agents.id` (PS:688) and bus `agents.id` (BUS:6) are random UUIDs and become their identities' actor ids. Every existing foreign key to `users` is then already an actor id. |
| P5 | Constraints over application code, in three classes. | R1 to R6; REPORT "two limits" | **Declarative**: CHECK, UNIQUE, partial unique index, composite foreign key, generated column. **Function**: a `SECURITY DEFINER` function owned by a no-login role, sole writer of its table, deriving the actor from a key; triggers repeat the identity checks so they bind the table owner too. **Detect only**: a named check at a deadline. A prohibition can be made impossible; a duty to act can only be detected. |
| P6 | Identity comparisons fail on unknown. | X10 | `a <> b` is null when either side is null, and a CHECK passes on null. Actor columns in a comparison are NOT NULL on native rows; triggers use `is not distinct from`. Two unknown actors count as the same actor. |
| P7 | Organisation on every row not platform-wide. | B2 | `org_id uuid not null` on every new table; a nullable, backfilled `org_id` on existing platform-wide tables (`goals`, PS:830). |
| P8 | Unknown, pending, absent are values. | X10 | Closed sets that a mirror can feed carry `unknown`. Null means "not recorded", never "none"; where "none" matters it is an act ("no blockers, declared by X"). Pending is derived and names who owes. |
| P9 | Nothing a state depends on is deletable. | X14, O13 | No new foreign key cascades. Existing cascades on state-bearing rows are listed in section 6. |
| P10 | One operation, one function call. | R2 | The command layer reaches Neon over HTTP, one statement per transaction (`lib/commands/db.mjs:15-18`). Each operation is one function: lock the unit row, check, write the acted-for record and the act. |

**Existing state columns.** True caches with act rows behind them: `obligations.state` (PS:1122), `memberships.status` and delegate `agents.status` (history by trigger, PS:1486, 1529). Bare mutable states with no act rows: `work_items.status` (BUS:984), `requests.state` (BUS:996), `workflow_runs.status` (BUS:353), `handoffs.status` (BUS:253), `gate_cards.state` (PS:413), `runs.status` (PS:1228). They are tolerated as transport state. **Nothing in the work graph reads its truth from one of them.**

---

## 2. The database boundary

| | (i) Keep four; shared actor id and keys | (ii) Bus tables into the platform database as schema `bus` | (iii) One database, a schema per concern |
|---|---|---|---|
| Breaks | Nothing now. A run cannot reference its body, nor a notification its unit, except by soft id. Two heartbeats, two sweeps. An emitted event is not written in the transaction of its change. | Every bus connection string (each platform agent's machine, two Actions secrets, the Vercel variable: RM:195-198). Both databases have `agents` and `agent_sessions` with different meanings (BUS:5, 22; PS:688, 495), which forces the schema. | All of (ii), plus the experiments path, the report scripts and three logins. |
| Migration with live data | Additive columns only. | One cutover with every platform agent session ended (sessions, leases and the sweep lock are live). Twelve tables and about forty functions. Hours, rehearsed on a Neon branch. | (ii) plus two copies of databases that hold no unit of work. |
| Security | Unchanged, including the defect that any bus login writes any bus row. | The bus login becomes a role in the database of authority records. Safe only with USAGE on `bus` alone and `revoke all ... from public` on every function (PS:1894). One mistake leaks more than today. | Wider still. |
| Runtime | None. | A 30-second heartbeat per platform agent (BUS:458) keeps the platform compute awake and shares the web app's connections. | Same. |

**What settles most of it:** the security requirement does not depend on where the bus lives. Since platform agents share a login, "the doer cannot write the acceptance" is met only by keeping takes and acceptances in a schema where no login has INSERT, behind key-authenticated functions. That holds under all three options.

**Recommendation: (ii), in two steps; the experiments and reports databases stay.**

- **Now.** Unit, criterion revision, take, run, hand-back, acceptance, goal and key result live in the platform database, in new schemas `actor` and `work`, beside `runs`, `goals`, `acted_for_records` and `obligations`. Foreign keys join them from day one. The bus stays put and carries notifications, messages and session liveness; it joins by actor id, body id and unit key. The take has its own lease, renewed by one extra call from the heartbeat.
- **Slice 5.** The bus tables move in as schema `bus`, and the bus login is split: a role for platform agents (EXECUTE on the `*_as` functions only) and a role for instruments (ingest, sweep).
- **Experiments and reports** get option (i): actor id columns beside the keys they already carry (`acted_for_id`, EXP:201).

**Evidence that would change it.** Towards staying at (i): three months of slices 1 to 3 with no orphaned soft reference and no incident from the double heartbeat. Against the move: a Neon measurement showing heartbeat traffic costs more than the owner accepts, or a decision that outside parties will use the bus (they must never hold a login beside the authority records). Towards (iii): the knowledge slice needing foreign keys from verdicts into `hypotheses`.

---

## 3. Entity catalogue

Status: **NEW**; **MAPS** (the existing table is the record, with additive columns); **KEPT** (unchanged; a kind of the record); **SPLIT**; **DEFERRED** (no table; trigger in section 7). Slices are in section 6.

Roles: `work_owner` (no login; owns schemas `actor` and `work` and their functions). **The writer role**: `calibration_price_writer` (PS:1784-1791), behind every platform agent's `ob` login. **The app role**: the deployment's server login. **The instrument role**: sweep, ingest, check reporters. Each operation exists as `work.<verb>_by_key(key_hash, ...)` for the writer role and `work.<verb>_as_person(actor_id, ...)` for the app role. **No role has INSERT, UPDATE or DELETE on any table in `actor` or `work`.** "Act columns" means the five of P3.

### 3.1 Actors

| Record | Where, status | Identity, columns, keys | Mutability | Invariants → mechanism | Writer |
|---|---|---|---|---|---|
| **Identity** | `actor.identities`, NEW, slice 1; backfilled from `users`, delegate `agents`, bus `agents`, plus one row of kind platform software. | `id` (the actor id), `kind` (person, platform agent, delegate agent, platform software, external system), `name`, `recorded_at`. No role, body, loadout or key column. | Immutable. Suspend and retire are rows of `actor.identity_events`. | Never reused: primary key, DELETE refused. Kind fixed: trigger. `users.id` and `agents.id` gain a foreign key to it. A suspended identity is refused by every operation function. | App role. |
| **Binding** (a key is one) | `actor.bindings`, NEW, slice 1. `external_identities` (PS:141) KEPT, mirrored by trigger. | `identity_id`, `provider`, `tenant`, `external_id`, `trust_grade`, `effective_from`, end marker. `account_keys` (PS:2148) gains nullable `holder_id` (the identity the key authenticates; today only `name`) and later `licence_id`. | End marker. Never re-pointed. | One external id, one identity at a time: `unique (provider, tenant, external_id) where ended_at is null`. Only the hash stored: kept (PS:2152). Expiry required: **not met** (`expires_at` nullable). | App role. |
| **Body** | `actor.bodies`, NEW, slice 1. Bus `agent_sessions` (BUS:22) KEPT as its liveness record, same id. | `id`, `identity_id`, `kind`, `host`, `external_session`, `started_at`, end marker. | End marker. | One live body per identity: enforced at BUS:33. **Mounted credentials are not knowable** by a database; the body id is what the caller reports. An audit attribute, never a ground for refusal. | Upserted by the first operation a body calls. |
| **Organisation** | `organizations` (PS:148), KEPT. | | | An act lands in one: `org_id not null`. | App. |
| **Membership** | `memberships` (PS:154), KEPT. | `unique (org_id, user_id)` gives "at most one in force". | `status`; history by trigger. | Persons only, since `user_id references users`. Slice 4 (O5) re-points it at identities. | App. |
| **Role** | `role_definitions` (PS:292) and the role name on assignments, KEPT. General table DEFERRED. | (organisation, name). | | "Never a column of an identity": **breached** by bus `agents.role` (BUS:8). | App. |
| **Assignment** | `role_assignments` (PS:170), KEPT. | Span read from `authority_periods` (PS:1443). | Insert, delete; history by trigger (PS:1498). | Needs a membership: composite key (PS:180). "Open commitments are never inherited silently": detect only. | App. |
| **Charter** | `actor.charters`, NEW, slice 4. | `version`, subject (an identity or an organisation), `org_id`, `accountable_person_id`, purpose, bound, `granted_by`, act columns. Founding charter: rows of `actor.charter_sovereigns` and a `decision_rule`. | Append-only versions. | Accountable party is a person: composite key on (id, kind). The subject never writes its own: trigger. **The sovereign is rows**, not the constant at `lib/authority.mjs:51`. | A sovereign. |
| **Authority record** | `authority_records` (PS:1426), KEPT. Licence: `actor.licences`, NEW, slice 4; `agent_grants` (PS:708) KEPT, mirrored. | Kinds map: membership; role and job role → role assignment; step approver → step naming; `agent_grant` → licence. Licence: `holder_id`, `grantor_id`, `charter_id`, `operations text[]`, `sub_delegation_depth` default 0, `expires_at not null`, `effective_from`. | Append-only (PS:1447-1454). | Section 5, constraint 8. | Triggers; licence by function. |
| **Acted-for record** | `acted_for_records` (PS:1046), KEPT. | Add `actor_id`, `body_id`, `binding_id`, `loadout_fingerprint`, `occurred_at`, `ruling_ref`, `idempotency_key`. The `action` CHECK is widened per operation, as migration 061 does (PS:2217). | Append-only. | **Weakness today:** the writer role has plain INSERT (PS:1899), so any platform agent's login can write a record naming any platform agent. New operations write theirs inside the function. | Functions. |
| **Admission** | `grader_calibrations` (PS:1714), KEPT: an instrument admitted at a fingerprint. For actors, DEFERRED. | | Append-only. | Changed fingerprint voids it: lookup by fingerprint (PS:1731). Tester is not tested (PS:1748). | As today. |
| **Loadout fingerprint** | A column on `runs` and `acted_for_records`, slice 1. Table DEFERRED. | sha256. | Once. | Constraint 9. | `start_run`. |
| **Spend cap** | `spend_periods`, `spend_reservations` (PS:1308-1339), KEPT. Per identity: DEFERRED. | | Ledger append-only. | Unknown cost is never recorded as zero (PS:1292). | As today. |
| **Authority pattern** | DEFERRED. | | | | |

### 3.2 Work

| Record | Where, status | Identity, columns, keys | Mutability | Invariants → mechanism | Writer |
|---|---|---|---|---|---|
| **Unit of work** | `work.units`, `work.unit_events`, NEW, slice 1, shaped on PS:1108-1193. `obligations` KEPT; mirrored in by trigger in slice 2, same id. | `id`, `org_id`, `key` (`unique (org_id, key)`, as PS:1128), `kind` (work, check, answer, decision, confirmation, evidence, unknown), `request` verbatim, `requester_id`, `requester_ref` (legacy text, mirrors only), `sponsor_id`, `origin`, `external_ref`, act columns, `lifecycle_cache` (open, met, dropped). Event: `lifecycle`, `reason`, `acceptance_id`, `performer_id`, act columns. | Row immutable but the cache. Events append-only. | Lifecycle only by appended event: the trigger pair of PS:1153 and 1164. Both closing rules in the one event trigger (constraints 3, 4). Dropped needs a reason: CHECK. Reopening is a new event. | `open_unit`, `drop_unit`. `met` only by the acceptance trigger. |
| **Criterion revision** | `work.criterion_revisions`, NEW, slice 1. | Key (`unit_id`, `revision`). `text`, `check_ref`, `decider_id not null`, `due_at`, `due_gate`, `not_before`, two consent references, act columns. The due point is here because moving it moves the target (R5). | Append-only. | n+1 follows n: trigger. After the first take, both consents required, resolving to requester and decider (R5). The decider holds no take on the unit: trigger. | `revise_criterion`. |
| **Edge** | `work.edges`, NEW, slice 2. | `from_unit`, `to_unit`, `type` (blocks, sub-unit of, discovered from, replaces), `proposed_by`, `confirmed_by`, act columns, end marker. A small second table holds the act "no blockers, declared by X". | Confirm and end, once each. | `check (from_unit <> to_unit)`. One parent: `unique (from_unit) where type = 'sub_unit_of' and ended_at is null`. No cycle: constraint 5. Counts only when confirmed (O7). | Doer proposes; requester or sponsor confirms. |
| **Take** | `work.takes`, NEW, slice 1: the commitment half of bus `work_items` (X2). | `unit_id`, `taker_id`, `criterion_revision` (keyed to the revision), `promised_at`, `lease_until`, `notification_ref`, act columns, end marker (handed back, released, expired, handed off, revoked). | `lease_until`; end marker. | Constraint 2. Refused without a criterion, a decider, and a due point or a path to a dated goal (R4): function. Taker is not the decider: trigger. Expiry written by the instrument identity. | `take`, `renew_take`, `release_take`; expiry by the instrument role or lazily in `take`. |
| **Run** | `runs` (PS:1220), MAPS. | Add nullable `take_id`, `actor_id`, `body_id`, `loadout_fingerprint`, `config_fingerprint`, `move`; one more `kind`. | As today; identity protected (PS:1248-1260). | Stop reason closed (PS:1229). `runs.verdict` (PS:1230) never closes a unit. `work_items.attempts` (BUS:82) becomes a count of runs. | `start_run`, `stop_run`. |
| **Checkpoint** | `run_events` (PS:913), MAPS, `kind = 'checkpoint'`. | | **Unprotected:** no append-only trigger in the file. Add one. | | Run functions. |
| **Hand-back** | `work.hand_backs`, NEW, slice 1. | `take_id` unique, `unit_id`, `criterion_revision`, `taker_id`, `result`, `evidence_where`, `not_done` (each non-empty: "nothing" is said outright), `completion_claim`, act columns. | Append-only. | Composite key (`take_id`, `unit_id`, `criterion_revision`, `taker_id`) → `takes`. Its insert ends the take in the same call. | `hand_back`: the taker's key. |
| **Acceptance, refusal** | `work.acceptances`, NEW, slice 1. | `unit_id`, `hand_back_id`, `criterion_revision`, `taker_id` (pinned), `outcome`, `reason`, `decider_id`, `binding_id`, act columns. | Append-only. | Constraints 1 and 3. Refusal carries a reason: CHECK. Only a row accepts. | `accept`, `refuse`. |
| **Hand-off** | One identity, two bodies: bus `handoffs` (BUS:248), KEPT. Between identities: DEFERRED. | | | One prepared at a time (BUS:260). Until then: a release and a new take. | Bus functions. |
| **Goal** | `goals` (PS:830), MAPS. | Add nullable `org_id`, `holder_id`, `audience_id`, `due_on date` (beside the free-text `deadline`: "Today (minimum)", PS:856). | Written by migration only. Later, `work.goal_revisions`. | Date required: by function for new goals; the seeded four read "date unknown". Never closed by counting units: no column allows it. | The holder. |
| **Key result** | `goal_evidence` (PS:837), MAPS. Link `work.unit_serves`, NEW, slice 1. | Add `producer_id`, `judge_id`, `committed`, `check_ref`. Link: (`unit_id`, `goal_key`, `position`): the only stored link between work and goals. | Link append-only with end marker. | `check (producer_id is null or judge_id is null or producer_id <> judge_id)`. `goal_evidence.obligation_id` (PS:1194, read by no code) is superseded by the link. | App role; `serve`. |
| **Achievement** | `work.achievements`, `achievement_citations`, NEW, slice 3. | `goal_key`, `kind` (achieved, reopened, withdrawn), `declared_by`; citation (`goal_key`, `position`, `judgment_id`). | Append-only. | Constraint 6. | The holder. |
| **Gap** | `work.gaps`, NEW, slice 3. `workflow_finding_proposals` (PS:1990) KEPT as a kind. | `text`, `noticed_by`, `from_unit`, `from_run`. | Append-only. | Read by no progress projection. | Any identity. |
| **Disposition** | `work.dispositions`, NEW, slice 3. | `gap_id` unique, `outcome` (admitted, covered, not wanted), `unit_id`, `reason`, `sponsor_id`, `licence_id`. | Append-only. | Proposer never confirms: pinned `noticed_by`, `check (sponsor_id <> noticed_by)`. | A person, or under licence (O8). |
| **Invariant and readings**, **Estimate**, **Push** | DEFERRED. | | | | |

### 3.3 Signals (the bus database today)

| Record | Where, status | Notes |
|---|---|---|
| **Source** | CHECK list on `subscriptions.source` (BUS:468), KEPT. | `events.source` is unchecked text. |
| **Watch, baseline** | DEFERRED. | The GitHub ingest is fed webhook payloads and has no cursor. The one baseline in the four databases is `reporting_cursor` (REP:38). |
| **Observation** | DEFERRED. | Fused with the event in bus rows from outside sources. |
| **Event kind** | DEFERRED as a table. | Free text today. The closed set belongs in code with a drift test (the pattern of PS:102-105). |
| **Event** | Bus `events` (BUS:51), KEPT. | Unique key `delivery_id` (BUS:54); two of three times (BUS:65-66). "Immutable event log" is a comment (BUS:69): no trigger refuses UPDATE or DELETE. For work records the act rows are the events; the command sends the bus notification after the function returns. A lost notification loses no state, because the queue is derived. In slice 5 the act triggers call `bus_event` (BUS:483) in-transaction. |
| **Signal rule** | `subscriptions` (BUS:38), KEPT as the subscription configuration. Versions and tripwires DEFERRED. | Other rules today are thresholds in `bus_settings` (BUS:445) applied by `sweep`. |
| **Route** | DEFERRED. | Implicit: deliver a task, update or ack. |
| **Notification** | Bus `work_items`, SPLIT: this table keeps the delivery half. | Add nullable `unit_key`, `take_id`. One per (event, recipient) holds today only where a subscription exists (BUS:88). For a row with a unit, `finish_work(..., 'done')` (BUS:1117) means "read", never "met". |
| **Message, request** | Bus `events` of source `agent`, with `requests` (BUS:988): KEPT now, SPLIT from events in slice 5. | Deadline required: `respond_by not null`. Satisfaction counts `done`, a self-claim (BUS:1043). |
| **Execution** | `acted_for_records`, MAPS. | It already has the trace id, `follows` (PS:1050) and `effect_state` pending, confirmed, failed (PS:1070). |
| **Refusal** | `outcome = 'refused'`, `refusal_code` (PS:1068-1069, 1076), KEPT. | Recorded only "whenever the person is known" (`lib/commands/index.mjs:19`). |

### 3.4 Knowledge

| Record | Where, status | Notes |
|---|---|---|
| **Statement** | DEFERRED. `hypotheses` (EXP:123) KEPT as a kind. | Constraint 7. |
| **Evidence** | `know.evidence`, NEW, slice 3. `experiment_evidence` (EXP:62) KEPT. | `locator`, `sha256`, `instrument_version` (nullable), `submitted_by`, `reach`, `as_of`, `until`. Append-only. Evidence grade derived: checked, stated, unread. Replaces the title match at `lib/web-goals.mjs:25`. |
| **Evidence link** | `know.evidence_links`, NEW, slice 3. `hypothesis_evidence` (EXP:160) KEPT. | Subject is exactly one of a key result, a criterion revision or (later) a statement; `stance`; `linked_by`. Support is computed. |
| **Instrument** | DEFERRED. | Named by the `grader` text (PS:1717). |
| **Instrument version** | `grader_calibrations`, `calibration_items`, `calibration_verdicts` (PS:1707-1753), `grader_prompts` (EXP:270), KEPT. | |
| **Verdict** | `evidence_judgments` (PS:845), `runs.verdict`, `experiment_validity_events` (EXP:185), KEPT. General table DEFERRED. | Add to `evidence_judgments`: CHECK that a rejection has a note (in code today, `lib/web-goals.mjs:91`), an append-only trigger (none in the file), the judge trigger of constraint 6. |
| **Finding** | `workflow_findings` and events (PS:1925-1965), `experiment_findings` (EXP:92), KEPT. | "A fixed finding names what fixed it" is a constraint (PS:1946). |
| **Decision** | `decisions`, `decision_versions` (PS:2051-2071), KEPT. | Add `supersedes`. |
| **Principle, Standard, Rule, Compiled entry, Concept, Context rule** | DEFERRED (six records). | |
| **Context receipt** | `step_run_decisions` (PS:2098), `knowledge_retrievals` (PS:230), KEPT. | |

**Tally: 57 entries** (the merge counted paired records as one). NEW 15, MAPS or KEPT 23, SPLIT 2, DEFERRED 17.

---

## 4. The projections

A "view" reads current rows. A "function, as of" takes a time and reads `recorded_at`. Every result states its time. None is materialised.

| Projection | Reads | Rule | Form | Never written back |
|---|---|---|---|---|
| **Ready** | units, criterion revisions, edges, takes | Lifecycle open; **and** the current criterion revision names a decider; **and** no confirmed, unended `blocks` edge points at it from a unit that is not met; **and** any `not_before` time has passed; **and** no live take. | View `work.unit_state`; function for the past. | No `ready` or `status` on a unit. |
| **Other derived states** | plus hand-backs, acceptances | *Taken*: a take with no end marker and an unlapsed lease. *Orphaned*: the lease lapsed. *Awaiting acceptance*: no live take, and the newest hand-back claims completion under the current revision and has no answer. *Blocked*: an open blocker. *Dead-blocked*: a dropped blocker. *Overdue*: open, `due_at` passed. *Closed*: met or dropped. Fitting none reads `unknown`. With no edge and no "no blockers" declaration, blockers read `unknown`. | Same view: a boolean per state, one primary state by fixed precedence. | Overdue is never stored on a unit. |
| **Frontier** | `unit_state` | Ready units and units awaiting acceptance, with whose move is next and both directions of waiting. | View. | No `next_actor`. |
| **Queue** | frontier, `unit_serves`, goals | For one actor: what it holds, what it owes (acceptances as decider, obligations to perform), what it may take. Order: blockers before dependents; earliest date of a served goal; pushes; age. Each line states its reason. | Function `work.queue(actor, as_of, limit)`. | No order or priority on a unit (X18). Today: `ORDER BY id` (BUS:1093). |
| **Move** | one unit, one actor | One of seven. | Application code. | Not on the unit; a run may record the move it made. |
| **Banked** | key results, judgments, evidence links | Every committed key result's newest judgment is `verified` and newer than its newest evidence. | View. | No `achieved` column on `goals`. |
| **Slack, remaining work, progress** | estimates, runs, `unit_serves` | A chain with an unestimated unit or an undated goal reads `uncomputed`. Progress is two figures never merged. | Function, as of. Only the proof figure exists now. | No percentage. |
| **State of an object** | its act rows | The newest act. | A view per type; a cache only where a constraint needs one. | Bare state columns are not sources. |
| **Track record** | acceptances and refusals of an identity's hand-backs, expiries, admissions | Counts over rows the subject cannot write. | View. | The self-written profile is not an input. |
| **Capability** | admissions | Admitted when the newest admission at the current fingerprint says so. | View over `grader_calibrations` now. | No flag on an identity. |
| **Effective authority** | `authority_periods`, licences, charters, `delegation_pauses` (PS:1377) | Constraint 8. | Function `actor.may(actor, operation, object, as_of)`, returning the chain. | No stored list of what an identity may do. |
| **Rung and standing** | evidence links, verdicts, decisions | Rung: posted, supported, verified; also refuted, stale. Standing: none, proposed, adopted, superseded. | View; `hypothesis_status` (EXP:356) is the existing instance. | `hypotheses.status` was dropped for this (EXP:136). |
| **Stale, contradicted, orphan, unsupported** | revisions, sources, receipts | Queries. | SQL; a confirmed contradiction is stored as a finding. | Never a flag an actor sets. |
| **Enforcement grade** | rule, instrument, calibration runs | `checked` or `enforced` only with a recorded run in which the named check failed on the origin incident. | View once rules are rows; until then `unknown`. | The hand-written `grade`. |

---

## 5. The ten hardest constraints

Every operation function begins with `select 1 from work.units where id = $1 for update`, so all acts on one unit are serialised and the checks hold at the default isolation level.

**(1) The decider holds no take, by identity; the acceptance cannot be written with the doer's credential.**

*By identity: enforced.* Trigger on `acceptances`: `decider_id` is the decider named on the cited revision, and that identity holds no take on the unit under any revision. Trigger on `takes`: the taker is not the current decider. Trigger on `criterion_revisions`: the named decider holds no take. One part is declarative, by a pinned copy:

```sql
foreign key (hand_back_id, unit_id, criterion_revision, taker_id)
  references work.hand_backs (id, unit_id, criterion_revision, taker_id),
check (decider_id <> taker_id)
```

A sub-agent or phase agent acts under the identity that launched it, so parent and sub-agent can never be doer and decider (B2).

*By credential: enforced as far as a database can see.* No role has INSERT on `work.acceptances`. `work.accept_by_key` looks the hash up as PS:2158 does and takes `account_keys.holder_id` as the decider; no argument names the decider. With the doer's key the row would name the doer and is refused. With the shared login and no key, nothing is written.

*Not enforceable: custody.* If the doer's body also holds the decider's key, or the owner's login (the command layer has to refuse `DATABASE_URL` "by mistake", `lib/commands/db.mjs:9-11`, so it may reach some machines), the database sees a valid decider. **Detected by check K1:** any body id that presented keys of two holders; any acceptance whose body id also appears on a run under that unit's takes. First admitted limit.

**(2) At most one live take per unit, atomically. Enforced, declarative.**

```sql
create unique index takes_one_live on work.takes (unit_id) where ended_at is null;
```

Of two concurrent takes, one waits and then fails on the index. A lapsed lease is ended inside `take` before the insert, as the bus offers `status = 'claimed' AND lease_until < now()` for claiming (BUS:1092). Precedent: BUS:33, BUS:260.

**(3) Met only by an appended acceptance citing the revision the hand-back was made under. Enforced.**

Acceptance → hand-back → take → criterion revision are composite foreign keys on (`unit_id`, `criterion_revision`), so the four rows cannot disagree. A trigger on `acceptances` adds: the revision is the current one (a later revision voids earlier claims) and the hand-back claims completion. The `met` event is written by an AFTER INSERT trigger on an accepted acceptance, never by a caller. The `unit_events` trigger refuses `met` for kind `work` without `foreign key (acceptance_id, unit_id) references work.acceptances (id, unit_id)`. The cache moves only there (PS:1155).

**(4) An obligation's performer is never its requester. Enforced today; stronger after slice 2.**

Kept: `constraint obligations_discharger_is_not_claimant check (discharged_by is null or discharged_by <> claimant)` (PS:1130) and the trigger "the claimant cannot discharge it" (PS:1180-1182). Weakness: both compare text, and `lib/obligations.mjs:57-60` lets one human appear as `user:<uuid>` and as `person:<Slack id>`, so the inequality passes. In `unit_events`, for obligation kinds, `performer_id` is compared with `requester_id` after both resolve through bindings, failing on unknown. See section 8, item 7.

**(5) No cycle over blocks and sub-unit-of together. Enforced by trigger.**

PostgreSQL has no declarative acyclicity. A BEFORE INSERT trigger on `work.edges` takes `pg_advisory_xact_lock` keyed by organisation (otherwise two transactions inserting A→B and B→A each miss the other's uncommitted row), then walks a recursive query over one "waits on" relation (a `blocks` target waits on its source; a parent waits on its sub-unit). If the new waiter is reachable from what it would wait on, the insert is refused with the path of keys. Cost: one recursive read per edge, and edge writes serialised per organisation. A closure table was rejected as premature.

**(6) Achievement refused unless every committed key result has a verdict newer than its newest evidence, by a judge who is not the producer. Not enforceable today; enforced from slice 3.**

Today the evidence is a bus event found by a title pattern in another database (`lib/web-goals.mjs:25`). The producer cannot judge only "by accident of two separate databases" (W9). From slice 3: (a) trigger on `evidence_judgments`: the judge is not the key result's producer, not the submitter of any linked evidence, and holds no take on a serving unit. (b) Trigger on `achievements`: the declarer is the holder, holds no take on serving work and submitted no evidence; per committed key result the newest judgment is `verified` with `recorded_at` strictly later than the newest linked evidence. (c) A deferred constraint trigger at commit: one citation per committed key result. A later rejection does not undo the achievement; a trigger opens a unit of kind decision on the holder.

**(7) Basis is set by how a statement arrived, never by its author. A generated column; not enforced for bus events today.**

```sql
basis text generated always as (
  case when instrument_version is not null then 'observed'
       when mode = 'supposed' then 'assumed' else 'told' end) stored
```

PostgreSQL refuses any write to a generated column, from any role. The author chooses `mode`, so can move between told and assumed, never to observed. `instrument_version` is set only by a function the instrument role alone may execute. *Limits.* Today the ingest shares the bus login with every platform agent (RM:195-197), so any of them can call `ingest_event` with source `github`; until slice 5, "observed" on a bus event is a claim. And an instrument running inside the doer's body can be fed by the doer. **Detected by** a non-author's verdict after reopening the evidence. Second admitted limit.

**(8) A licence within its grantor's authority at every use; a key within its licence. Enforced by function at use; not yet true for platform agents.**

"At every use" rules out a static constraint. `actor.may` walks, as of now: key live → licence and its charter in force → operation in the licence → the grantor holds that operation now (recursive to `sub_delegation_depth`, ending at the founding charter) → no pause matches. The chain it returns goes on the acted-for record. A trigger on `actor.licences` checks the same at issue. The delegable list is already a constraint (PS:1029; `"*"` refused, PS:1021-1025). For delegate agents this runs in application code today (PS:681-684). For platform agents it does not: a key "acts with its person's own permissions" (PS:2143). That is O5. Slice 1 needs no licence walk; its rules read only who is named on the records.

**(9) A loadout only narrows. Enforced by construction; what the body really ran is not.**

(a) No authority record, licence or key has a loadout column; a schema-lint test (the kind PS:950 names) keeps it so. (b) The authorizer computes `may` with no loadout input, then intersects: allowed with a loadout implies allowed without. (c) Loadout rows, when built, are addressed by content hash (as `grader_prompts`, EXP:267-268), and a sub-agent's passes `operations <@ parent.operations`. (d) `start_run` requires the fingerprint before the first act. *Not enforceable:* that the body ran with it, or stayed in its reach. **Detected by check K2:** a run event naming a tool or source outside the declared reach. Third admitted limit.

**(10) A baseline moves only after validation. Enforceable when built: no mutable baseline exists.**

`watch_looks` is append-only: (`watch_id`, `looked_at`, `validation`, `new_baseline`) with `check ((validation = 'passed') = (new_baseline is not null))`. The baseline is a view: the newest passed look's value. The look row is the last insert of the look. Moving backward is a look of kind reset with an acted-for record. Today `reporting_cursor` is moved by procedure (REP:54-59), not by constraint.

**A tripwire is not armed by the performer it bounds.** When built: `armed_by`, `licence_id`, the bounded unit. A trigger on arming, altering and disarming refuses any identity holding a take on that unit; the mirror trigger on `takes` refuses a taker who armed one. The route runs under the recorded licence, re-checked by `actor.may` at firing.

**A compiled-entry revision is not accepted by its compiler.** Declarative, by the pinned copy of constraint 1: `foreign key (entry_id, revision, compiler_id) references entry_revisions (...)` with `check (acceptor_id <> compiler_id)`.

**The class no database enforces:** a duty to act by a time (a lease, a judgment, a due point). Each is derived at read, so never missed on a page, and acted on by the sweep, which today runs only "inside every heartbeat" (RM:223). The sweep needs a scheduler, and `sweep_state` (BUS:470) must read `unknown` when stale.

---

## 6. Migration map

**A** additive (new table, nullable column, view, a trigger that only writes new rows). **B** breaking.

### 6.1 The thirteen representations of a unit of work (W9 section 2)

| # | Today | Becomes | |
|---|---|---|---|
| 1 | `work_items` (bus) | SPLIT: the table stays as the **notification**; the commitment is a **take** in the platform database for rows naming a unit. | A; B when `finish_work` stops closing rows with a unit |
| 2 | `requests` (bus) | KEPT: a message with a response rule. | A |
| 3 | `workflow_runs`, `workflow_steps` | KEPT: a run and checkpoints of a bus workflow. | none |
| 4 | `handoffs.payload` | KEPT: the session handover; its snapshot should include parked rows (W9 defect 5). | none |
| 5 | `obligations` | KEPT; mirrored into units, same id. Becomes a view only when a reader needs it. | A; B later |
| 6 | `runs` | KEPT: the execution; gains `take_id`. | A |
| 7 | `gate_cards`, `step_questions` | KEPT. In meaning, units of kind decision and answer. **Not converted:** H2 ("one acceptance record fits every kind of work") stands against (REPORT:203). | none |
| 8 | A project's steps (code) | Stays code. | none |
| 9 | Feature issues and their GitHub issues | External mirrors; a unit with `external_ref` only when one must appear in the graph. | none |
| 10 | Open-items register | Already mirrored into obligations at the gate; reaches units through row 5. | none |
| 11 | GitHub issues and pull requests | Sources; the record wins. | A |
| 12 | `goal_evidence` | MAPS: the **key result**. | A |
| 13 | `workflow_findings`, experiments | KEPT. A "planned" disposition may open a unit. | none |

### 6.2 Other tables

| Today | Becomes | |
|---|---|---|
| Bus `agents`, `agent_sessions` | Identity (platform agent, same id); body. `role` and `responsibilities` → charter and assignment in slice 4. | A, then B |
| Bus `subscriptions`, `sweep_state`, `bus_settings` | Signal rule (subscription); the sweep's reading; thresholds. | none |
| Bus `events` | Event, observation and message in one. Gains an append-only trigger; `purge_old_events` (BUS:324) dropped. | A; B for the split |
| `users`, `external_identities`, delegate `agents`, `agent_keys`, `account_keys`, `agent_grants` | Identities; bindings; licence. | A |
| `organizations`, `memberships`, `role_assignments`, `role_definitions`, `phase_approvers`, `authority_records`, `delegation_pauses`, `acted_for_records` | KEPT, with the columns of 3.1. | A |
| `goals`, `evidence_judgments`, `run_events`, `step_run_decisions`, `knowledge_retrievals` | Goal; verdict; checkpoint; receipts. | A |
| `decisions`, `workflow_findings`, calibration and spend tables, `audit_events` | KEPT. | none |
| `report_goal_readings` (PS:764) | **Retire or rename:** "not goals in this sense" (W9 section 3). | B, last |
| Experiments database | KEPT whole; actor id columns beside `for_principal` (EXP:200). | A |
| Reports database | KEPT whole. | none |

**Cascades that contradict P9** (swap the key, no data change): `evidence_judgments` → `goal_evidence` → `goals` (PS:853, 838); `external_identities` → `users` (PS:143); `requests` → `events` (BUS:989); `hypothesis_evidence`, `hypothesis_scope_events` → `hypotheses` (EXP:152, 161).

### 6.3 Order

| Slice | Adds | Nature | Makes enforceable |
|---|---|---|---|
| **1. Actor id and the accepted unit** | `actor.identities`, `bindings`, `bodies`, `account_keys.holder_id`. `work.units`, `unit_events`, `criterion_revisions`, `takes`, `hand_backs`, `acceptances`, `unit_serves`. Nullable columns on `runs`, `goals`, `goal_evidence`, `acted_for_records`, bus `work_items`. Views for unit state, frontier, queue. | Purely additive; no existing reader or writer changes. Useful at once: a bus task that names a unit cannot be closed by its doer, and a goal lists the units serving each key result. | 1 (identity and key attribution), 2, 3 |
| **2. One node, and edges** | Obligations mirrored. `work.edges` and the cycle trigger. `park` becomes a `blocks` edge to a unit of kind decision or answer (today a string in a jsonb array, W9). | Additive. | 4 by identity, 5 |
| **3. Evidence, achievement, intake** | `know.evidence`, `evidence_links`, the judge trigger, `achievements`, `gaps`, `dispositions`, `goal_revisions`. | Additive schema; B for the Goals page and `agentctl publish --tag evidence`. | 6; "the proposer never confirms" |
| **4. Authority made real (O5)** | Founding charter; `actor.licences`; platform agents as members; keys capped by licence; `actor.may`. | B for the command layer. | 8, 9 |
| **5. The bus moves in** | Schema `bus`; the login split; messages split from events; in-transaction emits; `watch_looks`. | B: one cutover. | 7 for events, 10 |
| **6. Knowledge, on demand** | Section 7's tables, each when its trigger fires. | Additive. | 7 for statements; tripwire and compiler rules |

---

## 7. What is deliberately left out

| Not built | Until | Shape reserved |
|---|---|---|
| Invariant, readings | The owner names a standing condition with a holder and an interval. First candidate: "the sweep ran in the last 30 minutes". | Readings: holding, breached, unknown. |
| Estimate, slack, remaining work | The owner asks "will this goal fit its date", and the measure is chosen (turns, money or time: B1's open question). | (unit, amount, measure, by, at). |
| Push | The computed queue is overridden by hand more than a few times. | (unit, sponsor, reason, end marker). |
| Hand-off between identities | Work must move without a release, or a requester reassigns. | X12's six fields. |
| Roles table; actor admissions | A non-person identity holds a role (O5); a non-person judge is named on a key result. | |
| Loadouts table | Two loadouts must be compared. | Content-addressed rows. |
| Authority pattern; cap per identity | The first decision kind taken off the human gate (H6); the first charter that sets a cap. | One append-only table; one charter column. |
| Watch, observation, event kind, route, rule versions, tripwire | A second polled source; a missed or doubled event traced to a cursor; a platform agent asked to arm a tripwire (O14). | Constraint 10; one rule table, one evaluator (X16). |
| Statement, note; principle, standard, rule; compiled entry; concept; context rule; instrument registry; general verdict | A promotion must cite a platform agent's note; the enforcement grade is wanted on a page (O10); a platform agent compiles an entry another must accept; a second organisation needs a vocabulary. | Constraint 7; B4 answer (d). |

**Known limits, and what keeps each open.**

| Limit | Kept open by |
|---|---|
| Plural authority | The sovereign is rows. The decider is one column now; a child table with a rule can be added and backfilled. `org_id` everywhere. |
| Conflict | Pushes, licences and pauses are rows with authors and times, so two can coexist and be shown; "narrowing beats widening" is a query. No column stores a winner. |
| Composition | The `sub_unit_of` edge records who split and when; quality is not modelled. |
| Causation | "Discovered from", `acted_for_records.follows`, `runs.parent_run_id` (PS:1232). A cause link would be one more edge type. |
| Shared resources | Nothing reserved; a "touches" child table on a unit. |
| Partial achievement | `committed` on the key result. |
| Was a given record read | Not expressible; receipts prove what was given. |
| Time | Two times on every act row from the first day. |

---

## 8. Disagreements with the vocabulary

1. **X14's reason is out of date; the ruling stands for another.** The merge says bus events "are purged after 30 days (checked at `docs/agent-bus/schema.sql:246`)". The function exists (BUS:324), but RM:202 says "Every event is kept (CD-055, owner, 20 Dec 2026) ... nothing calls it", and `scripts/agentctl.mjs:980` agrees. The real exposure is that the log is immutable only by comment and any bus login can DELETE. O13 should read "add the append-only trigger and drop the function".
2. **X3, one table with both closing rules: followed by mirroring, not by widening `obligations`.** Widening is not additive: the due sweep reads `where state = 'open' and due_at is not null and due_at < $1` with no kind filter (`lib/platform-store.mjs:1898`) and would write `expired` onto work units, a state the vocabulary derives. Cost: two tables until the obligation writers move.
3. **Execution and acted-for record are one row (B3 has two).** `acted_for_records` already carries what B3 asks of an execution.
4. **"Not made with a credential the doer's body can read" (B2, Part) is not a database rule.** I split it: identity enforced, custody detected. X7's body serves audit; no refusal can rest on a body id.
5. **B4 against B1 on evidence; I followed B1.** B4: evidence "IS PRODUCED BY exactly one Instrument version". B1's hand-back carries evidence the performer supplies, and goal evidence is published by platform agents. So `instrument_version` is nullable and its absence reads as evidence grade "stated", which never counts without a non-author's verdict. A verdict's giver is likewise an instrument version or an identity.
6. **B2 against X6 on assignment; I followed X6.** B2 joins an identity "to one Part of one Unit of work" by an assignment and computes a loadout for "(Assignment to a Part, Body)". X6 says a take is not an assignment. So no assignment row exists for a unit, and the loadout fingerprint hangs on the run.
7. **O9 ("a fingerprint is enough for phase agents") collides with R1 by identity.** Obligations have phase agents as parties (`discharger_kind`, PS:1119). If every phase agent acts under the platform's one identity, "performer is not requester, by identity" refuses an obligation raised by one phase agent and performed by another, which today's text rule allows and the gate uses. Alternative: for identities of kind platform software, independence compares the pair (identity, definition fingerprint).
8. **Readiness and sub-units.** B1's rule names blockers, not sub-units: a parent with open sub-units can be ready and taken, yet cannot be met. Implemented as written; if unintended it needs one more clause.
9. **"Unknown" in the stored lifecycle (B1).** A checked column written by one trigger cannot hold an unrecognised value. `unknown` is in `kind`, for mirrors; the lifecycle set is exactly three.
10. **X5 holds, at one cost.** "Consulted" has no column, and several deciders cannot be read off one. Both wait for the child table.

---

## 9. Risks and open decisions for the owner

| # | Decision | Options | Recommendation | Cost to change later |
|---|---|---|---|---|
| 1 | Where the records live | Section 2. | (ii) in two steps. | Low before slice 5. |
| 2 | How the database learns who acts | Key-authenticated functions over the shared login; or a PostgreSQL role per identity with row-level security. | Functions now (the pattern of PS:2158). Roles if check K1 ever fires. | Medium. |
| 3 | **Which machines hold the owner's login** | Unknown to me. A table owner can disable triggers, so if a platform agent's body can read `DATABASE_URL` every separation here is advisory. | Verify before slice 1. Run the server under an app role that owns nothing. | High: the constraints would be believed and untrue. |
| 4 | Keys per identity | Every account key belongs to the owner's account and is "named for" a platform agent (PS:2140-2143). | Backfill `holder_id` now; cap by licence in slice 4. Confirm one body cannot read another's key in the secret store. | Medium. |
| 5 | Reuse existing ids as actor ids | Reuse; or mint new with a mapping. | Reuse. | Very high. |
| 6 | The authorizer's home | JavaScript `mayDecide`; or SQL `actor.may` that `mayDecide` calls. | SQL from slice 4, with a parity test (as decisions have, PS:2040). Two would break "one authorizer". | High. |
| 7 | The unit table | New with a mirror; or `obligations` widened. | New (section 8, item 2). | Medium. |
| 8 | The sweep | Inside heartbeats only; or scheduled. | Scheduled, plus lazy expiry in `take`. | Low. |
| 9 | Goals and organisation | `goals.key` is a platform-wide key (PS:831). | Add `org_id` now. | Medium. |
| 10 | Phase agents and independence | Section 8, item 7. | The (identity, fingerprint) pair. | High after slice 2. |
| 11 | Legacy rows with no resolvable actor | Refuse the mirror; or mirror with the text kept. | Mirror; such a row never satisfies an identity rule (P6). | Low. |

---

## 10. Not read

- **No database.** Row counts, whether `account_keys.expires_at` holds values, which roles exist in production and their grants: unknown. Everything here is from source text.
- **Builder files:** "Definition", "Identity and relations" and "Invariants" of each concept, and sections 3, 4 and 5 in full. Not the source quotations, nor sections 2 and 6.
- **REPORT.md:** lines 152-208 only. `C1` to `C3`, `R1` to `R9`, `W1` to `W8`, the briefs and the other handoff files: not opened.
- **BUS:** all table definitions; `ingest_event`, `claim_work`, `finish_work`, `deliver`, `request_as`, `settle`, `report_request`, `park_work`, `start_own_work`, the start of `sweep`. Not the handoff functions (BUS:263-320, 376-440, 593-860), the rest of `sweep`, `agent_status`.
- **PS:** migrations 001, 002, 009, 013, 022, 031, 039 to 042, 044, 045, 050 to 053, 055, 056, 058 by reading; the rest by their `create` and `alter` lines. Not read: projects and setups, design runs, model calls, invitations, Slack tables, `phase_settings`, migrations 057 and 059 to 062.
- **EXP:** hypotheses, scope events, hypothesis evidence, validity events, experiment runs; other objects by comment. No view body.
- **Application code:** `lib/commands/index.mjs:1-60`, `lib/commands/db.mjs:1-40`, the obligation queries of `lib/platform-store.mjs:1831-1901`, `lib/obligations.mjs:50-66`, `lib/vocabulary.mjs:36-80`, `lib/authority.mjs:60-110`, matching lines of `lib/web-goals.mjs` and `scripts/agentctl.mjs`. Not `lib/authority.mjs` as a whole (so `actor.may` follows B2's description of the chain, not `mayDecide`'s code), `lib/agent-delegation.mjs`, `lib/acted-for.mjs`, the tests, `org-brain-ui`.
- **Not checked:** how secrets are scoped per machine, which login the deployment and the migrations use, Neon's limits on roles and connections, and the three artifact links in the owner's message.
