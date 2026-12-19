// Plan #347 (owner, 2026-12-06): a project's team, and which steps each
// person on it may approve, set person by person. For each person every step
// of the project's workflow is either allowed, not allowed, or out of reach
// of their role. The same reading serves a project that is being set up in
// its Slack thread (the team is kept with the setup until the project is
// made) and a project that exists (the team is its members and the approvers
// of its phases, lib/project-access.mjs).
//
// Who may make a change is asked before, by the caller (lib/authorize.mjs:
// "project.create" for a setup, "project.manage_access" for a project).
import { ineligibility, jobRoleTitle } from "./job-roles.mjs";
import { groupOf, stepTitle } from "./phases.mjs";
import { accessView, addProjectMember, checkStepChange, namesOf, recordStepChange } from "./project-access.mjs";
import { approvableStages, WORKFLOW_DEFINITIONS } from "./workflows.mjs";
import { personIdOf, userForPerson } from "./people.mjs";

const AUDIT = Object.freeze({ approvals: "project.approvals", setup: "project.setup" });

function parseTeam(text) {
  try {
    const team = JSON.parse(text ?? "[]");
    return Array.isArray(team) ? team.filter((entry) => entry && typeof entry.userId === "string").map((entry) => ({ userId: entry.userId, stages: Array.isArray(entry.stages) ? entry.stages.filter((stage) => typeof stage === "string") : [] })) : [];
  } catch {
    return [];
  }
}

// The steps of a workflow as a member card lists them: in order, each with
// its title and the phase name it sits under.
export function workflowSteps(workflow) {
  return approvableStages(workflow).map((stage) => ({ stage, title: stepTitle({ stage }), group: groupOf(stage) }));
}

// For one person: every step with what their role allows.
//   [{ stage, title, group, state }]  state: "allowed" | "open" | "pm-only" | "not-eligible" | "no-role"
// "open": eligible and not allowed yet.
export function memberSteps(view, member, ticked = null) {
  const allowed = new Set(ticked ?? member?.stages ?? []);
  return view.steps.map((step) => {
    const why = ineligibility(view.definitions, member?.role ?? null, step.stage);
    return { ...step, state: why ?? (allowed.has(step.stage) ? "allowed" : "open") };
  });
}

// The steps nobody on the team is allowed, by title.
function uncovered(steps, team) {
  return steps.filter((step) => !team.some((member) => member.stages.includes(step.stage))).map((step) => step.title);
}

// Every member, named by their Slack id in a Slack place when they have one,
// otherwise by web id (org-brain #449): members who use only the web can be
// on a team too. slackId keeps its name; it holds the person's id.
async function people(store, organization, place) {
  const tenant = place.kind === "slack" ? place.workspaceId ?? "" : "-"; // no Slack workspace: everyone by web id
  const rows = await store.activeMembers(organization.id, { tenant });
  return rows.map((row) => ({ userId: row.user_id, slackId: personIdOf(organization.id, row), role: row.job_role ?? null }));
}

// --- a project that is being set up ---------------------------------------------

// Opens the setup of a new project for the thread under a message. The
// person who starts it is on its team from the start, allowed nothing yet.
export async function openSetup(store, { place, threadTs, slackId }) {
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  const user = await userForPerson(store, { organization, place, personId: slackId });
  if (!user) throw new Error(`<@${slackId}> is not known here`);
  const setup = await store.createSetup({ orgId: organization.id, workspaceId: place.workspaceId ?? "", channelId: place.channelId ?? "", threadTs, userId: user.id });
  if (parseTeam(setup.team).length === 0) await store.updateSetup(setup.id, { team: JSON.stringify([{ userId: user.id, stages: [] }]) });
  return setupView(store, { place, threadTs });
}

// Everything the setup cards show.
//   setup        the stored row (status, step, workflow, tor_after, card_ts)
//   starter      the Slack id of the person who started it
//   steps        the workflow's steps, or [] before a workflow is chosen
//   team         [{ userId, slackId, role, stages, starter }]
//   candidates   members of the organisation who are not on the team
//   uncovered    titles of the steps nobody is allowed yet
export async function setupView(store, { place, threadTs }) {
  const organization = await store.organizationForPlace(place);
  if (!organization) throw new Error("this place is not connected to an organisation");
  const setup = await store.setupByThread({ workspaceId: place.workspaceId ?? "", channelId: place.channelId ?? "", threadTs });
  if (!setup || setup.org_id !== organization.id) return null;
  const everyone = await people(store, organization, place);
  const stored = parseTeam(setup.team);
  const steps = setup.workflow && WORKFLOW_DEFINITIONS[setup.workflow] ? workflowSteps(setup.workflow) : [];
  const definitions = await store.roleDefinitions(organization.id);
  const team = stored
    .map((entry) => ({ entry, person: everyone.find((person) => person.userId === entry.userId) }))
    .filter(({ person }) => person)
    .map(({ entry, person }) => ({ ...person, starter: person.userId === setup.started_by, stages: entry.stages.filter((stage) => steps.some((step) => step.stage === stage) && !ineligibility(definitions, person.role, stage)) }));
  const onTeam = new Set(team.map((member) => member.userId));
  return {
    mode: "setup",
    key: threadTs,
    organization,
    setup,
    starter: everyone.find((person) => person.userId === setup.started_by)?.slackId ?? null,
    workflow: setup.workflow ?? null,
    steps,
    definitions,
    team,
    candidates: everyone.filter((person) => !onTeam.has(person.userId)),
    uncovered: uncovered(steps, team),
  };
}

