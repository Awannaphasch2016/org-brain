// The edges of a hop to a phase agent's session (lib/phase-hop.mjs): what is
// refused before anything is sent, what a bad answer does, and what a read of
// the session's stream keeps and passes over.
import assert from "node:assert/strict";
import test from "node:test";
import { answerFromText, answerPhaseSession, continuePhaseSession, phaseAgentSessionUrl, phaseReadBudgetMs, phaseSessionStreamUrl, phaseTaskMessage, readOpenInteraction, readPhaseFollowUp, readPhaseReply, startPhaseAgent } from "../lib/phase-hop.mjs";

const env = { VERCEL_URL: "factory.example" };
const auth = { authorization: "Bearer test" };
const target = { agent: "specification", sessionId: "s", env, auth };
const neverSent = async () => assert.fail("nothing may be sent");
const answers = (body, status = 200) => async () => new Response(JSON.stringify(body), { status });
const replyText = (value) => ({ type: "content.completed", data: { kind: "text", phase: "reply", value } });
const settled = { type: "turn.settled", data: { outcome: "completed" } };
const opened = (interactionId, prompt) => ({ type: "interaction.opened", data: { interactionId, request: { kind: "question", prompt } } });
const record = (...facts) => JSON.stringify({ facts });

// A stream that hands over the given chunks and notes whether it was let go.
function chunkStream(chunks) {
  const state = { cancelled: false };
  const body = new ReadableStream({
    pull(controller) {
      if (chunks.length) controller.enqueue(chunks.shift());
      else controller.close();
    },
    cancel() {
      state.cancelled = true;
    },
  });
  return { state, response: new Response(body, { status: 200 }) };
}

test("the session address: an unknown platform agent is refused, and only production uses the production host", () => {
  assert.throws(() => phaseAgentSessionUrl("../admin", env), /phase hop refuses unknown agent: \.\.\/admin/);
  const hosts = { VERCEL_URL: "preview.example", VERCEL_PROJECT_PRODUCTION_URL: "karant.example" };
  assert.equal(phaseAgentSessionUrl("reviewer", { ...hosts, VERCEL_ENV: "production" }), "https://karant.example/eve/reviewer/v1/session");
  assert.equal(phaseAgentSessionUrl("reviewer", { ...hosts, VERCEL_ENV: "preview" }), "https://preview.example/eve/reviewer/v1/session");
  assert.equal(phaseAgentSessionUrl("reviewer", { VERCEL_URL: "localhost:3000", VERCEL_ENV: "development" }), "http://localhost:3000/eve/reviewer/v1/session");
});

test("a session id cannot change the address it is put into", () => {
  assert.equal(phaseSessionStreamUrl("reviewer", "../x?y=1", env), "https://factory.example/eve/reviewer/v1/session/..%2Fx%3Fy%3D1/stream");
});

test("the first message leaves out what is not known", () => {
  assert.equal(phaseTaskMessage({ agent: "reviewer", projectId: "plants" }), "Project plants. Call load_build_review first. Do not wait for another Slack message.");
});

test("starting a session fails on a refused call and on an answer with no session id", async () => {
  const start = (fetchImpl) => startPhaseAgent({ agent: "specification", message: "go", env, auth, fetchImpl });
  await assert.rejects(start(answers({}, 503)), /^Error: phase hop to specification failed: 503$/);
  for (const body of [{}, { sessionId: "" }, { sessionId: 7 }, null]) {
    await assert.rejects(start(answers(body)), /phase hop to specification did not return a session id/, JSON.stringify(body));
  }
});

test("continuing needs a session id before anything is sent, and the same session must answer", async () => {
  for (const sessionId of [undefined, "", 7]) {
    await assert.rejects(continuePhaseSession({ ...target, sessionId, message: "go", fetchImpl: neverSent }), /requires a session id/);
  }
  await assert.rejects(continuePhaseSession({ ...target, message: "go", fetchImpl: answers({}, 409) }), /continuation to specification failed: 409/);
  await assert.rejects(continuePhaseSession({ ...target, message: "go", fetchImpl: answers({ sessionId: "other" }) }), /phase hop resumed other instead of s$/);
  const same = await continuePhaseSession({ ...target, message: "go", fetchImpl: answers({ deliveryId: "d1" }) });
  assert.deepEqual([same.sessionId, same.deliveryId], ["s", "d1"], "an answer that names no session is the session asked for");
});

test("an answer sends the option chosen, or the person's words when there is none, and no message", async () => {
  const sent = [];
  const fetchImpl = async (_url, { body }) => {
    sent.push(JSON.parse(body));
    return new Response("{}");
  };
  await answerPhaseSession({ ...target, interactionId: "q1", optionId: "yes", text: "ignored", fetchImpl });
  await answerPhaseSession({ ...target, interactionId: "q2", text: "Anak W.", fetchImpl });
  assert.deepEqual(sent, [{ answers: [{ interactionId: "q1", optionId: "yes" }] }, { answers: [{ interactionId: "q2", text: "Anak W." }] }]);
});

