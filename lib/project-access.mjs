// CD-045 (owner, 2026-12-05): a project's members, the approvers of each of
// its phases, and an organisation's approval rules switch: what is read and
// what is changed, apart from any channel. Each change checks what it needs,
// writes one thing, and is recorded in the audit trail. Who may make a
// change is asked before, by the caller (lib/authorize.mjs:
// "project.manage_access", "org.manage_approval_rules").
import { stepTitle } from "./phases.mjs";
import { approvableStages } from "./workflows.mjs";

const AUDIT = Object.freeze({ member: "project.member", approvers: "project.approvers", rules: "organisation.approval-rules" });

function sameOrder(stages, phase) {
  const at = stages.indexOf(phase);
  return at < 0 ? stages.length : at;
}

// Everything the access card shows for one project in one place.
//   members     [{ userId, slackId, name, starter }]
//   candidates  organisation members who are not on the project: [{ userId, slackId }]
//   stages      [{ stage, title, approvers: [slackId], userIds, rule }] in the workflow's order
//   rules       "on" | "off"
export async function accessView(store, { place, projectKey }) {
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  const project = await store.projectByKey(organization.id, projectKey);
  if (!project) throw new Error(`project ${projectKey} is not recorded for ${organization.name}`);
  const tenant = place.workspaceId ?? "";
  const members = (await store.projectMembers({ orgId: organization.id, projectId: project.id, provider: place.kind, tenant })).map((row) => ({ userId: row.user_id, slackId: row.external_id ?? null, name: row.display_name, starter: row.user_id === project.created_by }));
  const onProject = new Set(members.map((member) => member.userId));
  const candidates = (await store.membersWithIdentity(organization.id, { provider: place.kind, tenant })).filter((row) => !onProject.has(row.user_id)).map((row) => ({ userId: row.user_id, slackId: row.external_id }));
  const named = await store.phaseApprovers({ projectId: project.id, provider: place.kind, tenant });
  const rules = await store.phaseRules(project.id);
  const order = approvableStages(project.workflow_definition);
  const stages = order.map((stage) => {
    const rows = named.filter((row) => row.phase === stage);
    return { stage, title: stepTitle({ stage }), approvers: rows.map((row) => row.external_id).filter(Boolean), userIds: rows.map((row) => row.user_id), rule: rows.length > 1 ? rules[stage] ?? "any" : "any" };
  });
  return { organization, project, members, candidates, stages, rules: (await store.approvalRules(organization.id)).state, order: (stage) => sameOrder(order, stage) };
}

async function personIn(store, { organization, place, slackId }) {
  const user = await store.userByIdentity({ provider: place.kind, tenant: place.workspaceId ?? "", externalId: slackId });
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
  for (const stage of view.stages.filter((entry) => entry.userIds.includes(member.userId))) {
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
    return member.userId;
  });
  const applied = users.length > 1 && rule === "all" ? "all" : "any";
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
  await store.setApprovalRules({ orgId: before.organization.id, state: next, userId: actorUserId });
  await store.audit({ orgId: before.organization.id, actorUserId, action: AUDIT.rules, target: before.organization.key, detail: next });
  return { ...(await rulesView(store, { place })), changed: true };
}