async function openView(store, { place, threadTs }) {
  const view = await setupView(store, { place, threadTs });
  if (!view) throw new Error("no project is being set up in this thread");
  if (view.setup.status !== "open") throw new Error("this setup is closed: the project is being created, was created, or was cancelled");
  return view;
}

// Puts a member of the organisation on the team of a setup, or changes the
// steps they are allowed. A step their role is not eligible for is refused.
export async function setSetupMember(store, { place, threadTs, slackId, stages }) {
  const view = await openView(store, { place, threadTs });
  const person = [...view.team, ...view.candidates].find((entry) => entry.slackId === slackId);
  if (!person) throw new Error(`<@${slackId}> is not a member of ${view.organization.name}. An organization admin adds them first`);
  const wanted = checkedStages(view, person, stages);
  const team = [...view.team.filter((member) => member.userId !== person.userId).map((member) => ({ userId: member.userId, stages: member.stages })), { userId: person.userId, stages: wanted }];
  // The starter stays first, the others in the order they were added.
  const before = view.team.map((member) => member.userId);
  team.sort((a, b) => (before.indexOf(a.userId) < 0 ? before.length : before.indexOf(a.userId)) - (before.indexOf(b.userId) < 0 ? before.length : before.indexOf(b.userId)));
  await store.updateSetup(view.setup.id, { team: JSON.stringify(team) });
  return setupView(store, { place, threadTs });
}

// Takes a person off the team of a setup. Whoever started it stays.
export async function removeSetupMember(store, { place, threadTs, slackId }) {
  const view = await openView(store, { place, threadTs });
  const member = view.team.find((entry) => entry.slackId === slackId);
  if (!member) throw new Error(`<@${slackId}> is not on this project's team`);
  if (member.starter) throw new Error(`<@${slackId}> started this project and stays on its team`);
  await store.updateSetup(view.setup.id, { team: JSON.stringify(view.team.filter((entry) => entry.userId !== member.userId).map((entry) => ({ userId: entry.userId, stages: entry.stages }))) });
  return setupView(store, { place, threadTs });
}

// The steps asked for a person, in the workflow's order, or an error that
// names the first one their role does not reach.
function checkedStages(view, person, stages) {
  const asked = new Set(stages ?? []);
  const out = [];
  for (const step of view.steps) {
    if (!asked.has(step.stage)) continue;
    const why = ineligibility(view.definitions, person.role, step.stage);
    if (why === "no-role") throw new Error(`<@${person.slackId}> has no role in ${view.organization.name} yet. An organization admin gives them one first`);
    if (why === "pm-only") throw new Error(`only the PM can approve ${step.title}, and <@${person.slackId}> is ${jobRoleTitle(person.role)}`);
    if (why) throw new Error(`<@${person.slackId}> is ${jobRoleTitle(person.role)}, and that role is not eligible to approve ${step.title}`);
    out.push(step.stage);
  }
  return out;
}

// What stops a setup from going on to creating the project, or null. The
// workflow's first step starts as soon as the project is created, so it must
// have someone who can approve it.
export function setupBlocker(view) {
  if (!view.workflow) return "Choose a workflow first.";
  const first = view.steps[0];
  if (first && !view.team.some((member) => member.stages.includes(first.stage))) {
    return `Nobody is allowed to approve ${first.title}, the first step. Allow it for someone on the team first: without it the project stops at its first approval.`;
  }
  return null;
}

// When a project is made: the team of the setup it came from becomes the
// project's members and the approvers of its steps. Returns whether a setup
// was found; without one the caller keeps the earlier rule (CD-045).
export async function applySetup(store, { organization, project, place, actorUserId }) {
  if (!actorUserId || !place) return null;
  const setup = await store.claimSetup({ orgId: organization.id, workspaceId: place.workspaceId ?? "", channelId: place.channelId ?? "", userId: actorUserId, projectId: project.id, threadTs: place.threadTs ?? null });
  if (!setup) return null;
  const definitions = await store.roleDefinitions(organization.id);
  const stages = approvableStages(project.workflow_definition);
  const team = parseTeam(setup.team);
  const allowed = new Map(stages.map((stage) => [stage, []]));
  for (const member of team) {
    const membership = await store.membership(organization.id, member.userId);
    if (!membership || membership.status !== "active") continue;
    await store.assignRole({ userId: member.userId, role: "project_member", orgId: organization.id, projectId: project.id });
    // Read again now: a role may have changed since the team was set.
    for (const stage of member.stages) if (allowed.has(stage) && !ineligibility(definitions, membership.job_role ?? null, stage)) allowed.get(stage).push(member.userId);
  }
  for (const [stage, userIds] of allowed) if (userIds.length > 0) await store.setPhaseApprovers({ orgId: organization.id, projectId: project.id, phase: stage, userIds, rule: "any" });
  await store.audit({ orgId: organization.id, actorUserId, action: AUDIT.setup, target: project.key, detail: `team of ${team.length}; ${[...allowed.values()].filter((ids) => ids.length > 0).length} of ${stages.length} steps have an approver` });
  return setup;
}

