// Org-brain-ui #84 (D6, #24): Settings → Approvals on the web, with the rules
// of Slack's Project approvals.
import assert from "node:assert/strict";
import test from "node:test";
import { approvalsFor, putApprovals } from "../lib/web-approvals.mjs";
import { getProject, saveApprovals, webMessage } from "../lib/web-api.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const noRegister = async () => ({ sha: "s", register: null });

async function setup() {
  const fixture = await platformFixture();
  const { store, anak, internal } = fixture;
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  await store.setJobRole({ orgId: internal.id, userId: anak.id, role: "pm" });
  const project = await store.createProject({ orgId: internal.id, key: "acme", workflowDefinition: "iso", repository: "org/acme", createdBy: anak.id });
  await store.assignRole({ userId: anak.id, role: "project_member", orgId: internal.id, projectId: project.id });
  const dev = await store.createUser({ displayName: "Dee Dev" });
  await store.addMember({ orgId: internal.id, userId: dev.id });
  await store.setJobRole({ orgId: internal.id, userId: dev.id, role: "dev" });
  await store.assignRole({ userId: dev.id, role: "project_member", orgId: internal.id, projectId: project.id });
  await store.linkIdentity({ userId: dev.id, provider: "clerk", tenant: ISSUER, externalId: "user_dev" });
  await store.setPhaseApprovers({ orgId: internal.id, projectId: project.id, phase: "tor", userIds: [anak.id], rule: "any" });
  return { ...fixture, project, dev, person: { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } }, devPerson: { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_dev" } } };
}

const every = ["tor", "plan", "srs", "arc", "iss", "bld", "tst", "uat", "rel", "cls"];

test("the project view says who approves each step, and who may change it", async () => {
  const { store, internal, anak, dev, person } = await setup();
  const view = (await getProject(store, person, { orgId: internal.id, projectKey: "acme", readRegister: noRegister })).body;
  assert.deepEqual(view.stageApprovers.tor, [anak.id]);
  assert.equal(view.approvalPolicy, "any");
  assert.deepEqual(view.members.find((member) => member.userId === anak.id).approverFor, ["tor"]);
  assert.equal(view.members.find((member) => member.userId === dev.id).jobRole, "dev");
  assert.ok(view.capabilities.includes("project.manage"), "an organization admin may change approvals");
});

test("saving sets every step's approvers and rule, as Slack's Project approvals does", async () => {
  const { store, internal, anak, dev, person } = await setup();
  const body = { approvers: [{ userId: anak.id, approverFor: every }, { userId: dev.id, approverFor: ["bld", "tst"] }], policies: { bld: "all", uat: "all" } };
  const saved = await saveApprovals(store, person, { orgId: internal.id, projectKey: "acme", body, readRegister: noRegister });
  assert.equal(saved.answer.status, 200);
  assert.ok(saved.changed.includes("implementation"));
  assert.deepEqual(saved.answer.body.stageApprovers.bld.sort(), [anak.id, dev.id].sort());
  assert.equal(saved.answer.body.stagePolicies.bld, "all");
  assert.equal(saved.answer.body.stagePolicies.uat, undefined, "\"all\" needs two or more approvers");
  const again = await saveApprovals(store, person, { orgId: internal.id, projectKey: "acme", body, readRegister: noRegister });
  assert.deepEqual(again.changed, [], "the same approvers again change nothing");
  const trail = await store.auditTrail(internal.id);
  assert.ok(trail.some((row) => row.action === "project.approvers" && String(row.detail).includes("(web)")));
});

test("a role that can't approve a step is refused, and nothing is written (TR-X-05)", async () => {
  const { store, internal, anak, dev, project, person } = await setup();
  const body = { approvers: [{ userId: anak.id, approverFor: every }, { userId: dev.id, approverFor: ["bld", "cls"] }] };
  const saved = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body });
  assert.equal(saved.answer.status, 400);
  assert.equal(saved.answer.body.error.fieldErrors.approvers, "approver_not_allowed");
  assert.equal(saved.answer.body.error.userId, dev.id);
  assert.equal(saved.answer.body.error.step, "cls");
  assert.deepEqual((await store.phaseApprovers({ projectId: project.id, phase: "implementation" })).length, 0, "nothing was written");
});

test("no step is left with nobody, approved ones too, as in Slack (TR-X-04); nothing is written", async () => {
  const { store, internal, anak, person } = await setup();
  const before = await approvalsFor(store, person, { orgId: internal.id, projectKey: "acme" });
  const body = { approvers: [{ userId: anak.id, approverFor: every.filter((key) => key !== "tor" && key !== "plan") }] };
  const refused = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body });
  assert.equal(refused.answer.status, 400);
  assert.equal(refused.answer.body.error.reason, "no_approver");
  assert.deepEqual(refused.answer.body.error.stages, ["tor", "plan"]);
  assert.match(refused.answer.body.error.message, /approved steps too/);
  assert.deepEqual(refused.changed, []);
  const after = await approvalsFor(store, person, { orgId: internal.id, projectKey: "acme" });
  assert.deepEqual(after.stageApprovers, before.stageApprovers, "the refused save wrote nothing");
});

