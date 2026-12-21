-- The experiments database (Neon project "org-brain", database "experiments").
-- Owner, 2026-12-10: every experiment karant.ai runs is recorded here, so
-- that its thesis is built from evidence: each claim traces back through a
-- finding to the results and evidence that support it.
--
-- Apply with: psql "$EXPERIMENTS_DATABASE_URL" -f experiments/schema.sql
-- Every statement is idempotent. See experiments/README.md.

-- An experiment: what it asks, how it is run, and what it concluded.
create table if not exists experiments (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]*$'),
  name text not null,
  purpose text not null,
  hypothesis text,
  research_question text,
  methodology text not null,
  -- Settings shared by every arm (budget, retries, workflow, data used).
  configuration jsonb not null default '{}'::jsonb,
  status text not null default 'planned' check (status in ('planned', 'running', 'concluded', 'abandoned')),
  -- One-paragraph answer to the research question, once concluded.
  conclusion text,
  owner text,
  -- Where the work happened: issues, pull requests, Slack threads.
  links jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- An arm: one approach compared in the experiment (a model, a prompt, a
-- pipeline), with the configuration that makes it different.
create table if not exists experiment_arms (
  id bigint generated always as identity primary key,
  experiment_id text not null references experiments (id) on delete cascade,
  key text not null check (key ~ '^[a-z0-9][a-z0-9-]*$'),
  label text not null,
  role text not null default 'candidate' check (role in ('candidate', 'baseline', 'control')),
  configuration jsonb not null default '{}'::jsonb,
  status text not null default 'planned' check (status in ('planned', 'running', 'completed', 'failed', 'dropped')),
  -- Why it failed or was dropped.
  status_reason text,
  unique (experiment_id, key)
);

-- A metric the experiment is judged on, defined before results come in.
create table if not exists experiment_metrics (
  id bigint generated always as identity primary key,
  experiment_id text not null references experiments (id) on delete cascade,
  key text not null check (key ~ '^[a-z0-9][a-z0-9_]*$'),
  name text not null,
  unit text,
  direction text not null check (direction in ('higher_is_better', 'lower_is_better', 'informational')),
  description text,
  primary_metric boolean not null default false,
  unique (experiment_id, key)
);

-- Evidence: something anyone can open again to check a result: a Figma
-- file, a pull request, an issue comment, a query and its output, a log.
create table if not exists experiment_evidence (
  id bigint generated always as identity primary key,
  experiment_id text not null references experiments (id) on delete cascade,
  arm_id bigint references experiment_arms (id) on delete cascade,
  kind text not null check (kind in ('figma', 'pull_request', 'issue_comment', 'slack_thread', 'query', 'log', 'document', 'screenshot', 'other')),
  title text not null,
  url text,
  -- What it shows, or the query and its output, quoted.
  detail text,
  captured_at timestamptz not null default now()
);

-- A result: one metric's value for one arm, with the evidence it comes from.
create table if not exists experiment_results (
  id bigint generated always as identity primary key,
  experiment_id text not null references experiments (id) on delete cascade,
  arm_id bigint not null references experiment_arms (id) on delete cascade,
  metric_id bigint not null references experiment_metrics (id) on delete cascade,
  value numeric,
  -- For a result that is not a number, or a missing one ("no file").
  value_text text,
  evidence_id bigint references experiment_evidence (id) on delete set null,
  note text,
  recorded_at timestamptz not null default now(),
  check (value is not null or value_text is not null),
  unique (arm_id, metric_id)
);

-- A finding: an observation, conclusion, limitation or follow-up, with the
-- evidence behind it. A follow-up may name the experiment that takes it up.
create table if not exists experiment_findings (
  id bigint generated always as identity primary key,
  experiment_id text not null references experiments (id) on delete cascade,
  arm_id bigint references experiment_arms (id) on delete cascade,
  kind text not null check (kind in ('observation', 'conclusion', 'limitation', 'follow_up')),
  statement text not null,
  evidence_ids bigint[] not null default '{}',
  follow_up_experiment_id text references experiments (id) on delete set null,
  created_at timestamptz not null default now()
);

