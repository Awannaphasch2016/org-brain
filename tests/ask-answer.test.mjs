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
  });
  assert.deepEqual(answered, {
    status: "answered",
    answer: "3 person-days (Recommended)",
    responder: "U0CFRUV378D",
    responderPrincipal: "slack:T0CFZ4ZT20Z:U0CFRUV378D",
  });
  assert.equal(toAnswerWithResponder({ status: "answered", text: "Anak" }).responder, null);
  assert.equal(toAnswerWithResponder({ status: "answered", text: "x", responder: { id: "eve:app" } }).responder, null);
  assert.equal(slackUserFromResponder({ id: "slack:U0CFRUV378D" }), "U0CFRUV378D");
  assert.deepEqual(toAnswerWithResponder({ status: "cancelled" }), { interrupted: true });
  assert.deepEqual(toAnswerWithResponder({ status: "unavailable" }), { status: "unavailable" });
});

test("the planner uses its own ask_question and its skill reads responder", async () => {
  const tool = await readFile(new URL("../agents/project-planner/agent/tools/ask_question.ts", import.meta.url), "utf8");
  assert.match(tool, /"use workflow"/);
  assert.match(tool, /toAnswerWithResponder/);
  const skill = await readFile(new URL("../agents/project-planner/agent/skills/ask-estimates/SKILL.md", import.meta.url), "utf8");
  assert.match(skill, /`responder`/);
});
