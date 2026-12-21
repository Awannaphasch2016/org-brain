-- Agent bus: Neon project "org-brain", branch "production", database "agent_bus".
-- A database of its own, separate from the app's "neondb" (as developer_reports is).
-- Created 2026-12-12. Design: docs/agent-bus/README.md. CLI: scripts/agentctl.mjs.

CREATE TABLE agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE CHECK (name ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
  role text NOT NULL,
  responsibilities text,
  active boolean NOT NULL DEFAULT true,
  self_marker text,
  setup_path text,
  setup_commit text,
  setup_sha256 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE agents IS 'Persistent agent identities. A session operates an agent; the agent outlives its sessions.';
COMMENT ON COLUMN agents.responsibilities IS 'What the agent is responsible for, in a sentence or two; asked when a session registers it (agentctl join).';
COMMENT ON COLUMN agents.self_marker IS 'Text that marks the agent''s own GitHub comments (e.g. <!-- slack-user -->), so its own posts never become work for itself.';

CREATE TABLE agent_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id uuid NOT NULL REFERENCES agents(id),
  claude_session_id text NOT NULL,
  host text NOT NULL DEFAULT '',
  started_at timestamptz NOT NULL DEFAULT now(),
  last_heartbeat_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  end_reason text CHECK (end_reason IN ('ended','expired','replaced','handed_off')),
  name text
);
CREATE UNIQUE INDEX agent_sessions_one_live ON agent_sessions (agent_id) WHERE ended_at IS NULL;
-- One Claude session operates one agent.
CREATE UNIQUE INDEX agent_sessions_live_claude_session ON agent_sessions (claude_session_id) WHERE ended_at IS NULL;
COMMENT ON TABLE agent_sessions IS 'Claude Code sessions operating agents. At most one live (ended_at IS NULL) session per agent.';

CREATE TABLE subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id uuid NOT NULL REFERENCES agents(id),
  source text NOT NULL DEFAULT 'github' CHECK (source IN ('github', 'slack', 'agent')),
  repo text,
  label text NOT NULL,
  event_kinds text[],
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (agent_id, source, repo, label)
);
COMMENT ON TABLE subscriptions IS 'Durable subscriptions: an agent receives a work item for each event on its topic (source + repo + label). repo NULL = any repo; event_kinds NULL = all kinds (values like issue_comment.created).';

