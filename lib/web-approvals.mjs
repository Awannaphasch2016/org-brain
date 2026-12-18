// Org-brain-ui #84 (D6, #24): Settings → Approvals on the web. Who approves
// each step of a project, and each step's rule, with the rules of Slack's
// Project approvals (lib/project-access.mjs nameApprovers): an approver is a
// project member whose job role is eligible for the step; a step is never
// left with nobody; "all" needs two or more approvers. A card already
// waiting follows the change on its next press (lib/slack-gate.mjs reads the
// approvers live); the change itself decides nothing.
import { authorizer } from "./authorize.mjs";
import { ineligibility } from "./job-roles.mjs";
import { accessView } from "./project-access.mjs";
import { assertMayChangeApprovers } from "./owner-guard.mjs";

const STEP_KEYS = Object.freeze({ tor: "tor", "project-plan": "plan", srs: "srs", architecture: "arc", planning: "iss", implementation: "bld", testing: "tst", uat: "uat", release: "rel", closure: "cls" });
const STAGE_OF = Object.freeze(Object.fromEntries(Object.entries(STEP_KEYS).map(([stage, key]) => [key, stage])));
const AUDIT_ACTION = "project.approvers";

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
export async function putApprovals(store, person, { orgId, projectKey, body, finished = false, actorUserId = null }) {
  const place = { kind: "web", orgId };
  const may = await authorizer(store)({ place, identity: person.identity, action: "project.manage_access", projectKey });
  if (may.allowed !== true) return { answer: fail(403, "permission", may.reason ?? "You can't change this project's approvals."), changed: [] };
  const view = await accessView(store, { place, projectKey }).catch(() => null);
  if (!view) return { answer: fail(404, "not_found", "There is no such project in this organization."), changed: [] };
  if (finished) return { answer: fail(403, "permission", "This project is finished, so its approvals can't change."), changed: [] };

  const given = Array.isArray(body?.approvers) ? body.approvers : null;
  if (!given) return { answer: fail(400, "validation", "List every member with the steps they approve.", { fieldErrors: { approvers: "required" } }), changed: [] };
  const policies = body?.policies && typeof body.policies === "object" ? body.policies : {};
  for (const [key, rule] of Object.entries(policies)) {
    if (!STAGE_OF[key] || !["all", "any"].includes(rule)) return { answer: fail(400, "validation", `"${key}: ${rule}" is not a step rule.`, { fieldErrors: { policies: "invalid" } }), changed: [] };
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

  // Owner, 18 Dec 2026: while the run is open, only the platform owner
  // changes who approves (lib/owner-guard.mjs). Checked before anything changes.
  const changes = view.stages.some((stage) => {
    const users = wanted.get(stage.stage);
    const asked = policies[STEP_KEYS[stage.stage]] ?? stage.rule;
    const rule = users.length > 1 && asked === "all" ? "all" : "any";
    return !(users.length === stage.userIds.length && users.every((id) => stage.userIds.includes(id)) && rule === stage.rule);
  });
  if (changes) {
    try {
      await assertMayChangeApprovers(store, { projectKey, actorUserId: may.user?.id ?? actorUserId });
    } catch (error) {
      return { answer: fail(403, "permission", `${error.message}.`, { reason: "owner_only" }), changed: [] };
    }
  }
  const changed = [];
  for (const stage of view.stages) {
    const users = wanted.get(stage.stage);
    const asked = policies[STEP_KEYS[stage.stage]] ?? stage.rule;
    const rule = users.length > 1 && asked === "all" ? "all" : "any";
    const same = users.length === stage.userIds.length && users.every((id) => stage.userIds.includes(id)) && rule === stage.rule;
    if (same) continue;
    await store.setPhaseApprovers({ orgId: view.organization.id, projectId: view.project.id, phase: stage.stage, userIds: users, rule });
    const names = users.map((id) => view.members.find((member) => member.userId === id)?.name ?? id);
    await store.audit({ orgId: view.organization.id, actorUserId, action: AUDIT_ACTION, target: projectKey, detail: `${stage.stage}: ${names.join(", ")}${users.length > 1 ? ` (${rule})` : ""} (web)` });
    changed.push(stage.stage);
  }
  return { answer: null, changed };
}
