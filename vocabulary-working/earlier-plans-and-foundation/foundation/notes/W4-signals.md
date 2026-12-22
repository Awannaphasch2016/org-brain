# W4-signals: Triagepipeline and Windmill, read for a signal layer

Reader notes, 21 Dec 2026. Read-only research. Nothing was run, installed or changed in either third-party repository or in `/home/user/org-brain`.

Sources:

- Triagepipeline: `/tmp/claude-0/s/394193438995/scratchpad/src2/dl-triagepipeline/repo`, commit `4b7f148` (9 Nov 2026). Paths below are relative to it, prefixed `TP:`.
- Windmill: `/tmp/claude-0/s/394193438995/scratchpad/src2/dl-windmill/repo`, commit `ab8606f`, version `1.828.0`, a fork of windmill-labs/windmill. Prefixed `WM:`.
- The designer's platform: `/home/user/org-brain` (`.claude/worktrees/` ignored). Prefixed `OB:`.

What I did not read is listed at the end. Line numbers are from the files as cloned; where I write "about", the number is within a few lines.

---

## Part A. Triagepipeline

### A1. What it triages and why

`TP:README.md:3`: "A small, tested pipeline that turns public crash reports of automated vehicles into triage tickets, built one step at a time." The source is two CSV files that the US regulator NHTSA republishes (`TP:scripts/fetch.sh:17-19`). The README counts "3,450 reports ... 164 columns; the pipeline reads 13 of them" (`TP:README.md:53`).

It is a batch pipeline. It contains **no language model, no notification channel and no scheduler**. I searched every file for model, Slack, email, notify, schedule and cron: the only hit is a comment, "0 or 1 becomes the exit code that && and a scheduler read" (`TP:scripts/check_data.py:133`). So the brief's heading "deterministic validation before any model is asked" describes a design intent that this repository does not complete: everything in it is deterministic, and the consumer of the tickets is not in the repository.

### A2. Stages in order

From the table at `TP:README.md:23-30`:

1. `scripts/fetch.sh`: download, compare fingerprints, write `status.txt` (`changed` or `unchanged`).
2. `scripts/check_data.py` with `config/known_values.json`: five checks; write `check.txt` (`ok` or `failed`) and `new_values.csv`.
3. `scripts/upload.sh` and `notebooks/load_reports.py`: copy to Databricks, MERGE into `workspace.triage.reports`, one row per report.
4. `notebooks/build_tickets.py`: permanent key `DAT-n`, severity S0 to S3, exact-copy pointer, MERGE into `workspace.triage.tickets`.
5. `scripts/find_duplicates.py` and `notebooks/link_crashes.py`: link tickets of the same crash; write `links` and `crashes`.
6. `scripts/spikes.py` and `notebooks/spike_report.py`: statistical spike detection; write `spikes`.

Each stage hands the next one a one-word verdict or a table, and each later stage refuses to run on a bad verdict: `upload.sh:14` is `grep -qx ok "$DATA_DIR/check.txt" || { echo "check.txt is not ok: nothing uploaded" >&2; exit 1; }`.

### A3. Change detection

There are four separate baselines, one per layer. This is the most reusable part of the project.

- **Whole source, by hash.** `fetch.sh:39-53` computes `sha256sum` of the download and compares it with the sidecar file `<file>.sha256` from the last run. Equal: "the same file as last time: drop the copy". Different: rename into place and rewrite the sidecar. Two safety details: the download goes to `.part` first ("a broken download never replaces a good file", line 29), and a failed download exits 22 and "writes nothing" (line 10), so a failure never moves the baseline.
- **Row count, as a monotonic invariant.** `check_data.py:67-72` compares the row count with `data/<file>.rows` from "the last good run (NHTSA only adds reports)". The count is saved "only when every check passed, so a bad file never becomes the new normal" (`check_data.py:16-17`, written at 125-126).
- **Each record, by row hash.** `load_reports.py:38`: `F.expr("sha2(to_json(struct(*)), 256)").alias("row_hash"), # a change anywhere in the row changes the hash`. The MERGE at 66-70 is `WHEN MATCHED AND t.row_hash <> s.row_hash THEN UPDATE SET *` / `WHEN NOT MATCHED THEN INSERT *`. An unchanged report "is **left alone**, so running this twice changes nothing" (line 8).
- **A cursor over the change feed.** The reports table has `delta.enableChangeDataFeed = true` (`load_reports.py:60`). `build_tickets.py:47-49` reads the table's newest version, reads its own bookmark from `workspace.triage.pipeline_state (step STRING, last_version BIGINT)`, and starts at `done + 1`. It keeps only `insert` and `update_postimage` rows, and if "a report changed twice since the last run: keep its latest state" (lines 54-58). The bookmark is written last: "IMPORTANT: keep this the last write. If a cell above fails, the bookmark stays where it was, so the next run handles the same changes again; the MERGEs make that safe." (`build_tickets.py:167-169`).

### A4. Identity resolution

Four levels, from certain to uncertain.

