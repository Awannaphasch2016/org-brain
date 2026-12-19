// W1-4 (owner-approved plan, 19 Dec 2026): obligations. Open items behave
// exactly as before; every gate decision karant.ai carries out afterwards
// opens a confirmation obligation that expires, and says so, if the effect is
// never confirmed; a gate does not open while an open obligation blocks it;
// the claimant never discharges its own obligation; and the history is
// append-only.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { postAgentDecision } from "../lib/agent-api.mjs";
import { checkGateEvidence, recordGateDecision, recordGateEffect } from "../lib/gate-decision-audit.mjs";
import {
  ASK_DUE_MS,
  EFFECT_CONFIRMATION_DUE_MS,
  OBLIGATION_EXPIRED,
  ObligationRefused,
  REGISTER_SYNC_REF,
  askObligation,
  assertDischargerNotClaimant,
  assertNoBlockingObligations,
  checkKey,
  openItemKey,
  recordGateChecks,
  dischargeObligation,
  effectKey,
  openObligation,
  sweepObligations,
  syncOpenItems,
} from "../lib/obligations.mjs";
import { itemsDueAt, openItemsRefusal, openItemsSection, parseOpenItems } from "../lib/open-items.mjs";
import { gateFailureText } from "../lib/slack-gate.mjs";
import { HEAD, PROJECT, REASON, delegate, records, withCard, world } from "./acted-for-harness.mjs";

const root = new URL("../", import.meta.url);
const OWNER_SLACK = "U0CFRUV378D";

// --- fixture parity -----------------------------------------------------------

test("open items behave exactly as before: the gate's items, refusal and card section match the code before W1-4 for every register and stage", () => {
  const fixture = JSON.parse(readFileSync(new URL("tests/fixtures/open-items/parity-before-w1-4.json", root), "utf8"));
  assert.equal(fixture.cases.length, 48, "four registers, twelve stages each");
  let due = 0;
  for (const c of fixture.cases) {
    const text = readFileSync(new URL(c.register, root), "utf8");
    const label = `${c.register} at ${c.stage || "(none)"}`;
    assert.deepEqual(itemsDueAt(parseOpenItems(text), c.stage).map((item) => item.id), c.due, label);
    assert.equal(openItemsRefusal(text, c.stage), c.refusal, label);
    assert.equal(openItemsSection(text, c.stage), c.section, label);
    due += c.due.length;
  }
  assert.ok(due > 20, "the fixtures include gates with items due");
});

test("an item due is returned as the very item read, in register order", () => {
  const items = parseOpenItems(readFileSync(new URL("tests/fixtures/open-items/mixed.md", root), "utf8"));
  const due = itemsDueAt(items, "architecture");
  assert.ok(due.every((item) => items.includes(item)));
  assert.deepEqual(due.map((item) => item.id), ["OI-002", "OI-003", "OI-005"]);
});

// --- the database: claims are not facts, history is append-only ---------------

const base = (w, change = {}) => ({ key: "evidence:tor:1", orgId: w.client.id, projectId: w.project.id, projectKey: PROJECT, kind: "evidence", subject: { step: "tor" }, step: "tor", claimant: "phase_agent:tor", dischargerKind: "person", blocksGate: true, ...change });

test("the claimant cannot discharge its own obligation: refused by the code and by the database", async () => {
  const w = await world();
  const row = await openObligation(w.store, base(w));
  assert.equal(row.state, "open");
  assert.throws(() => assertDischargerNotClaimant("phase_agent:tor", "phase_agent:tor"), ObligationRefused);
  assert.throws(() => assertDischargerNotClaimant("phase_agent:tor", ""), ObligationRefused);
  await assert.rejects(dischargeObligation(w.store, { orgId: w.client.id, key: row.key, by: "phase_agent:tor" }), ObligationRefused);
  // The database, without the code: an event by the claimant, and a row that names it.
  await assert.rejects(w.db.query("insert into obligation_events (obligation_id, state, by_ref) values ($1, 'discharged', 'phase_agent:tor')", [row.id]), /the claimant cannot discharge it/);
  await assert.rejects(
    w.db.query("insert into obligations (key, org_id, kind, claimant, discharger_kind, state, discharged_by, discharged_at) values ('x', $1, 'check', 'platform:x', 'platform', 'discharged', 'platform:x', now())", [w.client.id]),
    /obligations_discharger_is_not_claimant/,
  );
  assert.equal((await w.store.obligationByKey(w.client.id, row.key)).state, "open");
  const done = await dischargeObligation(w.store, { orgId: w.client.id, key: row.key, by: `person:${OWNER_SLACK}`, evidence: { note: "checked" } });
  assert.deepEqual([done.state, done.discharged_by], ["discharged", `person:${OWNER_SLACK}`]);
});

