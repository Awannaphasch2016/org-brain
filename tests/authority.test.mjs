// W2-2 (owner-approved foundations plan, 19 Dec 2026): one authority policy,
// with history. mayDecide (lib/authority.mjs) is the only implementation:
// each role × each action gives the answer the rules say, every list of
// "who may" is derived from it, the no-database mode is one named branch,
// history answers "as of" a time, and no other module decides on its own.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { createAgent, agentIdentity, grantDecisions, revokeGrant } from "../lib/agent-delegation.mjs";
import { capabilities, decideWithoutDatabase, mayDecide, noDatabaseDeciders, OWNER_SLACK_ID, VIA } from "../lib/authority.mjs";
import { authorizer, phaseDeciders, projectActors, projectStarters } from "../lib/authorize.mjs";
import { gateApproverIds } from "../lib/gate-actions.mjs";
import { GATE_ACTIONS, PERMISSIONS } from "../lib/permissions.mjs";
import { getCapabilities } from "../lib/web-capabilities.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const PROJECT = "task-tracker-lite-1675";
const slack = (externalId) => ({ provider: "slack", tenant: WORKSPACE, externalId });
const human = (user) => ({ provider: "orgbrain", tenant: "", externalId: user.id });
const later = () => new Promise((resolve) => setTimeout(resolve, 5));

// The starting data (the owner: admin of the client organisation, PM, named
// for every step of its projects), plus a PM on no project, a Dev on the
// project, an AE on the project named for UAT, a Dev on no project, someone
// in no organisation, and a delegate agent of the AE.
async function world() {
  const fixture = await platformFixture();
  const { store, client } = fixture;
  const person = async (name, externalId, jobRole = null, inOrg = true) => {
    const user = await store.createUser({ displayName: name });
    await store.linkIdentity({ userId: user.id, provider: "slack", tenant: WORKSPACE, externalId });
    if (inOrg) {
      await store.addMember({ orgId: client.id, userId: user.id });
      await store.assignRole({ userId: user.id, role: "org_member", orgId: client.id });
      if (jobRole) await store.setJobRole({ orgId: client.id, userId: user.id, role: jobRole });
    }
    return user;
  };
  const pm = await person("PM on no project", "U0PM", "pm");
  const dev = await person("Dev on the project", "U0DEV", "dev");
  const ae = await person("AE named for UAT", "U0AE", "ae");
  const loose = await person("Dev on no project", "U0LOOSE", "dev");
  const outsider = await person("Outsider", "U0OUT", null, false);
  const project = await store.projectByKey(client.id, PROJECT);
  for (const user of [dev, ae]) await store.assignRole({ userId: user.id, role: "project_member", orgId: client.id, projectId: project.id });
  await store.setPhaseApprovers({ orgId: client.id, projectId: project.id, phase: "uat", userIds: [ae.id] });
  const made = await createAgent(store, { orgId: client.id, identity: human(ae), name: "AE's reviewer" });
  assert.equal(made.ok, true, made.reason);
  const granted = await grantDecisions(store, { orgId: client.id, identity: human(ae), agentId: made.agent.id, projectKey: PROJECT, phases: ["uat"], actions: ["phase.approve", "run.check"] });
  assert.equal(granted.ok, true, granted.reason);
  return { ...fixture, pm, dev, ae, loose, outsider, project, agent: made.agent, grant: granted.grant };
}

// The ladder: each role down the side, each action across.
const ACTIONS = [
  ["project.read", { projectKey: PROJECT }],
  ["thread.reply", { projectKey: PROJECT }],
  ["project.manage_access", { projectKey: PROJECT }],
  ["project.create", {}],
  ["run.check", { projectKey: PROJECT, phase: "uat" }],
  ["phase.approve", { projectKey: PROJECT, phase: "uat" }],
  ["phase.request_revision", { projectKey: PROJECT, phase: "uat" }],
  ["phase.approve", { projectKey: PROJECT, phase: "architecture" }],
  ["debug.start", {}],
  ["org.manage_members", {}],
  ["agent.own", {}],
  ["agent.manage", {}],
  ["platform.read_report", {}],
];
const Y = true;
const N = false;
// read reply manage create check approve-uat revise-uat approve-arch debug members own manage report
const LADDER = {
  owner: [Y, Y, Y, Y, Y, N, N, Y, Y, Y, Y, Y, Y],
  pmOffProject: [N, N, N, Y, N, N, N, N, N, N, Y, N, N],
  devOnProject: [Y, Y, N, N, Y, N, N, N, N, N, Y, N, N],
  aeNamedForUat: [Y, Y, N, N, Y, Y, Y, N, N, N, Y, N, N],
  devOffProject: [N, N, N, N, N, N, N, N, N, N, Y, N, N],
  outsider: [N, N, N, N, N, N, N, N, N, N, N, N, N],
  delegateAgentOfAe: [N, N, N, N, Y, Y, N, N, N, N, N, N, N],
};