1. **Same report**: the source's own id. `Report ID` is the key; a new `Report Version` is "a normal update; the same ID AND version twice is not" (`check_data.py:62`). Only the newest version is kept (`load_reports.py:42-47`).
2. **A permanent local key**: `ticket_keys (report_id, key_n)`, assigned once and "only ever added, never changed" (`build_tickets.py:84`). The local key outlives changes in the source.
3. **Exact copy**: a signature made of the normalised story (an update note stripped, lower case, letters and digits only), month, city and minute; stories under 100 characters never match ("short or redacted stories never match", `build_tickets.py:119-127`). The earlier report stays and the later one gets `copy_of` (133-138).
4. **Same crash, different reports** (`link_crashes.py:5-8` and the SQL at 47-68):
   - the regulator's own `Same Incident ID`: "same crash, linked by the rule";
   - else a similar story (TF-IDF cosine at or above 0.9, only compared inside the same month and city) **and the same minute**: `same crash`;
   - a similar story "1 to 10 minutes apart, or with no time": `to check` by a person;
   - "more than 10 minutes apart": `different` ("the same wording reused for another crash").

   `find_duplicates.py:31-34` first removes form letters: "A crash is filed a few times at most; a text that looks like many others anywhere in the table is a template a company pastes into every report."

   Groups are then joined with a union-find, the crash "named by its lowest DAT key" (`link_crashes.py:93-116`).

### A5. Deterministic validation

`check_data.py:7-15` lists five checks: needed columns present; every row has a Report ID; no repeated (id, version); "not fewer rows than the last good run"; and the columns the severity rule reads hold only known values. Checks 1 to 4 are hard: "A bad file stops the run". Check 5 is soft: "a new value never does".

Every notebook also ends with invariants written as `assert_true`, with the comment "Checks: if one fails, the cell stops with the message and the run counts as failed". Examples: `'a report has two tickets'`, `'a pending ticket is S0'` (`build_tickets.py:182-187`); `'a link has an unknown status'` (`link_crashes.py:128`); `'a flag on fewer than 3 rows'` (`spike_report.py:50`). The closed sets are enforced after the fact as well as at the input.

### A6. Incremental processing

Skipped on a re-run: the whole of step 2 when `status.txt` says `unchanged` ("no new data: nothing to check", `check_data.py:96-98`, and "check.txt keeps the answer from when these files arrived"); unchanged rows in the MERGE; every report with no new change-feed row; the whole of step 4 when nothing is new and nothing waits (`dbutils.notebook.exit(...)`, `build_tickets.py:65-66`).

One deliberate exception: "a ticket still waiting for a person is built again every run, so a value added to the list fixes it on the next run" (`build_tickets.py:62-64`). Pending items are re-evaluated on the pipeline's own clock, so the human's answer needs no callback.

Steps 5 and 6 are not incremental: `crashes` and `spikes` are "rebuilt every run" (`link_crashes.py:116`, `spike_report.py:37`).

### A7. Signal qualification

A raw change becomes something worth attention through four filters:

- **A closed list of values**: `config/known_values.json` (four columns, 41 values). A value outside it is not an error and not a pass.
- **A severity rule** as one SQL CASE (`build_tickets.py:91-99`), with "unknown is never S0".
- **De-duplication before counting**: exact copies are "counted apart, not as tickets" (`build_tickets.py:192`), and the spike report is run twice, "once counting tickets and once counting crashes"; "a spike that shows only when counting tickets came from the same crash filed twice" (`spike_report.py:5-10`).
- **Noise removal**: short or redacted texts, and form letters, never produce a pair.

Dropped: unchanged files, unchanged rows, older versions of a report, 151 of 164 columns, form letters, short stories, flags on fewer than 3 rows, and the first 12 months (no baseline yet: "the first `window` months have no normal yet", `spikes.py:59`).

### A8. Statistical evaluation

`spikes.py:36-65`. For each month and each value of one column it compares the value's share of that month with its share in the 12 months before (a p-chart). A spike is `share > normal + 3 * sqrt(normal * (1 - normal)) / sqrt(n)` with at least 3 rows. Each flag carries a Wilson 95% range (`wilson`, lines 22-27).

The thresholds come with their reasons, stated as a false-alarm budget (`README.md:35-38`, repeated at `spikes.py:39-45`):

- "it lands above normal + 3 standard errors only 1 time in 741 ... about 58 checks a year, so about 0.08 false alarms a year (2 sigmas: 1.3 a year)."
- "a value expected 0.5 times a month reaches 2 by chance 9% of the time, but 3 only 1.4% ... A single report is never ignored: step 2 lists every new value and step 4 gives every ticket its own severity."
- "Shares, not counts: NHTSA gives no miles driven, so a growing fleet alone must never flag."

The code also states its own limits: "Assumes independent crashes and a stable 12-month normal; rough when n * normal < 5 (hence min_reports), misses slow drifts, and flags only rises." (`spikes.py:52-53`).

**How unknown is handled.** The earlier reader's sentence is confirmed, in three places:

- A new value in a severity column: `PENDING` is true, and `SAFE_SEVERITY = CASE WHEN {PENDING} THEN greatest({SEVERITY}, 1) ELSE {SEVERITY} END  # IMPORTANT: pending is never S0` (`build_tickets.py:114-115`), with the invariant `pending_never_s0` at line 186.
- A missing injury value: `injury = 'Unknown' OR injury IS NULL THEN 1    -- unknown is never S0` (line 95).
- A value never seen in the window: "is not a spike but a new value: often a form change ... so a person checks it first" (`spikes.py:9-10`; status `new value`, line 60).

