// Org-brain-ui #84 (D6, #24): Settings → Approvals on the web. Who approves
// each step of a project, and each step's rule, with the rules of Slack's
// Project approvals (lib/project-access.mjs nameApprovers): an approver is a
// project member whose job role is eligible for the step; a step is never
// left with nobody; "all" needs two or more approvers. A card already
// waiting follows the change on its next press (lib/slack-gate.mjs reads the
// approvers live); the change itself decides nothing.
import { mayDecide } from "./authority.mjs";
import { authorizer } from "./authorize.mjs";
import { ineligibility } from "./job-roles.mjs";
import { STEP_KEYS } from "./phases.mjs";
import { accessView, namesOf, openCardOf, REASON_MAX, reasonOf, recordStepChange, waitingCardText } from "./project-access.mjs";

const STAGE_OF = Object.freeze(Object.fromEntries(Object.entries(STEP_KEYS).map(([stage, key]) => [key, stage])));

const fail = (status, code, message, extra = {}) => ({ status, body: { error: { code, message, ...extra } } });

// What the project view adds for Settings → Approvals:
//   members         [{ userId, name, jobRole, approverFor: StepKey[] }]
//   approvalPolicy  "any": the rule of a step that has none of its own
//   stagePolicies   { StepKey: "all" } for the steps whose rule is "all"
//   stageApprovers  { StepKey: userId[] } who approves each step now
export function approvalsView(view) {
  const stageApprovers = {};
  const stagePolicies = {};
  for (const stage of view.stages) {
    const key = STEP_KEYS[stage.stage] ?? stage.stage;
    stageApprovers[key] = stage.userIds;
    if (stage.rule === "all") stagePolicies[key] = "all";
  }
  const members = view.members.map((member) => ({
    userId: member.userId,
    name: member.name,
    jobRole: member.role,
    approverFor: view.stages.filter((stage) => stage.userIds.includes(member.userId)).map((stage) => STEP_KEYS[stage.stage] ?? stage.stage),
  }));
  return { members, approvalPolicy: "any", stagePolicies, stageApprovers };
}

// The approvals part of GET /web/projects/:id, and whether the person may
// change it ("project.manage", Slack's project.manage_access).
export async function approvalsFor(store, person, { orgId, projectKey }) {
  const view = await accessView(store, { place: { kind: "web", orgId }, projectKey });
  const may = await authorizer(store)({ place: { kind: "web", orgId }, identity: person.identity, action: "project.manage_access", projectKey });
  return { ...approvalsView(view), canManage: may.allowed === true };
}