test("state changes are an append-only history; obligations.state is only their projection", async () => {
  const w = await world();
  const row = await openObligation(w.store, base(w, { dueAt: new Date(Date.now() - 1000) }));
  // Opening the same key again returns the same obligation, not a second one.
  assert.equal((await openObligation(w.store, base(w))).id, row.id);
  await assert.rejects(w.db.query("update obligations set state = 'discharged' where id = $1", [row.id]), /change only through obligation_events: UPDATE/);
  await assert.rejects(w.db.query("delete from obligations where id = $1", [row.id]), /DELETE/);
  await assert.rejects(w.db.query("truncate obligations cascade"), /TRUNCATE/);
  await sweepObligations({ store: w.store, log: () => undefined });
  await dischargeObligation(w.store, { orgId: w.client.id, key: row.key, by: `person:${OWNER_SLACK}` });
  // A discharged obligation does not expire or open again.
  await assert.rejects(w.store.addObligationEvent({ obligationId: row.id, state: "expired", by: "platform:obligation-sweep" }), /discharged cannot become expired/);
  await assert.rejects(w.store.addObligationEvent({ obligationId: row.id, state: "open", by: "platform:x" }), /opened only once/);
  const events = await w.store.obligationEvents(row.id);
  assert.deepEqual(events.map((event) => [event.state, event.by_ref]), [["open", "phase_agent:tor"], ["expired", "platform:obligation-sweep"], ["discharged", `person:${OWNER_SLACK}`]]);
  await assert.rejects(w.db.query("update obligation_events set by_ref = 'x' where id = $1", [events[0].id]), /append-only: UPDATE/);
  await assert.rejects(w.db.query("delete from obligation_events where id = $1", [events[0].id]), /append-only: DELETE/);
  await assert.rejects(w.db.query("truncate obligation_events"), /append-only: TRUNCATE/);
  assert.equal((await w.store.obligationEvents(row.id)).length, 3);
  // Kinds and dischargers are closed sets: a word outside them is refused.
  await assert.rejects(openObligation(w.store, base(w, { key: "k2", kind: "chore" })), /needs kind/);
  await assert.rejects(openObligation(w.store, base(w, { key: "k3", dischargerKind: "unknown" })), /needs discharger kind/);
  await assert.rejects(openObligation(w.store, base(w, { key: "k4", claimant: "" })), /needs claimant/);
});

// --- effects: confirmed, or expired and said -----------------------------------

const approve = (w, d, card, decide, idempotencyKey) =>
  postAgentDecision(w.store, d.agent, { projectKey: PROJECT, cardId: card.id, body: { action: "approve", reason: REASON, idempotencyKey, expect: { headSha: HEAD } }, key: d.key, decide });

