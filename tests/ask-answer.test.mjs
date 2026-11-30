import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { slackUserFromResponder, toAnswerWithResponder, toAskQuestionRequest } from "../lib/ask-answer.mjs";

test("the planner's question keeps eve's request shape, so buttons and typed answers work as before", () => {
  assert.deepEqual(toAskQuestionRequest({ question: "Final figure?" }), { allowFreeform: true, display: "text", prompt: "Final figure?" });
  assert.deepEqual(
    toAskQuestionRequest({ question: "Final figure?", options: [{ label: "3 person-days (Recommended)", description: "Suggested." }, { label: "4 person-days", description: "More." }] }),
    {
      allowFreeform: true,
      display: "select",
      prompt: "Final figure?",
      options: [
        { description: "Suggested.", id: "3 person-days (Recommended)", label: "3 person-days (Recommended)" },
        { description: "More.", id: "4 person-days", label: "4 person-days" },
      ],
    },
  );
});

test("an answer reports the Slack user who gave it", () => {
  // Live 2026-11-29, plan PR #86: every final figure was recorded as `input`,
  // because eve's ask_question returned no responder.
  const answered = toAnswerWithResponder({
    status: "answered",
    optionId: "3 person-days (Recommended)",
    responder: { id: "slack:T0CFZ4ZT20Z:U0CFRUV378D", type: "user" },
  }, new Date("2026-11-29T10:00:00.000Z"));
  assert.deepEqual(answered, {
    status: "answered",
    answer: "3 person-days (Recommended)",
    responder: "U0CFRUV378D",
    responderPrincipal: "slack:T0CFZ4ZT20Z:U0CFRUV378D",
    answeredAt: "2026-11-29T10:00:00.000Z",
  });
  assert.equal(toAnswerWithResponder({ status: "answered", text: "Anak" }).responder, null);
  assert.equal(toAnswerWithResponder({ status: "answered", text: "x", responder: { id: "eve:app" } }).responder, null);
  assert.equal(slackUserFromResponder({ id: "slack:U0CFRUV378D" }), "U0CFRUV378D");
  assert.deepEqual(toAnswerWithResponder({ status: "cancelled" }), { interrupted: true });
  assert.deepEqual(toAnswerWithResponder({ status: "unavailable" }), { status: "unavailable" });
});

const SHARED_ASK = 'export { default } from "../../../../lib/tools/ask_question.js";';

test("the planner uses the shared ask_question and its skill reads responder", async () => {
  assert.match(await readFile(new URL("../agents/project-planner/agent/tools/ask_question.ts", import.meta.url), "utf8"), /lib\/tools\/ask_question\.js/);
  const tool = await readFile(new URL("../lib/tools/ask_question.ts", import.meta.url), "utf8");
  assert.match(tool, /"use workflow"/);
  assert.match(tool, /toAnswerWithResponder/);
  const skill = await readFile(new URL("../agents/project-planner/agent/skills/ask-estimates/SKILL.md", import.meta.url), "utf8");
  assert.match(skill, /`responder`/);
});

test("every Phase 1–3 agent asks through the same responder-aware ask_question", async () => {
  // Live 2026-11-29: the TOR and SRS logs could not say who answered, because
  // those agents used eve's ask_question, which drops the responder.
  const read = (agent) => readFile(new URL(`../agents/${agent}/agent/tools/ask_question.ts`, import.meta.url), "utf8");
  const planner = await read("project-planner");
  assert.ok(planner.includes(SHARED_ASK));
  assert.equal(await read("tor"), planner);
  assert.equal(await read("specification"), planner);
  assert.equal(await read("architecture"), planner);
  assert.equal(await read("planning"), planner);
  const shared = await readFile(new URL("../lib/tools/ask_question.ts", import.meta.url), "utf8");
  assert.doesNotMatch(shared, /eve\/tools\/ask_question/);
  const torSkill = await readFile(new URL("../agents/tor/agent/skills/interview-tor/SKILL.md", import.meta.url), "utf8");
  assert.match(torSkill, /`responder`/);
  assert.match(torSkill, /`answeredAt`/);
  const specSkill = await readFile(new URL("../agents/specification/agent/skills/elicit-requirements/SKILL.md", import.meta.url), "utf8");
  assert.match(specSkill, /`responderPrincipal`/);
});