test("a typed number outside the options, and an empty answer, choose nothing", () => {
  const asked = { interactionId: "q", request: { options: [{ id: "a" }, { label: "no id" }, { id: "b" }] } };
  for (const typed of ["0", "3", "-1", "1.5", "", "   ", null]) assert.equal(answerFromText(typed, asked), null, String(typed));
  assert.deepEqual(answerFromText("2", asked), { interactionId: "q", optionId: "b" }, "numbers count only the options that can be chosen");
  assert.equal(answerFromText("a", { request: asked.request }), null, "with no question there is nothing to answer");
});

test("a read budget that is not a number of milliseconds is not used", () => {
  for (const value of ["soon", "-1", ""]) assert.equal(phaseReadBudgetMs({ VERCEL_ENV: "production", FACTORY_PHASE_READ_BUDGET_MS: value }), 180_000, value);
  assert.equal(phaseReadBudgetMs({ VERCEL_ENV: "production", FACTORY_PHASE_READ_BUDGET_MS: "0" }), 0, "0 turns reading again off");
});

test("a line split between chunks, inside a letter too, is read whole; reading stops at the turn's end and lets the stream go", async () => {
  const bytes = new TextEncoder().encode(`${record(replyText("จองคิว"))}\n${record(settled)}\n${record(replyText("the next turn"))}\n`);
  const cut = bytes.findIndex((byte) => byte > 127) + 1;
  const { state, response } = chunkStream([bytes.slice(0, cut), bytes.slice(cut), new TextEncoder().encode("more\n")]);
  const turn = await readPhaseReply({ ...target, startIndex: 4, fetchImpl: async () => response });
  assert.deepEqual([turn.reply, turn.ended, turn.nextIndex], ["จองคิว", true, 6]);
  assert.equal(state.cancelled, true);
});

test("a last line with no line break still ends the turn", async () => {
  const { response } = chunkStream([new TextEncoder().encode(`${record(replyText("Done."))}\n${record(settled)}`)]);
  const turn = await readPhaseReply({ ...target, fetchImpl: async () => response });
  assert.deepEqual([turn.reply, turn.ended, turn.nextIndex], ["Done.", true, 2]);
});

test("a stored line that is no record is counted and passed over, not a failed read", async () => {
  const text = ["{broken", "null", "7", record(replyText("Still here."), settled)].join("\n");
  const turn = await readPhaseReply({ ...target, startIndex: 0, fetchImpl: async () => new Response(text) });
  assert.deepEqual([turn.reply, turn.ended, turn.nextIndex], ["Still here.", true, 4]);
});

test("only reply text is the reply, and the turn's first question is the one asked", async () => {
  const thinking = { type: "content.completed", data: { kind: "text", phase: "thinking", value: "private" } };
  const text = record(thinking, replyText("Hello."), opened("q1", "One?"), opened("q2", "Two?"), { type: "turn.paused" });
  const turn = await readPhaseReply({ ...target, fetchImpl: async () => new Response(text) });
  assert.equal(turn.reply, "Hello.");
  assert.deepEqual(turn.question, { interactionId: "q1", prompt: "One?", options: [] });
});

test("after an answer, only what came after the answered question is read", async () => {
  const text = [
    record(replyText("Before. "), opened("q1", "One?")),
    record({ type: "turn.paused" }),
    record(replyText("After."), opened("q2", "Two?")),
    record({ type: "turn.paused" }),
  ].join("\n");
  const turn = await readPhaseFollowUp({ ...target, answeredInteractionId: "q1", fetchImpl: async () => new Response(text) });
  assert.deepEqual([turn.reply, turn.question.interactionId, turn.ended], ["After.", "q2", true]);
});

test("a stream that cannot be opened is an error that names the status", async () => {
  await assert.rejects(readPhaseReply({ ...target, fetchImpl: async () => new Response("", { status: 404 }) }), /phase hop stream for specification failed: 404/);
});

test("the open question: none for an empty session, none once settled, and nothing past the tail is read", async () => {
  const session = (tail, lines) => {
    const urls = [];
    const fetchImpl = async (url) => {
      urls.push(url);
      return url.includes("includeTailIndex") ? new Response("", { headers: { "x-eve-stream-tail-index": String(tail) } }) : new Response(lines.join("\n"));
    };
    return { urls, open: () => readOpenInteraction({ ...target, fetchImpl }) };
  };
  const empty = session(-1, []);
  assert.equal(await empty.open(), null);
  assert.equal(empty.urls.length, 1, "an empty session's stream is not opened");
  const settle = record({ type: "interaction.settled", data: { interactionId: "q1" } });
  assert.equal(await session(1, [record(opened("q1", "One?")), settle]).open(), null);
  const later = [JSON.stringify({ $eve: "heartbeat" }), "{broken", record(opened("q1", "One?")), record(opened("q2", "Two?"))];
  assert.equal((await session(1, later).open()).interactionId, "q1", "the heartbeat has no index; the broken line has");
});
