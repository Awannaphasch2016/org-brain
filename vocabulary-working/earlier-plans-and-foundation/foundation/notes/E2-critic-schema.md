# E2: critique of the schema design and the engineering judgement around it

Independent, read-only review of `notes/C-schema.md` against `/home/user/org-brain` at commit `9ecfaeb`. Nothing that writes was run; no database was queried; no secret was read. Two pages of Neon's public documentation (roles, pg_cron) are quoted where used. Short names: **PS** `lib/platform-schema.mjs`, **BUS** `docs/agent-bus/schema.sql`, **CTL** `scripts/agentctl.mjs`, **RM** `docs/agent-bus/README.md`.

## 1. Verdict

The design reads the source accurately (of 30 citations I checked, 25 hold as written) and is honest that custody of credentials is unverified, but its central claim rests on a place where nothing is enforced today: each platform agent's body holds the database logins itself, runs the authorising code itself, and can fetch every other platform agent's key from one Doppler config. Under that custody the integrity constraints (2, 5, 10 and the structure of 3) would be real and the separation constraints (1, 6, 7, 8, 9) would be theatre between two Claude sessions. The design is also over-built for the goal: about 24 physical tables in three new schemas, eleven of them in "slice 1", before the earlier critic's one-week test has been run, and slice 1 is not additive as it says. The better first move is one record-only acceptance table in the platform database, written only by a server route under the owner's web sign-in, attached by stable id to bus work items and obligations, followed by one link table to key results. Keep the bus where it is, split its login in place, and run its sweep from the schedule that already fires every two minutes.

## 2. Fatal problems (fix before any table is created)

**F1. The enforcement point is in the doer's hands.**
Evidence. `ob` is not a server: the body opens the limited login itself (`lib/commands/db.mjs:50-52`), then checks the key and runs `mayDecide` in its own process (`lib/commands/index.mjs:114-115`, `:137-138`). The check that a key belongs to the named platform agent is one line of JavaScript in that process (`index.mjs:89`). `agentctl` does the same with the bus login (CTL:189-192). Keys for every platform agent sit in one config: "the secret `OB_KEY_<YOUR NAME>`, such as `OB_KEY_ZOE`, in config `karant-token`" (`CLAUDE.md:25`), reached through a proxy that signs every session's request (`CLAUDE.md:19`). Every key belongs to the owner's account and "acts with its person's own permissions" (PS:2143). A platform agent may merge to `main`, which "deploys production" (`CLAUDE.md:10-11`), and migrations run by themselves on first use under the server's login (`lib/platform-db.mjs:42-43`). My own session was offered Neon management tools (run SQL, reveal a connection string, reset a role's password); I called none and cannot say whether they reach this project.
Fix. Section 5. In short: the decider for now is the owner through a server route, the acceptance table's INSERT belongs to a login only the deployment holds, and changes to the schema file and that route need the owner's review through GitHub branch protection.

**F2. The key lookup to be copied is unsafe as the basis of identity.**
The design says `work.accept_by_key` "looks the hash up as PS:2158 does".
(a) That function takes the hash, not the key (`command_account_by_key(p_key_hash text)`, now defined at PS:2195-2200; 2158 is the superseded version). The hash is `sha256` of the key (`lib/account-keys.mjs:24`). So the hash is the credential: anyone who can read `account_keys` (the server login, any reader role, a Neon branch, a dump) can accept as any holder without knowing a key.
(b) All nine SECURITY DEFINER functions are declared `set search_path from current` (PS:1850-1892, 2123, 2160, 2197). PostgreSQL searches the temporary schema first for table names unless the path lists it. A caller allowed to make temporary tables could create its own `account_keys` and have the function read it. I did not run this; a ten-line PGlite test would settle it.
Fix. Pass the key as a bound parameter and hash inside the function; write `set search_path = <schemas>, pg_temp` and qualify every table; `revoke temporary on database ... from public`; plant both attacks as tests.

**F3. Slice 1 is not additive, and the migration runner cannot carry it safely.**
The design says: "Purely additive; no existing reader or writer changes."
- "`users.id` and `agents.id` gain a foreign key to" `actor.identities`. Every insert of a user (`lib/platform-store.mjs:127`: `insert into users (display_name) values ($1)`) then fails unless an identity row exists first. That changes every writer of `users` and of delegate `agents`.
- `ensureSchema` runs each statement as its own HTTP call, with no transaction and no lock, the first time any server instance touches the database (PS:2245-2256). A slice that creates schemas, a role, ownership transfers, grants, triggers and backfills can stop half-way, or run twice at once from two instances.
- The login that migrates is the login that serves. "Run the server under an app role that owns nothing" (risk 3) is a deployment change the migration map does not list.
- The bus database has no runner. The new columns on `work_items` and the backfill of bus `agents` into the platform database are hand work with two logins.
- "Useful at once: a bus task that names a unit cannot be closed by its doer" contradicts the design's own row 6.1(1): "B when `finish_work` stops closing rows with a unit". In slice 1 the doer still runs `done`, and the owner's page still reads `work_items.status`.
Fix. Drop the foreign keys from existing tables; soft ids plus a scheduled orphan count. Run migrations at deploy, in one transaction, under a separate login. Say for each slice what is applied by hand to the bus.