So unknown has three properties: a floor (never the lowest severity), a flag (`severity_pending`), and re-evaluation every run until a person closes it.

### A9. Human escalation

- **When**: a value outside the closed list; a pair in the uncertain band (1 to 10 minutes apart, or no time); a `new value` in the spike table.
- **With what evidence**: `new_values.csv` holds "one row per new value", with the row count and "3 example reports ... 3 reports, not 3 versions of one" (`check_data.py:74-83`, 117-118). The notebook review list is "one row per value a person has not checked yet, however many tickets carry it" (`build_tickets.py:204-215`). Links carry the rule name and the similarity.
- **How the answer returns**: by a change to data, never by a callback. A person adds the value to `config/known_values.json`, and "the next run recomputes it" (`build_tickets.py:7-8`). For links, "A triager's decision (`decided_by = 'person'`) is never overwritten" (`link_crashes.py:11`); the MERGE at 82-89 updates and deletes only rows where `decided_by = 'rule'`.

A gap: nothing in the repository writes `decided_by = 'person'`. The column is honoured but no tool sets it. And nothing tells the person that a review list is non-empty: the list is printed, not sent.

### A10. General mechanisms and domain specifics

Domain-specific: the severity CASE, the 13 columns, the 10-minute band, month-and-city blocking, the "On <Month>" story prefix rule, Databricks and Delta.

General mechanisms, stated as patterns:

| Pattern | Input | Output |
|---|---|---|
| **Fingerprint watch** | a fetched artefact, the stored fingerprint of the last accepted one | `changed` or `unchanged`; the baseline moves only on a complete fetch |
| **Baseline moves only after validation** | a candidate, a set of hard checks, the last good measurements | `ok` or `failed`; measurements saved only on `ok` |
| **Row hash and idempotent merge** | a keyed record set, the stored hash per key | inserts and updates only for real differences; a second run changes nothing |
| **Consumer bookmark, written last** | a change feed, a per-consumer cursor | the changes since the cursor, collapsed to the latest state per key; cursor advanced after all writes |
| **Closed list with unknown as pending** | a value, a reviewed list | known: normal rule. Unknown: a floor, a pending flag, one review row with examples, re-evaluated every run |
| **Tiered identity** | two records | `same` (source id or exact signature), `to check` (similar, uncertain band), `different` |
| **Sticky human decision** | a rule's verdict, an existing human verdict | the human verdict wins; the rule may only rewrite its own rows |
| **Budgeted statistical gate** | a count per period and kind, a trailing window | `spike`, `new value` or nothing, with an interval and a stated false-alarm rate |
| **Count by resolved identity** | the same events counted raw and de-duplicated | a flag that appears only in the raw count is marked as an artefact of duplication |
| **Run-ending invariants** | the written tables | the run fails loudly if a closed set or a uniqueness rule is broken |

---

## Part B. Windmill

### B1. What it is

`WM:README.md`: "Open-source developer platform for internal code: APIs, background jobs, workflows and UIs. Self-hostable alternative to Retool, Pipedream, Superblocks and a simplified Temporal". Stack: "Postgres ... Backend: Rust - stateless API servers and workers pulling jobs from a Postgres queue ... Frontend: Svelte 5 ... Sandboxing: nsjail".

### B2. Every way a script or flow can be started

The closed list is in code. `WM:backend/windmill-types/src/jobs.rs:27-52` (`JobTriggerKind`): Webhook, Http, Websocket, Kafka, Email, Nats, Mqtt, Amqp, Sqs, Postgres, Schedule, Gcp, Azure, Nextcloud, Google, Github, CiTest, Asset, Freshness. The front end adds `poll` and `cli` (`WM:frontend/src/lib/components/triggers/utils.ts:73-93`). Plus a run from the UI, the API, a parent flow, or the `wmill` client.

| Kind | Coupled or uncoupled | In the open-source build? |
|---|---|---|
| Webhook (`/jobs/run/p/...`, `/jobs/run_wait_result/p/{*script_path}`, `WM:backend/windmill-api/src/jobs.rs:202`) | coupled | yes |
| HTTP route (custom path; auth by signature, basic auth, API key, Windmill token or a custom script: `WM:backend/windmill-trigger-http/src/lib.rs:107-112`, `http_trigger_auth.rs:639-643`) | coupled | yes |
| Native triggers: GitHub, Nextcloud, Google (Windmill registers a webhook at the service: `WM:backend/windmill-native-triggers/src/github/external.rs:44-71`) | coupled, with a background `sync_all_triggers` (`sync.rs:56`) as a reconciler | yes (`native_trigger`) |
| WebSocket, MQTT, AMQP | coupled: a long-lived listener the emitter pushes to | yes |
| Postgres (logical replication) | coupled | yes (`postgres_trigger`) |
| Kafka, NATS, SQS, GCP Pub/Sub, Azure | coupled (stream or queue subscription) | **no: enterprise only** |
| Email | coupled | not in a pure AGPL build; present in the Community Edition image |
| Schedule (cron, 6 fields with seconds: `WM:system_prompts/auto-generated/skills/schedules/SKILL.md:18-31`) | uncoupled | yes |
| Scheduled poll (a "trigger step") | uncoupled | yes |
| Asset ("a run dispatched because an upstream pipeline script wrote an asset this runnable subscribes to") | coupled, internal | yes |
| Freshness ("pushed by the pipeline freshness watchdog (EE) because the script's `// freshness` window elapsed without a successful run") | uncoupled, a deadline tripwire | enterprise |
| CLI, UI, API, parent flow | direct | yes |