test("role ladder: each role × each action is allowed or refused as the rules say, and names its record", async () => {
  const w = await world();
  const actors = {
    owner: slack(OWNER_SLACK_ID),
    pmOffProject: slack("U0PM"),
    devOnProject: slack("U0DEV"),
    aeNamedForUat: slack("U0AE"),
    devOffProject: slack("U0LOOSE"),
    outsider: slack("U0OUT"),
    delegateAgentOfAe: agentIdentity(w.agent.id),
  };
  const place = { kind: "web", orgId: w.client.id };
  const authorize = authorizer(w.store);
  for (const [who, expected] of Object.entries(LADDER)) {
    for (const [index, [action, subject]] of ACTIONS.entries()) {
      const label = `${who} ${action}${subject.phase ? ` ${subject.phase}` : ""}`;
      const decided = await mayDecide(w.store, actors[who], action, { place, ...subject });
      assert.equal(decided.allowed, expected[index], `${label}: ${decided.reason}`);
      assert.equal(typeof decided.reason, "string", `${label} says why`);
      if (decided.allowed) assert.ok(Object.values(VIA).includes(decided.via?.record), `${label} names the record that grants it`);
      else assert.equal(decided.via, null, `${label}: a refusal names no record`);
      // authorize() is mayDecide with the older call shape: the same answer.
      const asked = await authorize({ place, identity: actors[who], action, projectKey: subject.projectKey ?? null, phase: subject.phase ?? null });
      assert.equal(asked.allowed, decided.allowed, `${label} through authorize()`);
      assert.deepEqual(asked.via, decided.via, `${label} through authorize()`);
    }
  }
  // The records named.
  const via = async (identity, action, subject) => (await mayDecide(w.store, identity, action, { place, ...subject })).via;
  assert.deepEqual(await via(actors.aeNamedForUat, "phase.approve", { projectKey: PROJECT, phase: "uat" }), { record: "step_approver", project: PROJECT, phase: "uat", userId: w.ae.id, jobRole: "ae" });
  assert.deepEqual(await via(actors.owner, "project.read", { projectKey: PROJECT }), { record: "role", role: "org_admin", scope: "organization" });
  assert.deepEqual(await via(actors.devOnProject, "thread.reply", { projectKey: PROJECT }), { record: "role", role: "project_member", scope: "project" });
  assert.deepEqual(await via(actors.pmOffProject, "project.create", {}), { record: "job_role", role: "pm", action: "project.create" });
  assert.deepEqual(await via(actors.owner, "platform.read_report", {}), { record: "role", role: "platform_owner", scope: "platform" });
  // A delegate agent's decision is traced to the grant, the delegate agent
  // and the person, with the person's own record inside.
  const delegated = await mayDecide(w.store, actors.delegateAgentOfAe, "phase.approve", { place, projectKey: PROJECT, phase: "uat" });
  assert.deepEqual(delegated.via, { record: "agent_grant", grant: w.grant.id, agent: w.agent.id, grantor: w.ae.id, person: { record: "step_approver", project: PROJECT, phase: "uat", userId: w.ae.id, jobRole: "ae" } });
  assert.equal(delegated.onBehalfOf.id, w.ae.id);
});