**F4. The unit table is decided before the test that would justify it.**
C2 asked for one week: "Build one acceptance table with one constraint ... and attach it, record-only, to two different kinds of work ... If the second kind needs its own states, the claim is false". E3 lists "the one-week test" under "Dropped without saying". The design instead fixes one lifecycle (open, met, dropped) for seven kinds and concedes "two tables until the obligation writers move". Fix: section 7.

## 3. Serious problems

1. **The obligation mirror makes two truths or breaks the gate.** Slice 2 mirrors obligations into units "same id", and compares performer with requester "failing on unknown". Obligation parties are text such as `phase_agent:<step>` and `platform:<what>` (`lib/obligations.mjs:56-58`) that resolve to no identity. Either the mirror trigger raises, aborting a live discharge at the gate, or the unit never becomes met while `obligations.state` says discharged. The design sees the collision (section 8, item 7) and schedules the mirror anyway.
2. **Two leases, no fencing.** The take's lease is "renewed by one extra call from the heartbeat": a second HTTP call to a second database every 30 seconds. If it fails while the bus heartbeat succeeds, the take lapses, another platform agent takes the unit, and the first keeps working. No rule says which lease wins.
3. **The custody detector trusts the party it watches.** K1 looks for "any body id that presented keys of two holders", yet "the body id is what the caller reports".
4. **The rule is per unit, so splitting defeats it.** A decider may hold takes on every sub-unit of the unit it accepts; "a parent with open sub-units can be ready and taken". C2 F7 warned: "They split work into units too small to refuse."
5. **"Every operation writes the acted-for record"** (P10) includes `renew_take`: about 2,900 permanent rows per platform agent per day. Planted fixtures in production are permanent too.
6. **"Bus events gain an append-only trigger" is marked A.** The bus's only behaviour suite deletes its own events, sessions and `agents` rows at the end (`scripts/agent-bus.live-test.mjs:358-365`).
7. **No sizes anywhere.** "NEW 15" is about 24 physical tables (identity events, charter sovereigns, unit events, achievement citations, goal revisions, the "no blockers" table, `watch_looks`), about nine operations each in two variants, and a dozen triggers. C2 F4 ("hides four to nine weeks") is repeated.
8. **C2's objections: partly repaired.** Repaired: gate cards are "Not converted"; act classes are gone; verdict stores are mapped, not merged. Repeated: one machine for every kind (F2), a take table where C2 asked for `due_at` (F3), no estimate (F4), and a fourth design with no table or failing fixture.

## 4. Verified and falsified claims

