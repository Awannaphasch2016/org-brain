import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { PHASES } from "../lib/phases.mjs";
import { LOAD_KNOWLEDGE, loadKnowledgeSkill } from "../lib/skills/load-knowledge.mjs";

const root = new URL("..", import.meta.url).pathname;

test("every agent with a sandbox builds the shared load-knowledge skill for a known phase", async () => {
  const phaseIds = PHASES.map((phase) => phase.id);
  const agents = (await readdir(`${root}agents`)).filter((name) => existsSync(`${root}agents/${name}/agent/sandbox/sandbox.ts`));
  assert.deepEqual([...agents].sort(), Object.keys(LOAD_KNOWLEDGE).sort());
  for (const agent of agents) {
    assert.ok(phaseIds.includes(LOAD_KNOWLEDGE[agent].phase), agent);
    const file = await readFile(`${root}agents/${agent}/agent/skills/load-knowledge.ts`, "utf8");
    assert.match(file, new RegExp(`defineSkill\\(loadKnowledgeSkill\\("${agent}"\\)\\)`));
    assert.equal(existsSync(`${root}agents/${agent}/agent/skills/load-knowledge`), false, `${agent} still has its own copy`);
    for (const guideline of LOAD_KNOWLEDGE[agent].guidelines) {
      assert.ok(existsSync(`${root}knowledge/guidelines/${guideline}`), `${agent}: ${guideline}`);
    }
    // Each phase agent's instructions load it first.
    assert.match(await readFile(`${root}agents/${agent}/agent/instructions.md`, "utf8"), /load-knowledge/);
  }
});

test("the skill tells the agent to follow standards, propose defaults, act on lessons, and cite by id", () => {
  const { description, content } = loadKnowledgeSkill("architecture");
  assert.match(description, /architecture/);
  assert.match(content, /\/workspace\/knowledge\/index\.json/);
  assert.match(content, /`architecture-design\.md`, `precedence-and-conflicts\.md`/);
  assert.match(content, /Standards.*Follow every one/);
  assert.match(content, /A default is a proposal/);
  assert.match(content, /cite it by id/);
  assert.match(content, /Do not modify anything under `\/workspace\/knowledge`/);
  assert.throws(() => loadKnowledgeSkill("unknown"), /no load-knowledge entry/);
});

test("the unit writers and verifiers get the company knowledge for their phase", async () => {
  const { COMPANY_KNOWLEDGE: architecture } = await import("../generated/company-knowledge/architecture.mjs");
  const { COMPANY_KNOWLEDGE: srs } = await import("../generated/company-knowledge/srs.mjs");
  for (const text of [architecture, srs]) {
    assert.match(text, /### STD-GOV-001 /);
    assert.match(text, /### CD-012 /);
    assert.doesNotMatch(text, /### (L-1\d\d|CD-011|CD-018) /, "platform entries stay out");
  }
  assert.match(architecture, /### L-002 /);
  assert.match(architecture, /- framework \(needed by architecture\): .*Proposed: Next\.js \(App Router\) \(CD-015\)\./);
  assert.doesNotMatch(srs, /### L-002 /, "L-002 is for the architecture and the build");
  for (const [unit, phase] of [["architecture/agent/subagents/architecture-writer", "architecture"], ["architecture/agent/subagents/architecture-verifier", "architecture"], ["specification/agent/subagents/srs-writer", "srs"], ["specification/agent/subagents/srs-verifier", "srs"]]) {
    assert.match(await readFile(`${root}agents/${unit}/skills/company-knowledge.ts`, "utf8"), new RegExp(`generated/company-knowledge/${phase}\\.mjs`));
    assert.match(await readFile(`${root}agents/${unit}/instructions.md`, "utf8"), /`company-knowledge`/);
  }
});
