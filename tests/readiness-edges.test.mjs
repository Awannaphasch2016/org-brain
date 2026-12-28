// Which check run counts, which results never open Approve, and what the card
// keeps when it is redrawn.
import assert from "node:assert/strict";
import test from "node:test";
import { NOT_READY_ACTION, READINESS_BLOCK, approveElement, previewContext, readiness, readinessFromBlocks, withReadiness } from "../lib/readiness.mjs";

const run = (name, conclusion, extra = {}) => ({ id: 1, name, status: "completed", conclusion, startedAt: "2026-12-02T10:00:00Z", ...extra });
const stateOf = (checkRuns, extra = {}) => readiness({ stage: "srs", checkRuns, ...extra }).state;

test("only a check that ended in success passes: skipped, neutral, cancelled and timed out do not", () => {
  assert.equal(stateOf([run("check", "success")]), "passed");
  for (const conclusion of ["skipped", "neutral", "cancelled", "timed_out", "action_required", null]) assert.equal(stateOf([run("check", conclusion)]), "failed", String(conclusion));
});

test("a check that has not reported is running, never passed", () => {
  assert.deepEqual(readiness({ stage: "srs" }), { state: "running", passed: 0, total: 1, items: [{ name: "check", label: "Platform checks", state: "running", run: null }] });
  assert.equal(stateOf([run("another check", "success")]), "running");
});

test("the latest run of a check counts, whatever order GitHub lists them in", () => {
  const old = run("check", "success", { id: 9 });
  const rerun = run("check", "failure", { id: 2, startedAt: "2026-12-02T11:00:00Z" });
  assert.equal(stateOf([old, rerun]), "failed");
  assert.equal(stateOf([rerun, old]), "failed");
  const sameSecond = run("check", "failure", { id: 10 });
  assert.equal(stateOf([sameSecond, old]), "failed", "the higher id is the later run of one second");
  assert.equal(stateOf([old, sameSecond]), "failed");
});

test("a project's own proof check counts as soon as it appears, and an expected preview is waited for", () => {
  const passed = ["check", "project", "verify"].map((name) => run(name, "success"));
  const uat = (checkRuns, extra) => readiness({ stage: "uat", projectId: "demo", checkRuns, ...extra });
  assert.equal(uat(passed).state, "passed");
  assert.equal(uat([...passed, run("proof", "failure")]).state, "failed");
  assert.equal(uat(passed, { expectPreview: true }).state, "running");
  const preview = (state) => ({ expectPreview: true, statuses: [{ context: previewContext("demo"), state }] });
  assert.equal(uat(passed, preview("success")).state, "passed");
  assert.equal(uat(passed, preview("pending")).state, "running");
  assert.equal(uat(passed, preview("error")).state, "failed");
});

test("testing may be approved with failed evidence, but not with a failed build or evidence still running", () => {
  const testing = (project, verify) => readiness({ stage: "testing", checkRuns: [run("check", "success"), run("project", project), verify] });
  const found = testing("success", run("verify", "failure"));
  assert.equal(found.state, "passed");
  assert.equal(found.items.find((item) => item.name === "verify").found, "failures");
  assert.equal(testing("failure", run("verify", "success")).state, "failed");
  assert.equal(testing("success", { ...run("verify", null), status: "in_progress" }).state, "running");
});

const button = { type: "button", action_id: "gate:approve", text: { type: "plain_text", text: "Approve" }, style: "primary", value: "v" };
const cardOf = () => ({ blocks: [{ type: "section", block_id: "summary" }, { type: "actions", block_id: "gate:controls", elements: [button] }] });
const contextText = (card) => card.blocks.find((block) => String(block.block_id).startsWith(READINESS_BLOCK)).elements[0].text;

test("a button that is not Approve carries no approve action and no primary style, and keeps its value", () => {
  const waiting = approveElement(button, { state: "running", passed: 1, total: 3 });
  assert.deepEqual(waiting, { type: "button", action_id: NOT_READY_ACTION, text: { type: "plain_text", text: "⏳ Checks running (1 of 3)" }, value: "v" });
  assert.deepEqual(approveElement(waiting, { state: "passed", passed: 3, total: 3 }), button);
});

test("redrawing a card with the same result changes nothing, and its state reads back", () => {
  const result = readiness({ stage: "srs", checkRuns: [run("check", "failure")] });
  const once = withReadiness(cardOf(), result, { note: "Sent back to the agent automatically (1 of 2)." });
  assert.deepEqual(withReadiness(once, result), once);
  assert.deepEqual(readinessFromBlocks(once.blocks), { state: "failed", passed: 0, total: 1 });
  assert.deepEqual(once.blocks.map((block) => block.type), ["section", "context", "actions"]);
});

test("a long list of failed tests is cut to Slack's limit without losing the note after it", () => {
  const failures = { total: 40, url: "https://github.example/run", failed: Array.from({ length: 9 }, (_, index) => ({ name: `${index} ${"long test name ".repeat(20)}` })) };
  const items = ["a", "b", "c", "d", "e"].map((name) => ({ name, label: name, state: "failed", failures }));
  const result = { state: "failed", passed: 0, total: 5, items };
  const note = "Automatic send-back used 2 of 2 attempts. Decide with Request revision or Reject.";
  const card = withReadiness(cardOf(), result, { note });
  const text = contextText(card);
  assert.equal(text.length, 2900);
  assert.equal(text.split("\n").at(-1), note);
  assert.equal(contextText(withReadiness(card, result)), text, "the note is still there after a refresh");
});