Evidence for the enterprise split: `WM:backend/windmill-api/src/triggers/mod.rs:1-22` gates azure, gcp, kafka, nats and sqs on `all(feature = "...", feature = "enterprise", feature = "private")`. The crates for those five hold only stubs (`listener_oss.rs`, `handler_oss.rs`): `get_consumer` returns `Ok(None)` (`WM:backend/windmill-trigger-kafka/src/listener_oss.rs:55-63`). The email stub returns "Email triggers are not available in open source version" (`WM:backend/windmill-trigger-email/src/handler_oss.rs:62-64`). `WM:backend/Cargo.toml:195-206` defines `oss_core` with "http_trigger ... postgres_trigger, mqtt_trigger, amqp_trigger, websocket, smtp, native_trigger", `ce_core = ["oss_core", "private", "operator"]`, and `ee_core` with "kafka, sqs_trigger, nats, gcp_trigger, azure_trigger". `WM:docs/enterprise.md:5-7`: enterprise files are `*_ee.rs`, live in `windmill-ee-private`, and "are gitignored in the main windmill repo".

Every trigger has a three-state mode, `enabled | disabled | suspended` (`WM:backend/windmill-trigger/src/types.rs:270-274`). Suspended "still keeps the listener attached — it just stops auto-running queued jobs" (`WM:backend/windmill-trigger/src/handler.rs:1124-1127`): occurrences are still captured while the reaction is held.

Per-message filters exist for stream triggers: a key or dotted path equal to a value, grouped by `any_of`, `all_of`, `none_of` (`WM:backend/windmill-trigger/src/filter.rs:8-40`). They test one message at a time. I found no rule that folds several events into one.

### B3. How a polling trigger keeps its baseline

In user code, through a state resource. `WM:README.md` example: `const lastTimeRun = await wmill.getState(); ... await wmill.setState(Date.now());`. `setState` writes a resource of type `state` at `getStatePath()`, which reads `WM_STATE_PATH_NEW` or `WM_STATE_PATH` (`WM:typescript-client/client.ts:619-680`). The variable is described as "State resource path unique to a script and its trigger" (`WM:backend/windmill-common/src/variables.rs:567-571`). So the baseline is keyed by (script, trigger): the same script on two schedules has two baselines.

The polling convention is named in Windmill's own glossary, `WM:CONTEXT.md`: "**Trigger step**: The first step of a polling flow. It runs on a schedule and returns the items found since its last run; an empty return means there is nothing to process and the flow stops early, marked skipped rather than failed." The predicate is `'!result || (Array.isArray(result) && result.length == 0)'` (`WM:frontend/src/lib/components/flows/flowStepSettings.ts:328`). The UI text: "Under the hood, it is a script triggered by a schedule, and returning a list of the changed states so we can iterate over them." (`ScheduledPollPanel.svelte`).

Windmill supplies the slot for the baseline and the "nothing new is not a failure" rule. It does not compute the difference: the script author does.

### B4. Postgres change triggers

Logical replication, confirmed. `WM:backend/windmill-trigger-postgres/src/lib.rs:461-463` runs `pg_create_logical_replication_slot($1, 'pgoutput')` and line 515 builds `CREATE PUBLICATION`. The listener opens a stream with `"proto_version" '2', "publication_names"` (`listener.rs:91`). `handler.rs:1171-1177` checks `SHOW wal_level` is `logical`. Insert, update and delete become a job argument with `schema_name, table_name, transaction_type, old_row, row` (`listener.rs` about 585-595).

The baseline is held by the source database: the slot's confirmed position. The listener reports its highest received position every 10 seconds, because "Without periodic updates the slot's LSNs stay frozen and WAL grows unbounded" (`listener.rs:329-333`). A slot that the source invalidated cannot be recovered: "Changes since the invalidation cannot be replayed" (`listener.rs:211`). One listener per trigger is kept by a lease: a row is claimable when `last_server_ping IS NULL OR last_server_ping < now() - interval '15 seconds'` (`WM:backend/windmill-trigger/src/listener.rs:82`), and the holder pings every 5 seconds (line 196).

### B5. Flows

From `WM:openflow.openapi.yaml`: steps (`FlowModule`, 283) with `ForloopFlow` (865), `WhileloopFlow` (898), `BranchOne` (927), `BranchAll` (965), and `AiAgent` (1086). A flow has a `failure_module` and a `preprocessor_module` (57-60). Per step: `retry` (constant or exponential with `random_factor`, and `retry_if`, 132-166), `stop_after_if`, `skip_if`, `sleep`, `timeout`, `cache_ttl`, `continue_on_error`, `suspend`, and debounce. Flow-level `debounce_delay_s`, `debounce_key` and `debounce_args_to_accumulate` (78-94) are the one place where several triggering events are folded into one run.

