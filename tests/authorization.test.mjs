// CD-039, CD-045: who may do what. One check, deny by default, in three
// layers: a role in the organisation, membership of a project, and being
// named for a phase. The two organisations of the starting data are the
// reference cases: the owner is admin of both, through two memberships, and
// is the named approver of every phase of the five existing projects.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { allowedIdentities, approvalPlanner, authorizer, slackPolicy } from "../lib/authorize.mjs";
import { GATE_ACTIONS, isAction, PERMISSIONS, ROLES } from "../lib/permissions.mjs";
import { approvableStages } from "../lib/workflows.mjs";
import { platformFixture } from "./platform-harness.mjs";

// The Slack ids of a list that also names people by web id (org-brain #449).
const slackIds = (list) => list.filter((id) => !String(id).startsWith("web:"));

const WORKSPACE = "T0CFZ4ZT20Z";
const CHANNEL = "C0CG6SG8PNW";
const SECOND = "T0SECOND";
const OWNER = "U0CFRUV378D";

// The starting data, plus, in the client organisation: a PM, a Dev who is on
// no project, a Dev who is a member of one project, and an AE on that project
// who is named for one phase (plan #347: every member has one role). The internal organisation is connected
// to a second workspace and has one project.
async function world() {
  const fixture = await platformFixture();
  const { store, internal, client, anak } = fixture;
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: SECOND });
  await store.linkIdentity({ userId: anak.id, provider: "slack", tenant: SECOND, externalId: "U0ANAK2" });
  const person = async (name, tenant, externalId, org = null, jobRole = null) => {
    const user = await store.createUser({ displayName: name });
    await store.linkIdentity({ userId: user.id, provider: "slack", tenant, externalId });
    if (org) {
      await store.addMember({ orgId: org.id, userId: user.id });
      await store.assignRole({ userId: user.id, role: "org_member", orgId: org.id });
      if (jobRole) await store.setJobRole({ orgId: org.id, userId: user.id, role: jobRole });
    }
    return user;
  };
  const manager = await person("Project manager", WORKSPACE, "U0PM", client, "pm");
  await person("Member on no project", WORKSPACE, "U0CLIENT", client, "dev");
  const member = await person("Project member", WORKSPACE, "U0MEMBER", client, "dev");
  const approver = await person("Phase approver", WORKSPACE, "U0APPROVER", client, "ae");
  await person("Outsider", WORKSPACE, "U0OUTSIDE");
  await person("Internal member", SECOND, "U0INTERNAL", internal);
  const project = await store.projectByKey(client.id, "task-tracker-lite-1675");
  for (const user of [member, approver]) await store.assignRole({ userId: user.id, role: "project_member", orgId: client.id, projectId: project.id });
  await store.setPhaseApprovers({ orgId: client.id, projectId: project.id, phase: "uat", userIds: [approver.id] });
  const mine = await store.createProject({ orgId: internal.id, key: "internal-tool", workflowDefinition: "prototype", repository: "internal-org/internal-tool", createdBy: anak.id });
  const authorize = authorizer(store);
  const inClient = (userId, action, extra = {}) => authorize({ place: { kind: "slack", workspaceId: WORKSPACE, channelId: CHANNEL }, identity: { provider: "slack", tenant: WORKSPACE, externalId: userId }, action, ...extra });
  const inInternal = (userId, action, extra = {}) => authorize({ place: { kind: "slack", workspaceId: SECOND, channelId: "C1" }, identity: { provider: "slack", tenant: SECOND, externalId: userId }, action, ...extra });
  return { ...fixture, authorize, inClient, inInternal, manager, member, approver, project, mine };
}
const P = { projectKey: "task-tracker-lite-1675" };
const OTHER = { projectKey: "task-tracker-lite-7655" };
const DECISIONS = ["phase.approve", "phase.reject", "phase.request_revision"];
const yes = async (answer, note) => assert.equal((await answer).allowed, true, note);
const no = async (answer, note) => assert.equal((await answer).allowed, false, note);