test("someone else on the project, an unknown member or a finished project is refused", async () => {
  const { store, internal, anak, devPerson, person } = await setup();
  const body = { approvers: [{ userId: anak.id, approverFor: every }] };
  const dev = await putApprovals(store, devPerson, { orgId: internal.id, projectKey: "acme", body });
  assert.equal(dev.answer.status, 403, "a Dev's role does not hold project.manage_access");
  const unknown = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { approvers: [...body.approvers, { userId: "00000000-0000-0000-0000-000000000000", approverFor: ["tor"] }] } });
  assert.equal(unknown.answer.body.error.fieldErrors.approvers, "unknown_member");
  const policy = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { ...body, policies: { tor: "most" } } });
  assert.equal(policy.answer.body.error.fieldErrors.policies, "invalid");
  const finished = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body, finished: true });
  assert.equal(finished.answer.status, 403);
});

test("the project view lists what the person may do, as Slack checks it (org-brain-ui #86)", async () => {
  const { store, internal, devPerson, person } = await setup();
  const lead = (await getProject(store, person, { orgId: internal.id, projectKey: "acme", readRegister: noRegister })).body.capabilities;
  for (const capability of ["project.view", "settings.view", "question.answer", "run.continue", "run.reply", "stage.review", "project.manage"]) assert.ok(lead.includes(capability), capability);
  const dev = (await getProject(store, devPerson, { orgId: internal.id, projectKey: "acme", readRegister: noRegister })).body.capabilities;
  assert.ok(dev.includes("run.reply"), "a project member may reply");
  assert.ok(!dev.includes("stage.review"), "approving no step, so no review");
  assert.ok(!dev.includes("project.manage"));
});

// Owner, 19 Dec 2026: replacing an absent approver of one step from the web.
test("an admin replaces one step's approver from the web: recorded before and after, and the person taken off is told", async () => {
  const { store, internal, anak, dev, person } = await setup();
  const first = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { approvers: [{ userId: anak.id, approverFor: every }] } });
  assert.equal(first.answer, null);
  const body = { approvers: [{ userId: anak.id, approverFor: every.filter((key) => key !== "bld") }, { userId: dev.id, approverFor: ["bld"] }] };
  const saved = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body });
  assert.equal(saved.answer, null);
  assert.deepEqual(saved.changed, ["implementation"]);
  const row = (await store.auditTrail(internal.id)).find((event) => event.action === "project.approvers" && String(event.detail).startsWith("implementation: was web:"));
  assert.equal(row.actor_user_id, anak.id);
  assert.match(row.detail, /^implementation: was web:[0-9a-f-]+:[0-9a-f-]+; now web:[0-9a-f-]+:[0-9a-f-]+ \(web\)$/);
  const notices = (await store.runMessages("acme", { orgId: internal.id })).filter((entry) => entry.kind === "reply" && entry.structured?.type === "approvers_changed");
  assert.equal(notices.length, 1);
  assert.match(notices[0].body, /: you no longer approve Build of acme\. .+ changed its approvers to Dee Dev\./);
  assert.equal(notices[0].structured.removed.length, 1);
  // The conversation shows it from karant.ai, on no step, so no question reads it as the run moving on.
  assert.deepEqual({ kind: webMessage(notices[0]).kind, step: webMessage(notices[0]).step, author: webMessage(notices[0]).author.kind }, { kind: "text", step: null, author: "agent" });
});

test("from the web, a step whose card waits keeps its approvers (409), and nothing is written", async () => {
  const { store, internal, anak, dev, project, person } = await setup();
  await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { approvers: [{ userId: anak.id, approverFor: every }] } });
  await store.recordGateCard({ projectKey: "acme", stage: "implementation", pr: 1, headSha: "abc", channelId: "web:acme", threadTs: "1.1", messageTs: "1.2", orgId: internal.id, projectId: project.id });
  const body = { approvers: [{ userId: anak.id, approverFor: every.filter((key) => key !== "bld") }, { userId: dev.id, approverFor: ["bld", "tst"] }] };
  const refused = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body });
  assert.equal(refused.answer.status, 409);
  assert.equal(refused.answer.body.error.reason, "card_waiting");
  assert.equal(refused.answer.body.error.step, "bld");
  assert.deepEqual((await store.phaseApprovers({ projectId: project.id, phase: "testing" })).map((row) => row.user_id), [anak.id], "Testing was not written either");
  // Another step can change while Build's card waits.
  const other = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { approvers: [{ userId: anak.id, approverFor: every }, { userId: dev.id, approverFor: ["tst"] }] } });
  assert.equal(other.answer, null);
  assert.deepEqual(other.changed, ["testing"]);
});
