// CD-042: the few things an admin does by mentioning the app with a command
// (lib/slack-install.mjs parseAdminCommand). Each asks the permission check
// first (lib/authorize.mjs), does one thing, records it, and answers in one
// message. Nothing here starts an agent.
import { mintInstallationToken } from "./github-app.mjs";
import { readOnlyDrive, serviceAccountFrom } from "./google-drive.mjs";
import { isJobRole, JOB_ROLE_KEYS, jobRoleTitle, ROLE_ACTIONS } from "./job-roles.mjs";
import { stepTitle } from "./phases.mjs";
import { rolesOverview, setMemberRole } from "./project-access.mjs";
import { addMember, approveInstallation, connectionAdvice, connectionCheck, connectionReport, removeMember, slackApi } from "./slack-install.mjs";

// The checks behind "check connections", against the real services.
export function liveChecks({ env = process.env, slackToken, fetchImpl = fetch }) {
  return {
    async slack() {
      const token = await slackToken();
      if (!token) throw new Error("this workspace has no token");
      const who = await slackApi(token, fetchImpl)("auth.test");
      return `answers as ${who.user ?? "the app"} in ${who.team ?? "this workspace"}`;
    },
    async github(connection) {
      if (!env.GITHUB_APP_ID || !env.GITHUB_APP_PRIVATE_KEY) throw new Error("the platform's GitHub App is not set up");
      if (!connection.installation_ref) throw new Error("no installation is recorded");
      const made = await mintInstallationToken({ appId: env.GITHUB_APP_ID, privateKey: env.GITHUB_APP_PRIVATE_KEY, installationId: String(connection.installation_ref), fetchImpl });
      return `the platform's GitHub App (${made.botLogin}) can work there`;
    },
    async knowledge(source) {
      const listed = await readOnlyDrive(serviceAccountFrom(env, source.credential_ref), { fetchImpl }).tree(source.address);
      return `${listed.documents.length} document${listed.documents.length === 1 ? "" : "s"} can be read`;
    },
  };
}

// What the audit trail calls each event here.
const AUDIT = Object.freeze({ add: "member.add", remove: "member.remove" });

// Plan #347: what Organization settings does to the people of an
// organisation and reads of its connections. Who may do it is asked before,
// by the caller (lib/authorize.mjs: "org.manage_members", "org.manage_roles",
// "org.manage_integrations").

// Adds a Slack user of the place's workspace to its organisation, with a role.
export async function addPerson(store, { place, slackId, role, actorUserId = null, nameOf = null }) {
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  // Checked first, so nobody is added without the role that was meant.
  if (!isJobRole(role)) throw new Error(`"${role}" is not a role. The roles are: ${JOB_ROLE_KEYS.map(jobRoleTitle).join(", ")}`);
  await addMember(store, { organization, workspaceId: place.workspaceId, slackUserId: slackId, role: "org_member", nameOf });
  await store.audit({ orgId: organization.id, actorUserId, action: AUDIT.add, target: slackId, detail: "org_member" });
  const done = await setMemberRole(store, { place, slackId, role, actorUserId });
  return { organization, role: done.role };
}

// Ends a person's membership. The last admin of an organisation stays.
export async function removePerson(store, { place, slackId, actorUserId = null }) {
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  await removeMember(store, { organization, workspaceId: place.workspaceId, slackUserId: slackId });
  await store.audit({ orgId: organization.id, actorUserId, action: AUDIT.remove, target: slackId });
  return { organization };
}

// The organisation's connections, each with whether it answers now and, when
// it does not, what usually causes that.
export async function organizationConnections(store, { place, checks }) {
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  const lines = (await connectionCheck({ store, organization, checks })).map((line) => ({ ...line, advice: connectionAdvice(line) }));
  return { organization, lines };
}

