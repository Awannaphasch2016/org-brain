// The platform's data (owner, 2026-12-05): two independent organisations, one
// person with a separate membership and separate roles in each, and a schema
// that refuses a relationship across organisations.
import assert from "node:assert/strict";
import test from "node:test";
import { prepareDatabase } from "../lib/platform-db.mjs";
import { ensureSchema, MIGRATIONS } from "../lib/platform-schema.mjs";
import { emptyDatabase, platformFixture, seedData } from "./platform-harness.mjs";

test("the schema is created on first use and applying it again changes nothing", async () => {
  const db = await emptyDatabase();
  assert.deepEqual(await ensureSchema(db), MIGRATIONS.map((migration) => migration.id));
  assert.deepEqual(await ensureSchema(db), []);
  const first = await prepareDatabase(db, { seed: await seedData() });
  assert.equal(first.seeded, true);
  const again = await prepareDatabase(db, { seed: await seedData() });
  assert.deepEqual(again, { migrations: [], seeded: false });
  for (const [table, count] of [["users", 1], ["organizations", 2], ["memberships", 2], ["role_assignments", 8], ["projects", 5], ["phase_approvers", 50]]) {
    assert.equal(Number((await db.query(`select count(*) as n from ${table}`, [])).rows[0].n), count, table);
  }
});

test("one person, two organisations, three separate role grants", async () => {
  const { store, anak, internal, client, keys } = await platformFixture();
  assert.equal(internal.type, "internal");
  assert.equal(client.type, "client");
  assert.deepEqual((await store.organizationsOf(anak.id)).map((org) => org.key), [keys.internal, keys.client].sort());
  // The same Slack user id in another workspace is not this person.
  assert.equal(await store.userByIdentity({ provider: "slack", tenant: "T0OTHER", externalId: "U0CFRUV378D" }), null);
  assert.equal((await store.userByIdentity({ provider: "github", externalId: "Awannaphasch2016" })).id, anak.id);
  // Each scope has its own grant.
  assert.deepEqual(await store.rolesOf(anak.id, { orgId: internal.id }), { platform: ["platform_owner"], organization: ["org_admin"], project: [] });
  // Taking the admin role away in one organisation leaves the other untouched.
  await store.removeRole({ userId: anak.id, role: "org_admin", orgId: client.id });
  assert.deepEqual((await store.rolesOf(anak.id, { orgId: client.id })).organization, []);
  assert.deepEqual((await store.rolesOf(anak.id, { orgId: internal.id })).organization, ["org_admin"]);
});

