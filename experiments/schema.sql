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

create index if not exists experiment_results_experiment on experiment_results (experiment_id);
create index if not exists experiment_findings_experiment on experiment_findings (experiment_id, kind);
create index if not exists experiment_evidence_experiment on experiment_evidence (experiment_id);
create index if not exists experiments_tags on experiments using gin (tags);

-- Compare arms: one row per arm and metric, with the evidence link.
create or replace view experiment_comparison as
select e.id as experiment_id, e.name as experiment, a.key as arm, a.label as arm_label, a.role, a.status as arm_status,
       m.key as metric, m.name as metric_name, m.unit, m.direction, m.primary_metric,
       r.value, r.value_text, r.note, ev.kind as evidence_kind, ev.url as evidence_url
  from experiments e
  join experiment_arms a on a.experiment_id = e.id
  join experiment_metrics m on m.experiment_id = e.id
  left join experiment_results r on r.arm_id = a.id and r.metric_id = m.id
  left join experiment_evidence ev on ev.id = r.evidence_id;

-- Trace a claim: each thesis, the findings that bear on it, and their evidence.
create or replace view thesis_trace as
select t.id as thesis_id, t.statement as thesis, t.status as thesis_status, te.stance,
       f.experiment_id, f.kind as finding_kind, f.statement as finding,
       ev.kind as evidence_kind, ev.title as evidence_title, ev.url as evidence_url
  from theses t
  join thesis_evidence te on te.thesis_id = t.id
  join experiment_findings f on f.id = te.finding_id
  left join lateral unnest(f.evidence_ids) as eid(id) on true
  left join experiment_evidence ev on ev.id = eid.id;
