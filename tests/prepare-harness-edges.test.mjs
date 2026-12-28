// What prepare:harness --check must notice in a checkout (harnessDrift), what
// planHarness refuses, and what the check's Postgres leaves behind
// (scripts/project-postgres.mjs). The checkout is a copy, so a file can be
// changed, removed or added without touching the repository.
import assert from "node:assert/strict";
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { HARNESS_HEADER } from "../lib/harness.mjs";
import { agentSteps, harnessDrift, loadRegistry, planHarness, variantFingerprint, variantTexts } from "../scripts/prepare-harness.mjs";
import { removeWork } from "../scripts/project-postgres.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

function temporaryFolder(t, prefix) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function checkoutCopy(t) {
  const root = temporaryFolder(t, "harness-edges-");
  for (const path of ["agents", "harness", "generated/harness", "generated/grader-texts", "knowledge/decisions"]) {
    // The real folder: a linked one would be copied as a link, and the test
    // would then change the files it leads to.
    cpSync(realpathSync(join(ROOT, path)), join(root, path), { recursive: true, filter: (source) => !/[\\/](node_modules|\.[^\\/]+)$/.test(source) });
  }
  // harness/ imports a few modules of lib/.
  symlinkSync(join(ROOT, "lib"), join(root, "lib"));
  return root;
}

function put(root, path, content) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
}

test("the drift check names each file that was changed, removed or left over, and nothing written by hand", async (t) => {
  const root = checkoutCopy(t);
  assert.deepEqual(await harnessDrift(root), []);

  const subagents = "agents/specification/agent/subagents";
  const { subagentDirs } = await planHarness(root);
  const generated = subagentDirs.map((dir) => relative(root, dir)).find((dir) => dir.startsWith(`${subagents}/`));
  assert.ok(generated, "the specification step has a generated subagent folder");
  appendFileSync(join(root, "generated/harness/tor.ts"), "// edited by hand\n");
  rmSync(join(root, "agents/tor/agent/hooks/harness.ts"));
  put(root, `${generated}/tools/dropped_tool.ts`, `${HARNESS_HEADER}\n`);
  put(root, `${subagents}/retired-writer/agent.ts`, `${HARNESS_HEADER}\nexport default null;\n`);
  put(root, `${subagents}/hand-written/agent.ts`, "export default null;\n");
  put(root, `${subagents}/no-definition/notes.md`, "Notes.\n");

  assert.deepEqual((await harnessDrift(root)).sort(), [
    `${subagents}/retired-writer`,
    `${generated}/tools/dropped_tool.ts`,
    "agents/tor/agent/hooks/harness.ts",
    "generated/harness/tor.ts",
  ].sort());
});

test("a folder in agents/ without an agent definition is not a platform agent, and one that serves no phase is its own step", (t) => {
  const root = temporaryFolder(t, "harness-steps-");
  for (const agent of ["specification", "reviewer"]) put(root, `agents/${agent}/agent/agent.ts`, "");
  put(root, "agents/unfinished/agent/core.md", "");
  assert.deepEqual(agentSteps(root), [
    { agent: "reviewer", step: "reviewer" },
    { agent: "specification", step: "srs" },
  ]);
});

test("a registry that names a missing skill is refused before anything is planned", async () => {
  const registry = await loadRegistry();
  const name = Object.values(registry.subagents).flatMap((subagent) => subagent.skills)[0];
  const { [name]: removed, ...skills } = registry.skills;
  assert.ok(removed, "a subagent loads a registered skill");
  await assert.rejects(planHarness(undefined, { registry: { ...registry, skills } }), (error) => {
    assert.match(error.message, /^harness\/ has \d+ problem\(s\):\n- /);
    assert.ok(error.message.includes(name), error.message);
    return true;
  });
});

test("a variant's texts include the skills of its subagents with every file, and a change to one changes the fingerprint", (t) => {
  const root = temporaryFolder(t, "harness-texts-");
  put(root, "agents/demo/agent/core.md", "Own core.");
  put(root, "harness/instructions/other-core.md", "Other core.");
  put(root, "harness/subagents/grader.md", "Grade.");
  put(root, "harness/skills/method/SKILL.md", "Method.");
  put(root, "harness/skills/method/references/scale.md", "0 to 10.");
  const registry = {
    instructions: { "other-core": { path: "harness/instructions/other-core.md" } },
    subagents: { grader: { path: "harness/subagents/grader.md", skills: ["method"] } },
    skills: { method: { path: "harness/skills/method/SKILL.md", files: ["references/scale.md"] } },
  };
  const variant = { core: "@step", instructions: [], skills: [], subagents: ["grader"], model: null, subagentModels: {}, loop: null, layers: [] };
  assert.deepEqual(variantTexts(root, "demo", variant, registry), {
    core: "Own core.",
    "subagents/grader": "Grade.",
    "skills/method/SKILL.md": "Method.",
    "skills/method/references/scale.md": "0 to 10.",
  });
  assert.equal(variantTexts(root, "demo", { ...variant, core: "other-core" }, registry).core, "Other core.");

  const before = variantFingerprint(root, "demo", variant, registry);
  assert.equal(variantFingerprint(root, "demo", variant, registry), before);
  put(root, "harness/skills/method/references/scale.md", "1 to 10.");
  assert.notEqual(variantFingerprint(root, "demo", variant, registry), before);
});

test("removing the check's work folder takes its content with it, and may be repeated", (t) => {
  const work = join(temporaryFolder(t, "postgres-work-"), "work");
  put(work, "postgres/data/file", "x");
  removeWork(work);
  assert.equal(existsSync(work), false);
  assert.doesNotThrow(() => removeWork(work));
});