test("the place a message comes from decides the organisation", async () => {
  const { store, internal, client, keys } = await platformFixture();
  assert.equal((await store.organizationForPlace({ kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C0CG6SG8PNW" })).key, keys.client);
  // Another channel of that workspace, and another workspace, belong to nobody yet.
  assert.equal(await store.organizationForPlace({ kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C0OTHER" }), null);
  assert.equal(await store.organizationForPlace({ kind: "slack", workspaceId: "T0SECOND", channelId: "C1" }), null);
  // A whole workspace can be connected; a channel's own connection wins over it.
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: "T0SECOND" });
  assert.equal((await store.organizationForPlace({ kind: "slack", workspaceId: "T0SECOND", channelId: "C1" })).key, keys.internal);
  await store.connectPlace({ orgId: client.id, kind: "slack", workspaceId: "T0SECOND", channelId: "C9" });
  assert.equal((await store.organizationForPlace({ kind: "slack", workspaceId: "T0SECOND", channelId: "C9" })).key, keys.client);
  // A place belongs to one organisation only.
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C0CG6SG8PNW" });
  assert.equal((await store.organizationForPlace({ kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C0CG6SG8PNW" })).key, keys.client);
});

test("each organisation has its own projects, GitHub organisation, and knowledge sources", async () => {
  const { store, internal, client, seed } = await platformFixture();
  const github = (type) => seed.organizations.find((org) => org.type === type).integrations.find((entry) => entry.kind === "github");
  assert.deepEqual((await store.projectsOf(client.id)).map((project) => project.key), ["task-tracker-lite", "task-tracker-lite-1506", "task-tracker-lite-1675", "task-tracker-lite-3", "task-tracker-lite-7655"]);
  assert.deepEqual(await store.projectsOf(internal.id), []);
  assert.equal(await store.projectByKey(internal.id, "task-tracker-lite-1675"), null);
  assert.deepEqual({ ...(await store.integration(internal.id, "github")) }, { kind: "github", account: github("internal").account, installation_ref: github("internal").installationRef, credential_ref: null });
  assert.equal((await store.integration(client.id, "github")).account, github("client").account);
  assert.deepEqual((await store.knowledgeSources(internal.id)).map((source) => source.address), ["1OqA_YnaO2WRD1No87TEJZMQA-PBOZI7D"]);
  assert.deepEqual((await store.knowledgeSources(client.id)).map((source) => source.address), ["1EId1eiS61D2aXgXxtFseYZZrwQUEoaD0"]);
  // The same project key may exist in both, as separate projects.
  const mine = await store.createProject({ orgId: internal.id, key: "task-tracker-lite", workflowDefinition: "prototype", repository: "internal-org/task-tracker-lite" });
  assert.equal(mine.org_id, internal.id);
  assert.equal((await store.projectsByKey("task-tracker-lite")).length, 2);
  assert.equal((await store.projectByKey(client.id, "task-tracker-lite")).repository, "Awannaphasch2016/org-brain");
});

test("the database itself refuses a relationship across organisations", async () => {
  const { db, store, anak, internal, client } = await platformFixture();
  const outsider = await store.createUser({ displayName: "Client member" });
  await store.addMember({ orgId: client.id, userId: outsider.id });
  const theirs = await store.projectByKey(client.id, "task-tracker-lite-1675");
  const internalSource = (await store.knowledgeSources(internal.id))[0];

  // A role in an organisation for someone who is not a member of it.
  await assert.rejects(() => store.assignRole({ userId: outsider.id, role: "org_admin", orgId: internal.id }), /foreign key/i);
  // A project role that names a project of another organisation.
  await assert.rejects(() => store.assignRole({ userId: anak.id, role: "project_approver", orgId: internal.id, projectId: theirs.id }), /foreign key/i);
  // An approval policy of one organisation for another's project.
  await assert.rejects(() => store.setApprovalPolicy({ orgId: internal.id, projectId: theirs.id, approverRole: "org_admin" }), /foreign key/i);
  // A retrieval recorded for one organisation from another's knowledge source.
  await assert.rejects(() => store.recordRetrieval({ orgId: client.id, sourceId: internalSource.id, documentId: "doc" }), /foreign key/i);
  // A knowledge source is read-only, always.
  await assert.rejects(() => db.query("update knowledge_sources set access = 'read_write' where id = $1", [internalSource.id]), /check/i);
  // A folder belongs to one organisation: registering it again elsewhere does nothing.
  await store.addKnowledgeSource({ orgId: client.id, kind: "google_drive", address: internalSource.address, credentialRef: "X" });
  assert.equal((await store.knowledgeSources(client.id)).length, 1);
  // A scope must be complete: an organisation role without an organisation is refused.
  await assert.rejects(() => db.query("insert into role_assignments (user_id, role, scope_type) values ($1, 'org_admin', 'organization')", [anak.id]), /check/i);
  // The valid ones go through.
  await store.assignRole({ userId: outsider.id, role: "project_approver", orgId: client.id, projectId: theirs.id });
  assert.deepEqual((await store.rolesOf(outsider.id, { orgId: client.id, projectId: theirs.id })).project, ["project_approver"]);
  assert.deepEqual((await store.rolesOf(outsider.id, { orgId: client.id })).project, [], "a project role applies to its project only");
});

test("a revoked membership stays on record and counts as not a member", async () => {
  const { store, anak, client, keys } = await platformFixture();
  await store.revokeMember({ orgId: client.id, userId: anak.id });
  assert.equal((await store.membership(client.id, anak.id)).status, "revoked");
  assert.deepEqual((await store.organizationsOf(anak.id)).map((org) => org.key), [keys.internal]);
});

test("the most specific approval policy applies", async () => {
  const { store, client } = await platformFixture();
  const project = await store.projectByKey(client.id, "task-tracker-lite-1675");
  assert.equal(await store.approverRole({ orgId: client.id, projectId: project.id, phase: "release" }), "org_admin");
  await store.setApprovalPolicy({ orgId: client.id, phase: "release", approverRole: "release_approver" });
  assert.equal(await store.approverRole({ orgId: client.id, projectId: project.id, phase: "release" }), "release_approver");
  assert.equal(await store.approverRole({ orgId: client.id, projectId: project.id, phase: "testing" }), "org_admin");
  await store.setApprovalPolicy({ orgId: client.id, projectId: project.id, approverRole: "project_approver" });
  assert.equal(await store.approverRole({ orgId: client.id, projectId: project.id, phase: "release" }), "project_approver", "the project's own policy wins over the organisation's phase policy");
});

test("a Slack workspace that installs the app stays inactive until it is approved for an organisation", async () => {
  const { db, store, internal } = await platformFixture();
  const saved = await store.saveSlackInstallation({ workspaceId: "T0SECOND", workspaceName: "second workspace", botTokenEncrypted: "v1:abc", installedBy: "U1" });
  assert.equal(saved.status, "pending");
  assert.deepEqual((await store.pendingSlackInstallations()).map((row) => row.workspace_id), ["T0SECOND"]);
  // Active without an organisation is refused by the database.
  await assert.rejects(() => db.query("update slack_installations set status = 'active' where workspace_id = 'T0SECOND'", []), /check/i);
  assert.equal((await store.approveSlackInstallation({ workspaceId: "T0SECOND", orgId: internal.id })).status, "active");
  // Installing again keeps the approval and takes the new token.
  const again = await store.saveSlackInstallation({ workspaceId: "T0SECOND", botTokenEncrypted: "v1:def" });
  assert.equal(again.status, "active");
  assert.equal((await store.slackInstallation("T0SECOND")).bot_token_encrypted, "v1:def");
  // Revoking removes the token, and a revoked workspace cannot be approved again by accident.
  await store.revokeSlackInstallation("T0SECOND");
  assert.equal((await store.slackInstallation("T0SECOND")).bot_token_encrypted, null);
  assert.equal(await store.approveSlackInstallation({ workspaceId: "T0SECOND", orgId: internal.id }), null);
});

test("nothing in the platform's code names an organisation", async () => {
  const { readdir, readFile } = await import("node:fs/promises");
  const seed = await seedData();
  const names = seed.organizations.flatMap((org) => [org.name, ...org.integrations.map((entry) => entry.account)]);
  for (const file of (await readdir(new URL("../lib/", import.meta.url))).filter((name) => /^platform-.*\.mjs$/.test(name))) {
    const text = await readFile(new URL(`../lib/${file}`, import.meta.url), "utf8");
    for (const name of names) assert.equal(text.includes(name), false, `${file} names ${name}`);
  }
});

test("recording a gate card again for the same Slack message never reopens a decided card", async () => {
  const { store } = await platformFixture();
  const card = { projectKey: "acme", stage: "srs", pr: 4, headSha: "a".repeat(40), repo: "org/acme", channelId: "C1", threadTs: "1.0", messageTs: "2.0" };
  // An open card can still be updated in place.
  await store.recordGateCard(card);
  const updated = await store.recordGateCard({ ...card, headSha: "b".repeat(40), metadataKept: true });
  assert.equal(updated.state, "open");
  assert.equal(updated.head_sha, "b".repeat(40));
  assert.equal(updated.metadata_kept, true);
  // Once decided, recording it again keeps the decision.
  const decided = await store.decideGateCard({ channelId: "C1", messageTs: "2.0", decision: "approved" });
  // A newer open card for the same step must not be replaced on the decided card's account.
  await store.recordGateCard({ ...card, messageTs: "3.0" });
  const again = await store.recordGateCard({ ...card, headSha: "c".repeat(40) });
  assert.equal(again.state, "decided");
  assert.equal(again.decision, "approved");
  assert.equal(again.head_sha, "b".repeat(40));
  assert.equal(String(again.updated_at), String(decided.updated_at));
  const stored = await store.gateCardByMessage({ channelId: "C1", messageTs: "2.0" });
  assert.equal(stored.state, "decided");
  assert.equal(stored.decision, "approved");
  assert.equal((await store.gateCardByMessage({ channelId: "C1", messageTs: "3.0" })).state, "open");
});
