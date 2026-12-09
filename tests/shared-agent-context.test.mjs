// Owner, 2026-12-04: context shared by the phase agents has one source of
// truth (DRY). Owner, 2026-12-08: it moved from the eve workspace extension
// packages/iso-agent-shared into the harness registry. The "phase-agent"
// profile (harness/profiles.mjs) gives every phase agent the Slack writing
// rules (harness/instructions/slack-writing.md) and the self-contained
// message skill (harness/skills/self-contained-message/).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { PHASE_AGENT_NAMES } from "../lib/phases.mjs";
import profiles from "../harness/profiles.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const resolved = () => JSON.parse(read("harness/resolved.json")).steps;

function sections(markdown) {
  return [...markdown.matchAll(/^## (.+)$/gm)].map((match) => match[1].trim());
}

test("the shared context is one profile of the registry: the writing rules and the message check", () => {
  assert.deepEqual(profiles["phase-agent"].instructions, ["slack-writing"]);
  assert.deepEqual(profiles["phase-agent"].skills, ["self-contained-message"]);
  assert.ok(existsSync(new URL("harness/skills/self-contained-message/SKILL.md", root)));
  assert.equal(existsSync(new URL("packages/iso-agent-shared", root)), false, "the extension package is retired");
  assert.equal(JSON.parse(read("package.json")).dependencies["@iso-workflows/agent-shared"], undefined);
});

test("every phase agent is given the shared context in every workflow, and nothing else is", () => {
  const steps = resolved();
  const given = Object.entries(steps).filter(([, entry]) => entry.variants.some((variant) => variant.instructions.includes("slack-writing"))).map(([agent]) => agent);
  for (const agent of PHASE_AGENT_NAMES) {
    for (const variant of steps[agent].variants) {
      assert.ok(variant.instructions.includes("slack-writing"), `${agent}: ${variant.layers.join(" > ")}`);
      assert.ok(variant.skills.includes("self-contained-message"), `${agent}: ${variant.layers.join(" > ")}`);
    }
  }
  assert.deepEqual(given.sort(), Object.keys(steps).filter((agent) => !["reviewer", "change-control"].includes(agent)).sort());
});

test("shared text is not copied back into an agent's own files", () => {
  const shared = sections(read("harness/instructions/slack-writing.md"));
  assert.ok(shared.length >= 3);
  for (const agent of PHASE_AGENT_NAMES) {
    const own = sections(read(`agents/${agent}/agent/core.md`));
    for (const heading of shared) assert.equal(own.includes(heading), false, `${agent} repeats "${heading}"`);
    assert.equal(existsSync(new URL(`agents/${agent}/agent/skills/self-contained-message`, root)), false, `${agent} has its own copy of the skill`);
  }
});

test("the shared skill makes the thread readable: ids explained, decisions with how to pick them", () => {
  const skill = read("harness/skills/self-contained-message/SKILL.md");
  assert.match(skill, /^---\ndescription: Check and revise a reply to the person in the Slack thread/);
  assert.match(skill, /\*\*Every id explained or removed\.\*\*/);
  assert.match(skill, /AC-055 \(a person reviews accessibility\)/);
  assert.match(skill, /exactly how the person picks each option/);
  assert.match(read("harness/instructions/slack-writing.md"), /load the `self-contained-message` skill and revise your reply with it/);
});
