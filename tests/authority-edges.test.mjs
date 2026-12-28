// The edges of who may do what: a delegate agent's grants and the person
// behind them, the records in force at one moment, and the refusals of the
// two surfaces that ask the policy (the Slack admin commands and the Agent
// Playground's web API). The role ladder itself is in authority.test.mjs.
import assert from "node:assert/strict";
import test from "node:test";
import { CAP_USD } from "../lib/agent-playground.mjs";
import { eligibleForSomeStep, eligibleOnNewProjects, historyAt, mayDecide } from "../lib/authority.mjs";
import { addPerson, liveChecks, organizationConnections, removePerson, runAdminCommand } from "../lib/slack-admin.mjs";
import { getPlaygroundRuns, postPlaygroundRun } from "../lib/web-playground.mjs";

const ORG = { id: "org-1", name: "Client" };
const PROJECT = { id: "project-1", key: "shop-1", org_id: ORG.id, created_at: "2026-12-10T00:00:00.000Z" };
const PLACE = { kind: "web", orgId: ORG.id };
const DELEGATE = { provider: "agent", tenant: "", externalId: "delegate-1" };
const personOf = (id) => ({ provider: "orgbrain", tenant: "", externalId: id });
const PAST = "2000-01-01T00:00:00.000Z";

// Two PMs; only the ones in `named` are named for a step.
function policyStore({ named = ["ann", "bob"], admins = [], memberStatus = "active", grants = [], ...overrides } = {}) {
  return {
    organizationById: async (id) => (id === ORG.id ? ORG : null),
    projectByKey: async (orgId, key) => (orgId === ORG.id && key === PROJECT.key ? PROJECT : null),
    projectsByKey: async () => [],
    userByIdentity: async ({ externalId }) => (["ann", "bob"].includes(externalId) ? { id: externalId, display_name: externalId } : null),
    membership: async () => ({ status: memberStatus, job_role: "pm" }),
    rolesOf: async (userId) => ({ platform: [], organization: admins.includes(userId) ? ["org_admin"] : ["org_member"], project: [] }),
    roleDefinitions: async () => ({}),
    projectMembers: async () => [],
    phaseApprovers: async () => named.map((id) => ({ user_id: id, external_id: id, job_role: "pm" })),
    agentById: async (id) => (id === DELEGATE.externalId ? { id, org_id: ORG.id, status: "active" } : null),
    activeAgentGrants: async () => grants,
    agentGrantsOf: async () => grants,
    ...overrides,
  };
}
const approveUat = { place: PLACE, projectKey: PROJECT.key, phase: "uat" };

// --- a delegate agent ------------------------------------------------------------

test("a delegate agent is refused an action nobody can delegate before anything is read", async () => {
  const unread = new Proxy({}, { get: (_target, name) => assert.fail(`read ${String(name)}`) });
  for (const action of ["org.manage_members", "agent.manage", "platform.read_report"]) {
    assert.equal((await mayDecide(unread, DELEGATE, action, { place: PLACE })).allowed, false, action);
  }
});

test("a delegate agent that is disabled, or of another organisation, is refused whatever its grants say", async () => {
  const grants = [{ id: "g1", grantor_user_id: "ann" }];
  assert.equal((await mayDecide(policyStore({ grants }), DELEGATE, "phase.approve", approveUat)).allowed, true, "the same grant works for an active one");
  for (const agent of [{ org_id: ORG.id, status: "disabled" }, { org_id: "org-2", status: "active" }, null]) {
    const store = policyStore({ grants, agentById: async () => agent });
    const decided = await mayDecide(store, DELEGATE, "phase.approve", approveUat);
    assert.deepEqual([decided.allowed, decided.via], [false, null]);
  }
});

test("each grant is checked against its own person: one who lost the right does not block another's grant", async () => {
  const grants = [{ id: "from-ann", grantor_user_id: "ann" }, { id: "from-bob", grantor_user_id: "bob" }];
  const decided = await mayDecide(policyStore({ named: ["bob"], grants }), DELEGATE, "phase.approve", approveUat);
  assert.equal(decided.allowed, true);
  assert.deepEqual([decided.via.grant, decided.via.grantor, decided.via.person.userId], ["from-bob", "bob", "bob"]);
  assert.equal(decided.onBehalfOf.id, "bob");

  const refused = await mayDecide(policyStore({ named: [], grants }), DELEGATE, "phase.approve", approveUat);
  assert.deepEqual([refused.allowed, refused.code, refused.via], [false, "grantor-refused", null]);
});