test("CD-050: while a step's card waits, only an organisation admin may replace its approvers", async () => {
  const w = await world();
  const place = { kind: "web", orgId: w.client.id };
  await w.store.setJobRole({ orgId: w.client.id, userId: w.dev.id, role: "pm" });
  const pmOnProject = slack("U0DEV");
  assert.equal((await mayDecide(w.store, pmOnProject, "project.manage_access", { place, projectKey: PROJECT })).allowed, true, "a PM on the project edits approvals");
  const waiting = await mayDecide(w.store, pmOnProject, "project.manage_access", { place, projectKey: PROJECT, cardWaiting: true });
  assert.equal(waiting.allowed, false);
  assert.equal(waiting.code, "card-waiting");
  const admin = await mayDecide(w.store, slack(OWNER_SLACK_ID), "project.manage_access", { place, projectKey: PROJECT, cardWaiting: true });
  assert.equal(admin.allowed, true);
  assert.deepEqual(admin.via, { record: "role", role: "org_admin", scope: "organization" });
});

test("every list of who may is derived from mayDecide", async () => {
  const w = await world();
  const place = { kind: "web", orgId: w.client.id };
  const members = await w.store.activeMembers(w.client.id, { tenant: WORKSPACE });
  const allowedOf = async (action, subject) => {
    const out = [];
    for (const member of members) if ((await mayDecide(w.store, human({ id: member.user_id }), action, { place, ...subject })).allowed) out.push(member.external_id);
    return out.filter(Boolean).sort();
  };
  const slackOnly = (list) => list.filter((id) => !String(id).startsWith("web:")).sort();
  assert.deepEqual(slackOnly(await projectActors(w.store)({ projectKey: PROJECT, tenant: WORKSPACE })), await allowedOf("thread.reply", { projectKey: PROJECT }));
  assert.deepEqual(slackOnly(await projectStarters(w.store)({ tenant: WORKSPACE })), await allowedOf("project.create", {}));
  for (const phase of ["uat", "architecture", "tor"]) {
    assert.deepEqual(slackOnly(await phaseDeciders(w.store)({ projectKey: PROJECT, phase, tenant: WORKSPACE })), await allowedOf("phase.approve", { projectKey: PROJECT, phase }), phase);
  }
});

test("without the database: one named branch, the owner alone decides", async () => {
  assert.deepEqual(noDatabaseDeciders(), [OWNER_SLACK_ID]);
  assert.deepEqual(gateApproverIds({ FACTORY_GATE_APPROVER_IDS: "U0OTHER" }), [OWNER_SLACK_ID], "gateApproverIds is the branch's list; no setting widens it");
  for (const action of [...new Set(Object.values(GATE_ACTIONS)), "debug.start"]) {
    const owner = await mayDecide(null, slack(OWNER_SLACK_ID), action);
    assert.equal(owner.allowed, true, action);
    assert.deepEqual(owner.via, { record: "no_database", decider: OWNER_SLACK_ID });
    assert.equal(decideWithoutDatabase(OWNER_SLACK_ID, action).allowed, true, `${action} by bare Slack id`);
    for (const other of [slack("U0OTHER"), slack(""), { provider: "agent", externalId: OWNER_SLACK_ID }]) {
      assert.equal((await mayDecide(null, other, action)).allowed, false, `${action} by ${other.provider}:${other.externalId}`);
    }
  }
  // Nothing else is decided without the database, by the owner either.
  for (const action of Object.keys(PERMISSIONS).filter((key) => !Object.values(GATE_ACTIONS).includes(key) && key !== "debug.start")) {
    assert.equal((await mayDecide(null, slack(OWNER_SLACK_ID), action)).allowed, false, action);
  }
});

