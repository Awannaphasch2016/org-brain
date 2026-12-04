// Owner, 2026-12-04: context shared by the phase agents has one source of
// truth (DRY). It lives in the eve workspace extension packages/iso-agent-shared,
// which each phase agent mounts with agent/extensions/shared.ts; eve adds its
// instructions to the agent's own and its skills as shared__<name>.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { PHASE_AGENT_NAMES } from "../lib/phases.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const SHARED = "packages/iso-agent-shared/extension/";

function sections(markdown) {
  return [...markdown.matchAll(/^## (.+)$/gm)].map((match) => match[1].trim());
}

test("the shared extension is a workspace package that the app depends on", () => {
  const pkg = JSON.parse(read("packages/iso-agent-shared/package.json"));
  assert.equal(pkg.name, "@iso-workflows/agent-shared");
  assert.equal(pkg.private, true);
  assert.deepEqual(pkg.eve.extension, { source: "./extension", dist: "./dist/extension" });
  assert.equal(JSON.parse(read("package.json")).dependencies["@iso-workflows/agent-shared"], "workspace:*");
  assert.match(read("pnpm-workspace.yaml"), /- "packages\/\*"/);
  assert.ok(existsSync(new URL(`${SHARED}skills/self-contained-message/SKILL.md`, root)));
});

test("every phase agent mounts the shared extension, and nothing else does", () => {
  const mounted = readdirSync(new URL("agents/", root)).filter((agent) => existsSync(new URL(`agents/${agent}/agent/extensions/shared.ts`, root)));
  assert.deepEqual(mounted.sort(), [...PHASE_AGENT_NAMES].sort());
  for (const agent of mounted) {
    assert.equal(read(`agents/${agent}/agent/extensions/shared.ts`).trim().split("\n").at(-1), 'export { default } from "@iso-workflows/agent-shared";', agent);
  }
});

test("shared text is not copied back into an agent's own files", () => {
  const shared = sections(read(`${SHARED}instructions.md`));
  assert.ok(shared.length >= 3);
  for (const agent of PHASE_AGENT_NAMES) {
    const own = sections(read(`agents/${agent}/agent/instructions.md`));
    for (const heading of shared) assert.equal(own.includes(heading), false, `${agent} repeats "${heading}"`);
    assert.equal(existsSync(new URL(`agents/${agent}/agent/skills/self-contained-message`, root)), false, `${agent} has its own copy of the skill`);
  }
});

test("the shared skill makes the thread readable: ids explained, decisions with how to pick them", () => {
  const skill = read(`${SHARED}skills/self-contained-message/SKILL.md`);
  assert.match(skill, /^---\ndescription: Check and revise a reply to the person in the Slack thread/);
  assert.match(skill, /\*\*Every id explained or removed\.\*\*/);
  assert.match(skill, /AC-055 \(a person reviews accessibility\)/);
  assert.match(skill, /exactly how the person picks each option/);
  assert.match(read(`${SHARED}instructions.md`), /load the `shared__self-contained-message` skill and revise your reply with it/);
});
