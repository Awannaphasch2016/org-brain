// CD-045 (owner, 2026-12-05): a project's members and the approvers of each
// of its phases: what is read and what is changed, apart from any channel.
// Each change checks what it needs, writes one thing, and is recorded in the
// audit trail. Who may make a change is asked before, by the caller
// (lib/authorize.mjs: "project.manage_access").
//
// CD-049 (owner, 19 Dec 2026): one authorisation model, no operating modes. A gate is
// decided only by the people named for that step of that project (or their
// delegate agents). The way through an absent approver is to replace the
// approvers of that one step (checkStepChange, recordStepChange): never while the step's card
// waits for a decision, never without a known person making the change, and
// the people taken off are told in the project's thread.
// CD-050 (owner, 19 Dec 2026): an organisation admin may replace them while
// the card waits, with a written reason (web only: Settings → Approvals).
// The card then goes to the new approvers; whoever decides is read at the
// decision, and only current approvers' approvals count (lib/slack-gate.mjs).
import { cleanDefinition, definitionOf, ineligibility, isJobRole, JOB_ROLE_KEYS, jobRoleTitle } from "./job-roles.mjs";
import { stepTitle } from "./phases.mjs";
import { approvableStages } from "./workflows.mjs";
import { personIdOf, userForPerson } from "./people.mjs";

const AUDIT = Object.freeze({ member: "project.member", approvers: "project.approvers", role: "member.role", definition: "organisation.role-definition", admin: "member.admin" });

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
  return { organization, project, members, candidates, stages, definitions, order: (stage) => sameOrder(order, stage) };
}

// --- changing who approves a step (CD-049, owner, 19 Dec 2026) --------------

// The open card of one step of one project, or null.
export async function openCardOf(store, { organization, project, stage }) {
  return store.openGateCardOfStep({ orgId: organization.id, projectId: project.id, projectKey: project.key, stage });
}

// What is said when a step's approvers can't change because its card waits.
// CD-050: an organisation admin can still replace them, with a written
// reason, on the web; Slack has no place for the reason, so Slack points
// there. on: "slack" or "web".
export function waitingCardText({ project, stage, title = null, on = "slack" }) {
  const hint = on === "web" ? "An organisation admin can still replace them, with a written reason" : "An organisation admin can replace them on the web, in Settings → Approvals, with a written reason";
  return `${title ?? stepTitle({ stage })} of ${project.key} has a card waiting for a decision, so its approvers can't change until that card is decided or replaced. Nothing was changed. ${hint}`;
}

// Why the approvers of one step of one project cannot change now, or null:
// its card is waiting for a decision. Changing them would change who may
// decide a card already in front of people.
export async function openCardRefusal(store, { organization, project, stage, title = null, on = "slack" }) {
  const open = await openCardOf(store, { organization, project, stage });
  if (!open) return null;
  return waitingCardText({ project, stage, title, on });
}

// CD-050: the reason an organisation admin gives for replacing the approvers
// of a step whose card waits. Trimmed; at most REASON_MAX characters.
//   { reason } (null when none was given) or { error: "invalid" | "too_long" }
export const REASON_MAX = 500;
export function reasonOf(value) {
  if (value === undefined || value === null) return { reason: null };
  if (typeof value !== "string") return { error: "invalid" };
  const reason = value.trim();
  if (reason.length > REASON_MAX) return { error: "too_long" };
  return { reason: reason || null };
}

// Fails closed: a change of approvers is made by a known person.
export function requireActor(actorUserId) {
  if (!actorUserId) throw new Error("nobody known is making this change, so it is refused. Nothing was changed");
}

// Before writing: refused with no actor, or while any of the steps has an
// open card. stages: [{ stage, title }].
export async function checkStepChange(store, { organization, project, stages, actorUserId }) {
  requireActor(actorUserId);
  for (const { stage, title } of stages) {
    const why = await openCardRefusal(store, { organization, project, stage, title });
    if (why) throw new Error(why);
  }
}

// Sorted, so the audit text does not depend on the order the database returns rows.
const listOf = (ids) => (ids.length ? [...ids].sort().join(", ") : "nobody");
// A Slack id is mentioned, so Slack tells the person; anyone else (a web id)
// by their name.
const mentionOf = (names) => (id) => (/^[UW][A-Z0-9]+$/.test(String(id)) ? `<@${id}>` : names[id] ?? String(id));
// { id in this place: name } of a view's people.
export const namesOf = (view) => Object.fromEntries(view.members.filter((member) => member.slackId).map((member) => [member.slackId, member.name]));

