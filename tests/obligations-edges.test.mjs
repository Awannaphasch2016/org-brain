// Obligations with a store that only records calls: what is refused before
// anything is written, what a repeat changes, and what the sweep does when a
// row or a notice cannot be written.
import assert from "node:assert/strict";
import test from "node:test";
import { BLOCKED_PREFIX, ObligationRefused, SWEEP_REF, assertNoBlockingObligations, blockingAt, confirmEffect, dischargeObligation, expiredNotice, openObligation, recordGateChecks, sweepObligations } from "../lib/obligations.mjs";

const DUE = "2026-12-19T10:00:00.000Z";
const NOW = new Date("2026-12-19T10:05:00.000Z");
const row = (change = {}) => ({ id: "o1", key: "effect:1", org_id: "org", project_id: "p", project_key: "demo", kind: "confirmation", subject: { decision: "approved", pr: 7 }, step: "srs", claimant: "user:1", discharger_kind: "platform", due_at: DUE, state: "open", ...change });

function fakeStore(rows, { refuse = [] } = {}) {
  const events = [];
  const messages = [];
  const opened = [];
  const byId = new Map(rows.map((entry) => [entry.id, entry]));
  return {
    events,
    messages,
    opened,
    obligationByKey: async (orgId, key) => [...byId.values()].find((entry) => entry.org_id === orgId && entry.key === key) ?? null,
    addObligation: async (input) => {
      opened.push(input);
      const made = row({ id: input.key, key: input.key, org_id: input.orgId, kind: input.kind, claimant: input.claimant, subject: input.subject, step: input.step });
      byId.set(made.id, made);
      return made;
    },
    addObligationEvent: async (event) => {
      if (refuse.includes(event.obligationId)) throw new Error("discharged cannot become expired");
      events.push(event);
      const after = { ...byId.get(event.obligationId), state: event.state, discharged_by: event.state === "discharged" ? event.by : null };
      byId.set(after.id, after);
      return after;
    },
    overdueObligations: async () => rows,
    openObligationsWithPrefix: async ({ prefix }) => [...byId.values()].filter((entry) => entry.state === "open" && entry.key.startsWith(prefix)),
    openBlockingObligations: async () => rows,
    addRunMessage: async (message) => void messages.push(message),
  };
}

test("an obligation with several values missing names them all and writes nothing", async () => {
  const store = fakeStore([]);
  await assert.rejects(openObligation(store, { kind: "unknown", key: " " }), (error) => error instanceof ObligationRefused && error.message === "an obligation needs key, org, kind, claimant, discharger kind");
  assert.deepEqual(store.opened, []);
});

test("discharging twice, or after a waiver, writes no second event; an unknown key is null", async () => {
  const store = fakeStore([row(), row({ id: "o2", key: "waived", state: "waived" })]);
  const discharge = (key, orgId = "org") => dischargeObligation(store, { orgId, key, by: "platform:x" });
  assert.equal((await discharge("effect:1")).state, "discharged");
  assert.equal((await discharge("effect:1")).state, "discharged");
  assert.equal((await discharge("waived")).state, "waived");
  assert.equal(await discharge("nothing"), null);
  assert.equal(await discharge("effect:1", "other-org"), null);
  assert.deepEqual(store.events.map((event) => event.obligationId), ["o1"]);
});

test("the claimant is still refused when spaces surround its name", async () => {
  const store = fakeStore([row()]);
  await assert.rejects(dischargeObligation(store, { orgId: "org", key: "effect:1", by: " user:1 " }), ObligationRefused);
  assert.deepEqual(store.events, []);
});

test("the sweep goes on past an obligation discharged meanwhile, and says nothing about it", async () => {
  const store = fakeStore([row(), row({ id: "o2", key: "effect:2" })], { refuse: ["o1"] });
  const lines = [];
  const expired = await sweepObligations({ store, now: NOW, log: (line) => lines.push(line) });
  assert.deepEqual(expired.map((entry) => [entry.id, entry.state]), [["o2", "expired"]]);
  assert.deepEqual(store.events, [{ obligationId: "o2", state: "expired", by: SWEEP_REF, evidence: { dueAt: DUE, at: NOW.toISOString() } }]);
  assert.equal(lines.length, 1);
  assert.deepEqual(store.messages.map((message) => message.structured.obligation), ["o2"]);
});

