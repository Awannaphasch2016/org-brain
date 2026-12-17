// Owner, 2026-12-16: one module for what every Claude Code routine karant.ai
// starts has in common. The designer and the step runner differ only in data.
import assert from "node:assert/strict";
import test from "node:test";
import { DESIGNER, designerSettings, startText } from "../lib/design-runs.mjs";
import { bearerKey, defineRoutine, keyMatches, newRunKey, ROUTINE_BETA, RUN_KEY_HEADERS_LINE, routineSettings } from "../lib/routine-runs.mjs";
import { NOT_SET_UP, STEP_RUNNER_ROUTINE, stepRunnerSettings, stepStartText } from "../lib/step-runs.mjs";

const env = { KARANT_X_TASK: " trig_01abc ", KARANT_X_TOKEN: '"Bearer sk-start"', KARANT_PUBLIC_URL: "https://karant.example/" };

test("a routine's settings come from <prefix>_TASK and <prefix>_TOKEN, cleaned, or null", () => {
  assert.deepEqual(routineSettings(env, "KARANT_X"), { task: "trig_01abc", token: "sk-start", base: "https://karant.example" });
  assert.equal(routineSettings({ ...env, KARANT_X_TASK: "abc" }, "KARANT_X"), null, "not a routine id");
  assert.equal(routineSettings({ ...env, KARANT_X_TOKEN: " " }, "KARANT_X"), null, "no start key");
  assert.throws(() => defineRoutine({ name: "x", envPrefix: "karant" }), /upper-case envPrefix/);
});

test("the designer and the step runner are both defined on the shared module", () => {
  const both = { KARANT_DESIGNER_TASK: "trig_1", KARANT_DESIGNER_TOKEN: "a", KARANT_STEP_RUNNER_TASK: "trig_2", KARANT_STEP_RUNNER_TOKEN: "b", FIGMA_TOKEN: "f", KARANT_PUBLIC_URL: "https://k.example" };
  assert.deepEqual(designerSettings(both), { task: "trig_1", token: "a", base: "https://k.example", figmaToken: "f" });
  assert.deepEqual(stepRunnerSettings(both), { task: "trig_2", token: "b", base: "https://k.example" });
  assert.equal(DESIGNER.name, "designer");
  assert.equal(STEP_RUNNER_ROUTINE.envPrefix, "KARANT_STEP_RUNNER");
  assert.equal(NOT_SET_UP, "the step runner is not set up: KARANT_STEP_RUNNER_TASK and KARANT_STEP_RUNNER_TOKEN are missing on Vercel");
});

test("firing a routine sends the same request for every routine, and names a refused key's fix", async () => {
  const routine = defineRoutine({ name: "tester", envPrefix: "KARANT_TESTER", regenerate: "make a new one." });
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    return { ok: true, status: 200, json: async () => ({ claude_code_session_url: "https://claude.ai/code/s1" }) };
  };
  const started = await routine.fire({ settings: { task: "trig_9", token: "k", base: "b" }, text: "go", fetchImpl });
  assert.deepEqual(started, { sessionUrl: "https://claude.ai/code/s1" });
  assert.equal(calls[0].url, "https://api.anthropic.com/v1/claude_code/routines/trig_9/fire");
  assert.equal(calls[0].init.headers["anthropic-beta"], ROUTINE_BETA);
  assert.equal(calls[0].init.headers.authorization, "Bearer k");
  assert.deepEqual(JSON.parse(calls[0].init.body), { text: "go" });
  const refused = async () => ({ ok: false, status: 403, json: async () => ({ error: { message: "nope" } }) });
  await assert.rejects(routine.fire({ settings: { task: "trig_9", token: "k", base: "b" }, text: "go", fetchImpl: refused }), /^Error: the tester could not be started \(403: nope\)\. Claude Code refused the start key: make a new one\.$/);
});

test("every routine's start message asks for the run key in both headers, and both headers are read", () => {
  const { key, hash } = newRunKey();
  assert.ok(keyMatches(key, hash));
  assert.ok(startText({ runId: "r1", key, base: "https://k", projectKey: "p", kind: "first" }).includes(RUN_KEY_HEADERS_LINE));
  assert.ok(stepStartText({ runId: "r2", key, base: "https://k", projectKey: "p", stage: "tor", kind: "first" }).includes(RUN_KEY_HEADERS_LINE));
  const request = (headers) => ({ headers: new Headers(headers) });
  assert.equal(bearerKey(request({ authorization: `Bearer ${key}` })), key);
  assert.equal(bearerKey(request({ "x-run-key": key })), key);
  assert.equal(bearerKey(request({})), null);
});
