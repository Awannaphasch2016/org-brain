// Delegate agents and their keys: input that is refused before anything is
// written, keys that are added beside earlier ones, and what one organisation
// cannot do to another's.
import assert from "node:assert/strict";
import test from "node:test";
import { agentFromKey, createAgent, delegableOptions, disableAgent, grantDecisions, issueAgentKey, revokeGrant } from "../lib/agent-delegation.mjs";
import { platformFixture } from "./platform-harness.mjs";

const PROJECT = "task-tracker-lite-1675";
const DAY = 86_400_000;

async function world() {
  const fixture = await platformFixture();
  const { store, client, internal, anak, db } = fixture;
  const as = { orgId: client.id, identity: { provider: "orgbrain", tenant: "", externalId: anak.id } };
  const count = async (table) => Number((await db.query(`select count(*) as n from ${table}`)).rows[0].n);
  return { store, as, count, elsewhere: { ...as, orgId: internal.id } };
}

test("a delegate agent's name is 1 to 80 characters once trimmed; a refused one is not created", async () => {
  const { store, as, count } = await world();
  for (const name of [undefined, "   ", "x".repeat(81)]) assert.equal((await createAgent(store, { ...as, name })).code, "validation");
  assert.equal(await count("agents"), 0);
  assert.equal((await createAgent(store, { ...as, name: `  ${"x".repeat(80)}  ` })).agent.name, "x".repeat(80));
});

test("a key's expiry is a date after now and at most 365 days away", async () => {
  const { store, as, count } = await world();
  const now = Date.now();
  const make = (keyExpiresAt) => createAgent(store, { ...as, name: "Bot", keyExpiresAt, now });
  for (const refused of ["not a date", new Date(now), new Date(now + 365 * DAY + 1)]) assert.equal((await make(refused)).code, "validation", String(refused));
  assert.equal(await count("agents"), 0, "a refused expiry leaves no delegate agent without a key");
  assert.equal((await make(new Date(now + 365 * DAY))).ok, true);
});

test("a key issued without replacing leaves the earlier one working; a refused expiry takes no key back", async () => {
  const { store, as } = await world();
  const { agent, key } = await createAgent(store, { ...as, name: "Bot" });
  assert.equal((await issueAgentKey(store, { ...as, agentId: agent.id, expiresAt: "2000-01-01" })).code, "validation");
  assert.equal((await agentFromKey(store, key)).id, agent.id);
  const second = await issueAgentKey(store, { ...as, agentId: agent.id, replace: false });
  const [one, two] = [await agentFromKey(store, key), await agentFromKey(store, second.key)];
  assert.deepEqual([one.id, two.id], [agent.id, agent.id]);
  assert.notEqual(one.key_id, two.key_id, "each names the key that acted");
});

test("a disabled delegate agent gets no new key and no grant", async () => {
  const { store, as, count } = await world();
  const { agent } = await createAgent(store, { ...as, name: "Bot" });
  await disableAgent(store, { ...as, agentId: agent.id });
  const keys = await count("agent_keys");
  assert.equal((await issueAgentKey(store, { ...as, agentId: agent.id })).code, "conflict");
  assert.equal((await grantDecisions(store, { ...as, agentId: agent.id, projectKey: PROJECT, phases: ["tor"], actions: ["phase.approve"] })).code, "conflict");
  assert.deepEqual([await count("agent_keys"), await count("agent_grants")], [keys, 0]);
});

test("phases are named, or \"*\" on its own; anything else is refused for reading and granting alike", async () => {
  const { store, as, count } = await world();
  const { agent } = await createAgent(store, { ...as, name: "Bot" });
  const at = { ...as, agentId: agent.id, projectKey: PROJECT };
  for (const phases of [[], "tor", ["*", "tor"], ["TOR"], ["tor; drop"]]) {
    assert.equal((await delegableOptions(store, { ...at, phases })).code, "validation", JSON.stringify(phases));
    assert.equal((await grantDecisions(store, { ...at, phases, actions: ["phase.approve"] })).code, "validation", JSON.stringify(phases));
  }
  assert.equal(await count("agent_grants"), 0);
  const { grant } = await grantDecisions(store, { ...at, phases: ["tor", "tor"], actions: ["phase.approve", "phase.approve"] });
  assert.deepEqual([grant.phases, grant.actions], [["tor"], ["phase.approve"]], "a repeated name is kept once");
});

test("through another organisation, an admin of both reaches neither the delegate agent nor its grant", async () => {
  const { store, as, elsewhere } = await world();
  const { agent, key } = await createAgent(store, { ...as, name: "Bot" });
  const { grant } = await grantDecisions(store, { ...as, agentId: agent.id, projectKey: PROJECT, phases: ["tor"], actions: ["phase.approve"] });
  assert.equal((await disableAgent(store, { ...elsewhere, agentId: agent.id })).code, "not_found");
  assert.equal((await issueAgentKey(store, { ...elsewhere, agentId: agent.id })).code, "not_found");
  assert.equal((await revokeGrant(store, { ...elsewhere, grantId: grant.id })).code, "not_found");
  assert.equal((await agentFromKey(store, key)).id, agent.id);
  assert.equal((await store.agentGrantById(grant.id)).revoked_at, null);
});