-- The thesis: claims karant.ai holds about how to build software with
-- agents, each tested against findings over time.
create table if not exists theses (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]*$'),
  statement text not null,
  status text not null default 'proposed' check (status in ('proposed', 'supported', 'contested', 'refuted', 'retired')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- How a finding bears on a claim.
create table if not exists thesis_evidence (
  thesis_id text not null references theses (id) on delete cascade,
  finding_id bigint not null references experiment_findings (id) on delete cascade,
  stance text not null check (stance in ('supports', 'contradicts', 'qualifies')),
  note text,
  primary key (thesis_id, finding_id)
);

-- Validity (owner, 21 Dec 2026, CD-064): whether an experiment, or one of
-- its arms, was run correctly. A separate question from what it showed: an
-- experiment run correctly may be negative or inconclusive and still counts;
-- an invalid one counts for nothing, whatever it showed, and is kept only for
-- its lesson. Each verdict is a new row, never a change, with when it was
-- given (recorded_at) and the platform's acted-for record behind it; the
-- latest verdict for the experiment, or for the arm, is the one that holds.
-- No verdict means valid as recorded. Written only by
-- `ob experiments invalidate` and `ob experiments reinstate`.
create table if not exists experiment_validity_events (
  id bigint generated always as identity primary key,
  experiment_id text not null references experiments (id),
  -- null: the whole experiment.
  arm_key text,
  verdict text not null check (verdict in ('invalid', 'valid')),
  -- What was wrong. Only an invalid verdict has one.
  reason_kind text check (reason_kind in ('setup', 'methodology', 'measurement', 'data', 'analysis')),
  reason text not null check (length(btrim(reason)) between 1 and 5000),
  -- How anyone can see it for themselves: a link, or the check and its output.
  evidence text not null check (length(btrim(evidence)) between 1 and 5000),
  -- The experiment that replaces this one, run correctly.
  superseded_by text references experiments (id),
  -- The person it was decided for, and the acted-for record in the
  -- platform's database.
  for_principal text not null check (length(btrim(for_principal)) between 1 and 200),
  acted_for_id uuid not null,
  recorded_at timestamptz not null default clock_timestamp(),
  foreign key (experiment_id, arm_key) references experiment_arms (experiment_id, key),
  check ((verdict = 'invalid') = (reason_kind is not null)),
  check (superseded_by is null or superseded_by <> experiment_id)
);

create or replace function experiment_validity_append_only() returns trigger language plpgsql as $$
begin
  raise exception '% is append-only: add a new row instead', tg_table_name;
end $$;
drop trigger if exists experiment_validity_no_change on experiment_validity_events;
create trigger experiment_validity_no_change before update or delete on experiment_validity_events
  for each row execute function experiment_validity_append_only();
drop trigger if exists experiment_validity_no_truncate on experiment_validity_events;
create trigger experiment_validity_no_truncate before truncate on experiment_validity_events
  for each statement execute function experiment_validity_append_only();

-- A single run (owner, 21 Dec 2026, CD-065): one task given once to one arm,
-- with what it cost and how it was graded. experiment_results holds one value
-- per arm and metric; routing a task to a model needs the runs underneath,
-- so the cost and quality of each model on each task can be estimated and
-- the estimate checked against new runs. Added only, never changed; written
-- by `ob experiments runs`.
create table if not exists experiment_runs (
  id bigint generated always as identity primary key,
  experiment_id text not null references experiments (id),
  arm_key text not null,
  -- The task or question, as the experiment names it (m1, srs-1, ...).
  task_key text not null check (task_key ~ '^[a-z0-9][a-z0-9_.-]*$'),
  repeat integer not null check (repeat >= 1),
  -- The model that served the run, as its vendor names it, and the vendor.
  model text not null check (length(btrim(model)) between 1 and 200),
  vendor text,
  outcome text not null check (outcome in ('completed', 'failed', 'timed_out')),
  input_tokens bigint check (input_tokens >= 0),
  output_tokens bigint check (output_tokens >= 0),
  cache_read_tokens bigint check (cache_read_tokens >= 0),
  cache_write_tokens bigint check (cache_write_tokens >= 0),
  cost_usd numeric(14, 8) check (cost_usd >= 0),
  duration_ms bigint check (duration_ms >= 0),
  turns integer check (turns >= 0),
  -- The grade, from 0 to 1, and what gave it (a script, a grader, a person).
  score numeric check (score between 0 and 1),
  grader text,
  -- Anything else the run reported: tool calls, what the grader found missing.
  detail jsonb not null default '{}'::jsonb,
  -- Where the run's own output is kept, if anywhere.
  evidence text,
  run_at timestamptz,
  recorded_at timestamptz not null default clock_timestamp(),
  foreign key (experiment_id, arm_key) references experiment_arms (experiment_id, key),
  unique (experiment_id, arm_key, task_key, repeat),
  check (score is null or grader is not null)
);
create index if not exists experiment_runs_task on experiment_runs (task_key, model);
drop trigger if exists experiment_runs_no_change on experiment_runs;
create trigger experiment_runs_no_change before update or delete on experiment_runs
  for each row execute function experiment_validity_append_only();
drop trigger if exists experiment_runs_no_truncate on experiment_runs;
create trigger experiment_runs_no_truncate before truncate on experiment_runs
  for each statement execute function experiment_validity_append_only();

create index if not exists experiment_results_experiment on experiment_results (experiment_id);
create index if not exists experiment_findings_experiment on experiment_findings (experiment_id, kind);
create index if not exists experiment_evidence_experiment on experiment_evidence (experiment_id);
create index if not exists experiments_tags on experiments using gin (tags);

-- The verdict that holds for each experiment (arm_key null) and each arm
-- that has one: the latest.
create or replace view experiment_validity as
select distinct on (experiment_id, coalesce(arm_key, ''))
       experiment_id, arm_key, verdict, reason_kind, reason, evidence, superseded_by, for_principal, acted_for_id, recorded_at
  from experiment_validity_events
 order by experiment_id, coalesce(arm_key, ''), id desc;

-- Each arm's validity: invalid when its experiment or the arm itself is.
create or replace view experiment_arm_validity as
select a.experiment_id, a.key as arm,
       case when ve.verdict = 'invalid' or va.verdict = 'invalid' then 'invalid' else 'valid' end as validity,
       coalesce(case when ve.verdict = 'invalid' then ve.reason_kind end, case when va.verdict = 'invalid' then va.reason_kind end) as invalid_reason_kind,
       coalesce(case when ve.verdict = 'invalid' then ve.reason end, case when va.verdict = 'invalid' then va.reason end) as invalid_reason,
       coalesce(case when ve.verdict = 'invalid' then ve.recorded_at end, case when va.verdict = 'invalid' then va.recorded_at end) as invalidated_at,
       ve.superseded_by
  from experiment_arms a
  left join experiment_validity ve on ve.experiment_id = a.experiment_id and ve.arm_key is null
  left join experiment_validity va on va.experiment_id = a.experiment_id and va.arm_key = a.key;

-- Compare arms: one row per arm and metric, with the evidence link and
-- whether the arm's result may be used.
create or replace view experiment_comparison as
select e.id as experiment_id, e.name as experiment, a.key as arm, a.label as arm_label, a.role, a.status as arm_status,
       m.key as metric, m.name as metric_name, m.unit, m.direction, m.primary_metric,
       r.value, r.value_text, r.note, ev.kind as evidence_kind, ev.url as evidence_url,
       v.validity, v.invalid_reason_kind, v.invalid_reason
  from experiments e
  join experiment_arms a on a.experiment_id = e.id
  join experiment_metrics m on m.experiment_id = e.id
  join experiment_arm_validity v on v.experiment_id = e.id and v.arm = a.key
  left join experiment_results r on r.arm_id = a.id and r.metric_id = m.id
  left join experiment_evidence ev on ev.id = r.evidence_id;

-- What analysis and decisions read: the comparison without invalid arms.
create or replace view usable_experiment_comparison as
select * from experiment_comparison where validity = 'valid';

-- Trace a claim: each thesis, the findings that bear on it, and their
-- evidence. finding_valid is false for a finding from an invalid experiment
-- or arm: it may not support or contradict anything.
create or replace view thesis_trace as
select t.id as thesis_id, t.statement as thesis, t.status as thesis_status, te.stance,
       f.experiment_id, f.kind as finding_kind, f.statement as finding,
       ev.kind as evidence_kind, ev.title as evidence_title, ev.url as evidence_url,
       not exists (
         select 1 from experiment_validity x
          where x.experiment_id = f.experiment_id and x.verdict = 'invalid'
            and (x.arm_key is null or x.arm_key = (select key from experiment_arms where id = f.arm_id))
       ) as finding_valid
  from theses t
  join thesis_evidence te on te.thesis_id = t.id
  join experiment_findings f on f.id = te.finding_id
  left join lateral unnest(f.evidence_ids) as eid(id) on true
  left join experiment_evidence ev on ev.id = eid.id;

-- What routing and analysis read: each run of a valid arm, with its
-- experiment and arm.
create or replace view usable_experiment_runs as
select r.*, a.label as arm_label, a.role as arm_role
  from experiment_runs r
  join experiment_arms a on a.experiment_id = r.experiment_id and a.key = r.arm_key
  join experiment_arm_validity v on v.experiment_id = r.experiment_id and v.arm = r.arm_key
 where v.validity = 'valid';