test("an organisation role says what a person may start and manage", async () => {
  const { inClient, store, client, anak } = await world();
  // Admin: everything in the organisation, and every project's thread.
  for (const action of ["debug.start", "org.manage_members", "org.manage_roles", "org.manage_integrations", "org.manage_approval_rules"]) await yes(inClient(OWNER, action), action);
  for (const action of ["thread.reply", "project.read", "project.manage_access"]) await yes(inClient(OWNER, action, P), action);
  // Plan #347: starting a project is an action of a role (PM), apart from
  // being an admin. The owner is both. A PM manages nothing in the organisation.
  await yes(inClient(OWNER, "project.create"));
  await yes(inClient("U0PM", "project.create"));
  for (const action of ["debug.start", "org.manage_members", "org.manage_roles", "org.manage_approval_rules"]) await no(inClient("U0PM", action), action);
  // A Dev or an AE starts nothing, and neither does an admin whose role is not PM.
  for (const user of ["U0CLIENT", "U0MEMBER", "U0APPROVER"]) await no(inClient(user, "project.create"), user);
  await store.setJobRole({ orgId: client.id, userId: anak.id, role: "dev" });
  await no(inClient(OWNER, "project.create"), "an admin who is a Dev");
  await yes(inClient(OWNER, "org.manage_members"), "and is still an admin");
});

test("only a project's members work in its thread", async () => {
  const { inClient, client } = await world();
  await yes(inClient("U0MEMBER", "thread.reply", P));
  await yes(inClient("U0MEMBER", "project.read", P));
  // The same person in another project of the same organisation: no.
  await no(inClient("U0MEMBER", "thread.reply", OTHER));
  // A member of the organisation who is on no project, and a project manager who is not on this one.
  const outside = await inClient("U0CLIENT", "thread.reply", P);
  assert.deepEqual({ allowed: outside.allowed, reason: outside.reason }, { allowed: false, reason: "this person is not a member of project task-tracker-lite-1675" });
  await no(inClient("U0PM", "thread.reply", P));
  // Being a member decides nothing and manages nothing.
  for (const action of [...DECISIONS, "project.manage_access"]) await no(inClient("U0MEMBER", action, { ...P, phase: "uat" }), action);
  assert.equal(client.type, "client");
});

test("a project's approvals are edited by an admin, or by a member of it whose role includes that", async () => {
  const { store, inClient, client, manager, project } = await world();
  await yes(inClient(OWNER, "project.manage_access", P));
  // A PM who is not on the project: no. On it: yes.
  const notOnIt = await inClient("U0PM", "project.manage_access", P);
  assert.deepEqual({ allowed: notOnIt.allowed, reason: notOnIt.reason }, { allowed: false, reason: "only a member of project task-tracker-lite-1675 whose role allows it, or an organisation admin, can change its approvals" });
  await store.assignRole({ userId: manager.id, role: "project_member", orgId: client.id, projectId: project.id });
  await yes(inClient("U0PM", "project.manage_access", P));
  // A member of the project whose role does not include it: no.
  await no(inClient("U0APPROVER", "project.manage_access", P));
  await no(inClient("U0MEMBER", "project.manage_access", P));
});

test("someone who is not a member is refused, and so is a place nobody connected", async () => {
  const { inClient, authorize, client } = await world();
  const outsider = await inClient("U0OUTSIDE", "thread.reply", P);
  assert.deepEqual({ allowed: outsider.allowed, reason: outsider.reason }, { allowed: false, reason: `this person is not a member of ${client.name}` });
  await no(inClient("U0NOBODY", "project.create"), "unknown to the platform");
  const elsewhere = await authorize({ place: { kind: "slack", workspaceId: "T0UNKNOWN", channelId: "C1" }, identity: { provider: "slack", tenant: "T0UNKNOWN", externalId: OWNER }, action: "project.create" });
  assert.deepEqual({ allowed: elsewhere.allowed, reason: elsewhere.reason }, { allowed: false, reason: "this place is not connected to an organisation" });
});

