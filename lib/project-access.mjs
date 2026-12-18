// CD-045 (owner, 2026-12-05): a project's members, the approvers of each of
// its phases, and an organisation's approval rules switch: what is read and
// what is changed, apart from any channel. Each change checks what it needs,
// writes one thing, and is recorded in the audit trail. Who may make a
// change is asked before, by the caller (lib/authorize.mjs:
// "project.manage_access", "org.manage_approval_rules").
import { cleanDefinition, definitionOf, ineligibility, isJobRole, JOB_ROLE_KEYS, jobRoleTitle } from "./job-roles.mjs";
import { stepTitle } from "./phases.mjs";
import { approvableStages } from "./workflows.mjs";
import { personIdOf, userForPerson } from "./people.mjs";
import { assertMayChangeApprovers, assertMaySwitchRules } from "./owner-guard.mjs";

const AUDIT = Object.freeze({ member: "project.member", approvers: "project.approvers", rules: "organisation.approval-rules", role: "member.role", definition: "organisation.role-definition", admin: "member.admin" });

function sameOrder(stages, phase) {
  const at = stages.indexOf(phase);
  return at < 0 ? stages.length : at;
}

// Everything the access card shows for one project in one place.
//   members     [{ userId, slackId, name, starter, role }]   role: pm, sa, ae, dev or null (plan #347)
//   candidates  organisation members who are not on the project: [{ userId, slackId }]
//   stages      [{ stage, title, approvers: [slackId], userIds, rule, stopped: [slackId] }] in the workflow's order.
//               approvers: the named people whose role is eligible for the step; stopped: named, but their role no longer is
//   definitions the role definitions the organisation changed
//   rules       "on" | "off"
export async function accessView(store, { place, projectKey }) {
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  const project = await store.projectByKey(organization.id, projectKey);
  if (!project) throw new Error(`project ${projectKey} is not recorded for ${organization.name}`);
  // Org brain #449: people with no Slack id here are named by web id.
  const tenant = place.kind === "slack" ? place.workspaceId ?? "" : "-"; // no Slack workspace: everyone by web id
  const id = (row) => personIdOf(organization.id, row);
  const members = (await store.projectMembers({ orgId: organization.id, projectId: project.id, provider: "slack", tenant })).map((row) => ({ userId: row.user_id, slackId: id(row), name: row.display_name, starter: row.user_id === project.created_by, role: row.job_role ?? null }));
  const onProject = new Set(members.map((member) => member.userId));
  const candidates = (await store.activeMembers(organization.id, { tenant })).filter((row) => !onProject.has(row.user_id)).map((row) => ({ userId: row.user_id, slackId: id(row) }));
  const named = (await store.phaseApprovers({ projectId: project.id, provider: "slack", tenant })).map((row) => ({ ...row, external_id: id(row) }));
  const rules = await store.phaseRules(project.id);
  const order = approvableStages(project.workflow_definition);
  const definitions = await store.roleDefinitions(organization.id);
  const stages = order.map((stage) => {
    const all = named.filter((row) => row.phase === stage);
    const rows = all.filter((row) => !ineligibility(definitions, row.job_role, stage));
    const stopped = all.filter((row) => ineligibility(definitions, row.job_role, stage)).map((row) => row.external_id).filter(Boolean);
    return { stage, title: stepTitle({ stage }), approvers: rows.map((row) => row.external_id).filter(Boolean), userIds: rows.map((row) => row.user_id), rule: rows.length > 1 ? rules[stage] ?? "any" : "any", stopped };
  });
  return { organization, project, members, candidates, stages, definitions, rules: (await store.approvalRules(organization.id)).state, order: (stage) => sameOrder(order, stage) };
}

async function personIn(store, { organization, place, slackId }) {
  const user = await userForPerson(store, { organization, place, personId: slackId });
  const membership = user ? await store.membership(organization.id, user.id) : null;
  if (!membership || membership.status !== "active") {
    throw new Error(`<@${slackId}> is not a member of ${organization.name}. An organisation admin adds them first with \`add member\`, then they can be chosen here`);
  }
  return user;
}

