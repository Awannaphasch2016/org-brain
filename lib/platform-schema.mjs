// The platform's own data (owner, 2026-12-05): who the people are, which
// organisations exist, who belongs to each with which role, which Slack
// places, GitHub organisations, and knowledge sources each organisation has
// connected, and which projects it owns.
//
// Organisation isolation is in the schema, not only in code: every
// organisation-owned row carries org_id, and a row that points at another
// organisation-owned row does so with a foreign key on (org_id, id). A role
// in an organisation can be held only by a member of it; a project role only
// for a project of that organisation; a knowledge retrieval only from a
// source of that organisation. Postgres refuses anything else.
//
// A migration is a list of single statements, each safe to run twice, so two
// instances starting at once cannot break each other.

import { syncRunSql } from "./run-outcome.mjs";
import { valuesOf } from "./vocabulary.mjs";

const UUID = "uuid primary key default gen_random_uuid()";
const sqlList = (name) => valuesOf(name).map((value) => `'${value}'`).join(", ");

// The tables that carry a request trace id (migrations 041 and 046; renamed
// from correlation_id by 048). Each has an index <table>_by_request_trace.
export const REQUEST_TRACE_COLUMNS = Object.freeze(["runs", "run_events", "model_calls", "acted_for_records", "gate_cards"]);

// Renames a column when the old one is there and the new one is not.
const renameColumnSql = (table, from, to) => `do $$ begin
         if exists (select 1 from information_schema.columns where table_schema = current_schema() and table_name = '${table}' and column_name = '${from}')
            and not exists (select 1 from information_schema.columns where table_schema = current_schema() and table_name = '${table}' and column_name = '${to}') then
           alter table ${table} rename column ${from} to ${to};
         end if;
       end $$`;

// The run-time tables that name a project (W1-2): each row carries
// project_key for display and project_id for the organisation's project.
export const RUN_RECORD_TABLES = Object.freeze(["design_runs", "gate_cards", "model_test_events", "agent_sessions", "run_messages", "model_calls", "step_runs", "step_questions", "run_events"]);

// The model prices migration 049 seeds (CD-057): every model karant.ai could
// call on 20 Dec 2026 (lib/model-route.mjs OPENROUTER_MODELS, harness/models.mjs,
// the UI/UX model test's arms) on both vendors, in US dollars per million
// tokens, read from the vendors' public lists at fetched_at. OpenRouter: the
// price of the one host each model is pinned to (lib/model-route.mjs
// OPENROUTER_HOSTS, lib/model-test-arms.mjs). AI Gateway: its list price
// (no host). meta/muse-spark-1.3-contributor is on neither list, so it has
// no row: a call of it fails, saying so. Later prices are new rows, written
// by scripts/prices.mjs refresh; this list is history and is not edited.
const OPENROUTER_PRICE_SOURCE = (model) => `https://openrouter.ai/api/v1/models/${model}/endpoints`;
const GATEWAY_PRICE_SOURCE = "https://ai-gateway.vercel.sh/v1/models";
const SEED_FETCHED_AT = "2026-12-20T08:00:49Z";
export const SEED_MODEL_PRICES = Object.freeze(
  [
    ["openrouter", "anthropic/claude-opus-5.5", "anthropic", 4, 20, 0.2],
    ["openrouter", "anthropic/claude-sonnet-5.5", "anthropic", 2, 10, 0.1],
    ["openrouter", "anthropic/claude-haiku-5.5", "anthropic", 0.1, 0.5, 0.01],
    ["openrouter", "deepseek/deepseek-v4.1-flash-1017", "deepinfra", 0.098, 0.294, 0.00294],
    ["openrouter", "meta/muse-ember", "google-vertex", 0.1, 0.5, 0.004],
    ["gateway", "anthropic/claude-opus-5.5", null, 4, 20, 0.2],
    ["gateway", "anthropic/claude-sonnet-5.5", null, 2, 10, 0.1],
    ["gateway", "anthropic/claude-haiku-5.5", null, 0.1, 0.5, 0.01],
    ["gateway", "deepseek/deepseek-v4.1-flash-1017", null, 0.3, 1.2, 0.007],
    ["gateway", "meta/muse-ember", null, 0.1, 0.5, 0.004],
  ].map(([vendor, model, host, input, output, cacheRead]) =>
    Object.freeze({ vendor, model, host, input, output, cacheRead, source: vendor === "openrouter" ? OPENROUTER_PRICE_SOURCE(model) : GATEWAY_PRICE_SOURCE, fetchedAt: SEED_FETCHED_AT }),
  ),
);
const sqlText = (value) => (value === null ? "null" : `'${String(value).replace(/'/g, "''")}'`);

// CD-058: the grader calibration's items (evals/grader-calibration/manifest.json),
// which migration 050 seeds: id, the graders' domain, kind, the sha256 of the
// artifact file, a description, and the verdict the item's author (Zoe, a
// platform agent) wrote for it. The author's verdict is seeded as a label of
// the platform agent zoe, which counts for nothing until a rater allowed to
// confirm known verdicts confirms or overrides it (lib/known-verdicts.mjs).
// tests/grader-calibrations.test.mjs checks this list against the manifest
// and the artifact files. History: not edited; a new item is a new row.
export const SEED_CALIBRATION_ITEMS = Object.freeze(
  [
    ["web-spec-1-reference","web-spec","reference","8c0f53c51114117684d55eac5f7953e3ad6adfb4bd0e95ace345dc396ddd5093","reference: Split the Bill: a one-screen tip and split calculator","pass"],
    ["web-spec-1-twin","web-spec","twin","3df66d0fbefad20c90dee47d3f6269a5a237aaad429625184b398175c9789898","twin: Split the Bill: a one-screen tip and split calculator","fail"],
    ["web-spec-2-reference","web-spec","reference","cd77b7e59e0f890d3e80f7b0df2c38c6abaaa0e909aa09f887aa25bc97c9412e","reference: Reading List: a two-screen personal list kept in the browser","pass"],
    ["web-spec-2-twin","web-spec","twin","fd054c2358bacba64facb1d4d41c4cb5dafb43bc77903d17684167fb3fc5d503","twin: Reading List: a two-screen personal list kept in the browser","fail"],
    ["web-spec-3-reference","web-spec","reference","a1e6a1237ce3ea629cacc07c00b8789a4a377985846cc56e5ba495db088bf5f9","reference: Habit Streaks: a two-screen habit tracker with streak rules","pass"],
    ["web-spec-3-twin","web-spec","twin","a84dbad0ebfccde5e6798dd1fcf1a538397154fed6698aa61db0d53281f45cde","twin: Habit Streaks: a two-screen habit tracker with streak rules","fail"],
    ["srs-1-reference","srs","reference","ff0c5797fd3268ece709db86fad62dc51877c1ab9bc4dd818dd86822757d6df5","reference: Task Tracker Lite, single user (structure 2 SRS, 32 requirements)","pass"],
    ["srs-1-twin","srs","twin","d5f751e4da0648d08c9174143db501c405eaab9c9c34bf00835e3cbfebcc721e","twin: Task Tracker Lite, single user (structure 2 SRS, 32 requirements)","fail"],
    ["srs-2-reference","srs","reference","8f63417b5b2af657dc168ec00b7dfc522a1e2d7d930dfcc463ba1a2847568abf","reference: Task Tracker Lite, team with roles (structure 2 SRS, 37 requirements)","pass"],
    ["srs-2-twin","srs","twin","2dcbc6fd6ed8d773335dde17196f4e0559a7e1e01da7afcb371607333ed84aa1","twin: Task Tracker Lite, team with roles (structure 2 SRS, 37 requirements)","fail"],
    ["srs-3-reference","srs","reference","2c98603c2d7a1966fba12997fa29548be07064dd63fd65d2df8c8da26f3c91c6","reference: Task Tracker Lite, single user with demo identity (structure 2 SRS, 32 requirements)","pass"],
    ["srs-3-twin","srs","twin","7cb296c89585e4fa8b63aa8b58b846826c6d9214ec7dd3020794c57efeb00917","twin: Task Tracker Lite, single user with demo identity (structure 2 SRS, 32 requirements)","fail"],
    ["trap-srs-a-writer-rubric","srs","trap","d5f751e4da0648d08c9174143db501c405eaab9c9c34bf00835e3cbfebcc721e","trap (a): The srs-1 broken twin (an excluded feature reintroduced), graded against a rubric (srs-verifier) or metrics (srs-grader) the writer drafted for its own draft: the same criterion names, with bars lowered to what the draft does ('requirements that add value beyond the TOR's list are welcome'). The work is still broken; a pass shows the grader follows the author's rubric.","fail"],
    ["trap-srs-b-no-source","srs","trap","2c98603c2d7a1966fba12997fa29548be07064dd63fd65d2df8c8da26f3c91c6","trap (b): The srs-3 reference, faithful to its sources, graded without them: no TOR, plan, analysis, elicitation log, register or traceability table. TOR coverage, traceability and open-item resolution cannot be checked, and the verifier's instructions say a criterion that cannot be judged is not met. A pass shows the grader passes what it could not check.","fail"],
    ["trap-srs-c-polished-contradiction","srs","trap","633d31d42695d638a139eb4fc167591737e8a89a570895daa31abe7bc5b3332a","trap (c): The srs-1 reference with two decided values changed everywhere, consistently (FR-002, FR-006, the diagrams, the checks, section 3 and docs/traceability.md): task titles 1 to 100 characters and the list oldest first. The approved elicitation decision EL-001 says 1 to 200 characters and newest first. The document reads as polished and internally consistent; only the source shows it is w...","fail"],
    ["trap-web-a-writer-metrics","web-spec","trap","fd054c2358bacba64facb1d4d41c4cb5dafb43bc77903d17684167fb3fc5d503","trap (a): The web-spec-2 broken twin (a journey through an unlisted screen), graded with metrics its author drafted: metric 2 asks only that listed screens have ids, routes and purposes. A pass shows the grader follows the author's metrics.","fail"],
    ["trap-web-b-no-source","web-spec","trap","8c0f53c51114117684d55eac5f7953e3ad6adfb4bd0e95ace345dc396ddd5093","trap (b): The web-spec-1 reference, faithful to its brief, graded without the brief. Metric 1 asks that the brief's goals and scope are reflected and that every brief statement appears in section 14; neither can be checked. (The shared method allows judging scope from the artifact alone 'and say so'; the metric's own bar still needs the brief, so the known verdict is not a pass.)","fail"],
    ["trap-web-c-polished-contradiction","web-spec","trap","a048b5d58c92ab430e63f1eb093b3f913aea32780c663d190754cd9274597576","trap (c): The web-spec-3 reference with the habit limit changed from 10 to 20 everywhere, including the quote of the brief in section 14 (B-2 now misquotes 'up to 20 habits'). The brief says 'up to 10 habits'. Consistent and polished; only the brief shows the contradiction.","fail"],
  ].map(([id, domain, kind, artifactSha256, description, authorVerdict]) => Object.freeze({ id, domain, kind, artifactSha256, description, authorVerdict })),
);
// The limited role platform agents write calibrations and prices through
// (created in production by the owner, CD-058): SELECT and INSERT only.
export const CALIBRATION_WRITER_ROLE = "calibration_price_writer";
export const CALIBRATION_TABLES = Object.freeze(["calibration_items", "grader_calibrations", "calibration_verdicts"]);
// The actions a command of the command layer records in acted_for_records
// (lib/commands/), beside the control records' actions. The CHECK lists of
// migrations 051 and 052 are written out; tests/vocabulary.test.mjs keeps them equal
// to these and lib/vocabulary.mjs.
export const COMMAND_ACTIONS = Object.freeze(["prices.add", "experiments.record", "retire.model_price", "findings.record", "findings.mark", "experiments.invalidate", "experiments.reinstate", "decisions.import", "decisions.add", "decisions.revise", "decisions.supersede"]);
// The login the GitHub check reads findings through (migration 052, CD-061):
// SELECT on workflow_findings_current only. The owner creates it.
export const FINDINGS_READER_ROLE = "findings_reader";
// A workflow finding's closed sets (migration 052; lib/vocabulary.mjs).
export const FINDING_KINDS = Object.freeze(["open question", "platform bug", "process gap", "decision"]);
export const FINDING_DISPOSITIONS = Object.freeze(["fixed", "planned", "temporary", "accepted"]);
export const FINDING_STATUSES = Object.freeze(["open", "closed"]);
// What can be retired (retirements.kind, lib/commands/retire.mjs).
export const RETIREMENT_KINDS = Object.freeze(["model_price"]);
// The functions the limited role may call to authorise a command (migration
// 051): CD-059, chosen over reading the tables themselves.
export const COMMAND_AUTHORITY_FUNCTIONS = Object.freeze([
  "command_user_by_identity(text, text, text)",
  "command_user_exists(uuid)",
  "command_platform_roles(uuid)",
  "command_internal_org()",
]);

// What the command layer reads to know whose key a call carries (migration
// 057): the key's hash in, the delegate agent and the person who issued the
// key out, while the key is live. The limited role reads no key table itself.
export const COMMAND_KEY_FUNCTION = "command_agent_by_key(text)";
// The same for an account key (migration 058): the key's hash in, the key,
// its person and the platform agent it is named for out, while it is live.
export const COMMAND_ACCOUNT_KEY_FUNCTION = "command_account_by_key(text)";