test("nothing crosses from one organisation to the other", async () => {
  const { store, inClient, inInternal, authorize, client, internal, anak, mine } = await world();
  await yes(inInternal("U0ANAK2", "project.create"));
  const wrongPlace = await authorize({ place: { kind: "slack", workspaceId: WORKSPACE, channelId: CHANNEL }, identity: { provider: "slack", tenant: SECOND, externalId: "U0INTERNAL" }, action: "thread.reply", ...P });
  assert.equal(wrongPlace.allowed, false);
  // The admin of both: in the client's channel, the internal organisation's project is out of reach, and the reverse.
  await store.setPhaseApprovers({ orgId: internal.id, projectId: mine.id, phase: "implementation", userIds: [anak.id] });
  const cross = await inClient(OWNER, "phase.approve", { projectKey: "internal-tool", phase: "implementation" });
  assert.deepEqual({ allowed: cross.allowed, reason: cross.reason }, { allowed: false, reason: `project internal-tool does not belong to ${client.name}` });
  await no(inInternal("U0ANAK2", "phase.approve", { ...P, phase: "tor" }));
  await yes(inInternal("U0ANAK2", "phase.approve", { projectKey: "internal-tool", phase: "implementation" }));
  // The organisation in the answer is the place's, whoever asked.
  assert.equal((await inClient(OWNER, "project.create")).org.type, "client");
  assert.equal((await inInternal("U0ANAK2", "project.create")).org.type, "internal");
});

test("a role does not reach beyond its scope", async () => {
  const { store, authorize, inClient, manager, client, anak, internal } = await world();
  const platform = (externalId, action) => authorize({ identity: { provider: "slack", tenant: WORKSPACE, externalId }, action });
  // Platform actions: the platform owner only, not an organisation admin.
  await yes(platform(OWNER, "platform.approve_installation"));
  await store.assignRole({ userId: manager.id, role: "org_admin", orgId: client.id });
  await no(platform("U0PM", "platform.approve_installation"));
  await no(platform("U0PM", "platform.manage_organizations"));
  // Platform owner alone grants nothing inside an organisation.
  await store.removeRole({ userId: anak.id, role: "org_admin", orgId: client.id });
  for (const action of ["org.manage_members", "org.manage_roles", "debug.start"]) await no(inClient(OWNER, action), action);
  // And the admin role in the other organisation is unaffected.
  assert.deepEqual((await store.rolesOf(anak.id, { orgId: internal.id })).organization, ["org_admin"]);
  // An action that is not in the catalogue is refused for everyone.
  await no(inClient("U0PM", "org.delete_everything"));
  assert.equal(isAction("org.delete_everything"), false);
});

test("a revoked membership ends access at once, roles, project and phase alike", async () => {
  const { store, inClient, anak, client } = await world();
  await yes(inClient(OWNER, "phase.approve", { ...P, phase: "tor" }));
  await store.revokeMember({ orgId: client.id, userId: anak.id });
  await no(inClient(OWNER, "phase.approve", { ...P, phase: "tor" }));
  await no(inClient(OWNER, "thread.reply", P));
});

test("a phase is decided by the people named for it, and by nobody else", async () => {
  const { store, inClient, client, project } = await world();
  // UAT names one approver. Approve, reject and send back are all theirs.
  for (const action of DECISIONS) await yes(inClient("U0APPROVER", action, { ...P, phase: "uat" }), action);
  // The organisation admin is not named for UAT, so cannot decide it.
  const admin = await inClient(OWNER, "phase.approve", { ...P, phase: "uat" });
  assert.deepEqual({ allowed: admin.allowed, reason: admin.reason }, { allowed: false, reason: "this phase of task-tracker-lite-1675 is decided by the approvers named for it" });
  // Being named for one phase is not being named for another.
  await no(inClient("U0APPROVER", "phase.approve", { ...P, phase: "release" }));
  await yes(inClient(OWNER, "phase.approve", { ...P, phase: "release" }), "the starting data names the owner for every phase");
  // No fallback: a phase nobody is named for is decided by nobody, admin included.
  await store.setPhaseApprovers({ orgId: client.id, projectId: project.id, phase: "release", userIds: [] });
  for (const user of [OWNER, "U0APPROVER", "U0PM"]) {
    const refused = await inClient(user, "phase.approve", { ...P, phase: "release" });
    assert.deepEqual({ allowed: refused.allowed, reason: refused.reason, code: refused.code }, { allowed: false, reason: "nobody is named to approve this phase of task-tracker-lite-1675", code: "not-allowed" }, user);
  }
});