| Claim in C-schema | Checked at | Result |
|---|---|---|
| One bus role "with read/write on `agent_bus`"; fencing "not by separate database logins" | RM:195, RM:228 | True |
| One limited login for commands | `lib/commands/db.mjs:5-11` | True |
| The database "never knows the actor from the login" | `index.mjs:114-115`; BUS:174-181 (`live_session` trusts any session id passed) | True, and weaker than stated: the actor check is client-side |
| `command_account_by_key` at PS:2158 | PS:2195-2200 | Stale line; substance true |
| Command layer is "one statement per transaction" | `db.mjs:16-18`, `:42` (`transaction(statements)`) | False as worded: several statements in one transaction exist; what is missing is an interactive transaction |
| Obligation table, events, cache by trigger | PS:1108-1193 | True |
| `obligations_discharger_is_not_claimant`; "the claimant cannot discharge it" | PS:1130, PS:1180-1181 | True; text comparison, as the design says |
| Append-only trigger pattern at PS:1079-1086 | same | True; about a dozen table groups have it |
| `run_events` and `evidence_judgments` have no append-only trigger | trigger list, PS:845, PS:913 | True (W9 said `run_events` was append-only; the design is right) |
| `goal_evidence.obligation_id` exists, "read by no code" | PS:1194; search of `lib/`, `scripts/` | True |
| `sweep()` runs only inside the heartbeat | BUS:1219; RM:223 | True for the bus. Incomplete: a schedule already runs every two minutes on the deployment and sweeps obligations (`agents/specification/agent/schedules/phase-watch.ts:57-63`, `:95`; `lib/sentry-options.mjs:23`) |
| CD-055 stopped the purge | `knowledge/decisions/CD-055.md`; CTL:979-980; RM:202 | True. The function (BUS:324) remains and any bus login may call it or delete rows |
| Writer role has plain INSERT on `acted_for_records` | PS:1899 | True |
| Keys are the owner's, "named for" a platform agent; `expires_at` nullable | PS:2140-2156 | True |
| One live session per bus identity; lapsed lease offered again; sovereign is a constant; due sweep has no kind filter | BUS:33, 1092; `lib/authority.mjs:51`; `lib/platform-store.mjs:1898` | True |
| Slice 1 "Purely additive" | `platform-store.mjs:127`; PS:2245-2256 | False (F3) |
| "a bus task that names a unit cannot be closed by its doer" in slice 1 | BUS:1117-1135 unchanged | False (F3) |
| Moving the bus "keeps the platform compute awake and shares the web app's connections" | RM:5: "Neon project `org-brain`, branch `production`, database `agent_bus` (separate from the app's `neondb`...)"; CTL:191-192 | Probably false. Neon runs one Postgres instance per compute and several databases on it, and `agentctl` uses one-shot HTTP queries. Not verified against Neon itself |
| Parity test exists for decisions | PS:2040; `tests/decisions.test.mjs:56` | True. A second, closer pattern: `tests/obligations.test.mjs:306` with a frozen fixture of the old behaviour |

A server route a body cannot bypass exists for two things only: judging goal evidence (`lib/web-goals.mjs:83-85`, the owner's web sign-in) and minting keys. `ob` and `agentctl` have none.

## 5. The security claim

**What must be true for "the doer cannot write the acceptance".**
1. No login a doer's body can obtain has INSERT on the table, owns it, is a member of its owner, or can create or replace a function there. Neon adds a trap: a role made in the Console or API joins `neon_superuser`, which includes `pg_write_all_data` ("as if having `INSERT`, `UPDATE`, and `DELETE` rights on those objects"). The limited logins must have been made with SQL. `db.mjs:55-62` checks UPDATE, DELETE and TRUNCATE in the current schema only: not INSERT, not other schemas, and client-side.
2. The doer cannot obtain the owning login. Neon: "Anyone with access to the project can view a role's password". So Neon project access, the Vercel variables and the right to merge a migration each equal the owner's login.
3. The key check is inside the function, on the key (F2), and no argument names the decider. The design has this.
4. **The doer cannot read the decider's key.** This is where it fails. Two Claude sessions with the same Doppler access are one trust domain; a key per name in one config is a label.

**Real or theatre under today's custody.**

| # | Constraint | Today |
|---|---|---|
| 1 | Decider holds no take; acceptance not by the doer's credential | Theatre between platform agents. Real only against accident |
| 2 | One live take per unit | Real (a declarative index) |
| 3 | Met only by an acceptance citing the revision | The structure is real; who accepted is as weak as 1 |
| 4 | Obligation performer is not requester | Real for phase agents, which hold no database login; a text comparison |
| 5 | No cycle | Real |
| 6 | Achievement needs a non-producer judge | Judge side real (the owner, by server route). Producer side theatre |
| 7 | Basis by arrival | The generated column is real. "Observed" is theatre while the ingest login is on every machine |
| 8 | Licence within grantor's authority | Theatre: the authorizer runs in the caller's process and every key carries the owner's reach |
| 9 | Loadout only narrows | Theatre: a self-reported fingerprint |
| 10 | Baseline moves only after validation | Integrity real when built; "passed" is the writer's word |

**The smallest arrangement that makes (1) real.** The decider is (a) the owner or (b) code on the deployment. It is not a second platform agent until (c) exists.
- One route on the deployment, behind the owner's web sign-in (the pattern of `lib/web-goals.mjs:83`), inserts the acceptance. It reads the doer from the work row itself, never from the caller.
- The table's INSERT is granted to one new login, made with SQL, whose connection string is only a Vercel variable: not in Doppler `platform-defaults`, not on any session's machine.
- Changes to `lib/platform-schema.mjs`, that route and `.github/` need the owner's review (CODEOWNERS and branch protection the sessions' token cannot change). Neon project access and Vercel variables are kept from platform agents' sessions. This narrows CD-054 and CD-066 for three paths; it is the owner's decision.
- The planted test: from a platform agent's body, with every credential it can reach, try to write an acceptance. The owner sees it fail once.
- (c), later: one cloud environment per trust class, each with a Doppler token scoped to its own config (RM:170 already speaks of "every session in that environment"). Then a checking platform agent can be a real decider. For a handful of identities, two PostgreSQL logins are less code than key-authenticated functions.

