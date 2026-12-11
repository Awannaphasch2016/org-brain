// Owner, 2026-12-10 (org-brain-ui #40): a project's setup on the web is
// Slack's setup: the same rows, steps and team rules, driven from the web.
import assert from "node:assert/strict";
import test from "node:test";
import { openSetup, setSetupMember, removeSetupMember, setupBlocker, setupView } from "../lib/project-team.mjs";
import { setupAction, setupShape } from "../lib/web-api.mjs";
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

test("a setup needs project.create; without Slack the person is named by web id, and without a channel the setup gets a web thread", async () => {
  const noChannel = await setup({ channel: false });
  const started = [];
  const recording = { ...fakeSetup(noChannel.store), start: async (at) => { started.push(at); throw new Error("stop here"); } };
  await setupAction(noChannel.store, noChannel.person, { orgId: noChannel.internal.id, kind: "start", setup: recording }).catch(() => null);
  assert.equal(started[0].channelId, "", "no Slack channel: the setup asks for a web thread");
  assert.equal(started[0].orgId, noChannel.internal.id);

  const { store, internal } = await setup();
  const web = await store.createUser({ displayName: "Web Only" });
  await store.linkIdentity({ userId: web.id, provider: "clerk", tenant: ISSUER, externalId: "user_web" });
  await store.addMember({ orgId: internal.id, userId: web.id });
  await store.setJobRole({ orgId: internal.id, userId: web.id, role: "pm" });
  const seen = [];
  const watching = { ...fakeSetup(store), start: async (at) => { seen.push(at); throw new Error("stop here"); } };
  await setupAction(store, { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_web" } }, { orgId: internal.id, kind: "start", setup: watching }).catch(() => null);
  assert.equal(seen[0].slackUserId, `web:${internal.id}:${web.id}`, "a person without Slack starts it under their web id");
  assert.equal(seen[0].channelId, "C1", "in the organization's Slack channel, so its Slack people can take part");

  const dev = await store.createUser({ displayName: "Dev" });
  await store.linkIdentity({ userId: dev.id, provider: "clerk", tenant: ISSUER, externalId: "user_dev" });
  await store.addMember({ orgId: internal.id, userId: dev.id });
  await store.setJobRole({ orgId: internal.id, userId: dev.id, role: "dev" });
  assert.equal((await setupAction(store, { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_dev" } }, { orgId: internal.id, kind: "start", setup: fakeSetup(store) })).answer.status, 403, "only roles allowed to start a project");
});

test("a setup in a web thread lists everyone by web id, and becomes its project's thread", async () => {
  const { store, anak, internal } = await setup({ channel: false });
  const web = await store.createUser({ displayName: "Web Only" });
  await store.addMember({ orgId: internal.id, userId: web.id });
  await store.setJobRole({ orgId: internal.id, userId: web.id, role: "sa" });
  const place = { kind: "web", orgId: internal.id, workspaceId: "", channelId: "web:setup-1" };
  const me = `web:${internal.id}:${anak.id}`;
  const opened = await openSetup(store, { place, threadTs: "1700000000.000001", slackId: me });
  assert.equal(opened.team[0].slackId, me, "the starter, by web id");
  assert.ok(opened.candidates.some((person) => person.slackId === `web:${internal.id}:${web.id}`), "a member who uses only the web can join the team");
  await store.updateSetup(opened.setup.id, { workflow: "iso" });
  const ticked = await setSetupMember(store, { place, threadTs: "1700000000.000001", slackId: `web:${internal.id}:${web.id}`, stages: ["srs"] });
  assert.deepEqual(ticked.team.find((person) => person.userId === web.id).stages, ["srs"]);

  await store.addRunMessage({ projectKey: "setup-1", kind: "reply", body: "Setup · step 1" });
  await store.renameWebThread({ from: "setup-1", to: "acme" });
  assert.equal((await store.runMessages("acme", { limit: 10 }))[0].body, "Setup · step 1");
  assert.equal((await store.setupById(opened.setup.id)).channel_id, "web:acme");
});

test("a setup whose project exists names it (org-brain-ui #23)", async () => {
  const { store, anak } = await setup();
  const row = { id: "s1", status: "done", step: "done", workflow: "iso", started_by: anak.id, project_name: "clinic-booking", project_title: "Clinic booking" };
  assert.equal((await setupShape(store, row, null)).projectId, "clinic-booking");
  assert.equal((await setupShape(store, { ...row, status: "creating", step: "creating" }, null)).projectId, null, "not before it exists");
});