test("an approval opens a confirmation obligation, discharged by karant.ai with the merge's effect record", async () => {
  const w = await world();
  const d = await delegate(w);
  const { card, gh, decide } = await withCard(w);
  const { answer } = await approve(w, d, card, decide, "oblig-00001");
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  assert.equal(gh.state.merges.length, 1);
  const [decision, effect] = await records(w);
  const row = await w.store.obligationByKey(w.client.id, effectKey(decision.id));
  assert.equal(row.kind, "confirmation");
  assert.equal(row.claimant, `delegate_agent:${d.agent.id}`, "whoever decided claims it takes effect");
  assert.equal(row.discharger_kind, "platform");
  assert.equal(row.step, "tor");
  assert.equal(row.subject.decision, "approved");
  assert.equal(row.state, "discharged");
  assert.equal(row.discharged_by, "platform:karant.ai");
  assert.equal(row.discharge_evidence.actedFor, effect.id, "the evidence is the effect's acted-for record");
  const due = new Date(row.due_at).getTime() - new Date(row.created_at).getTime();
  assert.ok(Math.abs(due - EFFECT_CONFIRMATION_DUE_MS) < 5_000, `due in ${EFFECT_CONFIRMATION_DUE_MS} ms (${due})`);
  // The sweep later finds nothing to say.
  assert.deepEqual(await sweepObligations({ store: w.store, now: new Date(Date.now() + 2 * EFFECT_CONFIRMATION_DUE_MS), log: () => undefined }), []);
});

