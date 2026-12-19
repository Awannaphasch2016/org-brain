// Org-brain-ui #84 (D6, #24): Settings → Approvals on the web, with the rules
// of Slack's Project approvals.
import assert from "node:assert/strict";
import test from "node:test";
import { authorizer } from "../lib/authorize.mjs";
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

// CD-049 (owner, 19 Dec 2026): replacing an absent approver of one step from the web.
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

test("from the web, a step whose card waits keeps its approvers without a reason (400 reason_required), and nothing is written", async () => {
  const { store, internal, anak, dev, project, person } = await setup();
  await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { approvers: [{ userId: anak.id, approverFor: every }] } });
  await store.recordGateCard({ projectKey: "acme", stage: "implementation", pr: 1, headSha: "abc", channelId: "web:acme", threadTs: "1.1", messageTs: "1.2", orgId: internal.id, projectId: project.id });
  const body = { approvers: [{ userId: anak.id, approverFor: every.filter((key) => key !== "bld") }, { userId: dev.id, approverFor: ["bld", "tst"] }] };
  // CD-050: an organisation admin (Anak) is asked for a reason; a blank one is none.
  for (const reason of [undefined, "", "   "]) {
    const refused = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { ...body, reason } });
    assert.equal(refused.answer.status, 400);
    assert.equal(refused.answer.body.error.reason, "reason_required");
    assert.equal(refused.answer.body.error.fieldErrors.reason, "required");
    assert.equal(refused.answer.body.error.step, "bld");
    assert.deepEqual(refused.changed, []);
  }
  assert.deepEqual((await store.phaseApprovers({ projectId: project.id, phase: "implementation" })).map((row) => row.user_id), [anak.id], "Build was not written");
  assert.deepEqual((await store.phaseApprovers({ projectId: project.id, phase: "testing" })).map((row) => row.user_id), [anak.id], "Testing was not written either");
  // A reason too long, or not text, is refused before anything else.
  const long = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { ...body, reason: "x".repeat(501) } });
  assert.deepEqual([long.answer.status, long.answer.body.error.fieldErrors.reason], [400, "too_long"]);
  const odd = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { ...body, reason: 7 } });
  assert.deepEqual([odd.answer.status, odd.answer.body.error.fieldErrors.reason], [400, "invalid"]);
  // Another step can change while Build's card waits, with no reason.
  const other = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { approvers: [{ userId: anak.id, approverFor: every }, { userId: dev.id, approverFor: ["tst"] }] } });
  assert.equal(other.answer, null);
  assert.deepEqual(other.changed, ["testing"]);
  const row = (await store.auditTrail(internal.id)).find((event) => event.action === "project.approvers" && String(event.detail).startsWith("testing:"));
  assert.doesNotMatch(row.detail, /card waiting|reason/, "no card, no reason: recorded as before");
});

// CD-050 (owner, 19 Dec 2026): an organisation admin replaces an approver
// while the step's card waits, with a written reason.
async function waitingBuild() {
  const world = await setup();
  const { store, internal, anak, dev, project, person } = world;
  // Lee: a PM on the project, not an organisation admin; his role may edit approvals.
  const lee = await store.createUser({ displayName: "Lee Lead" });
  await store.addMember({ orgId: internal.id, userId: lee.id });
  await store.assignRole({ userId: lee.id, role: "org_member", orgId: internal.id });
  await store.setJobRole({ orgId: internal.id, userId: lee.id, role: "pm" });
  await store.assignRole({ userId: lee.id, role: "project_member", orgId: internal.id, projectId: project.id });
  await store.linkIdentity({ userId: lee.id, provider: "clerk", tenant: ISSUER, externalId: "user_lee" });
  // Build: Dee approves it; everything else Anak.
  const before = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { approvers: [{ userId: anak.id, approverFor: every.filter((key) => key !== "bld") }, { userId: dev.id, approverFor: ["bld"] }] } });
  assert.equal(before.answer, null);
  const card = await store.recordGateCard({ projectKey: "acme", stage: "implementation", pr: 1, headSha: "abc", channelId: "web:acme", threadTs: "1.1", messageTs: "1.2", orgId: internal.id, projectId: project.id });
  const open = await store.openGateCardOfStep({ orgId: internal.id, projectId: project.id, projectKey: "acme", stage: "implementation" });
  assert.ok(open?.id, "Build's card waits");
  assert.ok((await store.rolesOf(anak.id, { orgId: internal.id })).organization.includes("org_admin"), "Anak is an organisation admin here");
  return { ...world, lee, card: card ?? open, open, leePerson: { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_lee" } } };
}
const decide = (store, internal, externalId, phase = "implementation") => authorizer(store)({ place: { kind: "web", orgId: internal.id }, identity: { provider: "clerk", tenant: ISSUER, externalId }, action: "phase.approve", projectKey: "acme", phase });
const replaceDee = (anak, lee) => ({ approvers: [{ userId: anak.id, approverFor: every.filter((key) => key !== "bld") }, { userId: lee.id, approverFor: ["bld"] }] });

test("an organisation admin with a reason replaces the approver of a step whose card waits: the card goes to the new approver", async () => {
  const { store, internal, anak, dev, lee, project, person, open } = await waitingBuild();
  assert.equal((await decide(store, internal, "user_dev")).allowed, true, "Dee decides Build before");
  const reason = "  Dee is on leave until January; Lee reviews the build.  ";
  const saved = await saveApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { ...replaceDee(anak, lee), reason }, readRegister: noRegister });
  assert.equal(saved.answer.status, 200);
  assert.deepEqual(saved.changed, ["implementation"], "the caller redraws Build's waiting Slack card");
  assert.deepEqual(saved.answer.body.stageApprovers.bld, [lee.id]);
  // The audit row: who, the project, the step, before and after, the card that waited and the reason.
  const row = (await store.auditTrail(internal.id)).find((event) => event.action === "project.approvers" && String(event.detail).includes("card waiting"));
  assert.equal(row.actor_user_id, anak.id);
  assert.equal(row.target, "acme");
  assert.equal(row.detail, `implementation: was web:${internal.id}:${dev.id}; now web:${internal.id}:${lee.id} (web); card waiting: ${open.id}; reason: "Dee is on leave until January; Lee reviews the build."`);
  // Dee is told, and the new approver is told the card is theirs.
  const notices = (await store.runMessages("acme", { orgId: internal.id })).filter((entry) => entry.structured?.type === "approvers_changed" && entry.structured.phase === "implementation");
  const notice = notices.at(-1);
  assert.match(notice.body, /^Dee Dev: you no longer approve Build of acme\. .+ changed its approvers to Lee Lead\./);
  assert.match(notice.body, /The card waiting for a decision on Build now goes to Lee Lead: they decide\. Approvals given on it by people who no longer approve this step don't count\./);
  assert.match(notice.body, /Reason: Dee is on leave until January; Lee reviews the build\.$/);
  assert.deepEqual({ cardId: notice.structured.cardId, reason: notice.structured.reason, removed: notice.structured.removed.length, added: notice.structured.added.length }, { cardId: open.id, reason: "Dee is on leave until January; Lee reviews the build.", removed: 1, added: 1 });
  // Whoever decides is read at the decision: Lee now, not Dee.
  assert.equal((await decide(store, internal, "user_lee")).allowed, true);
  const dee = await decide(store, internal, "user_dev");
  assert.equal(dee.allowed, false);
  assert.match(dee.reason, /decided by the approvers named for it/);
  // The card still waits, and its earlier records are kept.
  assert.ok(await store.openGateCardOfStep({ orgId: internal.id, projectId: project.id, projectKey: "acme", stage: "implementation" }));
});

