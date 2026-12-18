import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCatalog, renderCatalogModule, renderSrsPairModule, srsPairTexts, modelEnvOf } from "../lib/agent-catalog.mjs";
import { AGENT_CATALOG } from "../generated/agent-catalog.mjs";
import { VERDICT_SCHEMA, WORK_SCHEMA } from "../lib/intelligent-unit.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const agentDirs = readdirSync(join(root, "agents")).filter((name) => statSync(join(root, "agents", name)).isDirectory()).sort();

test("the catalog covers every phase agent directory and every subagent directory", () => {
  assert.deepEqual(AGENT_CATALOG.agents.map((agent) => agent.name), agentDirs);
  for (const name of agentDirs) {
    const subDir = join(root, "agents", name, "agent", "subagents");
    const subs = existsSync(subDir) ? readdirSync(subDir).filter((sub) => statSync(join(subDir, sub)).isDirectory()).sort() : [];
    assert.deepEqual(AGENT_CATALOG.agents.find((agent) => agent.name === name).subagents.map((sub) => sub.name), subs, name);
  }
});

test("the generated catalog and the SRS pair's texts are up to date (node scripts/agent-catalog.mjs)", () => {
  assert.equal(readFileSync(join(root, "generated/agent-catalog.mjs"), "utf8"), renderCatalogModule(buildCatalog(root)));
  assert.equal(readFileSync(join(root, "generated/playground-srs-pair.mjs"), "utf8"), renderSrsPairModule(srsPairTexts(root)));
});

test("every file the catalog names exists, and every agent has a model setting and tools", () => {
  for (const agent of AGENT_CATALOG.agents) {
    assert.ok(agent.model.env.length > 0, `${agent.name} has no model setting`);
    assert.ok(agent.tools.length > 0, `${agent.name} has no tools`);
    const files = [agent.files.agent, agent.files.core, ...agent.variants.flatMap((v) => [...v.instructions, ...v.skills.map((s) => s.file)]), ...agent.subagents.flatMap((s) => [s.files.agent, ...s.files.instructions, ...s.files.skills.filter((f) => !f.startsWith("generated/"))])].filter(Boolean);
    for (const file of files) assert.ok(existsSync(join(root, file)), `${agent.name}: ${file} does not exist`);
  }
});

test("the fixed subagents of each unit carry the loop's output schemas", () => {
  const spec = AGENT_CATALOG.agents.find((agent) => agent.name === "specification");
  assert.equal(spec.unit.id, "srs");
  assert.deepEqual(spec.subagents.find((s) => s.name === "srs-writer").output, JSON.parse(JSON.stringify(WORK_SCHEMA)));
  assert.deepEqual(spec.subagents.find((s) => s.name === "srs-verifier").output, JSON.parse(JSON.stringify(VERDICT_SCHEMA)));
  for (const name of ["srs-writer", "srs-verifier", "architecture-writer", "architecture-verifier", "build-reviewer"]) {
    const sub = AGENT_CATALOG.agents.flatMap((agent) => agent.subagents).find((s) => s.name === name);
    assert.equal(sub?.kind, "fixed", name);
    assert.ok(sub.model.env.length > 0 && sub.model.fallback.id, name);
  }
});

test("modelEnvOf reads the settings in order, once each", () => {
  assert.deepEqual(modelEnvOf("process.env.A_MODEL ?? process.env.B_MODEL ?? process.env.A_MODEL"), ["A_MODEL", "B_MODEL"]);
});