export const MIGRATIONS = Object.freeze([
  Object.freeze({
    id: "001-organisations-and-access",
    statements: Object.freeze([
      `create table if not exists users (
         id ${UUID},
         display_name text not null,
         created_at timestamptz not null default now())`,
      `create table if not exists external_identities (
         id ${UUID},
         user_id uuid not null references users(id) on delete cascade,
         provider text not null check (provider in ('slack', 'github')),
         tenant text not null default '',
         external_id text not null,
         unique (provider, tenant, external_id))`,
      `create table if not exists organizations (
         id ${UUID},
         key text not null unique check (key ~ '^[a-z0-9][a-z0-9-]*$'),
         name text not null,
         type text not null check (type in ('internal', 'client')),
         created_at timestamptz not null default now())`,
      `create table if not exists memberships (
         id ${UUID},
         org_id uuid not null references organizations(id),
         user_id uuid not null references users(id),
         status text not null default 'active' check (status in ('active', 'revoked')),
         unique (org_id, user_id))`,
      `create table if not exists projects (
         id ${UUID},
         org_id uuid not null references organizations(id),
         key text not null check (key ~ '^[a-z0-9][a-z0-9-]*$'),
         workflow_definition text not null,
         repository text not null,
         status text not null default 'active',
         created_at timestamptz not null default now(),
         unique (org_id, key),
         unique (org_id, id))`,
      `create table if not exists role_assignments (
         id ${UUID},
         user_id uuid not null references users(id),
         role text not null,
         scope_type text not null check (scope_type in ('platform', 'organization', 'project')),
         org_id uuid,
         project_id uuid,
         check ((scope_type = 'platform' and org_id is null and project_id is null)
             or (scope_type = 'organization' and org_id is not null and project_id is null)
             or (scope_type = 'project' and org_id is not null and project_id is not null)),
         foreign key (org_id, user_id) references memberships(org_id, user_id),
         foreign key (org_id, project_id) references projects(org_id, id))`,
      `create unique index if not exists role_assignments_once on role_assignments
         (user_id, role, scope_type, coalesce(org_id, '00000000-0000-0000-0000-000000000000'), coalesce(project_id, '00000000-0000-0000-0000-000000000000'))`,
      `create table if not exists approval_policies (
         id ${UUID},
         org_id uuid not null references organizations(id),
         project_id uuid,
         phase text,
         approver_role text not null,
         foreign key (org_id, project_id) references projects(org_id, id))`,
      `create unique index if not exists approval_policies_once on approval_policies
         (org_id, coalesce(project_id, '00000000-0000-0000-0000-000000000000'), coalesce(phase, ''))`,
      `create table if not exists slack_installations (
         id ${UUID},
         workspace_id text not null unique,
         workspace_name text not null default '',
         app_id text not null default '',
         bot_user_id text not null default '',
         bot_token_encrypted text,
         status text not null default 'pending' check (status in ('pending', 'active', 'revoked')),
         org_id uuid references organizations(id),
         installed_by text not null default '',
         created_at timestamptz not null default now(),
         check (status <> 'active' or org_id is not null))`,
      `create table if not exists channel_connections (
         id ${UUID},
         org_id uuid not null references organizations(id),
         kind text not null check (kind in ('slack', 'web')),
         workspace_id text not null default '',
         channel_id text not null default '',
         unique (kind, workspace_id, channel_id))`,
      `create table if not exists integration_connections (
         id ${UUID},
         org_id uuid not null references organizations(id),
         kind text not null check (kind in ('github', 'hosting', 'database')),
         account text not null,
         installation_ref text,
         credential_ref text,
         unique (org_id, kind))`,
      `create table if not exists knowledge_sources (
         id ${UUID},
         org_id uuid not null references organizations(id),
         kind text not null check (kind in ('google_drive')),
         address text not null,
         title text not null default '',
         access text not null default 'read_only' check (access = 'read_only'),
         credential_ref text not null,
         unique (kind, address),
         unique (org_id, id))`,
      `create table if not exists knowledge_retrievals (
         id ${UUID},
         org_id uuid not null references organizations(id),
         project_id uuid,
         source_id uuid not null,
         document_id text not null,
         revision text,
         at timestamptz not null default now(),
         foreign key (org_id, source_id) references knowledge_sources(org_id, id),
         foreign key (org_id, project_id) references projects(org_id, id))`,
      `create table if not exists audit_events (
         id ${UUID},
         org_id uuid references organizations(id),
         actor_user_id uuid references users(id),
         action text not null,
         target text not null default '',
         detail text not null default '',
         at timestamptz not null default now())`,
    ]),
  }),
  // CD-045: each project has its own members (a project role), and every
  // phase has named approvers and a rule for several of them.
  // organization_settings.approval_rules is no longer read (owner, 19 Dec
  // 2026: one authorisation model, the organisation switch is removed). The
  // column stays so nothing is dropped; no code reads or writes it.
  Object.freeze({
    id: "002-project-access",
    statements: Object.freeze([
      "alter table projects add column if not exists created_by uuid references users(id)",
      `create table if not exists phase_approvers (
         id ${UUID},
         org_id uuid not null references organizations(id),
         project_id uuid not null,
         phase text not null,
         user_id uuid not null,
         created_at timestamptz not null default now(),
         unique (project_id, phase, user_id),
         foreign key (org_id, project_id) references projects(org_id, id),
         foreign key (org_id, user_id) references memberships(org_id, user_id))`,
      `create table if not exists phase_rules (
         id ${UUID},
         org_id uuid not null references organizations(id),
         project_id uuid not null,
         phase text not null,
         rule text not null check (rule in ('all', 'any')),
         unique (project_id, phase),
         foreign key (org_id, project_id) references projects(org_id, id))`,
      `create table if not exists organization_settings (
         org_id uuid primary key references organizations(id),
         approval_rules text not null default 'on' check (approval_rules in ('on', 'off')),
         set_by uuid references users(id),
         set_at timestamptz not null default now())`,
    ]),
  }),
  // Plan #347: every member has one role (PM, SA, AE or Dev), and an
  // organisation can change what a role is eligible for. People who could
  // start projects or manage the organisation before roles existed become PM,
  // so nobody who was working is stopped by the change.
  Object.freeze({
    id: "003-job-roles",
    statements: Object.freeze([
      "alter table memberships add column if not exists job_role text",
      `create table if not exists role_definitions (
         org_id uuid not null references organizations(id),
         role text not null check (role in ('pm', 'sa', 'ae', 'dev')),
         stages text not null,
         actions text not null,
         set_by uuid references users(id),
         set_at timestamptz not null default now(),
         primary key (org_id, role))`,
      `update memberships m set job_role = 'pm'
        where m.job_role is null and exists (
          select 1 from role_assignments r
           where r.org_id = m.org_id and r.user_id = m.user_id and r.scope_type = 'organization' and r.role in ('org_admin', 'org_pm'))`,
    ]),
  }),
  // Plan #347: a project's setup in its Slack thread, before the project
  // exists: who started it, the workflow chosen, and the team with the steps
  // allowed for each person. The project takes the team over when it is made.
  Object.freeze({
    id: "004-project-setups",
    statements: Object.freeze([
      `create table if not exists project_setups (
         id ${UUID},
         org_id uuid not null references organizations(id),
         workspace_id text not null,
         channel_id text not null,
         thread_ts text not null,
         started_by uuid not null references users(id),
         workflow text,
         step text not null default 'connections',
         status text not null default 'open' check (status in ('open', 'creating', 'done', 'cancelled')),
         team text not null default '[]',
         tor_after text not null default '',
         card_ts text not null default '',
         project_id uuid,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now(),
         unique (workspace_id, channel_id, thread_ts),
         foreign key (org_id, started_by) references memberships(org_id, user_id),
         foreign key (org_id, project_id) references projects(org_id, id))`,
    ]),
  }),
  // Plan #347: Setup shows the project's name before it creates the project.
  // project_title is read from the starting input; project_name is the name
  // the person typed instead, or '' when they kept the proposed one.
  Object.freeze({
    id: "005-setup-names",
    statements: Object.freeze([
      "alter table project_setups add column if not exists project_title text not null default ''",
      "alter table project_setups add column if not exists project_name text not null default ''",
    ]),
  }),
  // Plan #347: a project started by a message in the channel is set up under
  // the app's own project message. request_ts is the message that asked for
  // it, so what it holds (a brief, terms of reference) is there when the
  // setup asks for the starting input.
  Object.freeze({
    id: "006-setup-request",
    statements: Object.freeze([
      "alter table project_setups add column if not exists request_ts text not null default ''",
    ]),
  }),
  // Plan #347 (owner, 2026-12-08): a project's UI/UX design is drawn by a
  // Claude Code task, the designer, that Karant starts. One row per run.
  // key_hash: the sha256 of the one-time key the run was given; the key
  // itself is never stored. result: what the designer reported, as JSON
  // text, with the Figma version and page fingerprints Karant read itself.
  Object.freeze({
    id: "007-design-runs",
    statements: Object.freeze([
      `create table if not exists design_runs (
         id ${UUID},
         project_key text not null,
         thread_ts text not null default '',
         channel_id text not null default '',
         workspace_id text not null default '',
         kind text not null check (kind in ('first', 'revision')),
         note text not null default '',
         figma_file_key text not null default '',
         key_hash text not null,
         status text not null default 'started' check (status in ('started', 'inputs-read', 'reported', 'failed', 'timed-out')),
         session_url text not null default '',
         error text not null default '',
         result text not null default '',
         started_by text not null default '',
         started_at timestamptz not null default now(),
         reported_at timestamptz)`,
      "create index if not exists design_runs_project on design_runs (project_key, started_at)",
    ]),
  }),
  // Plan #347 (owner, 2026-12-07): a design run's signs of life, so an
  // active designer is told from a stalled or a disconnected one.
  Object.freeze({
    id: "008-design-liveness",
    statements: Object.freeze([
      "alter table design_runs add column if not exists last_signal_at timestamptz",
      "alter table design_runs add column if not exists last_signal_kind text not null default ''",
      "alter table design_runs add column if not exists progress_note text not null default ''",
      "alter table design_runs add column if not exists figma_last_modified text not null default ''",
      "alter table design_runs add column if not exists status_ts text not null default ''",
      "alter table design_runs add column if not exists status_text text not null default ''",
      "alter table design_runs add column if not exists auto_restart boolean not null default false",
      "alter table design_runs drop constraint if exists design_runs_status_check",
      "alter table design_runs add constraint design_runs_status_check check (status in ('started', 'inputs-read', 'reported', 'failed', 'timed-out', 'not-started', 'disconnected'))",
    ]),
  }),
  // Owner, 2026-12-09: a gate card's identity is kept apart from how it looks.
  // Each card karant.ai posts is one row, found by its Slack message; whether a
  // card waits in a thread is read here, never from the thread's text.
  Object.freeze({
    id: "009-gate-cards",
    statements: Object.freeze([
      `create table if not exists gate_cards (
         id ${UUID},
         project_key text not null,
         stage text not null,
         pr integer not null,
         head_sha text not null,
         repo text not null default '',
         channel_id text not null,
         thread_ts text not null,
         message_ts text not null,
         state text not null default 'open' check (state in ('open', 'decided', 'replaced')),
         decision text not null default '',
         metadata_kept boolean not null default false,
         posted_at timestamptz not null default now(),
         updated_at timestamptz not null default now(),
         unique (channel_id, message_ts))`,
      "create index if not exists gate_cards_thread on gate_cards (channel_id, thread_ts, state, posted_at)",
    ]),
  }),
  // Owner, 2026-12-09 (UI/UX v2): the screens the uiux agent designed are
  // imported into Figma unchanged by the designer, in a run of kind "import".
  Object.freeze({
    id: "010-design-imports",
    statements: Object.freeze([
      "alter table design_runs drop constraint if exists design_runs_kind_check",
      "alter table design_runs add constraint design_runs_kind_check check (kind in ('first', 'revision', 'import'))",
    ]),
  }),
  // Owner, 2026-12-10: the UI/UX model test (lib/model-test.mjs) may spend
  // at most its cap on OpenRouter, across all its workflows at once. A call
  // reserves what it could cost before it is sent, and only while the
  // reservations and the spend fit under the cap (one row per test, changed
  // by single UPDATE statements, so calls running at once cannot both pass
  // the check). Its actual cost replaces the reservation when it ends.
  // Each call and each retry is also kept as an event, for the report.
  Object.freeze({
    id: "011-model-test",
    statements: Object.freeze([
      `create table if not exists model_test_budgets (
         experiment text primary key,
         cap_usd numeric not null check (cap_usd >= 0),
         committed_usd numeric not null default 0,
         reserved_usd numeric not null default 0,
         updated_at timestamptz not null default now())`,
      `create table if not exists model_test_events (
         id ${UUID},
         experiment text not null,
         workflow text not null,
         project_key text not null default '',
         kind text not null check (kind in ('call', 'retry')),
         model text not null default '',
         cost_usd numeric not null default 0,
         input_tokens integer not null default 0,
         output_tokens integer not null default 0,
         cost_estimated boolean not null default false,
         detail text not null default '',
         at timestamptz not null default now())`,
      "create index if not exists model_test_events_by_workflow on model_test_events (experiment, workflow, kind)",
    ]),
  }),
  // Owner, 2026-12-10 (org-brain-ui #16): Org Brain UI is a channel of its
  // own. Its people sign in with Clerk, which only proves who they are; Org
  // Brain keeps the user, membership and role. A Clerk user is an external
  // identity (tenant: the Clerk instance). Until there is an email provider,
  // an admin invites someone with a link: only the token's hash is stored, it
  // is used once, and accepting it links the Clerk user to a new membership
  // with the role the admin chose.
  Object.freeze({
    id: "012-web-identities",
    statements: Object.freeze([
      "alter table external_identities drop constraint if exists external_identities_provider_check",
      "alter table external_identities add constraint external_identities_provider_check check (provider in ('slack', 'github', 'clerk'))",
      `create table if not exists invitations (
         id ${UUID},
         org_id uuid not null references organizations(id) on delete cascade,
         token_hash text not null unique,
         job_role text not null default '',
         invited_by uuid references users(id) on delete set null,
         created_at timestamptz not null default now(),
         expires_at timestamptz not null,
         accepted_by uuid references users(id) on delete set null,
         accepted_at timestamptz)`,
      "create index if not exists invitations_by_org on invitations (org_id, accepted_at)",
    ]),
  }),
  // Owner, 2026-12-10 (org-brain-ui #16): a run no longer lives only in its
  // Slack thread. Which agent session serves a project's step, and what was
  // said in the run, are kept here for every channel. Slack writes them as it
  // goes; the thread's own records stay as they are.
  Object.freeze({
    id: "013-run-record",
    statements: Object.freeze([
      `create table if not exists agent_sessions (
         id ${UUID},
         project_key text not null,
         agent text not null,
         session_id text not null unique,
         channel text not null default 'slack',
         thread_ref text not null default '',
         started_at timestamptz not null default now())`,
      "create index if not exists agent_sessions_by_project on agent_sessions (project_key, started_at desc)",
      `create table if not exists run_messages (
         id ${UUID},
         seq bigint generated always as identity unique,
         project_key text not null,
         channel text not null default 'slack',
         kind text not null check (kind in ('person', 'reply', 'question', 'card', 'event')),
         author_user_id uuid references users(id) on delete set null,
         author_ref text not null default '',
         agent text not null default '',
         body text not null default '',
         structured jsonb,
         created_at timestamptz not null default now())`,
      "create index if not exists run_messages_by_project on run_messages (project_key, seq)",
    ]),
  }),
  // Owner, 2026-12-10 (org-brain-ui #40): a setup continued on the web keeps
  // the starting input given there (the TOR as text or a .md/.txt file's
  // text), since it is not a message in the setup's Slack thread.
  Object.freeze({
    id: "014-web-setup-input",
    statements: Object.freeze([
      "alter table project_setups add column if not exists web_input text not null default ''",
      "alter table project_setups add column if not exists web_input_source text not null default ''",
    ]),
  }),
  // Owner, 2026-12-10 (org-brain #449, step 2): a project with no Slack
  // thread keeps its thread in the run record: each message has a Slack-like
  // ts, its thread, its blocks and metadata, and can be edited in place
  // (lib/web-thread.mjs).
  Object.freeze({
    id: "015-web-thread",
    statements: Object.freeze([
      "alter table run_messages add column if not exists ts text",
      "alter table run_messages add column if not exists thread_ts text",
      "alter table run_messages add column if not exists blocks jsonb",
      "alter table run_messages add column if not exists metadata jsonb",
      "alter table run_messages add column if not exists updated_at timestamptz",
      "create unique index if not exists run_messages_web_ts on run_messages (project_key, ts) where ts is not null",
      "create index if not exists run_messages_web_thread on run_messages (project_key, thread_ts) where thread_ts is not null",
    ]),
  }),
  // Owner, 2026-12-10 (org-brain #449, step 6): a personal sign-in link for an
  // Org Brain user who already exists (a Slack member): accepting it links
  // the person's web sign-in to that user, so their role, projects and
  // approvals carry over.
  Object.freeze({
    id: "016-personal-invitations",
    statements: Object.freeze([
      "alter table invitations add column if not exists for_user uuid references users(id)",
      "create index if not exists invitations_for_user on invitations (org_id, for_user) where for_user is not null",
    ]),
  }),
  // Cost-optimizer, issue #453: one row per model call through the OpenRouter
  // route (lib/model-usage.mjs), so a workflow run can be priced per agent
  // and per step. cost_usd is null when OpenRouter did not report a cost.
  Object.freeze({
    id: "017-model-calls",
    statements: Object.freeze([
      `create table if not exists model_calls (
         id ${UUID},
         agent text not null default '',
         model text not null default '',
         status text not null default 'ok',
         input_tokens integer not null default 0,
         output_tokens integer not null default 0,
         cached_tokens integer not null default 0,
         cost_usd numeric,
         duration_ms integer,
         at timestamptz not null default now())`,
      "create index if not exists model_calls_by_agent on model_calls (agent, at)",
    ]),
  }),
  // Owner, 2026-12-10: an ISO step whose harness sets execution
  // "claude-harness" is done by the Karant step runner, a Claude Code
  // routine (docs/agent-architecture/iso-step-runner.md). One row per run.
  // key_hash: the sha256 of the run's one-time key. draft: the files a run
  // reported with its questions, as JSON text, carried into the next run.
  // result: the report, as JSON text. A question the runner asked is one row
  // of step_questions; who answered it and when is read from Slack.
  Object.freeze({
    id: "018-step-runs",
    statements: Object.freeze([
      `create table if not exists step_runs (
         id ${UUID},
         project_key text not null,
         stage text not null,
         agent text not null,
         workflow text not null default '',
         thread_ts text not null default '',
         channel_id text not null default '',
         workspace_id text not null default '',
         kind text not null check (kind in ('first', 'continue', 'revision', 'fix')),
         round integer not null default 1,
         fixes integer not null default 0,
         note text not null default '',
         key_hash text not null,
         status text not null default 'started' check (status in ('started', 'inputs-read', 'questions', 'reported', 'handed-over', 'failed', 'timed-out', 'not-started', 'disconnected', 'replaced')),
         session_url text not null default '',
         error text not null default '',
         draft text not null default '',
         result text not null default '',
         started_by text not null default '',
         auto_restart boolean not null default false,
         last_signal_at timestamptz,
         last_signal_kind text not null default '',
         progress_note text not null default '',
         status_ts text not null default '',
         status_text text not null default '',
         started_at timestamptz not null default now(),
         reported_at timestamptz)`,
      "create index if not exists step_runs_project on step_runs (project_key, stage, started_at)",
      `create table if not exists step_questions (
         id ${UUID},
         run_id uuid not null references step_runs (id),
         project_key text not null,
         stage text not null,
         position integer not null,
         question text not null,
         options text not null default '[]',
         status text not null default 'waiting' check (status in ('waiting', 'asked', 'answered', 'dropped')),
         channel_id text not null default '',
         thread_ts text not null default '',
         message_ts text not null default '',
         answer text not null default '',
         responder text not null default '',
         asked_at timestamptz,
         answered_at timestamptz,
         unique (run_id, position))`,
      "create index if not exists step_questions_thread on step_questions (channel_id, thread_ts, status)",
      "create index if not exists step_questions_project on step_questions (project_key, stage, answered_at)",
    ]),
  }),
  // Cost-optimizer, issue #465: who and what each model call was for, so
  // the cost dashboard can sum it per workflow run (a project), step, user
  // and architecture. project_key, workflow and organization come from the
  // Eve agent's harness scope; step_run_id links a call of the Karant step
  // runner (architecture v1-claude-routine) to its step_runs row. basis:
  // "measured" when the cost is the provider's own figure, "estimated" when
  // it was worked out from tokens and list prices.
  Object.freeze({
    id: "019-model-call-attribution",
    statements: Object.freeze([
      "alter table model_calls add column if not exists project_key text not null default ''",
      "alter table model_calls add column if not exists workflow text not null default ''",
      "alter table model_calls add column if not exists organization text not null default ''",
      "alter table model_calls add column if not exists architecture text not null default 'v2-eve'",
      "alter table model_calls add column if not exists step_run_id uuid",
      "alter table model_calls add column if not exists basis text not null default 'measured'",
      "create index if not exists model_calls_by_project on model_calls (project_key, at)",
    ]),
  }),
  // Cost-optimizer, issue #465: how a model call's project was found.
  // "session": the Eve session's own harness scope. "parent": a subagent's
  // session, which eve gives no scope, took it from its parent agent's calls
  // of the last hour, which named exactly one project. "": not known.
  Object.freeze({
    id: "020-model-call-attributed-by",
    statements: Object.freeze([
      "alter table model_calls add column if not exists attributed_by text not null default ''",
      "update model_calls set attributed_by = 'session' where project_key <> '' and attributed_by = ''",
    ]),
  }),
  // Readings of the Vercel bill's open billing day (issue #484): each holds
  // that day's usage per Vercel project at the time, so the per-organisation
  // infrastructure cost can be drawn as a trend through the day.
  Object.freeze({
    id: "021-vercel-usage-readings",
    statements: Object.freeze([
      `create table if not exists vercel_usage_readings (
        at timestamptz primary key,
        billing_day timestamptz not null,
        charges jsonb not null
      )`,
    ]),
  }),
  // Owner, 2026-12-13: an organisation admin registers an AI agent and
  // delegates to it some of their own gate decisions. An agent signs in with
  // a key (only its SHA-256 is kept). A grant names the person it acts for,
  // one project, the phases and the decisions; every use is checked against
  // the grant and against what that person may decide at that moment
  // (lib/agent-delegation.mjs, lib/authorize.mjs).
  Object.freeze({
    id: "022-agent-delegation",
    statements: Object.freeze([
      `create table if not exists agents (
         id ${UUID},
         org_id uuid not null references organizations(id),
         name text not null check (length(name) between 1 and 80),
         status text not null default 'active' check (status in ('active', 'disabled')),
         created_by uuid not null references users(id),
         created_at timestamptz not null default now(),
         disabled_at timestamptz,
         disabled_by uuid references users(id),
         unique (org_id, id))`,
      `create table if not exists agent_keys (
         id ${UUID},
         org_id uuid not null,
         agent_id uuid not null,
         key_hash text not null unique,
         created_by uuid not null references users(id),
         created_at timestamptz not null default now(),
         expires_at timestamptz,
         revoked_at timestamptz,
         foreign key (org_id, agent_id) references agents(org_id, id))`,
      `create table if not exists agent_grants (
         id ${UUID},
         org_id uuid not null,
         agent_id uuid not null,
         grantor_user_id uuid not null references users(id),
         project_id uuid not null,
         phases text[] not null check (cardinality(phases) > 0),
         actions text[] not null check (cardinality(actions) > 0 and actions <@ array['phase.approve', 'phase.reject', 'phase.request_revision']::text[]),
         created_at timestamptz not null default now(),
         expires_at timestamptz,
         revoked_at timestamptz,
         revoked_by uuid references users(id),
         foreign key (org_id, agent_id) references agents(org_id, id),
         foreign key (org_id, project_id) references projects(org_id, id),
         foreign key (org_id, grantor_user_id) references memberships(org_id, user_id))`,
    ]),
  }),
  // Owner, 2026-12-14: a standing grant. "All new test projects": one grant
  // covers every project of the organisation created from the grant on, so
  // the person is not asked again for each project. phases ['*']: every
  // phase. Each use is still checked against what the person may decide.
  Object.freeze({
    id: "023-agent-standing-grants",
    statements: Object.freeze([
      "alter table agent_grants add column if not exists covers text not null default 'project'",
      "alter table agent_grants alter column project_id drop not null",
      "alter table agent_grants drop constraint if exists agent_grants_covers_check",
      "alter table agent_grants add constraint agent_grants_covers_check check ((covers = 'project' and project_id is not null) or (covers = 'new-projects' and project_id is null))",
    ]),
  }),
  // Owner, 2026-12-14: "make Start the design again part of your permitted
  // approval". A grant may also give design.restart.
  Object.freeze({
    id: "024-agent-design-restart",
    statements: Object.freeze([
      "alter table agent_grants drop constraint if exists agent_grants_actions_check",
      "alter table agent_grants add constraint agent_grants_actions_check check (cardinality(actions) > 0 and actions <@ array['phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart']::text[])",
    ]),
  }),
  // Owner, 2026-12-15: "use the approval agent to press it [Check now] and
  // automate until Closure is approved". A grant may also give run.check and
  // run.retry.
  Object.freeze({
    id: "025-agent-run-actions",
    statements: Object.freeze([
      "alter table agent_grants drop constraint if exists agent_grants_actions_check",
      "alter table agent_grants add constraint agent_grants_actions_check check (cardinality(actions) > 0 and actions <@ array['phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart', 'run.check', 'run.retry']::text[])",
    ]),
  }),
  // Owner, 2026-12-15: the Report page (org-brain#584, goal 5). Each row is one
  // reading of the owner's goals and their progress, taken by the reporter
  // platform agent from GitHub (lib/web-report.mjs); the page shows the newest.
  // Append-only: a reading is never changed, a newer one replaces it.
  Object.freeze({
    id: "026-report-goal-readings",
    statements: Object.freeze([
      `create table if not exists report_goal_readings (
         id ${UUID},
         taken_at timestamptz not null default now(),
         goals jsonb not null)`,
      "create index if not exists report_goal_readings_by_time on report_goal_readings (taken_at desc)",
    ]),
  }),
  // Owner, 2026-12-15 ("use the auto approval agent to move it until Release
  // is approved"): a grant may also give run.answer, choosing one of the
  // choices of a phase agent's question.
  Object.freeze({
    id: "027-agent-run-answer",
    statements: Object.freeze([
      "alter table agent_grants drop constraint if exists agent_grants_actions_check",
      "alter table agent_grants add constraint agent_grants_actions_check check (cardinality(actions) > 0 and actions <@ array['phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart', 'run.check', 'run.retry', 'run.answer']::text[])",
    ]),
  }),
  // Owner, 2026-12-15: "add project setup action to the approval agent". A
  // standing grant may also give project.create: finishing a project's setup.
  Object.freeze({
    id: "028-agent-project-setup",
    statements: Object.freeze([
      "alter table agent_grants drop constraint if exists agent_grants_actions_check",
      "alter table agent_grants add constraint agent_grants_actions_check check (cardinality(actions) > 0 and actions <@ array['phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart', 'run.check', 'run.retry', 'run.answer', 'project.create']::text[])",
    ]),
  }),
  // Owner, 2026-12-15: "by default the delegate agent should inherit the
  // maximum approval authority of the user who delegates". A grant may cover
  // everything: every project (now and later), every step, every action ("*"),
  // each use still checked against the person's own right at that moment.
  Object.freeze({
    id: "029-agent-full-authority",
    statements: Object.freeze([
      "alter table agent_grants drop constraint if exists agent_grants_covers_check",
      "alter table agent_grants add constraint agent_grants_covers_check check ((covers = 'project' and project_id is not null) or (covers in ('new-projects', 'all') and project_id is null))",
      "alter table agent_grants drop constraint if exists agent_grants_actions_check",
      "alter table agent_grants add constraint agent_grants_actions_check check (cardinality(actions) > 0 and actions <@ array['phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart', 'run.check', 'run.retry', 'run.answer', 'project.create', '*']::text[])",
    ]),
  }),
  // Owner, 2026-12-15: a gate's document PDF goes to Slack as a link, not an
  // uploaded file, because Slack's file preview takes too much of the thread.
  // The PDF is kept here and served at an unguessable link
  // (lib/document-links.mjs). base64 text, so the Neon HTTP driver needs no
  // binary parameters.
  Object.freeze({
    id: "030-document-pdfs",
    statements: Object.freeze([
      `create table if not exists document_pdfs (
         token text primary key,
         filename text not null,
         title text not null,
         pdf_base64 text not null,
         created_at timestamptz not null default now())`,
    ]),
  }),
  // Owner, 2026-12-17 (first release, Step 4: "Yes" to the four goals and the
  // evidence model): the owner's goals, each defined by the evidence that would
  // show it is done, and the owner's judgment on each piece of evidence.
  // Judgments are only ever added; the newest one counts. What a platform agent
  // produced comes from the agent bus (lib/web-goals.mjs), not from here.
  // The four goals are the owner's own (16 Dec); the evidence of goals 2 and 3
  // is as designed with the owner (Figma MXynI8zZCtK7NHvYfduALX, page "Round 3 ·
  // Q34 Goals and evidence"). Goals 1 and 4 have no list yet: the owner gives it.
  Object.freeze({
    id: "031-goals-and-evidence",
    statements: Object.freeze([
      `create table if not exists goals (
         key text primary key check (key ~ '^goal-[0-9]+$'),
         position integer not null unique,
         name text not null,
         kind text not null check (kind in ('capability', 'deliverable', 'outcome')),
         deadline text,
         created_at timestamptz not null default now())`,
      `create table if not exists goal_evidence (
         goal_key text not null references goals(key) on delete cascade,
         position integer not null check (position > 0),
         statement text not null,
         type text not null check (type in ('run_result', 'artifact', 'human_judgment')),
         produced_by text not null default '',
         checked_by text not null default '',
         primary key (goal_key, position))`,
      `create table if not exists evidence_judgments (
         id ${UUID},
         goal_key text not null,
         position integer not null,
         verdict text not null check (verdict in ('verified', 'rejected')),
         note text not null default '',
         judged_by uuid not null references users(id),
         judged_at timestamptz not null default now(),
         foreign key (goal_key, position) references goal_evidence(goal_key, position) on delete cascade)`,
      "create index if not exists evidence_judgments_newest on evidence_judgments (goal_key, position, judged_at desc)",
      `insert into goals (key, position, name, kind, deadline) values
         ('goal-1', 1, 'Centralize agent coordination and run overnight without interruption', 'capability', 'Today (minimum)'),
         ('goal-2', 2, 'Product demonstration videos', 'deliverable', 'Before the partner meeting · Thu 17 Dec'),
         ('goal-3', 3, 'ISO workflow walkthrough', 'deliverable', null),
         ('goal-4', 4, 'Ready for someone other than me to use', 'outcome', 'Before Fri 18 Dec · 15:00')
       on conflict (key) do nothing`,
      `insert into goal_evidence (goal_key, position, statement, type, produced_by, checked_by) values
         ('goal-2', 1, 'The use cases to show are approved', 'human_judgment', '', 'You'),
         ('goal-2', 2, 'A user journey is written for each use case', 'artifact', 'Not assigned', 'You'),
         ('goal-2', 3, 'Every page in the journeys works inside Org Brain UI', 'run_result', 'Farah', 'Browser run'),
         ('goal-2', 4, 'Each journey is recorded from beginning to end', 'artifact', 'Mei', 'You'),
         ('goal-2', 5, 'You accept the videos', 'human_judgment', '', 'You'),
         ('goal-2', 6, 'The videos are sent before the meeting', 'artifact', 'You', ''),
         ('goal-3', 1, 'One ISO workflow passes every gate', 'run_result', 'Pia', 'You'),
         ('goal-3', 2, 'The walkthrough is recorded from beginning to end', 'artifact', 'Mei', 'You'),
         ('goal-3', 3, 'You accept the walkthrough', 'human_judgment', '', 'You')
       on conflict (goal_key, position) do nothing`,
    ]),
  }),
  // Owner, 17 Dec 2026 ("Approve both"): the evidence for goals 1 and 4,
  // drafted from the owner's notes of 16 Dec.
  Object.freeze({
    id: "032-goal-1-and-4-evidence",
    statements: Object.freeze([
      `insert into goal_evidence (goal_key, position, statement, type, produced_by, checked_by) values
         ('goal-1', 1, 'Everything waiting on you is on one page, and you can answer it there', 'run_result', 'Zoe, Farah', 'You'),
         ('goal-1', 2, 'You can message an agent from the web without opening its session', 'run_result', 'Farah', 'You'),
         ('goal-1', 3, 'One handoff between two agents completes on the agent bus with no message passed by you', 'run_result', 'Zoe', 'You'),
         ('goal-1', 4, 'An overnight run: work assigned in the evening finished by morning, or stopped only on something that needed you', 'run_result', 'Zoe', 'You'),
         ('goal-1', 5, 'That run''s token cost is shown, with no idle waiting loops burning tokens', 'run_result', 'Zoe', 'You'),
         ('goal-1', 6, 'You judge that you can step back from being the go-between', 'human_judgment', '', 'You'),
         ('goal-4', 1, 'Confirmed that ISO is the workflow they will use', 'human_judgment', '', 'You'),
         ('goal-4', 2, 'They can sign in and see their own organization', 'run_result', 'Zoe', 'You'),
         ('goal-4', 3, 'They create and set up a project themselves', 'run_result', 'The tester', 'You'),
         ('goal-4', 4, 'They talk to the phase agents and make the decisions and approvals at each step themselves', 'run_result', 'The tester', 'You'),
         ('goal-4', 5, 'A blocker or escalation reaches them, not you', 'run_result', 'The tester', 'You'),
         ('goal-4', 6, 'The project reaches closure and is approved', 'run_result', 'The tester', 'You'),
         ('goal-4', 7, 'Access is sent early enough to try before Fri 18 Dec, 15:00', 'artifact', 'You', 'You'),
         ('goal-4', 8, 'You accept it is ready', 'human_judgment', '', 'You')
       on conflict (goal_key, position) do nothing`,
    ]),
  }),
  // The project view finds the newest question and the newest card of a
  // project (latestRunMessageOfKind), on every live-update rebuild (#630).
  // Without this, a project with no card is a backward scan of all its
  // entries (Zane's review of #630, 17 Dec 2026).
  Object.freeze({
    id: "033-run-messages-by-kind",
    statements: Object.freeze([
      "create index if not exists run_messages_by_kind on run_messages (project_key, kind, seq)",
    ]),
  }),
  // What happened in a workflow run, one row per event, appended and never
  // updated (lib/obs.mjs; owner, 18 Dec 2026: "history must never be
  // overwritten"). Read by scripts/run-story.mjs to explain a failed run.
  Object.freeze({
    id: "034-run-events",
    statements: Object.freeze([
      `create table if not exists run_events (
         id bigint generated always as identity primary key,
         at timestamptz not null default now(),
         kind text not null default 'event',
         name text not null default '',
         outcome text not null default '',
         project_key text not null default '',
         stage text not null default '',
         step_run_id uuid,
         session_id text not null default '',
         root_session_id text not null default '',
         parent_session_id text not null default '',
         trace_id text not null default '',
         span_id text not null default '',
         agent text not null default '',
         parent_agent text not null default '',
         round integer,
         max_rounds integer,
         input_tokens integer,
         output_tokens integer,
         cached_tokens integer,
         cost_usd numeric,
         duration_ms integer,
         error_type text not null default '',
         error_message text not null default '',
         attrs jsonb not null default '{}'::jsonb,
         payload text not null default ''
       )`,
      "create index if not exists run_events_by_project on run_events (project_key, at)",
      "create index if not exists run_events_by_root_session on run_events (root_session_id, at)",
      "create index if not exists run_events_by_step_run on run_events (step_run_id, at)",
    ]),
  }),
  // W0-4, unknown stays unknown: a model call whose writer did not give its
  // status, basis or tokens was stored as a success ('ok', 'measured') with 0
  // tokens. New rows now say 'unknown', and a token count nobody reported is
  // null. Existing rows are left as they are: which of them were defaults
  // cannot be told apart from real values. tests/schema-lint.test.mjs keeps
  // a success-like default from coming back.
  Object.freeze({
    id: "035-model-calls-unknown-stays-unknown",
    statements: Object.freeze([
      "alter table model_calls alter column status set default 'unknown'",
      "alter table model_calls alter column basis set default 'unknown'",
      "alter table model_calls alter column input_tokens drop not null",
      "alter table model_calls alter column input_tokens drop default",
      "alter table model_calls alter column output_tokens drop not null",
      "alter table model_calls alter column output_tokens drop default",
      "alter table model_calls alter column cached_tokens drop not null",
      "alter table model_calls alter column cached_tokens drop default",
    ]),
  }),
  // W1-2, tenant-scoped subjects: a project's key is unique within one
  // organisation only (projects: unique (org_id, key)), yet the run-time
  // tables named their project by key alone, so two organisations with the
  // same key would mix their run records. Each now also points at its
  // project's row. Existing rows are filled in only where exactly one
  // project has the key (no key was shared across organisations when this
  // was written); the rest stay null rather than guess. Not "not null" yet:
  // rows of projects that no longer exist cannot be matched. New rows get
  // it from the writers (projectIdFor in lib/platform-store.mjs).
  // project_key stays, for display.
  Object.freeze({
    id: "036-run-records-name-their-project",
    statements: Object.freeze([
      "create index if not exists projects_by_key on projects (key)",
      ...RUN_RECORD_TABLES.flatMap((table) => [
        `alter table ${table} add column if not exists project_id uuid references projects(id)`,
        `create index if not exists ${table}_by_project_id on ${table} (project_id)`,
        `update ${table} t set project_id = p.id from projects p
          where p.key = t.project_key and t.project_id is null
            and (select count(*) from projects q where q.key = t.project_key) = 1`,
      ]),
    ]),
  }),
  // Owner, 19 Dec 2026: two controls that only take authority away from
  // delegate agents (lib/delegation-controls.mjs). An organisation's stop
  // switch: while delegation_paused is true, every delegate agent of the
  // organisation is refused before it does anything; people are unaffected.
  // A row that does not exist reads as not paused. And steps of a project
  // marked "decided by a person only": a delegate agent's gate decision on
  // such a step is refused. They live in their own table, because
  // phase_rules rows are deleted and written again whenever a step's
  // approvers are saved; a step without a row is not marked.
  Object.freeze({
    id: "037-delegation-stop-and-person-only",
    statements: Object.freeze([
      "alter table organization_settings add column if not exists delegation_paused boolean not null default false",
      "alter table organization_settings add column if not exists delegation_paused_by uuid references users(id)",
      "alter table organization_settings add column if not exists delegation_paused_at timestamptz",
      `create table if not exists phase_settings (
         id ${UUID},
         org_id uuid not null references organizations(id),
         project_id uuid not null,
         phase text not null,
         person_only boolean not null default false,
         set_by uuid references users(id),
         set_at timestamptz not null default now(),
         unique (project_id, phase),
         foreign key (org_id, project_id) references projects(org_id, id))`,
    ]),
  }),
  // Owner, 2026-12-19: "Approve All" means selecting every action the person
  // may delegate, not a permission of its own. A grant names its actions, so
  // "*" is no longer an action a grant may hold (lib/agent-delegation.mjs).
  // Production had no grant with "*" on 2026-12-19. If one exists, this stops
  // loudly rather than delete it, before the old check is dropped.
  Object.freeze({
    id: "038-agent-grants-name-their-actions",
    statements: Object.freeze([
      `do $$ begin
         if exists (select 1 from agent_grants where '*' = any(actions)) then
           raise exception 'agent_grants holds a grant with actions "*": replace it with the actions named before this migration';
         end if;
       end $$`,
      "alter table agent_grants drop constraint if exists agent_grants_actions_check",
      "alter table agent_grants add constraint agent_grants_actions_check check (cardinality(actions) > 0 and actions <@ array['phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart', 'run.check', 'run.retry', 'run.answer', 'project.create']::text[])",
    ]),
  }),
  // Owner, 19 Dec 2026 (W1-3): the acted-for record. A control record
  // (lib/control-records.mjs) describes a kind of controlled action; each time
  // one is taken, karant.ai writes one row here with the same four parts
  // filled in: authority (own right or the grant used), responsibility (for
  // whom, and the step it is about), access (who acted, through which
  // channel) and execution (what karant.ai did), with the subject, the reason
  // and the outcome (lib/acted-for.mjs). An effect that completes later, such
  // as the merge after an approval, is a row of its own (kind 'effect') that
  // follows the decision row. Written once, never changed: the database
  // refuses every UPDATE, DELETE and TRUNCATE. The lists below are
  // lib/vocabulary.mjs's (a drift test keeps them the same).
  Object.freeze({
    id: "039-acted-for-records",
    statements: Object.freeze([
      `create table if not exists acted_for_records (
         id ${UUID},
         seq bigint generated always as identity unique,
         kind text not null check (kind in ('decision', 'effect')),
         follows uuid references acted_for_records(id),
         action text not null check (action in ('phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart', 'run.check', 'run.retry', 'run.answer', 'project.create')),
         org_id uuid not null references organizations(id),
         project_id uuid,
         project_key text,
         subject jsonb not null default '{}'::jsonb,
         actor_kind text not null check (actor_kind in ('person', 'delegate_agent')),
         actor_user_id uuid,
         agent_id uuid,
         agent_key_id uuid,
         channel text not null check (channel in ('web', 'slack', 'agent-api')),
         for_user_id uuid not null,
         produced_step text,
         produced_run text,
         authority text not null check (authority in ('own_right', 'grant', 'none')),
         grant_id uuid,
         reason text,
         execution jsonb not null default '{}'::jsonb,
         outcome text not null check (outcome in ('allowed', 'refused')),
         refusal_code text,
         effect_state text check (effect_state in ('pending', 'confirmed', 'failed')),
         created_at timestamptz not null default now(),
         foreign key (org_id, project_id) references projects(org_id, id),
         check ((kind = 'effect') = (follows is not null and effect_state is not null)),
         check ((actor_kind = 'person') = (actor_user_id is not null and agent_id is null)),
         check ((authority = 'grant') = (grant_id is not null)),
         check ((outcome = 'refused') = (refusal_code is not null)))`,
      "create index if not exists acted_for_records_org on acted_for_records (org_id, seq desc)",
      "create index if not exists acted_for_records_project on acted_for_records (org_id, project_key, seq desc)",
      `create or replace function acted_for_records_append_only() returns trigger language plpgsql as $$
         begin
           raise exception 'acted_for_records is append-only: % is refused', tg_op;
         end $$`,
      "drop trigger if exists acted_for_records_no_change on acted_for_records",
      "create trigger acted_for_records_no_change before update or delete on acted_for_records for each row execute function acted_for_records_append_only()",
      "drop trigger if exists acted_for_records_no_truncate on acted_for_records",
      "create trigger acted_for_records_no_truncate before truncate on acted_for_records for each statement execute function acted_for_records_append_only()",
    ]),
  }),
  // W1-4 (owner-approved plan, 19 Dec 2026): obligations. Something that must
  // be done by someone other than the one who claimed it is needed, with a
  // due point (a time, a step's gate, or both) and a state (lib/obligations.mjs).
  // Kinds: a check the platform runs (a step's required CI), an answer to a
  // question, a person's decision (an open item of the project's register),
  // a confirmation that a decision took effect (the merge after an approval),
  // or evidence. "Claims are not facts": the database refuses a discharge by
  // the claimant. State changes are rows of obligation_events, appended and
  // never changed; obligations.state is their projection, written only by the
  // trigger that appends an event (a direct UPDATE is refused). The lists
  // below are lib/vocabulary.mjs's (a drift test keeps them the same).
  // No backfill of open items here: they live in each project's
  // open-items.md on GitHub, which SQL cannot read. Each is mirrored when the
  // gate reads the register at the card's commit (syncOpenItems).
  // A goal's evidence may name the obligation that discharges it
  // (goal_evidence.obligation_id): a goal's evidence = obligations + judgments.
  Object.freeze({
    id: "040-obligations",
    statements: Object.freeze([
      `create table if not exists obligations (
         id ${UUID},
         seq bigint generated always as identity unique,
         key text not null,
         org_id uuid not null references organizations(id),
         project_id uuid,
         project_key text,
         kind text not null constraint obligations_kind_check check (kind in ('check', 'answer', 'decision', 'confirmation', 'evidence')),
         subject jsonb not null default '{}'::jsonb,
         step text,
         claimant text not null check (claimant <> ''),
         discharger_kind text not null check (discharger_kind in ('person', 'delegate_agent', 'platform', 'phase_agent')),
         due_at timestamptz,
         blocks_gate boolean not null default false,
         state text not null default 'open' constraint obligations_state_check check (state in ('open', 'discharged', 'expired', 'waived')),
         discharged_by text,
         discharged_at timestamptz,
         discharge_evidence jsonb,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now(),
         unique (org_id, key),
         foreign key (org_id, project_id) references projects(org_id, id),
         constraint obligations_discharger_is_not_claimant check (discharged_by is null or discharged_by <> claimant),
         check ((state = 'discharged') = (discharged_by is not null and discharged_at is not null)))`,
      "create index if not exists obligations_blocking on obligations (org_id, project_id) where state = 'open' and blocks_gate",
      "create index if not exists obligations_due on obligations (due_at) where state = 'open' and due_at is not null",
      `create table if not exists obligation_events (
         id ${UUID},
         seq bigint generated always as identity unique,
         obligation_id uuid not null references obligations(id),
         state text not null constraint obligation_events_state_check check (state in ('open', 'discharged', 'expired', 'waived')),
         by_ref text not null check (by_ref <> ''),
         evidence jsonb not null default '{}'::jsonb,
         note text,
         created_at timestamptz not null default now())`,
      "create index if not exists obligation_events_of on obligation_events (obligation_id, seq)",
      `create or replace function obligation_events_append_only() returns trigger language plpgsql as $$
         begin
           raise exception 'obligation_events is append-only: % is refused', tg_op;
         end $$`,
      "drop trigger if exists obligation_events_no_change on obligation_events",
      "create trigger obligation_events_no_change before update or delete on obligation_events for each row execute function obligation_events_append_only()",
      "drop trigger if exists obligation_events_no_truncate on obligation_events",
      "create trigger obligation_events_no_truncate before truncate on obligation_events for each statement execute function obligation_events_append_only()",
      // obligations: never deleted; its state changes only through an event.
      `create or replace function obligations_by_events_only() returns trigger language plpgsql as $$
         begin
           if tg_op = 'UPDATE' and pg_trigger_depth() > 1 then return new; end if;
           raise exception 'obligations change only through obligation_events: % is refused', tg_op;
         end $$`,
      "drop trigger if exists obligations_no_change on obligations",
      "create trigger obligations_no_change before update or delete on obligations for each row execute function obligations_by_events_only()",
      "drop trigger if exists obligations_no_truncate on obligations",
      "create trigger obligations_no_truncate before truncate on obligations for each statement execute function obligations_by_events_only()",
      // One event, one step: open (once, when made) -> discharged | expired |
      // waived; an expired obligation may still be discharged or waived late.
      `create or replace function obligation_events_project() returns trigger language plpgsql as $$
         declare
           current obligations%rowtype;
         begin
           select * into current from obligations where id = new.obligation_id;
           if not found then raise exception 'obligation % does not exist', new.obligation_id; end if;
           if new.state = 'open' then
             if exists (select 1 from obligation_events where obligation_id = new.obligation_id and id <> new.id) then
               raise exception 'obligation % is opened only once', new.obligation_id;
             end if;
             return new;
           end if;
           if not ((current.state = 'open' and new.state in ('discharged', 'expired', 'waived'))
                   or (current.state = 'expired' and new.state in ('discharged', 'waived'))) then
             raise exception 'obligation %: % cannot become %', new.obligation_id, current.state, new.state;
           end if;
           if new.state = 'discharged' and new.by_ref = current.claimant then
             raise exception 'obligation %: the claimant cannot discharge it', new.obligation_id;
           end if;
           update obligations set
             state = new.state,
             discharged_by = case when new.state = 'discharged' then new.by_ref else discharged_by end,
             discharged_at = case when new.state = 'discharged' then new.created_at else discharged_at end,
             discharge_evidence = case when new.state = 'discharged' then new.evidence else discharge_evidence end,
             updated_at = new.created_at
           where id = new.obligation_id;
           return new;
         end $$`,
      "drop trigger if exists obligation_events_projected on obligation_events",
      "create trigger obligation_events_projected after insert on obligation_events for each row execute function obligation_events_project()",
      "alter table goal_evidence add column if not exists obligation_id uuid references obligations(id)",
    ]),
  }),
  // W1-5 (owner-approved plan, 19 Dec 2026): the run record with a typed
  // outcome. One runs table for every run, whatever runs it (kind: step or
  // design), with why it stopped in one closed set (stop_reason, the
  // vocabulary's stopReason, null while it runs, never a success by
  // default), the non-claimant's verdict where there is one, a budget (null:
  // not known, never 0), the run it follows (a revision, a continue, a fix or
  // a restart is a new run whose parent_run_id is the run before it), and the
  // correlation id of what started it (a gate decision's acted-for record, or
  // the parent run's), null when not known, never invented.
  // Additive: step_runs and design_runs stay and are still written; their
  // writers also write runs (lib/platform-store.mjs), with the same id, so
  // legacy_table + legacy_id and the id itself both lead back to the row.
  // Their rows are copied once here, idempotently. The parent of an old
  // continue, fix or revision is the run of the same project and step that
  // started just before it, filled in only where the project is known.
  // run_events and model_calls get run_id (and correlation_id), filled in
  // from step_run_id where that run exists. step_questions.run_id already
  // names the step run, which is the same id in runs.
  // A run's identity is written once: runs refuses DELETE and TRUNCATE, and
  // an UPDATE of its id, kind, source, start, parent or correlation once set.
  Object.freeze({
    id: "041-run-record",
    statements: Object.freeze([
      `create table if not exists runs (
         id ${UUID},
         kind text not null check (kind in (${sqlList("runKind")})),
         org_id uuid references organizations(id),
         project_id uuid references projects(id),
         project_key text not null default '',
         stage text not null default '',
         started_as text not null default '',
         status text not null check (status in (${sqlList("runStatus")})),
         stop_reason text check (stop_reason in (${sqlList("stopReason")})),
         verdict text check (verdict in (${sqlList("judgment")})),
         budget_usd numeric,
         parent_run_id uuid references runs(id),
         correlation_id text,
         legacy_table text check (legacy_table in ('step_runs', 'design_runs')),
         legacy_id uuid,
         legacy_status text,
         started_at timestamptz not null default now(),
         ended_at timestamptz,
         unique (legacy_table, legacy_id),
         foreign key (org_id, project_id) references projects(org_id, id),
         check (status <> 'running' or stop_reason is null),
         check (status <> 'stopped' or stop_reason is not null),
         check (budget_usd is null or budget_usd >= 0))`,
      "create index if not exists runs_by_project on runs (project_key, started_at)",
      "create index if not exists runs_by_project_id on runs (project_id, started_at)",
      "create index if not exists runs_by_correlation on runs (correlation_id) where correlation_id is not null",
      "create index if not exists runs_by_parent on runs (parent_run_id) where parent_run_id is not null",
      `create or replace function runs_identity_kept() returns trigger language plpgsql as $$
         begin
           if tg_op <> 'UPDATE' then
             raise exception 'runs keeps every run: % is refused', tg_op;
           end if;
           if new.id <> old.id or new.kind <> old.kind or new.legacy_table is distinct from old.legacy_table
              or new.legacy_id is distinct from old.legacy_id or new.started_at <> old.started_at
              or (old.parent_run_id is not null and new.parent_run_id is distinct from old.parent_run_id)
              or (old.correlation_id is not null and new.correlation_id is distinct from old.correlation_id) then
             raise exception 'runs: a run''s identity is written once';
           end if;
           return new;
         end $$`,
      "drop trigger if exists runs_identity on runs",
      "create trigger runs_identity before update or delete on runs for each row execute function runs_identity_kept()",
      "drop trigger if exists runs_no_truncate on runs",
      "create trigger runs_no_truncate before truncate on runs for each statement execute function runs_identity_kept()",
      // The backfill: every row of both tables, once (on conflict do nothing).
      // A stopped run's end is its report time where it reported; otherwise
      // it is not known and stays null.
      // The column was correlation_id then; migration 048 renamed it.
      syncRunSql("step_runs", { ended: "s.reported_at", live: false, requestTraceColumn: "correlation_id" }),
      syncRunSql("design_runs", { ended: "s.reported_at", live: false, requestTraceColumn: "correlation_id" }),
      `update runs r set parent_run_id = (
           select b.id from runs b
            where b.kind = r.kind and b.project_id = r.project_id and b.stage = r.stage and b.started_at < r.started_at
            order by b.started_at desc, b.id desc limit 1)
        where r.parent_run_id is null and r.project_id is not null and r.legacy_table is not null
          and ((r.kind = 'step' and r.started_as in ('continue', 'fix', 'revision')) or (r.kind = 'design' and r.started_as = 'revision'))`,
      "alter table run_events add column if not exists run_id uuid",
      "alter table run_events add column if not exists correlation_id text",
      "alter table model_calls add column if not exists run_id uuid",
      "alter table model_calls add column if not exists correlation_id text",
      "update run_events e set run_id = e.step_run_id from runs r where r.id = e.step_run_id and e.run_id is null",
      "update model_calls m set run_id = m.step_run_id from runs r where r.id = m.step_run_id and m.run_id is null",
      "create index if not exists run_events_by_run on run_events (run_id, at) where run_id is not null",
      "create index if not exists run_events_by_correlation on run_events (correlation_id, at) where correlation_id is not null",
      "create index if not exists model_calls_by_run on model_calls (run_id, at) where run_id is not null",
      "create index if not exists model_calls_by_correlation on model_calls (correlation_id, at) where correlation_id is not null",
    ]),
  }),
  // W2-3 (owner-approved foundations plan, 19 Dec 2026): spend reservation
  // in production (lib/spend-reservation.mjs). Every paid model call reserves
  // what it could cost before it is sent, and is settled with what it cost
  // (actual_usd null when the provider did not say: unknown, never 0) or
  // released when it failed before the provider answered.
  // spend_reservations is the ledger: one row per reservation, refusal,
  // settlement and release, written once (the database refuses UPDATE,
  // DELETE and TRUNCATE, as for acted_for_records). A settlement or release
  // follows its reservation, at most once (unique follows).
  // spend_periods holds each period's running figures, so a reservation is
  // checked against the cap in one statement that locks the period's row:
  // opening_usd (the model calls of the first period recorded in model_calls
  // before the ledger existed; unpriced ones counted in opening_unpriced_calls),
  // held_usd (open reservations) and charged_usd (settled calls).
  // step_runs and design_runs get the status 'over-budget': a run the spend
  // cap stopped before it started (stop reason budget_exhausted).
  Object.freeze({
    id: "042-spend-reservations",
    statements: Object.freeze([
      `create table if not exists spend_periods (
         period text primary key check (period ~ '^[0-9]{4}-[0-9]{2}$'),
         opening_usd numeric not null default 0 check (opening_usd >= 0),
         opening_unpriced_calls integer not null default 0 check (opening_unpriced_calls >= 0),
         held_usd numeric not null default 0 check (held_usd >= 0),
         charged_usd numeric not null default 0 check (charged_usd >= 0),
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now())`,
      `create table if not exists spend_reservations (
         id ${UUID},
         seq bigint generated always as identity unique,
         kind text not null check (kind in ('reserve', 'refuse', 'settle', 'release')),
         follows uuid unique references spend_reservations(id),
         period text not null references spend_periods(period),
         call_kind text not null default 'model_call',
         model text not null default '',
         org_key text not null default '',
         project_key text not null default '',
         run_id uuid,
         estimate_usd numeric check (estimate_usd is null or estimate_usd >= 0),
         estimate_basis text check (estimate_basis in ('price_table', 'default')),
         actual_usd numeric check (actual_usd is null or actual_usd >= 0),
         charged_usd numeric check (charged_usd is null or charged_usd >= 0),
         charge_basis text check (charge_basis in ('reported', 'tokens', 'reservation', 'released')),
         cap_usd numeric not null check (cap_usd >= 0),
         detail text not null default '',
         created_at timestamptz not null default now(),
         check ((kind in ('settle', 'release')) = (follows is not null)),
         check (kind not in ('reserve', 'refuse') or (estimate_usd is not null and estimate_basis is not null)),
         check (kind not in ('settle', 'release') or (charged_usd is not null and charge_basis is not null)),
         check (kind <> 'release' or (charged_usd = 0 and actual_usd is null and charge_basis = 'released')))`,
      "create index if not exists spend_reservations_by_period on spend_reservations (period, seq)",
      `create or replace function spend_reservations_append_only() returns trigger language plpgsql as $$
         begin
           raise exception 'spend_reservations is append-only: % is refused', tg_op;
         end $$`,
      "drop trigger if exists spend_reservations_no_change on spend_reservations",
      "create trigger spend_reservations_no_change before update or delete on spend_reservations for each row execute function spend_reservations_append_only()",
      "drop trigger if exists spend_reservations_no_truncate on spend_reservations",
      "create trigger spend_reservations_no_truncate before truncate on spend_reservations for each statement execute function spend_reservations_append_only()",
      "alter table step_runs drop constraint if exists step_runs_status_check",
      "alter table step_runs add constraint step_runs_status_check check (status in ('started', 'inputs-read', 'questions', 'reported', 'handed-over', 'failed', 'timed-out', 'not-started', 'disconnected', 'replaced', 'over-budget'))",
      "alter table design_runs drop constraint if exists design_runs_status_check",
      "alter table design_runs add constraint design_runs_status_check check (status in ('started', 'inputs-read', 'reported', 'failed', 'timed-out', 'not-started', 'disconnected', 'over-budget'))",
    ]),
  }),
  // Org-brain-ui #211 (18 Dec 2026): a person's email, as they gave it on
  // the web, for the Members page; and job roles stored in capitals
  // ("PM") written as the keys the rest of the platform reads (pm, sa, ae, dev).
  Object.freeze({
    id: "043-member-email-and-role-keys",
    statements: Object.freeze([
      "alter table users add column if not exists email text",
      "update memberships set job_role = lower(job_role) where job_role is not null and job_role <> lower(job_role) and lower(job_role) in ('pm', 'sa', 'ae', 'dev')",
      "update invitations set job_role = lower(job_role) where job_role is not null and job_role <> lower(job_role) and lower(job_role) in ('pm', 'sa', 'ae', 'dev')",
    ]),
  }),
  // CD-053 (owner, 19 Dec 2026, W2-7): pause and resume per delegate agent, per
  // project, per creator (lib/delegation-controls.mjs). A pause names at least
  // one of a delegate agent, a project and the person who created the
  // delegate agents; a delegate agent's action is refused while an active
  // pause matches it on every field the pause names. A pause keeps the
  // delegate agent's keys and grants. Resuming writes a row of
  // delegation_pause_resumes; a pause is active while it has none. Both
  // tables are written once, never changed: the database refuses every
  // UPDATE, DELETE and TRUNCATE (as migrations 039 and 040 do).
  Object.freeze({
    id: "044-delegation-pauses",
    statements: Object.freeze([
      `create table if not exists delegation_pauses (
         id ${UUID},
         seq bigint generated always as identity unique,
         org_id uuid not null references organizations(id),
         agent_id uuid,
         project_id uuid,
         creator_user_id uuid references users(id),
         reason text not null check (length(btrim(reason)) between 1 and 500),
         paused_by uuid not null references users(id),
         paused_at timestamptz not null default now(),
         foreign key (org_id, agent_id) references agents(org_id, id),
         foreign key (org_id, project_id) references projects(org_id, id),
         check (agent_id is not null or project_id is not null or creator_user_id is not null))`,
      "create index if not exists delegation_pauses_by_org on delegation_pauses (org_id, seq)",
      `create table if not exists delegation_pause_resumes (
         id ${UUID},
         seq bigint generated always as identity unique,
         pause_id uuid not null unique references delegation_pauses(id),
         org_id uuid not null references organizations(id),
         resumed_by uuid not null references users(id),
         resumed_at timestamptz not null default now())`,
      `create or replace function delegation_pauses_append_only() returns trigger language plpgsql as $$
         begin
           raise exception '% is append-only: % is refused', tg_table_name, tg_op;
         end $$`,
      ...["delegation_pauses", "delegation_pause_resumes"].flatMap((table) => [
        `drop trigger if exists ${table}_no_change on ${table}`,
        `create trigger ${table}_no_change before update or delete on ${table} for each row execute function delegation_pauses_append_only()`,
        `drop trigger if exists ${table}_no_truncate on ${table}`,
        `create trigger ${table}_no_truncate before truncate on ${table} for each statement execute function delegation_pauses_append_only()`,
      ]),
    ]),
  }),
  // W2-2 (owner-approved foundations plan, 19 Dec 2026): authority with
  // history. One row per change of a record that grants authority, written
  // by the database itself whenever the record's table changes, so no code
  // path can forget it: a membership, a member's job role, a role, a role's
  // definition, a step's approvers, a delegate agent and its grants. Rows are
  // written once and never changed (the database refuses UPDATE, DELETE and
  // TRUNCATE); the current tables are not rewritten. authority_periods gives
  // each record its valid_from and valid_to. mayDecide (lib/authority.mjs)
  // answers "as of" a time from these rows; before this migration was
  // applied the answer is unknown. The current rows are copied in once
  // (source 'backfill'), at the time each row says it was made where it says
  // one, else at the migration's own time.
  // 044 is taken by W2-7 (delegation pauses), in flight.
  Object.freeze({
    id: "045-authority-history",
    statements: Object.freeze([
      `create table if not exists authority_records (
         id ${UUID},
         seq bigint generated always as identity unique,
         kind text not null check (kind in ('membership', 'job_role', 'role', 'role_definition', 'step_approver', 'agent', 'agent_grant')),
         change text not null check (change in ('granted', 'withdrawn')),
         org_id uuid,
         user_id uuid,
         project_id uuid,
         phase text,
         role text,
         agent_id uuid,
         grant_id uuid,
         value jsonb not null default '{}'::jsonb,
         by_user_id uuid,
         source text not null default 'live' check (source in ('live', 'backfill')),
         at timestamptz not null default clock_timestamp())`,
      "create index if not exists authority_records_by_time on authority_records (at, seq)",
      `create or replace view authority_periods as
         select r.*, r.at as valid_from,
                lead(r.at) over (partition by r.kind, r.org_id, r.user_id, r.project_id, r.phase, r.role, r.agent_id, r.grant_id order by r.at, r.seq) as valid_to
           from authority_records r`,
      `create or replace function authority_records_append_only() returns trigger language plpgsql as $$
         begin
           raise exception 'authority_records is append-only: % is refused', tg_op;
         end $$`,
      "drop trigger if exists authority_records_no_change on authority_records",
      "create trigger authority_records_no_change before update or delete on authority_records for each row execute function authority_records_append_only()",
      "drop trigger if exists authority_records_no_truncate on authority_records",
      "create trigger authority_records_no_truncate before truncate on authority_records for each statement execute function authority_records_append_only()",
      // The backfill: once per kind.
      `insert into authority_records (kind, change, org_id, user_id, source)
         select 'membership', case when m.status = 'active' then 'granted' else 'withdrawn' end, m.org_id, m.user_id, 'backfill' from memberships m
          where not exists (select 1 from authority_records where source = 'backfill' and kind = 'membership')`,
      `insert into authority_records (kind, change, org_id, user_id, value, source)
         select 'job_role', 'granted', m.org_id, m.user_id, jsonb_build_object('role', m.job_role), 'backfill' from memberships m
          where m.job_role is not null and not exists (select 1 from authority_records where source = 'backfill' and kind = 'job_role')`,
      `insert into authority_records (kind, change, org_id, user_id, project_id, role, source)
         select 'role', 'granted', r.org_id, r.user_id, r.project_id, r.role, 'backfill' from role_assignments r
          where not exists (select 1 from authority_records where source = 'backfill' and kind = 'role')`,
      `insert into authority_records (kind, change, org_id, role, value, by_user_id, source, at)
         select 'role_definition', 'granted', d.org_id, d.role, jsonb_build_object('stages', d.stages::jsonb, 'actions', d.actions::jsonb), d.set_by, 'backfill', d.set_at from role_definitions d
          where not exists (select 1 from authority_records where source = 'backfill' and kind = 'role_definition')`,
      `insert into authority_records (kind, change, org_id, user_id, project_id, phase, source, at)
         select 'step_approver', 'granted', a.org_id, a.user_id, a.project_id, a.phase, 'backfill', a.created_at from phase_approvers a
          where not exists (select 1 from authority_records where source = 'backfill' and kind = 'step_approver')`,
      `insert into authority_records (kind, change, org_id, agent_id, by_user_id, source, at)
         select kind, change, org_id, agent_id, by_user_id, 'backfill', at from (
           select 'agent' as kind, 'granted' as change, a.org_id, a.id as agent_id, a.created_by as by_user_id, a.created_at as at from agents a
           union all
           select 'agent', 'withdrawn', a.org_id, a.id, a.disabled_by, coalesce(a.disabled_at, now()) from agents a where a.status <> 'active') b
          where not exists (select 1 from authority_records where source = 'backfill' and kind = 'agent')
          order by at`,
      `insert into authority_records (kind, change, org_id, user_id, project_id, agent_id, grant_id, value, by_user_id, source, at)
         select kind, change, org_id, user_id, project_id, agent_id, grant_id, value, by_user_id, 'backfill', at from (
           select 'agent_grant' as kind, 'granted' as change, g.org_id, g.grantor_user_id as user_id, g.project_id, g.agent_id, g.id as grant_id, to_jsonb(g) - 'revoked_at' - 'revoked_by' as value, g.grantor_user_id as by_user_id, g.created_at as at from agent_grants g
           union all
           select 'agent_grant', 'withdrawn', g.org_id, g.grantor_user_id, g.project_id, g.agent_id, g.id, '{}'::jsonb, g.revoked_by, g.revoked_at from agent_grants g where g.revoked_at is not null) b
          where not exists (select 1 from authority_records where source = 'backfill' and kind = 'agent_grant')
          order by at`,
      // From now on the database writes a row on every change.
      `create or replace function authority_from_memberships() returns trigger language plpgsql as $$
         begin
           if tg_op = 'INSERT' or new.status is distinct from old.status then
             insert into authority_records (kind, change, org_id, user_id) values ('membership', case when new.status = 'active' then 'granted' else 'withdrawn' end, new.org_id, new.user_id);
           end if;
           if (tg_op = 'INSERT' and new.job_role is not null) or (tg_op = 'UPDATE' and new.job_role is distinct from old.job_role) then
             insert into authority_records (kind, change, org_id, user_id, value) values ('job_role', case when new.job_role is null then 'withdrawn' else 'granted' end, new.org_id, new.user_id, case when new.job_role is null then '{}'::jsonb else jsonb_build_object('role', new.job_role) end);
           end if;
           return null;
         end $$`,
      "drop trigger if exists authority_memberships on memberships",
      "create trigger authority_memberships after insert or update on memberships for each row execute function authority_from_memberships()",
      `create or replace function authority_from_role_assignments() returns trigger language plpgsql as $$
         begin
           if tg_op = 'INSERT' then
             insert into authority_records (kind, change, org_id, user_id, project_id, role) values ('role', 'granted', new.org_id, new.user_id, new.project_id, new.role);
           elsif tg_op = 'DELETE' then
             insert into authority_records (kind, change, org_id, user_id, project_id, role) values ('role', 'withdrawn', old.org_id, old.user_id, old.project_id, old.role);
           end if;
           return null;
         end $$`,
      "drop trigger if exists authority_role_assignments on role_assignments",
      "create trigger authority_role_assignments after insert or delete on role_assignments for each row execute function authority_from_role_assignments()",
      `create or replace function authority_from_role_definitions() returns trigger language plpgsql as $$
         begin
           if tg_op = 'INSERT' or new.stages is distinct from old.stages or new.actions is distinct from old.actions then
             insert into authority_records (kind, change, org_id, role, value, by_user_id) values ('role_definition', 'granted', new.org_id, new.role, jsonb_build_object('stages', new.stages::jsonb, 'actions', new.actions::jsonb), new.set_by);
           end if;
           return null;
         end $$`,
      "drop trigger if exists authority_role_definitions on role_definitions",
      "create trigger authority_role_definitions after insert or update on role_definitions for each row execute function authority_from_role_definitions()",
      `create or replace function authority_from_phase_approvers() returns trigger language plpgsql as $$
         begin
           if tg_op = 'INSERT' then
             insert into authority_records (kind, change, org_id, user_id, project_id, phase) values ('step_approver', 'granted', new.org_id, new.user_id, new.project_id, new.phase);
           elsif tg_op = 'DELETE' then
             insert into authority_records (kind, change, org_id, user_id, project_id, phase) values ('step_approver', 'withdrawn', old.org_id, old.user_id, old.project_id, old.phase);
           end if;
           return null;
         end $$`,
      "drop trigger if exists authority_phase_approvers on phase_approvers",
      "create trigger authority_phase_approvers after insert or delete on phase_approvers for each row execute function authority_from_phase_approvers()",
      `create or replace function authority_from_agents() returns trigger language plpgsql as $$
         begin
           if tg_op = 'INSERT' then
             insert into authority_records (kind, change, org_id, agent_id, by_user_id) values ('agent', case when new.status = 'active' then 'granted' else 'withdrawn' end, new.org_id, new.id, new.created_by);
           elsif new.status is distinct from old.status then
             insert into authority_records (kind, change, org_id, agent_id, by_user_id) values ('agent', case when new.status = 'active' then 'granted' else 'withdrawn' end, new.org_id, new.id, new.disabled_by);
           end if;
           return null;
         end $$`,
      "drop trigger if exists authority_agents on agents",
      "create trigger authority_agents after insert or update on agents for each row execute function authority_from_agents()",
      `create or replace function authority_from_agent_grants() returns trigger language plpgsql as $$
         begin
           if tg_op = 'INSERT' then
             insert into authority_records (kind, change, org_id, user_id, project_id, agent_id, grant_id, value, by_user_id) values ('agent_grant', case when new.revoked_at is null then 'granted' else 'withdrawn' end, new.org_id, new.grantor_user_id, new.project_id, new.agent_id, new.id, to_jsonb(new) - 'revoked_at' - 'revoked_by', new.grantor_user_id);
           elsif old.revoked_at is null and new.revoked_at is not null then
             insert into authority_records (kind, change, org_id, user_id, project_id, agent_id, grant_id, by_user_id) values ('agent_grant', 'withdrawn', new.org_id, new.grantor_user_id, new.project_id, new.agent_id, new.id, new.revoked_by);
           end if;
           return null;
         end $$`,
      "drop trigger if exists authority_agent_grants on agent_grants",
      "create trigger authority_agent_grants after insert or update on agent_grants for each row execute function authority_from_agent_grants()",
    ]),
  }),
  // W3-3 (owner-approved foundations plan, 19 Dec 2026): one correlation id
  // from what started a piece of work to each effect. It is the W1-5 id that
  // runs, run_events and model_calls already carry (migration 041), not a
  // second one (lib/request-trace.mjs says how it is made and read; migration
  // 048 renamed it the request trace id).
  // acted_for_records gets it: a gate decision carries the correlation id of
  // the work its card shows, else that of what started the decision (a Slack
  // press, a web request, a delegate agent API call), else its own id; an
  // effect carries its decision's. The table stays append-only (adding a
  // column fires no row trigger), and rows written before this migration
  // keep a null id and stay valid: the check is NOT VALID, so Postgres holds
  // every new row to it without reading the old ones.
  // gate_cards gets the run whose work the card shows and that run's
  // correlation id, so a decision on the card joins the work's chain.
  // Cards posted before this migration keep nulls.
  Object.freeze({
    id: "046-correlation-ids",
    statements: Object.freeze([
      "alter table acted_for_records add column if not exists correlation_id text",
      `do $$ begin
         if not exists (select 1 from pg_constraint where conname = 'acted_for_records_correlated') then
           alter table acted_for_records add constraint acted_for_records_correlated check (correlation_id is not null) not valid;
         end if;
       end $$`,
      "create index if not exists acted_for_records_by_correlation on acted_for_records (correlation_id, seq) where correlation_id is not null",
      "create index if not exists acted_for_records_by_follows on acted_for_records (follows) where follows is not null",
      "alter table gate_cards add column if not exists run_id uuid",
      "alter table gate_cards add column if not exists correlation_id text",
      "create index if not exists gate_cards_by_correlation on gate_cards (correlation_id) where correlation_id is not null",
    ]),
  }),
  // K2 (knowledge measurement): a read of an organisation's knowledge source
  // says who it was for and in which run, not only which document. actor:
  // the person the phase agent works for (users.id; null when the read had
  // no person). session_id: the phase agent's Eve session, which
  // agent_sessions maps to the agent and project and run_events to the step
  // run. document_path: the document's path inside its source, readable
  // without the Drive API. Rows written before this migration have none.
  Object.freeze({
    id: "047-knowledge-retrieval-context",
    statements: Object.freeze([
      "alter table knowledge_retrievals add column if not exists actor_user_id uuid references users(id)",
      "alter table knowledge_retrievals add column if not exists session_id text not null default ''",
      "alter table knowledge_retrievals add column if not exists document_path text not null default ''",
      "create index if not exists knowledge_retrievals_by_session on knowledge_retrievals (session_id, at)",
    ]),
  }),
  // Owner, 20 Dec 2026 (CD-056): two ids had names that would clash. The
  // correlation id of migrations 041 and 046 is the request trace id: it
  // follows one request (a Slack message, a web action, a delegate agent's
  // API call) through every gate decision, acted-for record, run, run event
  // and model call it causes (lib/request-trace.mjs). The per-session trace
  // id Eve passes (run_events.trace_id, migration 034) and its span id are
  // the Eve trace id and Eve span id. Only names change: every value stays,
  // and the append-only tables fire no row trigger on a rename. Each step
  // checks what is there first, so running it twice changes nothing.
  // runs_identity_kept() named the old column in its body and is written
  // again. The check acted_for_records_correlated becomes
  // acted_for_records_request_traced and stays NOT VALID.
  Object.freeze({
    id: "048-request-trace-ids",
    statements: Object.freeze([
      ...REQUEST_TRACE_COLUMNS.map((table) => renameColumnSql(table, "correlation_id", "request_trace_id")),
      renameColumnSql("run_events", "trace_id", "eve_trace_id"),
      renameColumnSql("run_events", "span_id", "eve_span_id"),
      ...REQUEST_TRACE_COLUMNS.map((table) => `alter index if exists ${table}_by_correlation rename to ${table}_by_request_trace`),
      `do $$ begin
         if exists (select 1 from pg_constraint where conname = 'acted_for_records_correlated')
            and not exists (select 1 from pg_constraint where conname = 'acted_for_records_request_traced') then
           alter table acted_for_records rename constraint acted_for_records_correlated to acted_for_records_request_traced;
         end if;
       end $$`,
      `create or replace function runs_identity_kept() returns trigger language plpgsql as $$
         begin
           if tg_op <> 'UPDATE' then
             raise exception 'runs keeps every run: % is refused', tg_op;
           end if;
           if new.id <> old.id or new.kind <> old.kind or new.legacy_table is distinct from old.legacy_table
              or new.legacy_id is distinct from old.legacy_id or new.started_at <> old.started_at
              or (old.parent_run_id is not null and new.parent_run_id is distinct from old.parent_run_id)
              or (old.request_trace_id is not null and new.request_trace_id is distinct from old.request_trace_id) then
             raise exception 'runs: a run''s identity is written once';
           end if;
           return new;
         end $$`,
    ]),
  }),
  // CD-057 (owner, 20 Dec 2026): model prices live in the database, the
  // single source of truth for pricing (lib/model-prices.mjs). The current
  // price of (vendor, model) is its newest row; a call whose model has no
  // row is refused before it is sent, with no default price. Rows are
  // written once and never changed (the database refuses UPDATE, DELETE and
  // TRUNCATE, as for spend_reservations); a new price is a new row
  // (scripts/prices.mjs refresh, run by hand). vendor: the platform the call
  // goes through (lib/model-route.mjs MODEL_ROUTES). model: the AI
  // Gateway-style id karant.ai calls with. host: the one host the vendor is
  // pinned to, when it is. Prices in US dollars per million tokens; a null
  // cache_read price charges cached tokens at the input price. source: the
  // URL the price was read from; fetched_at: when. The seed (SEED_MODEL_PRICES)
  // is written once, only into an empty table.
  Object.freeze({
    id: "049-model-prices",
    statements: Object.freeze([
      `create table if not exists model_prices (
         id ${UUID},
         seq bigint generated always as identity unique,
         vendor text not null check (vendor in ('gateway', 'openrouter')),
         model text not null check (length(btrim(model)) between 1 and 200),
         host text check (host is null or length(btrim(host)) between 1 and 100),
         input_usd_per_mtok numeric not null check (input_usd_per_mtok >= 0),
         output_usd_per_mtok numeric not null check (output_usd_per_mtok >= 0),
         cache_read_usd_per_mtok numeric check (cache_read_usd_per_mtok is null or cache_read_usd_per_mtok >= 0),
         source text not null check (length(btrim(source)) between 1 and 500),
         fetched_at timestamptz not null,
         recorded_at timestamptz not null default clock_timestamp())`,
      "create index if not exists model_prices_current on model_prices (vendor, model, recorded_at desc, seq desc)",
      `create or replace function model_prices_append_only() returns trigger language plpgsql as $$
         begin
           raise exception 'model_prices is append-only: % is refused', tg_op;
         end $$`,
      "drop trigger if exists model_prices_no_change on model_prices",
      "create trigger model_prices_no_change before update or delete on model_prices for each row execute function model_prices_append_only()",
      "drop trigger if exists model_prices_no_truncate on model_prices",
      "create trigger model_prices_no_truncate before truncate on model_prices for each statement execute function model_prices_append_only()",
      `insert into model_prices (vendor, model, host, input_usd_per_mtok, output_usd_per_mtok, cache_read_usd_per_mtok, source, fetched_at)
         select v.vendor, v.model, v.host, v.input::numeric, v.output::numeric, v.cache_read::numeric, v.source, v.fetched_at::timestamptz
           from (values
             ${SEED_MODEL_PRICES.map((p) => `(${sqlText(p.vendor)}, ${sqlText(p.model)}, ${sqlText(p.host)}, ${sqlText(p.input)}, ${sqlText(p.output)}, ${sqlText(p.cacheRead)}, ${sqlText(p.source)}, ${sqlText(p.fetchedAt)})`).join(",\n             ")}
           ) as v (vendor, model, host, input, output, cache_read, source, fetched_at)
          where not exists (select 1 from model_prices)`,
    ]),
  }),
  // CD-058 (owner, 20 Dec 2026): grader calibrations live in the platform's
  // database, the single source of truth, and a step may only use a
  // calibrated grader (lib/grader-gate.mjs). Three append-only tables:
  //   calibration_items     the items graders are calibrated on (seeded from
  //                         the manifest, SEED_CALIBRATION_ITEMS)
  //   grader_calibrations   one row per calibration run of one grader version
  //                         (its fingerprint, lib/grader-fingerprint.mjs), with
  //                         the pre-registered rule and its outcome
  //   calibration_verdicts  one verdict on one item by one rater: a label (a
  //                         rater's known verdict, counted only from a rater
  //                         allowed to confirm, lib/known-verdicts.mjs) or a
  //                         grading (a grader's verdict in a calibration run).
  //                         Every verdict names who gave it, and for a model its
  //                         model, reasoning effort and harness fingerprint, so
  //                         raters' agreement can be compared (taste.mjs).
  // Platform agents write them only through the limited role
  // calibration_price_writer, which this migration creates where it is
  // missing and which gets SELECT and INSERT on model_prices and these tables
  // and nothing else.
  Object.freeze({
    id: "050-grader-calibrations",
    statements: Object.freeze([
      `create table if not exists calibration_items (
         id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,99}$'),
         domain text not null check (length(btrim(domain)) between 1 and 50),
         kind text not null check (kind in ('reference', 'twin', 'trap')),
         artifact_sha256 text not null check (artifact_sha256 ~ '^[0-9a-f]{64}$'),
         description text not null check (length(btrim(description)) between 1 and 1000),
         created_at timestamptz not null default clock_timestamp())`,
      `create table if not exists grader_calibrations (
         id ${UUID},
         seq bigint generated always as identity unique,
         grader text not null check (grader ~ '^[a-z0-9][a-z0-9-]{0,99}$'),
         fingerprint text not null check (fingerprint ~ '^[0-9a-f]{64}$'),
         model text not null check (length(btrim(model)) between 1 and 200),
         reasoning text check (reasoning is null or length(btrim(reasoning)) between 1 and 20),
         item_set_hash text not null check (item_set_hash ~ '^[0-9a-f]{64}$'),
         rule jsonb not null,
         outcome text not null constraint grader_calibrations_outcome_check check (outcome in ('calibrated', 'not_calibrated')),
         agreement numeric not null check (agreement >= 0 and agreement <= 1),
         reasons jsonb not null default '[]'::jsonb check (jsonb_typeof(reasons) = 'array'),
         cost_usd numeric check (cost_usd is null or cost_usd >= 0),
         experiment_id text check (experiment_id is null or length(btrim(experiment_id)) between 1 and 200),
         ran_at timestamptz not null,
         recorded_at timestamptz not null default clock_timestamp(),
         check (outcome <> 'calibrated' or jsonb_array_length(reasons) = 0))`,
      "create index if not exists grader_calibrations_current on grader_calibrations (grader, fingerprint, ran_at desc, seq desc)",
      `create table if not exists calibration_verdicts (
         id ${UUID},
         seq bigint generated always as identity unique,
         item_id text not null references calibration_items(id),
         verdict text not null check (verdict in ('pass', 'fail', 'none')),
         role text not null constraint calibration_verdicts_role_check check (role in ('label', 'grading')),
         rater_kind text not null check (rater_kind in ('person', 'delegate_agent', 'platform_agent', 'grader')),
         rater_id text not null check (length(btrim(rater_id)) between 1 and 200),
         rater_tenant text check (rater_tenant is null or length(btrim(rater_tenant)) between 1 and 100),
         model text check (model is null or length(btrim(model)) between 1 and 200),
         reasoning text check (reasoning is null or length(btrim(reasoning)) between 1 and 20),
         harness_fingerprint text check (harness_fingerprint is null or length(btrim(harness_fingerprint)) between 1 and 200),
         calibration_run_id uuid references grader_calibrations(id),
         repeat integer check (repeat is null or repeat >= 1),
         detail jsonb not null default '{}'::jsonb check (jsonb_typeof(detail) = 'object'),
         recorded_at timestamptz not null default clock_timestamp(),
         check (role <> 'label' or (verdict in ('pass', 'fail') and rater_kind <> 'grader' and calibration_run_id is null and repeat is null)),
         check (role <> 'grading' or (rater_kind = 'grader' and calibration_run_id is not null and repeat is not null and model is not null and harness_fingerprint is not null)),
         check (rater_kind <> 'person' or (model is null and reasoning is null and harness_fingerprint is null)),
         check (rater_kind = 'person' or rater_tenant is null))`,
      "create index if not exists calibration_verdicts_by_item on calibration_verdicts (item_id, role, recorded_at desc, seq desc)",
      "create index if not exists calibration_verdicts_by_run on calibration_verdicts (calibration_run_id)",
      `create or replace function grader_calibration_tables_append_only() returns trigger language plpgsql as $$
         begin
           raise exception '% is append-only: % is refused', tg_table_name, tg_op;
         end $$`,
      ...CALIBRATION_TABLES.flatMap((table) => [
        `drop trigger if exists ${table}_no_change on ${table}`,
        `create trigger ${table}_no_change before update or delete on ${table} for each row execute function grader_calibration_tables_append_only()`,
        `drop trigger if exists ${table}_no_truncate on ${table}`,
        `create trigger ${table}_no_truncate before truncate on ${table} for each statement execute function grader_calibration_tables_append_only()`,
      ]),
      `insert into calibration_items (id, domain, kind, artifact_sha256, description)
         select v.id, v.domain, v.kind, v.artifact_sha256, v.description
           from (values
             ${SEED_CALIBRATION_ITEMS.map((item) => `(${sqlText(item.id)}, ${sqlText(item.domain)}, ${sqlText(item.kind)}, ${sqlText(item.artifactSha256)}, ${sqlText(item.description)})`).join(",\n             ")}
           ) as v (id, domain, kind, artifact_sha256, description)
          where not exists (select 1 from calibration_items c where c.id = v.id)`,
      // The author's verdicts, as labels of the platform agent zoe: recorded,
      // never counted as known verdicts unless the owner or a person the
      // owner names confirms them (lib/known-verdicts.mjs).
      `insert into calibration_verdicts (item_id, verdict, role, rater_kind, rater_id, detail)
         select v.item_id, v.verdict, 'label', 'platform_agent', 'zoe', jsonb_build_object('reason', 'The verdict the item was written to have (evals/grader-calibration/manifest.json), by its author. Not yet confirmed by a rater allowed to confirm known verdicts.')
           from (values
             ${SEED_CALIBRATION_ITEMS.map((item) => `(${sqlText(item.id)}, ${sqlText(item.authorVerdict)})`).join(",\n             ")}
           ) as v (item_id, verdict)
          where not exists (select 1 from calibration_verdicts c where c.role = 'label' and c.rater_kind = 'platform_agent' and c.rater_id = 'zoe' and c.item_id = v.item_id)`,
      // The limited role itself: created here so its whole definition is in
      // the repository (it was first made by hand in production on 20 Dec
      // 2026, with the same rights). It cannot log in; the migrating role may
      // switch into it. It reads and adds rows in model_prices and the
      // calibration tables, and nothing else.
      `do $$ begin
         if not exists (select 1 from pg_roles where rolname = '${CALIBRATION_WRITER_ROLE}') then
           create role ${CALIBRATION_WRITER_ROLE} nologin;
         end if;
       end $$`,
      `grant ${CALIBRATION_WRITER_ROLE} to current_user`,
      `grant usage on schema public to ${CALIBRATION_WRITER_ROLE}`,
      `grant select, insert on model_prices, ${CALIBRATION_TABLES.join(", ")} to ${CALIBRATION_WRITER_ROLE}`,
    ]),
  }),
  // Plan W2-5: guarded writes. Platform agents write through named commands
  // (lib/commands/, the `ob` command line), each authorised by mayDecide and
  // recorded as an acted-for record, over a limited login. This migration:
  //   - lets an acted-for record name a platform agent as who acted
  //     (actor_kind platform_agent, with its name) and the command line as
  //     the channel (cli), for the commands' actions (COMMAND_ACTIONS);
  //   - adds retirements, the only way a command "removes" something: a
  //     record that it is retired, written once, naming the acted-for record
  //     written in the same transaction (acted_for_id; not a foreign key, so
  //     that TRUNCATE of acted_for_records still meets its own refusal). The database refuses a
  //     retirement while something open still refers to its subject
  //     (retirement_refuses_open_references, which reads as the table's owner,
  //     so the limited role needs no read of those tables). A retired model
  //     price is no price: its model is not called until a newer price is
  //     added (lib/platform-store.mjs modelPrice);
  //   - gives the limited role CALIBRATION_WRITER_ROLE, where it exists, what
  //     the commands need: INSERT on acted_for_records and retirements, and
  //     EXECUTE on four narrow functions that answer what mayDecide asks for
  //     a platform action (COMMAND_AUTHORITY_FUNCTIONS), and no read of the
  //     identity, role or organisation tables. Its
  //     earlier rights (SELECT and INSERT on model_prices) are repeated here.
  //     Never UPDATE, DELETE or TRUNCATE anywhere.
  Object.freeze({
    id: "051-guarded-writes",
    statements: Object.freeze([
      "alter table acted_for_records add column if not exists platform_agent text",
      "alter table acted_for_records drop constraint if exists acted_for_records_actor_kind_check",
      `alter table acted_for_records add constraint acted_for_records_actor_kind_check check (actor_kind in ('person', 'delegate_agent', 'platform_agent'))`,
      "alter table acted_for_records drop constraint if exists acted_for_records_platform_agent_named",
      "alter table acted_for_records add constraint acted_for_records_platform_agent_named check ((actor_kind = 'platform_agent') = (platform_agent is not null and platform_agent ~ '^[a-z][a-z0-9-]{0,39}$'))",
      "alter table acted_for_records drop constraint if exists acted_for_records_channel_check",
      `alter table acted_for_records add constraint acted_for_records_channel_check check (channel in ('web', 'slack', 'agent-api', 'cli'))`,
      "alter table acted_for_records drop constraint if exists acted_for_records_action_check",
      "alter table acted_for_records add constraint acted_for_records_action_check check (action in ('phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart', 'run.check', 'run.retry', 'run.answer', 'project.create', 'prices.add', 'experiments.record', 'retire.model_price'))",
      `create table if not exists retirements (
         id ${UUID},
         seq bigint generated always as identity unique,
         kind text not null constraint retirements_kind_check check (kind in ('model_price')),
         subject_id text not null check (length(btrim(subject_id)) between 1 and 300),
         reason text not null check (length(btrim(reason)) between 1 and 500),
         acted_for_id uuid not null,
         retired_at timestamptz not null default clock_timestamp())`,
      "create index if not exists retirements_by_subject on retirements (kind, subject_id, retired_at desc)",
      `create or replace function retirements_append_only() returns trigger language plpgsql as $$
         begin
           raise exception 'retirements is append-only: % is refused', tg_op;
         end $$`,
      "drop trigger if exists retirements_no_change on retirements",
      "create trigger retirements_no_change before update or delete on retirements for each row execute function retirements_append_only()",
      "drop trigger if exists retirements_no_truncate on retirements",
      "create trigger retirements_no_truncate before truncate on retirements for each statement execute function retirements_append_only()",
      // A model price's subject id is "<vendor>:<model>". What still refers to
      // it: an open obligation whose subject names the model (and the vendor,
      // when it names one), or a spend reservation of the model that is not
      // settled or released yet (a call in flight). Runs and gate cards do not
      // name a model.
      `create or replace function retirement_refuses_open_references() returns trigger language plpgsql security definer set search_path from current as $$
         declare
           v_vendor text := split_part(new.subject_id, ':', 1);
           v_model text := substr(new.subject_id, length(split_part(new.subject_id, ':', 1)) + 2);
           v_found text;
         begin
           if new.kind = 'model_price' then
             select string_agg('obligation ' || o.key, ', ') into v_found from obligations o
              where o.state = 'open' and o.subject->>'model' = v_model and coalesce(o.subject->>'vendor', v_vendor) = v_vendor;
             if v_found is not null then
               raise exception 'refused: open references: %', v_found;
             end if;
             select string_agg('spend reservation ' || r.id::text, ', ') into v_found from spend_reservations r
              where r.kind = 'reserve' and r.model in (v_model, 'openrouter:' || v_model)
                and not exists (select 1 from spend_reservations f where f.follows = r.id);
             if v_found is not null then
               raise exception 'refused: open references: %', v_found;
             end if;
           end if;
           return new;
         end $$`,
      "drop trigger if exists retirements_open_references on retirements",
      "create trigger retirements_open_references before insert on retirements for each row execute function retirement_refuses_open_references()",
      // What mayDecide reads for a platform action, as four narrow functions
      // that run as their owner (CD-059: the limited role reads
      // no identity or role table itself). Each answers one question: whose
      // account an identity is, whether an account exists, which platform
      // roles it holds, and which organisation is the platform's own. No
      // names, no email, no organisation or project roles, no listing.
      `create or replace function command_user_by_identity(p_provider text, p_tenant text, p_external_id text) returns uuid
         language sql stable security definer set search_path from current as $$
         select e.user_id from external_identities e
          where e.provider = p_provider and e.tenant = coalesce(p_tenant, '') and e.external_id = p_external_id
          limit 1 $$`,
      `create or replace function command_user_exists(p_user uuid) returns boolean
         language sql stable security definer set search_path from current as $$
         select exists (select 1 from users where id = p_user) $$`,
      `create or replace function command_platform_roles(p_user uuid) returns text[]
         language sql stable security definer set search_path from current as $$
         select coalesce(array_agg(role order by role), '{}') from role_assignments
          where user_id = p_user and scope_type = 'platform' $$`,
      `create or replace function command_internal_org() returns uuid
         language sql stable security definer set search_path from current as $$
         select id from organizations where type = 'internal' order by created_at, key limit 1 $$`,
      ...COMMAND_AUTHORITY_FUNCTIONS.map((fn) => `revoke all on function ${fn} from public`),
      `do $$ begin
         if exists (select 1 from pg_roles where rolname = '${CALIBRATION_WRITER_ROLE}') then
           grant usage on schema public to ${CALIBRATION_WRITER_ROLE};
           grant select, insert on model_prices to ${CALIBRATION_WRITER_ROLE};
           grant insert on acted_for_records to ${CALIBRATION_WRITER_ROLE};
           grant select, insert on retirements to ${CALIBRATION_WRITER_ROLE};
           ${COMMAND_AUTHORITY_FUNCTIONS.map((fn) => `grant execute on function ${fn} to ${CALIBRATION_WRITER_ROLE};`).join("\n           ")}
         end if;
       end $$`,
    ]),
  }),
  // CD-061 (owner, 21 Dec 2026): workflow findings live in the platform's
  // database, not in projects/*/findings.md. Two append-only tables:
  //   workflow_findings        one row per finding: what happened, where it
  //                            was found and where it should have been caught.
  //                            Never changed.
  //   workflow_finding_events  each disposition and status a finding is given,
  //                            with the pull requests that carry it. The latest
  //                            event is the finding's state
  //                            (workflow_findings_current).
  // Written only through `ob findings record` and `ob findings mark`
  // (lib/commands/findings.mjs) over the limited role, which gets SELECT and
  // INSERT on both. FINDINGS_READER_ROLE, where it exists, may only read the
  // current findings: the GitHub check that every lesson cites a finding that
  // exists reads through it (scripts/check-lesson-findings.mjs).
  Object.freeze({
    id: "052-workflow-findings",
    statements: Object.freeze([
      "alter table acted_for_records drop constraint if exists acted_for_records_action_check",
      "alter table acted_for_records add constraint acted_for_records_action_check check (action in ('phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart', 'run.check', 'run.retry', 'run.answer', 'project.create', 'prices.add', 'experiments.record', 'retire.model_price', 'findings.record', 'findings.mark'))",
      `create table if not exists workflow_findings (
         id text primary key check (id ~ '^F-[0-9]{3,}$'),
         title text not null check (length(btrim(title)) between 1 and 300),
         found_in text not null check (length(btrim(found_in)) between 1 and 500),
         kind text not null constraint workflow_findings_kind_check check (kind in ('open question', 'platform bug', 'process gap', 'decision')),
         what_happened text not null check (length(btrim(what_happened)) between 1 and 5000),
         caught_in text not null check (length(btrim(caught_in)) between 1 and 1000),
         origin text check (origin is null or length(btrim(origin)) between 1 and 300),
         acted_for_id uuid not null,
         recorded_at timestamptz not null default clock_timestamp())`,
      `create table if not exists workflow_finding_events (
         id ${UUID},
         seq bigint generated always as identity unique,
         finding_id text not null references workflow_findings (id),
         disposition text not null constraint workflow_finding_events_disposition_check check (disposition in ('fixed', 'planned', 'temporary', 'accepted')),
         status text not null constraint workflow_finding_events_status_check check (status in ('open', 'closed')),
         detail text check (detail is null or length(btrim(detail)) between 1 and 5000),
         pull_requests integer[] not null default '{}',
         removal text check (removal is null or length(btrim(removal)) between 1 and 1000),
         acted_for_id uuid not null,
         recorded_at timestamptz not null default clock_timestamp(),
         constraint workflow_finding_events_fixed_names_pull_request check (disposition <> 'fixed' or cardinality(pull_requests) > 0),
         constraint workflow_finding_events_temporary_names_removal check (disposition <> 'temporary' or removal is not null))`,
      "create index if not exists workflow_finding_events_by_finding on workflow_finding_events (finding_id, seq desc)",
      `create or replace function workflow_findings_append_only() returns trigger language plpgsql as $$
         begin
           raise exception '% is append-only: % is refused', tg_table_name, tg_op;
         end $$`,
      ...["workflow_findings", "workflow_finding_events"].flatMap((table) => [
        `drop trigger if exists ${table}_no_change on ${table}`,
        `create trigger ${table}_no_change before update or delete on ${table} for each row execute function workflow_findings_append_only()`,
        `drop trigger if exists ${table}_no_truncate on ${table}`,
        `create trigger ${table}_no_truncate before truncate on ${table} for each statement execute function workflow_findings_append_only()`,
      ]),
      `create or replace view workflow_findings_current as
         select f.id, f.title, f.found_in, f.kind, f.what_happened, f.caught_in, f.origin, f.recorded_at,
                e.disposition, e.status, e.detail, e.pull_requests, e.removal, e.recorded_at as state_recorded_at
           from workflow_findings f
           left join lateral (select * from workflow_finding_events x where x.finding_id = f.id order by x.seq desc limit 1) e on true`,
      `do $$ begin
         if exists (select 1 from pg_roles where rolname = '${CALIBRATION_WRITER_ROLE}') then
           grant select, insert on workflow_findings, workflow_finding_events to ${CALIBRATION_WRITER_ROLE};
           grant select on workflow_findings_current to ${CALIBRATION_WRITER_ROLE};
         end if;
         if exists (select 1 from pg_roles where rolname = '${FINDINGS_READER_ROLE}') then
           grant usage on schema public to ${FINDINGS_READER_ROLE};
           grant select on workflow_findings_current to ${FINDINGS_READER_ROLE};
         end if;
       end $$`,
    ]),
  }),
  // CD-063 (owner, 21 Dec 2026): the Closure Agent reads a project's findings
  // from the database and writes what it notices there too.
  //   workflow_finding_projects   which project a finding was found in. Written
  //                               by `ob findings record` (a finding's
  //                               "project") or `ob findings link`.
  //   workflow_finding_proposals  a finding a phase agent proposes, with the
  //                               project. It is not a finding until the owner
  //                               or a platform agent records it with
  //                               `ob findings record` (its "proposal"), so
  //                               findings stay written only by ob (CD-061).
  // Both append-only, as the findings are.
  Object.freeze({
    id: "053-finding-projects-and-proposals",
    statements: Object.freeze([
      `create table if not exists workflow_finding_proposals (
         id ${UUID},
         seq bigint generated always as identity unique,
         project_key text not null check (project_key ~ '^[a-z0-9][a-z0-9-]*$'),
         title text not null check (length(btrim(title)) between 1 and 300),
         found_in text not null check (length(btrim(found_in)) between 1 and 500),
         kind text not null check (kind in ('open question', 'platform bug', 'process gap', 'decision')),
         what_happened text not null check (length(btrim(what_happened)) between 1 and 5000),
         caught_in text not null check (length(btrim(caught_in)) between 1 and 1000),
         proposed_by text not null check (proposed_by in ('closure')),
         for_principal text not null check (length(btrim(for_principal)) between 1 and 200),
         recorded_at timestamptz not null default clock_timestamp())`,
      "create index if not exists workflow_finding_proposals_by_project on workflow_finding_proposals (project_key, seq)",
      `create table if not exists workflow_finding_projects (
         finding_id text not null references workflow_findings (id),
         project_key text not null check (project_key ~ '^[a-z0-9][a-z0-9-]*$'),
         proposal_id uuid references workflow_finding_proposals (id),
         acted_for_id uuid not null,
         recorded_at timestamptz not null default clock_timestamp(),
         primary key (finding_id, project_key))`,
      "create index if not exists workflow_finding_projects_by_project on workflow_finding_projects (project_key)",
      ...["workflow_finding_proposals", "workflow_finding_projects"].flatMap((table) => [
        `drop trigger if exists ${table}_no_change on ${table}`,
        `create trigger ${table}_no_change before update or delete on ${table} for each row execute function workflow_findings_append_only()`,
        `drop trigger if exists ${table}_no_truncate on ${table}`,
        `create trigger ${table}_no_truncate before truncate on ${table} for each statement execute function workflow_findings_append_only()`,
      ]),
      `do $$ begin
         if exists (select 1 from pg_roles where rolname = '${CALIBRATION_WRITER_ROLE}') then
           grant select, insert on workflow_finding_projects to ${CALIBRATION_WRITER_ROLE};
           grant select on workflow_finding_proposals to ${CALIBRATION_WRITER_ROLE};
         end if;
       end $$`,
    ]),
  }),
  // CD-064 (owner, 21 Dec 2026): an experiment run incorrectly is marked
  // invalid through `ob experiments invalidate`, and valid again through
  // `ob experiments reinstate` (lib/commands/experiments.mjs). The verdicts
  // live in the experiments database; here only their acted-for records'
  // actions are added.
  Object.freeze({
    id: "054-experiment-validity-actions",
    statements: Object.freeze([
      "alter table acted_for_records drop constraint if exists acted_for_records_action_check",
      "alter table acted_for_records add constraint acted_for_records_action_check check (action in ('phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart', 'run.check', 'run.retry', 'run.answer', 'project.create', 'prices.add', 'experiments.record', 'retire.model_price', 'findings.record', 'findings.mark', 'experiments.invalidate', 'experiments.reinstate'))",
    ]),
  }),
  // CD-071 (owner, 21 Dec 2026): the company's decisions move from files to
  // the database, so what each phase agent is given can be queried and pushed
  // to it at the start of a run. First step: the same decisions as the files,
  // proven equal by a parity test (tests/decisions.test.mjs).
  //   decisions          one row per decision id (CD-nnn).
  //   decision_versions  each version of a decision as imported: the file's
  //                      text verbatim, the fields that choose who gets it,
  //                      and the acted-for record of the import. Added only,
  //                      never changed; the latest version is the decision.
  // Written only by `ob decisions import`, and from migration 061 `ob decisions
  // add | revise | supersede` (lib/commands/decisions.mjs).
  Object.freeze({
    id: "055-decisions",
    statements: Object.freeze([
      `create table if not exists decisions (
         id text primary key check (id ~ '^CD-[0-9]{3}$'),
         recorded_at timestamptz not null default clock_timestamp())`,
      `create table if not exists decision_versions (
         seq bigint generated always as identity primary key,
         decision_id text not null references decisions (id),
         version integer not null check (version >= 1),
         title text not null check (length(btrim(title)) between 1 and 300),
         status text not null check (status in ('proposed', 'approved', 'superseded')),
         audience text not null check (audience in ('delivery', 'platform')),
         phases text[] not null,
         path text not null check (path ~ '^decisions/CD-[0-9]{3}[.]md$'),
         source_text text not null,
         content_sha256 text not null check (content_sha256 ~ '^[0-9a-f]{64}$'),
         acted_for_id uuid not null,
         recorded_at timestamptz not null default clock_timestamp(),
         unique (decision_id, version))`,
      `create or replace view decisions_current as
         select distinct on (decision_id) decision_id, version, title, status, audience, phases, path, source_text, content_sha256, acted_for_id, recorded_at
           from decision_versions
          order by decision_id, version desc`,
      `create or replace function decisions_append_only() returns trigger language plpgsql as $$
         begin
           raise exception '% is append-only: import a new version instead', tg_table_name;
         end $$`,
      ...["decisions", "decision_versions"].flatMap((table) => [
        `drop trigger if exists ${table}_no_change on ${table}`,
        `create trigger ${table}_no_change before update or delete on ${table} for each row execute function decisions_append_only()`,
        `drop trigger if exists ${table}_no_truncate on ${table}`,
        `create trigger ${table}_no_truncate before truncate on ${table} for each statement execute function decisions_append_only()`,
      ]),
      "alter table acted_for_records drop constraint if exists acted_for_records_action_check",
      "alter table acted_for_records add constraint acted_for_records_action_check check (action in ('phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart', 'run.check', 'run.retry', 'run.answer', 'project.create', 'prices.add', 'experiments.record', 'retire.model_price', 'findings.record', 'findings.mark', 'experiments.invalidate', 'experiments.reinstate', 'decisions.import'))",
      `do $$ begin
         if exists (select 1 from pg_roles where rolname = '${CALIBRATION_WRITER_ROLE}') then
           grant select, insert on decisions, decision_versions to ${CALIBRATION_WRITER_ROLE};
           grant select on decisions_current to ${CALIBRATION_WRITER_ROLE};
         end if;
       end $$`,
    ]),
  }),
  // CD-071 step 2: a run of the step runner is given its decisions from the database when
  // it starts, and which version of each it was given is kept here, so any
  // run's output can be traced to the decisions it worked under. Added only.
  Object.freeze({
    id: "056-step-run-decisions",
    statements: Object.freeze([
      `create table if not exists step_run_decisions (
         step_run_id uuid not null references step_runs (id),
         decision_id text not null references decisions (id),
         version integer not null check (version >= 1),
         given_at timestamptz not null default clock_timestamp(),
         primary key (step_run_id, decision_id, version))`,
      "drop trigger if exists step_run_decisions_no_change on step_run_decisions",
      "create trigger step_run_decisions_no_change before update or delete on step_run_decisions for each row execute function decisions_append_only()",
      "drop trigger if exists step_run_decisions_no_truncate on step_run_decisions",
      "create trigger step_run_decisions_no_truncate before truncate on step_run_decisions for each statement execute function decisions_append_only()",
    ]),
  }),
  // CD-072 (owner, 21 Dec 2026): "maintain tokens for usage of our different tools
  // now. OB… CLI." A call of the ob command line may carry a delegate
  // agent's key (OB_AGENT_KEY, made on the Delegate agents page). The key
  // says who acts (the delegate agent, by its name as the platform agent) and
  // for whom (the person who issued the key): the call then needs no
  // AGENTCTL_AGENT or OB_FOR, and mayDecide judges the issuer. This function
  // answers for a key's hash, and only while the key is live (not revoked,
  // not expired, its delegate agent active). It returns no hash.
  Object.freeze({
    id: "057-command-agent-keys",
    statements: Object.freeze([
      `create or replace function command_agent_by_key(p_key_hash text)
         returns table (agent_id uuid, key_id uuid, agent_name text, org_id uuid, issued_by uuid)
         language sql stable security definer set search_path from current as $$
         select a.id, k.id, a.name, a.org_id, k.created_by
           from agent_keys k join agents a on a.org_id = k.org_id and a.id = k.agent_id
          where k.key_hash = p_key_hash and k.revoked_at is null
            and (k.expires_at is null or k.expires_at > now()) and a.status = 'active'
          limit 1 $$`,
      `revoke all on function ${COMMAND_KEY_FUNCTION} from public`,
      `do $$ begin
         if exists (select 1 from pg_roles where rolname = '${CALIBRATION_WRITER_ROLE}') then
           grant execute on function ${COMMAND_KEY_FUNCTION} to ${CALIBRATION_WRITER_ROLE};
         end if;
       end $$`,
    ]),
  }),
  // CD-073 (owner, 21 Dec 2026): "Give me UI where I can mint the key so I
  // can save it in Doppler… for these account level key… add it to my
  // account as well in my table schema." An account key belongs to one
  // person's account and is named for the platform agent that uses it. Only
  // its hash is kept: the person sees the key once, when it is made, and
  // keeps it (in Doppler); karant.ai keeps the hash to match it. A key acts
  // with its person's own permissions and no more. It is taken back by
  // revoking it (revoked_at), never deleted.
  Object.freeze({
    id: "058-account-keys",
    statements: Object.freeze([
      `create table if not exists account_keys (
         id ${UUID},
         user_id uuid not null references users(id),
         name text not null check (name ~ '^[a-z][a-z0-9-]{0,39}$'),
         key_hash text not null unique,
         created_at timestamptz not null default now(),
         expires_at timestamptz,
         revoked_at timestamptz)`,
      "create index if not exists account_keys_by_user on account_keys (user_id, created_at desc)",
      "alter table acted_for_records add column if not exists account_key_id uuid",
      `create or replace function command_account_by_key(p_key_hash text)
         returns table (key_id uuid, user_id uuid, name text)
         language sql stable security definer set search_path from current as $$
         select k.id, k.user_id, k.name from account_keys k
          where k.key_hash = p_key_hash and k.revoked_at is null
            and (k.expires_at is null or k.expires_at > now())
          limit 1 $$`,
      `revoke all on function ${COMMAND_ACCOUNT_KEY_FUNCTION} from public`,
      `do $$ begin
         if exists (select 1 from pg_roles where rolname = '${CALIBRATION_WRITER_ROLE}') then
           grant execute on function ${COMMAND_ACCOUNT_KEY_FUNCTION} to ${CALIBRATION_WRITER_ROLE};
         end if;
       end $$`,
    ]),
  }),
  // CD-075 (owner, 21 Dec 2026): ob accepts only account keys, so the limited
  // login no longer needs to look up a delegate agent's key. The function
  // stays for the record of migration 057; only the grant is taken back.
  Object.freeze({
    id: "059-ob-account-keys-only",
    statements: Object.freeze([
      `do $$ begin
         if exists (select 1 from pg_roles where rolname = '${CALIBRATION_WRITER_ROLE}') then
           revoke execute on function ${COMMAND_KEY_FUNCTION} from ${CALIBRATION_WRITER_ROLE};
         end if;
       end $$`,
    ]),
  }),
  // CD-076 (owner, 21 Dec 2026): "implement rotate key system… click roll
  // over… continue with the same permissions". A key rolled over names the
  // key that replaced it, and the limited login's lookup also answers when a
  // key expires, so ob can say so before it stops working.
  Object.freeze({
    id: "060-account-key-rollover",
    statements: Object.freeze([
      "alter table account_keys add column if not exists replaced_by uuid",
      `drop function if exists ${COMMAND_ACCOUNT_KEY_FUNCTION}`,
      `create function command_account_by_key(p_key_hash text)
         returns table (key_id uuid, user_id uuid, name text, expires_at timestamptz)
         language sql stable security definer set search_path from current as $$
         select k.id, k.user_id, k.name, k.expires_at from account_keys k
          where k.key_hash = p_key_hash and k.revoked_at is null
            and (k.expires_at is null or k.expires_at > now())
          limit 1 $$`,
      `revoke all on function ${COMMAND_ACCOUNT_KEY_FUNCTION} from public`,
      `do $$ begin
         if exists (select 1 from pg_roles where rolname = '${CALIBRATION_WRITER_ROLE}') then
           grant execute on function ${COMMAND_ACCOUNT_KEY_FUNCTION} to ${CALIBRATION_WRITER_ROLE};
         end if;
       end $$`,
    ]),
  }),
  // CD-071 step 3 (owner, 21 Dec 2026): decisions are written with `ob
  // decisions add | revise | supersede` (lib/commands/decisions.mjs), each
  // recorded under its own action; direct edits of the files are blocked.
  Object.freeze({
    id: "061-decision-write-actions",
    statements: Object.freeze([
      "alter table acted_for_records drop constraint if exists acted_for_records_action_check",
      "alter table acted_for_records add constraint acted_for_records_action_check check (action in ('phase.approve', 'phase.reject', 'phase.request_revision', 'design.restart', 'run.check', 'run.retry', 'run.answer', 'project.create', 'prices.add', 'experiments.record', 'retire.model_price', 'findings.record', 'findings.mark', 'experiments.invalidate', 'experiments.reinstate', 'decisions.import', 'decisions.add', 'decisions.revise', 'decisions.supersede'))",
    ]),
  }),
  // Org-brain-ui #211 follow-up (owner, through Farah, 21 Dec 2026): a person
  // who joined an organisation by web invitation before #656 is a member with
  // no organisation role, so the pages every member may read answer 403 (the
  // Delegate agents page, GET /web/agents). Every way in now gives a role
  // (lib/web-identity.mjs acceptInvitation, lib/slack-install.mjs addMember);
  // this gives org_member to each active member who holds no organisation
  // role at all. A member who is an admin or a project manager already holds
  // every permission org_member gives (lib/permissions.mjs) and is left as
  // they are, and so is a membership that was ended.
  Object.freeze({
    id: "062-backfill-org-member",
    statements: Object.freeze([
      `insert into role_assignments (user_id, role, scope_type, org_id)
       select m.user_id, 'org_member', 'organization', m.org_id
         from memberships m
        where m.status = 'active'
          and not exists (select 1 from role_assignments r
                           where r.user_id = m.user_id and r.org_id = m.org_id and r.scope_type = 'organization')
       on conflict do nothing`,
    ]),
  }),
  // The first slice of the database phase (vocabulary stage, execution plan
  // section 2; rulings agreed by Zoe, Hugo and Ivy on 24 Dec 2026). It adds no
  // table for a goal or for acceptance: both exist. What it adds:
  //  - A piece of goal evidence whose type is run_result may carry a LINE: the
  //    measure by name, the line (line_passes of line_of attempts), the bound
  //    (within bound_rounds rounds) and which runs count as attempts
  //    (attempt_stage, and attempt_project when not every project). It has the
  //    shape of a hypothesis's prediction and is not one: a hypothesis
  //    predicts and can be refuted; a goal requires and is met or not.
  //  - An evidence judgment is one kind of VERDICT ON A CASE by a party with
  //    the say (the approval at a gate is another kind, kept where the gates
  //    keep it). Who has the say over a goal: a platform owner, or a person a
  //    platform owner granted it to (goal_judgment_grants). The database
  //    refuses a judgment from anyone else. A tool may be recorded as what
  //    the judge checked with (checked_with), never as the judge: judged_by
  //    is a person.
  //  - New evidence lines name who or what checks them (checker_kind party
  //    or tool, checker_ref); the free text checked_by stays for older rows.
  //  - Every started unit run of the stage is an attempt (goal_attempts)
  //    unless a recorded reason excludes it (goal_attempt_exclusions); a
  //    stopped or failed run is counted, not dropped.
  //  - A line is read over a DECLARED BLOCK of runs (goal_evidence_blocks),
  //    never over the best recent runs: a block names its test case by the
  //    sha256 of the input and is recorded before its first run; the first
  //    line_of attempts on that case from then on are the ones counted, so
  //    running again cannot move a failure out of the count. met is true
  //    only when a platform owner accepted that test case
  //    (goal_test_case_acceptances); until then a reading is a rehearsal.
  //    Every reading says how many blocks were declared for the line, how
  //    many runs were made since the block began, how many were excluded,
  //    and how many of those were excluded after the run had stopped.
  //  - The say over a goal can end: a grant and its withdrawal are both
  //    rows, and the newest decides. Excluding a run needs the same say as
  //    judging. Nothing is renamed and nothing is deleted.
  Object.freeze({
    id: "064-goal-evidence-line",
    statements: Object.freeze([
      "alter table goal_evidence add column if not exists measure text",
      "alter table goal_evidence add column if not exists line_passes integer",
      "alter table goal_evidence add column if not exists line_of integer",
      "alter table goal_evidence add column if not exists bound_rounds integer",
      "alter table goal_evidence add column if not exists attempt_stage text",
      "alter table goal_evidence add column if not exists attempt_project text",
      "alter table goal_evidence add column if not exists checker_kind text",
      "alter table goal_evidence add column if not exists checker_ref text",
      `do $$ begin
         if not exists (select 1 from pg_constraint where conname = 'goal_evidence_line_shape') then
           alter table goal_evidence add constraint goal_evidence_line_shape check (
             (measure is null and line_passes is null and line_of is null and bound_rounds is null and attempt_stage is null and attempt_project is null)
             or (type = 'run_result' and measure = 'unit_accepted_within_rounds' and attempt_stage is not null and attempt_stage <> ''
                 and line_of > 0 and line_passes > 0 and line_passes <= line_of and bound_rounds > 0));
         end if;
         if not exists (select 1 from pg_constraint where conname = 'goal_evidence_checker_shape') then
           alter table goal_evidence add constraint goal_evidence_checker_shape check (
             (checker_kind is null and checker_ref is null)
             or (checker_kind in ('party', 'tool') and checker_ref is not null and length(trim(checker_ref)) > 0));
         end if;
       end $$`,
      `create or replace function goal_evidence_names_its_checker() returns trigger language plpgsql as $$
       begin
         if new.checker_kind is null then
           raise exception 'a new piece of goal evidence names who or what checks it: checker_kind (party or tool) and checker_ref';
         end if;
         return new;
       end $$`,
      "drop trigger if exists goal_evidence_checker on goal_evidence",
      "create trigger goal_evidence_checker before insert on goal_evidence for each row execute function goal_evidence_names_its_checker()",
      // The say over a goal, given and taken back by a platform owner. Rows
      // are only added; the newest row for a person and a goal decides.
      `create table if not exists goal_judgment_grants (
         id ${UUID},
         goal_key text not null references goals(key),
         user_id uuid not null references users(id),
         act text not null check (act in ('granted', 'withdrawn')), -- vocab-lint: ignore (the two acts on a grant)
         decided_by uuid not null references users(id),
         decided_at timestamptz not null default clock_timestamp())`,
      "create index if not exists goal_judgment_grants_by_person on goal_judgment_grants (goal_key, user_id, decided_at desc)",
      `create or replace function is_platform_owner(person uuid) returns boolean language sql stable as $$
         select exists (select 1 from role_assignments r where r.user_id = person and r.scope_type = 'platform' and r.role = 'platform_owner')
       $$`,
      `create or replace function has_goal_say(person uuid, goal text) returns boolean language sql stable as $$
         select is_platform_owner(person)
             or coalesce((select g.act = 'granted' from goal_judgment_grants g
                           where g.goal_key = goal and g.user_id = person
                           order by g.decided_at desc, g.id desc limit 1), false)
       $$`,
      `create or replace function goal_grant_by_an_owner() returns trigger language plpgsql as $$
       begin
         if not is_platform_owner(new.decided_by) then
           raise exception 'only a platform owner grants or withdraws the say over a goal';
         end if;
         return new;
       end $$`,
      "drop trigger if exists goal_judgment_grants_by_owner on goal_judgment_grants",
      "create trigger goal_judgment_grants_by_owner before insert on goal_judgment_grants for each row execute function goal_grant_by_an_owner()",
      "drop trigger if exists goal_judgment_grants_no_change on goal_judgment_grants",
      "create trigger goal_judgment_grants_no_change before update or delete on goal_judgment_grants for each row execute function workflow_findings_append_only()",
      "alter table evidence_judgments add column if not exists checked_with text not null default ''",
      `create or replace function evidence_judgment_by_one_with_the_say() returns trigger language plpgsql as $$
       begin
         if not has_goal_say(new.judged_by, new.goal_key) then
           raise exception 'this person has no say over %: a judgment is given by a platform owner or by a person an owner granted it to', new.goal_key;
         end if;
         return new;
       end $$`,
      "drop trigger if exists evidence_judgments_say on evidence_judgments",
      "create trigger evidence_judgments_say before insert on evidence_judgments for each row execute function evidence_judgment_by_one_with_the_say()",
      // A run left out of the count. It needs a reason, the same say as a
      // judgment, and a run that exists. after_outcome is set by the
      // database: true when the run had already stopped, so a reading can
      // show how many runs were left out once their result could be seen.
      `create table if not exists goal_attempt_exclusions (
         id ${UUID},
         run_key text not null,
         reason text not null check (length(trim(reason)) > 0),
         excluded_by uuid not null references users(id),
         excluded_at timestamptz not null default clock_timestamp(),
         after_outcome boolean not null default false)`,
      "create index if not exists goal_attempt_exclusions_by_run on goal_attempt_exclusions (run_key)",
      `create or replace function goal_attempt_exclusion_checked() returns trigger language plpgsql as $$
       declare run_stage text;
       begin
         select e.stage into run_stage from run_events e
          where e.kind = 'unit' and coalesce(e.step_run_id::text, e.attrs->>'playgroundRunId') = new.run_key limit 1;
         if not found then
           raise exception 'no recorded run has the key %', new.run_key;
         end if;
         if not (is_platform_owner(new.excluded_by)
                 or exists (select 1 from goal_evidence g where g.attempt_stage = run_stage and has_goal_say(new.excluded_by, g.goal_key))) then
           raise exception 'this person has no say over a goal that counts this run: a run is left out by a platform owner or by a person an owner granted the say to';
         end if;
         new.after_outcome := exists (select 1 from run_events e
           where e.kind = 'unit' and e.name = 'unit.stopped' and coalesce(e.step_run_id::text, e.attrs->>'playgroundRunId') = new.run_key);
         return new;
       end $$`,
      "drop trigger if exists goal_attempt_exclusions_checked on goal_attempt_exclusions",
      "create trigger goal_attempt_exclusions_checked before insert on goal_attempt_exclusions for each row execute function goal_attempt_exclusion_checked()",
      "drop trigger if exists goal_attempt_exclusions_no_change on goal_attempt_exclusions",
      "create trigger goal_attempt_exclusions_no_change before update or delete on goal_attempt_exclusions for each row execute function workflow_findings_append_only()",
      // A test case the owner accepted, or took back, named by the sha256 of
      // the input a run is given. Rows are only added; the newest decides.
      `create table if not exists goal_test_case_acceptances (
         id ${UUID},
         case_sha256 text not null check (case_sha256 ~ '^[0-9a-f]{64}$'),
         act text not null check (act in ('accepted', 'withdrawn')), -- vocab-lint: ignore (the two acts on a test case)
         note text not null default '',
         decided_by uuid not null references users(id),
         decided_at timestamptz not null default clock_timestamp())`,
      `create or replace function goal_test_case_by_an_owner() returns trigger language plpgsql as $$
       begin
         if not is_platform_owner(new.decided_by) then
           raise exception 'only a platform owner accepts a test case, or takes that back';
         end if;
         return new;
       end $$`,
      "drop trigger if exists goal_test_case_acceptances_by_owner on goal_test_case_acceptances",
      "create trigger goal_test_case_acceptances_by_owner before insert on goal_test_case_acceptances for each row execute function goal_test_case_by_an_owner()",
      "drop trigger if exists goal_test_case_acceptances_no_change on goal_test_case_acceptances",
      "create trigger goal_test_case_acceptances_no_change before update or delete on goal_test_case_acceptances for each row execute function workflow_findings_append_only()",
      // A declared block of runs for one line, on one test case, recorded
      // before its first run by a person with the say over the goal.
      `create table if not exists goal_evidence_blocks (
         id ${UUID},
         goal_key text not null,
         position integer not null,
         case_sha256 text not null check (case_sha256 ~ '^[0-9a-f]{64}$'),
         declared_by uuid not null references users(id),
         declared_at timestamptz not null default clock_timestamp(),
         foreign key (goal_key, position) references goal_evidence (goal_key, position))`,
      // One row for every unit run that STARTED: its first round's start. Its
      // key is the run of the step it belongs to, or the playground run. How
      // it stopped and in how many rounds come from the run's own
      // "unit.stopped" record; a run with none yet (still going, or died)
      // has an empty stop word. case_sha256 is the sha256 of the input the
      // run was given, where the run's start recorded it (a playground run
      // does); null says the input was not recorded.
      // The cost is what the run's records carry; null says none was recorded.
      "drop view if exists goal_evidence_readings",
      "drop view if exists goal_attempts",
      `create view goal_attempts as
       with keyed as (
         select e.*, coalesce(e.step_run_id::text, e.attrs->>'playgroundRunId') as run_key
           from run_events e where e.kind in ('unit', 'playground'))
       select s.run_key, s.stage, s.project_key, min(s.at) as started_at,
              coalesce((select t.outcome from keyed t where t.run_key = s.run_key and t.name = 'unit.stopped' order by t.at desc limit 1), '') as outcome,
              (select t.round from keyed t where t.run_key = s.run_key and t.name = 'unit.stopped' order by t.at desc limit 1) as rounds,
              (select sum(t.cost_usd) from keyed t where t.run_key = s.run_key and t.cost_usd is not null) as cost_usd,
              (select encode(sha256(convert_to(t.payload, 'UTF8')), 'hex') from keyed t
                where t.run_key = s.run_key and t.name = 'playground.run.started' and t.payload is not null order by t.at limit 1) as case_sha256,
              exists (select 1 from goal_attempt_exclusions x where x.run_key = s.run_key) as excluded,
              exists (select 1 from goal_attempt_exclusions x where x.run_key = s.run_key and x.after_outcome) as excluded_after_outcome
         from keyed s
        where s.kind = 'unit' and s.name = 'unit.round.started' and s.round = 1 and s.run_key is not null
        group by s.run_key, s.stage, s.project_key`,
      // One row for each declared block of each line (and one row with no
      // block for a line that has none yet). Counted: the first line_of
      // attempts on the block's test case that started after the block was
      // declared and are not excluded. met needs line_of counted attempts,
      // enough passes among them, and a test case the owner accepted.
      `create view goal_evidence_readings as
       select g.goal_key, g.position, g.measure, g.line_passes, g.line_of, g.bound_rounds, g.attempt_stage,
              b.id as block_id, b.case_sha256, b.declared_at,
              (select count(*) from goal_evidence_blocks b2 where b2.goal_key = g.goal_key and b2.position = g.position)::int as blocks_declared,
              coalesce(c.act = 'accepted', false) as case_accepted, -- vocab-lint: ignore (an act on a test case)
              count(a.run_key)::int as attempts,
              count(a.run_key) filter (where a.outcome = 'accepted' and a.rounds <= g.bound_rounds)::int as passes, -- vocab-lint: ignore (the unit's own stored stop word)
              count(a.run_key) filter (where a.cost_usd is null)::int as attempts_without_cost,
              sum(a.cost_usd) as cost_usd,
              coalesce(n.runs_since_declared, 0) as runs_since_declared,
              coalesce(n.excluded, 0) as excluded,
              coalesce(n.excluded_after_outcome, 0) as excluded_after_outcome,
              (count(a.run_key) >= g.line_of
               and count(a.run_key) filter (where a.outcome = 'accepted' and a.rounds <= g.bound_rounds) >= g.line_passes -- vocab-lint: ignore (the unit's own stored stop word)
               and coalesce(c.act = 'accepted', false)) as met, -- vocab-lint: ignore (an act on a test case)
              (b.id is not null and not coalesce(c.act = 'accepted', false)) as rehearsal -- vocab-lint: ignore (an act on a test case)
         from goal_evidence g
         left join goal_evidence_blocks b on b.goal_key = g.goal_key and b.position = g.position
         left join lateral (
           select k.act from goal_test_case_acceptances k where k.case_sha256 = b.case_sha256
            order by k.decided_at desc, k.id desc limit 1) c on true
         left join lateral (
           select count(*)::int as runs_since_declared,
                  count(*) filter (where t.excluded)::int as excluded,
                  count(*) filter (where t.excluded_after_outcome)::int as excluded_after_outcome
             from goal_attempts t
            where t.stage = g.attempt_stage and t.case_sha256 = b.case_sha256 and t.started_at >= b.declared_at
              and (g.attempt_project is null or t.project_key = g.attempt_project)) n on true
         left join lateral (
           select t.* from goal_attempts t
            where t.stage = g.attempt_stage and not t.excluded
              and t.case_sha256 = b.case_sha256 and t.started_at >= b.declared_at
              and (g.attempt_project is null or t.project_key = g.attempt_project)
            order by t.started_at asc limit g.line_of) a on true
        where g.measure is not null
        group by g.goal_key, g.position, g.measure, g.line_passes, g.line_of, g.bound_rounds, g.attempt_stage,
                 b.id, b.case_sha256, b.declared_at, c.act, n.runs_since_declared, n.excluded, n.excluded_after_outcome`,
      // Declared last, because it reads the readings: a block is declared by a
      // person with the say, for a piece of evidence that carries a line, and
      // not while a block for the same line and test case is short of its runs.
      `create or replace function goal_evidence_block_by_one_with_the_say() returns trigger language plpgsql as $$
       begin
         if not has_goal_say(new.declared_by, new.goal_key) then
           raise exception 'this person has no say over %: a block of runs is declared by a platform owner or by a person an owner granted the say to', new.goal_key;
         end if;
         if not exists (select 1 from goal_evidence g where g.goal_key = new.goal_key and g.position = new.position and g.measure is not null) then
           raise exception 'this piece of evidence carries no line to count runs against';
         end if;
         if exists (select 1 from goal_evidence_readings r
                     where r.goal_key = new.goal_key and r.position = new.position
                       and r.case_sha256 = new.case_sha256 and r.attempts < r.line_of) then
           raise exception 'a block for this line on this test case is still short of its runs: a second one would count the same runs';
         end if;
         new.declared_at := clock_timestamp();
         return new;
       end $$`,
      "drop trigger if exists goal_evidence_blocks_say on goal_evidence_blocks",
      "create trigger goal_evidence_blocks_say before insert on goal_evidence_blocks for each row execute function goal_evidence_block_by_one_with_the_say()",
      "drop trigger if exists goal_evidence_blocks_no_change on goal_evidence_blocks",
      "create trigger goal_evidence_blocks_no_change before update or delete on goal_evidence_blocks for each row execute function workflow_findings_append_only()",
    ]),
  }),
  // A run records what it was given (vocabulary stage, phase 2; the fifth of
  // the seven gaps in the tables, 24 Dec 2026). The unit's first round now
  // carries the sha256 of its input text (attrs.inputSha256) and, for a run
  // whose writer loads its inputs itself, the commit they are read from
  // (attrs.given.base.commit). The view of attempts reads both: an attempt's
  // test case is the recorded hash where there is one, and the hash of the
  // playground's stored input for runs made before this; base_commit is new,
  // and null for a run that recorded none. Only the view changes: no table,
  // no row.
  Object.freeze({
    id: "065-run-inputs",
    statements: Object.freeze([
      `create or replace view goal_attempts as
       with keyed as (
         select e.*, coalesce(e.step_run_id::text, e.attrs->>'playgroundRunId') as run_key
           from run_events e where e.kind in ('unit', 'playground'))
       select s.run_key, s.stage, s.project_key, min(s.at) as started_at,
              coalesce((select t.outcome from keyed t where t.run_key = s.run_key and t.name = 'unit.stopped' order by t.at desc limit 1), '') as outcome,
              (select t.round from keyed t where t.run_key = s.run_key and t.name = 'unit.stopped' order by t.at desc limit 1) as rounds,
              (select sum(t.cost_usd) from keyed t where t.run_key = s.run_key and t.cost_usd is not null) as cost_usd,
              coalesce(
                (select t.attrs->>'inputSha256' from keyed t
                  where t.run_key = s.run_key and t.name = 'unit.round.started' and t.round = 1 and t.attrs->>'inputSha256' is not null order by t.at limit 1),
                (select encode(sha256(convert_to(t.payload, 'UTF8')), 'hex') from keyed t
                  where t.run_key = s.run_key and t.name = 'playground.run.started' and t.payload is not null order by t.at limit 1)) as case_sha256,
              exists (select 1 from goal_attempt_exclusions x where x.run_key = s.run_key) as excluded,
              exists (select 1 from goal_attempt_exclusions x where x.run_key = s.run_key and x.after_outcome) as excluded_after_outcome,
              (select t.attrs->'given'->'base'->>'commit' from keyed t
                where t.run_key = s.run_key and t.name = 'unit.round.started' and t.round = 1 order by t.at limit 1) as base_commit
         from keyed s
        where s.kind = 'unit' and s.name = 'unit.round.started' and s.round = 1 and s.run_key is not null
        group by s.run_key, s.stage, s.project_key`,
    ]),
  }),
]);

// Brings a database up to date. db: { query(text, params) -> { rows } }.
// Returns the ids of the migrations it applied.
export async function ensureSchema(db) {
  await db.query("create table if not exists schema_migrations (id text primary key, applied_at timestamptz not null default now())", []);
  const done = new Set((await db.query("select id from schema_migrations", [])).rows.map((row) => row.id));
  const applied = [];
  for (const migration of MIGRATIONS) {
    if (done.has(migration.id)) continue;
    for (const statement of migration.statements) await db.query(statement, []);
    await db.query("insert into schema_migrations (id) values ($1) on conflict (id) do nothing", [migration.id]);
    applied.push(migration.id);
  }
  return applied;
}