test("the starting data names the owner for every phase of the five existing projects", async () => {
  const { store, client, anak } = await world();
  const projects = await store.projectsOf(client.id);
  assert.equal(projects.length, 5);
  for (const project of projects.filter((entry) => entry.key !== "task-tracker-lite-1675")) {
    assert.equal(project.created_by, anak.id);
    const named = await store.phaseApprovers({ projectId: project.id });
    assert.deepEqual(named.map((entry) => entry.phase).sort(), [...approvableStages("iso")].sort(), project.key);
    assert.ok(named.every((entry) => entry.user_id === anak.id));
    assert.deepEqual((await store.projectMembers({ orgId: client.id, projectId: project.id, tenant: WORKSPACE })).map((entry) => entry.external_id), [OWNER]);
  }
  assert.deepEqual(approvableStages("iso"), ["tor", "project-plan", "srs", "architecture", "planning", "implementation", "testing", "uat", "release", "closure"]);
  assert.deepEqual(approvableStages("debug"), ["implementation"]);
});

test("while an organisation's approval rules are off, an organisation admin decides, and nothing named is lost", async () => {
  const { store, inClient, inInternal, client, anak } = await world();
  assert.equal((await store.approvalRules(client.id)).state, "on");
  await store.setApprovalRules({ orgId: client.id, state: "off", userId: anak.id });
  const admin = await inClient(OWNER, "phase.approve", { ...P, phase: "uat" });
  assert.deepEqual({ allowed: admin.allowed, mode: admin.mode }, { allowed: true, mode: "off" });
  const named = await inClient("U0APPROVER", "phase.approve", { ...P, phase: "uat" });
  assert.deepEqual({ allowed: named.allowed, reason: named.reason }, { allowed: false, reason: `approval rules are off in ${client.name}, so an organisation admin decides` });
  await no(inClient("U0PM", "phase.approve", { ...P, phase: "uat" }));
  // The other organisation is not affected.
  await no(inInternal("U0ANAK2", "phase.approve", { projectKey: "internal-tool", phase: "implementation" }), "nobody is named there");
  // On again: the named approver decides, as before.
  await store.setApprovalRules({ orgId: client.id, state: "on", userId: anak.id });
  const again = await inClient("U0APPROVER", "phase.approve", { ...P, phase: "uat" });
  assert.deepEqual({ allowed: again.allowed, mode: again.mode }, { allowed: true, mode: "named" });
  await no(inClient(OWNER, "phase.approve", { ...P, phase: "uat" }));
});

test("a project the registry does not hold is reachable by an organisation admin only, and its phases cannot be decided", async () => {
  const { inClient } = await world();
  const admin = await inClient(OWNER, "thread.reply", { projectKey: "not-in-the-registry" });
  assert.deepEqual({ allowed: admin.allowed, unregistered: admin.unregistered }, { allowed: true, unregistered: true });
  await no(inClient("U0MEMBER", "thread.reply", { projectKey: "not-in-the-registry" }));
  assert.equal((await inClient(OWNER, "phase.approve", { projectKey: "not-in-the-registry", phase: "tor" })).code, "no-approvers");
});

