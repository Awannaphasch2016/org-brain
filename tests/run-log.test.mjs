// Owner, 2026-12-10 (org-brain-ui #16): a run is written down for every
// channel: its agent sessions and what was said, beside the Slack thread.
import assert from "node:assert/strict";
import test from "node:test";
import { webMessage } from "../lib/web-api.mjs";
import { pressedAnswerEntry, projectOfThreadRef, recordRun, turnEntries, webOption } from "../lib/run-log.mjs";
import { deliverPhaseOutput } from "../lib/orchestrator.mjs";
import { platformFixture } from "./platform-harness.mjs";

test("a turn's session, reply and question are written for its project, and read back in order", async () => {
  const { store } = await platformFixture();
  const entries = turnEntries({ binding: { projectId: "demo", agent: "tor", sessionId: "s-1" }, reply: "Here is the draft.", question: { interactionId: "q1", prompt: "Which hosting?", options: [{ id: "a", label: "Vercel" }] } });
  assert.deepEqual(entries.map((entry) => entry.kind), ["session", "reply", "question"]);
  for (const entry of entries) assert.equal(await recordRun(entry, { store }), true);
  assert.equal(await recordRun({ kind: "person", projectKey: "demo", authorRef: "slack:T1:U1", body: "Use Vercel." }, { store }), true);
  assert.equal((await store.latestAgentSession("demo")).session_id, "s-1");
  const said = await store.runMessages("demo");
  assert.deepEqual(said.map((row) => row.kind), ["reply", "question", "person"]);
  assert.deepEqual(said[1].structured.options, [{ id: "a", label: "Vercel" }]);
  assert.ok(Number(said[0].seq) < Number(said[1].seq) && Number(said[1].seq) < Number(said[2].seq), "seq orders the record");
  assert.deepEqual((await store.runMessages("demo", { after: said[1].seq })).map((row) => row.kind), ["person"], "a reader resumes after the last seq it has");
  assert.equal(await recordRun({ kind: "session", projectKey: "demo", agent: "tor", sessionId: "s-1" }, { store }), true, "the same session twice is kept once");
  assert.equal(turnEntries({ reply: "no project known" }).length, 0, "nothing is recorded without a project");
});

test("a failed write never stops the delivery it records", async () => {
  const broken = { recordAgentSession: async () => { throw new Error("db down"); }, addRunMessage: async () => { throw new Error("db down"); } };
  assert.equal(await recordRun({ kind: "reply", projectKey: "demo", body: "x" }, { store: broken }), false);
  const posts = [];
  const seen = [];
  await deliverPhaseOutput({ reply: "Answer.", cards: [], agent: "tor", projectKey: "demo", threadTs: "1.1", post: async (payload) => posts.push(payload), runLog: async (entry) => { seen.push(entry.kind); throw new Error("db down"); } });
  assert.deepEqual(seen, ["reply"]);
  assert.ok(posts.some((payload) => /Answer\./.test(payload.text ?? "")), "the reply is still posted");
});

test("a turn that continues a session is recorded for the thread's project, with the question's session (org-brain-ui #118)", async () => {
  const seen = [];
  const binding = "```json\n" + JSON.stringify({ kind: "factory-thread-project", projectId: "plants", agent: "specification", sessionId: "wrun_A" }) + "\n```";
  await deliverPhaseOutput({ reply: null, question: { interactionId: "wrun_A-ask-2", prompt: "Live updates?", options: [{ id: "Yes", label: "Yes" }] }, cards: [], agent: "specification", sessionId: "wrun_A", threadTs: "1.1", threadMessages: [{ text: binding }], post: async () => ({}), runLog: async (entry) => seen.push(entry) });
  const asked = seen.find((entry) => entry.kind === "question");
  assert.equal(asked?.projectKey, "plants", "the thread names the project");
  assert.equal(asked.structured.sessionId, "wrun_A");
  const { store } = await platformFixture();
  assert.equal(await projectOfThreadRef({ channelId: "web:plants", threadTs: "1.1" }, { store }), "plants", "a web thread names its project");
});

