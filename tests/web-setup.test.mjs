// Owner, 2026-12-10 (org-brain-ui #40): a project's setup on the web is
// Slack's setup: the same rows, steps and team rules, driven from the web.
import assert from "node:assert/strict";
import test from "node:test";
import { openSetup, setSetupMember, removeSetupMember, setupBlocker, setupView } from "../lib/project-team.mjs";
import { setupAction } from "../lib/web-api.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const TEAM = "T0CFZ4ZT20Z";

// webSetup on the real setup store, without Slack.
function fakeSetup(store) {
  const place = (at) => ({ kind: "slack", workspaceId: at.teamId, channelId: at.channelId });
  const calls = [];
  let n = 0;
  const view = async (at, threadTs) => {
    const found = await setupView(store, { place: place(at), threadTs });
    return found ? { view: found, blocker: setupBlocker(found) } : null;
  };
  return {
    calls,
    async start(at) {
      n += 1;
      const threadTs = `100${n}.0`;
      const opened = await openSetup(store, { place: place(at), threadTs, slackId: at.slackUserId });
      await store.updateSetup(opened.setup.id, { workflow: "iso", step: "input" });
      return { threadTs, setupId: opened.setup.id, connections: [{ label: "Slack", ok: true }], blocked: [] };
    },
    view,
    async check(at, threadTs, id) { return { threadTs, setupId: id, connections: [], blocked: [] }; },
    async input(at, threadTs, given) {
      const found = await setupView(store, { place: place(at), threadTs });
      await store.updateSetup(found.setup.id, { webInput: given.text, webInputSource: given.source, projectTitle: "Clinic booking", step: "team" });
      calls.push(["input", given.source]);
    },
    async member(at, threadTs, slackId, stages) {
      if (stages === null) await removeSetupMember(store, { place: place(at), threadTs, slackId });
      else await setSetupMember(store, { place: place(at), threadTs, slackId, stages });
    },
    async plan(at, threadTs, named) { return { plan: { name: named ?? "clinic-booking", taken: false } }; },
    async create(at, threadTs, name) { calls.push(["create", name]); return { started: true, work: Promise.resolve() }; },
    async cancel(at, threadTs) {
      const found = await setupView(store, { place: place(at), threadTs });
      await store.updateSetup(found.setup.id, { status: "cancelled" });
      return { cancelled: true };
    },
  };
}

async function setup({ channel = true } = {}) {
  const fixture = await platformFixture();
  const { store, anak, internal } = fixture;
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  if (channel) await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: TEAM, channelId: "C1" });
  return { ...fixture, person: { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } } };
}

test("a setup started on the web walks Slack's steps and creates with the given input", async () => {
  const { store, anak, internal, person } = await setup();
  const fake = fakeSetup(store);
  const act = (kind, extra = {}) => setupAction(store, person, { orgId: internal.id, kind, setup: fake, ...extra });
  const started = (await act("start")).answer;
  assert.equal(started.status, 201);
  assert.equal(started.body.step, "input");
  assert.equal(started.body.workflow, "iso");
  assert.equal(started.body.team[0].userId, anak.id, "the person who started it is on its team");
  const id = started.body.id;

  assert.equal((await act("input", { setupId: id, body: { text: "  " } })).answer.status, 400);
  assert.match((await act("input", { setupId: id, body: { file: { name: "tor.pdf", text: "x" } } })).answer.body.error.message, /\.md or \.txt/);
  const given = (await act("input", { setupId: id, body: { file: { name: "tor.md", text: "# Clinic booking\nScope…" } } })).answer;
  assert.equal(given.status, 200);
  assert.deepEqual(given.body.input, { source: "tor.md", characters: "# Clinic booking\nScope…".length });
  assert.equal(given.body.step, "team");

  const tor = given.body.team[0].steps.find((step) => step.stage === "tor");
  assert.ok(tor, "each team member lists every step with what their role allows");
  const allowed = given.body.team[0].steps.filter((step) => step.state === "open").map((step) => step.stage);
  const ticked = (await act("member", { setupId: id, body: { userId: anak.id, stages: allowed } })).answer;
  assert.equal(ticked.status, 200);
  assert.deepEqual(ticked.body.uncovered, []);
  assert.equal((await act("member", { setupId: id, body: { userId: anak.id, stages: null } })).answer.status, 400, "the starter stays on the team");

  const listed = (await act("list")).answer;
  assert.deepEqual(listed.body.setups.map((entry) => entry.id), [id], "anyone allowed can continue an open setup");

  const planned = (await act("plan", { setupId: id, body: { name: "clinic-booking" } })).answer;
  assert.equal(planned.body.plan.name, "clinic-booking");
  const created = await act("create", { setupId: id, body: { name: "clinic-booking" } });
  assert.equal(created.answer.status, 202);
  assert.ok(created.follow);
  assert.deepEqual(fake.calls.at(-1), ["create", "clinic-booking"]);
});

test("a role that may not approve a step can't be ticked for it", async () => {
  const { store, internal, person } = await setup();
  const fake = fakeSetup(store);
  const dev = await store.createUser({ displayName: "Dev Person" });
  await store.addMember({ orgId: internal.id, userId: dev.id });
  await store.setJobRole({ orgId: internal.id, userId: dev.id, role: "dev" });
  await store.linkIdentity({ userId: dev.id, provider: "slack", tenant: TEAM, externalId: "U0DEV0001" });
  const id = (await setupAction(store, person, { orgId: internal.id, kind: "start", setup: fake })).answer.body.id;
  const refused = (await setupAction(store, person, { orgId: internal.id, setupId: id, kind: "member", body: { userId: dev.id, stages: ["closure"] }, setup: fake })).answer;
  assert.equal(refused.status, 400);
  assert.equal(refused.body.error.steps[0].stage, "closure");
});

test("a setup needs project.create, the organization's channel and the person's Slack account", async () => {
  const noChannel = await setup({ channel: false });
  assert.equal((await setupAction(noChannel.store, noChannel.person, { orgId: noChannel.internal.id, kind: "start", setup: fakeSetup(noChannel.store) })).answer.body.error.reason, "no_channel");

  const { store, internal } = await setup();
  const web = await store.createUser({ displayName: "Web Only" });
  await store.linkIdentity({ userId: web.id, provider: "clerk", tenant: ISSUER, externalId: "user_web" });
  await store.addMember({ orgId: internal.id, userId: web.id });
  await store.setJobRole({ orgId: internal.id, userId: web.id, role: "pm" });
  const webOnly = (await setupAction(store, { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_web" } }, { orgId: internal.id, kind: "start", setup: fakeSetup(store) })).answer;
  assert.equal(webOnly.body.error.reason, "slack_account_needed");

  const dev = await store.createUser({ displayName: "Dev" });
  await store.linkIdentity({ userId: dev.id, provider: "clerk", tenant: ISSUER, externalId: "user_dev" });
  await store.addMember({ orgId: internal.id, userId: dev.id });
  await store.setJobRole({ orgId: internal.id, userId: dev.id, role: "dev" });
  assert.equal((await setupAction(store, { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_dev" } }, { orgId: internal.id, kind: "start", setup: fakeSetup(store) })).answer.status, 403, "only roles allowed to start a project");
});
