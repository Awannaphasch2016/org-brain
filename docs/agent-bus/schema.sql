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