test("starting a project takes a standing grant that is in force and names the action", async () => {
  const standing = { id: "g1", grantor_user_id: "ann", project_id: null, revoked_at: null, expires_at: null, actions: ["project.create"] };
  const create = (grant) => mayDecide(policyStore({ grants: [grant] }), DELEGATE, "project.create", { place: PLACE });
  for (const grant of [standing, { ...standing, actions: ["*"] }, { ...standing, expires_at: "2999-01-01T00:00:00.000Z" }]) {
    const decided = await create(grant);
    assert.deepEqual([decided.allowed, decided.via?.grant], [true, "g1"]);
  }
  const notInForce = {
    "taken back": { revoked_at: PAST },
    expired: { expires_at: PAST },
    "for one project": { project_id: PROJECT.id },
    "for another action": { actions: ["phase.approve"] },
    "without actions": { actions: null },
  };
  for (const [why, change] of Object.entries(notInForce)) {
    const decided = await create({ ...standing, ...change });
    assert.deepEqual([decided.allowed, decided.code], [false, "no-grant"], why);
  }
});

// --- a person --------------------------------------------------------------------

test("a person is refused without an identity, an active membership, or a known action", async () => {
  const ask = (store, identity, action = "phase.approve") => mayDecide(store, identity, action, approveUat);
  assert.equal((await ask(policyStore(), personOf("ann"))).allowed, true);
  assert.equal((await ask(policyStore(), personOf(""))).allowed, false);
  assert.equal((await ask(policyStore(), null)).allowed, false);
  assert.equal((await ask(policyStore({ memberStatus: "revoked" }), personOf("ann"))).allowed, false);
  assert.equal((await ask(policyStore(), personOf("ann"), "phase.invented")).allowed, false);
});

test("a project of another organisation is refused to an admin; one the registry does not hold is theirs, but nobody decides its steps", async () => {
  const read = { place: PLACE, projectKey: "elsewhere" };
  const foreign = policyStore({ admins: ["ann"], projectsByKey: async () => [{ id: "p2", org_id: "org-2" }] });
  assert.equal((await mayDecide(foreign, personOf("ann"), "project.read", read)).allowed, false);

  const unregistered = policyStore({ admins: ["ann"] });
  const admin = await mayDecide(unregistered, personOf("ann"), "project.read", read);
  assert.deepEqual([admin.allowed, admin.unregistered, admin.project], [true, true, null]);
  assert.equal((await mayDecide(unregistered, personOf("bob"), "project.read", read)).allowed, false);
  const gate = await mayDecide(unregistered, personOf("ann"), "phase.approve", { ...read, phase: "uat" });
  assert.deepEqual([gate.allowed, gate.code], [false, "no-approvers"]);
});

test("what a role makes a person eligible to delegate", async () => {
  assert.deepEqual(eligibleOnNewProjects("run.check", []).via, { record: "role", role: "project_member" });
  assert.equal(eligibleOnNewProjects("debug.start", ["org_member"]).eligible, false);
  assert.deepEqual(eligibleOnNewProjects("debug.start", ["org_admin"]).via, { record: "role", role: "org_admin" });
  assert.equal(eligibleOnNewProjects("no.such.action", ["org_admin"]).eligible, false);

  const store = policyStore();
  assert.deepEqual(await eligibleForSomeStep(store, { orgId: ORG.id, jobRole: "pm" }), { eligible: true, via: { record: "job_role", role: "pm" } });
  assert.equal((await eligibleForSomeStep(store, { orgId: ORG.id, jobRole: null })).eligible, false);
});

// --- as of a time ----------------------------------------------------------------

test("a time before the history began is unknown, its first moment is answered, and a time that is not one is refused", async () => {
  const start = "2026-12-19T10:00:00.000Z";
  const ask = (asOf, historyStart = start) =>
    mayDecide(policyStore({ authorityHistoryStart: async () => historyStart, authorityRecordsAsOf: async () => [] }), personOf("ann"), "phase.approve", approveUat, { asOf });
  assert.equal((await ask("2026-12-19T09:59:59.999Z")).unknown, true);
  assert.equal((await ask(start, null)).unknown, true, "no history at all");
  const first = await ask(start);
  assert.deepEqual([first.allowed, first.unknown], [false, undefined], "answered from the records: no membership then");
  assert.equal((await ask("not a time")).code, "validation");
  assert.equal((await ask("")).code, "validation", "an empty time never means now");
});

