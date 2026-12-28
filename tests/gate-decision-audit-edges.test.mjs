// What a gate decision's record keeps, whom it is written under, and what
// happens when a write or a read fails around it.
import assert from "node:assert/strict";
import test from "node:test";
import { REASON_LIMIT, checkGateEvidence, checkSendBack, decisionDetail, gateAuditHooks, recordDecision, recordGateDecision, recordGateEffect, recordGateEvent, summarizeDecisions } from "../lib/gate-decision-audit.mjs";
import { databaseFindings, missingFindings } from "../scripts/check-lesson-findings.mjs";

const quiet = () => {};
const card = { projectId: "lunch-poll", stage: "srs", pr: 4, headSha: "0123456789abcdef0123" };
const person = { via: "web", orgId: "org-1", userId: "user-1" };
const down = async () => { throw new Error("connection lost"); };
// A decision already recorded, as recordGateDecision returns it.
const decision = {
  id: "record-1", action: "phase.approve", orgId: "org-1", projectId: "p-1", projectKey: "lunch-poll",
  subject: { step: "srs", pr: 4 }, actor: { kind: "person", userId: "user-1" }, channel: "web", forWhom: "user-1",
  authority: { kind: "own_right" }, producedStep: "srs", requestTraceId: "trace-1",
};

test("a person's typed reason is never kept; a delegate agent's is, up to the limit", () => {
  const typed = decisionDetail({ status: "revise", card, decider: { ...person, reason: "private words" } });
  assert.equal("reason" in typed, false);
  assert.equal(JSON.stringify(typed).includes("private words"), false);
  const agent = { id: "a1", name: "Reviewer", grant: "g1" };
  assert.equal(decisionDetail({ status: "revise", card, decider: { agent, reason: ` ${"x".repeat(REASON_LIMIT + 1)}` } }).reason, "x".repeat(REASON_LIMIT));
  assert.equal(decisionDetail({ status: "revise", card, decider: { agent, reason: "   " } }).reason, null);
});

// Runs recordDecision against a store that only knows projects by key.
async function auditedOrg(projects) {
  const rows = [];
  const store = { audit: async (row) => rows.push(row), projectsByKey: async () => projects };
  assert.equal(await recordDecision({ status: "approved", card, decider: { via: "slack" } }, { store, log: quiet }), true);
  return rows[0].orgId;
}

test("the organisation is read from the project's key only when one organisation has that key", async () => {
  assert.equal(await auditedOrg([{ org_id: "org-1" }]), "org-1");
  assert.equal(await auditedOrg([{ org_id: "org-1" }, { org_id: "org-2" }]), null);
  assert.equal(await auditedOrg([]), null);
});

test("a decision whose acted-for record cannot be written leaves no audit row either", async () => {
  const audited = [];
  const store = { addActedFor: down, audit: async (row) => audited.push(row) };
  assert.deepEqual(await recordGateDecision({ status: "approved", card, decider: person }, { store, log: quiet }), { written: false, actedFor: null });
  await assert.rejects(gateAuditHooks(person, { store, log: quiet }).audit({ status: "approved", card }), { name: "ActedForNotWritten" });
  assert.deepEqual(audited, []);
});

test("a status that is not a decision, or a replay, touches no store", async () => {
  const store = new Proxy({}, { get: (_, name) => { throw new Error(`the store was asked for ${String(name)}`); } });
  const nothing = { written: false, actedFor: null };
  assert.deepEqual(await recordGateDecision({ status: "ignored", card, decider: person }, { store, log: quiet, required: true }), nothing);
  assert.deepEqual(await recordGateDecision({ status: "approved", replay: true, card, decider: person }, { store, log: quiet, required: true }), nothing);
});

test("an effect that already happened never throws: a failed write returns null", async () => {
  assert.equal(await recordGateEffect(decision, { state: "confirmed", what: "merged" }, { store: { addActedFor: down }, log: quiet }), null);
  assert.equal(await recordGateEvent(decision, { name: "card.update", outcome: "confirmed", what: "card" }, { store: { recordRunEvent: down }, log: quiet }), null);
  assert.equal(await recordGateEffect(null, { state: "confirmed" }, { store: { addActedFor: down }, log: quiet }), null);
});