**Human approval** (`suspend`, 333-372): `required_events` ("Number of approvals required before continuing"), `timeout`, `resume_form` (a JSON Schema for the answer), `user_auth_required`, `user_groups_required`, `self_approval_disabled` ("the user who started the flow cannot approve"), `continue_on_disapprove_timeout`.

How it pauses: the flow job stays in the queue with `suspend` and `suspend_until` set, and workers pull it again only when `(CASE WHEN suspend <= 0 THEN '-infinity'::timestamptz ELSE suspend_until END) <= now()` (`WM:backend/windmill-common/src/worker.rs` about 833-846). How it resumes: a signed URL, `{base_url}/api/w/{w_id}/jobs_u/{op}/{job_id}/{resume_id}/{signature}{approver}`, where the signature is an HMAC-SHA256 over the job id, the resume id and the approver (`WM:backend/windmill-api/src/jobs.rs:6360-6386`). Each approval is a row in `resume_job`. There is a Slack and Teams approval path (`WM:backend/windmill-api/src/slack_approvals.rs`).

### B6. Schedules

A schedule has no timer of its own: it is a chain of queued jobs. "Every path that completes a scheduled job pushes the next occurrence in the same transaction ... so an enabled schedule always has a queued occurrence". Because "A run that dies through an abnormal path can skip that push", a monitor finds "Enabled schedules with no occurrence in the queue" and re-arms them (`WM:backend/windmill-queue/src/schedule.rs` about 749-760). The re-arm rule: "Only ever starts a schedule, never stops one: re-arming something that did not need it costs one extra run, whereas wrongly disabling one is the silent permanent stoppage this whole mechanism exists to prevent." (about 790-796).

Schedule fields (the SELECT at `schedule.rs:811`): `on_failure, on_failure_times, on_failure_exact, on_recovery, on_recovery_times, on_success, retry, no_flow_overlap, paused_until, dynamic_skip`. `on_failure_times` and `on_recovery_times` are small built-in tripwires: a handler fires after N failures in a row, and another when it recovers.

### B7. Queue and workers

One Postgres table, `v2_job_queue`. Workers pull with `WHERE running = false AND tag IN (...) AND scheduled_for <= now() ORDER BY priority DESC NULLS LAST, scheduled_for FOR UPDATE SKIP LOCKED LIMIT 1` (`worker.rs` about 859-868). Routing is by tag and worker group. Workers poll: `SLEEP_QUEUE | 50 | The number of ms to sleep in between the last check for new jobs in the DB` (`WM:README.md`, environment table). Zombie jobs are detected by missed pings and restarted (`ZOMBIE_JOB_TIMEOUT 30`, `RESTART_ZOMBIE_JOBS true`).

### B8. Permissions, workspaces and secrets

Workspaces isolate everything. Every trigger and schedule row carries `workspace_id, path, edited_by, permissioned_as, extra_perms` (`WM:backend/windmill-trigger/src/types.rs:37-48`): a job started by a trigger runs as the identity stored in `permissioned_as`. Paths start with `u/<user>/` or `f/<folder>/`. Secrets: "One encryption key per workspace for credentials stored in Windmill's K/V store" (`WM:README.md`, Security).

### B9. Licence

`WM:LICENSE`, quoted exactly:

- "Source code in this repository is variously licensed under the Apache License Version 2.0 (see file ./LICENSE-APACHE), or the AGPLv3 License (see file ./LICENSE-AGPL) and a proprietary license for certain enterprise features."
- "The files under backend/ are AGPLv3 Licensed, except any snippets of code under the compile flag "enterprise". Those snippets and files are under a proprietary and commercial license. ... Private and public forks MUST not include any of the above proprietary and commercial code. The files under python-client/ deno-client/ go-client/ powershell-client/ are Apache 2.0 Licensed. The openapi files, including the OpenFlow spec is Apache 2.0 Licensed."
- "The binary compilable from source code in this repository without the "enterprise" feature flag is open-source under the AGPLv3 License terms and conditions."
- "The "Community Edition" of Windmill available in the docker images ... contains the files under the AGPLv3 and Apache 2 sources but also includes proprietary and non-public code and features which are not open source and under the following terms: Windmill Labs, Inc. grants a right to use all the features of the "Community Edition" for free without restrictions other than the limits and quotas set in the software and a right to distribute the community edition as is but not to sell, resell, serve as a managed service, modify or wrap under any form without an explicit agreement."

`WM:README.md` (License): "To ... build a feature on top of "Windmill Community Edition" that you sell commercially or embed in a distributable product or binary, you must get a commercial license." and "To use Windmill "Community Edition" as is internally in your organization, or to use its APIs as is, you do NOT need a commercial license."

So: AGPLv3 for the source built without the enterprise flag; the ready-made Community Edition image is not purely open source and carries a no-resale, no-managed-service, no-wrapping term. A small error in the repository: `WM:NOTICE` points to a file "LICENSE-ALPH", which does not exist (the file is `LICENSE-AGPL`).

### B10. Self-hosting