CREATE TABLE events (
  id bigserial PRIMARY KEY,
  source text NOT NULL,
  delivery_id text NOT NULL UNIQUE,
  repo text NOT NULL,
  kind text NOT NULL,
  action text NOT NULL,
  subject integer,
  labels text[] NOT NULL DEFAULT '{}',
  actor text,
  title text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  url text,
  payload jsonb NOT NULL DEFAULT '{}',
  occurred_at timestamptz,
  received_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX events_received_at ON events (received_at);
COMMENT ON TABLE events IS 'Immutable event log. delivery_id deduplicates redeliveries. Rows older than 30 days are purged; work items keep their own copy of title/summary/url.';

CREATE TABLE work_items (
  id bigserial PRIMARY KEY,
  agent_id uuid NOT NULL REFERENCES agents(id),
  subscription_id uuid REFERENCES subscriptions(id) ON DELETE SET NULL,
  event_id bigint REFERENCES events(id) ON DELETE SET NULL,
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  url text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','claimed','done','failed','cancelled')),
  claimed_session_id uuid REFERENCES agent_sessions(id),
  lease_until timestamptz,
  attempts integer NOT NULL DEFAULT 0,
  progress jsonb NOT NULL DEFAULT '[]',
  result text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX work_items_once ON work_items (subscription_id, event_id) WHERE subscription_id IS NOT NULL AND event_id IS NOT NULL;
CREATE INDEX work_items_queue ON work_items (agent_id, status, id);
COMMENT ON TABLE work_items IS 'Per-agent work queue. Claimed with a lease; progress holds checkpoints so a replacement session can resume. Delivery is at-least-once.';

-- Publish: store the event once (delivery_id) and fan out one work item to every
-- active subscription whose topic matches, skipping the agent's own comments.
CREATE FUNCTION ingest_event(
  p_source text, p_delivery_id text, p_repo text, p_kind text, p_action text,
  p_subject integer, p_labels text[], p_actor text, p_title text, p_summary text,
  p_url text, p_body text, p_payload jsonb, p_occurred_at timestamptz
) RETURNS TABLE (event_id bigint, work_items_created integer)
LANGUAGE plpgsql AS $$
DECLARE v_id bigint; v_n integer;
BEGIN
  INSERT INTO events (source, delivery_id, repo, kind, action, subject, labels, actor, title, summary, url, payload, occurred_at)
  VALUES (p_source, p_delivery_id, p_repo, p_kind, p_action, p_subject, coalesce(p_labels, '{}'), p_actor, coalesce(p_title, ''), coalesce(p_summary, ''), p_url, coalesce(p_payload, '{}'), p_occurred_at)
  ON CONFLICT (delivery_id) DO NOTHING
  RETURNING id INTO v_id;
  IF v_id IS NULL THEN
    RETURN QUERY SELECT NULL::bigint, 0;
    RETURN;
  END IF;
  INSERT INTO work_items (agent_id, subscription_id, event_id, title, summary, url)
  SELECT s.agent_id, s.id, v_id, coalesce(p_title, ''), coalesce(p_summary, ''), p_url
  FROM subscriptions s JOIN agents a ON a.id = s.agent_id
  WHERE s.active AND a.active
    AND s.source = p_source
    AND (s.repo IS NULL OR s.repo = p_repo)
    AND s.label = ANY (coalesce(p_labels, '{}'))
    AND (s.event_kinds IS NULL OR (p_kind || '.' || p_action) = ANY (s.event_kinds))
    AND (a.self_marker IS NULL OR position(a.self_marker IN coalesce(p_body, '')) = 0)
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN QUERY SELECT v_id, v_n;
END $$;

-- A session is identified by its id and called by a human first name. The name
-- stays with the agent: each new session of an agent gets the same name, and
-- no two agents share one.
CREATE FUNCTION pick_session_name() RETURNS text
LANGUAGE plpgsql AS $$
DECLARE v text;
BEGIN
  SELECT n INTO v FROM unnest(ARRAY['Ada','Amara','Anan','Ben','Bruno','Carmen','Chen','Clara','Dara','Diego','Elena','Emil','Farah','Felix','Grace','Hana','Hugo','Ines','Ivan','Jade','Jonas','Kai','Kira','Lena','Leo','Lila','Malik','Maya','Mei','Milan','Mira','Nadia','Nico','Nina','Noor','Omar','Oskar','Pia','Priya','Quinn','Rafa','Ravi','Rosa','Sami','Sara','Sofia','Tara','Theo','Tomas','Uma','Vera','Viktor','Wren','Yara','Yuki','Zane','Zara','Zoe']) AS n
  WHERE n NOT IN (SELECT name FROM agent_sessions WHERE name IS NOT NULL)
  ORDER BY random() LIMIT 1;
  IF v IS NULL THEN v := 'Session-' || substr(gen_random_uuid()::text, 1, 6); END IF;
  RETURN v;
END $$;

-- Register a session for an agent. A fresh live session blocks a second one
-- (unless p_force); a stale one is ended and its claimed work, with its
-- progress, moves to the new session.
CREATE FUNCTION start_session(
  p_agent text, p_claude_session_id text, p_host text DEFAULT '',
  p_stale_after interval DEFAULT interval '5 minutes', p_force boolean DEFAULT false
) RETURNS agent_sessions
LANGUAGE plpgsql AS $$
DECLARE v_agent uuid; v_live agent_sessions; v_new agent_sessions; v_name text; v_other text;
BEGIN
  SELECT id INTO v_agent FROM agents WHERE name = p_agent AND active;
  IF v_agent IS NULL THEN RAISE EXCEPTION 'unknown or inactive agent: %', p_agent; END IF;
  PERFORM 1 FROM agents WHERE id = v_agent FOR UPDATE;
  SELECT a.name INTO v_other FROM agent_sessions s JOIN agents a ON a.id = s.agent_id
  WHERE s.claude_session_id = p_claude_session_id AND s.ended_at IS NULL AND s.agent_id <> v_agent;
  IF v_other IS NOT NULL THEN RAISE EXCEPTION 'this Claude session already operates agent %; one session operates one agent', v_other; END IF;
  SELECT name INTO v_name FROM agent_sessions WHERE agent_id = v_agent AND name IS NOT NULL ORDER BY started_at DESC LIMIT 1;
  v_name := coalesce(v_name, pick_session_name());
  SELECT * INTO v_live FROM agent_sessions WHERE agent_id = v_agent AND ended_at IS NULL;
  IF FOUND THEN
    IF v_live.claude_session_id = p_claude_session_id THEN
      UPDATE agent_sessions SET last_heartbeat_at = now(), name = coalesce(name, v_name) WHERE id = v_live.id RETURNING * INTO v_live;
      RETURN v_live;
    END IF;
    IF v_live.last_heartbeat_at > now() - p_stale_after AND NOT p_force THEN
      RAISE EXCEPTION 'agent % already has a live session % (last heartbeat %); use --force to replace it', p_agent, v_live.claude_session_id, v_live.last_heartbeat_at;
    END IF;
    UPDATE agent_sessions SET ended_at = now(), end_reason = CASE WHEN p_force THEN 'replaced' ELSE 'expired' END WHERE id = v_live.id;
  END IF;
  INSERT INTO agent_sessions (agent_id, claude_session_id, host, name) VALUES (v_agent, p_claude_session_id, coalesce(p_host, ''), v_name) RETURNING * INTO v_new;
  UPDATE work_items SET claimed_session_id = v_new.id, lease_until = now() + interval '15 minutes', updated_at = now()
  WHERE agent_id = v_agent AND status = 'claimed';
  RETURN v_new;
END $$;

-- Fencing: every session operation first checks the session is still the live one.
CREATE FUNCTION live_session(p_session uuid) RETURNS agent_sessions
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions;
BEGIN
  SELECT * INTO v FROM agent_sessions WHERE id = p_session AND ended_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'session % is not live (ended or replaced)', p_session; END IF;
  RETURN v;
END $$;

CREATE FUNCTION heartbeat(p_session uuid) RETURNS TABLE (pending integer, claimed integer)
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions;
BEGIN
  v := live_session(p_session);
  UPDATE agent_sessions SET last_heartbeat_at = now() WHERE id = p_session;
  UPDATE work_items SET lease_until = now() + interval '15 minutes' WHERE claimed_session_id = p_session AND status = 'claimed';
  RETURN QUERY SELECT
    (SELECT count(*)::integer FROM work_items WHERE agent_id = v.agent_id AND (status = 'pending' OR (status = 'claimed' AND lease_until < now()))),
    (SELECT count(*)::integer FROM work_items WHERE claimed_session_id = p_session AND status = 'claimed');
END $$;

CREATE FUNCTION claim_work(p_session uuid) RETURNS SETOF work_items
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions;
BEGIN
  v := live_session(p_session);
  RETURN QUERY
  UPDATE work_items w SET status = 'claimed', claimed_session_id = p_session,
    lease_until = now() + interval '15 minutes', attempts = w.attempts + 1, updated_at = now()
  WHERE w.id = (
    SELECT id FROM work_items
    WHERE agent_id = v.agent_id AND (status = 'pending' OR (status = 'claimed' AND lease_until < now()))
    ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 1)
  RETURNING w.*;
END $$;

CREATE FUNCTION record_progress(p_session uuid, p_item bigint, p_note text) RETURNS work_items
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; r work_items;
BEGIN
  v := live_session(p_session);
  UPDATE work_items SET progress = progress || jsonb_build_array(jsonb_build_object('at', now(), 'session', p_session, 'note', p_note)),
    lease_until = now() + interval '15 minutes', updated_at = now()
  WHERE id = p_item AND claimed_session_id = p_session AND status = 'claimed'
  RETURNING * INTO r;
  IF NOT FOUND THEN RAISE EXCEPTION 'work item % is not claimed by session %', p_item, p_session; END IF;
  RETURN r;
END $$;

CREATE FUNCTION finish_work(p_session uuid, p_item bigint, p_status text, p_result text) RETURNS work_items
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; r work_items;
BEGIN
  IF p_status NOT IN ('done', 'failed', 'cancelled', 'pending') THEN RAISE EXCEPTION 'invalid status %', p_status; END IF;
  v := live_session(p_session);
  UPDATE work_items SET status = p_status, result = p_result, updated_at = now(),
    claimed_session_id = CASE WHEN p_status = 'pending' THEN NULL ELSE claimed_session_id END,
    lease_until = NULL
  WHERE id = p_item AND claimed_session_id = p_session AND status = 'claimed'
  RETURNING * INTO r;
  IF NOT FOUND THEN RAISE EXCEPTION 'work item % is not claimed by session %', p_item, p_session; END IF;
  RETURN r;
END $$;

CREATE FUNCTION end_session(p_session uuid) RETURNS agent_sessions
LANGUAGE plpgsql AS $$
DECLARE r agent_sessions;
BEGIN
  UPDATE agent_sessions SET ended_at = now(), end_reason = 'ended' WHERE id = p_session AND ended_at IS NULL RETURNING * INTO r;
  RETURN r;
END $$;

-- Retention: events are kept 30 days (called by every ingest run).
-- Handoff: a session hands its agent to a replacement session.
CREATE TABLE handoffs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id uuid NOT NULL REFERENCES agents(id),
  from_session_id uuid NOT NULL REFERENCES agent_sessions(id),
  to_session_id uuid REFERENCES agent_sessions(id),
  status text NOT NULL DEFAULT 'prepared' CHECK (status IN ('prepared','accepted','cancelled')),
  reason text,
  payload jsonb NOT NULL,
  understood text,
  created_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz
);
CREATE UNIQUE INDEX handoffs_one_prepared ON handoffs (agent_id) WHERE status = 'prepared';
COMMENT ON TABLE handoffs IS 'A session hands its agent to a replacement session: task, context, decisions, outstanding work, and a snapshot of its work items and subscriptions. Accepting it ends the old session and starts the new one under the same agent.';

CREATE FUNCTION prepare_handoff(p_session uuid, p_reason text, p_payload jsonb) RETURNS handoffs
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; h handoffs;
BEGIN
  v := live_session(p_session);
  UPDATE handoffs SET status = 'cancelled' WHERE agent_id = v.agent_id AND status = 'prepared';
  INSERT INTO handoffs (agent_id, from_session_id, reason, payload)
  VALUES (v.agent_id, v.id, p_reason, coalesce(p_payload, '{}') || jsonb_build_object(
    'agent', (SELECT jsonb_build_object('name', name, 'role', role, 'responsibilities', responsibilities) FROM agents WHERE id = v.agent_id),
    'from', jsonb_build_object('session', v.id, 'called', v.name, 'claude_session_id', v.claude_session_id, 'host', v.host),
    'work', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', id, 'status', status, 'title', title, 'summary', summary, 'url', url, 'progress', progress) ORDER BY id), '[]') FROM work_items WHERE agent_id = v.agent_id AND status IN ('claimed', 'pending')),
    'subscriptions', (SELECT coalesce(jsonb_agg(jsonb_build_object('source', source, 'repo', repo, 'tag', label, 'kinds', event_kinds) ORDER BY source, label), '[]') FROM subscriptions WHERE agent_id = v.agent_id AND active)))
  RETURNING * INTO h;
  RETURN h;
END $$;

-- The replacement accepts: the old session ends and the new one starts in one
-- transaction, so two sessions never operate the agent.
CREATE FUNCTION accept_handoff(p_handoff uuid, p_claude_session_id text, p_host text, p_understood text) RETURNS agent_sessions
LANGUAGE plpgsql AS $$
DECLARE h handoffs; v_name text; v_new agent_sessions; v_other text;
BEGIN
  SELECT * INTO h FROM handoffs WHERE id = p_handoff FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'no handoff %', p_handoff; END IF;
  IF h.status <> 'prepared' THEN RAISE EXCEPTION 'handoff % is already %', p_handoff, h.status; END IF;
  IF h.created_at < now() - interval '24 hours' THEN RAISE EXCEPTION 'handoff % is more than 24 hours old; prepare a new one', p_handoff; END IF;
  IF length(trim(coalesce(p_understood, ''))) < 40 THEN RAISE EXCEPTION 'restate the handoff in your own words before accepting it'; END IF;
  PERFORM 1 FROM agents WHERE id = h.agent_id FOR UPDATE;
  SELECT a.name INTO v_other FROM agent_sessions s JOIN agents a ON a.id = s.agent_id WHERE s.claude_session_id = p_claude_session_id AND s.ended_at IS NULL;
  IF v_other IS NOT NULL THEN RAISE EXCEPTION 'this Claude session already operates agent %; a handoff needs a new session', v_other; END IF;
  SELECT name INTO v_name FROM agent_sessions WHERE agent_id = h.agent_id AND name IS NOT NULL ORDER BY started_at DESC LIMIT 1;
  UPDATE agent_sessions SET ended_at = now(), end_reason = 'handed_off' WHERE agent_id = h.agent_id AND ended_at IS NULL;
  INSERT INTO agent_sessions (agent_id, claude_session_id, host, name)
  VALUES (h.agent_id, p_claude_session_id, coalesce(p_host, ''), coalesce(v_name, pick_session_name())) RETURNING * INTO v_new;
  UPDATE work_items SET claimed_session_id = v_new.id, lease_until = now() + interval '15 minutes', updated_at = now()
  WHERE agent_id = h.agent_id AND status = 'claimed';
  UPDATE handoffs SET status = 'accepted', to_session_id = v_new.id, understood = p_understood, accepted_at = now() WHERE id = h.id;
  RETURN v_new;
END $$;

-- A message between agents. The recipient is an address, not a tag: it is
-- delivered straight to the named agent or to every agent with the role.
-- p_tags say what the message is about.
CREATE FUNCTION send_message(
  p_from text, p_to text, p_to_role text, p_delivery_id text, p_tags text[],
  p_title text, p_summary text, p_url text, p_payload jsonb
) RETURNS TABLE (event_id bigint, work_items_created integer)
LANGUAGE plpgsql AS $$
DECLARE v_id bigint; v_n integer;
BEGIN
  INSERT INTO events (source, delivery_id, repo, kind, action, subject, labels, actor, title, summary, url, payload, occurred_at)
  VALUES ('agent', p_delivery_id, 'agents', 'message', CASE WHEN p_to_role IS NOT NULL THEN 'broadcast' ELSE 'direct' END, NULL,
          coalesce(p_tags, '{}'), p_from, coalesce(p_title, ''), coalesce(p_summary, ''), p_url, coalesce(p_payload, '{}'), now())
  RETURNING id INTO v_id;
  INSERT INTO work_items (agent_id, event_id, title, summary, url)
  SELECT a.id, v_id, coalesce(p_title, ''), coalesce(p_summary, ''), p_url FROM agents a
  WHERE a.active AND a.name <> p_from AND ((p_to IS NOT NULL AND a.name = p_to) OR (p_to_role IS NOT NULL AND a.role = p_to_role));
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN QUERY SELECT v_id, v_n;
END $$;

CREATE FUNCTION purge_old_events(p_keep interval DEFAULT interval '30 days') RETURNS integer
LANGUAGE plpgsql AS $$
DECLARE n integer;
BEGIN
  DELETE FROM events WHERE received_at < now() - p_keep;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;

-- ---------------------------------------------------------------------------
-- Progress tracking (13 Dec 2026): a run record per workflow run, one row per
-- checkpoint, and an event published in the same transaction as each step.
-- The functions below are as applied; prepare_handoff, accept_handoff and
-- heartbeat replace the earlier definitions in this file.
-- ---------------------------------------------------------------------------

ALTER TABLE subscriptions DROP CONSTRAINT subscriptions_source_check;
ALTER TABLE subscriptions ADD CONSTRAINT subscriptions_source_check CHECK (source IN ('github', 'slack', 'agent', 'workflow'));

ALTER TABLE work_items ADD COLUMN kind text NOT NULL DEFAULT 'task' CHECK (kind IN ('task', 'update'));
COMMENT ON COLUMN work_items.kind IS 'task = something to do; update = something to know (a progress announcement). Both sit in the one queue, in arrival order.';

CREATE TABLE workflow_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow text NOT NULL,
  version integer NOT NULL DEFAULT 1,
  subject text NOT NULL,
  steps jsonb NOT NULL,
  done integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed', 'timed_out', 'superseded')),
  started_by text,
  ref text,
  started_at timestamptz NOT NULL DEFAULT now(),
  step_started_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX workflow_runs_lookup ON workflow_runs (workflow, subject, started_at DESC);
COMMENT ON TABLE workflow_runs IS 'The scoreboard: one record per run of a workflow (for example the handoff of one agent). steps is the ordered list [{name, check: bus|agent, deadline_seconds}]; done is how many have passed.';

CREATE TABLE workflow_steps (
  run_id uuid NOT NULL REFERENCES workflow_runs(id),
  n integer NOT NULL,
  name text NOT NULL,
  outcome text NOT NULL CHECK (outcome IN ('passed', 'failed', 'timed_out')),
  verified_by text NOT NULL CHECK (verified_by IN ('bus', 'agent')),
  actor text,
  detail text,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (run_id, n)
);
COMMENT ON TABLE workflow_steps IS 'One row per checkpoint reached, recorded once. verified_by: bus = the bus checked the facts itself; agent = an agent attested it.';

CREATE OR REPLACE FUNCTION public.publish_run_step(r workflow_runs, p_n integer, p_name text, p_outcome text, p_verified_by text, p_actor text, p_detail text)
 RETURNS bigint
 LANGUAGE plpgsql
AS $function$ DECLARE v_id bigint; v_total integer := jsonb_array_length(r.steps); v_title text; v_summary text; v_labels text[] := ARRAY['workflow-progress', r.workflow || '-progress']; BEGIN v_title := format('%s of %s: %s/%s step: %s', r.workflow, r.subject, p_n, v_total, p_name); v_summary := format('%s/%s step: %s, %s (%s)%s', p_n, v_total, p_name, replace(p_outcome, '_', ' '), CASE p_verified_by WHEN 'bus' THEN 'verified by the bus' ELSE 'attested by ' || coalesce(p_actor, 'an agent') END, CASE WHEN p_detail IS NULL OR p_detail = '' THEN '' ELSE '. ' || p_detail END); INSERT INTO events (source, delivery_id, repo, kind, action, subject, labels, actor, title, summary, url, payload, occurred_at) VALUES ('workflow', format('workflow:%s:%s:%s', r.id, p_n, p_outcome), r.subject, r.workflow, 'step_' || p_outcome, NULL, v_labels, coalesce(p_actor, 'agent-bus'), v_title, v_summary, NULL, jsonb_build_object('run', r.id, 'workflow', r.workflow, 'version', r.version, 'subject', r.subject, 'n', p_n, 'total', v_total, 'step', p_name, 'outcome', p_outcome, 'verified_by', p_verified_by, 'run_status', r.status), now()) RETURNING id INTO v_id; INSERT INTO work_items (agent_id, subscription_id, event_id, title, summary, kind) SELECT DISTINCT ON (s.agent_id) s.agent_id, s.id, v_id, v_title, v_summary, 'update' FROM subscriptions s JOIN agents a ON a.id = s.agent_id WHERE s.active AND a.active AND s.source = 'workflow' AND s.label = ANY (v_labels) AND (s.repo IS NULL OR s.repo = r.subject) AND (s.event_kinds IS NULL OR (r.workflow || '.step_' || p_outcome) = ANY (s.event_kinds)) ORDER BY s.agent_id, s.created_at; RETURN v_id; END $function$;

CREATE OR REPLACE FUNCTION public.start_run(p_workflow text, p_version integer, p_subject text, p_steps jsonb, p_actor text, p_ref text DEFAULT NULL::text)
 RETURNS workflow_runs
 LANGUAGE plpgsql
AS $function$ DECLARE r workflow_runs; BEGIN IF jsonb_typeof(p_steps) <> 'array' OR jsonb_array_length(p_steps) = 0 THEN RAISE EXCEPTION 'a run needs at least one step'; END IF; UPDATE workflow_runs SET status = 'superseded', updated_at = now() WHERE workflow = p_workflow AND subject = p_subject AND status = 'running'; INSERT INTO workflow_runs (workflow, version, subject, steps, started_by, ref) VALUES (p_workflow, coalesce(p_version, 1), p_subject, p_steps, p_actor, p_ref) RETURNING * INTO r; RETURN r; END $function$;

CREATE OR REPLACE FUNCTION public.advance_run(p_run uuid, p_step text, p_outcome text, p_verified_by text, p_actor text, p_detail text DEFAULT NULL::text)
 RETURNS workflow_runs
 LANGUAGE plpgsql
AS $function$ DECLARE r workflow_runs; v_next jsonb; v_n integer; v_total integer; BEGIN SELECT * INTO r FROM workflow_runs WHERE id = p_run FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'no run %', p_run; END IF; IF EXISTS (SELECT 1 FROM workflow_steps WHERE run_id = r.id AND name = p_step) THEN RETURN r; END IF; IF r.status <> 'running' THEN RAISE EXCEPTION 'run of % for % is %', r.workflow, r.subject, r.status; END IF; v_total := jsonb_array_length(r.steps); v_n := r.done + 1; v_next := r.steps -> r.done; IF p_step <> (v_next ->> 'name') THEN RAISE EXCEPTION 'the next step is %/% step: %, not %', v_n, v_total, v_next ->> 'name', p_step; END IF; IF p_outcome NOT IN ('passed', 'failed') THEN RAISE EXCEPTION 'outcome is passed or failed'; END IF; IF coalesce(v_next ->> 'check', 'agent') = 'bus' AND p_verified_by <> 'bus' THEN RAISE EXCEPTION 'step % is verified by the bus; an agent cannot attest it', p_step; END IF; INSERT INTO workflow_steps (run_id, n, name, outcome, verified_by, actor, detail) VALUES (r.id, v_n, p_step, p_outcome, p_verified_by, p_actor, p_detail); UPDATE workflow_runs SET done = CASE WHEN p_outcome = 'passed' THEN v_n ELSE done END, status = CASE WHEN p_outcome = 'failed' THEN 'failed' WHEN v_n = v_total THEN 'completed' ELSE 'running' END, step_started_at = now(), updated_at = now() WHERE id = r.id RETURNING * INTO r; PERFORM publish_run_step(r, v_n, p_step, p_outcome, p_verified_by, p_actor, p_detail); RETURN r; END $function$;

CREATE OR REPLACE FUNCTION public.expire_runs()
 RETURNS integer
 LANGUAGE plpgsql
AS $function$ DECLARE r workflow_runs; v_next jsonb; v_count integer := 0; BEGIN FOR r IN SELECT * FROM workflow_runs WHERE status = 'running' AND (steps -> done ->> 'deadline_seconds') IS NOT NULL AND step_started_at + ((steps -> done ->> 'deadline_seconds')::integer * interval '1 second') < now() FOR UPDATE SKIP LOCKED LOOP v_next := r.steps -> r.done; INSERT INTO workflow_steps (run_id, n, name, outcome, verified_by, actor, detail) VALUES (r.id, r.done + 1, v_next ->> 'name', 'timed_out', 'bus', 'agent-bus', format('not reached within %s seconds', v_next ->> 'deadline_seconds')); UPDATE workflow_runs SET status = 'timed_out', updated_at = now() WHERE id = r.id RETURNING * INTO r; PERFORM publish_run_step(r, r.done + 1, v_next ->> 'name', 'timed_out', 'bus', 'agent-bus', format('not reached within %s seconds', v_next ->> 'deadline_seconds')); v_count := v_count + 1; END LOOP; RETURN v_count; END $function$;

CREATE OR REPLACE FUNCTION public.advance_run_by_name(p_workflow text, p_subject text, p_step text, p_outcome text, p_actor text, p_detail text DEFAULT NULL::text)
 RETURNS workflow_runs
 LANGUAGE plpgsql
AS $function$ DECLARE v_id uuid; BEGIN SELECT id INTO v_id FROM workflow_runs WHERE workflow = p_workflow AND subject = p_subject ORDER BY (status = 'running') DESC, started_at DESC LIMIT 1; IF v_id IS NULL THEN RAISE EXCEPTION 'no run of % for %', p_workflow, p_subject; END IF; RETURN advance_run(v_id, p_step, p_outcome, 'agent', p_actor, p_detail); END $function$;

CREATE OR REPLACE FUNCTION public.handoff_steps()
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
AS $function$ SELECT '[{"name":"handoff_prepared","check":"bus"},{"name":"successor_accepted","check":"bus","deadline_seconds":900},{"name":"work_transferred","check":"bus","deadline_seconds":60},{"name":"successor_listening","check":"agent","deadline_seconds":180},{"name":"predecessor_stopped","check":"agent","deadline_seconds":600}]'::jsonb $function$;

CREATE OR REPLACE FUNCTION public.prepare_handoff(p_session uuid, p_reason text, p_payload jsonb)
 RETURNS handoffs
 LANGUAGE plpgsql
AS $function$ DECLARE v agent_sessions; h handoffs; v_agent text; r workflow_runs; BEGIN v := live_session(p_session); SELECT name INTO v_agent FROM agents WHERE id = v.agent_id; UPDATE handoffs SET status = 'cancelled' WHERE agent_id = v.agent_id AND status = 'prepared'; INSERT INTO handoffs (agent_id, from_session_id, reason, payload) VALUES (v.agent_id, v.id, p_reason, coalesce(p_payload, '{}') || jsonb_build_object('agent', (SELECT jsonb_build_object('name', name, 'role', role, 'responsibilities', responsibilities) FROM agents WHERE id = v.agent_id), 'from', jsonb_build_object('session', v.id, 'called', v.name, 'claude_session_id', v.claude_session_id, 'host', v.host), 'work', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', id, 'status', status, 'title', title, 'summary', summary, 'url', url, 'progress', progress) ORDER BY id), '[]') FROM work_items WHERE agent_id = v.agent_id AND status IN ('claimed', 'pending')), 'subscriptions', (SELECT coalesce(jsonb_agg(jsonb_build_object('source', source, 'repo', repo, 'tag', label, 'kinds', event_kinds) ORDER BY source, label), '[]') FROM subscriptions WHERE agent_id = v.agent_id AND active))) RETURNING * INTO h; r := start_run('handoff', 1, v_agent, handoff_steps(), v_agent, h.id::text); PERFORM advance_run(r.id, 'handoff_prepared', 'passed', 'bus', v_agent, format('by session %s; %s open work item(s), %s subscription(s)', v.claude_session_id, jsonb_array_length(h.payload -> 'work'), jsonb_array_length(h.payload -> 'subscriptions'))); RETURN h; END $function$;

CREATE OR REPLACE FUNCTION public.accept_handoff(p_handoff uuid, p_claude_session_id text, p_host text, p_understood text)
 RETURNS agent_sessions
 LANGUAGE plpgsql
AS $function$ DECLARE h handoffs; v_name text; v_new agent_sessions; v_other text; v_agent text; v_run uuid; v_live integer; v_stray integer; v_claimed integer; v_subs integer; BEGIN SELECT * INTO h FROM handoffs WHERE id = p_handoff FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'no handoff %', p_handoff; END IF; IF h.status <> 'prepared' THEN RAISE EXCEPTION 'handoff % is already %', p_handoff, h.status; END IF; IF h.created_at < now() - interval '24 hours' THEN RAISE EXCEPTION 'handoff % is more than 24 hours old; prepare a new one', p_handoff; END IF; IF length(trim(coalesce(p_understood, ''))) < 40 THEN RAISE EXCEPTION 'restate the handoff in your own words before accepting it'; END IF; PERFORM 1 FROM agents WHERE id = h.agent_id FOR UPDATE; SELECT name INTO v_agent FROM agents WHERE id = h.agent_id; SELECT a.name INTO v_other FROM agent_sessions s JOIN agents a ON a.id = s.agent_id WHERE s.claude_session_id = p_claude_session_id AND s.ended_at IS NULL; IF v_other IS NOT NULL THEN RAISE EXCEPTION 'this Claude session already operates agent %; a handoff needs a new session', v_other; END IF; SELECT name INTO v_name FROM agent_sessions WHERE agent_id = h.agent_id AND name IS NOT NULL ORDER BY started_at DESC LIMIT 1; UPDATE agent_sessions SET ended_at = now(), end_reason = 'handed_off' WHERE agent_id = h.agent_id AND ended_at IS NULL; INSERT INTO agent_sessions (agent_id, claude_session_id, host, name) VALUES (h.agent_id, p_claude_session_id, coalesce(p_host, ''), coalesce(v_name, pick_session_name())) RETURNING * INTO v_new; UPDATE work_items SET claimed_session_id = v_new.id, lease_until = now() + interval '15 minutes', updated_at = now() WHERE agent_id = h.agent_id AND status = 'claimed'; UPDATE handoffs SET status = 'accepted', to_session_id = v_new.id, understood = p_understood, accepted_at = now() WHERE id = h.id; SELECT id INTO v_run FROM workflow_runs WHERE workflow = 'handoff' AND ref = h.id::text AND status = 'running'; IF v_run IS NOT NULL THEN SELECT count(*) INTO v_live FROM agent_sessions WHERE agent_id = h.agent_id AND ended_at IS NULL; PERFORM advance_run(v_run, 'successor_accepted', CASE WHEN v_live = 1 THEN 'passed' ELSE 'failed' END, 'bus', v_agent, format('session %s accepted with a restatement; %s live session(s); previous session ended', p_claude_session_id, v_live)); IF v_live = 1 THEN SELECT count(*) FILTER (WHERE claimed_session_id IS DISTINCT FROM v_new.id), count(*) INTO v_stray, v_claimed FROM work_items WHERE agent_id = h.agent_id AND status = 'claimed'; SELECT count(*) INTO v_subs FROM subscriptions WHERE agent_id = h.agent_id AND active; PERFORM advance_run(v_run, 'work_transferred', CASE WHEN v_stray = 0 AND v_subs = jsonb_array_length(h.payload -> 'subscriptions') THEN 'passed' ELSE 'failed' END, 'bus', v_agent, format('%s claimed item(s) held by the new session, %s left behind; %s subscription(s), %s at handoff', v_claimed - v_stray, v_stray, v_subs, jsonb_array_length(h.payload -> 'subscriptions'))); END IF; END IF; RETURN v_new; END $function$;

CREATE OR REPLACE FUNCTION public.heartbeat(p_session uuid)
 RETURNS TABLE(pending integer, claimed integer)
 LANGUAGE plpgsql
AS $function$ DECLARE v agent_sessions; BEGIN v := live_session(p_session); UPDATE agent_sessions SET last_heartbeat_at = now() WHERE id = p_session; UPDATE work_items SET lease_until = now() + interval '15 minutes' WHERE claimed_session_id = p_session AND status = 'claimed'; PERFORM expire_runs(); RETURN QUERY SELECT (SELECT count(*)::integer FROM work_items WHERE agent_id = v.agent_id AND (status = 'pending' OR (status = 'claimed' AND lease_until < now()))), (SELECT count(*)::integer FROM work_items WHERE claimed_session_id = p_session AND status = 'claimed'); END $function$;

-- One name (13 Dec 2026): a new agent takes a random human first name as its
-- agent name, and every session that runs it is called by it. start_session
-- (as applied) calls a session initcap(agent name) when the agent has no
-- earlier session name; expire_runs also cancels a timed-out handoff.
CREATE FUNCTION pick_agent_name() RETURNS text
LANGUAGE plpgsql AS $$
DECLARE v text;
BEGIN
  SELECT n INTO v FROM unnest(ARRAY['Ada','Amara','Anan','Ben','Bruno','Carmen','Chen','Clara','Dara','Diego','Elena','Emil','Farah','Felix','Grace','Hana','Hugo','Ines','Ivan','Jade','Jonas','Kai','Kira','Lena','Leo','Lila','Malik','Maya','Mei','Milan','Mira','Nadia','Nico','Nina','Noor','Omar','Oskar','Pia','Priya','Quinn','Rafa','Ravi','Rosa','Sami','Sara','Sofia','Tara','Theo','Tomas','Uma','Vera','Viktor','Wren','Yara','Yuki','Zane','Zara','Zoe']) AS n
  WHERE lower(n) NOT IN (SELECT name FROM agents) AND n NOT IN (SELECT name FROM agent_sessions WHERE name IS NOT NULL)
  ORDER BY random() LIMIT 1;
  IF v IS NULL THEN v := 'Agent' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6); END IF;
  RETURN v;
END $$;

-- ---------------------------------------------------------------------------
-- Liveness (14 Dec 2026): the bus acts on heartbeats. A session with no
-- heartbeat for lost_after_seconds is ended as 'lost' and its claimed work
-- goes back to the queue. Thresholds are per profile so tests can run on short
-- ones. sweep() runs inside every heartbeat and can be called on a schedule.
-- heartbeat (as applied) calls sweep() where it called expire_runs().
-- ---------------------------------------------------------------------------

CREATE TABLE bus_settings (
  profile text PRIMARY KEY,
  heartbeat_seconds integer NOT NULL,
  silent_after_seconds integer NOT NULL,
  lost_after_seconds integer NOT NULL,
  unresponsive_after_seconds integer NOT NULL,
  stalled_after_seconds integer NOT NULL,
  candidate_seconds integer NOT NULL,
  max_attempts integer NOT NULL DEFAULT 3,
  CHECK (heartbeat_seconds >= 5 AND silent_after_seconds >= 2 * heartbeat_seconds AND lost_after_seconds > silent_after_seconds)
);
COMMENT ON TABLE bus_settings IS 'Liveness thresholds per profile. prod = economical; dev = fast failure detection for tests. An agent picks one with agents.profile.';
INSERT INTO bus_settings (profile, heartbeat_seconds, silent_after_seconds, lost_after_seconds, unresponsive_after_seconds, stalled_after_seconds, candidate_seconds, max_attempts) VALUES
  ('prod', 30, 120, 900, 300, 1800, 180, 3),
  ('dev', 10, 30, 60, 60, 120, 60, 3);

ALTER TABLE agents ADD COLUMN profile text NOT NULL DEFAULT 'prod' REFERENCES bus_settings(profile);

ALTER TABLE agent_sessions DROP CONSTRAINT agent_sessions_end_reason_check;
ALTER TABLE agent_sessions ADD CONSTRAINT agent_sessions_end_reason_check CHECK (end_reason IN ('ended','expired','replaced','handed_off','lost'));
ALTER TABLE work_items DROP CONSTRAINT work_items_status_check;
ALTER TABLE work_items ADD CONSTRAINT work_items_status_check CHECK (status IN ('pending','claimed','done','failed','cancelled','parked'));
ALTER TABLE subscriptions DROP CONSTRAINT subscriptions_source_check;
ALTER TABLE subscriptions ADD CONSTRAINT subscriptions_source_check CHECK (source IN ('github','slack','agent','workflow','bus'));

CREATE TABLE sweep_state (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  last_at timestamptz,
  last_source text,
  runs bigint NOT NULL DEFAULT 0,
  last_change_at timestamptz,
  last_change jsonb
);
INSERT INTO sweep_state (id) VALUES (true);
COMMENT ON TABLE sweep_state IS 'One row: when the sweep last ran, who ran it, and what it last changed. A stale last_at means nothing is monitoring.';

-- An event the bus publishes about an agent or a task (source ''bus'').
-- p_key makes it once-only: the same key is never published twice.
CREATE FUNCTION bus_event(p_kind text, p_action text, p_agent text, p_key text, p_title text, p_summary text, p_payload jsonb) RETURNS bigint
LANGUAGE sql AS $$
  SELECT event_id FROM ingest_event('bus', format('bus:%s.%s:%s', p_kind, p_action, p_key), p_agent, p_kind, p_action, NULL,
    ARRAY['agent-lifecycle', p_kind || '-' || p_action], 'agent-bus', p_title, p_summary, NULL, '', coalesce(p_payload, '{}'::jsonb), now());
$$;

CREATE FUNCTION sweep(p_source text DEFAULT 'manual') RETURNS jsonb
LANGUAGE plpgsql AS $$
DECLARE s record; v_lost integer := 0; v_released integer := 0; v_parked integer := 0; v_unresponsive integer := 0; v_stalled integer := 0; v_runs integer := 0; v_a integer; v_b integer; v_change jsonb;
BEGIN
  -- One sweep at a time; a second caller skips, it does not wait.
  IF NOT pg_try_advisory_xact_lock(7262871) THEN RETURN jsonb_build_object('skipped', true); END IF;

  -- Lost: no heartbeat for lost_after_seconds. End the session, release its work.
  FOR s IN
    SELECT ses.id, ses.claude_session_id, ses.last_heartbeat_at, a.name AS agent, b.max_attempts, b.lost_after_seconds
    FROM agent_sessions ses JOIN agents a ON a.id = ses.agent_id JOIN bus_settings b ON b.profile = a.profile
    WHERE ses.ended_at IS NULL AND ses.last_heartbeat_at < now() - b.lost_after_seconds * interval '1 second'
    FOR UPDATE OF ses SKIP LOCKED
  LOOP
    UPDATE agent_sessions SET ended_at = now(), end_reason = 'lost' WHERE id = s.id;
    WITH rel AS (
      UPDATE work_items SET status = CASE WHEN attempts >= s.max_attempts THEN 'parked' ELSE 'pending' END,
        claimed_session_id = NULL, lease_until = NULL, updated_at = now(),
        progress = progress || jsonb_build_array(jsonb_build_object('at', now(), 'session', s.id, 'note', format('released by the bus: the session holding it (%s) sent no heartbeat for %s seconds', s.claude_session_id, s.lost_after_seconds)))
      WHERE claimed_session_id = s.id AND status = 'claimed' RETURNING id, status, title)
    , parked AS (
      SELECT bus_event('task', 'parked', s.agent, id::text, format('Task #%s of %s is parked', id, s.agent), format('It was released %s time(s) by lost sessions and will not be offered again: %s', s.max_attempts, title), jsonb_build_object('agent', s.agent, 'item', id)) FROM rel WHERE status = 'parked')
    SELECT (SELECT count(*) FROM rel WHERE status = 'pending'), (SELECT count(*) FROM parked) INTO v_a, v_b;
    PERFORM bus_event('agent', 'lost', s.agent, s.id::text, format('Agent %s is lost', s.agent),
      format('Its session %s sent no heartbeat since %s. %s task(s) went back to the queue, %s parked.', s.claude_session_id, to_char(s.last_heartbeat_at AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS "UTC"'), v_a, v_b),
      jsonb_build_object('agent', s.agent, 'session', s.id, 'claude_session_id', s.claude_session_id, 'last_heartbeat_at', s.last_heartbeat_at, 'released', v_a, 'parked', v_b));
    v_lost := v_lost + 1; v_released := v_released + v_a; v_parked := v_parked + v_b;
  END LOOP;

  -- Unresponsive: the doorbell is alive but work has sat unclaimed.
  FOR s IN
    SELECT ses.id, a.name AS agent, w.id AS item, w.title, b.unresponsive_after_seconds
    FROM agent_sessions ses JOIN agents a ON a.id = ses.agent_id JOIN bus_settings b ON b.profile = a.profile
    JOIN LATERAL (SELECT id, title, updated_at FROM work_items WHERE agent_id = a.id AND status = 'pending' ORDER BY id LIMIT 1) w ON true
    WHERE ses.ended_at IS NULL AND ses.last_heartbeat_at > now() - b.silent_after_seconds * interval '1 second'
      AND w.updated_at < now() - b.unresponsive_after_seconds * interval '1 second'
  LOOP
    IF bus_event('agent', 'unresponsive', s.agent, s.id::text || ':' || s.item, format('Agent %s is not picking up work', s.agent),
      format('Its doorbell is running but task #%s has waited more than %s seconds unclaimed: %s', s.item, s.unresponsive_after_seconds, s.title),
      jsonb_build_object('agent', s.agent, 'session', s.id, 'item', s.item)) IS NOT NULL THEN v_unresponsive := v_unresponsive + 1; END IF;
  END LOOP;

  -- Stalled: a claimed task with no progress note, held by a session that is alive.
  FOR s IN
    SELECT w.id AS item, w.title, w.updated_at, a.name AS agent, b.stalled_after_seconds
    FROM work_items w JOIN agent_sessions ses ON ses.id = w.claimed_session_id AND ses.ended_at IS NULL
    JOIN agents a ON a.id = w.agent_id JOIN bus_settings b ON b.profile = a.profile
    WHERE w.status = 'claimed' AND w.updated_at < now() - b.stalled_after_seconds * interval '1 second'
  LOOP
    IF bus_event('task', 'stalled', s.agent, s.item::text || ':' || extract(epoch FROM s.updated_at)::bigint, format('Task #%s of %s has stalled', s.item, s.agent),
      format('Claimed, with no progress note for more than %s seconds: %s', s.stalled_after_seconds, s.title),
      jsonb_build_object('agent', s.agent, 'item', s.item)) IS NOT NULL THEN v_stalled := v_stalled + 1; END IF;
  END LOOP;

  v_runs := expire_runs();
  v_change := jsonb_build_object('lost', v_lost, 'released', v_released, 'parked', v_parked, 'unresponsive', v_unresponsive, 'stalled', v_stalled, 'runs_timed_out', v_runs);
  UPDATE sweep_state SET last_at = now(), last_source = p_source, runs = runs + 1,
    last_change_at = CASE WHEN v_lost + v_unresponsive + v_stalled + v_runs > 0 THEN now() ELSE last_change_at END,
    last_change = CASE WHEN v_lost + v_unresponsive + v_stalled + v_runs > 0 THEN v_change || jsonb_build_object('source', p_source) ELSE last_change END;
  RETURN v_change;
END $$;

CREATE OR REPLACE FUNCTION heartbeat(p_session uuid) RETURNS TABLE (pending integer, claimed integer)
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions;
BEGIN
  v := live_session(p_session);
  UPDATE agent_sessions SET last_heartbeat_at = now() WHERE id = p_session;
  UPDATE work_items SET lease_until = now() + interval '15 minutes' WHERE claimed_session_id = p_session AND status = 'claimed';
  PERFORM sweep('heartbeat:' || (SELECT name FROM agents WHERE id = v.agent_id));
  RETURN QUERY SELECT
    (SELECT count(*)::integer FROM work_items WHERE agent_id = v.agent_id AND (status = 'pending' OR (status = 'claimed' AND lease_until < now()))),
    (SELECT count(*)::integer FROM work_items WHERE claimed_session_id = p_session AND status = 'claimed');
END $$;

-- How long a live session may be silent before another session may take its agent.
CREATE FUNCTION stale_after(p_agent text) RETURNS interval
LANGUAGE sql STABLE AS $$
  SELECT coalesce((SELECT b.lost_after_seconds * interval '1 second' FROM agents a JOIN bus_settings b ON b.profile = a.profile WHERE a.name = p_agent), interval '15 minutes');
$$;

-- Where every agent stands, decided from heartbeat age and the queue.
CREATE VIEW agent_status AS
SELECT a.name AS agent, a.role, a.profile, s.name AS called, s.claude_session_id, s.host, s.started_at, s.last_heartbeat_at,
  CASE
    WHEN NOT a.active THEN 'inactive'
    WHEN s.id IS NULL AND last.end_reason = 'lost' THEN 'lost'
    WHEN s.id IS NULL THEN 'no session'
    WHEN s.last_heartbeat_at < now() - b.silent_after_seconds * interval '1 second' THEN 'silent'
    WHEN q.oldest_pending < now() - b.unresponsive_after_seconds * interval '1 second' THEN 'unresponsive'
    WHEN q.claimed > 0 THEN 'busy'
    ELSE 'available'
  END AS status,
  round(extract(epoch FROM now() - s.last_heartbeat_at))::integer AS seconds_since_heartbeat,
  q.pending, q.claimed, q.parked, last.end_reason AS last_session_end, last.ended_at AS last_session_ended_at
FROM agents a
JOIN bus_settings b ON b.profile = a.profile
LEFT JOIN agent_sessions s ON s.agent_id = a.id AND s.ended_at IS NULL
LEFT JOIN LATERAL (SELECT end_reason, ended_at FROM agent_sessions e WHERE e.agent_id = a.id AND e.ended_at IS NOT NULL ORDER BY e.ended_at DESC LIMIT 1) last ON true
CROSS JOIN LATERAL (SELECT count(*) FILTER (WHERE status = 'pending')::integer AS pending, count(*) FILTER (WHERE status = 'claimed')::integer AS claimed,
  count(*) FILTER (WHERE status = 'parked')::integer AS parked, min(updated_at) FILTER (WHERE status = 'pending') AS oldest_pending FROM work_items w WHERE w.agent_id = a.id) q;

-- Fencing for the commands that named the sender only by agent: the caller
-- presents its bus session, and an ended session is refused.
CREATE FUNCTION send_message_as(p_session uuid, p_to text, p_to_role text, p_delivery_id text, p_tags text[], p_title text, p_summary text, p_url text, p_payload jsonb)
RETURNS TABLE (event_id bigint, work_items_created integer)
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions;
BEGIN
  v := live_session(p_session);
  RETURN QUERY SELECT * FROM send_message((SELECT name FROM agents WHERE id = v.agent_id), p_to, p_to_role, p_delivery_id, p_tags, p_title, p_summary, p_url, p_payload);
END $$;

CREATE FUNCTION publish_as(p_session uuid, p_delivery_id text, p_tags text[], p_title text, p_summary text, p_url text, p_body text, p_payload jsonb)
RETURNS TABLE (event_id bigint, work_items_created integer)
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions;
BEGIN
  v := live_session(p_session);
  RETURN QUERY SELECT * FROM ingest_event('agent', p_delivery_id, 'agents', 'event', 'published', NULL, p_tags, (SELECT name FROM agents WHERE id = v.agent_id), p_title, p_summary, p_url, p_body, p_payload, now());
END $$;

CREATE FUNCTION advance_run_as(p_session uuid, p_workflow text, p_subject text, p_step text, p_outcome text, p_detail text DEFAULT NULL) RETURNS workflow_runs
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions;
BEGIN
  v := live_session(p_session);
  RETURN advance_run_by_name(p_workflow, p_subject, p_step, p_outcome, (SELECT name FROM agents WHERE id = v.agent_id), p_detail);
END $$;

-- ---------------------------------------------------------------------------
-- Two-stage handoff (14 Dec 2026). The successor first proves it is alive as a
-- candidate while the previous session stays in charge (stage one), and only
-- then takes the agent over in one transaction (stage two). Four steps, all
-- checked by the bus: handoff_prepared, candidate_ready, committed, confirmed.
-- prepare_handoff (as applied) starts the run as version 2 of the workflow.
-- accept_handoff is no longer used by agentctl.
-- ---------------------------------------------------------------------------

ALTER TABLE handoffs ADD COLUMN candidate_claude_session_id text, ADD COLUMN candidate_host text, ADD COLUMN candidate_at timestamptz, ADD COLUMN candidate_beats integer NOT NULL DEFAULT 0, ADD COLUMN candidate_last_beat timestamptz;

CREATE OR REPLACE FUNCTION handoff_steps() RETURNS jsonb
LANGUAGE sql IMMUTABLE AS $$
  SELECT '[{"name":"handoff_prepared","check":"bus"},{"name":"candidate_ready","check":"bus","deadline_seconds":900},{"name":"committed","check":"bus","deadline_seconds":120},{"name":"confirmed","check":"bus","deadline_seconds":180}]'::jsonb
$$;

CREATE OR REPLACE FUNCTION prepare_handoff(p_session uuid, p_reason text, p_payload jsonb) RETURNS handoffs
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; h handoffs; v_agent text; r workflow_runs;
BEGIN
  v := live_session(p_session);
  SELECT name INTO v_agent FROM agents WHERE id = v.agent_id;
  UPDATE handoffs SET status = 'cancelled' WHERE agent_id = v.agent_id AND status = 'prepared';
  INSERT INTO handoffs (agent_id, from_session_id, reason, payload)
  VALUES (v.agent_id, v.id, p_reason, coalesce(p_payload, '{}') || jsonb_build_object(
    'agent', (SELECT jsonb_build_object('name', name, 'role', role, 'responsibilities', responsibilities) FROM agents WHERE id = v.agent_id),
    'from', jsonb_build_object('session', v.id, 'called', v.name, 'claude_session_id', v.claude_session_id, 'host', v.host),
    'work', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', id, 'status', status, 'title', title, 'summary', summary, 'url', url, 'progress', progress) ORDER BY id), '[]') FROM work_items WHERE agent_id = v.agent_id AND status IN ('claimed', 'pending')),
    'subscriptions', (SELECT coalesce(jsonb_agg(jsonb_build_object('source', source, 'repo', repo, 'tag', label, 'kinds', event_kinds) ORDER BY source, label), '[]') FROM subscriptions WHERE agent_id = v.agent_id AND active)))
  RETURNING * INTO h;
  r := start_run('handoff', 2, v_agent, handoff_steps(), v_agent, h.id::text);
  PERFORM advance_run(r.id, 'handoff_prepared', 'passed', 'bus', v_agent, format('by session %s; %s open work item(s), %s subscription(s)', v.claude_session_id, jsonb_array_length(h.payload -> 'work'), jsonb_array_length(h.payload -> 'subscriptions')));
  RETURN h;
END $$;

CREATE FUNCTION register_candidate(p_handoff uuid, p_claude_session_id text, p_host text, p_understood text) RETURNS handoffs
LANGUAGE plpgsql AS $$
DECLARE h handoffs; v_other text; v_secs integer;
BEGIN
  SELECT * INTO h FROM handoffs WHERE id = p_handoff FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'no handoff %', p_handoff; END IF;
  IF h.status <> 'prepared' THEN RAISE EXCEPTION 'handoff % is already %', p_handoff, h.status; END IF;
  IF h.created_at < now() - interval '24 hours' THEN RAISE EXCEPTION 'handoff % is more than 24 hours old; prepare a new one', p_handoff; END IF;
  IF length(trim(coalesce(p_understood, ''))) < 40 THEN RAISE EXCEPTION 'restate the handoff in your own words before accepting it'; END IF;
  SELECT a.name INTO v_other FROM agent_sessions s JOIN agents a ON a.id = s.agent_id WHERE s.claude_session_id = p_claude_session_id AND s.ended_at IS NULL;
  IF v_other IS NOT NULL THEN RAISE EXCEPTION 'this Claude session already operates agent %; a handoff needs a new session', v_other; END IF;
  SELECT b.candidate_seconds INTO v_secs FROM agents a JOIN bus_settings b ON b.profile = a.profile WHERE a.id = h.agent_id;
  IF h.candidate_claude_session_id IS NOT NULL AND h.candidate_claude_session_id <> p_claude_session_id
     AND coalesce(h.candidate_last_beat, h.candidate_at) > now() - v_secs * interval '1 second' THEN
    RAISE EXCEPTION 'another session is already the candidate for this handoff';
  END IF;
  UPDATE handoffs SET candidate_claude_session_id = p_claude_session_id, candidate_host = coalesce(p_host, ''), candidate_at = now(), candidate_beats = 0, candidate_last_beat = NULL, understood = p_understood
  WHERE id = h.id RETURNING * INTO h;
  RETURN h;
END $$;

CREATE FUNCTION candidate_heartbeat(p_handoff uuid, p_claude_session_id text) RETURNS integer
LANGUAGE plpgsql AS $$
DECLARE h handoffs; v_agent text; v_run uuid; v_live integer;
BEGIN
  SELECT * INTO h FROM handoffs WHERE id = p_handoff FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'no handoff %', p_handoff; END IF;
  IF h.status <> 'prepared' THEN RAISE EXCEPTION 'handoff % is no longer open (it is %)', p_handoff, h.status; END IF;
  IF h.candidate_claude_session_id IS DISTINCT FROM p_claude_session_id THEN RAISE EXCEPTION 'this session is not the candidate for handoff %', p_handoff; END IF;
  UPDATE handoffs SET candidate_beats = candidate_beats + 1, candidate_last_beat = now() WHERE id = h.id RETURNING * INTO h;
  SELECT name INTO v_agent FROM agents WHERE id = h.agent_id;
  IF h.candidate_beats = 2 THEN
    SELECT id INTO v_run FROM workflow_runs WHERE workflow = 'handoff' AND ref = h.id::text AND status = 'running';
    SELECT count(*) INTO v_live FROM agent_sessions WHERE id = h.from_session_id AND ended_at IS NULL;
    IF v_run IS NOT NULL THEN
      PERFORM advance_run(v_run, 'candidate_ready', 'passed', 'bus', v_agent, format('candidate session %s sent 2 heartbeats, the second %s seconds after registering; the previous session is %s', p_claude_session_id, round(extract(epoch FROM now() - h.candidate_at)), CASE WHEN v_live = 1 THEN 'still live and in charge' ELSE 'no longer live' END));
    END IF;
  END IF;
  RETURN h.candidate_beats;
END $$;

CREATE FUNCTION commit_takeover(p_handoff uuid, p_claude_session_id text, p_host text) RETURNS agent_sessions
LANGUAGE plpgsql AS $$
DECLARE h handoffs; v_name text; v_new agent_sessions; v_old agent_sessions; v_agent text; v_secs integer; v_run uuid; v_live integer; v_stray integer; v_claimed integer; v_subs integer; v_ok boolean;
BEGIN
  SELECT * INTO h FROM handoffs WHERE id = p_handoff FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'no handoff %', p_handoff; END IF;
  IF h.status <> 'prepared' THEN RAISE EXCEPTION 'handoff % is already %', p_handoff, h.status; END IF;
  IF h.candidate_claude_session_id IS DISTINCT FROM p_claude_session_id THEN RAISE EXCEPTION 'this session is not the candidate for handoff %', p_handoff; END IF;
  PERFORM 1 FROM agents WHERE id = h.agent_id FOR UPDATE;
  SELECT a.name, b.candidate_seconds INTO v_agent, v_secs FROM agents a JOIN bus_settings b ON b.profile = a.profile WHERE a.id = h.agent_id;
  IF h.candidate_beats < 2 OR h.candidate_last_beat IS NULL OR h.candidate_last_beat < now() - v_secs * interval '1 second' THEN
    RAISE EXCEPTION 'the candidate has not proven it is alive (% heartbeat(s), last at %); the previous session keeps the agent', h.candidate_beats, h.candidate_last_beat;
  END IF;
  SELECT name INTO v_name FROM agent_sessions WHERE agent_id = h.agent_id AND name IS NOT NULL ORDER BY started_at DESC LIMIT 1;
  UPDATE agent_sessions SET ended_at = now(), end_reason = 'handed_off' WHERE agent_id = h.agent_id AND ended_at IS NULL;
  INSERT INTO agent_sessions (agent_id, claude_session_id, host, name)
  VALUES (h.agent_id, p_claude_session_id, coalesce(p_host, ''), coalesce(v_name, pick_session_name())) RETURNING * INTO v_new;
  UPDATE work_items SET claimed_session_id = v_new.id, lease_until = now() + interval '15 minutes', updated_at = now() WHERE agent_id = h.agent_id AND status = 'claimed';
  UPDATE handoffs SET status = 'accepted', to_session_id = v_new.id, accepted_at = now() WHERE id = h.id;
  SELECT id INTO v_run FROM workflow_runs WHERE workflow = 'handoff' AND ref = h.id::text AND status = 'running';
  IF v_run IS NOT NULL THEN
    SELECT * INTO v_old FROM agent_sessions WHERE id = h.from_session_id;
    SELECT count(*) INTO v_live FROM agent_sessions WHERE agent_id = h.agent_id AND ended_at IS NULL;
    SELECT count(*) FILTER (WHERE claimed_session_id IS DISTINCT FROM v_new.id), count(*) INTO v_stray, v_claimed FROM work_items WHERE agent_id = h.agent_id AND status = 'claimed';
    SELECT count(*) INTO v_subs FROM subscriptions WHERE agent_id = h.agent_id AND active;
    v_ok := v_live = 1 AND v_stray = 0 AND v_old.ended_at IS NOT NULL AND v_subs = jsonb_array_length(h.payload -> 'subscriptions');
    PERFORM advance_run(v_run, 'committed', CASE WHEN v_ok THEN 'passed' ELSE 'failed' END, 'bus', v_agent,
      format('session %s is now the live session; previous session %s ended (%s) at %s; %s live session(s); %s claimed item(s) held by the new session, %s left behind; %s subscription(s), %s at handoff',
        p_claude_session_id, v_old.claude_session_id, v_old.end_reason, to_char(v_old.ended_at AT TIME ZONE 'UTC', 'HH24:MI:SS.MS "UTC"'), v_live, v_claimed - v_stray, v_stray, v_subs, jsonb_array_length(h.payload -> 'subscriptions')));
  END IF;
  RETURN v_new;
END $$;

-- Called by the new session's doorbell after its first heartbeat as the live
-- session. The bus checks the end state itself before the handoff completes.
CREATE FUNCTION confirm_handoff(p_session uuid) RETURNS text
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; h handoffs; v_run workflow_runs; v_old agent_sessions; v_agent text; v_silent integer; v_live integer; v_stray integer; v_ok boolean;
BEGIN
  v := live_session(p_session);
  SELECT * INTO h FROM handoffs WHERE to_session_id = p_session AND status = 'accepted' ORDER BY accepted_at DESC LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO v_run FROM workflow_runs WHERE workflow = 'handoff' AND ref = h.id::text AND status = 'running' AND (steps -> done ->> 'name') = 'confirmed';
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT a.name, b.silent_after_seconds INTO v_agent, v_silent FROM agents a JOIN bus_settings b ON b.profile = a.profile WHERE a.id = h.agent_id;
  SELECT * INTO v_old FROM agent_sessions WHERE id = h.from_session_id;
  SELECT count(*) INTO v_live FROM agent_sessions WHERE agent_id = h.agent_id AND ended_at IS NULL;
  SELECT count(*) INTO v_stray FROM work_items WHERE agent_id = h.agent_id AND status = 'claimed' AND claimed_session_id IS DISTINCT FROM p_session;
  v_ok := v_live = 1 AND v_stray = 0 AND v_old.ended_at IS NOT NULL AND v.last_heartbeat_at > h.accepted_at AND v.last_heartbeat_at > now() - v_silent * interval '1 second';
  PERFORM advance_run(v_run.id, 'confirmed', CASE WHEN v_ok THEN 'passed' ELSE 'failed' END, 'bus', v_agent,
    format('the new session %s sent a heartbeat as the live session %s seconds after the commit; %s live session(s) for the agent; previous session %s is ended (%s); %s claimed item(s) held by any other session',
      v.claude_session_id, round(extract(epoch FROM v.last_heartbeat_at - h.accepted_at)::numeric, 1), v_live, v_old.claude_session_id, v_old.end_reason, v_stray));
  RETURN CASE WHEN v_ok THEN 'passed' ELSE 'failed' END;
END $$;

-- ---------------------------------------------------------------------------
-- Archive the predecessor (14 Dec 2026, owner: "archive automatically"). A
-- cloud session records its cloud session id. After a confirmed handoff the
-- successor archives the previous cloud session, reads its status back from
-- Claude, and reports it: step 5/5 predecessor_archived. When the previous
-- session recorded no cloud session (a local one), the bus passes the step
-- itself. prepare_handoff (as applied) starts the run as version 3 and carries
-- the cloud session id in the payload's "from".
-- ---------------------------------------------------------------------------

ALTER TABLE agent_sessions ADD COLUMN cloud_session_id text;
COMMENT ON COLUMN agent_sessions.cloud_session_id IS 'The Claude Code cloud session (session_…) this bus session runs in; NULL for a session on someone''s computer.';

CREATE FUNCTION set_cloud_session(p_session uuid, p_cloud_session_id text) RETURNS agent_sessions
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions;
BEGIN
  v := live_session(p_session);
  IF p_cloud_session_id !~ '^[A-Za-z0-9_-]{8,80}$' THEN RAISE EXCEPTION 'not a cloud session id: %', p_cloud_session_id; END IF;
  UPDATE agent_sessions SET cloud_session_id = p_cloud_session_id WHERE id = p_session RETURNING * INTO v;
  RETURN v;
END $$;

CREATE OR REPLACE FUNCTION handoff_steps() RETURNS jsonb
LANGUAGE sql IMMUTABLE AS $$
  SELECT '[{"name":"handoff_prepared","check":"bus"},{"name":"candidate_ready","check":"bus","deadline_seconds":900},{"name":"committed","check":"bus","deadline_seconds":120},{"name":"confirmed","check":"bus","deadline_seconds":180},{"name":"predecessor_archived","check":"agent","deadline_seconds":600}]'::jsonb
$$;

CREATE OR REPLACE FUNCTION prepare_handoff(p_session uuid, p_reason text, p_payload jsonb) RETURNS handoffs
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; h handoffs; v_agent text; r workflow_runs;
BEGIN
  v := live_session(p_session);
  SELECT name INTO v_agent FROM agents WHERE id = v.agent_id;
  UPDATE handoffs SET status = 'cancelled' WHERE agent_id = v.agent_id AND status = 'prepared';
  INSERT INTO handoffs (agent_id, from_session_id, reason, payload)
  VALUES (v.agent_id, v.id, p_reason, coalesce(p_payload, '{}') || jsonb_build_object(
    'agent', (SELECT jsonb_build_object('name', name, 'role', role, 'responsibilities', responsibilities) FROM agents WHERE id = v.agent_id),
    'from', jsonb_build_object('session', v.id, 'called', v.name, 'claude_session_id', v.claude_session_id, 'cloud_session_id', v.cloud_session_id, 'host', v.host),
    'work', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', id, 'status', status, 'title', title, 'summary', summary, 'url', url, 'progress', progress) ORDER BY id), '[]') FROM work_items WHERE agent_id = v.agent_id AND status IN ('claimed', 'pending')),
    'subscriptions', (SELECT coalesce(jsonb_agg(jsonb_build_object('source', source, 'repo', repo, 'tag', label, 'kinds', event_kinds) ORDER BY source, label), '[]') FROM subscriptions WHERE agent_id = v.agent_id AND active)))
  RETURNING * INTO h;
  r := start_run('handoff', 3, v_agent, handoff_steps(), v_agent, h.id::text);
  PERFORM advance_run(r.id, 'handoff_prepared', 'passed', 'bus', v_agent, format('by session %s; %s open work item(s), %s subscription(s)', v.claude_session_id, jsonb_array_length(h.payload -> 'work'), jsonb_array_length(h.payload -> 'subscriptions')));
  RETURN h;
END $$;

CREATE OR REPLACE FUNCTION confirm_handoff(p_session uuid) RETURNS text
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; h handoffs; v_run workflow_runs; v_old agent_sessions; v_agent text; v_silent integer; v_live integer; v_stray integer; v_ok boolean;
BEGIN
  v := live_session(p_session);
  SELECT * INTO h FROM handoffs WHERE to_session_id = p_session AND status = 'accepted' ORDER BY accepted_at DESC LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO v_run FROM workflow_runs WHERE workflow = 'handoff' AND ref = h.id::text AND status = 'running' AND (steps -> done ->> 'name') = 'confirmed';
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT a.name, b.silent_after_seconds INTO v_agent, v_silent FROM agents a JOIN bus_settings b ON b.profile = a.profile WHERE a.id = h.agent_id;
  SELECT * INTO v_old FROM agent_sessions WHERE id = h.from_session_id;
  SELECT count(*) INTO v_live FROM agent_sessions WHERE agent_id = h.agent_id AND ended_at IS NULL;
  SELECT count(*) INTO v_stray FROM work_items WHERE agent_id = h.agent_id AND status = 'claimed' AND claimed_session_id IS DISTINCT FROM p_session;
  v_ok := v_live = 1 AND v_stray = 0 AND v_old.ended_at IS NOT NULL AND v.last_heartbeat_at > h.accepted_at AND v.last_heartbeat_at > now() - v_silent * interval '1 second';
  PERFORM advance_run(v_run.id, 'confirmed', CASE WHEN v_ok THEN 'passed' ELSE 'failed' END, 'bus', v_agent,
    format('the new session %s sent a heartbeat as the live session %s seconds after the commit; %s live session(s) for the agent; previous session %s is ended (%s); %s claimed item(s) held by any other session',
      v.claude_session_id, round(extract(epoch FROM v.last_heartbeat_at - h.accepted_at)::numeric, 1), v_live, v_old.claude_session_id, v_old.end_reason, v_stray));
  IF v_ok AND v_old.cloud_session_id IS NULL AND (v_run.steps -> (v_run.done + 1) ->> 'name') = 'predecessor_archived' THEN
    PERFORM advance_run(v_run.id, 'predecessor_archived', 'passed', 'bus', v_agent, 'nothing to archive: the previous session recorded no cloud session (it ran on a computer, not in the cloud)');
  END IF;
  RETURN CASE WHEN v_ok THEN 'passed' ELSE 'failed' END;
END $$;

-- The successor reports what Claude says about the previous cloud session
-- after archiving it. Passed only when that status says archived.
CREATE FUNCTION report_predecessor_archived(p_session uuid, p_status text, p_failed text DEFAULT NULL) RETURNS workflow_runs
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; h handoffs; v_run workflow_runs; v_old agent_sessions; v_agent text;
BEGIN
  v := live_session(p_session);
  SELECT * INTO h FROM handoffs WHERE to_session_id = p_session AND status = 'accepted' ORDER BY accepted_at DESC LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'this session did not take its agent over by a handoff'; END IF;
  SELECT * INTO v_run FROM workflow_runs WHERE workflow = 'handoff' AND ref = h.id::text AND status = 'running' AND (steps -> done ->> 'name') = 'predecessor_archived';
  IF NOT FOUND THEN RAISE EXCEPTION 'the handoff is not waiting for its predecessor to be archived'; END IF;
  SELECT * INTO v_old FROM agent_sessions WHERE id = h.from_session_id;
  SELECT name INTO v_agent FROM agents WHERE id = h.agent_id;
  IF p_failed IS NOT NULL THEN
    RETURN advance_run(v_run.id, 'predecessor_archived', 'failed', 'agent', v_agent, format('previous cloud session %s was NOT archived: %s', v_old.cloud_session_id, p_failed));
  END IF;
  IF coalesce(p_status, '') !~* 'archiv' THEN RAISE EXCEPTION 'status "%" does not say archived; archive the session and read its status again, or report --failed', p_status; END IF;
  RETURN advance_run(v_run.id, 'predecessor_archived', 'passed', 'agent', v_agent, format('the successor archived previous cloud session %s and then read its status from Claude: %s', v_old.cloud_session_id, p_status));
END $$;

-- ---------------------------------------------------------------------------
-- Manual archiving (14 Dec 2026, later the same day). A cloud session's
-- archive call was refused by its own permission check twice, with and without
-- an allow rule, so the owner archives old sessions by hand. The handoff is
-- four steps again (handoff_steps as applied; prepare_handoff starts the run as
-- version 4). confirm_handoff (as applied) publishes one bus event,
-- session.archivable, naming the previous cloud session. cloud_session_id and
-- set_cloud_session stay; report_predecessor_archived is unused.
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- One delivery routine (14 Dec 2026). The three publishers (ingest_event,
-- send_message, publish_run_step) each decide who the recipients are and hand
-- the fan-out to deliver(). Behaviour is the same, with two fixes: an agent
-- gets one copy of an event however many of its subscriptions match, and the
-- full text of an event is kept in events.body (summary stays the short line
-- for listings). send_message and send_message_as gain an optional p_body.
-- The definitions below replace the earlier ones in this file.
-- ---------------------------------------------------------------------------

ALTER TABLE events ADD COLUMN body text;
COMMENT ON COLUMN events.body IS 'The full text of the event or message. summary is the shortened line for listings.';

CREATE FUNCTION deliver(p_event bigint, p_agents uuid[], p_subscriptions uuid[] DEFAULT NULL, p_kind text DEFAULT 'task') RETURNS integer
LANGUAGE plpgsql AS $$
DECLARE e events; v_n integer;
BEGIN
  SELECT * INTO e FROM events WHERE id = p_event;
  IF NOT FOUND THEN RAISE EXCEPTION 'no event %', p_event; END IF;
  INSERT INTO work_items (agent_id, subscription_id, event_id, title, summary, url, kind)
  SELECT DISTINCT ON (r.agent) r.agent, r.sub, e.id, e.title, e.summary, e.url, p_kind
  FROM unnest(coalesce(p_agents, '{}'::uuid[]), coalesce(p_subscriptions, '{}'::uuid[])) WITH ORDINALITY AS r(agent, sub, ord)
  WHERE r.agent IS NOT NULL
  ORDER BY r.agent, r.ord
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END $$;
COMMENT ON FUNCTION deliver IS 'The one place that puts an event into agents'' queues: one work item per agent, however it was chosen.';

CREATE OR REPLACE FUNCTION ingest_event(
  p_source text, p_delivery_id text, p_repo text, p_kind text, p_action text,
  p_subject integer, p_labels text[], p_actor text, p_title text, p_summary text,
  p_url text, p_body text, p_payload jsonb, p_occurred_at timestamptz
) RETURNS TABLE (event_id bigint, work_items_created integer)
LANGUAGE plpgsql AS $$
DECLARE v_id bigint; v_n integer; v_agents uuid[]; v_subs uuid[];
BEGIN
  INSERT INTO events (source, delivery_id, repo, kind, action, subject, labels, actor, title, summary, url, payload, body, occurred_at)
  VALUES (p_source, p_delivery_id, p_repo, p_kind, p_action, p_subject, coalesce(p_labels, '{}'), p_actor, coalesce(p_title, ''), coalesce(p_summary, ''), p_url, coalesce(p_payload, '{}'), nullif(p_body, ''), p_occurred_at)
  ON CONFLICT (delivery_id) DO NOTHING
  RETURNING id INTO v_id;
  IF v_id IS NULL THEN
    RETURN QUERY SELECT NULL::bigint, 0;
    RETURN;
  END IF;
  SELECT array_agg(x.agent_id ORDER BY x.agent_id), array_agg(x.id ORDER BY x.agent_id) INTO v_agents, v_subs
  FROM (
    SELECT DISTINCT ON (s.agent_id) s.agent_id, s.id
    FROM subscriptions s JOIN agents a ON a.id = s.agent_id
    WHERE s.active AND a.active
      AND s.source = p_source
      AND (s.repo IS NULL OR s.repo = p_repo)
      AND s.label = ANY (coalesce(p_labels, '{}'))
      AND (s.event_kinds IS NULL OR (p_kind || '.' || p_action) = ANY (s.event_kinds))
      AND (a.self_marker IS NULL OR position(a.self_marker IN coalesce(p_body, '')) = 0)
    ORDER BY s.agent_id, s.created_at
  ) x;
  v_n := deliver(v_id, v_agents, v_subs, 'task');
  RETURN QUERY SELECT v_id, v_n;
END $$;

DROP FUNCTION send_message_as(uuid, text, text, text, text[], text, text, text, jsonb);
DROP FUNCTION send_message(text, text, text, text, text[], text, text, text, jsonb);

CREATE FUNCTION send_message(
  p_from text, p_to text, p_to_role text, p_delivery_id text, p_tags text[],
  p_title text, p_summary text, p_url text, p_payload jsonb, p_body text DEFAULT NULL
) RETURNS TABLE (event_id bigint, work_items_created integer)
LANGUAGE plpgsql AS $$
DECLARE v_id bigint; v_n integer; v_agents uuid[];
BEGIN
  INSERT INTO events (source, delivery_id, repo, kind, action, subject, labels, actor, title, summary, url, payload, body, occurred_at)
  VALUES ('agent', p_delivery_id, 'agents', 'message', CASE WHEN p_to_role IS NOT NULL THEN 'broadcast' ELSE 'direct' END, NULL,
          coalesce(p_tags, '{}'), p_from, coalesce(p_title, ''), coalesce(p_summary, ''), p_url, coalesce(p_payload, '{}'), coalesce(nullif(p_body, ''), p_summary), now())
  RETURNING id INTO v_id;
  SELECT array_agg(a.id) INTO v_agents FROM agents a
  WHERE a.active AND a.name <> p_from AND ((p_to IS NOT NULL AND a.name = p_to) OR (p_to_role IS NOT NULL AND a.role = p_to_role));
  v_n := deliver(v_id, v_agents, NULL, 'task');
  RETURN QUERY SELECT v_id, v_n;
END $$;

CREATE FUNCTION send_message_as(
  p_session uuid, p_to text, p_to_role text, p_delivery_id text, p_tags text[],
  p_title text, p_summary text, p_url text, p_payload jsonb, p_body text DEFAULT NULL
) RETURNS TABLE (event_id bigint, work_items_created integer)
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions;
BEGIN
  v := live_session(p_session);
  RETURN QUERY SELECT * FROM send_message((SELECT name FROM agents WHERE id = v.agent_id), p_to, p_to_role, p_delivery_id, p_tags, p_title, p_summary, p_url, p_payload, p_body);
END $$;

CREATE OR REPLACE FUNCTION publish_run_step(r workflow_runs, p_n integer, p_name text, p_outcome text, p_verified_by text, p_actor text, p_detail text) RETURNS bigint
LANGUAGE plpgsql AS $$
DECLARE v_id bigint; v_total integer := jsonb_array_length(r.steps); v_title text; v_summary text; v_labels text[] := ARRAY['workflow-progress', r.workflow || '-progress']; v_agents uuid[]; v_subs uuid[];
BEGIN
  v_title := format('%s of %s: %s/%s step: %s', r.workflow, r.subject, p_n, v_total, p_name);
  v_summary := format('%s/%s step: %s, %s (%s)%s', p_n, v_total, p_name, replace(p_outcome, '_', ' '),
    CASE p_verified_by WHEN 'bus' THEN 'verified by the bus' ELSE 'attested by ' || coalesce(p_actor, 'an agent') END,
    CASE WHEN p_detail IS NULL OR p_detail = '' THEN '' ELSE '. ' || p_detail END);
  INSERT INTO events (source, delivery_id, repo, kind, action, subject, labels, actor, title, summary, url, payload, body, occurred_at)
  VALUES ('workflow', format('workflow:%s:%s:%s', r.id, p_n, p_outcome), r.subject, r.workflow, 'step_' || p_outcome, NULL, v_labels, coalesce(p_actor, 'agent-bus'), v_title, v_summary, NULL,
    jsonb_build_object('run', r.id, 'workflow', r.workflow, 'version', r.version, 'subject', r.subject, 'n', p_n, 'total', v_total, 'step', p_name, 'outcome', p_outcome, 'verified_by', p_verified_by, 'run_status', r.status), v_summary, now())
  RETURNING id INTO v_id;
  SELECT array_agg(x.agent_id ORDER BY x.agent_id), array_agg(x.id ORDER BY x.agent_id) INTO v_agents, v_subs
  FROM (
    SELECT DISTINCT ON (s.agent_id) s.agent_id, s.id
    FROM subscriptions s JOIN agents a ON a.id = s.agent_id
    WHERE s.active AND a.active AND s.source = 'workflow' AND s.label = ANY (v_labels)
      AND (s.repo IS NULL OR s.repo = r.subject)
      AND (s.event_kinds IS NULL OR (r.workflow || '.step_' || p_outcome) = ANY (s.event_kinds))
    ORDER BY s.agent_id, s.created_at
  ) x;
  PERFORM deliver(v_id, v_agents, v_subs, 'update');
  RETURN v_id;
END $$;

-- ---------------------------------------------------------------------------
-- Requests (14 Dec 2026): one primitive for coordination between agents. A
-- request is an event sent to chosen agents with a rule for when it is
-- satisfied and a deadline. The five patterns are settings of it:
--   direct         agentctl send (no request row)
--   any            first agent to claim takes it; the other copies are withdrawn
--   all            every recipient finishes its copy
--   quorum         at least quorum_n recipients finish theirs
--   announcement   rule all, with copies of kind 'ack' that must be finished
--                  with a restatement
-- finish_work and claim_work call settle(); sweep() expires overdue requests.
-- The requester gets one report (an update) when a request is satisfied or
-- expires. claim_work, finish_work and sweep below replace the earlier ones.
-- ---------------------------------------------------------------------------

ALTER TABLE work_items DROP CONSTRAINT work_items_status_check;
ALTER TABLE work_items ADD CONSTRAINT work_items_status_check CHECK (status IN ('pending','claimed','done','failed','cancelled','parked','withdrawn'));
ALTER TABLE work_items DROP CONSTRAINT work_items_kind_check;
ALTER TABLE work_items ADD CONSTRAINT work_items_kind_check CHECK (kind IN ('task','update','ack'));

CREATE TABLE requests (
  event_id bigint PRIMARY KEY REFERENCES events(id) ON DELETE CASCADE,
  requester_agent_id uuid NOT NULL REFERENCES agents(id),
  rule text NOT NULL CHECK (rule IN ('any','all','quorum')),
  quorum_n integer,
  needs_ack boolean NOT NULL DEFAULT false,
  recipients integer NOT NULL CHECK (recipients >= 1),
  respond_by timestamptz NOT NULL,
  state text NOT NULL DEFAULT 'open' CHECK (state IN ('open','satisfied','expired')),
  settled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (rule <> 'quorum' OR (quorum_n >= 1 AND quorum_n <= recipients))
);
CREATE INDEX requests_open ON requests (respond_by) WHERE state = 'open';
COMMENT ON TABLE requests IS 'A request for a response from chosen agents: who asked, the rule for when it is satisfied (any, all, quorum), and the deadline. One row per requesting event.';

-- One line per recipient of a request: who, what they did, and how they stand.
CREATE VIEW request_responses AS
SELECT r.event_id, a.name AS agent, w.id AS item, w.status, w.result, w.updated_at,
  (SELECT s.status FROM agent_status s WHERE s.agent = a.name) AS agent_status
FROM requests r JOIN work_items w ON w.event_id = r.event_id JOIN agents a ON a.id = w.agent_id;

-- Tells the requester how its request ended. A plain delivery: it carries no request of its own.
CREATE FUNCTION report_request(p_event bigint, p_outcome text) RETURNS bigint
LANGUAGE plpgsql AS $$
DECLARE r requests; e events; v_id bigint; v_who text; v_missing text; v_summary text; v_body text;
BEGIN
  SELECT * INTO r FROM requests WHERE event_id = p_event;
  SELECT * INTO e FROM events WHERE id = p_event;
  SELECT string_agg(format('%s: %s', agent, coalesce(nullif(result, ''), status)), chr(10) ORDER BY agent) INTO v_who
  FROM request_responses WHERE event_id = p_event AND status IN ('done', 'claimed');
  SELECT string_agg(format('%s (%s; its copy is %s)', agent, coalesce(agent_status, 'unknown'), status), ', ' ORDER BY agent) INTO v_missing
  FROM request_responses WHERE event_id = p_event AND status NOT IN ('done', 'claimed', 'withdrawn');
  v_summary := format('%s: %s. %s of %s responded%s', CASE p_outcome WHEN 'satisfied' THEN 'Satisfied' ELSE 'Expired' END,
    CASE r.rule WHEN 'any' THEN 'one agent was needed' WHEN 'all' THEN 'every recipient was needed' ELSE format('%s were needed', r.quorum_n) END,
    (SELECT count(*) FROM request_responses WHERE event_id = p_event AND status IN ('done', 'claimed')), r.recipients,
    CASE WHEN v_missing IS NULL THEN '.' ELSE '. No response from: ' || v_missing || '.' END);
  v_body := v_summary || chr(10) || chr(10) || 'Your request: ' || e.title || CASE WHEN v_who IS NULL THEN '' ELSE chr(10) || chr(10) || 'Responses:' || chr(10) || v_who END;
  INSERT INTO events (source, delivery_id, repo, kind, action, subject, labels, actor, title, summary, url, payload, body, occurred_at)
  VALUES ('bus', format('bus:request.%s:%s', p_outcome, p_event), (SELECT name FROM agents WHERE id = r.requester_agent_id), 'request', p_outcome, NULL,
    ARRAY['request-report'], 'agent-bus', format('Request %s: %s', p_outcome, e.title), v_summary, NULL,
    jsonb_build_object('request', p_event, 'outcome', p_outcome, 'rule', r.rule), v_body, now())
  ON CONFLICT (delivery_id) DO NOTHING
  RETURNING id INTO v_id;
  IF v_id IS NOT NULL THEN PERFORM deliver(v_id, ARRAY[r.requester_agent_id], NULL, 'update'); END IF;
  RETURN v_id;
END $$;

-- Checks a request's rule after a response and closes it when the rule is met.
CREATE FUNCTION settle(p_event bigint) RETURNS text
LANGUAGE plpgsql AS $$
DECLARE r requests; v_done integer; v_met boolean;
BEGIN
  SELECT * INTO r FROM requests WHERE event_id = p_event AND state = 'open' FOR UPDATE;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT count(*) INTO v_done FROM work_items WHERE event_id = p_event AND status = 'done';
  v_met := CASE r.rule WHEN 'all' THEN v_done >= r.recipients WHEN 'quorum' THEN v_done >= r.quorum_n ELSE false END;
  IF NOT v_met THEN RETURN 'open'; END IF;
  UPDATE requests SET state = 'satisfied', settled_at = now() WHERE event_id = p_event;
  UPDATE work_items SET status = 'withdrawn', result = 'withdrawn: enough agents had responded', updated_at = now()
  WHERE id IN (SELECT id FROM work_items WHERE event_id = p_event AND status = 'pending' FOR UPDATE SKIP LOCKED);
  PERFORM report_request(p_event, 'satisfied');
  RETURN 'satisfied';
END $$;

CREATE FUNCTION request_as(
  p_session uuid, p_to text[], p_to_role text, p_rule text, p_quorum_n integer, p_within interval, p_needs_ack boolean,
  p_delivery_id text, p_tags text[], p_title text, p_summary text, p_body text, p_url text
) RETURNS TABLE (event_id bigint, recipients integer, respond_by timestamptz)
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; v_from text; v_agents uuid[]; v_unknown text; v_id bigint; v_n integer; v_by timestamptz := now() + coalesce(p_within, interval '60 minutes');
BEGIN
  v := live_session(p_session);
  SELECT name INTO v_from FROM agents WHERE id = v.agent_id;
  IF p_rule NOT IN ('any', 'all', 'quorum') THEN RAISE EXCEPTION 'rule is any, all or quorum'; END IF;
  IF p_to IS NOT NULL THEN
    SELECT string_agg(n, ', ') INTO v_unknown FROM unnest(p_to) AS n WHERE NOT EXISTS (SELECT 1 FROM agents a WHERE a.active AND a.name = n);
    IF v_unknown IS NOT NULL THEN RAISE EXCEPTION 'no active agent named: %', v_unknown; END IF;
  END IF;
  SELECT array_agg(a.id) INTO v_agents FROM agents a
  WHERE a.active AND a.id <> v.agent_id AND ((p_to IS NOT NULL AND a.name = ANY (p_to)) OR (p_to_role IS NOT NULL AND a.role = p_to_role));
  v_n := coalesce(array_length(v_agents, 1), 0);
  IF v_n = 0 THEN RAISE EXCEPTION 'a request needs at least one recipient other than yourself'; END IF;
  IF p_rule = 'quorum' AND (p_quorum_n IS NULL OR p_quorum_n < 1 OR p_quorum_n > v_n) THEN RAISE EXCEPTION 'quorum needs a number between 1 and % (the recipients)', v_n; END IF;
  INSERT INTO events (source, delivery_id, repo, kind, action, subject, labels, actor, title, summary, url, payload, body, occurred_at)
  VALUES ('agent', p_delivery_id, 'agents', 'request', p_rule, NULL, coalesce(p_tags, '{}'), v_from, coalesce(p_title, ''), coalesce(p_summary, ''), p_url,
    jsonb_build_object('from', v_from, 'rule', p_rule, 'quorum', p_quorum_n, 'needs_ack', coalesce(p_needs_ack, false), 'respond_by', v_by), coalesce(nullif(p_body, ''), p_summary), now())
  RETURNING id INTO v_id;
  INSERT INTO requests (event_id, requester_agent_id, rule, quorum_n, needs_ack, recipients, respond_by)
  VALUES (v_id, v.agent_id, p_rule, CASE WHEN p_rule = 'quorum' THEN p_quorum_n END, coalesce(p_needs_ack, false), v_n, v_by);
  PERFORM deliver(v_id, v_agents, NULL, CASE WHEN coalesce(p_needs_ack, false) THEN 'ack' ELSE 'task' END);
  RETURN QUERY SELECT v_id, v_n, v_by;
END $$;

-- Claim. For a request with rule 'any' the first claimer takes it: the request
-- row is locked first, so two agents claiming their copies at the same moment
-- cannot both win; the loser's copy is withdrawn and it is offered its next item.
CREATE OR REPLACE FUNCTION claim_work(p_session uuid) RETURNS SETOF work_items
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; w work_items; r requests;
BEGIN
  v := live_session(p_session);
  LOOP
    SELECT * INTO w FROM work_items
    WHERE agent_id = v.agent_id AND (status = 'pending' OR (status = 'claimed' AND lease_until < now()))
    ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 1;
    IF NOT FOUND THEN RETURN; END IF;
    r := NULL;
    IF w.event_id IS NOT NULL THEN
      SELECT * INTO r FROM requests WHERE event_id = w.event_id AND rule = 'any' FOR UPDATE;
    END IF;
    IF r.event_id IS NOT NULL AND r.state <> 'open' AND w.status = 'pending' THEN
      UPDATE work_items SET status = 'withdrawn', result = 'withdrawn: another agent took this request', updated_at = now() WHERE id = w.id;
      CONTINUE;
    END IF;
    UPDATE work_items SET status = 'claimed', claimed_session_id = p_session,
      lease_until = now() + interval '15 minutes', attempts = attempts + 1, updated_at = now()
    WHERE id = w.id RETURNING * INTO w;
    IF r.event_id IS NOT NULL AND r.state = 'open' THEN
      UPDATE requests SET state = 'satisfied', settled_at = now() WHERE event_id = r.event_id;
      UPDATE work_items SET status = 'withdrawn', result = 'withdrawn: another agent took this request', updated_at = now()
      WHERE id IN (SELECT id FROM work_items WHERE event_id = r.event_id AND status = 'pending' AND id <> w.id FOR UPDATE SKIP LOCKED);
      PERFORM report_request(r.event_id, 'satisfied');
    END IF;
    RETURN NEXT w;
    RETURN;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION finish_work(p_session uuid, p_item bigint, p_status text, p_result text) RETURNS work_items
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; r work_items;
BEGIN
  IF p_status NOT IN ('done', 'failed', 'cancelled', 'pending') THEN RAISE EXCEPTION 'invalid status %', p_status; END IF;
  v := live_session(p_session);
  IF p_status = 'done' AND length(trim(coalesce(p_result, ''))) < 40
     AND EXISTS (SELECT 1 FROM work_items WHERE id = p_item AND claimed_session_id = p_session AND status = 'claimed' AND kind = 'ack') THEN
    RAISE EXCEPTION 'this item needs an acknowledgement: say in your own words what you understood and what changes for you (40 characters or more)';
  END IF;
  UPDATE work_items SET status = p_status, result = p_result, updated_at = now(),
    claimed_session_id = CASE WHEN p_status = 'pending' THEN NULL ELSE claimed_session_id END,
    lease_until = NULL
  WHERE id = p_item AND claimed_session_id = p_session AND status = 'claimed'
  RETURNING * INTO r;
  IF NOT FOUND THEN RAISE EXCEPTION 'work item % is not claimed by session %', p_item, p_session; END IF;
  IF p_status = 'done' AND r.event_id IS NOT NULL THEN PERFORM settle(r.event_id); END IF;
  RETURN r;
END $$;

CREATE OR REPLACE FUNCTION sweep(p_source text DEFAULT 'manual') RETURNS jsonb
LANGUAGE plpgsql AS $$
DECLARE s record; v_lost integer := 0; v_released integer := 0; v_parked integer := 0; v_unresponsive integer := 0; v_stalled integer := 0; v_runs integer := 0; v_requests integer := 0; v_a integer; v_b integer; v_change jsonb;
BEGIN
  IF NOT pg_try_advisory_xact_lock(7262871) THEN RETURN jsonb_build_object('skipped', true); END IF;

  FOR s IN
    SELECT ses.id, ses.claude_session_id, ses.last_heartbeat_at, a.name AS agent, b.max_attempts, b.lost_after_seconds
    FROM agent_sessions ses JOIN agents a ON a.id = ses.agent_id JOIN bus_settings b ON b.profile = a.profile
    WHERE ses.ended_at IS NULL AND ses.last_heartbeat_at < now() - b.lost_after_seconds * interval '1 second'
    FOR UPDATE OF ses SKIP LOCKED
  LOOP
    UPDATE agent_sessions SET ended_at = now(), end_reason = 'lost' WHERE id = s.id;
    WITH rel AS (
      UPDATE work_items SET status = CASE WHEN attempts >= s.max_attempts THEN 'parked' ELSE 'pending' END,
        claimed_session_id = NULL, lease_until = NULL, updated_at = now(),
        progress = progress || jsonb_build_array(jsonb_build_object('at', now(), 'session', s.id, 'note', format('released by the bus: the session holding it (%s) sent no heartbeat for %s seconds', s.claude_session_id, s.lost_after_seconds)))
      WHERE claimed_session_id = s.id AND status = 'claimed' RETURNING id, status, title)
    , parked AS (
      SELECT bus_event('task', 'parked', s.agent, id::text, format('Task #%s of %s is parked', id, s.agent), format('It was released %s time(s) by lost sessions and will not be offered again: %s', s.max_attempts, title), jsonb_build_object('agent', s.agent, 'item', id)) FROM rel WHERE status = 'parked')
    SELECT (SELECT count(*) FROM rel WHERE status = 'pending'), (SELECT count(*) FROM parked) INTO v_a, v_b;
    PERFORM bus_event('agent', 'lost', s.agent, s.id::text, format('Agent %s is lost', s.agent),
      format('Its session %s sent no heartbeat since %s. %s task(s) went back to the queue, %s parked.', s.claude_session_id, to_char(s.last_heartbeat_at AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS "UTC"'), v_a, v_b),
      jsonb_build_object('agent', s.agent, 'session', s.id, 'claude_session_id', s.claude_session_id, 'last_heartbeat_at', s.last_heartbeat_at, 'released', v_a, 'parked', v_b));
    v_lost := v_lost + 1; v_released := v_released + v_a; v_parked := v_parked + v_b;
  END LOOP;

  FOR s IN
    SELECT ses.id, a.name AS agent, w.id AS item, w.title, b.unresponsive_after_seconds
    FROM agent_sessions ses JOIN agents a ON a.id = ses.agent_id JOIN bus_settings b ON b.profile = a.profile
    JOIN LATERAL (SELECT id, title, updated_at FROM work_items WHERE agent_id = a.id AND status = 'pending' ORDER BY id LIMIT 1) w ON true
    WHERE ses.ended_at IS NULL AND ses.last_heartbeat_at > now() - b.silent_after_seconds * interval '1 second'
      AND w.updated_at < now() - b.unresponsive_after_seconds * interval '1 second'
  LOOP
    IF bus_event('agent', 'unresponsive', s.agent, s.id::text || ':' || s.item, format('Agent %s is not picking up work', s.agent),
      format('Its doorbell is running but task #%s has waited more than %s seconds unclaimed: %s', s.item, s.unresponsive_after_seconds, s.title),
      jsonb_build_object('agent', s.agent, 'session', s.id, 'item', s.item)) IS NOT NULL THEN v_unresponsive := v_unresponsive + 1; END IF;
  END LOOP;

  FOR s IN
    SELECT w.id AS item, w.title, w.updated_at, a.name AS agent, b.stalled_after_seconds
    FROM work_items w JOIN agent_sessions ses ON ses.id = w.claimed_session_id AND ses.ended_at IS NULL
    JOIN agents a ON a.id = w.agent_id JOIN bus_settings b ON b.profile = a.profile
    WHERE w.status = 'claimed' AND w.updated_at < now() - b.stalled_after_seconds * interval '1 second'
  LOOP
    IF bus_event('task', 'stalled', s.agent, s.item::text || ':' || extract(epoch FROM s.updated_at)::bigint, format('Task #%s of %s has stalled', s.item, s.agent),
      format('Claimed, with no progress note for more than %s seconds: %s', s.stalled_after_seconds, s.title),
      jsonb_build_object('agent', s.agent, 'item', s.item)) IS NOT NULL THEN v_stalled := v_stalled + 1; END IF;
  END LOOP;

  FOR s IN SELECT event_id FROM requests WHERE state = 'open' AND respond_by < now() FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE requests SET state = 'expired', settled_at = now() WHERE event_id = s.event_id;
    PERFORM report_request(s.event_id, 'expired');
    v_requests := v_requests + 1;
  END LOOP;

  v_runs := expire_runs();
  v_change := jsonb_build_object('lost', v_lost, 'released', v_released, 'parked', v_parked, 'unresponsive', v_unresponsive, 'stalled', v_stalled, 'runs_timed_out', v_runs, 'requests_expired', v_requests);
  UPDATE sweep_state SET last_at = now(), last_source = p_source, runs = runs + 1,
    last_change_at = CASE WHEN v_lost + v_unresponsive + v_stalled + v_runs + v_requests > 0 THEN now() ELSE last_change_at END,
    last_change = CASE WHEN v_lost + v_unresponsive + v_stalled + v_runs + v_requests > 0 THEN v_change || jsonb_build_object('source', p_source) ELSE last_change END;
  RETURN v_change;
END $$;

-- ---------------------------------------------------------------------------
-- Doorbell rules (14 Dec 2026). An agent is woken for work, not for news:
-- heartbeat() counts pending tasks and acknowledgements apart from pending
-- updates, and the watch ends only for the former. An item put on hold is
-- parked (park_work / unpark_work) so it neither wakes the agent nor marks it
-- unresponsive. The report on a request is a task, because its sender asked
-- for it. heartbeat and report_request below replace the earlier definitions.
-- ---------------------------------------------------------------------------

DROP FUNCTION heartbeat(uuid);
CREATE FUNCTION heartbeat(p_session uuid) RETURNS TABLE (pending integer, claimed integer, updates integer)
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions;
BEGIN
  v := live_session(p_session);
  UPDATE agent_sessions SET last_heartbeat_at = now() WHERE id = p_session;
  UPDATE work_items SET lease_until = now() + interval '15 minutes' WHERE claimed_session_id = p_session AND status = 'claimed';
  PERFORM sweep('heartbeat:' || (SELECT name FROM agents WHERE id = v.agent_id));
  RETURN QUERY SELECT
    (SELECT count(*)::integer FROM work_items WHERE agent_id = v.agent_id AND ((status = 'pending' AND kind <> 'update') OR (status = 'claimed' AND lease_until < now()))),
    (SELECT count(*)::integer FROM work_items WHERE claimed_session_id = p_session AND status = 'claimed'),
    (SELECT count(*)::integer FROM work_items WHERE agent_id = v.agent_id AND status = 'pending' AND kind = 'update');
END $$;

CREATE FUNCTION park_work(p_session uuid, p_item bigint, p_reason text) RETURNS work_items
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; r work_items;
BEGIN
  v := live_session(p_session);
  IF length(trim(coalesce(p_reason, ''))) = 0 THEN RAISE EXCEPTION 'say why the item is on hold'; END IF;
  UPDATE work_items SET status = 'parked', claimed_session_id = NULL, lease_until = NULL, updated_at = now(),
    progress = progress || jsonb_build_array(jsonb_build_object('at', now(), 'session', p_session, 'note', 'parked: ' || p_reason))
  WHERE id = p_item AND agent_id = v.agent_id AND (status = 'pending' OR (status = 'claimed' AND claimed_session_id = p_session))
  RETURNING * INTO r;
  IF NOT FOUND THEN RAISE EXCEPTION 'work item % is not pending in your queue or claimed by this session', p_item; END IF;
  RETURN r;
END $$;

CREATE FUNCTION unpark_work(p_session uuid, p_item bigint) RETURNS work_items
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; r work_items;
BEGIN
  v := live_session(p_session);
  UPDATE work_items SET status = 'pending', updated_at = now(),
    progress = progress || jsonb_build_array(jsonb_build_object('at', now(), 'session', p_session, 'note', 'taken off hold'))
  WHERE id = p_item AND agent_id = v.agent_id AND status = 'parked'
  RETURNING * INTO r;
  IF NOT FOUND THEN RAISE EXCEPTION 'work item % is not parked in your queue', p_item; END IF;
  RETURN r;
END $$;

-- Tells the requester how its request ended. Delivered as a task: the sender asked for it and is woken for it.
CREATE OR REPLACE FUNCTION report_request(p_event bigint, p_outcome text) RETURNS bigint
LANGUAGE plpgsql AS $$
DECLARE r requests; e events; v_id bigint; v_who text; v_missing text; v_summary text; v_body text;
BEGIN
  SELECT * INTO r FROM requests WHERE event_id = p_event;
  SELECT * INTO e FROM events WHERE id = p_event;
  SELECT string_agg(format('%s: %s', agent, coalesce(nullif(result, ''), status)), chr(10) ORDER BY agent) INTO v_who
  FROM request_responses WHERE event_id = p_event AND status IN ('done', 'claimed');
  SELECT string_agg(format('%s (%s; its copy is %s)', agent, coalesce(agent_status, 'unknown'), status), ', ' ORDER BY agent) INTO v_missing
  FROM request_responses WHERE event_id = p_event AND status NOT IN ('done', 'claimed', 'withdrawn');
  v_summary := format('%s: %s. %s of %s responded%s', CASE p_outcome WHEN 'satisfied' THEN 'Satisfied' ELSE 'Expired' END,
    CASE r.rule WHEN 'any' THEN 'one agent was needed' WHEN 'all' THEN 'every recipient was needed' ELSE format('%s were needed', r.quorum_n) END,
    (SELECT count(*) FROM request_responses WHERE event_id = p_event AND status IN ('done', 'claimed')), r.recipients,
    CASE WHEN v_missing IS NULL THEN '.' ELSE '. No response from: ' || v_missing || '.' END);
  v_body := v_summary || chr(10) || chr(10) || 'Your request: ' || e.title || CASE WHEN v_who IS NULL THEN '' ELSE chr(10) || chr(10) || 'Responses:' || chr(10) || v_who END;
  INSERT INTO events (source, delivery_id, repo, kind, action, subject, labels, actor, title, summary, url, payload, body, occurred_at)
  VALUES ('bus', format('bus:request.%s:%s', p_outcome, p_event), (SELECT name FROM agents WHERE id = r.requester_agent_id), 'request', p_outcome, NULL,
    ARRAY['request-report'], 'agent-bus', format('Request %s: %s', p_outcome, e.title), v_summary, NULL,
    jsonb_build_object('request', p_event, 'outcome', p_outcome, 'rule', r.rule), v_body, now())
  ON CONFLICT (delivery_id) DO NOTHING
  RETURNING id INTO v_id;
  IF v_id IS NOT NULL THEN PERFORM deliver(v_id, ARRAY[r.requester_agent_id], NULL, 'task'); END IF;
  RETURN v_id;
END $$;

-- ---------------------------------------------------------------------------
-- For Org Brain UI's Platform agents page (15 Dec 2026). An item on hold can
-- say it waits for the owner, and a platform agent can record work that did
-- not come from its queue, so the page shows what it is really working on.
-- park_work below replaces the three-parameter definition above.
-- ---------------------------------------------------------------------------

DROP FUNCTION park_work(uuid, bigint, text);
CREATE FUNCTION park_work(p_session uuid, p_item bigint, p_reason text, p_waits_for text DEFAULT NULL) RETURNS work_items
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; r work_items;
BEGIN
  v := live_session(p_session);
  IF length(trim(coalesce(p_reason, ''))) = 0 THEN RAISE EXCEPTION 'say why the item is on hold'; END IF;
  IF p_waits_for IS NOT NULL AND p_waits_for <> 'owner' THEN RAISE EXCEPTION 'an item can wait for the owner or for nobody in particular'; END IF;
  UPDATE work_items SET status = 'parked', claimed_session_id = NULL, lease_until = NULL, updated_at = now(),
    progress = progress || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('at', now(), 'session', p_session, 'note', 'parked: ' || p_reason, 'waits_for', p_waits_for)))
  WHERE id = p_item AND agent_id = v.agent_id AND (status = 'pending' OR (status = 'claimed' AND claimed_session_id = p_session))
  RETURNING * INTO r;
  IF NOT FOUND THEN RAISE EXCEPTION 'work item % is not pending in your queue or claimed by this session', p_item; END IF;
  RETURN r;
END $$;

CREATE FUNCTION start_own_work(p_session uuid, p_title text, p_url text) RETURNS work_items
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; r work_items;
BEGIN
  v := live_session(p_session);
  IF length(trim(coalesce(p_title, ''))) = 0 THEN RAISE EXCEPTION 'say what you are working on'; END IF;
  INSERT INTO work_items (agent_id, title, url, status, kind, claimed_session_id, lease_until, progress)
  VALUES (v.agent_id, trim(p_title), nullif(trim(coalesce(p_url, '')), ''), 'claimed', 'task', p_session, now() + interval '15 minutes',
    jsonb_build_array(jsonb_build_object('at', now(), 'session', p_session, 'note', 'started; this work did not come from the queue')))
  RETURNING * INTO r;
  RETURN r;
END $$;

GRANT EXECUTE ON FUNCTION park_work(uuid, bigint, text, text), start_own_work(uuid, text, text) TO agent_bus_app;

-- ---------------------------------------------------------------------------
-- Environment updates (15 Dec 2026). A change to the machines platform agents
-- run on (a tool, a dependency, a setting) is a script in cloud-env/updates/.
-- Each agent's session reports, per update, what its machine has; the latest
-- report per agent is kept. `agentctl env-status` reads it. Design:
-- cloud-env/updates/README.md.
-- ---------------------------------------------------------------------------

CREATE TABLE env_update_status (
  update_id text NOT NULL CHECK (update_id ~ '^[0-9]{4}-[a-z0-9-]+$'),
  agent_id uuid NOT NULL REFERENCES agents(id),
  status text NOT NULL CHECK (status IN ('present', 'applied', 'missing', 'failed')),
  detail text,
  host text NOT NULL DEFAULT '',
  session_id uuid REFERENCES agent_sessions(id),
  recorded_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (update_id, agent_id)
);
COMMENT ON TABLE env_update_status IS 'Latest report, per platform agent, of whether its machine has each environment update (cloud-env/updates).';

CREATE FUNCTION record_env_update_as(p_session uuid, p_update text, p_status text, p_detail text, p_host text) RETURNS env_update_status
LANGUAGE plpgsql AS $$
DECLARE v agent_sessions; r env_update_status;
BEGIN
  v := live_session(p_session);
  INSERT INTO env_update_status (update_id, agent_id, status, detail, host, session_id)
  VALUES (p_update, v.agent_id, p_status, left(p_detail, 500), coalesce(p_host, ''), p_session)
  ON CONFLICT (update_id, agent_id) DO UPDATE SET status = EXCLUDED.status, detail = EXCLUDED.detail, host = EXCLUDED.host, session_id = EXCLUDED.session_id, recorded_at = now()
  RETURNING * INTO r;
  RETURN r;
END $$;

GRANT SELECT ON env_update_status TO agent_bus_app;
GRANT EXECUTE ON FUNCTION record_env_update_as(uuid, text, text, text, text) TO agent_bus_app;

-- CD-079 (owner, 21 Dec 2026): a GitHub letter sent with `agentctl send <agent> --github
-- <owner/repo>#<n>` is posted as a comment and, in the same step, put in the
-- recipient's queue as a message that carries the comment's link. When the
-- ingest later sees that comment being created, it gives it to every
-- subscriber as before, except a platform agent that already holds the letter
-- as a message with that link: the letter is not queued for it twice. An edit
-- of the comment is delivered as before.
CREATE OR REPLACE FUNCTION ingest_event(
  p_source text, p_delivery_id text, p_repo text, p_kind text, p_action text,
  p_subject integer, p_labels text[], p_actor text, p_title text, p_summary text,
  p_url text, p_body text, p_payload jsonb, p_occurred_at timestamptz
) RETURNS TABLE (event_id bigint, work_items_created integer)
LANGUAGE plpgsql AS $$
DECLARE v_id bigint; v_n integer; v_agents uuid[]; v_subs uuid[];
BEGIN
  INSERT INTO events (source, delivery_id, repo, kind, action, subject, labels, actor, title, summary, url, payload, body, occurred_at)
  VALUES (p_source, p_delivery_id, p_repo, p_kind, p_action, p_subject, coalesce(p_labels, '{}'), p_actor, coalesce(p_title, ''), coalesce(p_summary, ''), p_url, coalesce(p_payload, '{}'), nullif(p_body, ''), p_occurred_at)
  ON CONFLICT (delivery_id) DO NOTHING
  RETURNING id INTO v_id;
  IF v_id IS NULL THEN
    RETURN QUERY SELECT NULL::bigint, 0;
    RETURN;
  END IF;
  SELECT array_agg(x.agent_id ORDER BY x.agent_id), array_agg(x.id ORDER BY x.agent_id) INTO v_agents, v_subs
  FROM (
    SELECT DISTINCT ON (s.agent_id) s.agent_id, s.id
    FROM subscriptions s JOIN agents a ON a.id = s.agent_id
    WHERE s.active AND a.active
      AND s.source = p_source
      AND (s.repo IS NULL OR s.repo = p_repo)
      AND s.label = ANY (coalesce(p_labels, '{}'))
      AND (s.event_kinds IS NULL OR (p_kind || '.' || p_action) = ANY (s.event_kinds))
      AND (a.self_marker IS NULL OR position(a.self_marker IN coalesce(p_body, '')) = 0)
      AND NOT (p_source = 'github' AND p_kind = 'issue_comment' AND p_action = 'created' AND p_url IS NOT NULL AND EXISTS (
            SELECT 1 FROM work_items w JOIN events e ON e.id = w.event_id
            WHERE w.agent_id = s.agent_id AND e.source = 'agent' AND e.url = p_url))
    ORDER BY s.agent_id, s.created_at
  ) x;
  v_n := deliver(v_id, v_agents, v_subs, 'task');
  RETURN QUERY SELECT v_id, v_n;
END $$;