test("an unconfirmed effect past due expires and raises the alert, once: a log line and a notice in the project's run record", async () => {
  const w = await world();
  const card = { projectId: PROJECT, stage: "architecture", pr: 31, headSha: HEAD };
  const decider = { via: "web", orgId: w.client.id, userId: w.anak.id };
  const { actedFor } = await recordGateDecision({ status: "approved", card, decider }, { store: w.store, log: () => undefined, required: true });
  // The merge failed: nothing is confirmed, the obligation stays open.
  await recordGateEffect(actedFor, { state: "failed", what: "merge pull request #31", detail: "conflict" }, { store: w.store, log: () => undefined });
  const key = effectKey(actedFor.id);
  assert.equal((await w.store.obligationByKey(w.client.id, key)).state, "open");
  assert.equal((await w.store.obligationByKey(w.client.id, key)).claimant, `user:${w.anak.id}`);
  const lines = [];
  const log = (line) => lines.push(line);
  // Before the due point: nothing.
  assert.equal((await sweepObligations({ store: w.store, now: new Date(Date.now() + EFFECT_CONFIRMATION_DUE_MS - 60_000), log })).length, 0);
  // After it: expired, and said.
  const later = new Date(Date.now() + EFFECT_CONFIRMATION_DUE_MS + 60_000);
  const expired = await sweepObligations({ store: w.store, now: later, log });
  assert.equal(expired.length, 1);
  assert.equal(expired[0].state, "expired");
  assert.equal(lines.length, 1);
  assert.match(lines[0], new RegExp(`^\\[obligation\\] EXPIRED kind=confirmation key=${key} project=${PROJECT} step=architecture `));
  const notices = (await w.db.query("select * from run_messages where project_key = $1 and structured->>'type' = $2", [PROJECT, OBLIGATION_EXPIRED])).rows;
  assert.equal(notices.length, 1);
  assert.equal(notices[0].kind, "reply");
  assert.equal(notices[0].agent, "karant.ai");
  assert.match(notices[0].body, /has not confirmed that the approved decision of architecture on pull request #31 took effect/);
  assert.equal(notices[0].structured.stage, undefined, "the notice names no stage, so it never reads as the run moving on");
  // A second sweep does not say it again.
  assert.equal((await sweepObligations({ store: w.store, now: new Date(later.getTime() + 60_000), log })).length, 0);
  assert.equal(lines.length, 1);
  // A late confirmation is still recorded.
  await recordGateEffect(actedFor, { state: "confirmed", what: "merged pull request #31" }, { store: w.store, log: () => undefined });
  assert.equal((await w.store.obligationByKey(w.client.id, key)).state, "discharged");
});

test("a decision with nothing to carry out opens no confirmation obligation", async () => {
  const w = await world();
  const card = { projectId: PROJECT, stage: "tor", pr: 12, headSha: HEAD };
  for (const status of ["approval-recorded", "revise"]) {
    const { actedFor } = await recordGateDecision({ status, card, decider: { via: "web", orgId: w.client.id, userId: w.anak.id } }, { store: w.store, log: () => undefined, required: true });
    assert.equal(await w.store.obligationByKey(w.client.id, effectKey(actedFor.id)), null, status);
  }
  for (const status of ["rejected", "reject-draft"]) {
    const { actedFor } = await recordGateDecision({ status, card, decider: { via: "web", orgId: w.client.id, userId: w.anak.id } }, { store: w.store, log: () => undefined, required: true });
    assert.equal((await w.store.obligationByKey(w.client.id, effectKey(actedFor.id))).subject.effect, "close", status);
  }
});

// --- gates ---------------------------------------------------------------------

test("a gate does not open while an open blocking obligation is due by it; nothing is commented, merged or recorded", async () => {
  const w = await world();
  const d = await delegate(w);
  const { card, gh, decide } = await withCard(w);
  // Due at a later step: does not block this gate.
  await openObligation(w.store, base(w, { key: "evidence:srs:1", step: "srs" }));
  // Not blocking: does not block.
  await openObligation(w.store, base(w, { key: "evidence:tor:note", blocksGate: false }));
  // Due by this gate and blocking: blocks.
  const blocking = await openObligation(w.store, base(w));
  const refused = await approve(w, d, card, decide, "oblig-00002");
  assert.equal(refused.answer.status, 409, JSON.stringify(refused.answer.body));
  assert.match(refused.answer.body.error.message, /^approval blocked: 1 open obligation blocks the tor gate: evidence evidence:tor:1$/);
  assert.match(gateFailureText(refused.answer.body.error.message), /^Gate did not record the approval: 1 open obligation blocks the tor gate.*Nothing was changed/);
  assert.equal(gh.state.merges.length, 0);
  assert.equal((gh.state.comments[card.pr] ?? []).length, 0);
  assert.equal((await records(w)).filter((row) => row.kind === "decision" && row.outcome === "allowed").length, 0, "no decision recorded");
  // The step's required checks were recorded as an obligation the platform's check discharged.
  const checks = await w.store.obligationByKey(w.client.id, checkKey(w.project.id, "tor", HEAD));
  assert.deepEqual([checks.kind, checks.claimant, checks.state, checks.discharged_by, checks.blocks_gate], ["check", "phase_agent:tor", "discharged", "platform:required-checks", true]);
  // Discharged by someone other than its claimant: the gate opens.
  await dischargeObligation(w.store, { orgId: w.client.id, key: blocking.key, by: `user:${w.anak.id}` });
  const approved = await approve(w, d, card, decide, "oblig-00003");
  assert.equal(approved.answer.status, 200, JSON.stringify(approved.answer.body));
  assert.equal(gh.state.merges.length, 1);
});

const register = (lines) => ["# Open items: demo", "", ...lines, ""].join("\n");

test("the gate mirrors the register at the card's commit: open items become obligations, resolved ones are discharged by the person", async () => {
  const w = await world();
  const d = await delegate(w);
  const path = `projects/${PROJECT}/open-items.md`;
  const text = register([
    `- OI-001 | needed-by: tor | resolved | Who approves | decision: The owner | decided-by: ${OWNER_SLACK} 2026-12-19 | raised-in: setup`,
    "- OI-002 | needed-by: srs | open | Sign-in method | raised-in: tor",
  ]);
  const { card, gh, decide } = await withCard(w, { contents: { [`${HEAD}:${path}`]: text } });
  const { answer } = await approve(w, d, card, decide, "oblig-00004");
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  assert.equal(gh.state.merges.length, 1);
  const one = await w.store.obligationByKey(w.client.id, openItemKey(w.project.id, "OI-001"));
  const two = await w.store.obligationByKey(w.client.id, openItemKey(w.project.id, "OI-002"));
  assert.deepEqual([one.kind, one.step, one.claimant, one.discharger_kind, one.state, one.discharged_by, one.blocks_gate], ["decision", "tor", "platform:setup", "person", "discharged", `person:${OWNER_SLACK}`, true]);
  assert.equal(one.discharge_evidence.ref, HEAD);
  assert.deepEqual([two.claimant, two.state, two.step], ["phase_agent:tor", "open", "srs"]);
  // Mirroring again changes nothing.
  const again = await syncOpenItems(w.store, { orgId: w.client.id, projectId: w.project.id, projectKey: PROJECT, items: parseOpenItems(text), ref: HEAD });
  assert.deepEqual(again.map((row) => [row.id, row.state]), [[one.id, "discharged"], [two.id, "open"]]);
  assert.equal((await w.store.obligationEvents(one.id)).length, 2);
});

test("an item due by the gate is refused with the same words as before, before any obligation is checked", async () => {
  const w = await world();
  const d = await delegate(w);
  const text = register(["- OI-001 | needed-by: tor | open | Who approves | raised-in: setup"]);
  const { card, gh, decide } = await withCard(w, { contents: { [`${HEAD}:projects/${PROJECT}/open-items.md`]: text } });
  const { answer } = await approve(w, d, card, decide, "oblig-00005");
  assert.equal(answer.status, 409);
  assert.equal(answer.body.error.message, "approval refused: open items due by the tor gate are not resolved: OI-001 Who approves");
  assert.equal(gh.state.merges.length, 0);
});

// --- asks ----------------------------------------------------------------------

test("every ask has a due point and expires: shown as expired, never answered for anyone", () => {
  const asked = "2026-12-19T00:00:00.000Z";
  const open = askObligation({ createdAt: asked, step: "srs", askedBy: "specification" }, { now: new Date(Date.parse(asked) + ASK_DUE_MS - 1) });
  assert.deepEqual(open, { kind: "answer", step: "srs", claimant: "specification", dueAt: new Date(Date.parse(asked) + ASK_DUE_MS).toISOString(), state: "open" });
  assert.equal(askObligation({ createdAt: asked }, { now: new Date(Date.parse(asked) + ASK_DUE_MS + 1) }).state, "expired");
  // An ask with no time it was asked: its state is unknown, not open.
  assert.deepEqual(askObligation({ createdAt: null }), { kind: "answer", step: null, claimant: null, dueAt: null, state: "unknown" });
});

// --- review of #671: keys per project, nothing stale blocks ---------------------

let made = 0;
async function anotherProject(w) {
  made += 1;
  return w.store.createProject({ orgId: w.client.id, key: `obligations-extra-${made}`, workflowDefinition: "iso", repository: `extra-${made}`, createdBy: w.anak.id });
}
const gate = (w, project, stage, register, headSha = HEAD) => checkGateEvidence({ card: { projectId: project.key, stage, pr: 1, headSha }, register, decider: { via: "web", orgId: w.client.id } }, { store: w.store });

test("two projects of one organisation with the same item id keep separate obligations; resolving in one does not touch the other", async () => {
  const w = await world();
  const other = await anotherProject(w);
  const open = register(["- OI-001 | needed-by: srs | open | Sign-in method | raised-in: tor"]);
  const resolved = register([`- OI-001 | needed-by: srs | resolved | Sign-in method | decision: Email | decided-by: ${OWNER_SLACK} 2026-12-19 | raised-in: tor`]);
  await syncOpenItems(w.store, { orgId: w.client.id, projectId: w.project.id, projectKey: PROJECT, items: parseOpenItems(open), ref: "a" });
  await syncOpenItems(w.store, { orgId: w.client.id, projectId: other.id, projectKey: other.key, items: parseOpenItems(resolved), ref: "b" });
  const a = await w.store.obligationByKey(w.client.id, openItemKey(w.project.id, "OI-001"));
  const b = await w.store.obligationByKey(w.client.id, openItemKey(other.id, "OI-001"));
  assert.notEqual(a.id, b.id);
  assert.deepEqual([a.project_id, a.state], [w.project.id, "open"]);
  assert.deepEqual([b.project_id, b.state], [other.id, "discharged"]);
  await assert.rejects(gate(w, w.project, "srs", open), /approval blocked/);
  await gate(w, other, "srs", resolved);
});

test("an item no longer open in the register at this commit is waived, so it never blocks where the register allows", async () => {
  const w = await world();
  const first = register(["- OI-005 | needed-by: architecture | open | Backup schedule | raised-in: srs", "- OI-006 | needed-by: architecture | open | Hosting | raised-in: srs"]);
  await gate(w, w.project, "tor", first, "1".repeat(40));
  // The next commit drops OI-005 and renames OI-006 to OI-007, resolved.
  const second = register([`- OI-007 | needed-by: architecture | resolved | Hosting | decision: Vercel | decided-by: ${OWNER_SLACK} 2026-12-19 | raised-in: srs`]);
  assert.equal(openItemsRefusal(second, "architecture"), null, "the register allows the gate");
  await gate(w, w.project, "architecture", second, "2".repeat(40));
  for (const id of ["OI-005", "OI-006"]) {
    const row = await w.store.obligationByKey(w.client.id, openItemKey(w.project.id, id));
    assert.equal(row.state, "waived", id);
    const last = (await w.store.obligationEvents(row.id)).at(-1);
    assert.deepEqual([last.state, last.by_ref, last.evidence.ref, last.evidence.reason], ["waived", REGISTER_SYNC_REF, "2".repeat(40), "not open in the register"]);
  }
  // A commit with no register: the register check checks nothing, and nothing blocks.
  const third = register(["- OI-008 | needed-by: uat | open | Walkthrough link | raised-in: setup"]);
  await gate(w, w.project, "testing", third, "3".repeat(40));
  await gate(w, w.project, "uat", null, "4".repeat(40));
  assert.equal((await w.store.obligationByKey(w.client.id, openItemKey(w.project.id, "OI-008"))).state, "waived");
});

test("parity with the register check: the gate's obligations refuse exactly where the old check refuses, for every fixture case, and never refuse where it allows as registers change between commits", async () => {
  const w = await world();
  const fixture = JSON.parse(readFileSync(new URL("tests/fixtures/open-items/parity-before-w1-4.json", root), "utf8"));
  const byRegister = new Map();
  for (const c of fixture.cases) byRegister.set(c.register, [...(byRegister.get(c.register) ?? []), c]);
  // One project per register: refused iff the old check refused.
  for (const [file, cases] of byRegister) {
    const project = await anotherProject(w);
    const text = readFileSync(new URL(file, root), "utf8");
    for (const c of cases) {
      const outcome = await gate(w, project, c.stage, text).then(() => null, (error) => error.message);
      assert.equal(outcome !== null, c.refusal !== null, `${file} at ${c.stage || "(none)"}: ${outcome}`);
    }
  }
  // One project whose register changes at every commit: allowed wherever the old check allows.
  let allowed = 0;
  for (const [index, c] of fixture.cases.entries()) {
    const text = readFileSync(new URL(c.register, root), "utf8");
    const outcome = await gate(w, w.project, c.stage, text, String(index).padStart(40, "0")).then(() => null, (error) => error.message);
    if (c.refusal === null) {
      assert.equal(outcome, null, `${c.register} at ${c.stage || "(none)"} after other registers`);
      allowed += 1;
    }
  }
  assert.ok(allowed > 20);
});

test("a check obligation of an older commit of the step never blocks a newer card", async () => {
  const w = await world();
  const at = { orgId: w.client.id, projectId: w.project.id, projectKey: PROJECT, stage: "srs", pr: 3 };
  const old = await recordGateChecks(w.store, { ...at, headSha: "1".repeat(40), readiness: { state: "failed", items: [] } });
  assert.equal(old.state, "open");
  await assert.rejects(assertNoBlockingObligations(w.store, { orgId: w.client.id, projectId: w.project.id, stage: "srs" }), /approval blocked/);
  const now = await recordGateChecks(w.store, { ...at, headSha: "2".repeat(40), readiness: { state: "passed", items: [{ name: "check", state: "passed" }] } });
  assert.equal(now.state, "discharged");
  assert.equal((await w.store.obligationByKey(w.client.id, old.key)).state, "waived");
  await assertNoBlockingObligations(w.store, { orgId: w.client.id, projectId: w.project.id, stage: "srs" });
  // Another project's check with the same step and commit is its own obligation.
  const other = await anotherProject(w);
  const theirs = await recordGateChecks(w.store, { ...at, projectId: other.id, projectKey: other.key, headSha: "2".repeat(40), readiness: { state: "failed", items: [] } });
  assert.notEqual(theirs.id, now.id);
  assert.equal(theirs.state, "open");
});
