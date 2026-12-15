// Owner, 2026-12-10 (org-brain-ui #16): a run is written down for every
// channel: its agent sessions and what was said, beside the Slack thread.
import assert from "node:assert/strict";
import test from "node:test";
import { projectOfThreadRef, recordRun, turnEntries } from "../lib/run-log.mjs";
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