test("someone who may edit approvals but is not an organisation admin is refused while the card waits, reason or not (409 card_waiting)", async () => {
  const { store, internal, anak, dev, lee, project, leePerson } = await waitingBuild();
  assert.equal((await approvalsFor(store, leePerson, { orgId: internal.id, projectKey: "acme" })).canManage, true, "Lee's PM role may edit this project's approvals");
  for (const reason of [undefined, "Dee is away."]) {
    const refused = await putApprovals(store, leePerson, { orgId: internal.id, projectKey: "acme", body: { ...replaceDee(anak, lee), reason } });
    assert.equal(refused.answer.status, 409);
    assert.equal(refused.answer.body.error.reason, "card_waiting");
    assert.equal(refused.answer.body.error.step, "bld");
    assert.match(refused.answer.body.error.message, /Build of acme has a card waiting for a decision, so its approvers can't change until that card is decided or replaced\. Nothing was changed\. An organisation admin can still replace them, with a written reason\./);
  }
  assert.deepEqual((await store.phaseApprovers({ projectId: project.id, phase: "implementation" })).map((row) => row.user_id), [dev.id], "nothing was written");
  // Without a card waiting, Lee changes another step as before, with no reason.
  const other = await putApprovals(store, leePerson, { orgId: internal.id, projectKey: "acme", body: { approvers: [{ userId: anak.id, approverFor: every.filter((key) => key !== "bld") }, { userId: dev.id, approverFor: ["bld", "tst"] }, { userId: lee.id, approverFor: [] }] } });
  assert.equal(other.answer, null);
  assert.deepEqual(other.changed, ["testing"]);
});

test("an unknown person is refused (fail closed)", async () => {
  const { store, internal, anak, lee } = await waitingBuild();
  const stranger = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_nobody" } };
  const refused = await putApprovals(store, stranger, { orgId: internal.id, projectKey: "acme", body: { ...replaceDee(anak, lee), reason: "Dee is away." } });
  assert.equal(refused.answer.status, 403);
  const noActor = await putApprovals(store, { identity: { provider: "clerk", tenant: ISSUER, externalId: "" } }, { orgId: internal.id, projectKey: "acme", body: { ...replaceDee(anak, lee), reason: "Dee is away." } });
  assert.equal(noActor.answer.status, 403);
});

test("a delegate agent of the approver taken off is refused on that card from then on", async () => {
  const { store, internal, anak, dev, lee, project, person } = await waitingBuild();
  const agent = await store.createAgent({ orgId: internal.id, name: "Dee's helper", createdBy: dev.id });
  await store.createAgentGrant({ orgId: internal.id, agentId: agent.id, grantorUserId: dev.id, projectId: project.id, phases: ["implementation"], actions: ["phase.approve"] });
  const asAgent = () => authorizer(store)({ place: { kind: "web", orgId: internal.id }, identity: { provider: "agent", externalId: agent.id }, action: "phase.approve", projectKey: "acme", phase: "implementation" });
  assert.equal((await asAgent()).allowed, true, "while Dee approves Build, her delegate agent may");
  const saved = await putApprovals(store, person, { orgId: internal.id, projectKey: "acme", body: { ...replaceDee(anak, lee), reason: "Dee is on leave." } });
  assert.equal(saved.answer, null);
  const refused = await asAgent();
  assert.equal(refused.allowed, false);
  assert.equal(refused.code, "grantor-refused", "the grant is checked against the current approvers at every use");
});