## 6. The database boundary

Recommendation: **keep the bus where it is. Put only the acceptance record and the key-result link in the platform database, referring to bus rows by stable id (`work_items.id`, bus `agents.id`). Split the bus login in place. Do not plan slice 5.**

- The design says: "the security requirement does not depend on where the bus lives". Then the move buys foreign keys and in-transaction emits, and costs a cutover of twelve tables, about forty functions and every connection string.
- If RM:5 means what it says, both databases already share one Neon compute. Neon roles "belong to a branch", so `agent_bus_app` already exists beside the authority records; whether it may connect to `neondb` is worth one read-only check now.
- Cutover risks not in the design: GitHub Actions keep firing and do not retry; heartbeats fail, sessions go "lost" after 15 minutes and their work is parked after three attempts (BUS:1148-1154); `bigserial` ids and `delivery_id` de-duplication must carry over; the ingest job takes `agentctl` from `main` on every run while live sessions hold older copies.
- Fourteen direct SQL writes in `agentctl` (CTL:1010, 1307, 1405, 1517 and others) must become functions before "EXECUTE on the `*_as` functions only" is possible. That work is useful in place and needs no move.
- The server already reads and writes the bus over `AGENT_BUS_DATABASE_URL` (`lib/agent-bus-notify.mjs:92`, `lib/web-platform-agents.mjs:131`). The join in the server exists.
- A Neon branch copies every database of the branch at once, so the orphan check and any rehearsal can run there.

What would change this: orphaned soft references in a month of the scheduled check; an incident traced to two leases; a rule that must hold in one transaction across a bus claim and a platform record.

## 7. The minimum first slice

**Week one: one table, record-only, no new schema.**

```sql
create table acceptances (
  id uuid primary key default gen_random_uuid(),
  seq bigint generated always as identity unique,
  org_id uuid not null references organizations(id),
  subject_kind text not null check (subject_kind in ('bus_work_item','obligation')),
  subject_ref text not null,
  attempt integer not null default 1,
  doer_ref text not null,          -- read by the server from the subject row
  criterion text not null,         -- 'not stated' is allowed, and counted
  hand_back text not null,         -- the doer's result as the server read it
  evidence_where text,
  outcome text not null check (outcome in ('accepted','refused')),
  reason text,
  decider_user_id uuid not null references users(id),
  decider_ref text not null,
  occurred_at timestamptz not null,
  recorded_at timestamptz not null default clock_timestamp(),
  unique (subject_kind, subject_ref, attempt),
  check (decider_ref <> doer_ref),
  check (outcome = 'accepted' or coalesce(btrim(reason), '') <> ''));
```

With the append-only triggers of PS:1079-1086 and the route of section 5. One constraint is real from the first day; nothing reads the table to block anything.

**Stage 1: one more table.** `key_result_work (id, org_id, goal_key, position, subject_kind, subject_ref, criterion, decider_user_id, linked_by_ref, recorded_at, ended_at, end_reason)`, a foreign key to `goal_evidence (goal_key, position)` without cascade, and `unique (subject_kind, subject_ref) where ended_at is null`. It declares criterion and decider before the work and gives each key result its list of work.

**Enforced later, in place on the bus:** a status `handed_back`; `finish_work` refuses `done` for kind `task`; an `accept_work` function granted to a second bus login held only by the server.

Stages 0 to 2 need no registry, body, binding, take, hand-back, unit, revision, edge, charter or licence: the bus work item already holds the take, the lease and the result.

| Later table | Evidence that justifies it |
|---|---|
| Unit of work | The second kind needed states the first did not; or more than about one in ten accepted things had no row to attach to; or one piece of work had several bus rows |
| Criterion revision | Criteria changed after work began, counted from ended link rows |
| Take, hand-back | The bus claim could not say something the acceptance needed, with cases |
| Actor registry | A second kind of decider exists |
| Achievement | Stage 5; one row |
| Edges, gaps, dispositions, charters, licences | Not for this goal (E3) |

## 8. Concurrency and derived state

Sound: the partial unique index for one live take; ending a lapsed lease inside `take`; the advisory lock for the cycle check.