`WM:docker-compose.yml`: `db` (postgres:18, `shm_size: 1g`, line 22), `windmill_server` (1 replica), `windmill_worker` (3 replicas, memory limit 2048M each, lines 65-72), `windmill_worker_native` (1 replica, 2048M), an optional indexer, `windmill_extra`, and `caddy`. README: "Rule of thumb: 1 worker per 1vCPU and 1-2 GB RAM" and an external database is allowed ("AWS RDS, GCP Cloud SQL, Azure, Neon"). The smallest form is `MODE=standalone` (server and worker in one process) with Postgres. All of it is always-on.

### B11. Triggers as code

Files in a Git-synced folder: `{path}.{trigger_type}_trigger.yaml`, for example `f/sync/postgres_cdc.postgres_trigger.yaml`, and `{path}.schedule.yaml`, pushed with `wmill sync push` and pulled with `wmill sync pull` (`WM:system_prompts/auto-generated/skills/triggers/SKILL.md:10-18`, `schedules/SKILL.md:10-16`). There is a REST API (`WM:backend/openapi-*.yaml`) and a CLI (`WM:cli/src/commands/trigger/trigger.ts`). `WM:docs/fork-triggers.md` adds a rule worth noting: in a forked workspace triggers are "always cloned, always disabled", because "Two listeners sharing the same identifier compete for events", and "A trigger's `mode` ... belongs to the parent workspace."

---

## Part C. Comparison and judgement

### C1 and C2. The designer's terms, the two projects, and his platform

| Term | Windmill | Triagepipeline | Org Brain today (path) |
|---|---|---|---|
| **Occurrence** | an HTTP request, a WAL change, a broker message, a cron tick | NHTSA republishes a file; a company files or updates a report | a GitHub issue or comment; a Slack message; a step run that goes quiet |
| **Watch** (baseline, surfaces the difference) | a trigger step with a state resource per (script, trigger); for Postgres, the replication slot's position | four baselines: `.sha256`, `.rows`, `row_hash`, `pipeline_state.last_version` | no general watch. Separate ones inside one cron: `OB:agents/specification/agent/schedules/phase-watch.ts` calls `runPhaseWatch`, `watchDesignRuns`, `watchStepRuns`, `sweepObligations`, `reconcileSandboxes`. Baselines live in each module's own tables |
| **Coupled observer** | webhook, HTTP route, native webhook, stream listeners, Postgres | none | `OB:.github/workflows/agent-bus-ingest.yml` (on `issues` and `issue_comment`) calling `agentctl.mjs ingest-github` (`OB:scripts/agentctl.mjs:969-981`); Slack inbound (`OB:agents/specification/agent/channels/slack.ts`) |
| **Uncoupled observer** (kept as an audit) | schedule; scheduled poll; the monitor that finds unarmed schedules; native-trigger sync | everything (a poll of a public file) | phase-watch, `*/2 * * * *` (`OB:lib/sentry-options.mjs:21-24`); `sweep()` "runs inside every heartbeat and can be called on a schedule" (`OB:docs/agent-bus/schema.sql:438-442`); a Sentry cron monitor on phase-watch itself (`phase-watch.ts:59-61`) |
| **Event** (record, closed budgeted kinds) | no domain vocabulary. The payload passes through as job arguments. The closed set is of transports (`JobTriggerKind`) | closed sets for values (`known_values.json`), link status, spike status, `ok/failed`, `changed/unchanged` | `events` table (`schema.sql:51-68`): `delivery_id UNIQUE`, `source`, `kind`, `action`, `labels`. `kind` and `action` are free text. `run_events` (`OB:lib/obs.mjs`) has `kind` as free text up to 50 characters. Closed sets exist for statuses in `OB:lib/vocabulary.mjs`, each with `unknown`, but none for event kinds |
| **Rule** (folds events into a notification) | per-message filters; debounce with accumulated arguments; `on_failure_times` | `spikes.py` (a window folded into a flag); the link CASE | routing only: `ingest_event` matches source, repo, label and `event_kinds` (`schema.sql:1359-1392`); `deliver()` gives "one work item per agent, however it was chosen" (about 866-880); CD-079 de-duplication (1352-1358). No fold over several events |
| **Tripwire** (condition with a pre-decided route) | `on_failure` and `on_recovery` handlers; trigger `error_handler_path` and `retry`; flow `failure_module`; approval `timeout`; Freshness watchdog (EE) | `assert_true` cells; exit 22; `pending_never_s0` | hard-coded, not data: `sweep()` raises `agent.lost`, `agent.unresponsive`, `task.stalled`, `task.parked` and expires requests, with thresholds in `bus_settings` (`schema.sql:445-460`, 1137-1201) and a once-only key in `bus_event` (481-488). Obligations past due become `expired` (`OB:lib/obligations.mjs:1-45`, `EFFECT_CONFIRMATION_DUE_MS = 15 * 60_000`). The Sentry monitor (`checkinMargin: 2, maxRuntime: 5`) |
| **Reaction** | run a script or flow as `permissioned_as` | write a table or a review list | a work item in an agent's queue; a Slack post; `restartStepRun`, `restartDesignRun` |
| **Not every signal wakes an agent** | trigger mode `suspended`; `skip_if`; an empty poll is "skipped rather than failed" | new values listed once, however many rows | "An agent is woken for work, not for news: heartbeat() counts pending tasks and acknowledgements apart from pending updates" (`schema.sql:1203-1209`); `park_work` |
| **State transition** | trigger mode; job queue row; `FlowStatusModule` (`WaitingForEvents` and others) | `severity_pending` true to false; `decided_by` rule to person | `work_items.status` (pending, claimed, done, failed, cancelled, parked); obligation state (open, discharged, expired, waived); `advance_run` |
| **Execution** | workers pulling `v2_job_queue` with SKIP LOCKED | a notebook run | Eve durable runs; agent sessions that `claim_work` with a lease |

