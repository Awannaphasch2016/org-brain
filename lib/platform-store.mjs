// Reads and writes of the platform's data (lib/platform-schema.mjs). Every
// read that concerns an organisation takes the organisation's id: nothing
// here looks a membership, a role, a project, or a knowledge source up by the
// person alone, so being in two organisations never mixes them.
//
// db: { query(text, params) -> { rows } } (lib/platform-db.mjs).

function one(result) {
  return result.rows[0] ?? null;
}

export function platformStore(db) {
  const q = (text, params = []) => db.query(text, params);
  return {
    // --- people -----------------------------------------------------------
    // The person behind an identity of a provider: a Slack user in one
    // workspace, a GitHub login. null for someone the platform does not know.
    async userByIdentity({ provider, tenant = "", externalId }) {
      return one(await q(
        "select u.id, u.display_name from external_identities e join users u on u.id = e.user_id where e.provider = $1 and e.tenant = $2 and e.external_id = $3",
        [provider, tenant ?? "", String(externalId ?? "")],
      ));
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
    async organizationForPlace({ kind, workspaceId = "", channelId = "" }) {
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
      return one(await q("select id, status from memberships where org_id = $1 and user_id = $2", [orgId, userId]));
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
        `select m.user_id, e.external_id from memberships m join external_identities e on e.user_id = m.user_id
          where m.org_id = $1 and m.status = 'active' and e.provider = $2 and e.tenant = $3 order by e.external_id`,
        [orgId, provider, tenant ?? ""],
      )).rows;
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

    // --- projects ---------------------------------------------------------
    async projectByKey(orgId, key) {
      return one(await q("select id, org_id, key, workflow_definition, repository, status from projects where org_id = $1 and key = $2", [orgId, key]));
    },
    // Every project with this key, whatever its organisation: for code that
    // must refuse an ambiguous key rather than pick one.
    async projectsByKey(key) {
      return (await q("select id, org_id, key, workflow_definition, repository, status from projects where key = $1 order by created_at", [key])).rows;
    },
    async projectsOf(orgId) {
      return (await q("select id, org_id, key, workflow_definition, repository, status from projects where org_id = $1 order by key", [orgId])).rows;
    },
    async createProject({ orgId, key, workflowDefinition, repository }) {
      return one(await q(
        "insert into projects (org_id, key, workflow_definition, repository) values ($1, $2, $3, $4) on conflict (org_id, key) do nothing returning id, org_id, key, workflow_definition, repository, status",
        [orgId, key, workflowDefinition, repository],
      )) ?? one(await q("select id, org_id, key, workflow_definition, repository, status from projects where org_id = $1 and key = $2", [orgId, key]));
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
    async recordRetrieval({ orgId, projectId = null, sourceId, documentId, revision = null }) {
      await q("insert into knowledge_retrievals (org_id, project_id, source_id, document_id, revision) values ($1, $2, $3, $4, $5)", [orgId, projectId, sourceId, documentId, revision]);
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

    // --- audit ------------------------------------------------------------
    async audit({ orgId = null, actorUserId = null, action, target = "", detail = "" }) {
      await q("insert into audit_events (org_id, actor_user_id, action, target, detail) values ($1, $2, $3, $4, $5)", [orgId, actorUserId, action, String(target), String(detail)]);
    },
    async auditTrail(orgId, { limit = 50 } = {}) {
      return (await q("select action, target, detail, actor_user_id, at from audit_events where org_id is not distinct from $1 order by at desc limit $2", [orgId, limit])).rows;
    },
  };
}
