-- W3-2: the read query behind evals/stop-policy/fixtures/<date>.json.
-- Production platform database (neondb), SELECT only. One row per gate card,
-- with no personal data: the project is an anonymised label (P01, P02, ...
-- in order of its first card), and the decider is only a kind.
with cards as (
  select c.*, coalesce(c.project_id::text, c.project_key) as project_ref
    from gate_cards c
), firsts as (
  select project_ref, min(posted_at) as first_at from cards group by project_ref
), labels as (
  select project_ref, 'P' || lpad(dense_rank() over (order by first_at, project_ref)::text, 2, '0') as project
    from firsts
), deciders as (
  -- A delegate agent's or a person's decision on the web or the agent API (from 15 Dec).
  select a.detail::jsonb ->> 'project' as project_key, a.detail::jsonb ->> 'stage' as stage,
         (a.detail::jsonb ->> 'pr')::int as pr, a.detail::jsonb ->> 'head' as head,
         a.detail::jsonb ->> 'outcome' as outcome,
         case a.detail::jsonb ->> 'by' when 'delegate-agent' then 'delegate_agent' when 'person' then 'person' else 'unknown' end as kind
    from audit_events a where a.action = 'gate.decision'
), presses as (
  -- A person's button press on Slack (8 to 12 Dec).
  select a.detail::jsonb ->> 'channel' as channel_id, a.detail::jsonb ->> 'message' as message_ts,
         a.detail::jsonb ->> 'status' as status
    from audit_events a
   where a.action = 'slack.press-result' and a.detail::jsonb ->> 'control' in ('gate:approve', 'gate:revise', 'gate:reject')
)
select l.project, c.stage, c.pr, c.state, c.decision,
       c.posted_at, c.updated_at as decided_at,
       case
         when c.decision is null then null
         when exists (select 1 from deciders d where d.project_key = c.project_key and d.stage = c.stage and d.pr = c.pr
                        and d.head = left(c.head_sha, 12) and d.outcome = c.decision and d.kind = 'delegate_agent') then 'delegate_agent'
         when exists (select 1 from deciders d where d.project_key = c.project_key and d.stage = c.stage and d.pr = c.pr
                        and d.head = left(c.head_sha, 12) and d.outcome = c.decision and d.kind = 'person') then 'person'
         when exists (select 1 from presses p where p.channel_id = c.channel_id and p.message_ts = c.message_ts
                        and p.status = c.decision) then 'person'
         else 'unknown'
       end as decider
  from cards c join labels l using (project_ref)
 order by l.project, c.stage, coalesce(c.updated_at, c.posted_at), c.posted_at;

-- The other loops' counts (fixture "otherLoops"):
-- select kind, status, round, fixes, count(*), min(started_at), max(started_at) from step_runs group by 1, 2, 3, 4;
-- select count(*) from step_runs where error ilike 'checks failed%';
-- select kind, stop_reason, count(*) from runs group by 1, 2;
-- select count(*) from run_events where name like 'unit.%';
-- select count(*), count(cost_usd), count(step_run_id), count(run_id), count(request_trace_id), min(at), max(at) from model_calls;
