// CD-039: who may do what. One check, deny by default, per organisation.
// The two organisations of the starting data are the reference cases: the
// owner is admin of both, through two separate memberships.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { allowedIdentities, authorizer, slackPolicy } from "../lib/authorize.mjs";
import { GATE_ACTIONS, isAction, PERMISSIONS, ROLES } from "../lib/permissions.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const CHANNEL = "C0CG6SG8PNW";
const SECOND = "T0SECOND";

// The starting data, plus: the internal organisation connected to a second
// workspace; a regular member of each organisation; an approver of one
// project; an outsider.
async function world() {
  const fixture = await platformFixture();
  const { store, internal, client, anak } = fixture;
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: SECOND });
  await store.linkIdentity({ userId: anak.id, provider: "slack", tenant: SECOND, externalId: "U0ANAK2" });
  const person = async (name, tenant, externalId) => {
    const user = await store.createUser({ displayName: name });
    await store.linkIdentity({ userId: user.id, provider: "slack", tenant, externalId });
    return user;
  };
  const clientMember = await person("Client member", WORKSPACE, "U0CLIENT");
  await store.addMember({ orgId: client.id, userId: clientMember.id });
  await store.assignRole({ userId: clientMember.id, role: "org_member", orgId: client.id });
  const internalMember = await person("Internal member", SECOND, "U0INTERNAL");
  await store.addMember({ orgId: internal.id, userId: internalMember.id });
  await store.assignRole({ userId: internalMember.id, role: "org_member", orgId: internal.id });
  const project = await store.projectByKey(client.id, "task-tracker-lite-1675");
  const approver = await person("Project approver", WORKSPACE, "U0APPROVER");
  await store.addMember({ orgId: client.id, userId: approver.id });
  await store.assignRole({ userId: approver.id, role: "project_approver", orgId: client.id, projectId: project.id });
  await person("Outsider", WORKSPACE, "U0OUTSIDE");
  const mine = await store.createProject({ orgId: internal.id, key: "internal-tool", workflowDefinition: "prototype", repository: "internal-org/internal-tool" });
  const authorize = authorizer(store);
  const inClient = (userId, action, extra = {}) => authorize({ place: { kind: "slack", workspaceId: WORKSPACE, channelId: CHANNEL }, identity: { provider: "slack", tenant: WORKSPACE, externalId: userId }, action, ...extra });
  const inInternal = (userId, action, extra = {}) => authorize({ place: { kind: "slack", workspaceId: SECOND, channelId: "C1" }, identity: { provider: "slack", tenant: SECOND, externalId: userId }, action, ...extra });
  return { ...fixture, authorize, inClient, inInternal, clientMember, internalMember, approver, project, mine };
}
const P = { projectKey: "task-tracker-lite-1675" };

test("an admin, a member, and a project approver can each do what their role lists, and nothing more", async () => {
  const { inClient } = await world();
  // Organisation admin.
  for (const action of ["project.create", "debug.start", "org.manage_members", "org.manage_integrations"]) assert.equal((await inClient("U0CFRUV378D", action)).allowed, true, action);
  for (const action of ["thread.reply", "phase.approve", "phase.reject", "phase.request_revision", "project.read"]) assert.equal((await inClient("U0CFRUV378D", action, P)).allowed, true, action);
  // Regular member: works in projects, decides no gate, manages nothing.
  assert.equal((await inClient("U0CLIENT", "project.create")).allowed, true);
  assert.equal((await inClient("U0CLIENT", "thread.reply", P)).allowed, true);
  for (const action of ["phase.approve", "phase.reject", "phase.request_revision"]) assert.equal((await inClient("U0CLIENT", action, P)).allowed, false, action);
  for (const action of ["org.manage_members", "org.manage_integrations", "debug.start"]) assert.equal((await inClient("U0CLIENT", action)).allowed, false, action);
  // Project approver: that project's gates only.
  assert.equal((await inClient("U0APPROVER", "phase.request_revision", P)).allowed, true);
  assert.equal((await inClient("U0APPROVER", "phase.request_revision", { projectKey: "task-tracker-lite-7655" })).allowed, false, "another project of the same organisation");
  assert.equal((await inClient("U0APPROVER", "project.create")).allowed, false);
});

test("someone who is not a member is refused, and so is a place nobody connected", async () => {
  const { inClient, authorize, client } = await world();
  const outsider = await inClient("U0OUTSIDE", "thread.reply", P);
  assert.deepEqual({ allowed: outsider.allowed, reason: outsider.reason }, { allowed: false, reason: `this person is not a member of ${client.name}` });
  assert.equal((await inClient("U0NOBODY", "project.create")).allowed, false, "unknown to the platform");
  const elsewhere = await authorize({ place: { kind: "slack", workspaceId: "T0UNKNOWN", channelId: "C1" }, identity: { provider: "slack", tenant: "T0UNKNOWN", externalId: "U0CFRUV378D" }, action: "project.create" });
  assert.deepEqual({ allowed: elsewhere.allowed, reason: elsewhere.reason }, { allowed: false, reason: "this place is not connected to an organisation" });
});