test("the grants in force at a time: which projects each covers, and until when", async () => {
  const at = new Date("2026-12-20T00:00:00.000Z");
  const grant = (id, value, change = "granted") => ({
    kind: "agent_grant", change, org_id: ORG.id, agent_id: DELEGATE.externalId,
    value: { id, phases: ["uat"], actions: ["phase.approve"], created_at: "2026-12-01T00:00:00.000Z", expires_at: null, ...value },
  });
  const rows = [
    grant("everything", { covers: "all", phases: ["*"], actions: ["*"], created_at: "2026-12-03T00:00:00.000Z" }),
    grant("this project", { project_id: PROJECT.id }),
    grant("new projects, given before it", { covers: "new-projects", created_at: "2026-12-02T00:00:00.000Z" }),
    grant("new projects, given after it", { covers: "new-projects", created_at: "2026-12-11T00:00:00.000Z" }),
    grant("another project", { project_id: "project-2" }),
    grant("another step", { project_id: PROJECT.id, phases: ["srs"] }),
    grant("another action", { project_id: PROJECT.id, actions: ["phase.reject"] }),
    grant("ends at that moment", { project_id: PROJECT.id, expires_at: at.toISOString() }),
    grant("taken back", { project_id: PROJECT.id }, "revoked"),
  ];
  const history = historyAt(policyStore({ authorityRecordsAsOf: async () => rows }), at);
  await history.projectByKey(ORG.id, PROJECT.key);
  const active = await history.activeAgentGrants({ orgId: ORG.id, agentId: DELEGATE.externalId, projectId: PROJECT.id, phase: "uat", action: "phase.approve" });
  assert.deepEqual(active.map((entry) => entry.id), ["this project", "new projects, given before it", "everything"], "oldest first");
});

test("roles at a time are kept apart: platform, organisation, project", async () => {
  const role = (name, orgId = null, projectId = null) => ({ kind: "role", change: "granted", user_id: "ann", org_id: orgId, project_id: projectId, role: name });
  const rows = [role("platform_owner"), role("org_admin", ORG.id), role("project_member", ORG.id, PROJECT.id), role("org_member", "org-2"), role("project_viewer", ORG.id, "project-2")];
  const history = historyAt(policyStore({ authorityRecordsAsOf: async () => rows }), new Date("2026-12-20T00:00:00.000Z"));
  assert.deepEqual(await history.rolesOf("ann", { orgId: ORG.id, projectId: PROJECT.id }), { platform: ["platform_owner"], organization: ["org_admin"], project: ["project_member"] });
  assert.deepEqual((await history.rolesOf("ann", { orgId: ORG.id })).project, [], "no project named, no project roles");
});

// --- the Slack admin commands -----------------------------------------------------

test("a refused admin command reads and changes nothing", async () => {
  const untouched = new Proxy({}, { get: (_target, name) => assert.fail(`touched ${String(name)}`) });
  const asked = [];
  const refuse = async ({ action }) => (asked.push(action), { allowed: false });
  refuse.member = async () => (asked.push("member"), { allowed: false });
  const commands = [
    [{ kind: "approve-workspace", workspaceId: "T1", organizationKey: "client" }, "platform.approve_installation"],
    [{ kind: "pending-workspaces" }, "platform.approve_installation"],
    [{ kind: "add-member", slackUserId: "U1", role: "org_admin" }, "org.manage_members"],
    [{ kind: "remove-member", slackUserId: "U1" }, "org.manage_members"],
    [{ kind: "set-role", slackUserId: "U1", jobRole: "pm" }, "org.manage_roles"],
    [{ kind: "roles" }, "member"],
    [{ kind: "check-connections" }, "org.manage_integrations"],
  ];
  for (const [command, action] of commands) {
    asked.length = 0;
    const answer = await runAdminCommand(command, { store: untouched, authorize: refuse, place: PLACE, identity: personOf("ann"), key: "key", checks: untouched });
    assert.match(answer, /^Only /, command.kind);
    assert.deepEqual(asked, [action], command.kind);
  }
});