// After writing one step: the audit row (project.approvers: who, which
// project and step, before and after), and a notice in the project's thread
// for the people taken off it. The notice is a run record entry, the record
// the web shows as the project's conversation: kind "reply" from karant.ai,
// structured.type "approvers_changed". It names no step of the run (the step
// is under "phase", not "stage"), so the web never reads it as the run moving
// on or as an answer to a question. In Slack, the caller's record line also
// mentions them. A failed notice is logged and never undoes the change.
// before, after: the people's ids in this place (Slack id or web id);
// names: { id: name } for those who have no Slack id here.
// CD-050: card, the open card of the step when an organisation admin
// replaced its approvers while it waited, and reason, what they wrote. Both
// go into the audit row; the notice then also tells the new approvers that
// the card is theirs to decide, and carries the reason.
export async function recordStepChange(store, { organization, project, stage, title = null, before, after, rule = "any", actorUserId, actorRef = null, via = null, names = {}, reason = null, card = null }) {
  const mention = mentionOf(names);
  const was = [...new Set(before)];
  const now = [...new Set(after)];
  const removed = was.filter((id) => !now.includes(id));
  const added = now.filter((id) => !was.includes(id));
  const extra = `${card ? `; card waiting: ${card.id}` : ""}${reason ? `; reason: ${JSON.stringify(reason)}` : ""}`;
  await store.audit({ orgId: organization.id, actorUserId, action: AUDIT.approvers, target: project.key, detail: `${stage}: was ${listOf(was)}; now ${listOf(now)}${now.length > 1 ? ` (${rule})` : ""}${via ? ` (${via})` : ""}${extra}` });
  if (removed.length || (card && added.length)) {
    const step = title ?? stepTitle({ stage });
    const by = actorRef ? mention(actorRef) : "An organisation admin or the project's PM";
    const lines = [];
    if (removed.length) lines.push(`${removed.map(mention).join(", ")}: you no longer approve ${step} of ${project.key}. ${by} changed its approvers to ${now.map(mention).join(" and ") || "nobody"}.`);
    else lines.push(`${by} changed the approvers of ${step} of ${project.key} to ${now.map(mention).join(" and ") || "nobody"}.`);
    if (card) {
      const decides = now.length > 1 && rule === "all" ? "all of them must approve" : now.length > 1 ? "any one of them decides" : "they decide";
      lines.push(`The card waiting for a decision on ${step} now goes to ${now.map(mention).join(" and ") || "nobody"}: ${decides}. Approvals given on it by people who no longer approve this step don't count.`);
    }
    if (reason) lines.push(`Reason: ${reason}`);
    try {
      await store.addRunMessage({ projectKey: project.key, channel: via === "web" ? "web" : "slack", kind: "reply", authorUserId: actorUserId, body: lines.join("\n"), structured: { type: "approvers_changed", phase: stage, removed, added, before: was, after: now, ...(card ? { cardId: card.id } : {}), ...(reason ? { reason } : {}) }, orgId: organization.id, projectId: project.id });
    } catch (error) {
      console.error(`[project-access] notice for ${project.key} ${stage} not recorded: ${error instanceof Error ? error.message.slice(0, 200) : "failed"}`);
    }
  }
  return { removed, added };
}

// The person making a change, by their id in this view (for the notice).
const actorRefOf = (view, actorUserId) => [...view.members, ...view.candidates].find((entry) => entry.userId === actorUserId)?.slackId ?? null;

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
  // CD-049 (owner, 19 Dec 2026): taking an approver off is a change of those steps'
  // approvers, with the same checks.
  const approving = view.stages.filter((entry) => entry.userIds.includes(member.userId));
  if (approving.length) await checkStepChange(store, { organization: view.organization, project: view.project, stages: approving, actorUserId });
  for (const stage of approving) {
    const rest = stage.userIds.filter((id) => id !== member.userId);
    await store.setPhaseApprovers({ orgId: view.organization.id, projectId: view.project.id, phase: stage.stage, userIds: rest, rule: rest.length > 1 ? stage.rule : "any" });
    await recordStepChange(store, { organization: view.organization, project: view.project, stage: stage.stage, title: stage.title, before: stage.approvers, after: stage.approvers.filter((id) => id !== slackId), rule: stage.rule, actorUserId, actorRef: actorRefOf(view, actorUserId), names: namesOf(view) });
  }
  await store.removeRole({ userId: member.userId, role: "project_member", orgId: view.organization.id, projectId: view.project.id });
  await store.audit({ orgId: view.organization.id, actorUserId, action: AUDIT.member, target: projectKey, detail: `removed ${slackId}` });
  return accessView(store, { place, projectKey });
}

// Names the approvers of one phase, replacing the earlier ones. They must be
// members of the project, and there must be at least one. Owner, 19 Dec
// 2026: this is how an absent approver is replaced, for one step of one
// project. Refused while the step's card waits for a decision or with no
// known actor; the people taken off are told. Returns the view and removed:
// their ids.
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
  await checkStepChange(store, { organization: view.organization, project: view.project, stages: [target], actorUserId });
  await store.setPhaseApprovers({ orgId: view.organization.id, projectId: view.project.id, phase: stage, userIds: users, rule: applied });
  const { removed } = await recordStepChange(store, { organization: view.organization, project: view.project, stage, title: target.title, before: [...target.approvers, ...target.stopped], after: chosen, rule: applied, actorUserId, actorRef: actorRefOf(view, actorUserId), names: namesOf(view) });
  return { ...(await accessView(store, { place, projectKey })), removed };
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
