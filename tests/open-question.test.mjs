// Org-brain-ui #118 (live 2026-12-12): while an agent's question is open, a
// message sent to its session never reaches the agent. A typed answer, from
// Slack or the web, is sent as the question's answer instead.
import assert from "node:assert/strict";
import test from "node:test";
import { handleSpecificationInbound } from "../lib/orchestrator.mjs";
import { answerFromText, readOpenInteraction } from "../lib/phase-hop.mjs";

const bound = "```json\n" + JSON.stringify({ kind: "factory-thread-project", projectId: "plants", agent: "specification", sessionId: "wrun_A" }) + "\n```";
const project = { id: "plants", status: "active", workflowDefinition: "iso", tor: { status: "approved" }, projectPlan: { status: "approved" }, srs: { status: "none" } };
const asked = { interactionId: "wrun_A-ask-3", request: { kind: "question", prompt: "Live updates?", options: [{ id: "live", label: "The open page updates by itself (Recommended)" }, { id: "reload", label: "The person reloads the page to see it" }] } };

test("a typed answer names an option by id, label or number, or is the person's own words when allowed", () => {
  assert.deepEqual(answerFromText("The open page updates by itself (Recommended)", asked), { interactionId: "wrun_A-ask-3", optionId: "live" });
  assert.deepEqual(answerFromText("reload", asked), { interactionId: "wrun_A-ask-3", optionId: "reload" });
  assert.deepEqual(answerFromText("2", asked), { interactionId: "wrun_A-ask-3", optionId: "reload" });
  assert.equal(answerFromText("continue", asked), null, "words that fit no option, on a question that takes none, are not an answer");
  assert.deepEqual(answerFromText("Anak W.", { interactionId: "q9", request: { options: [] } }), { interactionId: "q9", text: "Anak W." });
  assert.deepEqual(answerFromText("something else", { ...asked, request: { ...asked.request, allowFreeform: true } }), { interactionId: "wrun_A-ask-3", text: "something else" });
});

test("a message to a session waiting on a question is sent as its answer, and the turn after it is read", async () => {
  const sent = [];
  const followed = [];
  const outcome = await handleSpecificationInbound({
    projectState: project,
    text: "The open page updates by itself (Recommended)",
    threadMessages: [{ text: bound }],
    openQuestion: async () => asked,
    continueAgent: async (input) => {
      sent.push(input);
      return { agent: input.agent, sessionId: input.sessionId, tool: "load_srs" };
    },
    readFollowUp: async (input) => {
      followed.push(input);
      return { reply: "", question: null, cards: [{ text: "Gate srs", blocks: [] }], ended: true, nextIndex: 90 };
    },
    readTail: async () => assert.fail("an answer needs no tail"),
    readReply: async () => assert.fail("the answer's turn is read as a follow-up"),
  });
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0].answers, [{ interactionId: "wrun_A-ask-3", optionId: "live" }]);
  assert.equal(sent[0].message, undefined, "no message goes with the answer");
  assert.equal(followed[0].answeredInteractionId, "wrun_A-ask-3");
  assert.equal(outcome.cards.length, 1);
});

test("with no open question, a message goes on as a message", async () => {
  const sent = [];
  await handleSpecificationInbound({
    projectState: project,
    text: "Please add a CSV export",
    threadMessages: [{ text: bound }],
    openQuestion: async () => null,
    continueAgent: async (input) => {
      sent.push(input);
      return { agent: input.agent, sessionId: input.sessionId };
    },
    readTail: async () => 10,
    readReply: async () => ({ reply: "Noted.", question: null, cards: [], ended: true, nextIndex: 12 }),
  });
  assert.match(sent[0].message, /Please add a CSV export/);
  assert.equal(sent[0].answers, undefined);
});

test("the open question is the newest opened and not settled, up to the stream's tail", async () => {
  const lines = [
    { facts: [{ type: "interaction.opened", data: { interactionId: "ask-1", request: { prompt: "One?" } } }] },
    { facts: [{ type: "interaction.settled", data: { interactionId: "ask-1" } }] },
    { facts: [{ type: "interaction.opened", data: { interactionId: "ask-2", request: { prompt: "Two?", options: [{ id: "a", label: "A" }] } } }] },
  ].map((line) => JSON.stringify(line)).join("\n");
  const fetchImpl = async (url) => (String(url).includes("includeTailIndex") ? new Response("", { status: 200, headers: { "x-eve-stream-tail-index": "2" } }) : new Response(lines, { status: 200 }));
  const env = { VERCEL_URL: "factory.example" };
  const open = await readOpenInteraction({ agent: "specification", sessionId: "wrun_A", env, fetchImpl, auth: {} }).catch((error) => ({ error: error.message }));
  assert.equal(open?.interactionId, "ask-2", JSON.stringify(open));
  assert.equal(open.request.prompt, "Two?");
});