// --- a project that exists ----------------------------------------------------

// The same view for a project: its members and what each is allowed.
export async function projectTeamView(store, { place, projectKey }) {
  const view = await accessView(store, { place, projectKey });
  const everyone = await people(store, view.organization, place);
  const steps = workflowSteps(view.project.workflow_definition);
  const team = view.members.filter((member) => member.slackId).map((member) => ({
    userId: member.userId,
    slackId: member.slackId,
    role: member.role,
    starter: member.starter,
    stages: view.stages.filter((stage) => stage.userIds.includes(member.userId)).map((stage) => stage.stage),
  }));
  const onTeam = new Set(team.map((member) => member.userId));
  return {
    mode: "project",
    key: projectKey,
    organization: view.organization,
    project: view.project,
    starter: team.find((member) => member.starter)?.slackId ?? null,
    workflow: view.project.workflow_definition,
    steps,
    definitions: view.definitions,
    team,
    candidates: everyone.filter((person) => !onTeam.has(person.userId)),
    uncovered: uncovered(steps, team),
  };
}

// Sets which steps one person may approve on a project. Someone who is not
// on the project yet is put on it. Other people's approvals, and the rule of
// a step with several approvers, are left as they are.
// Returns { view, added, removed, joined }: the titles of the steps that
// were allowed and taken away, and whether the person joined the project.
// CD-049 (owner, 19 Dec 2026): each step whose approvers change is checked as in
// lib/project-access.mjs (no actor, or the step's card open: refused, before
// anything is written) and recorded there, before and after.
export async function setMemberApprovals(store, { place, projectKey, slackId, stages, actorUserId = null }) {
  let view = await projectTeamView(store, { place, projectKey });
  let person = view.team.find((entry) => entry.slackId === slackId);
  let joined = false;
  const changing = (had, wanted) => view.steps.filter((step) => had.includes(step.stage) !== wanted.includes(step.stage)).map((step) => ({ stage: step.stage, title: step.title }));
  if (!person) {
    const candidate = view.candidates.find((entry) => entry.slackId === slackId);
    if (!candidate) throw new Error(`<@${slackId}> is not a member of ${view.organization.name}. An organization admin adds them first`);
    // Checked before they are added, so a refusal leaves the project as it was.
    const asked = checkedStages(view, { ...candidate, stages: [] }, stages);
    await checkStepChange(store, { organization: view.organization, project: view.project, stages: changing([], asked), actorUserId });
    await addProjectMember(store, { place, projectKey, slackId, actorUserId });
    view = await projectTeamView(store, { place, projectKey });
    person = view.team.find((entry) => entry.slackId === slackId);
    joined = true;
  }
  const wanted = checkedStages(view, person, stages);
  await checkStepChange(store, { organization: view.organization, project: view.project, stages: changing(person.stages, wanted), actorUserId });
  const access = await accessView(store, { place, projectKey });
  const actorRef = access.members.find((entry) => entry.userId === actorUserId)?.slackId ?? access.candidates.find((entry) => entry.userId === actorUserId)?.slackId ?? null;
  const added = [];
  const removed = [];
  for (const stage of access.stages) {
    const has = stage.userIds.includes(person.userId);
    const wants = wanted.includes(stage.stage);
    if (has === wants) continue;
    const userIds = wants ? [...stage.userIds, person.userId] : stage.userIds.filter((id) => id !== person.userId);
    await store.setPhaseApprovers({ orgId: view.organization.id, projectId: view.project.id, phase: stage.stage, userIds, rule: userIds.length > 1 ? stage.rule : "any" });
    await recordStepChange(store, { organization: view.organization, project: view.project, stage: stage.stage, title: stage.title, before: stage.approvers, after: wants ? [...stage.approvers, slackId] : stage.approvers.filter((id) => id !== slackId), rule: userIds.length > 1 ? stage.rule : "any", actorUserId, actorRef, names: namesOf(access) });
    (wants ? added : removed).push(stage.title);
  }
  if (added.length || removed.length) {
    await store.audit({ orgId: view.organization.id, actorUserId, action: AUDIT.approvals, target: projectKey, detail: `${slackId}: ${[added.length ? `allowed ${added.join(", ")}` : "", removed.length ? `no longer ${removed.join(", ")}` : ""].filter(Boolean).join("; ")}` });
  }
  return { view: await projectTeamView(store, { place, projectKey }), added, removed, joined };
}