Hand-wavy:
1. **The lock is in the functions; the rules are in the triggers.** "Every operation function begins with `select 1 from work.units ... for update`", while "triggers repeat the identity checks so they bind the table owner too". A trigger that reads other rows cannot see uncommitted ones: a take by X and a revision naming X as decider, inserted concurrently outside the functions, both pass. Take the unit lock in a BEFORE trigger on every act table.
2. **`recorded_at` is not commit order.** "Every ordering rule reads `recorded_at`, so nothing can be backdated." It is stamped when the statement runs; the row becomes visible at commit. Constraint 6's "strictly later than the newest linked evidence" can pass while newer evidence waits uncommitted. Lock the goal row in every write of evidence, judgment and achievement, and order by a sequence taken under that lock.
3. **Constraint 3 cannot be written as stated.** The events trigger "refuses `met` for kind `work` without `foreign key`"; a foreign key is not conditional and a CHECK cannot read `units.kind`. Pin the kind into the event row by composite key. Add `unique (hand_back_id)` on acceptances and an idempotency key: a retried HTTP call can answer twice.
4. **The achievement trigger reads many key results with no lock.** Same fix as 2.
5. **The copied projection reads without a lock** (PS:1168) and its guard is `pg_trigger_depth() > 1` (PS:1155), which any trigger satisfies. Two concurrent closing events both see "open".
6. **The cycle check** does not say whether it runs when an edge is proposed or confirmed. Run it at both.
7. **Lease across two databases** (section 3, item 2). Put a fencing number on the take, or do not lease it separately in the first slices.

## 9. Build or buy

| Item | Verdict | Under-counted cost, or the hosted feature that beats building |
|---|---|---|
| Workflow and trigger engine (Windmill) | Do not install. Not a reflex | Reversal of "the sweep needs a scheduler": it is already bought. `defineSchedule` runs every two minutes with a Sentry monitor for a missed run. The bus sweep is one more block there. Neon's pg_cron exists but "Jobs only run when the compute is active", installs in one database per compute, and `cron.schedule_in_database()` "is currently not supported in Neon" |
| Paperclip | Do not install | The owner's decision inbox is real unbuilt work (E3: no stage builds it). Extend the existing "Waiting on you" page |
| Fortémi | Do not install (licence) | pgvector is in Neon's extension list; `tsvector` is built in. The real cost is embedding upkeep and measuring retrieval. Defer |
| mcp-roles | Do not install | Per-environment credentials in the cloud environments are the hosted feature that makes custody real. Use that; build no loadout table |
| Infinitary | Borrow only | None found |
| Identity in the database | **Reversal** | Two PostgreSQL logins and GitHub branch protection beat hand-built key-authenticated functions |
| "The sweep ran" invariant | Do not build | The Sentry monitor already does it |

## 10. What is missing

- **Observability of the schema.** No scheduled check that a cache equals its events, that a mirror agrees with its source, that soft references resolve, or how many rows read `unknown`.
- **Constraint tests.** No planted violation for any of the ten. The harness exists (`tests/ob-harness.mjs` with roles; `scripts/ob-refusal-check.mjs` repeats refusal scenarios). PGlite has one connection, so races need a Neon branch with two real connections.
- **Volume and retention.** Bus events are kept for ever (CD-055); the new append-only tables have no policy either.
- **Organisation scoping.** The functions must derive the organisation from the key holder, never take it as an argument. No row-level security is proposed, and SELECT on the new tables is not specified.
- **Rename cost.** `claimed` and `done` stay as status values in constraints and thirteen functions, and as `agentctl` verbs in every platform agent's instructions. "Take" is an ordinary verb in about 180 files, so no lint can police it. `obligations.claimant` keeps a third meaning of the word the merge retired.
- **Name collisions.** `agents` and `agent_sessions` in both databases; `start_run` on the bus (BUS:381) and in the design; four tables named for evidence; schema `actor` beside columns `actor` and `actor_kind`; `identities` beside `external_identities`; "body" beside HTTP bodies.
- **Backfill rule.** How an identity created by `agentctl join` (CTL:1010) reaches the registry is not said.

## 11. What I did not read

- No database, role, grant or secret. Whether the limited logins were made with SQL, whether temporary tables are allowed, which Neon branch holds which database, and what the Neon tools offered to my session can reach: unknown.
- BUS: the handoff functions and `agent_status`. PS: migrations before 030 except by line. EXP: lines cited only.
- `lib/authority.mjs` beyond lines 45-56; `lib/phase-watch.mjs`; `org-brain-ui`; the tests' bodies except their headers.
- `notes/E1`, `E3` (summary only), B1 to B4, W1 to W8 (summaries only), `foundation/REPORT.md`, the briefs, and the three artifact links.
- Neon documentation beyond the roles and pg_cron pages; Vercel and Doppler beyond the repository's own files.
- The temporary-schema weakness in F2 comes from PostgreSQL's documented behaviour, not from a run.
