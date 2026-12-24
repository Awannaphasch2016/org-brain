// Reads and writes of the platform's data (lib/platform-schema.mjs). Every
// read that concerns an organisation takes the organisation's id: nothing
// here looks a membership, a role, a project, or a knowledge source up by the
// person alone, so being in two organisations never mixes them.
//
// db: { query(text, params) -> { rows } } (lib/platform-db.mjs).

import { PHASES, phaseForAgent } from "./phases.mjs";
import { syncRunSql } from "./run-outcome.mjs";
import { isWord } from "./vocabulary.mjs";
import { knowledgeWithDecisions, recordRunDecisions } from "./decisions.mjs";
import { PLAYGROUND_AGENT_PREFIX, PLAYGROUND_PROJECT } from "./agent-playground.mjs";

function one(result) {
  return result.rows[0] ?? null;
}

// A project key that more than one organisation uses, written without
// anything that tells them apart (W1-2).
export class AmbiguousProjectKeyError extends Error {
  constructor(key, count) {
    super(`project key "${key}" belongs to ${count} organisations and nothing here says which: the record was refused, not guessed`);
    this.name = "AmbiguousProjectKeyError";
    this.key = key;
  }
}

const MODEL_PRICE_COLUMNS = `id, seq, vendor, model, host, input_usd_per_mtok::float8 as input_usd_per_mtok, output_usd_per_mtok::float8 as output_usd_per_mtok,
  cache_read_usd_per_mtok::float8 as cache_read_usd_per_mtok, source, fetched_at, recorded_at`;
// Plan W2-5 (migration 051): a price row recorded before its model's latest
// retirement is no price. A newer price brings the model back.
const NOT_RETIRED = `not exists (select 1 from retirements r where r.kind = 'model_price' and r.subject_id = p.vendor || ':' || p.model and r.retired_at >= p.recorded_at)`;

// The insert of one new model price (a new row; rows are never changed):
// the store's recordModelPrice and the command layer's prices.add
// (lib/commands/prices.mjs) write it the same way.
export function modelPriceInsert({ vendor, model, host = null, input, output, cacheRead = null, source, fetchedAt }) {
  return {
    text: `insert into model_prices (vendor, model, host, input_usd_per_mtok, output_usd_per_mtok, cache_read_usd_per_mtok, source, fetched_at)
         values ($1, $2, $3, $4::numeric, $5::numeric, $6::numeric, $7, $8::timestamptz)`,
    params: [vendor, model, host, input, output, cacheRead, source, new Date(fetchedAt).toISOString()],
  };
}