// Puts a member of the organisation on the project.
export async function addProjectMember(store, { place, projectKey, slackId, actorUserId = null }) {
  const view = await accessView(store, { place, projectKey });
  const user = await personIn(store, { organization: view.organization, place, slackId });
  if (view.members.some((member) => member.userId === user.id)) throw new Error(`<@${slackId}> is already a member of ${projectKey}`);
  await store.assignRole({ userId: user.id, role: "project_member", orgId: view.organization.id, projectId: view.project.id });
  await store.audit({ orgId: view.organization.id, actorUserId, action: AUDIT.member, target: projectKey, detail: `added ${slackId}` });
  return accessView(store, { place, projectKey });
}

// Takes a person off the project. Someone who is the only approver of a
// phase stays until another approver is named for it; where they are one of
// several, they stop being an approver.
export async function removeProjectMember(store, { place, projectKey, slackId, actorUserId = null }) {
  const view = await accessView(store, { place, projectKey });
  const member = view.members.find((entry) => entry.slackId === slackId);
  if (!member) throw new Error(`<@${slackId}> is not a member of ${projectKey}`);
  const alone = view.stages.filter((stage) => stage.userIds.length === 1 && stage.userIds[0] === member.userId);
  if (alone.length > 0) {
    throw new Error(`<@${slackId}> is the only approver of ${alone.map((stage) => stage.title).join(", ")}. Name another approver there first`);
  }
  const approving = view.stages.filter((entry) => entry.userIds.includes(member.userId));
  if (approving.length > 0) await assertMayChangeApprovers(store, { projectKey, actorUserId });
  for (const stage of approving) {
    const rest = stage.userIds.filter((id) => id !== member.userId);
    await store.setPhaseApprovers({ orgId: view.organization.id, projectId: view.project.id, phase: stage.stage, userIds: rest, rule: rest.length > 1 ? stage.rule : "any" });
  }
  await store.removeRole({ userId: member.userId, role: "project_member", orgId: view.organization.id, projectId: view.project.id });
  await store.audit({ orgId: view.organization.id, actorUserId, action: AUDIT.member, target: projectKey, detail: `removed ${slackId}` });
  return accessView(store, { place, projectKey });
}

// Names the approvers of one phase, replacing the earlier ones. They must be
// members of the project, and there must be at least one.
export async function nameApprovers(store, { place, projectKey, stage, slackIds, rule = "any", actorUserId = null }) {
  const view = await accessView(store, { place, projectKey });
  const target = view.stages.find((entry) => entry.stage === stage);
  if (!target) throw new Error(`${projectKey} has no phase "${stage}" to approve`);
  const chosen = [...new Set(slackIds ?? [])];
  if (chosen.length === 0) throw new Error(`name at least one approver for ${target.title}: a phase cannot be left without one`);
  const users = chosen.map((slackId) => {
    const member = view.members.find((entry) => entry.slackId === slackId);
    if (!member) throw new Error(`<@${slackId}> is not a member of ${projectKey}. Add them to the project first`);
    // Plan #347: the role is the limit of what a person can be allowed.
    const why = ineligibility(view.definitions, member.role, stage);
    if (why === "no-role") throw new Error(`<@${slackId}> has no role in ${view.organization.name} yet. An organization admin gives them one first`);
    if (why === "pm-only") throw new Error(`only the PM can approve ${target.title}, and <@${slackId}> is ${jobRoleTitle(member.role)}`);
    if (why) throw new Error(`<@${slackId}> is ${jobRoleTitle(member.role)}, and that role is not eligible to approve ${target.title}`);
    return member.userId;
  });
  const applied = users.length > 1 && rule === "all" ? "all" : "any";
  await assertMayChangeApprovers(store, { projectKey, actorUserId });
  await store.setPhaseApprovers({ orgId: view.organization.id, projectId: view.project.id, phase: stage, userIds: users, rule: applied });
  await store.audit({ orgId: view.organization.id, actorUserId, action: AUDIT.approvers, target: projectKey, detail: `${stage}: ${chosen.join(", ")}${users.length > 1 ? ` (${applied})` : ""}` });
  return accessView(store, { place, projectKey });
}

// An organisation's approval rules as the switch card shows them.
export async function rulesView(store, { place }) {
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  const rules = await store.approvalRules(organization.id);
  const setBy = rules.set_by ? (await store.identitiesOf(rules.set_by, { provider: place.kind, tenant: place.workspaceId ?? "" }))[0] ?? null : null;
  return { organization, state: rules.state, setAt: rules.set_at, setBy, projects: (await store.projectsOf(organization.id)).length };
}