test("history: who could decide as of a time, from append-only records", async () => {
  const w = await world();
  const place = { kind: "web", orgId: w.client.id };
  const approve = (identity, asOf) => mayDecide(w.store, identity, "phase.approve", { place, projectKey: PROJECT, phase: "uat" }, { asOf });
  await later();
  const before = new Date();
  await later();
  // UAT's approver is replaced, and the AE's grant taken back.
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: w.project.id, phase: "uat", userIds: [w.dev.id] });
  await revokeGrant(w.store, { orgId: w.client.id, identity: human(w.ae), grantId: w.grant.id });
  await later();
  const after = new Date();
  assert.equal((await approve(slack("U0AE"))).allowed, false, "now: the AE is no longer named");
  assert.equal((await approve(slack("U0AE"), before)).allowed, true, "as of before: the AE was named");
  assert.equal((await approve(slack("U0AE"), before)).via.record, "step_approver");
  assert.equal((await approve(slack("U0DEV"), before)).allowed, false, "as of before: the Dev was not");
  assert.equal((await approve(slack("U0DEV"), after)).allowed, true, "as of after: the Dev is");
  assert.equal((await approve(slack("U0DEV"))).allowed, true);
  const agent = agentIdentity(w.agent.id);
  assert.equal((await approve(agent)).allowed, false, "now: the grant was taken back (and its person is no longer named)");
  const then = await approve(agent, before);
  assert.equal(then.allowed, true, `as of before, through the grant: ${then.reason}`);
  assert.equal(then.via.grant, w.grant.id);
  // A job role taken away later does not change the answer as of before.
  await w.store.setJobRole({ orgId: w.client.id, userId: w.dev.id, role: null });
  assert.equal((await approve(slack("U0DEV"))).allowed, false, "with no role, nobody is eligible");
  assert.equal((await approve(slack("U0DEV"), after)).allowed, true, "as a Dev, as of after");
  // Before the history began, the answer is unknown, never a guess.
  const early = await approve(slack("U0AE"), new Date("2020-01-01T00:00:00Z"));
  assert.equal(early.allowed, false);
  assert.equal(early.unknown, true);
  assert.equal(early.code, "unknown");
  // valid_from and valid_to of each record.
  const periods = (await w.db.query("select valid_from, valid_to from authority_periods where kind = 'step_approver' and project_id = $1 and phase = 'uat' and user_id = $2 order by valid_from", [w.project.id, w.ae.id])).rows;
  assert.ok(periods.length >= 2 && periods.at(-2).valid_to, "the AE's naming ended when it was replaced");
  // Append-only: the database refuses to change or remove a record.
  await assert.rejects(w.db.query("update authority_records set change = 'granted'"), /append-only/);
  await assert.rejects(w.db.query("delete from authority_records"), /append-only/);
});

test("capabilities: the UI asks the server what the signed-in person may do", async () => {
  const w = await world();
  const ae = { identity: slack("U0AE") };
  const answer = await getCapabilities(w.store, ae, { orgId: w.client.id, projectKey: PROJECT, step: "uat" });
  assert.equal(answer.status, 200);
  const byAction = Object.fromEntries(answer.body.actions.map((entry) => [entry.action, entry]));
  assert.equal(byAction["phase.approve"].allowed, true);
  assert.equal(byAction["phase.approve"].via.record, "step_approver");
  assert.equal(byAction["project.manage_access"].allowed, false);
  assert.equal(byAction["agent.own"].allowed, true);
  // The same answers as mayDecide, action by action.
  const direct = await capabilities(w.store, ae.identity, { place: { kind: "web", orgId: w.client.id }, projectKey: PROJECT, phase: "uat" });
  assert.deepEqual(answer.body.actions, direct);
  // Without a project, no project action is listed; without a step, no gate decision.
  const orgOnly = await getCapabilities(w.store, ae, { orgId: w.client.id });
  assert.ok(orgOnly.body.actions.every((entry) => entry.scope !== "project"));
  const noStep = await getCapabilities(w.store, ae, { orgId: w.client.id, projectKey: PROJECT });
  assert.ok(noStep.body.actions.every((entry) => !entry.action.startsWith("phase.")));
  assert.equal((await getCapabilities(w.store, { identity: slack("U0OUT") }, { orgId: w.client.id })).status, 403, "only a member asks");
  assert.equal((await getCapabilities(w.store, ae, { orgId: w.client.id, projectKey: "no-such-project" })).status, 404);
  assert.equal((await getCapabilities(w.store, ae, { orgId: w.client.id, step: "uat" })).status, 400, "a step needs its project");
});