test("the sweep expires every row although a notice fails, and writes no notice without a project", async () => {
  const store = fakeStore([row({ project_key: null }), row({ id: "o2" }), row({ id: "o3" })]);
  const tried = [];
  store.addRunMessage = async (message) => {
    tried.push(message.structured.obligation);
    throw new Error("run record unavailable");
  };
  const expired = await sweepObligations({ store, now: NOW, log: () => undefined });
  assert.deepEqual(expired.map((entry) => entry.id), ["o1", "o2", "o3"]);
  assert.deepEqual(tried, ["o2", "o3"]);
});

test("a notice for an obligation that is no confirmation names its kind, step, due time and key", () => {
  assert.equal(expiredNotice(row({ kind: "evidence", key: "evidence:1" })), "An obligation (evidence) of srs was not discharged by 2026-12-19 10:00 UTC: evidence:1.");
  assert.equal(expiredNotice(row({ kind: "evidence", key: "evidence:1", step: null, due_at: null })), "An obligation (evidence) of this project was not discharged by its due time: evidence:1.");
});

test("only open, blocking obligations of this step or an earlier one block; an unknown step blocks nothing", () => {
  const all = [
    { key: "earlier", state: "open", blocks_gate: true, step: "tor" },
    { key: "same", state: "open", blocksGate: true, step: "srs" },
    { key: "later", state: "open", blocksGate: true, step: "uat" },
    { key: "expired", state: "expired", blocksGate: true, step: "srs" },
    { key: "advisory", state: "open", blocksGate: false, step: "srs" },
    { key: "no step", state: "open", blocksGate: true, step: null },
  ];
  assert.deepEqual(blockingAt(all, "srs").map((o) => o.key), ["earlier", "same"]);
  assert.deepEqual(blockingAt(all, "setup"), []);
  assert.deepEqual(blockingAt(null, "srs"), []);
});

test("a refused gate counts every blocking obligation and names the first five", async () => {
  const rows = [1, 2, 3, 4, 5, 6].map((n) => ({ key: `k${n}`, kind: "evidence", state: "open", blocks_gate: true, step: "srs", subject: n === 1 ? { openItem: "OI-001" } : {} }));
  const at = { orgId: "org", projectId: "p", stage: "srs" };
  const named = "evidence OI-001; evidence k2; evidence k3; evidence k4; evidence k5";
  await assert.rejects(assertNoBlockingObligations(fakeStore(rows), at), { message: `${BLOCKED_PREFIX}: 6 open obligations block the srs gate: ${named}; …` });
  await assert.rejects(assertNoBlockingObligations(fakeStore(rows.slice(0, 5)), at), { message: `${BLOCKED_PREFIX}: 5 open obligations block the srs gate: ${named}` });
});

test("required checks that have not passed stay owed; passed, they are discharged with each check's result", async () => {
  const store = fakeStore([]);
  const input = { orgId: "org", projectId: "p", projectKey: "demo", stage: "srs", pr: 7, headSha: "a".repeat(40) };
  for (const readiness of [null, { state: "pending" }, { state: "failed" }]) assert.equal((await recordGateChecks(store, { ...input, readiness })).state, "open");
  assert.deepEqual(store.events, []);
  const passed = await recordGateChecks(store, { ...input, readiness: { state: "passed", items: [{ name: "build", state: "passed", url: "x" }] } });
  assert.equal(passed.state, "discharged");
  assert.deepEqual(store.events.map((event) => [event.by, event.evidence]), [["platform:required-checks", { head: input.headSha, checks: [{ name: "build", state: "passed" }] }]]);
});

test("only a confirmed effect discharges the decision's confirmation", async () => {
  const store = fakeStore([row()]);
  const decision = { id: "1", orgId: "org" };
  assert.equal(await confirmEffect(store, decision, { state: "failed", what: "merge" }, { id: "e1" }), null);
  assert.equal(await confirmEffect(store, null, { state: "confirmed" }, { id: "e1" }), null);
  assert.deepEqual(store.events, []);
  assert.equal((await confirmEffect(store, decision, { state: "confirmed", what: "merge" }, { id: "e2" })).state, "discharged");
  assert.deepEqual(store.events[0].evidence, { actedFor: "e2", effect: "merge" });
});