// Switches an organisation's approval rules off or on. Nothing that was
// named is changed.
export async function switchApprovalRules(store, { place, state, actorUserId = null }) {
  const before = await rulesView(store, { place });
  const next = state === "off" ? "off" : "on";
  if (before.state === next) return { ...before, changed: false };
  await assertMaySwitchRules(store, { state: next, actorUserId });
  await store.setApprovalRules({ orgId: before.organization.id, state: next, userId: actorUserId });
  await store.audit({ orgId: before.organization.id, actorUserId, action: AUDIT.rules, target: before.organization.key, detail: next });
  return { ...(await rulesView(store, { place })), changed: true };
}

// --- roles (plan #347) -------------------------------------------------------

// An organisation's members with their roles, and its role definitions.
//   members      [{ userId, slackId, role, admin }]
//   definitions  [{ role, title, stages, actions, changed }] for PM, SA, AE and Dev
export async function rolesOverview(store, { place }) {
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  const changed = await store.roleDefinitions(organization.id);
  const members = [];
  for (const row of await store.membersWithIdentity(organization.id, { provider: place.kind, tenant: place.workspaceId ?? "" })) {
    const held = (await store.rolesOf(row.user_id, { orgId: organization.id })).organization;
    members.push({ userId: row.user_id, slackId: row.external_id, role: row.job_role ?? null, admin: held.includes("org_admin") });
  }
  const definitions = JOB_ROLE_KEYS.map((role) => ({ ...definitionOf(changed, role), title: jobRoleTitle(role), changed: Object.hasOwn(changed, role) }));
  return { organization, members, definitions };
}

// Gives a member of the organisation their role, or changes it. It grants
// nothing on any project: what the person was allowed there, and their new
// role is not eligible for, stops counting at once (the check reads the role).
export async function setMemberRole(store, { place, slackId, role, actorUserId = null }) {
  if (!isJobRole(role)) throw new Error(`"${role}" is not a role. The roles are: ${JOB_ROLE_KEYS.map(jobRoleTitle).join(", ")}`);
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  const user = await personIn(store, { organization, place, slackId });
  const before = await store.jobRole(organization.id, user.id);
  if (before === role) return { organization, role, before, changed: false };
  await store.setJobRole({ orgId: organization.id, userId: user.id, role });
  await store.audit({ orgId: organization.id, actorUserId, action: AUDIT.role, target: slackId, detail: `${before ?? "none"} -> ${role}` });
  return { organization, role, before, changed: true };
}

// Changes what a role is eligible for in the organisation: the steps it can
// be allowed to approve and the actions it can take. A step only the PM can
// approve is never kept for another role.
export async function defineRole(store, { place, role, stages, actions, actorUserId = null }) {
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  const definition = cleanDefinition(role, { stages, actions });
  await store.setRoleDefinition({ orgId: organization.id, role, stages: definition.stages, actions: definition.actions, userId: actorUserId });
  await store.audit({ orgId: organization.id, actorUserId, action: AUDIT.definition, target: role, detail: `steps: ${definition.stages.join(", ") || "none"}; actions: ${definition.actions.join(", ") || "none"}` });
  return { organization, definition: { ...definition, title: jobRoleTitle(role), changed: true } };
}

// Makes a member an organisation admin, or ends that. The last admin of an
// organisation stays one.
export async function setMemberAdmin(store, { place, slackId, admin, actorUserId = null }) {
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  const user = await personIn(store, { organization, place, slackId });
  const held = (await store.rolesOf(user.id, { orgId: organization.id })).organization.includes("org_admin");
  if (held === Boolean(admin)) return { organization, admin: held, changed: false };
  if (!admin && (await store.adminCount(organization.id)) <= 1) throw new Error(`<@${slackId}> is the only admin of ${organization.name}. Make someone else an admin first`);
  if (admin) await store.assignRole({ userId: user.id, role: "org_admin", orgId: organization.id });
  else {
    await store.removeRole({ userId: user.id, role: "org_admin", orgId: organization.id });
    // Someone who was only an admin stays a member.
    await store.assignRole({ userId: user.id, role: "org_member", orgId: organization.id });
  }
  await store.audit({ orgId: organization.id, actorUserId, action: AUDIT.admin, target: slackId, detail: admin ? "made admin" : "no longer admin" });
  return { organization, admin: Boolean(admin), changed: true };
}
