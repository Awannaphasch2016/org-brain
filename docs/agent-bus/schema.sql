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