Two corrections to the brief's summary of his platform. First, he does have tripwires and a qualification rule ("work, not news"); what he lacks is a **general** evaluator. Each tripwire is a block of plpgsql or JavaScript. Second, `events.kind` is not a closed vocabulary, even though the platform already has the tool for one (`lib/vocabulary.mjs`: "a status word is a contract ... each set has `unknown`").

### C3. The honest gap

Mostly semantics, with one small piece of infrastructure.

Windmill supplies transport and execution: listeners, a scheduler that heals itself, a queue, retries, approvals, a UI. He already has an equivalent for most of these: GitHub Actions and Slack for coupled intake, a cron for uncoupled checks, a Postgres queue with leases and fencing, a durable runtime, gate cards for approvals.

Windmill does not supply, and no tool will: the closed and budgeted set of event kinds, the rules that fold events, the qualification that separates work from news, and the unknown-as-pending discipline. In Windmill these would be scripts he writes, exactly as they would be functions in his own database.

The real infrastructure gaps are narrow:

1. No shared **watch record** (source, cadence, baseline, last checked, last change). Each watcher keeps its own.
2. One cron carries at least six duties (`phase-watch.ts`), with a 2-minute floor and a comment that "A Vercel cron this frequent needs a paid plan".
3. No **held-open listener**. A serverless platform cannot keep a WebSocket, an MQTT subscription or a replication stream open. This is the only capability where Windmill offers something he cannot assemble from what he has.

### C4. Options

**Option 1: adopt Windmill.**
Cost to run: an always-on host for one server and at least one worker (each worker limited to 2 GB in the reference compose) plus a Postgres. He runs no always-on host today. If the database were Neon, the workers' polling every 50 ms would keep the compute awake all the time (my inference from `SLEEP_QUEUE`; not tested). Maintenance: upgrades of a fast-moving project (version 1.828), a second set of users, tokens and workspaces.
Removes from his list: a self-healing scheduler, HTTP routes with signature checks, stream listeners, Postgres change capture, retries and error handlers, a run history UI.
Risks: a second system of record for runs (Windmill jobs beside `workflow_runs`, `run_events` and Eve), a second approval mechanism beside gate cards, a second secrets store (workspace-encrypted variables beside Vercel and GitHub secrets), and a second identity model (`permissioned_as`). Licence: if the Community Edition image sits inside a product offered to clients, the "not to sell, resell, serve as a managed service, modify or wrap" term applies and a commercial licence is needed; a pure AGPLv3 build avoids that term but brings AGPL duties if modified and offered over a network, and lacks Kafka, NATS, SQS, GCP, Azure and email triggers. And it leaves the semantic gap untouched.

**Option 2: use what exists and add a small rules table.**
Cost to run: nothing new. Build: (a) an `event_kinds` table, closed, with `unknown`, a per-kind budget and a `wakes` flag (task or update), checked by `ingest_event`; (b) a `watches` table with one row per uncoupled observation (source, cadence, baseline, baseline moved at, last checked at); (c) a `rules` table (match on kind and fields, window, threshold, route) evaluated by one function that `ingest_event` and `sweep()` both call, emitting through `bus_event`, which already has a once-only key; (d) move the existing hard-coded tripwires into rows of that table one at a time.
Removes from his list: nothing by purchase. It reuses the delivery, the dedupe, the doorbell and the leases that already work.
Risks: plpgsql growth (`schema.sql` is already 1,392 lines with several functions redefined in place); the single cron as a single point of failure (mitigated today by the Sentry monitor and by `sweep_state`: "A stale last_at means nothing is monitoring"); no held-open listeners.

**Option 3: adopt only ideas.** This is Option 2 plus the patterns in C5. No software is taken, so no licence question arises (ideas are not code; no Windmill source should be copied into his repository, since the backend is AGPLv3).

**Recommendation: Option 2 with the ideas of Option 3. Do not adopt Windmill now.** For one owner and about five agents the missing part is vocabulary and rules, and Windmill would add an always-on system, a second record of runs and a second home for secrets without supplying either.

Evidence that would change this:

- a required source that only speaks a held-open protocol (WebSocket, MQTT, AMQP, Postgres change capture on a database he does not control) or needs reaction in seconds, not within 2 minutes;
- more watches than one function can finish inside its run-time limit, or more than about ten different source transports;
- people who are not engineers needing to author and edit flows in a UI;
- the durable runtime (Eve) being dropped, which would reopen the execution question;
- a measured failure of the cron as a clock (missed check-ins in Sentry over a month).

If the first of these arrives alone, a narrower answer than Windmill is one small always-on listener process that turns the stream into calls to `ingest_event`.

### C5. The five patterns most worth borrowing