test("the people and connections of a place with no organisation cannot be read or changed", async () => {
  const store = { organizationForPlace: async () => null };
  const request = { place: { kind: "slack", workspaceId: "T1", channelId: "C1" }, slackId: "U1", role: "pm", checks: {} };
  for (const work of [addPerson, removePerson, organizationConnections]) await assert.rejects(work(store, request), /not connected to an organisation/, work.name);
});

test("a live check without what it needs fails before any request is sent", async () => {
  const checks = liveChecks({ env: {}, slackToken: async () => null, fetchImpl: () => assert.fail("a request was sent") });
  await assert.rejects(checks.slack(), /no token/);
  await assert.rejects(checks.github({ installation_ref: "1" }), /GitHub App is not set up/);
  const withApp = liveChecks({ env: { GITHUB_APP_ID: "1", GITHUB_APP_PRIVATE_KEY: "unused" }, slackToken: async () => null, fetchImpl: () => assert.fail("a request was sent") });
  await assert.rejects(withApp.github({}), /no installation is recorded/);
});

// --- the Agent Playground's web API -----------------------------------------------

const OWNER = { identity: { provider: "clerk", tenant: "issuer", externalId: "owner" } };
const playgroundStore = ({ budget = null, rows = [], ...overrides } = {}) => ({
  userByIdentity: async () => ({ id: "owner" }),
  rolesOf: async () => ({ platform: ["platform_owner"], organization: [], project: [] }),
  modelTestBudget: async () => budget,
  runEventsOf: async () => rows,
  ...overrides,
});

test("the playground refuses when the person has no platform role, and when the permission check itself fails", async () => {
  const stores = [
    playgroundStore({ rolesOf: async () => ({ platform: [], organization: ["org_admin"], project: [] }), runEventsOf: () => assert.fail("read") }),
    playgroundStore({ userByIdentity: async () => { throw new Error("database down"); }, runEventsOf: () => assert.fail("read") }),
  ];
  for (const store of stores) {
    assert.equal((await getPlaygroundRuns(store, OWNER)).status, 403);
    assert.equal((await postPlaygroundRun(store, OWNER, { body: { input: "a plan" }, start: () => assert.fail("started") })).status, 403);
  }
});

test("a playground run starts only while the cap has money left, counting what running ones hold", async () => {
  const started = [];
  const post = (budget) => postPlaygroundRun(playgroundStore({ budget }), OWNER, { body: { input: "a plan" }, start: (run) => started.push(run), newId: () => "run-1" });
  for (const budget of [{ committed_usd: CAP_USD, reserved_usd: 0 }, { committed_usd: CAP_USD - 1, reserved_usd: 1 }, { committed_usd: CAP_USD + 5, reserved_usd: 0 }]) {
    assert.equal((await post(budget)).status, 409);
  }
  assert.deepEqual(started, []);
  const answer = await post({ committed_usd: CAP_USD - 1, reserved_usd: 0 });
  assert.deepEqual([answer.status, answer.body.run.id, answer.body.run.status], [202, "run-1", "running"]);
  assert.deepEqual(started.map(({ runId, input }) => ({ runId, input })), [{ runId: "run-1", input: "a plan" }]);
});

test("the run list leaves inputs out; runs asked for by id carry them, at most four", async () => {
  const rows = [1, 2, 3, 4, 5].map((n) => ({ kind: "playground", name: "playground.run.started", at: `2026-12-18T00:00:0${n}.000Z`, payload: `input ${n}`, attrs: { playgroundRunId: `r${n}` } }));
  const read = async (ids) => (await getPlaygroundRuns(playgroundStore({ rows }), OWNER, { ids })).body.runs;
  const all = await read(null);
  assert.deepEqual(all.map((run) => run.id), ["r5", "r4", "r3", "r2", "r1"]);
  assert.equal(all.some((run) => "input" in run), false);
  const some = await read(" r1, ,r2,r3,r4,r5");
  assert.deepEqual(some.map((run) => [run.id, run.input]), [["r4", "input 4"], ["r3", "input 3"], ["r2", "input 2"], ["r1", "input 1"]]);
});