// The structural test: no module but lib/authority.mjs decides authority on
// its own. Each pattern is a way of deciding; a file outside the list that
// uses one fails this test. The listed files use them for something else,
// said next to each.
const DECIDING = [
  { pattern: /\.activeAgentGrants\(/, what: "reads the grants that let a delegate agent act", allowed: { "lib/authority.mjs": "the policy" } },
  { pattern: /\.phaseApprovers\(/, what: "reads who is named for a step", allowed: { "lib/authority.mjs": "the policy", "lib/platform-seed.mjs": "applies the starting data", "lib/project-access.mjs": "shows who is named (accessView), deciding nothing", "lib/web-api.mjs": "shows a waiting card's approvals so far (getCard), deciding nothing" } },
  { pattern: /\broleCan\(/, what: "asks whether a role's definition holds an action", allowed: { "lib/authority.mjs": "the policy", "lib/job-roles.mjs": "defines it" } },
  { pattern: /\.roleDefinitions\(/, what: "reads what each role is eligible for", allowed: { "lib/authority.mjs": "the policy", "lib/project-access.mjs": "shows and edits the definitions, and who may be named for a step", "lib/project-team.mjs": "names a new project's team: which steps a role may be named for" } },
  { pattern: /\.roles\.includes\(|\.includes\("org_admin"\)/, what: "checks a held role", allowed: { "lib/authority.mjs": "the policy", "lib/web-api.mjs": "keeps the last admin of an organisation (record upkeep)", "lib/project-access.mjs": "shows and changes who is admin (record upkeep)", "lib/slack-install.mjs": "keeps the last admin of an organisation (record upkeep)" } },
  { pattern: /U0CFRUV378D/, what: "names the owner as a decider", allowed: { "lib/authority.mjs": "the no-database branch" } },
  { pattern: /PERMISSIONS\[[^\]]+\]\??\.roles/, what: "reads which roles the catalogue lists for an action", allowed: { "lib/authority.mjs": "the policy" } },
];

test("no other module decides authority on its own", async () => {
  const root = new URL("..", import.meta.url);
  const files = [];
  const walk = async (dir) => {
    for (const entry of await readdir(new URL(dir, root), { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".") || entry.name === "sandbox") continue;
      if (entry.isDirectory()) await walk(`${dir}${entry.name}/`);
      else if (/\.(mjs|ts)$/.test(entry.name) && !entry.name.endsWith(".d.mts") && !entry.name.endsWith(".d.ts")) files.push(`${dir}${entry.name}`);
    }
  };
  await walk("lib/");
  await walk("agents/");
  const found = [];
  for (const file of files) {
    const text = await readFile(new URL(file, root), "utf8");
    for (const rule of DECIDING) if (rule.pattern.test(text) && !Object.hasOwn(rule.allowed, file)) found.push(`${file} ${rule.what}`);
  }
  assert.deepEqual(found, [], "ask mayDecide (lib/authority.mjs) instead");
  // The allowed list holds no file that no longer needs it.
  for (const rule of DECIDING) {
    for (const file of Object.keys(rule.allowed)) {
      const text = await readFile(new URL(file, root), "utf8");
      assert.ok(rule.pattern.test(text), `${file} no longer ${rule.what}: take it off the list`);
    }
  }
});

test("migration 045 copies the current records in once, rewriting none, and can run twice", async () => {
  const { emptyDatabase, seedData } = await import("./platform-harness.mjs");
  const { MIGRATIONS } = await import("../lib/platform-schema.mjs");
  const { applySeed } = await import("../lib/platform-seed.mjs");
  const db = await emptyDatabase();
  const history = MIGRATIONS.find((migration) => migration.id === "045-authority-history");
  for (const migration of MIGRATIONS) if (migration !== history) for (const statement of migration.statements) await db.query(statement, []);
  await applySeed(db, await seedData());
  const count = async (sql) => Number((await db.query(sql, [])).rows[0].n);
  const before = { approvers: await count("select count(*) as n from phase_approvers"), roles: await count("select count(*) as n from role_assignments"), members: await count("select count(*) as n from memberships") };
  for (let time = 0; time < 2; time += 1) for (const statement of history.statements) await db.query(statement, []);
  assert.equal(await count("select count(*) as n from authority_records where source = 'backfill' and kind = 'step_approver'"), before.approvers);
  assert.equal(await count("select count(*) as n from authority_records where source = 'backfill' and kind = 'role'"), before.roles);
  assert.equal(await count("select count(*) as n from authority_records where source = 'backfill' and kind = 'membership'"), before.members);
  assert.equal(await count("select count(*) as n from authority_records where source = 'live'"), 0, "nothing was changed by the migration");
  assert.equal(await count("select count(*) as n from phase_approvers"), before.approvers, "the current rows stay as they were");
});