1. **A baseline per (watcher, source), moved last and only after validation.** From Triagepipeline (`pipeline_state`, "keep this the last write"; row count saved only "when every check passed, so a bad file never becomes the new normal") and Windmill (state "unique to a script and its trigger"). Precisely: a watch stores the fingerprint or cursor of the last *accepted* observation; a failed fetch or a failed check leaves it untouched; processing is idempotent so that replaying from the old baseline is safe.

2. **Unknown is pending with a floor, listed once with examples, and re-evaluated on the watcher's own clock.** From `build_tickets.py:62-64, 114-115` and `check_data.py:74-83`. Precisely: a value outside the closed list never stops intake and never passes; it gets the next-to-lowest priority at least, a pending flag, one review row per distinct value with a count and three examples; every run recomputes pending items, so the human's answer is a change to the list and needs no callback.

3. **A coupled chain plus an uncoupled reconciler that may only start things, never stop them.** From `WM:backend/windmill-queue/src/schedule.rs` (`find_unarmed_schedules`, `rearm_schedule`) and the listener lease (ping every 5 seconds, claimable after 15). Precisely: the fast path re-arms itself inside the transaction that completes the work; a slow audit looks for "enabled but nothing queued" and re-arms; the audit's only power is the cheap, safe direction ("costs one extra run").

4. **Capture is separate from reaction.** From Windmill's trigger mode `suspended` ("keeps the listener attached — it just stops auto-running queued jobs") and the trigger step whose empty result is "skipped rather than failed". It matches his own doorbell rule. Precisely: every qualified occurrence is recorded as an event; whether it wakes anyone is a second decision with three values (act now, hold in a queue for release, record only); "nothing new" is a normal, logged outcome and not an error.

5. **A qualification gate with a stated false-alarm budget, counted by resolved identity, with a sticky human verdict.** From `spikes.py` ("about 0.08 false alarms a year"; minimum 3 rows; "shares, not counts"; a never-seen value is a `new value`, not a spike), `spike_report.py` (raw count against de-duplicated count), and `link_crashes.py` (`decided_by`; three outcomes with a `to check` band). Precisely: each rule states its threshold, its minimum support and the false alarms per year it accepts; counting happens after identity resolution; the uncertain band goes to a person with the rule name and the score; a person's decision is stored as such and no rule run may overwrite it.

Also worth noting, outside the five: Windmill's signed resume URL (HMAC over run id, resume id and approver) as a way for an answer to return to one specific paused step; and `on_failure_times` and `on_recovery_times` as the smallest useful tripwire shape (N in a row, then a route; and a route when it clears).

---

## What I did not read

- **Triagepipeline**: everything was read (README, all scripts, all notebooks, the config, the tests). The middle of the test files was cut off in my display, so `tests/test_spikes.py` and part of `tests/test_check_data.py` were seen only in part. Git history beyond the latest commit line was not read. Nothing was run.
- **Windmill** (a very large repository): I read `LICENSE`, `NOTICE`, about the first 330 lines of `README.md`, the start of `CONTEXT.md` and `windmill-overview.mdc`, `docs/enterprise.md`, the first 80 lines of `docs/fork-triggers.md`, `docker-compose.yml` by grep, the shared trigger crate (`listener.rs` to about line 420, `filter.rs` to line 80, `types.rs` by outline), parts of the Postgres trigger, the Kafka and email stubs, `Cargo.toml` feature lists, fragments of `schedule.rs`, `worker.rs` and `jobs.rs`, the OpenFlow spec by grep, the state functions of the TypeScript client, and the two generated trigger and schedule guides. I did **not** read: the worker and sandbox code, the flow executor, the HTTP route handler in full, the WebSocket, MQTT and AMQP listeners, the native-trigger sync in detail, the permission code (groups, folders, row-level security), the audit log, the front end beyond three small files, the CLI source, the Helm charts, the other 28 files in `docs/`, `backend/THREAT_MODEL.md`, the benchmarks, or any enterprise code (it is not in the repository). The `LICENSE-AGPL` and `LICENSE-APACHE` texts were identified by their headers and size, not read through. Windmill's website documentation was not consulted, so statements about scheduled polls and approvals rest on code and in-repository text only.
- **Org Brain**: I read `.github/workflows/agent-bus-ingest.yml`, `agents/specification/agent/schedules/phase-watch.ts` in full, selected parts of `docs/agent-bus/schema.sql` (tables, `ingest_event`, `deliver`, `bus_event`, `sweep`, the doorbell rules), the header of `lib/obligations.mjs`, `lib/obs.mjs` and `lib/vocabulary.mjs`, and `lib/sentry-options.mjs` lines 21-24. I did **not** read the bodies of `lib/phase-watch.mjs`, `lib/readiness-watch.mjs`, `lib/step-runs.mjs`, `lib/design-runs.mjs` (so how each watcher keeps its baseline is not verified), `docs/agent-bus/README.md`, most of `scripts/agentctl.mjs`, the Slack channel code beyond its imports, the platform database migrations, or anything about the Eve runtime's internals. Whether `sweep()` is also called from a schedule in production, apart from heartbeats, was not checked.
- Cost figures in C4 are qualitative. No prices were looked up, and the Neon behaviour under constant polling is an inference, not a measurement.