// Returns the text to answer with. place: { kind, workspaceId, channelId };
// identity: { provider, tenant, externalId } of the person who asked.
export async function runAdminCommand(command, { store, authorize, place, identity, key = null, checks, api = slackApi, fetchImpl = fetch, nameOf = null }) {
  try {
    if (command.kind === "approve-workspace" || command.kind === "pending-workspaces") {
      const decided = await authorize({ identity, action: "platform.approve_installation" });
      if (!decided.allowed) return "Only a platform owner can approve a workspace. Nothing was changed.";
      if (command.kind === "pending-workspaces") {
        const pending = await store.pendingSlackInstallations();
        if (pending.length === 0) return "No workspace is waiting for approval.";
        return ["Workspaces waiting for approval:", ...pending.map((row) => `• *${row.workspace_name || row.workspace_id}* (\`${row.workspace_id}\`), installed by \`${row.installed_by || "unknown"}\``), "Approve one with: `approve workspace <id> for <organisation>`."].join("\n");
      }
      if (!key) return "The platform's encryption key is not set, so a workspace's token cannot be read. Nothing was changed.";
      const done = await approveInstallation({ store, key, workspaceId: command.workspaceId, organizationKey: command.organizationKey, actorUserId: decided.user.id, api, fetchImpl });
      return [
        `Workspace \`${done.workspaceId}\` is approved for *${done.organization.name}*.`,
        `The app created the channel #${done.channel.name} there, connected it to ${done.organization.name}, and posted the setup guide.`,
        done.admin ? `The person who installed the app (\`${done.admin}\`) is now an admin of ${done.organization.name}.` : "Nobody was made an admin: Slack did not say who installed the app.",
      ].join("\n");
    }

    if (command.kind === "add-member" || command.kind === "remove-member") {
      const decided = await authorize({ place, identity, action: "org.manage_members" });
      if (!decided.allowed) return "Only an organisation admin can add or remove people here. Nothing was changed.";
      const target = { organization: decided.org, workspaceId: place.workspaceId, slackUserId: command.slackUserId };
      if (command.kind === "add-member") {
        await addMember(store, { ...target, role: command.role, nameOf });
        await store.audit({ orgId: decided.org.id, actorUserId: decided.user.id, action: AUDIT.add, target: command.slackUserId, detail: command.role });
        const what = { org_admin: "an admin", org_member: "a member" }[command.role];
        // "add pm": added as a member, with the PM role.
        if (command.jobRole) await setMemberRole(store, { place, slackId: command.slackUserId, role: command.jobRole, actorUserId: decided.user.id });
        const next = command.jobRole
          ? ` Their role is ${jobRoleTitle(command.jobRole)}.`
          : command.role === "org_admin" ? "" : ` Give them a role with \`set role <@${command.slackUserId}> pm\` (or ${JOB_ROLE_KEYS.filter((key) => key !== "pm").join(", ")}): without one they cannot be allowed to approve anything.`;
        return `<@${command.slackUserId}> is now ${what} of ${decided.org.name}.${next}`;
      }
      await removeMember(store, target);
      await store.audit({ orgId: decided.org.id, actorUserId: decided.user.id, action: AUDIT.remove, target: command.slackUserId });
      return `<@${command.slackUserId}> is no longer a member of ${decided.org.name}.`;
    }

    // Plan #347: a member's role, and what the roles are eligible for.
    if (command.kind === "set-role") {
      const decided = await authorize({ place, identity, action: "org.manage_roles" });
      if (!decided.allowed) return "Only an organization admin can change a member's role. Nothing was changed.";
      const done = await setMemberRole(store, { place, slackId: command.slackUserId, role: command.jobRole, actorUserId: decided.user.id });
      if (!done.changed) return `<@${command.slackUserId}> is already ${jobRoleTitle(done.role)} in ${done.organization.name}. Nothing was changed.`;
      return [
        `<@${command.slackUserId}> is now ${jobRoleTitle(done.role)} in ${done.organization.name}${done.before ? ` (was ${jobRoleTitle(done.before)})` : ""}.`,
        "Nothing is granted by this. On each project, whoever edits its approvals decides which steps they may approve. Anything allowed before that the new role is not eligible for stops at once.",
      ].join("\n");
    }
    if (command.kind === "roles") {
      const decided = await authorize.member({ place, identity });
      if (!decided.allowed) return "Only a member of this organization can see its roles.";
      const view = await rolesOverview(store, { place });
      const people = view.members.map((member) => `• <@${member.slackId}> · ${jobRoleTitle(member.role) ?? "no role yet"}${member.admin ? " · organization admin" : ""}`);
      const roles = view.definitions.map((definition) => {
        const actions = definition.actions.map((action) => ROLE_ACTIONS[action]).filter(Boolean);
        return `• *${definition.title}* can be allowed to approve: ${definition.stages.map((stage) => stepTitle({ stage })).join(", ") || "nothing"}.${actions.length ? ` Can also: ${actions.join("; ")}.` : ""}`;
      });
      return [`*Roles in ${view.organization.name}*`, ...people, "", "*What each role is eligible for*", ...roles, "", "A role is the limit. On each project, a person approves only the steps allowed for them there."].join("\n");
    }

    if (command.kind === "check-connections") {
      const decided = await authorize({ place, identity, action: "org.manage_integrations" });
      if (!decided.allowed) return "Only an organisation admin can check the connections here.";
      return connectionReport(decided.org, await connectionCheck({ store, organization: decided.org, checks }));
    }
    return "That command is not known.";
  } catch (error) {
    return `That did not work: ${error instanceof Error ? error.message : "it failed"}. Nothing else was changed.`;
  }
}