// PUT /web/projects/:id/approvals?org=<id>
// body: { approvers: [{ userId, approverFor: StepKey[] }], policies?: { StepKey: "all" | "any" } }
// Every member is listed; a member left out approves nothing. Everything is
// checked before anything is written. Every step keeps at least one
// approver, approved ones too, as in Slack (nameApprovers): a step can open
// again (a critical defect sends Testing back to the build, #486), and a
// step with nobody named could then be approved by no one. finished: the project is
// complete or rejected, and nothing changes. Returns { answer, changed }:
// changed lists the stages whose approvers or rule changed.
// CD-049 (owner, 19 Dec 2026): the way through an absent approver. A step whose card
// waits for a decision keeps its approvers (409, reason card_waiting, nothing
// written); a change with no known person making it is refused; every
// changed step is recorded before and after, and the people taken off are
// told in the project's thread (lib/project-access.mjs recordStepChange).
// CD-050 (owner, 19 Dec 2026): an organisation admin may still change a
// step whose card waits, with a written reason (body.reason: a string,
// trimmed, at most 500 characters). Without one: 400, reason
// reason_required. Anyone else: 409 card_waiting, as before. The audit row
// carries the reason and the card's id; the card goes to the new approvers
// (the caller redraws a Slack card for every stage in changed).
export async function putApprovals(store, person, { orgId, projectKey, body, finished = false, actorUserId = null }) {
  const place = { kind: "web", orgId };
  const may = await authorizer(store)({ place, identity: person.identity, action: "project.manage_access", projectKey });
  if (may.allowed !== true) return { answer: fail(403, "permission", may.reason ?? "You can't change this project's approvals."), changed: [] };
  const actor = actorUserId ?? may.user?.id ?? null;
  if (!actor) return { answer: fail(403, "permission", "Nobody known is making this change, so it is refused. Nothing was changed."), changed: [] };
  const view = await accessView(store, { place, projectKey }).catch(() => null);
  if (!view) return { answer: fail(404, "not_found", "There is no such project in this organization."), changed: [] };
  if (finished) return { answer: fail(403, "permission", "This project is finished, so its approvals can't change."), changed: [] };

  const given = Array.isArray(body?.approvers) ? body.approvers : null;
  if (!given) return { answer: fail(400, "validation", "List every member with the steps they approve.", { fieldErrors: { approvers: "required" } }), changed: [] };
  const policies = body?.policies && typeof body.policies === "object" ? body.policies : {};
  const asked = reasonOf(body?.reason);
  if (asked.error) {
    const message = asked.error === "too_long" ? `Keep the reason to ${REASON_MAX} characters.` : "The reason is text.";
    return { answer: fail(400, "validation", message, { fieldErrors: { reason: asked.error } }), changed: [] };
  }
  const reason = asked.reason;
  for (const [key, rule] of Object.entries(policies)) {
    if (!Object.hasOwn(STAGE_OF, key) || !["all", "any"].includes(rule)) return { answer: fail(400, "validation", `"${key}: ${rule}" is not a step rule.`, { fieldErrors: { policies: "invalid" } }), changed: [] };
  }

  // Who approves each stage, as asked.
  const wanted = new Map(view.stages.map((stage) => [stage.stage, []]));
  for (const entry of given) {
    const member = view.members.find((candidate) => candidate.userId === entry?.userId);
    if (!member) return { answer: fail(400, "validation", "That person is not a member of this project.", { fieldErrors: { approvers: "unknown_member" }, userId: entry?.userId ?? null }), changed: [] };
    for (const key of Array.isArray(entry.approverFor) ? entry.approverFor : []) {
      const stage = STAGE_OF[key];
      if (!stage || !wanted.has(stage)) return { answer: fail(400, "validation", `"${key}" is not a step of this project.`, { fieldErrors: { approvers: "unknown_step" }, userId: member.userId }), changed: [] };
      // Plan #347: the role is the limit of what a person can be allowed (TR-X-05).
      const why = ineligibility(view.definitions, member.role, stage);
      if (why) {
        const title = view.stages.find((candidate) => candidate.stage === stage)?.title ?? key;
        const message = why === "no-role" ? `${member.name} has no role in ${view.organization.name} yet. An organization admin gives them one first.` : why === "pm-only" ? `Only the PM can approve ${title}.` : `${member.name}'s role is not eligible to approve ${title}.`;
        return { answer: fail(400, "validation", message, { fieldErrors: { approvers: "approver_not_allowed" }, userId: member.userId, step: key }), changed: [] };
      }
      if (!wanted.get(stage).includes(member.userId)) wanted.get(stage).push(member.userId);
    }
  }

  // No step is left with nobody (TR-X-04), approved ones included (see above).
  const empty = [...wanted].filter(([, users]) => users.length === 0).map(([stage]) => STEP_KEYS[stage] ?? stage);
  if (empty.length) {
    const titles = view.stages.filter((stage) => empty.includes(STEP_KEYS[stage.stage] ?? stage.stage)).map((stage) => stage.title);
    return { answer: fail(400, "validation", `Every step needs at least one approver, approved steps too, in case they open again. Tick someone for ${titles.join(", ")}.`, { reason: "no_approver", stages: empty }), changed: [] };
  }

  const plan = [];
  for (const stage of view.stages) {
    const users = wanted.get(stage.stage);
    const asked = policies[STEP_KEYS[stage.stage]] ?? stage.rule;
    const rule = users.length > 1 && asked === "all" ? "all" : "any";
    const same = users.length === stage.userIds.length && users.every((id) => stage.userIds.includes(id)) && rule === stage.rule;
    if (!same) plan.push({ stage, users, rule });
  }
  // Every changing step is checked before anything is written. CD-050: a
  // step whose card waits changes only for an organisation admin (as the
  // permission check answered: the role is held in this organisation) who
  // gave a reason. W2-2: asked of mayDecide (lib/authority.mjs).
  const admin = (await mayDecide(store, person.identity, "project.manage_access", { place, projectKey, cardWaiting: true })).allowed === true;
  const waiting = new Map();
  for (const { stage } of plan) {
    const card = await openCardOf(store, { organization: view.organization, project: view.project, stage: stage.stage });
    if (!card) continue;
    const step = STEP_KEYS[stage.stage] ?? stage.stage;
    if (!admin) return { answer: fail(409, "conflict", `${waitingCardText({ project: view.project, stage: stage.stage, title: stage.title, on: "web" })}.`, { reason: "card_waiting", step }), changed: [] };
    if (!reason) return { answer: fail(400, "validation", `${stage.title} of ${view.project.key} has a card waiting for a decision. To replace its approvers now, say why. Nothing was changed.`, { reason: "reason_required", step, fieldErrors: { reason: "required" } }), changed: [] };
    waiting.set(stage.stage, card);
  }
  const nameOf = (id) => view.members.find((member) => member.userId === id)?.name ?? id;
  const changed = [];
  for (const { stage, users, rule } of plan) {
    await store.setPhaseApprovers({ orgId: view.organization.id, projectId: view.project.id, phase: stage.stage, userIds: users, rule });
    const ref = (id) => view.members.find((member) => member.userId === id)?.slackId ?? nameOf(id);
    await recordStepChange(store, { organization: view.organization, project: view.project, stage: stage.stage, title: stage.title, before: stage.userIds.map(ref), after: users.map(ref), rule, actorUserId: actor, actorRef: view.members.find((member) => member.userId === actor)?.slackId ?? null, via: "web", names: namesOf(view), reason, card: waiting.get(stage.stage) ?? null });
    changed.push(stage.stage);
  }
  return { answer: null, changed };
}
