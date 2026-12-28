// Saving a project's approvers on the web: bad input and the rule's edges
// (lib/web-approvals.mjs putApprovals).
import assert from "node:assert/strict";
import test from "node:test";
import { approvalsFor, putApprovals } from "../lib/web-approvals.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const every = ["tor", "plan", "srs", "arc", "iss", "bld", "tst", "uat", "rel", "cls"];

async function setup() {
  const { store, anak, internal } = await platformFixture();
  const orgId = internal.id;
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  await store.setJobRole({ orgId, userId: anak.id, role: "pm" });
  const project = await store.createProject({ orgId, key: "acme", workflowDefinition: "iso", repository: "org/acme", createdBy: anak.id });
  await store.assignRole({ userId: anak.id, role: "project_member", orgId, projectId: project.id });
  const member = async (displayName, role) => {
    const user = await store.createUser({ displayName });
    await store.addMember({ orgId, userId: user.id });
    if (role) await store.setJobRole({ orgId, userId: user.id, role });
    await store.assignRole({ userId: user.id, role: "project_member", orgId, projectId: project.id });
    return user;
  };
  const person = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } };
  const put = (body, more = {}) => putApprovals(store, person, { orgId, projectKey: "acme", body, ...more });
  const buildApprovers = async () => (await store.phaseApprovers({ projectId: project.id, phase: "implementation" })).map((row) => row.user_id);
  const view = () => approvalsFor(store, person, { orgId, projectKey: "acme" });
  return { store, anak, member, put, view, buildApprovers };
}

// One database for the refusals: a refused save writes nothing.
let shared = null;
const refusals = () => (shared ??= setup());

test("a body without a list of members is refused, and nothing is written", async () => {
  const { put, buildApprovers } = await refusals();
  for (const body of [undefined, null, {}, { approvers: null }, { approvers: "everyone" }]) {
    const { answer, changed } = await put(body);
    assert.deepEqual([answer.status, answer.body.error.fieldErrors, changed], [400, { approvers: "required" }, []]);
  }
  assert.deepEqual(await buildApprovers(), []);
});

test("a step the project does not have, or a member entry that names no one, is refused", async () => {
  const { anak, put, buildApprovers } = await refusals();
  for (const step of ["implementation", "zzz", "constructor", null]) {
    const { answer } = await put({ approvers: [{ userId: anak.id, approverFor: [...every, step] }] });
    assert.deepEqual([answer.status, answer.body.error.fieldErrors, answer.body.error.userId], [400, { approvers: "unknown_step" }, anak.id]);
  }
  for (const entry of [null, {}, { approverFor: every }]) {
    const { answer } = await put({ approvers: [{ userId: anak.id, approverFor: every }, entry] });
    assert.deepEqual([answer.status, answer.body.error.fieldErrors, answer.body.error.userId], [400, { approvers: "unknown_member" }, null]);
  }
  assert.deepEqual(await buildApprovers(), []);
});

test("a rule for something that is not a step is refused, also when it is a name every object has", async () => {
  const { anak, put, buildApprovers } = await refusals();
  for (const key of ["zzz", "constructor", "toString"]) {
    const { answer } = await put({ approvers: [{ userId: anak.id, approverFor: every }], policies: { [key]: "all" } });
    assert.deepEqual([answer?.status, answer?.body.error.fieldErrors], [400, { policies: "invalid" }], key);
  }
  assert.deepEqual(await buildApprovers(), []);
});

test("a member with no role in the organization can't be made an approver", async () => {
  const { anak, member, put, buildApprovers } = await refusals();
  const guest = await member("Gus Guest", null);
  const { answer, changed } = await put({ approvers: [{ userId: anak.id, approverFor: every }, { userId: guest.id, approverFor: ["bld"] }] });
  assert.equal(answer.status, 400);
  assert.deepEqual([answer.body.error.fieldErrors.approvers, answer.body.error.userId, answer.body.error.step], ["approver_not_allowed", guest.id, "bld"]);
  assert.match(answer.body.error.message, /^Gus Guest has no role in /);
  assert.deepEqual([changed, await buildApprovers()], [[], []]);
});

test("a person listed twice counts once, so \"all\" does not hold for them alone", async () => {
  const { anak, put, view, buildApprovers } = await setup();
  const { answer } = await put({ approvers: [{ userId: anak.id, approverFor: every }, { userId: anak.id, approverFor: ["bld", "bld"] }], policies: { bld: "all" } });
  assert.equal(answer, null);
  assert.deepEqual(await buildApprovers(), [anak.id]);
  assert.deepEqual((await view()).stagePolicies, {});
});

test("\"all\" is kept when no rule is sent, changes alone to \"any\", and falls away with the second approver", async () => {
  const { anak, member, put, view } = await setup();
  const dee = await member("Dee Dev", "dev");
  const both = [{ userId: anak.id, approverFor: every }, { userId: dee.id, approverFor: ["bld"] }];
  await put({ approvers: both, policies: { bld: "all" } });
  assert.deepEqual((await view()).stagePolicies, { bld: "all" });
  assert.deepEqual(await put({ approvers: both }), { answer: null, changed: [] });
  // The order in which the people are listed is not a change.
  assert.deepEqual(await put({ approvers: [...both].reverse() }), { answer: null, changed: [] });
  assert.deepEqual(await put({ approvers: both, policies: { bld: "any" } }), { answer: null, changed: ["implementation"] });
  await put({ approvers: both, policies: { bld: "all" } });
  assert.deepEqual(await put({ approvers: [both[0]] }), { answer: null, changed: ["implementation"] });
  assert.deepEqual((await view()).stagePolicies, {});
});
