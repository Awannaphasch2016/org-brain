// The catalog read from a small made-up repository (lib/agent-catalog.mjs), so
// each rule shows on its own, whatever the real agents/ holds.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { buildCatalog, DEFAULT_MODEL, modelEnvOf } from "../lib/agent-catalog.mjs";

function repository(t, files) {
  const root = mkdtempSync(join(tmpdir(), "agent-catalog-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), typeof content === "string" ? content : JSON.stringify(content));
  }
  return root;
}

test("an empty repository has an empty catalog", (t) => {
  assert.deepEqual(buildCatalog(repository(t, {})).agents, []);
  assert.deepEqual(modelEnvOf(undefined), []);
});

test("a phase agent without a harness step, core file or tools is still listed", (t) => {
  const [entry, ...others] = buildCatalog(repository(t, { "agents/demo/agent/agent.ts": "process.env.DEMO_MODEL", "agents/README.md": "not a phase agent" })).agents;
  assert.deepEqual(others, []);
  assert.deepEqual(entry, {
    name: "demo", kind: "phase-agent", step: null, dir: "agents/demo/agent",
    model: { env: ["DEMO_MODEL"], fallback: DEFAULT_MODEL, variants: [] },
    files: { agent: "agents/demo/agent/agent.ts", core: null },
    tools: [], variants: [], subagents: [], unit: null, input: { kind: "task-message", runsAlone: false },
  });
});

test("a variant names the workflows that use it, and each model is listed once", (t) => {
  const small = { id: "small", reasoning: null };
  const large = { id: "large", reasoning: "high" };
  const root = repository(t, {
    "agents/demo/agent/agent.ts": "",
    "harness/resolved.json": { steps: { demo: { step: "demo-step", table: { "*": { iso: 0, uiux: 1 }, acme: { iso: 1 } }, variants: [
      { model: small, instructions: ["first"], skills: ["checklist"], execution: { mechanism: "eve" } },
      { model: large, core: "other" },
      { model: { ...small } },
    ] } } },
  });
  const [entry] = buildCatalog(root).agents;
  assert.equal(entry.step, "demo-step");
  assert.deepEqual(entry.model.variants, [small, large]);
  assert.deepEqual(entry.variants.map((variant) => variant.workflows), [["iso"], ["uiux", "acme/iso"], []]);
  assert.deepEqual(entry.variants[0], { index: 0, workflows: ["iso"], model: small, core: "@step", instructions: ["harness/instructions/first.md"], skills: [{ name: "checklist", file: "harness/skills/checklist/SKILL.md" }], subagents: [], loop: null, execution: "eve" });
});

test("a harness subagent is read from its definition file, with the models its variants give it", (t) => {
  const root = repository(t, {
    "agents/demo/agent/agent.ts": "",
    "agents/demo/agent/subagents/grader/agent.ts": 'export default harnessSubagent("grader");',
    "harness/subagents/grader.md": "---\nname: grader\ndescription: Scores the work: once\nmodel: large\ntools: Read, , Grep\nskills:\n  - scoring\n  - reporting\n---\nBody\ntools: not a field",
    "harness/resolved.json": { steps: { demo: { variants: [
      { model: "variant-model", subagents: ["grader"], subagentModels: { grader: "own-model" } },
      { model: "variant-model", subagents: ["grader"] },
      { model: "unused-model", subagents: [] },
    ] } } },
  });
  assert.deepEqual(buildCatalog(root).agents[0].subagents, [{
    name: "grader", kind: "harness", description: "Scores the work: once",
    model: { source: "harness", definitionModel: "large", variants: ["own-model", "variant-model"] },
    files: { agent: "agents/demo/agent/subagents/grader/agent.ts", instructions: ["harness/subagents/grader.md"], skills: ["harness/skills/scoring/SKILL.md", "harness/skills/reporting/SKILL.md"] },
    skills: ["scoring", "reporting"], tools: ["Read", "Grep"], unit: null, output: null,
  }]);
});

test("a fixed subagent's skills name the files they import, never the packages", (t) => {
  const dir = "agents/demo/agent/subagents/helper";
  const root = repository(t, {
    "agents/demo/agent/agent.ts": "",
    [`${dir}/agent.ts`]: 'defineAgent({ description: "Helps", model: process.env.HELPER_MODEL })',
    [`${dir}/instructions.md`]: "Help.",
    [`${dir}/notes.md`]: "not instructions",
    [`${dir}/tools/look.ts`]: "",
    [`${dir}/tools/look.test.mjs`]: "",
    [`${dir}/skills/guide.ts`]: 'import { defineSkill } from "eve/skills";\nimport text from "../../../../../../knowledge/guide.md?raw";',
  });
  const [helper] = buildCatalog(root).agents[0].subagents;
  assert.equal(helper.kind, "fixed");
  assert.equal(helper.description, "Helps");
  assert.deepEqual(helper.model, { source: "environment", env: ["HELPER_MODEL"], fallback: DEFAULT_MODEL });
  assert.deepEqual(helper.files, { agent: `${dir}/agent.ts`, instructions: [`${dir}/instructions.md`], skills: ["knowledge/guide.md"] });
  assert.deepEqual(helper.tools, ["look"]);
});