test("the merge step's list of deciders and the approval card's plan come from the same rules as the click", async () => {
  const { store, client, project, anak, approver } = await world();
  const allowed = allowedIdentities(store);
  const plan = approvalPlanner(store);
  const place = { kind: "slack", workspaceId: WORKSPACE, channelId: CHANNEL };
  assert.deepEqual(await allowed({ place, action: "phase.approve", ...P, phase: "uat" }), ["U0APPROVER"]);
  assert.deepEqual(await allowed({ place, action: "phase.reject", ...P, phase: "tor" }), [OWNER]);
  const one = await plan({ place, ...P, phase: "uat" });
  assert.deepEqual({ mode: one.mode, rule: one.rule, approvers: one.approvers }, { mode: "named", rule: "any", approvers: ["U0APPROVER"] });
  // Two approvers, all of them: both are deciders, and the plan says so.
  await store.setPhaseApprovers({ orgId: client.id, projectId: project.id, phase: "uat", userIds: [approver.id, anak.id], rule: "all" });
  assert.deepEqual((await allowed({ place, action: "phase.approve", ...P, phase: "uat" })).sort(), ["U0APPROVER", OWNER].sort());
  const both = await plan({ place, ...P, phase: "uat" });
  assert.deepEqual({ mode: both.mode, rule: both.rule, approvers: [...both.approvers].sort() }, { mode: "named", rule: "all", approvers: ["U0APPROVER", OWNER].sort() });
  // Nobody named: an empty plan, which the card shows as blocked.
  await store.setPhaseApprovers({ orgId: client.id, projectId: project.id, phase: "uat", userIds: [] });
  assert.deepEqual((await plan({ place, ...P, phase: "uat" })).approvers, []);
  assert.deepEqual(await allowed({ place, action: "phase.approve", ...P, phase: "uat" }), []);
  // Rules off: the plan says an admin decides.
  await store.setApprovalRules({ orgId: client.id, state: "off", userId: anak.id });
  assert.equal((await plan({ place, ...P, phase: "uat" })).mode, "off");
  assert.deepEqual(await allowed({ place, action: "phase.approve", ...P, phase: "uat" }), [OWNER]);
  // Another organisation's project, or a place nobody connected: nobody, and no plan.
  assert.deepEqual(await allowed({ place, action: "phase.approve", projectKey: "internal-tool", phase: "implementation" }), []);
  assert.equal(await plan({ place: { kind: "slack", workspaceId: "T0UNKNOWN", channelId: "C1" }, ...P, phase: "uat" }), null);
});

test("when the check cannot be made, the answer is no", async () => {
  const policy = slackPolicy(async () => { throw new Error("connection refused"); }, () => undefined);
  assert.deepEqual(await policy({ teamId: WORKSPACE, channelId: CHANNEL, userId: "U0CFRUV378D", action: "phase.approve", projectId: "x" }), { allowed: false, reason: "the permission check could not be made" });
});

