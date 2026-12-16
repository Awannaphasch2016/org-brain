// Owner, 2026-12-16: the step runner's prompt is kept in the repository and
// karant.ai checks the version it reports. This keeps the copy and the
// version karant.ai expects in step.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { complianceLines } from "../lib/routine-runs.mjs";
import { checkStepReport, STEP_RUNNER_PROMPT_VERSION, STEP_RUNNER_ROUTINE } from "../lib/step-runs.mjs";

const prompt = async () => {
  const text = await readFile(new URL("../docs/routines/karant-step-runner.md", import.meta.url), "utf8");
  const match = text.match(/^## The prompt\n\n```text\n([\s\S]*?)\n```\s*$/m);
  assert.ok(match, "docs/routines/karant-step-runner.md ends with the prompt in one text block");
  return match[1];
};

test("the step runner's prompt states the version karant.ai checks, and reports it", async () => {
  const text = await prompt();
  assert.ok(text.includes(`Prompt version: ${STEP_RUNNER_PROMPT_VERSION}.`));
  assert.ok(text.includes(`"promptVersion": "${STEP_RUNNER_PROMPT_VERSION}"`));
});

test("every call to karant.ai sends the run key in both headers", async () => {
  const calls = (await prompt()).split("\n").filter((line) => /<(Inputs|Knowledge|Progress|Check|Report) address>`/.test(line));
  assert.equal(calls.length, 5, "inputs, knowledge, a check-in, check and report");
  for (const call of calls) assert.ok(call.includes('-H "Authorization: Bearer <run key>" -H "X-Run-Key: <run key>"'), call.slice(0, 60));
});

test("a report from an older step runner prompt is kept and named as a deviation", () => {
  const body = { status: "done", files: [], summary: "s" };
  assert.equal(checkStepReport({ ...body, promptVersion: ` ${STEP_RUNNER_PROMPT_VERSION} ` }).report.promptVersion, STEP_RUNNER_PROMPT_VERSION);
  assert.equal(STEP_RUNNER_ROUTINE.compliance(STEP_RUNNER_PROMPT_VERSION).followed, true);
  const old = STEP_RUNNER_ROUTINE.compliance(checkStepReport(body).report.promptVersion);
  assert.equal(old.followed, false);
  assert.deepEqual(complianceLines(old, { name: "step runner" }), ["The step runner did not follow one of its instructions:", `- the step runner's prompt states no version, so it is older than ${STEP_RUNNER_PROMPT_VERSION}`]);
});