test("the effect's row is returned even when its confirmation cannot be discharged", async () => {
  const row = { id: "effect-1" };
  // The store has no way to read or discharge an obligation.
  const store = { addActedFor: async () => row };
  assert.equal(await recordGateEffect(decision, { state: "confirmed", what: "merged" }, { store, log: quiet }), row);
});

test("only a failed effect's event carries an error, and it says something when no detail is given", async () => {
  const store = { recordRunEvent: async () => {} };
  const event = (effect) => recordGateEvent(decision, { name: "card.update", what: "the card", ...effect }, { store, log: quiet });
  const confirmed = await event({ outcome: "confirmed", detail: "unused" });
  assert.deepEqual([confirmed.errorMessage, confirmed.stage, confirmed.requestTraceId], ["", "srs", "trace-1"]);
  assert.equal((await event({ outcome: "failed" })).errorMessage, "it failed");
  assert.equal((await event({ outcome: "failed", detail: "message_not_found" })).errorMessage, "message_not_found");
});

test("a send-back count that cannot be read refuses nothing and says it was not checked", async () => {
  const lines = [];
  const store = { projectByKey: async () => ({ id: "p-1" }), stepDecisionsOf: down };
  await checkSendBack({ card, decider: person }, { store, log: (line) => lines.push(String(line)) });
  assert.equal(lines.length, 1);
  assert.match(lines[0], /not-checked/);
  assert.match(lines[0], /connection lost/);
});

test("the send-back cap holds even when the refusal itself cannot be recorded", async () => {
  const revise = { subject: { decision: "revise" } };
  const store = { projectByKey: async () => ({ id: "p-1" }), stepDecisionsOf: async () => [revise, revise, revise], addActedFor: down };
  await assert.rejects(checkSendBack({ card, decider: person }, { store, log: quiet }), /^Error: send-back refused: the srs step has been sent back 3 times in a row/);
});

test("gate evidence that cannot be read stops the approval; a project the platform does not have is not checked", async () => {
  await assert.rejects(checkGateEvidence({ card, decider: person }, { store: { projectByKey: down } }), /connection lost/);
  assert.equal(await checkGateEvidence({ card, decider: person }, { store: { projectByKey: async () => null } }), undefined);
});

test("counts keep decisions with nobody known under one entry, and list who decided most first", () => {
  const summary = summarizeDecisions([
    { detail: { by: "person", action: "approve" } },
    { actor_user_id: "u1", detail: { by: "person", action: "approve" } },
    { actor_user_id: "u1", detail: { by: "delegate-agent" } },
    { actor_user_id: "u2", detail: null },
  ]);
  assert.deepEqual(summary, {
    total: { all: 3, person: 2, delegateAgent: 1 },
    byAction: { approve: { person: 2, delegateAgent: 0 }, unknown: { person: 0, delegateAgent: 1 } },
    people: [{ userId: "u1", name: null, person: 1, delegateAgent: 1 }, { userId: null, name: null, person: 1, delegateAgent: 0 }],
  });
  assert.deepEqual(summarizeDecisions(null), { total: { all: 0, person: 0, delegateAgent: 0 }, byAction: {}, people: [] });
});

test("a lesson's cited finding must be recorded; its other sources are not findings", () => {
  const lessons = [{ id: "L-1", sources: ["F-001", "F-002", "CD-034", "F-12"] }, { id: "L-2", sources: ["F-0030"] }];
  assert.deepEqual(missingFindings(lessons, new Set(["F-001"])), [{ lesson: "L-1", finding: "F-002" }, { lesson: "L-2", finding: "F-0030" }]);
  assert.deepEqual(missingFindings(lessons, new Set(["F-001", "F-002", "F-0030"])), []);
});

test("the recorded findings are read through the login given, and a failed read is not an empty list", async () => {
  const urls = [];
  const connect = async (url) => { urls.push(url); return { query: async () => ({ rows: [{ id: "F-001" }, { id: "F-002" }] }) }; };
  assert.deepEqual(await databaseFindings("reader-login", connect), new Set(["F-001", "F-002"]));
  assert.deepEqual(urls, ["reader-login"]);
  await assert.rejects(databaseFindings("reader-login", async () => ({ query: down })), /connection lost/);
});