test("the catalogue is the one source of truth for actions and roles", async () => {
  for (const [action, permission] of Object.entries(PERMISSIONS)) {
    assert.ok(["platform", "organization", "project"].includes(permission.scope), action);
    assert.ok(permission.what.length > 10, `${action} says what it is for`);
    for (const role of permission.roles) {
      assert.ok(ROLES[role], `${action}: ${role} is a known role`);
      // A platform action is never granted by an organisation role, and the reverse.
      assert.equal(ROLES[role].scope === "platform", permission.scope === "platform", `${action}: ${role}`);
    }
  }
  for (const action of Object.values(GATE_ACTIONS)) assert.ok(isAction(action), action);
  // Every action the code asks about is in the catalogue.
  const root = new URL("..", import.meta.url);
  const asked = new Set();
  const walk = async (dir) => {
    for (const entry of await readdir(new URL(dir, root), { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      if (entry.isDirectory()) await walk(`${dir}${entry.name}/`);
      else if (/\.(mjs|ts)$/.test(entry.name) && !entry.name.endsWith(".d.mts")) {
        const text = await readFile(new URL(`${dir}${entry.name}`, root), "utf8");
        for (const match of text.matchAll(/action: "([a-z_]+\.[a-z_]+)"/g)) asked.add(match[1]);
      }
    }
  };
  await walk("lib/");
  await walk("agents/");
  for (const action of asked) assert.ok(isAction(action), `${action} is used in code but not in the catalogue`);
});

test("the agents' tools check the person against the project's members and the phase's approvers", async () => {
  const { store, client, anak } = await world();
  const { projectActors, projectStarters, phaseDeciders } = await import("../lib/authorize.mjs");
  const { authorizeSlackActor, fromPlatform, platformActors } = await import("../lib/authz.mjs");
  const { loadProjectFiles } = await import("../lib/project-files.mjs");
  // Who may work in the project: its members and the organisation's admins.
  assert.deepEqual((slackIds(await projectActors(store)({ projectKey: P.projectKey, tenant: WORKSPACE }))).sort(), ["U0APPROVER", OWNER, "U0MEMBER"].sort());
  assert.deepEqual(slackIds(await projectActors(store)({ projectKey: OTHER.projectKey, tenant: WORKSPACE })), [OWNER]);
  assert.deepEqual(slackIds(await projectActors(store)({ projectKey: "not-in-the-registry", tenant: WORKSPACE })), []);
  assert.deepEqual(slackIds(await projectActors(store)({ projectKey: P.projectKey, tenant: SECOND })), ["U0ANAK2"], "the same people, by their ids in the workspace asked for");
  // Who may start a project there, and who decides a phase.
  assert.deepEqual((slackIds(await projectStarters(store)({ tenant: WORKSPACE }))).sort(), [OWNER, "U0PM"].sort());
  assert.deepEqual(slackIds(await phaseDeciders(store)({ projectKey: P.projectKey, phase: "uat", tenant: WORKSPACE })), ["U0APPROVER"]);
  assert.deepEqual(slackIds(await phaseDeciders(store)({ projectKey: P.projectKey, phase: "tor", tenant: WORKSPACE })), [OWNER]);
  await store.setApprovalRules({ orgId: client.id, state: "off", userId: anak.id });
  assert.deepEqual(slackIds(await phaseDeciders(store)({ projectKey: P.projectKey, phase: "uat", tenant: WORKSPACE })), [OWNER], "rules off: the admins");

  // Org brain #449: each person is also listed by web:<orgId>:<userId>.
  const everyone = await projectActors(store)({ projectKey: P.projectKey, tenant: WORKSPACE });
  assert.equal(everyone.filter((id) => id.startsWith("web:")).length, slackIds(everyone).length, "each member once more, by web id");

  // A list from the platform replaces the list a project keeps in its own
  // project.yaml; a plain list does not.
  const marked = platformActors(["U0MEMBER", "U0MEMBER"]);
  assert.deepEqual([...marked], ["U0MEMBER"]);
  assert.equal(fromPlatform(marked), true);
  assert.equal(fromPlatform(["U0MEMBER"]), false);
  assert.equal(fromPlatform([...marked]), false, "a copy is not the platform's list");
  assert.equal(authorizeSlackActor({ userId: "U0MEMBER", allowedUserIds: marked }).allowed, true);
  assert.equal(authorizeSlackActor({ userId: "U0CLIENT", allowedUserIds: marked }).allowed, false);
  assert.equal(authorizeSlackActor({ userId: "U0MEMBER", allowedUserIds: platformActors([]) }).allowed, false, "an empty list allows nobody");
  const { renderStarterProjectYaml } = await import("../lib/project-setup.mjs");
  // A project whose own list names only the person who set it up.
  const yaml = renderStarterProjectYaml({ id: "demo", title: "Demo", uploader: `slack:${WORKSPACE}:${OWNER}`, uploadedAt: "2026-12-05T00:00:00.000Z", slackFileId: "F1", sourceSha256: "a".repeat(64), mediaType: "text/markdown", knowledgeCommit: "b".repeat(40) });
  const files = { "projects/demo/project.yaml": yaml };
  const reply = (body, status = 200) => ({ ok: status < 400, status, statusText: "x", async text() { return JSON.stringify(body); } });
  const { GithubClient } = await import("../lib/github.mjs");
  const github = new GithubClient({
    token: "t",
    owner: "o",
    repo: "r",
    fetchImpl: async (url) => {
      const { pathname } = new URL(url);
      if (pathname.endsWith("/git/ref/heads/main")) return reply({ object: { sha: "a".repeat(40) } });
      if (pathname.includes("/contents/")) {
        const content = files[decodeURIComponent(pathname.split("/contents/")[1])];
        return content == null ? reply({ message: "Not Found" }, 404) : reply({ encoding: "base64", content: Buffer.from(content).toString("base64") });
      }
      if (pathname.includes("/git/trees/")) return reply({ tree: [] });
      return reply({ message: "Not Found" }, 404);
    },
  });
  const load = (allowedUserIds) => loadProjectFiles(github, { projectId: "demo", ref: "main", userId: "U0MEMBER", allowedUserIds });
  const plain = await load(["U0MEMBER"]);
  assert.deepEqual({ denied: plain.denied, reason: plain.reason }, { denied: true, reason: "user is not authorized for this project" }, "the earlier rule: the project's own list must name the person");
  const platform = await load(marked);
  assert.notEqual(platform.denied, true, platform.reason);
  assert.equal(platform.project.id, "demo");
});
