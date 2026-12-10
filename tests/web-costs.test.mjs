// The ISO workflow cost dashboard's read (org-brain #465): an organization
// admin sees their own organisation's cost per run, step and person; nobody
// else does, and no other organisation's calls are in it.
import assert from "node:assert/strict";
import test from "node:test";
import { getCosts } from "../lib/web-api.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const as = (externalId) => ({ identity: { provider: "clerk", tenant: ISSUER, externalId } });

async function setup() {
  const fixture = await platformFixture();
  const { store, internal, client, anak } = fixture;
  const pat = await store.createUser({ displayName: "Pat" });
  await store.addMember({ orgId: internal.id, userId: pat.id });
  await store.setJobRole({ orgId: internal.id, userId: pat.id, role: "dev" });
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  await store.linkIdentity({ userId: pat.id, provider: "clerk", tenant: ISSUER, externalId: "user_pat" });
  await store.createProject({ orgId: internal.id, key: "lunch-poll", workflowDefinition: "iso-29110", repository: "org/lunch-poll", createdBy: anak.id });
  await store.createProject({ orgId: client.id, key: "client-site", workflowDefinition: "iso-29110", repository: "org/client-site", createdBy: anak.id });
  const call = (fields) => store.recordModelCall({ model: "anthropic/claude-sonnet-5.5", agent: "specification", inputTokens: 100, outputTokens: 10, workflow: "iso-29110", ...fields });
  await call({ projectKey: "lunch-poll", organization: internal.key, costUsd: 1.25, at: "2026-12-10T10:00:00Z" });
  await call({ projectKey: "lunch-poll", organization: internal.key, costUsd: 0.75, at: "2026-12-10T10:05:00Z" });
  await call({ projectKey: "client-site", organization: client.key, costUsd: 9, at: "2026-12-10T11:00:00Z" });
  await call({ projectKey: "loose", organization: "", costUsd: 5, at: "2026-12-10T12:00:00Z" });
  return { ...fixture, pat };
}

test("an organization admin sees only their organisation's costs", async () => {
  const { store, internal } = await setup();
  const answer = await getCosts(store, as("user_anak"), { orgId: internal.id, now: "2026-12-11T00:00:00Z" });
  assert.equal(answer.status, 200);
  assert.deepEqual(answer.body.organization, { id: internal.id, name: internal.name });
  assert.deepEqual(answer.body.runs.map((run) => [run.projectKey, run.calls, run.costUsd, run.status]), [["lunch-poll", 2, 2, "in-progress"]]);
  assert.deepEqual(answer.body.users.map((user) => [user.runs, user.costUsd]), [[1, 2]]);
  assert.equal(answer.body.dataSince, "2026-12-10T10:00:00.000Z", "the first call of this organisation, not of the platform");
  assert.equal(answer.body.architectures.length, 0, "no complete run yet, so no statistics");
  assert.match(answer.body.runs[0].startedAt, /^2026-12-10T10:00:00/, "fields are camelCase and times are ISO strings, as the web API's other answers");
});

test("a member who is not an admin is refused", async () => {
  const { store, internal } = await setup();
  assert.equal((await getCosts(store, as("user_pat"), { orgId: internal.id })).status, 403);
});

test("the time window is checked and applied", async () => {
  const { store, internal } = await setup();
  assert.equal((await getCosts(store, as("user_anak"), { orgId: internal.id, since: "yesterday" })).status, 400);
  assert.equal((await getCosts(store, as("user_anak"), { orgId: internal.id, since: "2026-12-11T00:00:00Z", until: "2026-12-10T00:00:00Z" })).status, 400);
  const later = await getCosts(store, as("user_anak"), { orgId: internal.id, since: "2026-12-10T10:01:00Z", until: "2026-12-11T00:00:00Z" });
  assert.deepEqual(later.body.runs.map((run) => [run.projectKey, run.calls, run.costUsd]), [["lunch-poll", 1, 0.75]]);
});

test("the platform-wide report still covers every organisation", async () => {
  const { store } = await setup();
  const report = await store.costReport({ now: "2026-12-11T00:00:00Z" });
  assert.deepEqual(report.runs.map((run) => run.project_key).sort(), ["client-site", "loose", "lunch-poll"]);
});
