// The default model (owner, 2026-12-11): every step's agent and every fixed
// subagent runs on DeepSeek V4.1 Flash at high reasoning effort when no
// binding and no environment setting names another model, as it ran in the
// UI/UX model test (#426). Claude Opus 5.5 was the default before; it costs
// too much.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import bindings from "../harness/bindings.mjs";
import MODELS from "../harness/models.mjs";
import { DEFAULT_MODEL, defaultModel } from "../lib/harness.mjs";
import { defaultSelection, harnessModel, routedModel } from "../lib/harness-runtime.ts";
import { OPENROUTER_HOSTS, OPENROUTER_MODELS } from "../lib/model-route.mjs";
import { planHarness } from "../scripts/prepare-harness.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const DEEPSEEK = "deepseek/deepseek-v4.1-flash-1017";
const OPUS = "anthropic/claude-opus-5.5";
const resolveDynamic = (definition) => definition[Object.getOwnPropertySymbols(definition)[0]]({ model: { id: "the session's model" } });

test("the default model is DeepSeek V4.1 Flash at high reasoning effort, named in harness/models.mjs", () => {
  assert.deepEqual({ ...DEFAULT_MODEL }, { id: DEEPSEEK, reasoning: "high" });
  assert.equal(MODELS.default.id, "deepseek", "named by its alias");
  assert.throws(() => defaultModel({ aliases: {} }), /names no default model/);
  assert.throws(() => defaultModel({ aliases: {}, default: { id: "nope" } }), /unknown model "nope"/);
  assert.throws(() => defaultModel({ aliases: { fast: "a/b" }, default: { id: "fast", reasoning: "max" } }), /reasoning "max"/);
});

test("the default model runs on the OpenRouter route, on its one host", () => {
  assert.equal(OPENROUTER_MODELS[DEFAULT_MODEL.id], DEEPSEEK);
  assert.deepEqual(OPENROUTER_HOSTS[DEFAULT_MODEL.id], { only: ["deepinfra"], quantizations: ["fp8"] });
});

test("a step whose harness names no model, and a fixed subagent, run on the default model at its effort; a model named in the environment or a binding keeps its own", () => {
  const harness = (model) => ({ agent: "release", step: "release", core: "", instructions: {}, skills: {}, subagents: {}, variants: [{ model }], table: { "*": { "*": 0 } } });
  assert.deepEqual(resolveDynamic(harnessModel(harness(null), DEFAULT_MODEL.id)), { model: DEEPSEEK, reasoning: "high" });
  assert.deepEqual(resolveDynamic(routedModel(DEFAULT_MODEL.id)), { model: DEEPSEEK, reasoning: "high" });
  // SPECIFICATION_AGENT_MODEL and the like: the model as before, at its provider's default effort.
  assert.equal(resolveDynamic(harnessModel(harness(null), OPUS)), OPUS);
  assert.equal(resolveDynamic(routedModel(OPUS)), OPUS);
  assert.equal(defaultSelection(OPUS), OPUS);
  // A binding that names a model keeps it.
  assert.deepEqual(resolveDynamic(harnessModel(harness({ id: OPUS, reasoning: "high" }), DEFAULT_MODEL.id)), { model: OPUS, reasoning: "high" });
});

test("every agent and fixed subagent takes its default from DEFAULT_MODEL, and none names a model of its own", () => {
  const files = [];
  for (const agent of readdirSync(new URL("agents/", root))) {
    const base = `agents/${agent}/agent/`;
    if (existsSync(new URL(`${base}agent.ts`, root))) files.push(`${base}agent.ts`);
    if (!existsSync(new URL(`${base}subagents/`, root))) continue;
    for (const subagent of readdirSync(new URL(`${base}subagents/`, root))) {
      if (existsSync(new URL(`${base}subagents/${subagent}/agent.ts`, root))) files.push(`${base}subagents/${subagent}/agent.ts`);
    }
  }
  const withModel = files.filter((file) => /\bmodel:/.test(read(file)) && !/harnessSubagent\(/.test(read(file)));
  assert.equal(withModel.length, 18, "13 step agents and 5 fixed subagents set a model");
  for (const file of files) assert.doesNotMatch(read(file), /"(anthropic|deepseek|openai|google|meta)\/[^"]+"/, `${file} names no model id`);
  for (const file of withModel) assert.match(read(file), /\?\?\s*DEFAULT_MODEL\.id/, file);
});

test("the harness's all layer sets the same default, so the ISO workflow's Eve steps run on it and its step-runner steps set none", async () => {
  assert.deepEqual(bindings.all.model, MODELS.default, "one default: harness/models.mjs");
  const { summary } = await planHarness();
  const iso = (agent) => summary[agent].variants[summary[agent].table["*"].iso ?? summary[agent].table["*"]["*"]];
  for (const agent of ["specification", "architecture", "implementation", "tester", "acceptance", "release", "reviewer", "change-control"]) {
    assert.equal(iso(agent).execution.mechanism, "eve-agent", agent);
    assert.deepEqual(iso(agent).model, { ...DEFAULT_MODEL }, agent);
  }
  // A Claude Code routine runs only Claude models: these steps set no model,
  // so their Eve agent, if it runs, falls back to DEFAULT_MODEL.
  for (const agent of ["tor", "project-planner", "planning", "closure"]) {
    assert.equal(iso(agent).execution.mechanism, "claude-harness", agent);
    assert.equal(iso(agent).model, null, agent);
  }
});