export function platformStore(db) {
  const q = (text, params = []) => db.query(text, params);
  // The id of the project a run-time row belongs to (W1-2), from what the
  // writer knows, most certain first: the project's own id, the
  // organisation it acts for, the Slack channel or workspace it was written
  // from. A writer that knows none of these gets the one project with the
  // key. Two or more left: refused (AmbiguousProjectKeyError), never
  // guessed. null when the key is empty or names no project (a setup's
  // thread before its project exists), or when the organisation named has
  // no project with the key: a row never takes another organisation's project.
  // W1-5: every write to step_runs or design_runs also writes its run in
  // runs (dual-write; same id), so readers can move to runs one by one. A
  // run that cannot be written is logged and the legacy write stands: the
  // runs row catches up at the run's next move. parentRunId: the run this
  // one follows; requestTraceId: what started it (else the parent's).
  const syncRun = async (table, id, { parentRunId = null, requestTraceId = null } = {}) => {
    if (!id) return;
    await q(syncRunSql(table), [id, /^[0-9a-f-]{36}$/i.test(String(parentRunId ?? "")) ? parentRunId : null, requestTraceId ? String(requestTraceId).slice(0, 200) : null])
      .catch((error) => console.error(`[run-record] ${table} ${id} not written to runs: ${error instanceof Error ? error.message : error}`));
  };
  // W2-3: a spend period's row (lib/spend-reservation.mjs; store.ensureSpendPeriod).
  const ensureSpendPeriod = async (period) => {
    await q(
      `insert into spend_periods (period, opening_usd, opening_unpriced_calls)
       select $1::text,
              case when exists (select 1 from spend_periods) then 0 else coalesce(sum(m.cost_usd), 0) end,
              case when exists (select 1 from spend_periods) then 0 else count(*) filter (where m.cost_usd is null) end
         from model_calls m
        where m.at >= ($1::text || '-01 00:00:00+00')::timestamptz and m.at < ($1::text || '-01 00:00:00+00')::timestamptz + interval '1 month'
          and m.architecture <> 'v1-claude-routine'
       on conflict (period) do nothing`,
      [period],
    );
  };
  const projectIdFor = async ({ key, orgId = null, projectId = null, channelId = "", workspaceId = "" } = {}) => {
    const text = String(key ?? "");
    if (!text && !projectId) return null;
    const rows = (await q(
      `select p.id, p.org_id,
              exists (select 1 from channel_connections c where c.org_id = p.org_id and $2::text <> '' and c.channel_id = $2::text) as in_channel,
              exists (select 1 from channel_connections c where c.org_id = p.org_id and $3::text <> '' and c.workspace_id = $3::text) as in_workspace
         from projects p where p.key = $1 or p.id::text = $4::text order by p.created_at`,
      [text, String(channelId ?? ""), String(workspaceId ?? ""), projectId ? String(projectId) : ""],
    )).rows;
    if (projectId) {
      const own = rows.find((row) => row.id === projectId);
      if (!own) throw new Error(`project ${projectId} does not exist`);
      return own.id;
    }
    if (orgId) return rows.find((row) => row.org_id === orgId)?.id ?? null;
    if (rows.length <= 1) return rows[0]?.id ?? null;
    for (const hint of ["in_channel", "in_workspace"]) {
      const narrowed = rows.filter((row) => row[hint]);
      if (narrowed.length === 1) return narrowed[0].id;
    }
    throw new AmbiguousProjectKeyError(text, rows.length);
  };
  // A read's filter to one organisation's project (W1-2): the row names
  // that organisation's project with this key, or names none and no other
  // organisation has the key (a row written before project_id). With no
  // organisation (orgParam null) nothing is filtered, as before.
  const ofOrganization = (alias, orgParam) =>
    `(${orgParam}::uuid is null or exists (select 1 from projects p where p.org_id = ${orgParam}::uuid and p.key = ${alias}.project_key
       and (${alias}.project_id = p.id or (${alias}.project_id is null and not exists (select 1 from projects o where o.key = ${alias}.project_key and o.id <> p.id)))))`;
  return {
    projectIdFor,
    // --- people -----------------------------------------------------------
    // The person behind an identity of a provider: a Slack user in one
    // workspace, a GitHub login. null for someone the platform does not know.
    async userByIdentity({ provider, tenant = "", externalId }) {
      // Org brain #449: an Org Brain user named by their own id (a web id's user).
      if (provider === "orgbrain") return /^[0-9a-f-]{36}$/i.test(String(externalId ?? "")) ? one(await q("select id, display_name, email from users where id = $1", [externalId])) : null;
      return one(await q(
        "select u.id, u.display_name, u.email from external_identities e join users u on u.id = e.user_id where e.provider = $1 and e.tenant = $2 and e.external_id = $3",
        [provider, tenant ?? "", String(externalId ?? "")],
      ));
    },
    // A person's own name and email, as they gave them on the web.
    async setProfile({ userId, displayName = null, email = null }) {
      await q("update users set display_name = coalesce($2, display_name), email = coalesce($3, email) where id = $1", [userId, displayName, email]);
    },
    async createUser({ displayName }) {
      return one(await q("insert into users (display_name) values ($1) returning id, display_name", [displayName]));
    },
    async linkIdentity({ userId, provider, tenant = "", externalId }) {
      await q("insert into external_identities (user_id, provider, tenant, external_id) values ($1, $2, $3, $4) on conflict (provider, tenant, external_id) do nothing", [userId, provider, tenant ?? "", externalId]);
    },
    async identitiesOf(userId, { provider, tenant = "" }) {
      return (await q("select external_id from external_identities where user_id = $1 and provider = $2 and tenant = $3", [userId, provider, tenant ?? ""])).rows.map((row) => row.external_id);
    },

    // --- organisations ----------------------------------------------------
    async organizationByKey(key) {
      return one(await q("select id, key, name, type from organizations where key = $1", [key]));
    },
    async organizationById(id) {
      return one(await q("select id, key, name, type from organizations where id = $1", [id]));
    },
    async createOrganization({ key, name, type }) {
      return one(await q("insert into organizations (key, name, type) values ($1, $2, $3) on conflict (key) do update set name = excluded.name returning id, key, name, type", [key, name, type]));
    },
    // The organisation a place belongs to: the channel's own connection, or
    // the connection of its whole workspace. null for a place nobody connected.
    async organizations() {
      return (await q("select id, key, name, type from organizations order by key", [])).rows;
    },
    async organizationForPlace({ kind, workspaceId = "", channelId = "", orgId = null }) {
      // Org brain #449: a web place names its organisation.
      if (kind === "web") return orgId ? one(await q("select id, key, name, type, '' as channel_id from organizations where id = $1", [orgId])) : null;
      return one(await q(
        `select o.id, o.key, o.name, o.type, c.channel_id
           from channel_connections c join organizations o on o.id = c.org_id
          where c.kind = $1 and c.workspace_id = $2 and c.channel_id in ($3, '')
          order by (c.channel_id = $3) desc limit 1`,
        [kind, workspaceId ?? "", channelId ?? ""],
      ));
    },
    // Every organisation that has a place in one workspace.
    async organizationsInWorkspace({ kind, workspaceId = "" }) {
      return (await q(
        `select distinct o.id, o.key, o.name, o.type
           from channel_connections c join organizations o on o.id = c.org_id
          where c.kind = $1 and c.workspace_id = $2 order by o.key`,
        [kind, workspaceId ?? ""],
      )).rows;
    },
    async connectPlace({ orgId, kind, workspaceId = "", channelId = "" }) {
      await q("insert into channel_connections (org_id, kind, workspace_id, channel_id) values ($1, $2, $3, $4) on conflict (kind, workspace_id, channel_id) do nothing", [orgId, kind, workspaceId, channelId]);
    },
    async placesOf(orgId) {
      return (await q("select kind, workspace_id, channel_id from channel_connections where org_id = $1 order by kind, workspace_id, channel_id", [orgId])).rows;
    },

    // --- membership and roles ---------------------------------------------
    async membership(orgId, userId) {
      return one(await q("select id, status, job_role from memberships where org_id = $1 and user_id = $2", [orgId, userId]));
    },
    async addMember({ orgId, userId }) {
      await q("insert into memberships (org_id, user_id) values ($1, $2) on conflict (org_id, user_id) do update set status = 'active'", [orgId, userId]);
    },
    async revokeMember({ orgId, userId }) {
      await q("update memberships set status = 'revoked' where org_id = $1 and user_id = $2", [orgId, userId]);
    },
    // Active members of an organisation with their identity at one provider
    // (their Slack user id in one workspace).
    async membersWithIdentity(orgId, { provider, tenant = "" }) {
      return (await q(
        `select m.user_id, e.external_id, m.job_role from memberships m join external_identities e on e.user_id = m.user_id
          where m.org_id = $1 and m.status = 'active' and e.provider = $2 and e.tenant = $3 order by e.external_id`,
        [orgId, provider, tenant ?? ""],
      )).rows;
    },
    // Every active member, with their Slack id in one workspace when they
    // have one (org-brain #449: web users have none).
    async activeMembers(orgId, { tenant = "" } = {}) {
      return (await q(
        `select m.user_id, e.external_id, m.job_role from memberships m
           left join external_identities e on e.user_id = m.user_id and e.provider = 'slack' and e.tenant = $2
          where m.org_id = $1 and m.status = 'active' order by m.user_id`,
        [orgId, tenant ?? ""],
      )).rows;
    },
    // Plan #347: a member's one role in the organisation (pm, sa, ae, dev),
    // or null for a member nobody gave a role yet.
    async jobRole(orgId, userId) {
      return one(await q("select job_role from memberships where org_id = $1 and user_id = $2 and status = 'active'", [orgId, userId]))?.job_role ?? null;
    },
    async setJobRole({ orgId, userId, role }) {
      await q("update memberships set job_role = $3 where org_id = $1 and user_id = $2", [orgId, userId, role]);
    },
    // The role definitions an organisation changed: { role: { stages, actions } }.
    // A role that is not here has its starting definition (lib/job-roles.mjs).
    async roleDefinitions(orgId) {
      const rows = (await q("select role, stages, actions from role_definitions where org_id = $1", [orgId])).rows;
      return Object.fromEntries(rows.map((row) => [row.role, { stages: JSON.parse(row.stages), actions: JSON.parse(row.actions) }]));
    },
    async setRoleDefinition({ orgId, role, stages, actions, userId = null }) {
      await q(
        `insert into role_definitions (org_id, role, stages, actions, set_by, set_at) values ($1, $2, $3, $4, $5, now())
         on conflict (org_id, role) do update set stages = excluded.stages, actions = excluded.actions, set_by = excluded.set_by, set_at = excluded.set_at`,
        [orgId, role, JSON.stringify(stages), JSON.stringify(actions), userId],
      );
    },
    async organizationsOf(userId) {
      return (await q("select o.id, o.key, o.name, o.type from memberships m join organizations o on o.id = m.org_id where m.user_id = $1 and m.status = 'active' order by o.key", [userId])).rows;
    },
    async assignRole({ userId, role, orgId = null, projectId = null }) {
      const scope = projectId ? "project" : orgId ? "organization" : "platform";
      await q("insert into role_assignments (user_id, role, scope_type, org_id, project_id) values ($1, $2, $3, $4, $5) on conflict do nothing", [userId, role, scope, orgId, projectId]);
    },
    async removeRole({ userId, role, orgId = null, projectId = null }) {
      await q("delete from role_assignments where user_id = $1 and role = $2 and org_id is not distinct from $3 and project_id is not distinct from $4", [userId, role, orgId, projectId]);
    },
    // Active members who are admins of an organisation.
    async adminCount(orgId) {
      return Number((await q(
        `select count(*) as n from role_assignments r join memberships m on m.org_id = r.org_id and m.user_id = r.user_id
          where r.org_id = $1 and r.scope_type = 'organization' and r.role = 'org_admin' and m.status = 'active'`,
        [orgId],
      )).rows[0].n);
    },
    // The platform owners' ids at one provider (their Slack user ids, with the workspace of each).
    async platformOwnerIdentities(provider) {
      return (await q(
        `select e.tenant, e.external_id from role_assignments r join external_identities e on e.user_id = r.user_id
          where r.scope_type = 'platform' and r.role = 'platform_owner' and e.provider = $1 order by e.tenant, e.external_id`,
        [provider],
      )).rows;
    },
    // The roles a person holds that apply to one scope. Platform roles are
    // returned apart: they grant nothing inside an organisation.
    async rolesOf(userId, { orgId = null, projectId = null } = {}) {
      const rows = (await q(
        `select role, scope_type from role_assignments
          where user_id = $1
            and (scope_type = 'platform'
              or (scope_type = 'organization' and org_id = $2)
              or (scope_type = 'project' and org_id = $2 and project_id = $3))`,
        [userId, orgId, projectId],
      )).rows;
      const of = (scope) => rows.filter((row) => row.scope_type === scope).map((row) => row.role).sort();
      return { platform: of("platform"), organization: of("organization"), project: of("project") };
    },
    // The role that may approve: the project-and-phase policy, then the
    // project's, then the organisation-and-phase one, then the organisation's.
    async approverRole({ orgId, projectId = null, phase = null }) {
      const row = one(await q(
        `select approver_role from approval_policies
          where org_id = $1 and (project_id = $2 or project_id is null) and (phase = $3 or phase is null)
          order by (project_id is not null) desc, (phase is not null) desc limit 1`,
        [orgId, projectId, phase],
      ));
      return row?.approver_role ?? null;
    },
    async setApprovalPolicy({ orgId, projectId = null, phase = null, approverRole }) {
      await q("delete from approval_policies where org_id = $1 and project_id is not distinct from $2 and phase is not distinct from $3", [orgId, projectId, phase]);
      await q("insert into approval_policies (org_id, project_id, phase, approver_role) values ($1, $2, $3, $4)", [orgId, projectId, phase, approverRole]);
    },

    // --- invitations (owner, 2026-12-10, org-brain-ui #16) --------------------
    // A link invitation: only the token's hash is stored.
    async createInvitation({ orgId, tokenHash, jobRole = "", invitedBy = null, expiresAt, forUser = null }) {
      return one(await q("insert into invitations (org_id, token_hash, job_role, invited_by, expires_at, for_user) values ($1, $2, $3, $4, $5, $6) returning id, org_id, job_role, expires_at, for_user", [orgId, tokenHash, jobRole ?? "", invitedBy, expiresAt, forUser]));
    },
    async invitationByHash(tokenHash) {
      return one(await q("select id, org_id, job_role, for_user, expires_at, accepted_at from invitations where token_hash = $1", [tokenHash]));
    },
    // An open personal link for this person, so a second sending makes none.
    async openPersonalInvitation({ orgId, userId, now = new Date() }) {
      return one(await q("select id, expires_at from invitations where org_id = $1 and for_user = $2 and accepted_at is null and expires_at > $3 limit 1", [orgId, userId, now]));
    },
    // The Members page (org-brain-ui #206): every active member of one
    // organisation, with their name, role, whether they are an admin, their
    // Slack id (when they have one) and whether they have a web sign-in.
    async memberList(orgId, { provider = "clerk" } = {}) {
      return (await q(
        `select m.user_id, u.display_name, u.email, m.job_role,
                exists (select 1 from role_assignments r where r.org_id = m.org_id and r.user_id = m.user_id and r.scope_type = 'organization' and r.role = 'org_admin') as admin,
                exists (select 1 from external_identities c where c.user_id = m.user_id and c.provider = $2) as web_sign_in,
                (select min(e.external_id) from external_identities e where e.user_id = m.user_id and e.provider = 'slack') as slack_id
           from memberships m join users u on u.id = m.user_id
          where m.org_id = $1 and m.status = 'active'
          order by lower(u.display_name), m.user_id`,
        [orgId, provider],
      )).rows;
    },
    // Members with a Slack id in the workspace who have no web sign-in yet.
    async membersWithoutWebSignIn({ orgId, tenant, provider = "clerk" }) {
      return (await q(
        `select m.user_id, e.external_id from memberships m join external_identities e on e.user_id = m.user_id and e.provider = 'slack' and e.tenant = $2
          where m.org_id = $1 and m.status = 'active' and not exists (select 1 from external_identities c where c.user_id = m.user_id and c.provider = $3)
          order by e.external_id`,
        [orgId, tenant, provider],
      )).rows;
    },
    // Marks an open, unexpired invitation as accepted by userId, in one
    // statement, so a token is used once even when two requests race.
    async claimInvitation({ tokenHash, userId, now = new Date() }) {
      return one(await q("update invitations set accepted_by = $2, accepted_at = $3 where token_hash = $1 and accepted_at is null and expires_at > $3 and (for_user is null or for_user = $2) returning id, org_id, job_role, for_user", [tokenHash, userId, now]));
    },
    async invitationsOf(orgId) {
      return (await q("select id, job_role, invited_by, created_at, expires_at, accepted_by, accepted_at from invitations where org_id = $1 order by created_at desc", [orgId])).rows;
    },

    // --- run record (owner, 2026-12-10, org-brain-ui #16) ----------------------
    async recordAgentSession({ projectKey, agent, sessionId, channel = "slack", threadRef = "", orgId = null, projectId = null }) {
      const project = await projectIdFor({ key: projectKey, orgId, projectId });
      await q("insert into agent_sessions (project_key, agent, session_id, channel, thread_ref, project_id) values ($1, $2, $3, $4, $5, $6) on conflict (session_id) do nothing", [projectKey, agent, sessionId, channel, threadRef ?? "", project]);
    },
    async latestAgentSession(projectKey, { orgId = null } = {}) {
      return one(await q(`select agent, session_id, channel, thread_ref, started_at from agent_sessions s where project_key = $1 and ${ofOrganization("s", "$2")} order by started_at desc limit 1`, [projectKey, orgId]));
    },
    // The newest session of one phase agent on a project (revision delivery).
    async latestAgentSessionOf(projectKey, agent) {
      return one(await q("select agent, session_id, channel, thread_ref, started_at from agent_sessions where project_key = $1 and agent = $2 order by started_at desc limit 1", [projectKey, agent]));
    },
    async addRunMessage({ projectKey, channel = "slack", kind, authorUserId = null, authorRef = "", agent = "", body = "", structured = null, orgId = null, projectId = null }) {
      const project = await projectIdFor({ key: projectKey, orgId, projectId });
      return one(await q("insert into run_messages (project_key, channel, kind, author_user_id, author_ref, agent, body, structured, project_id) values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id, seq, created_at", [projectKey, channel, kind, authorUserId, authorRef ?? "", agent ?? "", body ?? "", structured === null ? null : JSON.stringify(structured), project]));
    },
    // --- a web thread (org-brain #449, step 2; lib/web-thread.mjs) -------------
    // A message of a project's web thread: kept in the run record, with a
    // Slack-like ts. adopt: a turn entry with this text written moments ago
    // (lib/run-log.mjs) becomes this message, so it is kept once.
    async addWebMessage({ projectKey, ts, threadTs, kind, body = "", blocks = null, metadata = null, authorRef = "", agent = "", adoptWithinMs = 120_000, orgId = null, projectId = null }) {
      const project = await projectIdFor({ key: projectKey, orgId, projectId });
      if (["reply", "question", "card"].includes(kind)) {
        const adopted = one(await q(
          `update run_messages set ts = $2, thread_ts = $3, blocks = $4, metadata = $5, updated_at = now(), project_id = coalesce(project_id, $8::uuid)
            where id = (select id from run_messages where project_key = $1 and (project_id is null or $8::uuid is null or project_id = $8::uuid) and ts is null and kind in ('reply', 'question', 'card') and body = $6
                          and created_at > now() - ($7::text || ' milliseconds')::interval order by seq desc limit 1)
            returning *`,
          [projectKey, ts, threadTs, blocks === null ? null : JSON.stringify(blocks), metadata === null ? null : JSON.stringify(metadata), body, String(adoptWithinMs), project],
        ));
        if (adopted) return adopted;
      }
      return one(await q(
        `insert into run_messages (project_key, channel, kind, author_ref, agent, body, ts, thread_ts, blocks, metadata, project_id)
         values ($1, 'web', $2, $3, $4, $5, $6, $7, $8, $9, $10) returning *`,
        [projectKey, kind, authorRef ?? "", agent ?? "", body ?? "", ts, threadTs, blocks === null ? null : JSON.stringify(blocks), metadata === null ? null : JSON.stringify(metadata), project],
      ));
    },
    // A setup's web thread becomes its project's when the project is made.
    // orgId: the setup's organisation, whose project the thread becomes.
    async renameWebThread({ from, to, orgId = null, projectId = null }) {
      const project = await projectIdFor({ key: to, orgId, projectId });
      await q("update run_messages set project_key = $2, project_id = $3 where project_key = $1", [from, to, project]);
      await q("update project_setups set channel_id = $2 where channel_id = $1", [`web:${from}`, `web:${to}`]);
      await q("update gate_cards set project_key = $1, channel_id = $3, project_id = $4 where channel_id = $2", [to, `web:${from}`, `web:${to}`, project]);
    },
    async editWebMessage({ projectKey, ts, body, blocks = null }) {
      return one(await q("update run_messages set body = $3, blocks = $4, updated_at = now() where project_key = $1 and ts = $2 returning *", [projectKey, ts, body ?? "", blocks === null ? null : JSON.stringify(blocks)]));
    },
    // The thread's messages, its root first, oldest first. latest/oldest: Slack's bounds (inclusive).
    async webThread({ projectKey, threadTs, latest = null, oldest = null, limit = 1000 }) {
      return (await q(
        `select * from run_messages where project_key = $1 and (ts = $2 or thread_ts = $2) and ts is not null
            and ($3::text is null or ts::numeric <= $3::numeric) and ($4::text is null or ts::numeric >= $4::numeric)
          order by ts::numeric limit $5`,
        [projectKey, threadTs, latest, oldest, limit],
      )).rows;
    },
    async webRoots(projectKey, { limit = 100 } = {}) {
      return (await q(
        `select r.*, (select count(*) from run_messages t where t.project_key = r.project_key and t.thread_ts = r.ts and t.ts <> r.ts) as reply_count,
                (select max(t.ts::numeric)::text from run_messages t where t.project_key = r.project_key and t.thread_ts = r.ts and t.ts <> r.ts) as latest_reply
           from run_messages r where r.project_key = $1 and r.ts is not null and (r.thread_ts is null or r.thread_ts = r.ts) order by r.ts::numeric desc limit $2`,
        [projectKey, limit],
      )).rows;
    },
    // Projects whose web thread moved recently, for the phase watch (org-brain #449, step 3).
    async activeWebProjects({ sinceMs = 7 * 86_400_000 } = {}) {
      return (await q(
        `select p.key as project_key, p.org_id, p.created_by from projects p
          where exists (select 1 from run_messages m where m.project_key = p.key and m.ts is not null and m.channel = 'web'
                          and coalesce(m.updated_at, m.created_at) > now() - ($1::text || ' milliseconds')::interval)
          order by p.key`,
        [String(sinceMs)],
      )).rows;
    },
    // after: the last seq the reader has (an event stream's Last-Event-ID).
    // orgId: only that organisation's project's entries (W1-2).
    async runMessages(projectKey, { after = 0, limit = 200, orgId = null } = {}) {
      return (await q(`select id, seq, channel, kind, author_user_id, author_ref, agent, body, structured, created_at, ts, thread_ts, blocks, metadata, updated_at from run_messages m where project_key = $1 and seq > $2 and ${ofOrganization("m", "$4")} order by seq limit $3`, [projectKey, Number(after) || 0, limit, orgId])).rows;
    },

    // The run records of several projects since a time, oldest first, for the
    // questions still waiting on someone (lib/web-waiting.mjs).
    async recentRunMessages(projectKeys, { since, orgId = null } = {}) {
      if (!projectKeys.length) return [];
      return (await q(`select id, seq, project_key, channel, kind, author_user_id, author_ref, agent, body, structured, created_at, metadata from run_messages m where project_key = any($1) and created_at >= $2 and ${ofOrganization("m", "$3")} order by project_key, seq`, [projectKeys, since ?? new Date(0).toISOString(), orgId])).rows;
    },

    // --- the web's reads (owner, 2026-12-10, org-brain-ui #16) -----------------
    async organizationsOfUser(userId) {
      return (await q("select o.id, o.key, o.name, m.job_role from memberships m join organizations o on o.id = m.org_id where m.user_id = $1 and m.status = 'active' order by o.name", [userId])).rows;
    },
    // orgId: only the cards of that organisation's projects (W1-2).
    async openCardsOf(projectKeys, { orgId = null } = {}) {
      if (!projectKeys.length) return [];
      return (await q(`select id, project_key, stage, pr, head_sha, repo, channel_id, thread_ts, message_ts, state, posted_at from gate_cards g where project_key = any($1) and state = 'open' and ${ofOrganization("g", "$2")} order by posted_at`, [projectKeys, orgId])).rows;
    },
    // When each project last had activity: its newest run record entry.
    async lastActivityOf(projectKeys, { orgId = null } = {}) {
      if (!projectKeys.length) return [];
      return (await q(`select project_key, max(created_at) as at from run_messages m where project_key = any($1) and ${ofOrganization("m", "$2")} group by project_key`, [projectKeys, orgId])).rows;
    },
    async approvalStagesOf(userId, projectIds) {
      if (!projectIds.length) return [];
      return (await q("select project_id, phase from phase_approvers where user_id = $1 and project_id = any($2)", [userId, projectIds])).rows;
    },
    // The text a card was posted with (the run record's card entry).
    async cardText(projectKey, stage, headSha, { orgId = null } = {}) {
      return one(await q(`select body from run_messages m where project_key = $1 and kind = 'card' and structured->>'stage' = $2 and structured->>'headSha' = $3 and ${ofOrganization("m", "$4")} order by seq desc limit 1`, [projectKey, stage, headSha, orgId]))?.body ?? "";
    },
    async gateCardById(id) {
      if (!/^[0-9a-f-]{36}$/i.test(String(id ?? ""))) return null;
      return one(await q("select * from gate_cards where id = $1", [id]));
    },
    // The organisations a card can belong to (W0-1). A card names its project
    // by key only, and a key is unique within one organisation, not across
    // them: every organisation with a project of that key, narrowed, when
    // there are several, to those whose Slack places include the card's
    // channel. More than one left means the card cannot be told apart.
    // A card that names its project's row (W1-2) belongs to that project's
    // organisation alone.
    async gateCardOrganizations(id) {
      if (!/^[0-9a-f-]{36}$/i.test(String(id ?? ""))) return [];
      const named = one(await q("select p.org_id from gate_cards g join projects p on p.id = g.project_id where g.id = $1", [id]));
      if (named) return [named.org_id];
      const rows = (await q(
        `select p.org_id, exists (select 1 from channel_connections c where c.org_id = p.org_id and c.kind = 'slack' and c.channel_id = g.channel_id) as here
           from gate_cards g join projects p on p.key = g.project_key where g.id = $1 order by p.created_at`,
        [id],
      )).rows;
      const here = rows.filter((row) => row.here);
      return (rows.length > 1 && here.length ? here : rows).map((row) => row.org_id);
    },
    // Every card of a project, oldest first: a step's rounds and its newest card.
    async gateCardsOf(projectKey, { orgId = null } = {}) {
      return (await q(`select id, project_key, stage, pr, head_sha, repo, state, decision, posted_at, updated_at from gate_cards g where project_key = $1 and ${ofOrganization("g", "$2")} order by posted_at, id`, [projectKey, orgId])).rows;
    },
    // The project a Slack thread belongs to: the setup that made it, a card
    // posted in it, or an agent session started from it.
    async projectOfThread({ channelId = "", threadTs }) {
      const row = one(await q(
        `select key from (
           select p.key, 1 as rank from project_setups s join projects p on p.id = s.project_id where s.channel_id = $1 and s.thread_ts = $2
           union all select project_key, 2 from gate_cards where channel_id = $1 and thread_ts = $2
           union all select project_key, 3 from agent_sessions where thread_ref = $2
         ) found order by rank limit 1`,
        [channelId ?? "", threadTs],
      ));
      return row?.key ?? null;
    },
    // Where a project's Slack thread is: { workspace_id, channel_id, thread_ts } or null.
    async projectThread(projectKey) {
      return one(await q(
        `select workspace_id, channel_id, thread_ts from (
           select s.workspace_id, s.channel_id, s.thread_ts, 1 as rank, s.updated_at as at from project_setups s join projects p on p.id = s.project_id where p.key = $1
           union all select '' as workspace_id, channel_id, thread_ts, 2, posted_at from gate_cards where project_key = $1
         ) found order by rank, at desc limit 1`,
        [projectKey],
      ));
    },
    // The newest event of a type for a project, or null.
    // The newest run record entry of a kind (question, card, …), or null.
    async latestRunMessageOfKind(projectKey, kind, { orgId = null } = {}) {
      return one(await q(`select seq, kind, agent, body, structured, created_at from run_messages m where project_key = $1 and kind = $2 and ${ofOrganization("m", "$3")} order by seq desc limit 1`, [projectKey, kind, orgId]));
    },
    async latestRunEvent(projectKey, type, { orgId = null } = {}) {
      return one(await q(`select seq, body, structured, created_at from run_messages m where project_key = $1 and kind = 'event' and structured->>'type' = $2 and ${ofOrganization("m", "$3")} order by seq desc limit 1`, [projectKey, type, orgId]));
    },
    // A project's named approvers with their names: [{ phase, user_id, display_name }].
    async phaseApproverNames(projectId) {
      return (await q(
        `select a.phase, a.user_id, u.display_name from phase_approvers a join users u on u.id = a.user_id
           join memberships m on m.org_id = a.org_id and m.user_id = a.user_id and m.status = 'active'
          where a.project_id = $1 order by a.phase, a.created_at, a.user_id`,
        [projectId],
      )).rows;
    },

    // --- projects ---------------------------------------------------------
    async projectByKey(orgId, key) {
      return one(await q("select id, org_id, key, workflow_definition, repository, status, created_by from projects where org_id = $1 and key = $2", [orgId, key]));
    },
    // Every project with this key, whatever its organisation: for code that
    // must refuse an ambiguous key rather than pick one.
    async projectsByKey(key) {
      return (await q("select id, org_id, key, workflow_definition, repository, status, created_by from projects where key = $1 order by created_at", [key])).rows;
    },
    async projectsOf(orgId) {
      return (await q("select id, org_id, key, workflow_definition, repository, status, created_by, created_at from projects where org_id = $1 order by key", [orgId])).rows;
    },
    // createdBy: the person who started it (CD-045). Kept as first written.
    async createProject({ orgId, key, workflowDefinition, repository, createdBy = null }) {
      return one(await q(
        "insert into projects (org_id, key, workflow_definition, repository, created_by) values ($1, $2, $3, $4, $5) on conflict (org_id, key) do nothing returning id, org_id, key, workflow_definition, repository, status, created_by",
        [orgId, key, workflowDefinition, repository, createdBy],
      )) ?? one(await q("select id, org_id, key, workflow_definition, repository, status, created_by from projects where org_id = $1 and key = $2", [orgId, key]));
    },

    async setProjectCreator({ projectId, userId }) {
      await q("update projects set created_by = $2 where id = $1 and created_by is null", [projectId, userId]);
    },

    // --- project access (CD-045) -------------------------------------------
    // A project's members, with each one's id at a provider (their Slack
    // user id in one workspace), which is null when they have none there.
    async projectMembers({ orgId, projectId, provider = "slack", tenant = "" }) {
      return (await q(
        `select r.user_id, u.display_name, e.external_id, m.job_role
           from role_assignments r join users u on u.id = r.user_id
           join memberships m on m.org_id = r.org_id and m.user_id = r.user_id and m.status = 'active'
           left join external_identities e on e.user_id = r.user_id and e.provider = $3 and e.tenant = $4
          where r.org_id = $1 and r.project_id = $2 and r.scope_type = 'project' and r.role = 'project_member'
          order by u.display_name, r.user_id`,
        [orgId, projectId, provider, tenant ?? ""],
      )).rows;
    },
    // The approvers named for a project's phases: [{ phase, user_id,
    // external_id }]. phase: only that phase's.
    async phaseApprovers({ projectId, phase = null, provider = "slack", tenant = "" }) {
      return (await q(
        `select a.phase, a.user_id, e.external_id, m.job_role
           from phase_approvers a
           join memberships m on m.org_id = a.org_id and m.user_id = a.user_id and m.status = 'active'
           left join external_identities e on e.user_id = a.user_id and e.provider = $3 and e.tenant = $4
          where a.project_id = $1 and ($2::text is null or a.phase = $2)
          order by a.phase, a.created_at, a.user_id`,
        [projectId, phase, provider, tenant ?? ""],
      )).rows;
    },
    // "all" or "any" for a phase with several approvers. "any" when unset.
    async phaseRule({ projectId, phase }) {
      return one(await q("select rule from phase_rules where project_id = $1 and phase = $2", [projectId, phase]))?.rule ?? "any";
    },
    async phaseRules(projectId) {
      return Object.fromEntries((await q("select phase, rule from phase_rules where project_id = $1", [projectId])).rows.map((row) => [row.phase, row.rule]));
    },
    // Names a phase's approvers, replacing the earlier ones, with its rule.
    async setPhaseApprovers({ orgId, projectId, phase, userIds, rule = "any" }) {
      await q("delete from phase_approvers where project_id = $1 and phase = $2", [projectId, phase]);
      for (const userId of [...new Set(userIds)]) {
        await q("insert into phase_approvers (org_id, project_id, phase, user_id) values ($1, $2, $3, $4) on conflict (project_id, phase, user_id) do nothing", [orgId, projectId, phase, userId]);
      }
      await q("delete from phase_rules where project_id = $1 and phase = $2", [projectId, phase]);
      if (userIds.length > 0) await q("insert into phase_rules (org_id, project_id, phase, rule) values ($1, $2, $3, $4)", [orgId, projectId, phase, rule === "all" ? "all" : "any"]);
    },
    // CD-049 (owner, 19 Dec 2026): the open card of one step of one project, or null.
    // A step's approvers are not changed while its card waits for a decision.
    // The card names its project's row (W1-2); a card from before that is
    // matched by key within the organisation.
    async openGateCardOfStep({ orgId, projectId, projectKey, stage }) {
      return one(await q(
        `select id, project_key, stage, channel_id, thread_ts, message_ts, posted_at from gate_cards g
          where state = 'open' and stage = $3
            and (project_id = $2::uuid or (project_id is null and project_key = $4 and ${ofOrganization("g", "$1")}))
          order by posted_at desc limit 1`,
        [orgId, projectId, stage, projectKey],
      ));
    },
    // Owner, 19 Dec 2026 (lib/delegation-controls.mjs): an organisation's stop
    // switch for delegate agents. { paused, by, byName, at }: by and at are
    // who last paused or resumed it, and when. Not paused when there is no row.
    async delegationPause(orgId) {
      const row = one(await q(
        `select s.delegation_paused, s.delegation_paused_by, s.delegation_paused_at, u.display_name
           from organization_settings s left join users u on u.id = s.delegation_paused_by
          where s.org_id = $1`,
        [orgId],
      ));
      return { paused: row?.delegation_paused === true, by: row?.delegation_paused_by ?? null, byName: row?.display_name ?? null, at: row?.delegation_paused_at ?? null };
    },
    async setDelegationPause({ orgId, paused, userId }) {
      await q(
        `insert into organization_settings (org_id, delegation_paused, delegation_paused_by, delegation_paused_at) values ($1, $2, $3, now())
         on conflict (org_id) do update set delegation_paused = excluded.delegation_paused, delegation_paused_by = excluded.delegation_paused_by, delegation_paused_at = excluded.delegation_paused_at`,
        [orgId, paused === true, userId],
      );
    },
    // CD-053 (owner, 19 Dec 2026, W2-7): pauses per delegate agent, project and
    // creator (migration 044). Rows are only ever added: a pause is active
    // while no resume row names it. Each pause is read with the names a page
    // shows: the delegate agent, the project's key, the creator, and who
    // paused and resumed it.
    async delegationPausesOf(orgId, { activeOnly = false, agentId = null, creatorUserId = null, pauseId = null } = {}) {
      return (await q(
        `select p.id, p.org_id, p.agent_id, a.name as agent_name, p.project_id, pr.key as project_key,
                p.creator_user_id, c.display_name as creator_name, p.reason,
                p.paused_by, pb.display_name as paused_by_name, p.paused_at,
                r.resumed_by, rb.display_name as resumed_by_name, r.resumed_at
           from delegation_pauses p
           left join agents a on a.id = p.agent_id
           left join projects pr on pr.id = p.project_id
           left join users c on c.id = p.creator_user_id
           left join users pb on pb.id = p.paused_by
           left join delegation_pause_resumes r on r.pause_id = p.id
           left join users rb on rb.id = r.resumed_by
          where p.org_id = $1
            and (not $2::boolean or r.id is null)
            and ($3::uuid is null or p.agent_id is null or p.agent_id = $3::uuid)
            and ($4::uuid is null or p.creator_user_id is null or p.creator_user_id = $4::uuid)
            and ($5::uuid is null or p.id = $5::uuid)
          order by p.seq desc`,
        [orgId, activeOnly === true, agentId, creatorUserId, pauseId],
      )).rows;
    },
    async addDelegationPause({ orgId, agentId = null, projectId = null, creatorUserId = null, reason, pausedBy }) {
      return one(await q(
        "insert into delegation_pauses (org_id, agent_id, project_id, creator_user_id, reason, paused_by) values ($1, $2, $3, $4, $5, $6) returning id",
        [orgId, agentId, projectId, creatorUserId, reason, pausedBy],
      ));
    },
    // Resumes a pause once: a second resume adds nothing and returns null.
    async resumeDelegationPause({ orgId, pauseId, resumedBy }) {
      return one(await q(
        "insert into delegation_pause_resumes (pause_id, org_id, resumed_by) values ($1, $2, $3) on conflict (pause_id) do nothing returning id",
        [pauseId, orgId, resumedBy],
      ));
    },
    // Owner, 19 Dec 2026: the steps of a project that a person must decide
    // (no delegate agent's gate decision). A step without a row is not marked.
    async personOnlySteps(projectId) {
      return (await q("select phase from phase_settings where project_id = $1 and person_only order by phase", [projectId])).rows.map((row) => row.phase);
    },
    async isPersonOnly({ projectId, phase }) {
      return one(await q("select person_only from phase_settings where project_id = $1 and phase = $2", [projectId, phase]))?.person_only === true;
    },
    async setPersonOnly({ orgId, projectId, phase, personOnly, userId }) {
      await q(
        `insert into phase_settings (org_id, project_id, phase, person_only, set_by, set_at) values ($1, $2, $3, $4, $5, now())
         on conflict (project_id, phase) do update set person_only = excluded.person_only, set_by = excluded.set_by, set_at = excluded.set_at`,
        [orgId, projectId, phase, personOnly === true, userId],
      );
    },
    // --- project setups (plan #347) -----------------------------------------
    // A setup in a Slack thread, before its project exists. team: [{ userId, stages }].
    async createSetup({ orgId, workspaceId, channelId, threadTs, userId }) {
      return one(await q(
        `insert into project_setups (org_id, workspace_id, channel_id, thread_ts, started_by) values ($1, $2, $3, $4, $5)
         on conflict (workspace_id, channel_id, thread_ts) do nothing returning *`,
        [orgId, workspaceId, channelId, threadTs, userId],
      )) ?? one(await q("select * from project_setups where workspace_id = $1 and channel_id = $2 and thread_ts = $3", [workspaceId, channelId, threadTs]));
    },
    async setupByThread({ workspaceId, channelId, threadTs }) {
      return one(await q("select * from project_setups where workspace_id = $1 and channel_id = $2 and thread_ts = $3", [workspaceId ?? "", channelId ?? "", threadTs ?? ""]));
    },
    // Changes the named fields of a setup: workflow, step, status, team (as
    // text), torAfter, cardTs, projectTitle, projectName, requestTs.
    async updateSetup(id, { workflow, step, status, team, torAfter, cardTs, projectTitle, projectName, requestTs, webInput, webInputSource } = {}) {
      return one(await q(
        `update project_setups set workflow = coalesce($2, workflow), step = coalesce($3, step), status = coalesce($4, status),
                team = coalesce($5, team), tor_after = coalesce($6, tor_after), card_ts = coalesce($7, card_ts),
                project_title = coalesce($8, project_title), project_name = coalesce($9, project_name),
                request_ts = coalesce($10, request_ts), web_input = coalesce($11, web_input), web_input_source = coalesce($12, web_input_source), updated_at = now()
          where id = $1 returning *`,
        [id, workflow ?? null, step ?? null, status ?? null, team ?? null, torAfter ?? null, cardTs ?? null, projectTitle ?? null, projectName ?? null, requestTs ?? null, webInput ?? null, webInputSource ?? null],
      ));
    },
    async userNames(userIds) {
      if (!userIds.length) return {};
      return Object.fromEntries((await q("select id, display_name from users where id = any($1)", [userIds])).rows.map((row) => [row.id, row.display_name]));
    },
    // Owner, 2026-12-10 (org-brain-ui #40): setups as the web lists them.
    async setupById(id) {
      if (!/^[0-9a-f-]{36}$/i.test(String(id ?? ""))) return null;
      return one(await q("select * from project_setups where id = $1", [id]));
    },
    async openSetupsOf(orgId) {
      return (await q("select s.*, u.display_name as starter_name from project_setups s join users u on u.id = s.started_by where s.org_id = $1 and s.status in ('open', 'creating') order by s.updated_at desc limit 50", [orgId])).rows;
    },
    // The setup that a message in a channel asked for, so the same message
    // delivered twice does not start two.
    async setupByRequest({ workspaceId, channelId, requestTs }) {
      if (!requestTs) return null;
      return one(await q("select * from project_setups where workspace_id = $1 and channel_id = $2 and request_ts = $3 order by created_at limit 1", [workspaceId ?? "", channelId ?? "", requestTs]));
    },
    // Moves a setup from one step to another, only if it is at that step
    // now. Two clicks on the same button cannot both get the row back, so
    // what follows (creating the project) is done once.
    async moveSetup(id, { from, to, status, projectName } = {}) {
      return one(await q(
        `update project_setups set step = $3, status = coalesce($4, status), project_name = coalesce($5, project_name), updated_at = now()
          where id = $1 and step = $2 returning *`,
        [id, from, to, status ?? null, projectName ?? null],
      ));
    },
    // The setup a new project belongs to: the oldest one this person is
    // creating in this channel (in the workspace, when the channel is not
    // known). It is marked done and tied to the project.
    // threadTs: the setup's own thread. Since #383 anyone allowed to start a
    // project may press Create project, so the setup is found by its thread;
    // without one, by who started it (a project made outside a setup thread).
    async claimSetup({ orgId, workspaceId, channelId, userId, projectId, threadTs = null }) {
      if (threadTs) {
        return one(await q(
          `update project_setups set status = 'done', project_id = $5, updated_at = now()
            where id = (select id from project_setups where org_id = $1 and workspace_id = $2 and channel_id = $3 and thread_ts = $4 and status = 'creating' limit 1)
            returning *`,
          [orgId, workspaceId ?? "", channelId ?? "", threadTs, projectId],
        ));
      }
      return one(await q(
        `update project_setups set status = 'done', project_id = $5, updated_at = now()
          where id = (select id from project_setups where org_id = $1 and workspace_id = $2 and (channel_id = $3 or $3 = '') and started_by = $4 and status = 'creating' order by updated_at limit 1)
          returning *`,
        [orgId, workspaceId ?? "", channelId ?? "", userId, projectId],
      ));
    },
    // --- gate cards (owner, 2026-12-09) -------------------------------------
    // A newly posted card replaces any card still open for the same step of
    // the same project in its thread. Recording a card again for the same
    // Slack message never reopens it once decided: the decided row is
    // returned as it is, and no other card is replaced on its account.
    // W3-3: a card carries the run whose work it shows and that run's
    // request trace id: the run given, else the newest run of the step.
    async recordGateCard({ projectKey, stage, pr, headSha, repo = "", channelId, threadTs, messageTs, metadataKept = false, orgId = null, projectId = null, runId = null }) {
      const project = await projectIdFor({ key: projectKey, orgId, projectId, channelId });
      const decided = () => q("select * from gate_cards where channel_id = $1 and message_ts = $2 and state = 'decided'", [channelId, messageTs]);
      const already = one(await decided());
      if (already) return already;
      await q(
        `update gate_cards set state = 'replaced', updated_at = now()
          where channel_id = $1 and thread_ts = $2 and project_key = $3 and stage = $4 and state = 'open' and message_ts <> $5`,
        [channelId, threadTs, projectKey, stage, messageTs],
      );
      return one(await q(
        `with work as (
           select r.id, r.request_trace_id from runs r
            where ($11::uuid is not null and r.id = $11::uuid)
               or ($11::uuid is null and r.project_key = $1 and r.stage = $2)
            order by r.started_at desc, r.id desc limit 1)
         insert into gate_cards (project_key, stage, pr, head_sha, repo, channel_id, thread_ts, message_ts, metadata_kept, project_id, run_id, request_trace_id)
         select $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, (select id from work), (select request_trace_id from work)
         on conflict (channel_id, message_ts) do update set project_key = excluded.project_key, project_id = excluded.project_id, stage = excluded.stage, pr = excluded.pr,
           head_sha = excluded.head_sha, repo = excluded.repo, thread_ts = excluded.thread_ts, metadata_kept = excluded.metadata_kept, state = 'open', decision = '', updated_at = now(),
           run_id = coalesce(gate_cards.run_id, excluded.run_id), request_trace_id = coalesce(gate_cards.request_trace_id, excluded.request_trace_id)
         where gate_cards.state <> 'decided'
         returning *`,
        [projectKey, stage, Number(pr), headSha, repo ?? "", channelId, threadTs, messageTs, Boolean(metadataKept), project, /^[0-9a-f-]{36}$/i.test(String(runId ?? "")) ? runId : null],
      )) ?? one(await decided());
    },
    async gateCardByMessage({ channelId, messageTs }) {
      return one(await q("select * from gate_cards where channel_id = $1 and message_ts = $2", [channelId ?? "", messageTs ?? ""]));
    },
    // The newest card still open in a thread, or null.
    async openGateCard({ channelId, threadTs }) {
      return one(await q("select * from gate_cards where channel_id = $1 and thread_ts = $2 and state = 'open' order by posted_at desc limit 1", [channelId ?? "", threadTs ?? ""]));
    },
    // A decision closes the card it was taken on.
    async decideGateCard({ channelId, messageTs, decision }) {
      return one(await q(
        "update gate_cards set state = 'decided', decision = $3, updated_at = now() where channel_id = $1 and message_ts = $2 returning *",
        [channelId ?? "", messageTs ?? "", String(decision ?? "")],
      ));
    },
    // --- design runs (plan #347) -------------------------------------------
    async createDesignRun({ projectKey, threadTs = "", channelId = "", workspaceId = "", kind, note = "", figmaFileKey = "", keyHash, startedBy = "", autoRestart = false, orgId = null, projectId = null, parentRunId = null, requestTraceId = null }) {
      const project = await projectIdFor({ key: projectKey, orgId, projectId, channelId, workspaceId });
      const run = one(await q(
        `insert into design_runs (project_key, thread_ts, channel_id, workspace_id, kind, note, figma_file_key, key_hash, started_by, auto_restart, project_id)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) returning *`,
        [projectKey, threadTs, channelId, workspaceId, kind, note, figmaFileKey, keyHash, startedBy, Boolean(autoRestart), project],
      ));
      await syncRun("design_runs", run?.id, { parentRunId, requestTraceId });
      return run;
    },
    // The runs still waiting for the designer, for the phase watch.
    async openDesignRuns() {
      return (await q("select * from design_runs where status in ('started', 'inputs-read') order by started_at limit 100")).rows;
    },
    // A sign of life from a run that is still open. signal: false keeps the
    // time of the last sign (a first look at the Figma file is no sign).
    // A file key is taken only when the run has none yet.
    async recordDesignSignal(id, { kind, note = null, figmaLastModified = null, figmaFileKey = null, signal = true }) {
      return one(await q(
        `update design_runs set
            last_signal_at = case when $6::boolean then now() else last_signal_at end,
            last_signal_kind = case when $6::boolean then $2::text else last_signal_kind end,
            progress_note = coalesce(nullif($3::text, ''), progress_note),
            figma_last_modified = coalesce($4::text, figma_last_modified),
            figma_file_key = case when figma_file_key = '' and $5::text is not null then $5::text else figma_file_key end
          where id = $1 and status in ('started', 'inputs-read') returning *`,
        [id, kind, note, figmaLastModified, figmaFileKey, Boolean(signal)],
      ));
    },
    // The run's status message in its thread, and what it last said.
    async setDesignStatus(id, { ts = null, text = null }) {
      return one(await q("update design_runs set status_ts = coalesce($2::text, status_ts), status_text = coalesce($3::text, status_text) where id = $1 returning *", [id, ts, text]));
    },
    async designRun(id) {
      if (!/^[0-9a-f-]{36}$/i.test(String(id ?? ""))) return null;
      return one(await q("select * from design_runs where id = $1", [id]));
    },
    // The newest run of a project, or null.
    async latestDesignRun(projectKey) {
      return one(await q("select * from design_runs where project_key = $1 order by started_at desc limit 1", [projectKey]));
    },
    // Moves a run from one status to the next, only from the statuses named,
    // so a report that arrives twice is stored once.
    async moveDesignRun(id, { from, to, sessionUrl, error, result, figmaFileKey }) {
      const moved = one(await q(
        `update design_runs set status = $3, session_url = coalesce($4, session_url), error = coalesce($5, error), result = coalesce($6, result),
                figma_file_key = coalesce($7, figma_file_key), reported_at = case when $3 = 'reported' then now() else reported_at end
          where id = $1 and status = any($2::text[]) returning *`,
        [id, from, to, sessionUrl ?? null, error ?? null, result ?? null, figmaFileKey ?? null],
      ));
      if (moved) await syncRun("design_runs", moved.id);
      return moved;
    },

    // --- step runs (docs/agent-architecture/iso-step-runner.md) ------------
    async createStepRun({ projectKey, stage, agent, workflow = "", threadTs = "", channelId = "", workspaceId = "", kind, round = 1, fixes = 0, note = "", draft = "", keyHash, startedBy = "", autoRestart = false, orgId = null, projectId = null, parentRunId = null, requestTraceId = null }) {
      const project = await projectIdFor({ key: projectKey, orgId, projectId, channelId, workspaceId });
      const run = one(await q(
        `insert into step_runs (project_key, stage, agent, workflow, thread_ts, channel_id, workspace_id, kind, round, fixes, note, draft, key_hash, started_by, auto_restart, project_id)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) returning *`,
        [projectKey, stage, agent, workflow, threadTs, channelId, workspaceId, kind, round, fixes, note, draft, keyHash, startedBy, Boolean(autoRestart), project],
      ));
      await syncRun("step_runs", run?.id, { parentRunId, requestTraceId });
      return run;
    },
    async stepRun(id) {
      if (!/^[0-9a-f-]{36}$/i.test(String(id ?? ""))) return null;
      return one(await q("select * from step_runs where id = $1", [id]));
    },
    // The newest run of one step of a project, or null.
    async latestStepRun(projectKey, stage) {
      return one(await q("select * from step_runs where project_key = $1 and stage = $2 order by started_at desc limit 1", [projectKey, stage]));
    },
    // The runs still waiting for the step runner, for the phase watch.
    async openStepRuns() {
      return (await q("select * from step_runs where status in ('started', 'inputs-read') order by started_at limit 100")).rows;
    },
    // CD-071 step 2: a step's company knowledge with its decisions from the
    // database, and the versions a run was given.
    async knowledgeWithDecisions(packaged, phase) {
      return knowledgeWithDecisions({ query: q }, packaged, phase);
    },
    async recordRunDecisions(stepRunId, decisions) {
      return recordRunDecisions({ query: q }, stepRunId, decisions);
    },
    // A sign of life from a run that is still open.
    // Every signal is also appended to run_events, so the run keeps each one
    // and not only the last (owner, 18 Dec 2026: history is never overwritten).
    async recordStepSignal(id, { kind, note = null }) {
      const run = one(await q(
        `update step_runs set last_signal_at = now(), last_signal_kind = $2, progress_note = coalesce(nullif($3::text, ''), progress_note)
          where id = $1 and status in ('started', 'inputs-read') returning *`,
        [id, kind, note],
      ));
      await q(
        `insert into run_events (kind, name, outcome, project_key, project_id, stage, step_run_id, run_id, request_trace_id, error_message, attrs)
         select 'step', 'step.signal', $2, coalesce(s.project_key, ''), s.project_id, coalesce(s.stage, ''), s.id, r.id, r.request_trace_id, '', jsonb_build_object('note', coalesce($3::text, ''), 'stored', $4::boolean)
           from step_runs s left join runs r on r.id = s.id where s.id = $1`,
        [id, String(kind ?? ""), note, Boolean(run)],
      ).catch((error) => console.error(`[run-event] step signal not stored: ${error instanceof Error ? error.message : error}`));
      return run;
    },
    async setStepStatus(id, { ts = null, text = null }) {
      return one(await q("update step_runs set status_ts = coalesce($2::text, status_ts), status_text = coalesce($3::text, status_text) where id = $1 returning *", [id, ts, text]));
    },
    // Moves a run from one status to the next, only from the statuses named,
    // so a report that arrives twice is stored once.
    // Each move is also appended to run_events, refused moves included.
    // stopReason (W2-1): when a loop's stop ends the run, why it stopped, in
    // place of the word its status maps to (lib/run-outcome.mjs); a word the
    // closed set does not have is not written.
    async moveStepRun(id, { from, to, sessionUrl, error, result, draft, stopReason = null }) {
      const moved = one(await q(
        `update step_runs set status = $3, session_url = coalesce($4, session_url), error = coalesce($5, error), result = coalesce($6, result),
                draft = coalesce($7, draft), reported_at = case when $3 in ('questions', 'reported') then now() else reported_at end
          where id = $1 and status = any($2::text[]) returning *`,
        [id, from, to, sessionUrl ?? null, error ?? null, result ?? null, draft ?? null],
      ));
      if (moved) await syncRun("step_runs", moved.id);
      if (moved && stopReason && isWord("stopReason", stopReason)) {
        await q("update runs set stop_reason = $2 where id = $1 and status = 'stopped'", [moved.id, stopReason])
          .catch((failure) => console.error(`[run-record] step_runs ${moved.id} stop reason not written: ${failure instanceof Error ? failure.message : failure}`));
      }
      await q(
        `insert into run_events (kind, name, outcome, project_key, project_id, stage, step_run_id, run_id, request_trace_id, error_message, attrs)
         select 'step', 'step.moved', $2, coalesce(s.project_key, ''), s.project_id, coalesce(s.stage, ''), s.id, r.id, r.request_trace_id, left(coalesce($3::text, ''), 2000),
                jsonb_build_object('from', $4::text[], 'moved', $5::boolean, 'statusNow', s.status, 'sessionUrl', coalesce($6::text, ''))
           from step_runs s left join runs r on r.id = s.id where s.id = $1`,
        [id, String(to), error ?? null, from, Boolean(moved), sessionUrl ?? null],
      ).catch((failure) => console.error(`[run-event] step move not stored: ${failure instanceof Error ? failure.message : failure}`));
      return moved;
    },
    // Every other open run of the step is replaced by a newer one.
    // Only the runs of the kept run's own project (W1-2): another
    // organisation's project with the same key keeps its runs.
    async replaceStepRuns({ projectKey, stage, keep }) {
      const replaced = (await q(
        `update step_runs r set status = 'replaced', error = 'started again'
          where project_key = $1 and stage = $2 and id <> $3 and status in ('started', 'inputs-read', 'questions', 'not-started', 'disconnected')
            and (r.project_id is not distinct from (select k.project_id from step_runs k where k.id = $3)
                 or (r.project_id is null and (select count(*) from projects p where p.key = $1) <= 1))
          returning *`,
        [projectKey, stage, keep],
      )).rows;
      for (const row of replaced) await syncRun("step_runs", row.id);
      return replaced;
    },
    // The questions a run reported, in order; asked one at a time.
    async addStepQuestions(runId, { projectKey, stage, channelId = "", threadTs = "", questions }) {
      const rows = [];
      for (const [index, item] of questions.entries()) {
        rows.push(one(await q(
          `insert into step_questions (run_id, project_key, stage, position, question, options, channel_id, thread_ts, project_id)
           select $1, $2, $3, $4, $5, $6, $7, $8, r.project_id from step_runs r where r.id = $1
           on conflict (run_id, position) do nothing returning *`,
          [runId, projectKey, stage, index + 1, item.question, JSON.stringify(item.options ?? []), channelId, threadTs],
        )));
      }
      return rows.filter(Boolean);
    },
    async stepQuestion(id) {
      if (!/^[0-9a-f-]{36}$/i.test(String(id ?? ""))) return null;
      return one(await q("select * from step_questions where id = $1", [id]));
    },
    async stepQuestionsOfRun(runId) {
      return (await q("select * from step_questions where run_id = $1 order by position", [runId])).rows;
    },
    // Every answered question of one step of a project, oldest first.
    async answeredStepQuestions(projectKey, stage) {
      return (await q("select * from step_questions where project_key = $1 and stage = $2 and status = 'answered' order by answered_at, position", [projectKey, stage])).rows;
    },
    // The question waiting for an answer in a thread, or null.
    async openStepQuestion({ channelId, threadTs }) {
      return one(await q("select * from step_questions where channel_id = $1 and thread_ts = $2 and status = 'asked' order by asked_at desc limit 1", [channelId ?? "", threadTs ?? ""]));
    },
    async markStepQuestionAsked(id, { messageTs }) {
      return one(await q("update step_questions set status = 'asked', message_ts = $2, asked_at = now() where id = $1 and status = 'waiting' returning *", [id, String(messageTs ?? "")]));
    },
    // An answer is taken once: the first press or reply wins.
    async answerStepQuestion(id, { answer, responder }) {
      return one(await q(
        "update step_questions set status = 'answered', answer = $2, responder = $3, answered_at = now() where id = $1 and status = 'asked' returning *",
        [id, String(answer ?? ""), String(responder ?? "")],
      ));
    },
    async dropStepQuestions(runId) {
      return (await q("update step_questions set status = 'dropped' where run_id = $1 and status in ('waiting', 'asked') returning *", [runId])).rows;
    },

    // --- the UI/UX model test (lib/model-test.mjs) --------------------------
    // Reserves amount against the test's cap. The row is made on first use;
    // the update passes only while what is spent and reserved, with this
    // amount, stays within the cap. Returns the budget row, or null when the
    // amount does not fit.
    async reserveModelTest({ experiment, capUsd, amount }) {
      await q("insert into model_test_budgets (experiment, cap_usd) values ($1, $2) on conflict (experiment) do nothing", [experiment, capUsd]);
      return one(await q(
        `update model_test_budgets set reserved_usd = reserved_usd + $2::numeric, updated_at = now()
          where experiment = $1 and committed_usd + reserved_usd + $2::numeric <= cap_usd
          returning experiment, cap_usd::float8 as cap_usd, committed_usd::float8 as committed_usd, reserved_usd::float8 as reserved_usd`,
        [experiment, amount],
      ));
    },
    // A call ended: its reservation is released and its cost (0 for a call
    // that failed before it was billed) is added to what is spent.
    async settleModelTest({ experiment, reserved, cost }) {
      return one(await q(
        `update model_test_budgets set reserved_usd = greatest(reserved_usd - $2::numeric, 0), committed_usd = committed_usd + $3::numeric, updated_at = now()
          where experiment = $1
          returning experiment, cap_usd::float8 as cap_usd, committed_usd::float8 as committed_usd, reserved_usd::float8 as reserved_usd`,
        [experiment, reserved, cost],
      ));
    },
    async modelTestBudget(experiment) {
      return one(await q("select experiment, cap_usd::float8 as cap_usd, committed_usd::float8 as committed_usd, reserved_usd::float8 as reserved_usd from model_test_budgets where experiment = $1", [experiment]));
    },
    async recordModelTestEvent({ experiment, workflow, projectKey = "", kind, model = "", costUsd = 0, inputTokens = 0, outputTokens = 0, costEstimated = false, detail = "", orgId = null, projectId = null }) {
      const project = await projectIdFor({ key: projectKey, orgId, projectId });
      await q(
        `insert into model_test_events (experiment, workflow, project_key, kind, model, cost_usd, input_tokens, output_tokens, cost_estimated, detail, project_id)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [experiment, workflow, projectKey ?? "", kind, model ?? "", costUsd, Math.round(inputTokens) || 0, Math.round(outputTokens) || 0, Boolean(costEstimated), String(detail ?? "").slice(0, 500), project],
      );
    },
    // --- spend reservations (W2-3, lib/spend-reservation.mjs; migration 042) ---
    // The period's row, made the first time a period is used. The very first
    // period also opens with the model calls model_calls recorded in it before
    // the ledger existed (their cost; the ones with no cost are counted).
    async ensureSpendPeriod(period) {
      await ensureSpendPeriod(period);
    },
    // Holds estimateUsd within the cap, in one statement that locks the
    // period's row: the reservation's id, or null when the cap would be
    // passed (the refusal is written to the ledger too).
    async reserveSpend({ period, capUsd, model = "", estimateUsd, basis, callKind = "model_call", orgKey = "", projectKey = "", runId = null }) {
      await ensureSpendPeriod(period);
      const text = (value, max) => String(value ?? "").slice(0, max);
      const params = [period, estimateUsd, capUsd, text(model, 200), basis, text(callKind, 50), text(orgKey, 100), text(projectKey, 100), /^[0-9a-f-]{36}$/i.test(String(runId ?? "")) ? runId : null];
      const held = one(await q(
        `with bumped as (
           update spend_periods set held_usd = held_usd + $2::numeric, updated_at = now()
            where period = $1 and opening_usd + charged_usd + held_usd + $2::numeric <= $3::numeric
            returning period)
         insert into spend_reservations (kind, period, call_kind, model, org_key, project_key, run_id, estimate_usd, estimate_basis, cap_usd)
         select 'reserve', bumped.period, $6, $4, $7, $8, $9::uuid, $2::numeric, $5, $3::numeric from bumped
         returning id`,
        params,
      ));
      if (held) return held;
      await q(
        `insert into spend_reservations (kind, period, call_kind, model, org_key, project_key, run_id, estimate_usd, estimate_basis, cap_usd, detail)
         values ('refuse', $1, $6, $4, $7, $8, $9::uuid, $2::numeric, $5, $3::numeric, 'the spend cap would be passed')`,
        params,
      );
      return null;
    },
    // Settles or releases a reservation once: what it is charged moves from
    // held to charged. A second close of the same reservation changes
    // nothing. Returns true when this call closed it.
    async closeSpendReservation({ reservationId, kind, actualUsd = null, chargedUsd = 0, chargeBasis, detail = "" }) {
      if (!/^[0-9a-f-]{36}$/i.test(String(reservationId ?? ""))) return false;
      const row = one(await q(
        `with r as (select id, period, model, org_key, project_key, run_id, call_kind, estimate_usd, cap_usd from spend_reservations where id = $1 and kind = 'reserve'),
         closed as (
           insert into spend_reservations (kind, follows, period, call_kind, model, org_key, project_key, run_id, actual_usd, charged_usd, charge_basis, cap_usd, detail)
           select $2, r.id, r.period, r.call_kind, r.model, r.org_key, r.project_key, r.run_id, $3::numeric, $4::numeric, $5, r.cap_usd, $6 from r
           on conflict (follows) do nothing
           returning follows, period, charged_usd),
         moved as (
           update spend_periods p set held_usd = greatest(p.held_usd - r.estimate_usd, 0), charged_usd = p.charged_usd + c.charged_usd, updated_at = now()
             from closed c join r on r.id = c.follows
            where p.period = c.period
            returning p.period)
         select (select count(*) from moved)::int as closed`,
        [reservationId, kind, actualUsd, chargedUsd, chargeBasis, String(detail ?? "").slice(0, 500)],
      ));
      return Number(row?.closed ?? 0) > 0;
    },
    // A period's figures, or one with nothing spent when it has no row yet.
    async spendStanding(period) {
      const row = one(await q(
        `select period, opening_usd::float8 as opening_usd, opening_unpriced_calls, held_usd::float8 as held_usd, charged_usd::float8 as charged_usd
           from spend_periods where period = $1`,
        [period],
      ));
      return row ?? { period, opening_usd: 0, opening_unpriced_calls: 0, held_usd: 0, charged_usd: 0 };
    },
    // The ledger of a period, oldest first: the verification's "ledger of
    // reservations".
    async spendReservations(period, { limit = 500 } = {}) {
      return (await q(
        `select id, seq, kind, follows, period, call_kind, model, org_key, project_key, run_id,
                estimate_usd::float8 as estimate_usd, estimate_basis, actual_usd::float8 as actual_usd, charged_usd::float8 as charged_usd, charge_basis, cap_usd::float8 as cap_usd, detail, created_at
           from spend_reservations where period = $1 order by seq limit $2`,
        [period, limit],
      )).rows;
    },
    // --- model prices (CD-057, lib/model-prices.mjs; migration 049) ---------
    // The current price of a model on a vendor: its newest row, or null.
    async modelPrice({ vendor, model }) {
      return one(await q(
        `select ${MODEL_PRICE_COLUMNS} from model_prices p
          where vendor = $1 and model = $2 and ${NOT_RETIRED}
          order by recorded_at desc, seq desc limit 1`,
        [String(vendor ?? ""), String(model ?? "")],
      ));
    },
    // Every (vendor, model)'s current price, by vendor then model.
    async currentModelPrices() {
      return (await q(
        `select distinct on (vendor, model) ${MODEL_PRICE_COLUMNS} from model_prices p
          where ${NOT_RETIRED}
          order by vendor, model, recorded_at desc, seq desc`,
        [],
      )).rows;
    },
    // A new price: a new row. Rows are never changed (the table is append-only).
    async recordModelPrice(price) {
      const insert = modelPriceInsert(price);
      return one(await q(`${insert.text} returning ${MODEL_PRICE_COLUMNS}`, insert.params));
    },
    // --- grader calibrations (CD-058, lib/grader-gate.mjs; migration 050) ----
    // Read only: platform agents write these tables with the SQL the
    // calibration's scripts write (evals/grader-calibration), applied through
    // the limited role calibration_price_writer.
    // The newest calibration of a grader at one fingerprint, or null.
    async graderCalibration({ grader, fingerprint }) {
      return one(await q(
        `select id, seq, grader, fingerprint, model, reasoning, item_set_hash, rule, outcome, agreement::float8 as agreement, reasons, cost_usd::float8 as cost_usd, experiment_id, ran_at, recorded_at
           from grader_calibrations where grader = $1 and fingerprint = $2
          order by ran_at desc, seq desc limit 1`,
        [String(grader ?? ""), String(fingerprint ?? "")],
      ));
    },
    // Whether a grader has ever passed a calibration, at any fingerprint: from
    // then on its steps are enforced (lib/grader-gate.mjs, record mode).
    async graderEverCalibrated({ grader }) {
      return Boolean(one(await q(
        `select exists (select 1 from grader_calibrations where grader = $1 and outcome = 'calibrated') as calibrated`,
        [String(grader ?? "")],
      ))?.calibrated);
    },
    async graderCalibrations({ grader = null } = {}) {
      return (await q(
        `select id, seq, grader, fingerprint, model, reasoning, item_set_hash, outcome, agreement::float8 as agreement, reasons, cost_usd::float8 as cost_usd, experiment_id, ran_at, recorded_at
           from grader_calibrations where $1::text is null or grader = $1 order by ran_at, seq`,
        [grader],
      )).rows;
    },
    async calibrationItems() {
      return (await q("select id, domain, kind, artifact_sha256, description, created_at from calibration_items order by id", [])).rows;
    },
    // Verdicts on calibration items, oldest first. role: "label", "grading" or null for both.
    async calibrationVerdicts({ role = null, itemIds = null } = {}) {
      return (await q(
        `select id, seq, item_id, verdict, role, rater_kind, rater_id, rater_tenant, model, reasoning, harness_fingerprint, calibration_run_id, repeat, detail, recorded_at
           from calibration_verdicts
          where ($1::text is null or role = $1) and ($2::text[] is null or item_id = any($2::text[]))
          order by recorded_at, seq`,
        [role, itemIds ? itemIds.map(String) : null],
      )).rows;
    },
    // The platform's own organisation (type internal): where the owner is
    // asked about the platform's spend.
    async internalOrganization() {
      return one(await q("select id, key, name, type from organizations where type = 'internal' order by created_at, key limit 1", []));
    },
    // One model call's usage (lib/model-usage.mjs, issue #453).
    // One model call's usage (lib/model-usage.mjs). A step-runner run's
    // usage is recorded here too, with architecture "v1-claude-routine", its
    // stepRunId, and basis "estimated" when the cost was worked out from
    // tokens and list prices rather than reported (issue #465). A subagent's
    // call comes without a project (eve gives its session no scope); it takes
    // its parentAgent's project when that agent's calls of the hour before
    // name exactly one, else it stays without one. attributed_by says which.
    // What the caller does not know is stored as unknown, never as success
    // or 0 (W0-4): a status it does not give is "unknown", a token count that
    // is not a number is null, and a basis other than "measured" or
    // "estimated" is "unknown".
    // A call with a project names it by key and its organisation by key
    // (organization); a subagent's call that takes its parent's project
    // takes that call's project_id too (W1-2).
    async recordModelCall({ agent = "", model = "", status = "unknown", inputTokens = null, outputTokens = null, cachedTokens = null, costUsd = null, durationMs = null, at = null, projectKey = "", workflow = "", organization = "", architecture = "v2-eve", stepRunId = null, basis = "unknown", parentAgent = "", orgId = null, projectId = null, runId = null, requestTraceId = null }) {
      const text = (value, max) => String(value ?? "").slice(0, max);
      const uuid = (value) => (/^[0-9a-f-]{36}$/i.test(String(value ?? "")) ? String(value) : null);
      const tokens = (value) => (typeof value === "number" && Number.isFinite(value) ? Math.round(value) : null);
      const org = orgId ?? (projectKey && organization ? one(await q("select id from organizations where key = $1", [text(organization, 100)]))?.id ?? null : null);
      const project = projectKey || projectId ? await projectIdFor({ key: text(projectKey, 100), orgId: org, projectId }) : null;
      await q(
        `with parent as (
           select case when count(distinct project_key) = 1 then max(project_key) end as project_key,
                  case when count(distinct project_key) = 1 and count(distinct project_id) = 1 then max(project_id::text)::uuid end as project_id,
                  max(workflow) as workflow, max(organization) as organization
             from model_calls
            where $10::text = '' and $16::text <> '' and agent = $16::text and project_key <> ''
              and at > coalesce($9::timestamptz, now()) - interval '60 minutes' and at <= coalesce($9::timestamptz, now())),
         run as (select id, request_trace_id from runs where id = coalesce($18::uuid, $14::uuid))
         insert into model_calls (agent, model, status, input_tokens, output_tokens, cached_tokens, cost_usd, duration_ms, at, project_key, workflow, organization, architecture, step_run_id, basis, attributed_by, project_id, run_id, request_trace_id)
         select $1, $2, $3, $4, $5, $6, $7, $8, coalesce($9::timestamptz, now()),
                case when $10::text <> '' then $10::text else coalesce(parent.project_key, '') end,
                case when $10::text = '' and parent.project_key is not null then parent.workflow else $11::text end,
                case when $10::text = '' and parent.project_key is not null then parent.organization else $12::text end,
                $13, $14::uuid, $15,
                case when $10::text <> '' then 'session' when parent.project_key is not null then 'parent' else '' end,
                case when $10::text <> '' then $17::uuid else parent.project_id end,
                run.id, coalesce(nullif($19::text, ''), run.request_trace_id)
           from parent left join run on true`,
        [
          text(agent, 100), text(model, 200), text(status || "unknown", 100), tokens(inputTokens), tokens(outputTokens), tokens(cachedTokens),
          Number.isFinite(costUsd) ? costUsd : null, Number.isFinite(durationMs) ? Math.round(durationMs) : null, at,
          text(projectKey, 100), text(workflow, 100), text(organization, 100), text(architecture || "v2-eve", 50), stepRunId || null, basis === "measured" || basis === "estimated" ? basis : "unknown",
          text(parentAgent, 100), project, uuid(runId), requestTraceId ? text(requestTraceId, 200) : null,
        ],
      );
    },
    // Every project with its organisation's key: which Vercel app belongs to
    // which organisation (lib/vercel-usage.mjs, issue #484).
    async projectOrganizations() {
      return (await q("select p.key as project_key, o.key as organization from projects p join organizations o on o.id = p.org_id", [])).rows;
    },
    // Each organisation's share of the workflow work per Vercel billing day
    // (08:00 to 08:00 UTC): the cost of its model calls, or their tokens on a
    // day where none has a cost (issue #484).
    async workByBillingDay({ since, until }) {
      const { rows } = await q(
        `select date_trunc('day', at - interval '8 hours') + interval '8 hours' as billing_day, organization,
                coalesce(sum(cost_usd), 0)::float8 as cost_usd, sum(input_tokens + output_tokens)::float8 as tokens
           from model_calls where organization <> '' and at >= $1 and at < $2 group by 1, 2`,
        [since, until],
      );
      return rows.map((row) => ({ day: new Date(row.billing_day).toISOString(), organization: row.organization, costUsd: Number(row.cost_usd), tokens: Number(row.tokens) }));
    },
    // The whole platform's model spend per Vercel billing day (08:00 UTC) and
    // model, for the owner's Spend page. unpriced: calls whose cost OpenRouter
    // did not report, so the day's figure is an estimate.
    async modelSpendByBillingDay({ since, until }) {
      const { rows } = await q(
        `select date_trunc('day', at - interval '8 hours', 'UTC') + interval '8 hours' as billing_day, model,
                coalesce(sum(cost_usd), 0)::float8 as cost_usd, count(*) filter (where cost_usd is null)::int as unpriced
           from model_calls where at >= $1 and at < $2 group by 1, 2`,
        [since, until],
      );
      return rows.map((row) => ({ day: new Date(row.billing_day).toISOString(), model: row.model || "Other", usd: Number(row.cost_usd), unpriced: Number(row.unpriced) }));
    },
    // Keeps a reading of the open billing day's usage, at most one every
    // five minutes. Returns whether it kept this one.
    async recordVercelReading({ at, billingDay, charges, minGapMinutes = 5 }) {
      const { rows } = await q(
        `insert into vercel_usage_readings (at, billing_day, charges)
           select $1, $2, $3::jsonb
            where not exists (select 1 from vercel_usage_readings where at > $1::timestamptz - make_interval(mins => $4))
         on conflict (at) do nothing returning at`,
        [at, billingDay, JSON.stringify(charges), minGapMinutes],
      );
      return rows.length > 0;
    },
    async vercelReadings({ since }) {
      const { rows } = await q("select at, billing_day, charges from vercel_usage_readings where at >= $1 order by at", [since]);
      return rows.map((row) => ({ at: new Date(row.at).toISOString(), billingDay: new Date(row.billing_day).toISOString(), charges: typeof row.charges === "string" ? JSON.parse(row.charges) : row.charges }));
    },
    // The cost dashboard's figures between two times (issue #465). A run is
    // one project, from its first model call to its last; its person is who
    // started the project (projects.created_by). Its status: "complete" once
    // its last step (closure) is approved at the gate, "abandoned" when
    // nothing has happened in it (model call or gate card) for
    // abandonedAfterDays, else "in-progress". The statistics per architecture
    // count complete runs only. A step is one agent's calls in a run, or one
    // step-runner run; revisions counts the gate's Revise decisions on its
    // stage, each of which ran the step again. Each figure says whether it is
    // measured (every cost is the provider's own) or estimated (some cost was
    // worked out, or a call had no cost: calls_without_cost counts those).
    // A call of unknown basis makes its figure "estimated", never "measured"
    // (Org Brain UI shows only those two). calls_without_tokens and
    // calls_unknown_status count calls whose tokens or outcome were not
    // known; failed_calls leaves the unknown out.
    // dataSince: the first model call ever recorded. Sandbox and platform
    // costs are not in it: they are not recorded per run.
    async costReport({ since = "1970-01-01T00:00:00Z", until = "9999-12-31T00:00:00Z", now = new Date().toISOString(), abandonedAfterDays = 7, organization = "" } = {}) {
      const window = [since, until];
      // organization: one organisation's key, for its own dashboard; calls
      // recorded with no organisation are then left out. Empty: every call.
      const org = String(organization ?? "");
      const lastStage = PHASES.at(-1).stage;
      const sums = `count(*)::int as calls,
                coalesce(sum(mc.input_tokens), 0)::float8 as input_tokens,
                coalesce(sum(mc.output_tokens), 0)::float8 as output_tokens,
                coalesce(sum(mc.cached_tokens), 0)::float8 as cached_tokens,
                coalesce(sum(mc.duration_ms), 0)::float8 as duration_ms,
                coalesce(sum(mc.cost_usd), 0)::float8 as cost_usd,
                count(*) filter (where mc.cost_usd is null)::int as calls_without_cost,
                count(*) filter (where mc.input_tokens is null or mc.output_tokens is null)::int as calls_without_tokens,
                count(*) filter (where mc.status not in ('ok', 'unknown'))::int as failed_calls,
                count(*) filter (where mc.status = 'unknown')::int as calls_unknown_status,
                case when bool_and(mc.basis = 'measured' and mc.cost_usd is not null) then 'measured' else 'estimated' end as basis`;
      // Agent Playground runs (lib/agent-playground.mjs) are no customer's
      // project: their calls stay out of the workflow-run cost views.
      const calls = (n) => `(select * from model_calls where at >= $1::timestamptz and at < $2::timestamptz and ($${n}::text = '' or organization = $${n}::text) and project_key <> '${PLAYGROUND_PROJECT}' and agent not like '${PLAYGROUND_AGENT_PREFIX}%')`;
      const runOwner = `left join lateral (
                select p.id as project_id, o.key as org_key, u.id as user_id, u.display_name as user_name
                  from projects p join organizations o on o.id = p.org_id
                  left join users u on u.id = p.created_by
                 where p.key = r.project_key and (r.organization = '' or o.key = r.organization)
                 order by p.created_at limit 1) owner on true`;
      // $3: the last stage, $4: now, $5: days without activity.
      const runStatus = `case
                when exists (select 1 from gate_cards g where g.project_key = r.project_key and g.stage = $3 and g.decision = 'approved') then 'complete'
                when greatest((select max(at) from model_calls m where m.project_key = r.project_key),
                              (select max(updated_at) from gate_cards g where g.project_key = r.project_key))
                     < $4::timestamptz - make_interval(days => $5::int) then 'abandoned'
                else 'in-progress' end`;
      const statusParams = [...window, lastStage, now, Math.max(1, Math.round(abandonedAfterDays) || 7)];
      const runs = (await q(
        `with r as (select mc.project_key, max(mc.organization) as organization, max(mc.workflow) as workflow,
                    string_agg(distinct mc.architecture, ',' order by mc.architecture) as architecture,
                    min(mc.at) as started_at, max(mc.at) as ended_at, ${sums}
               from ${calls(6)} mc where mc.project_key <> '' group by mc.project_key)
         select r.*, ${runStatus} as status, owner.project_id, owner.org_key, owner.user_id, owner.user_name
           from r ${runOwner} order by r.started_at`,
        [...statusParams, org],
      )).rows;
      const revisions = new Map((await q(
        "select project_key, stage, count(*)::int as n from gate_cards where decision = 'revise' group by project_key, stage",
        [],
      )).rows.map((row) => [`${row.project_key}\u0000${row.stage}`, row.n]));
      const steps = (await q(
        `select mc.project_key, mc.architecture, coalesce(sr.stage, '') as stage,
                case when mc.step_run_id is null then mc.agent else coalesce(sr.agent, mc.agent) end as agent,
                mc.step_run_id, coalesce(max(sr.fixes), 0)::int as fixes,
                min(mc.at) as started_at, max(mc.at) as ended_at, ${sums}
           from ${calls(3)} mc left join step_runs sr on sr.id = mc.step_run_id
          group by mc.project_key, mc.architecture, sr.stage, case when mc.step_run_id is null then mc.agent else coalesce(sr.agent, mc.agent) end, mc.step_run_id
          order by mc.project_key, min(mc.at)`,
        [...window, org],
      )).rows.map((step) => {
        const stage = step.stage || phaseForAgent(step.agent)?.stage || "";
        return { ...step, stage, revisions: stage ? revisions.get(`${step.project_key}\u0000${stage}`) ?? 0 : 0 };
      });
      const users = (await q(
        `with r as (select mc.project_key, max(mc.organization) as organization, ${sums} from ${calls(3)} mc where mc.project_key <> '' group by mc.project_key)
         select owner.user_id, coalesce(owner.user_name, '') as user_name, count(*)::int as runs,
                sum(r.calls)::int as calls, sum(r.cost_usd)::float8 as cost_usd, sum(r.calls_without_cost)::int as calls_without_cost,
                case when bool_and(r.basis = 'measured') then 'measured' else 'estimated' end as basis
           from r ${runOwner} group by owner.user_id, owner.user_name order by cost_usd desc`,
        [...window, org],
      )).rows;
      const complete = runs.filter((run) => run.status === "complete").map((run) => run.project_key);
      const architectures = (await q(
        `with r as (select mc.project_key, mc.architecture, ${sums} from ${calls(4)} mc
                     where mc.project_key = any($3::text[]) group by mc.project_key, mc.architecture)
         select architecture, count(*)::int as n,
                avg(cost_usd)::float8 as mean, (percentile_cont(0.5) within group (order by cost_usd))::float8 as median,
                coalesce(stddev_samp(cost_usd), 0)::float8 as sd,
                (percentile_cont(0.75) within group (order by cost_usd))::float8 as p75,
                (percentile_cont(0.9) within group (order by cost_usd))::float8 as p90,
                (percentile_cont(0.95) within group (order by cost_usd))::float8 as p95,
                min(cost_usd)::float8 as min, max(cost_usd)::float8 as max,
                case when bool_and(basis = 'measured') then 'measured' else 'estimated' end as basis
           from r group by architecture order by architecture`,
        [...window, complete, org],
      )).rows;
      const dataSince = one(await q("select min(at) as at from model_calls where ($1::text = '' or organization = $1::text)", [org]))?.at ?? null;
      return {
        since, until, dataSince: dataSince ? new Date(dataSince).toISOString() : null,
        runs, steps, users, architectures,
        runsNotComplete: runs.length - complete.length,
        unattributed: steps.filter((step) => !step.project_key),
      };
    },
    // Calls, tokens and reported cost per agent and model since a time, for
    // cost reports (issue #452). calls_without_cost counts calls OpenRouter
    // reported no cost for, which cost_usd leaves out; calls_without_tokens
    // and calls_unknown_status count calls whose tokens or outcome were not
    // known, which the token sums and failed_calls leave out.
    async modelCallSummary({ since = "1970-01-01T00:00:00Z" } = {}) {
      return (await q(
        `select agent, model, count(*)::int as calls,
                coalesce(sum(input_tokens), 0)::bigint as input_tokens,
                coalesce(sum(output_tokens), 0)::bigint as output_tokens,
                coalesce(sum(cached_tokens), 0)::bigint as cached_tokens,
                coalesce(sum(cost_usd), 0)::float8 as cost_usd,
                count(*) filter (where cost_usd is null)::int as calls_without_cost,
                count(*) filter (where input_tokens is null or output_tokens is null)::int as calls_without_tokens,
                count(*) filter (where status not in ('ok', 'unknown'))::int as failed_calls,
                count(*) filter (where status = 'unknown')::int as calls_unknown_status
           from model_calls where at >= $1::timestamptz
          group by agent, model order by cost_usd desc, agent, model`,
        [since],
      )).rows.map((row) => ({ ...row, input_tokens: Number(row.input_tokens), output_tokens: Number(row.output_tokens), cached_tokens: Number(row.cached_tokens) }));
    },
    async modelTestRetries({ experiment, workflow }) {
      return Number(one(await q("select count(*)::int as n from model_test_events where experiment = $1 and workflow = $2 and kind = 'retry'", [experiment, workflow]))?.n ?? 0);
    },
    // Spend, calls and retries per workflow of the test, for its report.
    async modelTestSummary(experiment) {
      return (await q(
        `select workflow, model,
                coalesce(sum(cost_usd) filter (where kind = 'call'), 0)::float8 as cost_usd,
                count(*) filter (where kind = 'call')::int as calls,
                count(*) filter (where kind = 'retry')::int as retries,
                coalesce(sum(input_tokens), 0)::int as input_tokens,
                coalesce(sum(output_tokens), 0)::int as output_tokens
           from model_test_events where experiment = $1 group by workflow, model order by workflow`,
        [experiment],
      )).rows;
    },

    // The setup a project was made from, for whoever needs its thread.
    async setupOfProject(projectId) {
      return one(await q("select * from project_setups where project_id = $1", [projectId]));
    },
    async userById(id) {
      return one(await q("select id, display_name, email from users where id = $1", [id]));
    },

    // --- connections ------------------------------------------------------
    async integration(orgId, kind) {
      return one(await q("select kind, account, installation_ref, credential_ref from integration_connections where org_id = $1 and kind = $2", [orgId, kind]));
    },
    async setIntegration({ orgId, kind, account, installationRef = null, credentialRef = null }) {
      await q(
        "insert into integration_connections (org_id, kind, account, installation_ref, credential_ref) values ($1, $2, $3, $4, $5) on conflict (org_id, kind) do update set account = excluded.account, installation_ref = excluded.installation_ref, credential_ref = excluded.credential_ref",
        [orgId, kind, account, installationRef, credentialRef],
      );
    },
    async knowledgeSources(orgId) {
      return (await q("select id, org_id, kind, address, title, access, credential_ref from knowledge_sources where org_id = $1 order by title, address", [orgId])).rows;
    },
    async addKnowledgeSource({ orgId, kind, address, title = "", credentialRef }) {
      await q("insert into knowledge_sources (org_id, kind, address, title, credential_ref) values ($1, $2, $3, $4, $5) on conflict (kind, address) do nothing", [orgId, kind, address, title, credentialRef]);
    },
    // Who the read was for (actorUserId), in which phase agent session
    // (sessionId), and which document (documentId, documentPath, revision).
    async recordRetrieval({ orgId, projectId = null, sourceId, documentId, documentPath = "", revision = null, actorUserId = null, sessionId = "" }) {
      await q(
        "insert into knowledge_retrievals (org_id, project_id, source_id, document_id, document_path, revision, actor_user_id, session_id) values ($1, $2, $3, $4, $5, $6, $7, $8)",
        [orgId, projectId, sourceId, documentId, documentPath ?? "", revision, actorUserId, sessionId ?? ""],
      );
    },

    // --- Slack installations ----------------------------------------------
    async slackInstallation(workspaceId) {
      return one(await q("select id, workspace_id, workspace_name, app_id, bot_user_id, bot_token_encrypted, status, org_id, installed_by from slack_installations where workspace_id = $1", [workspaceId]));
    },
    async saveSlackInstallation({ workspaceId, workspaceName = "", appId = "", botUserId = "", botTokenEncrypted, installedBy = "" }) {
      // A workspace that installs again gets its new token; its approval and
      // organisation are kept, and a revoked one stays revoked.
      return one(await q(
        `insert into slack_installations (workspace_id, workspace_name, app_id, bot_user_id, bot_token_encrypted, installed_by)
         values ($1, $2, $3, $4, $5, $6)
         on conflict (workspace_id) do update set workspace_name = excluded.workspace_name, app_id = excluded.app_id, bot_user_id = excluded.bot_user_id, bot_token_encrypted = excluded.bot_token_encrypted, installed_by = excluded.installed_by
         returning id, workspace_id, status, org_id`,
        [workspaceId, workspaceName, appId, botUserId, botTokenEncrypted, installedBy],
      ));
    },
    async approveSlackInstallation({ workspaceId, orgId }) {
      return one(await q("update slack_installations set status = 'active', org_id = $2 where workspace_id = $1 and status <> 'revoked' returning id, workspace_id, status, org_id", [workspaceId, orgId]));
    },
    async revokeSlackInstallation(workspaceId) {
      await q("update slack_installations set status = 'revoked', bot_token_encrypted = null where workspace_id = $1", [workspaceId]);
    },
    async pendingSlackInstallations() {
      return (await q("select workspace_id, workspace_name, installed_by, created_at from slack_installations where status = 'pending' order by created_at", [])).rows;
    },

    // --- account keys (CD-073, lib/account-keys.mjs) -------------------------
    // Never returns a hash.
    async accountKeysOf(userId) {
      return (await q("select id, name, created_at, expires_at, revoked_at, replaced_by from account_keys where user_id = $1 order by created_at desc", [userId])).rows;
    },
    async addAccountKey({ id, userId, name, keyHash, expiresAt = null }) {
      return one(await q("insert into account_keys (id, user_id, name, key_hash, expires_at) values ($1, $2, $3, $4, $5) returning id, name, created_at, expires_at, revoked_at, replaced_by", [id, userId, name, keyHash, expiresAt]));
    },
    // CD-076: one statement makes the new key, with the old key's name and
    // the expiry given, and sets the old one to expire at oldExpiresAt (or
    // sooner, if it already does) and to name its replacement. Only a live
    // key of this person rolls over. -> the new key's row, or null.
    async rollAccountKey({ userId, keyId, id, keyHash, expiresAt = null, oldExpiresAt }) {
      return one(await q(
        `with old as (
           update account_keys set expires_at = least(coalesce(expires_at, $6::timestamptz), $6::timestamptz), replaced_by = $3
            where id = $1 and user_id = $2 and revoked_at is null and replaced_by is null and (expires_at is null or expires_at > now())
            returning name)
         insert into account_keys (id, user_id, name, key_hash, expires_at)
         select $3, $2, name, $4, $5 from old
         returning id, name, created_at, expires_at, revoked_at, replaced_by`,
        [keyId, userId, id, keyHash, expiresAt, oldExpiresAt],
      ));
    },
    async revokeAccountKey({ userId, keyId }) {
      return one(await q("update account_keys set revoked_at = now() where id = $1 and user_id = $2 and revoked_at is null returning id, name, created_at, expires_at, revoked_at, replaced_by", [keyId, userId]));
    },

    // --- audit ------------------------------------------------------------
    // --- agents acting for a person (lib/agent-delegation.mjs) --------------
    async createAgent({ orgId, name, createdBy }) {
      return one(await q("insert into agents (org_id, name, created_by) values ($1, $2, $3) returning *", [orgId, name, createdBy]));
    },
    async agentById(id) {
      if (!/^[0-9a-f-]{36}$/i.test(String(id ?? ""))) return null;
      return one(await q("select * from agents where id = $1", [id]));
    },
    async agentsOf(orgId) {
      return (await q("select * from agents where org_id = $1 order by created_at, id", [orgId])).rows;
    },
    async disableAgent({ orgId, agentId, by }) {
      return one(await q("update agents set status = 'disabled', disabled_at = now(), disabled_by = $3 where org_id = $1 and id = $2 and status = 'active' returning *", [orgId, agentId, by]));
    },
    async addAgentKey({ orgId, agentId, keyHash, createdBy, expiresAt = null }) {
      return one(await q("insert into agent_keys (org_id, agent_id, key_hash, created_by, expires_at) values ($1, $2, $3, $4, $5) returning id, org_id, agent_id, created_at, expires_at", [orgId, agentId, keyHash, createdBy, expiresAt]));
    },
    // The agent a key belongs to, while the key is neither revoked nor expired.
    async agentKeyByHash(keyHash) {
      return one(await q("select * from agent_keys where key_hash = $1 and revoked_at is null and (expires_at is null or expires_at > now())", [keyHash]));
    },
    async revokeAgentKeys({ orgId, agentId }) {
      await q("update agent_keys set revoked_at = now() where org_id = $1 and agent_id = $2 and revoked_at is null", [orgId, agentId]);
    },
    // projectId null: a standing grant over every project created from now on.
    async createAgentGrant({ orgId, agentId, grantorUserId, projectId, phases, actions, expiresAt = null, covers = null }) {
      return one(await q(
        "insert into agent_grants (org_id, agent_id, grantor_user_id, project_id, phases, actions, expires_at, covers) values ($1, $2, $3, $4, $5, $6, $7, $8) returning *",
        [orgId, agentId, grantorUserId, projectId, phases, actions, expiresAt, covers ?? (projectId ? "project" : "new-projects")],
      ));
    },
    async agentGrantById(id) {
      if (!/^[0-9a-f-]{36}$/i.test(String(id ?? ""))) return null;
      return one(await q("select * from agent_grants where id = $1", [id]));
    },
    async agentGrantsOf(agentId) {
      return (await q("select * from agent_grants where agent_id = $1 order by created_at, id", [agentId])).rows;
    },
    // The grants in force that let an agent take one decision on one phase
    // of one project: not revoked, not expired, naming the phase and the action.
    async activeAgentGrants({ orgId, agentId, projectId, phase, action }) {
      return (await q(
        `select g.* from agent_grants g where g.org_id = $1 and g.agent_id = $2
           and (g.project_id = $3 or (g.covers = 'all' and exists (select 1 from projects p where p.id = $3 and p.org_id = $1)) or (g.covers = 'new-projects' and exists (select 1 from projects p where p.id = $3 and p.org_id = $1 and p.created_at >= g.created_at)))
           and ($4 = any(g.phases) or '*' = any(g.phases)) and ($5 = any(g.actions) or '*' = any(g.actions)) and g.revoked_at is null and (g.expires_at is null or g.expires_at > now())
         order by g.created_at, g.id`,
        [orgId, agentId, projectId, phase, action],
      )).rows;
    },
    // The active agents that may take a gate decision on one phase of one
    // project, each with the Slack id (in one workspace) of the person it
    // acts for. Read for the next-step line (lib/next-step.mjs); whether the
    // agent may still decide is checked again when it decides.
    async agentsActingOn({ orgId, projectId, phase, provider = "slack", tenant = "" }) {
      return (await q(
        `select distinct on (a.id, g.grantor_user_id) a.id as agent_id, a.name as agent_name, g.grantor_user_id, e.external_id as grantor_external_id
           from agent_grants g
           join agents a on a.id = g.agent_id and a.status = 'active'
           left join external_identities e on e.user_id = g.grantor_user_id and e.provider = $4 and e.tenant = $5
          where g.org_id = $1
            and (g.project_id = $2 or (g.covers = 'all' and exists (select 1 from projects p where p.id = $2 and p.org_id = $1)) or (g.covers = 'new-projects' and exists (select 1 from projects p where p.id = $2 and p.org_id = $1 and p.created_at >= g.created_at)))
            and ($3 = any(g.phases) or '*' = any(g.phases))
            and g.actions && array['phase.approve', 'phase.reject', 'phase.request_revision', '*']::text[]
            and g.revoked_at is null and (g.expires_at is null or g.expires_at > now())
          order by a.id, g.grantor_user_id, g.created_at`,
        [orgId, projectId, phase, provider, tenant ?? ""],
      )).rows;
    },
    async revokeAgentGrant({ orgId, grantId, by }) {
      return one(await q("update agent_grants set revoked_at = now(), revoked_by = $3 where org_id = $1 and id = $2 and revoked_at is null returning *", [orgId, grantId, by]));
    },
    // W2-2 (lib/authority.mjs): authority as of a time. The last record of
    // each authority record (a membership, job role, role, role definition,
    // step approver, delegate agent or grant) made at or before asOf, granted
    // or withdrawn (authority_records, migration 045).
    async authorityRecordsAsOf(asOf) {
      return (await q(
        `select distinct on (kind, org_id, user_id, project_id, phase, role, agent_id, grant_id)
                kind, change, org_id, user_id, project_id, phase, role, agent_id, grant_id, value, by_user_id, source, at
           from authority_records where at <= $1::timestamptz
          order by kind, org_id, user_id, project_id, phase, role, agent_id, grant_id, at desc, seq desc`,
        [asOf],
      )).rows;
    },
    // From when authority is recorded: the time migration 045 was applied.
    // Earlier, who could decide is unknown. null when it is not applied.
    async authorityHistoryStart() {
      return one(await q("select applied_at from schema_migrations where id = '045-authority-history'"))?.applied_at ?? null;
    },
    // One run event (lib/obs.mjs), appended. A record without a project takes
    // the project of its root eve session when the platform knows it.
    // Its project_id is the project's of its key, or its session's (W1-2).
    async recordRunEvent(record) {
      const n = (value) => (value === null || value === undefined || !Number.isFinite(Number(value)) ? null : Math.round(Number(value)));
      const project = record.projectKey || record.projectId ? await projectIdFor({ key: record.projectKey ?? "", orgId: record.orgId ?? null, projectId: record.projectId ?? null }) : null;
      await q(
        `with session as (
           select project_key, project_id from agent_sessions where session_id in ($9::text, $8::text) and project_key <> '' limit 1),
         run as (select id, request_trace_id from runs where id = coalesce($27::uuid, $7::uuid))
         insert into run_events (at, kind, name, outcome, project_key, stage, step_run_id, session_id, root_session_id, parent_session_id, eve_trace_id, eve_span_id,
                                 agent, parent_agent, round, max_rounds, input_tokens, output_tokens, cached_tokens, cost_usd, duration_ms,
                                 error_type, error_message, attrs, payload, project_id, run_id, request_trace_id)
         select coalesce($1::timestamptz, now()), $2, $3, $4,
                case when $5::text <> '' then $5::text else coalesce(session.project_key, '') end,
                $6, $7::uuid, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24::jsonb, $25,
                case when $5::text <> '' then $26::uuid else session.project_id end,
                run.id, coalesce(nullif($28::text, ''), run.request_trace_id)
           from (select 1) one left join session on true left join run on true`,
        [
          record.at ?? null, record.kind ?? "event", record.name ?? "", record.outcome ?? "", record.projectKey ?? "", record.stage ?? "", record.stepRunId || null,
          record.sessionId ?? "", record.rootSessionId ?? "", record.parentSessionId ?? "", record.eveTraceId ?? "", record.eveSpanId ?? "",
          record.agent ?? "", record.parentAgent ?? "", n(record.round), n(record.maxRounds), n(record.inputTokens), n(record.outputTokens), n(record.cachedTokens),
          Number.isFinite(record.costUsd) ? record.costUsd : null, n(record.durationMs),
          record.errorType ?? "", record.errorMessage ?? "", JSON.stringify(record.attrs ?? {}), record.payload ?? "", project,
          /^[0-9a-f-]{36}$/i.test(String(record.runId ?? "")) ? record.runId : null, record.requestTraceId ? String(record.requestTraceId).slice(0, 200) : null,
        ],
      );
    },
    // Everything scripts/run-story.mjs tells a project's story from, since a
    // time (default: the last two days), oldest first.
    // W1-5: the runs are read from runs (step and design runs alike, each
    // with its stop reason, parent and request trace id). Run events and model
    // calls are the project's, and also every one that names one of these
    // runs (run_id) or shares a run's request trace id, even when it was
    // stored without the project. stepRuns is derived from runs, for the
    // rules that read it; the liveness fields a run's legacy row still keeps
    // (last signal, session, error, round) are joined from it.
    // subagentParents: { subagent: parent agent } (lib/run-story.mjs). A
    // subagent's call with no project is counted to this one ("window") when
    // it falls between its parent agent's first and last call for this
    // project (plus 5 minutes), and that parent worked on no other project
    // then: model_calls' own "parent" match looks back one hour only.
    async runStoryRows({ projectKey, since = null, subagentParents = {} }) {
      const from = since ?? new Date(Date.now() - 2 * 86_400_000).toISOString();
      const rows = async (sql, extra = []) => (await q(sql, [projectKey, from, ...extra])).rows;
      const pairs = Object.entries(subagentParents);
      const runs = await rows(
        `select r.id, r.kind, r.stage, r.started_as, r.status, r.stop_reason, r.verdict, r.budget_usd, r.parent_run_id, r.request_trace_id,
                r.legacy_table, r.legacy_status, r.started_at, r.ended_at,
                s.round, coalesce(s.error, d.error, '') as error,
                coalesce(s.last_signal_at, d.last_signal_at) as last_signal_at, coalesce(s.last_signal_kind, d.last_signal_kind, '') as last_signal_kind,
                coalesce(s.session_url, d.session_url, '') as session_url
           from runs r
           left join step_runs s on r.legacy_table = 'step_runs' and s.id = r.legacy_id
           left join design_runs d on r.legacy_table = 'design_runs' and d.id = r.legacy_id
          where r.project_key = $1 and (r.started_at >= $2 or r.status = 'running')
          order by r.started_at, r.id`,
      );
      const runIds = runs.map((run) => run.id);
      const requestTraces = [...new Set(runs.map((run) => run.request_trace_id).filter(Boolean))];
      return {
        runs,
        events: await rows(
          `select * from run_events
            where (project_key = $1 and at >= $2) or run_id = any($3::uuid[]) or request_trace_id = any($4::text[])
            order by at, id limit 20000`,
          [runIds, requestTraces],
        ),
        messages: await rows("select seq, kind, agent, body, structured, created_at from run_messages where project_key = $1 and created_at >= $2 order by seq limit 5000"),
        gateCards: await rows("select stage, pr, head_sha, state, decision, posted_at, updated_at from gate_cards where project_key = $1 and (posted_at >= $2 or state = 'open') order by posted_at"),
        // W3-3: the project's decisions and their effects, with their request trace ids.
        actedFor: await rows("select id, kind, follows, action, outcome, effect_state, subject, execution, produced_step, request_trace_id, created_at from acted_for_records where project_key = $1 and created_at >= $2 order by seq limit 5000"),
        stepRuns: runs.filter((run) => run.kind === "step").map((run) => ({
          id: run.id, stage: run.stage, kind: run.started_as, round: run.round, status: run.legacy_status, error: run.error, started_at: run.started_at,
          last_signal_at: run.last_signal_at, last_signal_kind: run.last_signal_kind, session_url: run.session_url,
        })),
        modelCalls: await rows(
          `select agent, status, input_tokens, cost_usd, at, coalesce(nullif(attributed_by, ''), 'session') as attributed_by
             from model_calls where project_key = $1 and at >= $2
           union all
           select agent, status, input_tokens, cost_usd, at, 'run' as attributed_by
             from model_calls where project_key <> $1 and (run_id = any($5::uuid[]) or request_trace_id = any($6::text[]))
           union all
           select m.agent, m.status, m.input_tokens, m.cost_usd, m.at, 'window' as attributed_by
             from model_calls m
             join unnest($3::text[], $4::text[]) as sub(agent, parent) on sub.agent = m.agent
             join lateral (
               select min(p.at) as first_at, max(p.at) as last_at from model_calls p
                where p.agent = sub.parent and p.project_key = $1 and p.at >= $2
             ) span on true
            where m.project_key = '' and m.at >= $2
              and not coalesce(m.run_id = any($5::uuid[]), false) and not coalesce(m.request_trace_id = any($6::text[]), false)
              and m.at between span.first_at and span.last_at + interval '5 minutes'
              and not exists (select 1 from model_calls o where o.agent = sub.parent and o.project_key not in ('', $1)
                               and o.at between span.first_at and span.last_at)
           order by at limit 20000`,
          [pairs.map(([agent]) => agent), pairs.map(([, parent]) => parent), runIds, requestTraces],
        ),
      };
    },
    // The eve sessions that ended in the last hours, with when (lib/resources.mjs).
    async endedSessions({ sinceHours = 24 } = {}) {
      const { rows } = await q("select session_id, max(at) as at from run_events where name = 'session.ended' and session_id <> '' and at > now() - make_interval(hours => $1::int) group by session_id", [sinceHours]);
      return new Map(rows.map((row) => [row.session_id, row.at]));
    },
    // The events of one project, oldest first (scripts/run-story.mjs).
    async runEventsOf({ projectKey, since = null, limit = 5000 }) {
      return (await q("select * from run_events where project_key = $1 and ($2::timestamptz is null or at >= $2) order by at, id limit $3", [projectKey, since, limit])).rows;
    },
    async audit({ orgId = null, actorUserId = null, action, target = "", detail = "" }) {
      await q("insert into audit_events (org_id, actor_user_id, action, target, detail) values ($1, $2, $3, $4, $5)", [orgId, actorUserId, action, String(target), String(detail)]);
    },
    // An agent's recent decisions and refusals, newest first (the AI agents
    // page in Org Brain UI, docs/agent-review-ui-spec.md).
    async agentDecisions({ orgId, agentId, limit = 20 }) {
      return (await q("select action, detail, at from audit_events where org_id = $1 and target = $2 and action in ('agent.decision', 'agent.decision.refused') order by at desc limit $3", [orgId, `agent:${agentId}`, limit])).rows;
    },
    // The gate decisions of one organisation in [since, until), oldest first
    // (lib/gate-decision-audit.mjs, the Report page's decision counts).
    async gateDecisions({ orgId, since, until }) {
      return (await q("select actor_user_id, detail, at from audit_events where org_id = $1 and action = 'gate.decision' and at >= $2 and at < $3 order by at", [orgId, since, until])).rows;
    },
    // The Report page (lib/web-report.mjs): model spend per agent in
    // [since, until), across every organisation, and the newest goal reading.
    async modelSpendByAgent({ since, until }) {
      return (await q(
        `select agent, count(*)::integer as calls, coalesce(sum(input_tokens), 0)::float8 as input_tokens, coalesce(sum(cached_tokens), 0)::float8 as cached_tokens,
                coalesce(sum(output_tokens), 0)::float8 as output_tokens, coalesce(sum(cost_usd), 0)::float8 as cost_usd, count(cost_usd)::integer as priced_calls,
                count(*) filter (where input_tokens is null)::integer as calls_without_tokens
           from model_calls where at >= $1::timestamptz and at < $2::timestamptz group by agent order by cost_usd desc`,
        [since, until],
      )).rows;
    },
    async latestGoalReading() {
      return (await q("select taken_at, goals from report_goal_readings order by taken_at desc limit 1", [])).rows[0] ?? null;
    },
    // The owner's goals and their evidence (lib/web-goals.mjs).
    async goals() {
      return (await q("select key, position, name, kind, deadline from goals order by position", [])).rows;
    },
    async goalEvidence() {
      return (await q("select goal_key, position, statement, type, produced_by, checked_by from goal_evidence order by goal_key, position", [])).rows;
    },
    // Each line of run-result evidence read from the runs (migration 064):
    // one row per declared block, with what was counted, what was left out,
    // and whether the block's test case is one the owner accepted.
    async goalEvidenceReadings() {
      return (await q(
        `select goal_key, position, measure, line_passes, line_of, bound_rounds, attempt_stage, block_id, case_sha256, declared_at, blocks_declared,
                case_accepted, attempts, passes, attempts_without_cost, cost_usd, runs_since_declared, excluded, excluded_after_outcome, met, rehearsal
           from goal_evidence_readings order by goal_key, position, declared_at`,
        [],
      )).rows;
    },
    // The newest judgment of each piece of evidence.
    async latestEvidenceJudgments() {
      return (await q(
        `select distinct on (j.goal_key, j.position) j.goal_key, j.position, j.verdict, j.note, j.judged_at, u.display_name as judged_by_name
           from evidence_judgments j join users u on u.id = j.judged_by
          order by j.goal_key, j.position, j.judged_at desc`,
        [],
      )).rows;
    },
    async addEvidenceJudgment({ goalKey, position, verdict, note = "", judgedBy }) {
      return one(await q(
        "insert into evidence_judgments (goal_key, position, verdict, note, judged_by) values ($1, $2, $3, $4, $5) returning goal_key, position, verdict, note, judged_at",
        [goalKey, Number(position), verdict, note, judgedBy],
      ));
    },
    // A gate's document PDF behind its link (lib/document-links.mjs).
    async saveDocumentPdf({ token, filename, title, pdfBase64 }) {
      await q("insert into document_pdfs (token, filename, title, pdf_base64) values ($1, $2, $3, $4) on conflict (token) do nothing", [token, filename, title, pdfBase64]);
    },
    async documentPdf(token) {
      return (await q("select filename, title, pdf_base64 from document_pdfs where token = $1", [token])).rows[0] ?? null;
    },
    // CD-063: the workflow findings found in one project, each with its
    // current state (status null: recorded without a state yet), oldest first.
    async projectFindings(projectKey) {
      return (await q(
        `select c.id, c.title, c.kind, c.status, c.disposition
           from workflow_finding_projects p join workflow_findings_current c on c.id = p.finding_id
          where p.project_key = $1 order by length(c.id), c.id`,
        [String(projectKey ?? "")],
      )).rows;
    },
    // CD-063: a finding a phase agent proposes for a project. It becomes a
    // finding only when the owner or a platform agent records it with
    // `ob findings record` (lib/commands/findings.mjs). Returns { id, seq }.
    async proposeFinding({ projectKey, title, foundIn, kind, whatHappened, caughtIn, proposedBy, forPrincipal }) {
      return one(await q(
        `insert into workflow_finding_proposals (project_key, title, found_in, kind, what_happened, caught_in, proposed_by, for_principal)
         values ($1, $2, $3, $4, $5, $6, $7, $8) returning id, seq`,
        [projectKey, title, foundIn, kind, whatHappened, caughtIn, proposedBy, forPrincipal],
      ));
    },
    // CD-063: a project's proposals that no finding records yet, oldest first.
    async openFindingProposals(projectKey) {
      return (await q(
        `select x.id, x.title, x.kind, x.found_in, x.recorded_at from workflow_finding_proposals x
          where x.project_key = $1 and not exists (select 1 from workflow_finding_projects p where p.proposal_id = x.id)
          order by x.seq`,
        [String(projectKey ?? "")],
      )).rows;
    },
    // The Decisions page's audit rows (lib/web-decisions.mjs): the actions
    // named, in the period (either end may be left open), oldest first.
    async auditOf({ orgId, actions, since = null, until = null }) {
      return (await q(
        "select action, target, detail, actor_user_id, at from audit_events where org_id = $1 and action = any($2::text[]) and ($3::timestamptz is null or at >= $3) and ($4::timestamptz is null or at < $4) order by at",
        [orgId, actions, since, until],
      )).rows;
    },
    // W1-3 (owner, 19 Dec 2026): one acted-for record (lib/acted-for.mjs),
    // written once. The table refuses any change after it.
    // W3-3: every new record carries a request trace id (lib/request-trace.mjs):
    // the one given, else the decision it follows (an effect), else the
    // run it is about, else its own id.
    async addActedFor(row) {
      return one(await q(
        `with made as (select gen_random_uuid() as id)
         insert into acted_for_records (id, kind, follows, action, org_id, project_id, project_key, subject, actor_kind, actor_user_id, agent_id, agent_key_id, channel, for_user_id,
                                        produced_step, produced_run, authority, grant_id, reason, execution, outcome, refusal_code, effect_state, request_trace_id)
         select made.id, $1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19::jsonb, $20, $21, $22,
                coalesce(nullif($23::text, ''), (select f.request_trace_id from acted_for_records f where f.id = $2::uuid),
                         (select r.request_trace_id from runs r where r.id::text = $15::text), made.id::text)
           from made
         returning id, seq, created_at, request_trace_id`,
        [row.kind, row.follows ?? null, row.action, row.orgId, row.projectId ?? null, row.projectKey ?? null, JSON.stringify(row.subject ?? {}), row.actorKind, row.actorUserId ?? null, row.agentId ?? null, row.agentKeyId ?? null, row.channel, row.forUserId,
          row.producedStep ?? null, row.producedRun ?? null, row.authority, row.grantId ?? null, row.reason ?? null, JSON.stringify(row.execution ?? {}), row.outcome, row.refusalCode ?? null, row.effectState ?? null,
          row.requestTraceId ? String(row.requestTraceId).slice(0, 200) : null],
      ));
    },
    async actedForById(id) {
      if (!/^[0-9a-f-]{36}$/i.test(String(id ?? ""))) return null;
      return one(await q("select * from acted_for_records where id = $1", [id]));
    },
    // W3-3: everything one request trace id leads to (lib/request-trace.mjs
    // requestTraceChain), read in one call. decisionIds: decisions to read
    // whatever their request trace id (one written before migration 046), with
    // their effects and the runs they started. Oldest first.
    async requestTraceRows({ requestTraceId = null, decisionIds = [] }) {
      const id = requestTraceId ? String(requestTraceId) : null;
      const ids = decisionIds.filter((value) => /^[0-9a-f-]{36}$/i.test(String(value)));
      const actedFor = (await q(
        `select * from acted_for_records
          where ($1::text is not null and request_trace_id = $1) or id = any($2::uuid[]) or follows = any($2::uuid[])
          order by seq`,
        [id, ids],
      )).rows;
      const decisions = actedFor.filter((row) => row.kind === "decision").map((row) => row.id);
      // A run is in the chain when it carries the id, or when it carries the
      // id of a decision read here written before migration 046 (W1-5 gave a
      // revision its decision's record id).
      const keys = [...new Set([...(id ? [id] : []), ...ids.map(String)])];
      const runs = (await q(
        `select r.*, coalesce(s.error, d.error, '') as error from runs r
           left join step_runs s on r.legacy_table = 'step_runs' and s.id = r.legacy_id
           left join design_runs d on r.legacy_table = 'design_runs' and d.id = r.legacy_id
          where r.request_trace_id = any($1::text[]) order by r.started_at, r.id`,
        [keys],
      )).rows;
      const runIds = runs.map((run) => run.id);
      const startedNext = (await q(
        "select * from runs where request_trace_id = any($1::text[]) and not (request_trace_id = any($2::text[])) order by started_at, id",
        [decisions.map(String), keys],
      )).rows;
      const startedByDecision = id && /^[0-9a-f-]{36}$/i.test(id) ? one(await q("select * from acted_for_records where id = $1::uuid", [id])) : null;
      return {
        actedFor,
        runs,
        startedNext,
        startedByDecision,
        gateCards: (await q("select * from gate_cards where request_trace_id = any($1::text[]) or run_id = any($2::uuid[]) order by posted_at", [keys, runIds])).rows,
        obligations: decisions.length
          ? (await q("select * from obligations where subject->>'actedFor' = any($1::text[]) order by created_at", [decisions.map(String)])).rows
          : [],
        events: (await q("select * from run_events where request_trace_id = any($1::text[]) or run_id = any($2::uuid[]) order by at, id limit 20000", [keys, runIds])).rows,
        modelCalls: (await q("select agent, status, input_tokens, cost_usd, at, run_id, request_trace_id from model_calls where request_trace_id = any($1::text[]) or run_id = any($2::uuid[]) order by at limit 20000", [keys, runIds])).rows,
      };
    },
    // An organisation's acted-for records, newest first: at most limit, those
    // before the cursor seq when given, of one project when named.
    async actedForOf({ orgId, projectKey = null, before = null, limit = 50 }) {
      return (await q(
        `select * from acted_for_records where org_id = $1 and ($2::text is null or project_key = $2) and ($3::bigint is null or seq < $3) order by seq desc limit $4`,
        [orgId, projectKey, before, limit],
      )).rows;
    },
    // W2-1: the gate decisions of one step of a project that took effect,
    // oldest first: approvals, rejections and Requests for revision, by a
    // person or a delegate agent (lib/send-back.mjs counts the send-backs).
    async stepDecisionsOf({ orgId, projectId, step }) {
      return (await q(
        `select id, seq, action, subject, created_at from acted_for_records
          where org_id = $1 and project_id = $2 and kind = 'decision' and outcome = 'allowed'
            and action in ('phase.approve', 'phase.reject', 'phase.request_revision') and subject->>'step' = $3
          order by seq`,
        [orgId, projectId, String(step ?? "")],
      )).rows;
    },
    // --- obligations (W1-4, lib/obligations.mjs; migration 040) -------------
    // Opens one obligation with its first event, in one statement. A key the
    // organisation already has is not opened again: the existing row comes back.
    async addObligation(row) {
      const made = one(await q(
        `with made as (
           insert into obligations (key, org_id, project_id, project_key, kind, subject, step, claimant, discharger_kind, due_at, blocks_gate)
           values ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10, $11)
           on conflict (org_id, key) do nothing
           returning *),
         opened as (
           insert into obligation_events (obligation_id, state, by_ref, evidence)
           select id, 'open', claimant, '{}'::jsonb from made returning id)
         select made.*, true as created from made`,
        [row.key, row.orgId, row.projectId ?? null, row.projectKey ?? null, row.kind, JSON.stringify(row.subject ?? {}), row.step ?? null, row.claimant, row.dischargerKind, row.dueAt ?? null, row.blocksGate === true],
      ));
      if (made) return made;
      return { ...one(await q("select * from obligations where org_id = $1 and key = $2", [row.orgId, row.key])), created: false };
    },
    async obligationByKey(orgId, key) {
      return one(await q("select * from obligations where org_id = $1 and key = $2", [orgId, key]));
    },
    // One state change: an event appended; the database projects it onto
    // obligations.state and refuses a step the state cannot take.
    async addObligationEvent({ obligationId, state, by, evidence = {}, note = null }) {
      await q("insert into obligation_events (obligation_id, state, by_ref, evidence, note) values ($1, $2, $3, $4::jsonb, $5)", [obligationId, state, by, JSON.stringify(evidence ?? {}), note]);
      return one(await q("select * from obligations where id = $1", [obligationId]));
    },
    async obligationEvents(obligationId) {
      return (await q("select * from obligation_events where obligation_id = $1 order by seq", [obligationId])).rows;
    },
    // A project's open obligations that block a gate.
    async openBlockingObligations({ orgId, projectId }) {
      return (await q("select * from obligations where org_id = $1 and project_id = $2 and state = 'open' and blocks_gate order by seq", [orgId, projectId])).rows;
    },
    // A project's open obligations whose key starts with prefix.
    async openObligationsWithPrefix({ orgId, projectId, prefix }) {
      return (await q("select * from obligations where org_id = $1 and project_id = $2 and state = 'open' and left(key, length($3)) = $3 order by seq", [orgId, projectId, prefix])).rows;
    },
    // Open obligations past their due time, every organisation (the sweep).
    async overdueObligations(now, { limit = 200 } = {}) {
      return (await q("select * from obligations where state = 'open' and due_at is not null and due_at < $1 order by due_at limit $2", [new Date(now).toISOString(), limit])).rows;
    },
    async obligationsOf({ orgId, projectId = null, state = null, limit = 200 }) {
      return (await q("select * from obligations where org_id = $1 and ($2::uuid is null or project_id = $2) and ($3::text is null or state = $3) order by seq desc limit $4", [orgId, projectId, state, limit])).rows;
    },
    async auditTrail(orgId, { limit = 50 } = {}) {
      return (await q("select action, target, detail, actor_user_id, at from audit_events where org_id is not distinct from $1 order by at desc limit $2", [orgId, limit])).rows;
    },
  };
}