test("a question's options keep their description, verdict and warning for the web (parity with Slack's question style V2)", async () => {
  const { webOption } = await import("../lib/run-log.mjs");
  assert.deepEqual(webOption({ label: "Vercel" }, "a"), { id: "a", label: "Vercel" }, "nothing is added that the agent did not give");
  assert.deepEqual(webOption({ label: "SQLite (Recommended)", description: "One file, no server." }, "0"), { id: "0", label: "SQLite (Recommended)", description: "One file, no server.", verdict: "recommended" });
  assert.deepEqual(webOption({ label: "Postgres", description: "Good if several writers.", verdict: "good_if", warning: "Needs a host." }, "1"), { id: "1", label: "Postgres", description: "Good if several writers.", verdict: "good_if", warning: "Needs a host." });
  assert.equal(webOption({ label: "X", verdict: "best" }, "2").verdict, undefined, "an unknown verdict is dropped");
  const question = turnEntries({ binding: { projectId: "demo", agent: "architecture", sessionId: "s-1" }, reply: "Draft.", question: { interactionId: "q1", prompt: "Which storage?", options: [{ id: "SQLite (Recommended)", label: "SQLite (Recommended)", description: "One file." }] } }).find((entry) => entry.kind === "question");
  assert.deepEqual(question.structured.options, [{ id: "SQLite (Recommended)", label: "SQLite (Recommended)", description: "One file.", verdict: "recommended" }]);
});

test("an answer pressed on a Slack question button is kept as the person's reply (org-brain-ui #159)", async () => {
  const entry = pressedAnswerEntry({ projectId: "demo", label: " Confirm all five as proposed ", userId: "U1", teamId: "T1", agent: "tester" });
  assert.deepEqual(entry, { kind: "person", projectKey: "demo", channel: "slack", authorRef: "slack:T1:U1", body: "Confirm all five as proposed", structured: { stage: "testing" } });
  // The web gives the reply the question's step, so the question reads as answered.
  assert.equal(webMessage({ created_at: "2026-12-16T07:17:00Z", seq: 2, kind: "person", channel: "slack", author_ref: "slack:T1:U1", body: entry.body, structured: entry.structured }).step, webMessage({ created_at: "2026-12-16T07:00:00Z", seq: 1, kind: "question", agent: "tester", body: "?" }).step);
  assert.equal(webMessage({ created_at: "2026-12-16T07:17:00Z", seq: 2, kind: "person", channel: "slack", body: entry.body, structured: entry.structured }).kind, "reply");
  assert.equal(pressedAnswerEntry({ projectId: null, label: "Yes", userId: "U1" }), null);
  assert.equal(pressedAnswerEntry({ projectId: "demo", label: "  ", userId: "U1" }), null);
  const kept = [];
  assert.equal(await recordRun(entry, { store: { addRunMessage: async (message) => void kept.push(message) } }), true);
  assert.equal(kept[0].kind, "person");
  assert.equal(kept[0].body, "Confirm all five as proposed");
  assert.equal(kept[0].authorRef, "slack:T1:U1");
});

test("a delegate agent's answer is kept as a reply in the question's step, under the name the thread shows (org-brain-ui #159)", () => {
  const entry = pressedAnswerEntry({ projectId: "demo", label: "Close them as proposed (Recommended)", agent: "tester", channel: "web", authorRef: "web:org1:user1", name: "Claude approval agent (AI agent for Ada)" });
  assert.deepEqual(entry, { kind: "person", projectKey: "demo", channel: "web", authorRef: "web:org1:user1", body: "Close them as proposed (Recommended)", structured: { name: "Claude approval agent (AI agent for Ada)", stage: "testing" } });
  const message = webMessage({ created_at: "2026-12-16T09:50:00Z", seq: 3, kind: "person", channel: "web", author_ref: entry.authorRef, body: entry.body, structured: entry.structured });
  assert.equal(message.kind, "reply");
  assert.equal(message.author.name, "Claude approval agent (AI agent for Ada)");
  assert.equal(message.step, webMessage({ created_at: "2026-12-16T09:36:00Z", seq: 1, kind: "question", agent: "tester", body: "?" }).step);
});

test("a typed option stays typed for the web, so it shows an answer box (nrct-ecert, 17 Dec)", () => {
  assert.deepEqual(webOption({ label: "Change some", verdict: "good_if", typed: true }, "1"), { id: "1", label: "Change some", verdict: "good_if", typed: true });
  assert.equal("typed" in webOption({ label: "Accept all (Recommended)" }, "0"), false);
});