test("nothing crosses from one organisation to the other", async () => {
  const { inClient, inInternal, authorize, client } = await world();
  // A member of the internal organisation only, in its own place and not in the client's.
  assert.equal((await inInternal("U0INTERNAL", "project.create")).allowed, true);
  const wrongPlace = await authorize({ place: { kind: "slack", workspaceId: WORKSPACE, channelId: CHANNEL }, identity: { provider: "slack", tenant: SECOND, externalId: "U0INTERNAL" }, action: "project.create" });
  assert.equal(wrongPlace.allowed, false);
  // The admin of both: in the client's channel, the internal organisation's project is out of reach, and the reverse.
  const cross = await inClient("U0CFRUV378D", "phase.approve", { projectKey: "internal-tool" });
  assert.deepEqual({ allowed: cross.allowed, reason: cross.reason }, { allowed: false, reason: `project internal-tool does not belong to ${client.name}` });
  assert.equal((await inInternal("U0ANAK2", "phase.approve", P)).allowed, false);
  assert.equal((await inInternal("U0ANAK2", "phase.approve", { projectKey: "internal-tool" })).allowed, true);
  // The organisation in the answer is the place's, whoever asked.
  assert.equal((await inClient("U0CFRUV378D", "project.create")).org.type, "client");
  assert.equal((await inInternal("U0ANAK2", "project.create")).org.type, "internal");
});

test("a role does not reach beyond its scope", async () => {
  const { store, authorize, inClient, clientMember, client, anak, internal } = await world();
  const platform = (externalId, action) => authorize({ identity: { provider: "slack", tenant: WORKSPACE, externalId }, action });
  // Platform actions: the platform owner only, not an organisation admin.
  assert.equal((await platform("U0CFRUV378D", "platform.approve_installation")).allowed, true);
  await store.assignRole({ userId: clientMember.id, role: "org_admin", orgId: client.id });
  assert.equal((await platform("U0CLIENT", "platform.approve_installation")).allowed, false);
  assert.equal((await platform("U0CLIENT", "platform.manage_organizations")).allowed, false);
  // Platform owner alone grants nothing inside an organisation.
  await store.removeRole({ userId: anak.id, role: "org_admin", orgId: client.id });
  assert.equal((await inClient("U0CFRUV378D", "org.manage_members")).allowed, false);
  assert.equal((await inClient("U0CFRUV378D", "phase.approve", P)).allowed, false);
  // And the admin role in the other organisation is unaffected.
  assert.deepEqual((await store.rolesOf(anak.id, { orgId: internal.id })).organization, ["org_admin"]);
  // An action that is not in the catalogue is refused for everyone.
  assert.equal((await inClient("U0CLIENT", "org.delete_everything")).allowed, false);
  assert.equal(isAction("org.delete_everything"), false);
});

test("a revoked membership ends access at once, roles and all", async () => {
  const { store, inClient, anak, client } = await world();
  assert.equal((await inClient("U0CFRUV378D", "phase.approve", P)).allowed, true);
  await store.revokeMember({ orgId: client.id, userId: anak.id });
  assert.equal((await inClient("U0CFRUV378D", "phase.approve", P)).allowed, false);
  assert.equal((await inClient("U0CFRUV378D", "thread.reply", P)).allowed, false);
});

test("the approval policy names who approves, per organisation, project, and phase", async () => {
  const { store, inClient, client, project } = await world();
  // Default: organisation admins approve. The project approver may request a revision but not approve.
  assert.equal((await inClient("U0APPROVER", "phase.approve", { ...P, phase: "release" })).allowed, false);
  // The project's policy hands approval to its approver; the admin then no longer approves there.
  await store.setApprovalPolicy({ orgId: client.id, projectId: project.id, approverRole: "project_approver" });
  assert.equal((await inClient("U0APPROVER", "phase.approve", { ...P, phase: "release" })).allowed, true);
  const admin = await inClient("U0CFRUV378D", "phase.approve", { ...P, phase: "release" });
  assert.deepEqual({ allowed: admin.allowed, reason: admin.reason }, { allowed: false, reason: `${client.name}'s approval policy names another role for this` });
  // Other projects keep the organisation's policy.
  assert.equal((await inClient("U0CFRUV378D", "phase.approve", { projectKey: "task-tracker-lite-7655", phase: "release" })).allowed, true);
});

test("a project that is not registered yet is reachable through organisation roles only, and never across organisations", async () => {
  const { inClient } = await world();
  const admin = await inClient("U0CFRUV378D", "phase.approve", { projectKey: "set-up-before-the-registry" });
  assert.equal(admin.allowed, true);
  assert.equal(admin.unregistered, true);
  assert.equal((await inClient("U0APPROVER", "phase.request_revision", { projectKey: "set-up-before-the-registry" })).allowed, false, "a project role is for its own project");
});

test("the merge step's list of deciders comes from the same policy as the click", async () => {
  const { store, client, project } = await world();
  const allowed = allowedIdentities(store);
  const place = { kind: "slack", workspaceId: WORKSPACE, channelId: CHANNEL };
  // Default policy: the organisation's admin approves; the project approver may also request a revision.
  assert.deepEqual(await allowed({ place, action: "phase.approve", ...P }), ["U0CFRUV378D"]);
  assert.deepEqual(await allowed({ place, action: "phase.request_revision", ...P }), ["U0APPROVER", "U0CFRUV378D"]);
  // The project's own policy changes who is on the list.
  await store.setApprovalPolicy({ orgId: client.id, projectId: project.id, approverRole: "project_approver" });
  assert.deepEqual(await allowed({ place, action: "phase.approve", ...P }), ["U0APPROVER"]);
  // Another organisation's project, or a place nobody connected: nobody.
  assert.deepEqual(await allowed({ place, action: "phase.approve", projectKey: "internal-tool" }), []);
  assert.deepEqual(await allowed({ place: { kind: "slack", workspaceId: "T0UNKNOWN", channelId: "C1" }, action: "phase.approve", ...P }), []);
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
