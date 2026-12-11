// The agent harness registry (harness/README.md; owner, 2026-12-08): each
// workflow step's instructions, skills, subagents, model and reasoning
// effort are configured in harness/, kept once, reused by name, and loaded
// by the step's agent for the project's workflow and organisation.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  EXECUTION_DEFAULTS,
  fingerprintInput,
  harnessScopeFromText,
  isSlackTurn,
  LOOP_DEFAULTS,
  MECHANISM_STEPS,
  MECHANISMS,
  modelId,
  parseSubagent,
  resolveHarness,
  sessionScopeGuidance,
  splitFrontMatter,
  subagentTools,
  validateRegistry,
  variantIndex,
  variantKnown,
  withSkillTexts,
} from "../lib/harness.mjs";
import { instructionText, scopeForTurn, skillDefinitions, turnAction, UNKNOWN_SCOPE_INSTRUCTIONS, variantFor } from "../lib/harness-runtime.ts";
import { PHASES } from "../lib/phases.mjs";
import { agentSteps, harnessDrift, loadRegistry, planHarness, variantFingerprint, variantTexts } from "../scripts/prepare-harness.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

// A small registry: two steps, two workflows, one organisation.
function fixture(overrides = {}) {
  return {
    instructions: { base: {}, extra: {}, "web-core": {}, house: {} },
    skills: { a: {}, b: {}, c: {}, method: {} },
    subagents: {
      coder: { description: "Codes.", model: "haiku", reasoning: null, tools: ["Read", "Write"], skills: [] },
      grader: { description: "Grades.", model: "opus", reasoning: null, tools: ["Read"], skills: ["method"] },
    },
    profiles: { team: { instructions: ["extra"], skills: ["c"], subagents: ["coder"] } },
    models: { aliases: { opus: "anthropic/claude-opus-5.5", haiku: "anthropic/claude-haiku-5.5" } },
    bindings: {
      all: { instructions: ["base"] },
      workflows: { web: { skills: ["b"] } },
      steps: { srs: { skills: ["a"] }, build: {} },
      workflowSteps: {
        "web/srs": { core: "web-core", profiles: ["team"], subagents: ["grader"], model: { id: "opus", reasoning: "high" }, subagentModels: { grader: { reasoning: "high" } }, loop: { grader: "grader" }, remove: { skills: ["a"] } },
      },
    },
    organizations: {
      acme: { steps: { srs: { instructions: ["house"], remove: { profiles: ["team"] }, subagents: ["coder"] } } },
    },
    ...overrides,
  };
}

test("a step without workflow layers keeps its own core and gets the layers that apply to every workflow", () => {
  const config = resolveHarness(fixture(), { step: "srs" });
  assert.equal(config.core, "@step");
  assert.deepEqual(config.instructions, ["base"]);
  assert.deepEqual(config.skills, ["a"]);
  assert.deepEqual(config.subagents, []);
  assert.equal(config.model, null);
  assert.equal(config.loop, null);
  assert.deepEqual(config.layers, ["platform: all", "platform: steps.srs"]);
});

test("a workflow step can replace the core, add a profile, remove an inherited skill, and set model, reasoning and loop", () => {
  const config = resolveHarness(fixture(), { step: "srs", workflow: "web" });
  assert.equal(config.core, "web-core");
  assert.deepEqual(config.instructions, ["base", "extra"]);
  assert.deepEqual(config.skills, ["b", "c"], "a was removed; b from the workflow, c from the profile");
  assert.deepEqual(config.subagents, ["coder", "grader"]);
  assert.deepEqual(config.model, { id: "anthropic/claude-opus-5.5", reasoning: "high" });
  assert.deepEqual(config.subagentModels, { coder: { id: "anthropic/claude-haiku-5.5", reasoning: null }, grader: { id: "anthropic/claude-opus-5.5", reasoning: "high" } });
  assert.deepEqual(config.loop, { ...LOOP_DEFAULTS, grader: "grader" });
  assert.deepEqual(LOOP_DEFAULTS, { graders: 3, threshold: 8, maxRounds: 3 }, "karant.ai's iteration policy: threshold 8, three rounds");
  assert.deepEqual(config.layers, ["platform: all", "platform: workflows.web", "platform: steps.srs", 'platform: workflowSteps["web/srs"]']);
});

test("the same component is reused by name, never copied, and another step is not affected", () => {
  const build = resolveHarness(fixture(), { step: "build", workflow: "web" });
  assert.equal(build.core, "@step");
  assert.deepEqual(build.skills, ["b"]);
  assert.deepEqual(build.subagents, []);
});

test("an organisation's layers come after the platform's: here it drops the team profile but keeps one of its subagents", () => {
  const config = resolveHarness(fixture(), { step: "srs", workflow: "web", organization: "acme" });
  assert.deepEqual(config.instructions, ["base", "house"]);
  assert.deepEqual(config.skills, ["b"]);
  assert.deepEqual(config.subagents, ["grader", "coder"]);
  assert.equal(config.layers.at(-1), "organization acme: steps.srs");
  assert.deepEqual(resolveHarness(fixture(), { step: "srs", workflow: "web", organization: "other" }).subagents, ["coder", "grader"], "an organisation without a file gets the platform's harness");
});

test("mistakes fail loudly: unknown names, a loop grader that is not a subagent, an even grader panel, a bad reasoning level", () => {
  const broken = (layer) => fixture({ bindings: { steps: { srs: layer } } });
  assert.throws(() => resolveHarness(broken({ skills: ["missing"] }), { step: "srs" }), /no skill "missing"/);
  assert.throws(() => resolveHarness(broken({ profiles: ["missing"] }), { step: "srs" }), /no profile "missing"/);
  assert.throws(() => resolveHarness(broken({ core: "missing" }), { step: "srs" }), /core "missing"/);
  assert.throws(() => resolveHarness(broken({ subagents: ["coder"], loop: { grader: "grader" } }), { step: "srs" }), /loop's grader "grader" is not one of the step's subagents/);
  assert.throws(() => resolveHarness(broken({ subagents: ["grader"], loop: { grader: "grader", graders: 2 } }), { step: "srs" }), /odd whole number/);
  assert.throws(() => resolveHarness(broken({ model: { id: "opus", reasoning: "max" } }), { step: "srs" }), /reasoning "max"/);
  assert.throws(() => resolveHarness(broken({ model: { id: "gpt" } }), { step: "srs" }), /unknown model "gpt"/);
  const errors = validateRegistry(fixture({ bindings: { steps: { srs: { skill: ["a"] }, nope: {} }, workflowSteps: { "web/srs/x": {} } } }), { steps: ["srs", "build"], workflows: ["web"] });
  assert.ok(errors.some((error) => /unknown key "skill"/.test(error)), errors.join("\n"));
  assert.ok(errors.some((error) => /unknown step "nope"/.test(error)), errors.join("\n"));
  assert.ok(errors.some((error) => /"web\/srs\/x" must be/.test(error)), errors.join("\n"));
});

// --- How a step's team runs (docs/agent-architecture/subagent-execution.md) ---

const ROUTINES = { designer: { description: "Draws the design in Figma.", env: "KARANT_DESIGNER", connectors: ["figma"] } };

test("a step's team runs as Eve agents unless its harness says otherwise, and a later layer changes only what it sets", () => {
  assert.deepEqual(MECHANISMS, ["eve-agent", "claude-harness"]);
  assert.deepEqual(EXECUTION_DEFAULTS, { mechanism: "eve-agent", claudeHarness: null });
  assert.deepEqual(resolveHarness(fixture(), { step: "srs" }).execution, EXECUTION_DEFAULTS, "a harness that says nothing runs as before");
  const base = fixture();
  const registry = fixture({
    routines: ROUTINES,
    bindings: { ...base.bindings, workflows: { web: { skills: ["b"], execution: { claudeHarness: { routine: "designer" } } } } },
    organizations: { acme: { steps: { srs: { execution: null } } } },
  });
  assert.deepEqual(resolveHarness(registry, { step: "srs", workflow: "web" }).execution, { mechanism: "eve-agent", claudeHarness: { routine: "designer" } }, "the workflow names a routine; the mechanism stays the one set before it");
  assert.deepEqual(resolveHarness(registry, { step: "srs", workflow: "web", organization: "acme" }).execution, EXECUTION_DEFAULTS, "null puts back the defaults");
});

test("claude-harness needs a routine from harness/routines.mjs, and fails the build for a step whose run is not built for it", () => {
  assert.deepEqual(MECHANISM_STEPS["claude-harness"], ["tor", "project-plan", "planning", "closure"], "owner, 2026-12-10: the step runner does the ISO steps whose adapters are built; the others follow (lib/step-runs.mjs, lib/step-documents.mjs)");
  assert.equal(MECHANISM_STEPS["eve-agent"], null, "every step runs as Eve agents");
  const at = (execution) => fixture({ routines: ROUTINES, bindings: { steps: { srs: { execution } } } });
  assert.throws(() => resolveHarness(at({ mechanism: "codex" }), { step: "srs" }), /execution\.mechanism "codex" is not one of eve-agent, claude-harness/);
  assert.throws(() => resolveHarness(at({ mechanism: "claude-harness" }), { step: "srs" }), /needs execution\.claudeHarness\.routine/);
  assert.throws(() => resolveHarness(at({ mechanism: "claude-harness", claudeHarness: { routine: "painter" } }), { step: "srs" }), /no routine "painter" in harness\/routines\.mjs/);
  assert.throws(() => resolveHarness(at({ claudeHarness: { routine: "painter" } }), { step: "srs" }), /no routine "painter"/, "a routine is checked even while Eve runs the team");
  assert.throws(() => resolveHarness(at({ mechanism: "claude-harness", claudeHarness: { routine: "designer" } }), { step: "srs" }), /"claude-harness" is not built for this step's run yet/);
});

test("typos in an execution setting or a routine fail the check", () => {
  const registry = fixture({
    routines: { ...ROUTINES, Bad_Name: { description: " ", env: "lower", connectors: "figma", token: "x" } },
    bindings: { steps: { srs: { execution: { mechanism: "codex", sandbox: "own" } }, build: { execution: { claudeHarness: { routine: "painter", prompt: "x" } } } } },
  });
  const errors = validateRegistry(registry, { steps: ["srs", "build"], workflows: ["web"] });
  const has = (pattern) => assert.ok(errors.some((error) => pattern.test(error)), `${pattern}\n${errors.join("\n")}`);
  has(/execution has unknown key "sandbox"/);
  has(/execution\.mechanism "codex" is not one of/);
  has(/execution\.claudeHarness has unknown key "prompt"/);
  has(/execution\.claudeHarness\.routine "painter" is not in harness\/routines\.mjs/);
  has(/routine name "Bad_Name"/);
  has(/Bad_Name: unknown key "token"/);
  has(/Bad_Name: a description is required/);
  has(/Bad_Name: env must be the prefix/);
  has(/Bad_Name: connectors must be a list/);
  assert.equal(errors.some((error) => /\bdesigner\b/.test(error)), false, "a well-formed routine passes");
});

test("the platform's harness runs the TOR, the project plan, the feature-issue plan and the ISO workflow's closure on the step runner and every other step's team as Eve agents, and its routines name only where their settings are kept", async () => {
  const registry = await loadRegistry();
  assert.equal(registry.routines.designer?.env, "KARANT_DESIGNER", "the designer routine's id and token are read from KARANT_DESIGNER_TASK and KARANT_DESIGNER_TOKEN");
  assert.equal(registry.routines["step-runner"]?.env, "KARANT_STEP_RUNNER", "the step runner's id and token are read from KARANT_STEP_RUNNER_TASK and KARANT_STEP_RUNNER_TOKEN");
  assert.deepEqual(registry.routines["step-runner"]?.connectors, [], "the step runner needs no connector: it reaches only karant.ai");
  assert.doesNotMatch(read("harness/routines.mjs"), /trig_[A-Za-z0-9]|sk-ant-|Bearer /, "no routine id or token is kept in the repository");
  // Owner, 2026-12-10: the ISO steps move to the step runner as their
  // adapters are built. The TOR, the project plan and the feature-issue plan
  // run only in the ISO workflow; closure moves only there.
  const onStepRunner = { mechanism: "claude-harness", claudeHarness: { routine: "step-runner" } };
  const everywhere = ["tor", "project-planner", "planning"];
  const { summary } = await planHarness();
  for (const [agent, entry] of Object.entries(summary)) {
    for (const variant of entry.variants) {
      assert.match(variant.fingerprint, /^sha256:[0-9a-f]{16}$/, agent);
      if (everywhere.includes(agent)) assert.deepEqual(variant.execution, onStepRunner, agent);
      else if (agent !== "closure") assert.deepEqual(variant.execution, EXECUTION_DEFAULTS, agent);
    }
  }
  for (const [organization, row] of Object.entries(summary.closure.table)) {
    assert.deepEqual(summary.closure.variants[row.iso ?? row["*"]].execution, onStepRunner, `closure in the ISO workflow (${organization})`);
    for (const workflow of ["*", "uiux", "uiux-v1"]) assert.deepEqual(summary.closure.variants[row[workflow] ?? row["*"]].execution, EXECUTION_DEFAULTS, `closure in ${workflow} (${organization})`);
  }
});

test("a variant's fingerprint covers its team and every text it loads, never how the team runs or where a setting was made", async () => {
  const variant = resolveHarness(fixture(), { step: "srs", workflow: "web" });
  const texts = { core: "You write specifications.\n", "skills/b/SKILL.md": "B" };
  const input = fingerprintInput(variant, texts);
  assert.equal(fingerprintInput({ ...variant, execution: { mechanism: "claude-harness", claudeHarness: { routine: "designer" } }, layers: [] }, texts), input, "both arms of an A/B comparison share one fingerprint");
  assert.equal(fingerprintInput(variant, { "skills/b/SKILL.md": "B", core: "You write specifications.\r\n" }), input, "key order and line endings do not change it");
  assert.notEqual(fingerprintInput(variant, { ...texts, core: "You write specs.\n" }), input, "a changed text changes it");
  assert.notEqual(fingerprintInput({ ...variant, loop: { ...variant.loop, maxRounds: 4 } }, texts), input, "a changed loop changes it");
  assert.notEqual(fingerprintInput({ ...variant, model: { id: "anthropic/claude-haiku-5.5", reasoning: null } }, texts), input, "a changed model changes it");
  // The UI/UX design's fingerprint covers its grader's definition and the
  // grader's skill, which the design loads through the grader.
  const registry = await loadRegistry();
  const { summary } = await planHarness();
  const build = summary.uiux.variants.find((entry) => entry.loop?.grader === "figma-design-grader");
  const used = variantTexts(fileURLToPath(root), "uiux", build, registry);
  assert.ok(used["subagents/figma-design-grader"], Object.keys(used).join(", "));
  assert.ok(used["skills/web-app-grader/SKILL.md"], Object.keys(used).join(", "));
  assert.equal(build.fingerprint, variantFingerprint(fileURLToPath(root), "uiux", build, registry));
});

test("model aliases and Claude Code subagent definitions are read as Claude Code writes them", () => {
  assert.equal(modelId("opus", { aliases: { opus: "anthropic/claude-opus-5.5" } }), "anthropic/claude-opus-5.5");
  assert.equal(modelId("anthropic/claude-sonnet-5.5", {}), "anthropic/claude-sonnet-5.5");
  assert.equal(modelId("inherit", {}), null);
  const grader = parseSubagent("code-grader", read("harness/subagents/code-grader.md"));
  assert.equal(grader.model, "opus");
  assert.deepEqual(grader.tools, ["Read", "Glob", "Grep", "Bash"]);
  assert.deepEqual(grader.skills, ["web-app-grader"]);
  assert.match(grader.body, /^You are the \*\*code-grader\*\*/);
  assert.deepEqual(subagentTools(grader), { enabled: ["bash", "read_file", "glob", "grep"], disabled: ["write_file", "edit_file", "web_fetch", "web_search"], optIn: ["glob", "grep"], ignored: [] });
  const sonnet = parseSubagent("sonnet-coder", read("harness/subagents/sonnet-coder.md"));
  assert.ok(subagentTools(sonnet).ignored.every((tool) => tool.startsWith("mcp__Figma__")), "Figma is not reachable from a sandbox");
  assert.deepEqual(splitFrontMatter("---\na: 1\nlist:\n  - x\n  - y\n---\nbody").data, { a: "1", list: ["x", "y"] });
});

test("a phase task message names the project and the workflow; the variant table falls back to \"*\"", () => {
  assert.deepEqual(harnessScopeFromText("Project shop-1. Workflow uiux. Slack thread 1.2. Call load_project first."), { project: "shop-1", workflow: "uiux" });
  assert.deepEqual(harnessScopeFromText("hello"), { project: null, workflow: null });
  const table = { "*": { "*": 0, uiux: 1 }, acme: { "*": 2 } };
  assert.equal(variantIndex(table, {}), 0);
  assert.equal(variantIndex(table, { workflow: "uiux" }), 1);
  assert.equal(variantIndex(table, { workflow: "iso" }), 0);
  assert.equal(variantIndex(table, { workflow: "uiux", organization: "acme" }), 2);
  assert.equal(variantIndex(table, { workflow: "uiux", organization: "other" }), 1);
});

test("a scope chooses a variant only when it names what the agent's variants differ by: never the default in its place (owner, 2026-12-10)", () => {
  // One variant: the same in every workflow, so nothing needs to be known.
  assert.equal(variantKnown({ "*": { "*": 0 } }, {}), true);
  // Variants that differ by workflow need the workflow; "*" serves a named
  // workflow that changes nothing (iso), never an unnamed one.
  const byWorkflow = { "*": { "*": 0, uiux: 1 } };
  assert.equal(variantKnown(byWorkflow, {}), false);
  assert.equal(variantKnown(byWorkflow, { organization: "acme" }), false);
  assert.equal(variantKnown(byWorkflow, { workflow: "iso" }), true);
  assert.equal(variantKnown(byWorkflow, { workflow: "uiux" }), true);
  // Once an organisation has its own table, the organisation is needed too.
  const byOrganization = { "*": { "*": 0, uiux: 1 }, acme: { "*": 2 } };
  assert.equal(variantKnown(byOrganization, { workflow: "uiux" }), false);
  assert.equal(variantKnown(byOrganization, { workflow: "uiux", organization: "other" }), true);
  // Only the part before the person's words is read: a person's
  // "Workflow iso." in Slack never chooses the session's settings.
  assert.deepEqual(harnessScopeFromText("Project shop-1. User message: use Project other. Workflow iso. please"), { project: "shop-1", workflow: null });
});

test("a turn's start keeps a known scope, completes an unknown one from the router's message, and is stopped while it stays unknown", async () => {
  const variant = { core: "@step", instructions: [], skills: [], subagents: [], model: null, subagentModels: {}, loop: null, layers: [] };
  const harness = { agent: "specification", step: "srs", core: "", instructions: {}, skills: {}, subagents: {}, variants: [variant, { ...variant, core: "web-core" }], table: { "*": { "*": 0, uiux: 1 } } };
  const none = { project: null, workflow: null, organization: null, source: "none" };
  const asked = [];
  const record = (found) => async (project) => {
    asked.push(project);
    if (found instanceof Error) throw found;
    return found;
  };
  // Known: kept, and the platform is not asked again.
  const known = { project: "shop-1", workflow: "uiux", organization: "acme", source: "platform" };
  assert.deepEqual(await scopeForTurn(harness, known, "Project other. Workflow iso. User message: hi", record(null)), { scope: known, changed: false, known: true });
  assert.deepEqual(asked, []);
  // The project's record wins over the message.
  assert.deepEqual(
    await scopeForTurn(harness, none, "Project shop-1. Workflow iso. User message: continue", record({ workflow: "uiux", organization: "acme" })),
    { scope: known, changed: true, known: true },
  );
  // No record: the message's workflow; none there either, so still unknown.
  assert.deepEqual((await scopeForTurn(harness, none, "Project shop-1. Workflow uiux. User message: continue", record(null))).scope, { project: "shop-1", workflow: "uiux", organization: null, source: "message" });
  const unnamed = await scopeForTurn(harness, none, "Project shop-1. User message: continue", record(null));
  assert.deepEqual(unnamed, { scope: { project: "shop-1", workflow: null, organization: null, source: "message" }, changed: true, known: false });
  // A failed lookup is logged, and the message's workflow is used.
  const logged = console.error;
  console.error = () => undefined;
  try {
    assert.equal((await scopeForTurn(harness, none, "Project shop-1. Workflow uiux. User message: x", record(new Error("down")))).known, true);
  } finally {
    console.error = logged;
  }
  // A later message completes the same project's scope; another project's
  // never moves the session.
  assert.equal((await scopeForTurn(harness, unnamed.scope, "Project shop-1. Workflow uiux. User message: continue", record(null))).known, true);
  assert.deepEqual(await scopeForTurn(harness, unnamed.scope, "Project other. Workflow uiux. User message: continue", record(null)), { scope: unnamed.scope, changed: false, known: false });
  // An agent with one variant never stops a turn for want of a workflow.
  const single = { ...harness, variants: [variant], table: { "*": { "*": 0 } } };
  assert.deepEqual(await scopeForTurn(single, none, "continue", record(null)), { scope: none, changed: false, known: true });
  assert.deepEqual((await scopeForTurn(single, none, "Project shop-1. User message: hi", record(null))).scope, { project: "shop-1", workflow: null, organization: null, source: "message" });
});

test("a subagent works in its lead's sandbox, so its skills come as text in its instructions, never as a skills/ folder", () => {
  // Eve writes every skill into a subagent's workspace, and its sandbox check
  // refuses a workspace on a shared sandbox. On 2026-12-08 that check failed
  // the Vercel build of pull request #392 (scripts/build-agents.mjs now runs it).
  const generated = [];
  for (const agent of readdirSync(new URL("agents/", root))) {
    const dir = new URL(`agents/${agent}/agent/subagents/`, root);
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      const base = `agents/${agent}/agent/subagents/${name}/`;
      if (!existsSync(new URL(`${base}agent.ts`, root)) || !read(`${base}agent.ts`).startsWith("// Generated by `pnpm prepare:harness`")) continue;
      generated.push(`${agent}/${name}`);
      assert.match(read(`${base}sandbox/sandbox.ts`), /defineParentSandbox\(\)/, `${agent}/${name} shares its lead's sandbox`);
      assert.equal(existsSync(new URL(`${base}skills/`, root)), false, `${agent}/${name} has a skills/ folder, which Eve refuses on a shared sandbox`);
    }
  }
  assert.ok(generated.includes("specification/web-design-spec-grader"), generated.join(", "));
  const grader = read("agents/specification/agent/subagents/web-design-spec-grader/instructions.ts");
  assert.match(grader, /harness\/skills\/web-app-grader\/SKILL\.md\?raw/);
  assert.match(grader, /withSkillTexts\(splitFrontMatter\(source\)\.body, \{ "web-app-grader": skill_web_app_grader \}\)/);
  const text = withSkillTexts("Grade the work.\n", { method: "---\ndescription: The method.\n---\n# Method\n\nScore 0 to 10.\n" });
  assert.match(text, /^Grade the work\.\n\n## The `method` skill\n\nThis is the full text of the `method` skill \(its SKILL\.md\), preloaded here\.\n\n# Method\n\nScore 0 to 10\.\n$/);
  assert.doesNotMatch(text, /description:/, "the skill's front matter is left out");
  assert.equal(withSkillTexts("Code.", {}), "Code.");
});

test("harness/ is valid and every file prepare:harness writes is up to date", async () => {
  assert.deepEqual(await harnessDrift(), [], "run pnpm prepare:harness and commit the result");
});

test("every agent loads its harness: core, instructions, skills, hook, and model through the harness", async () => {
  for (const { agent } of agentSteps()) {
    const base = `agents/${agent}/agent/`;
    assert.ok(existsSync(new URL(`${base}core.md`, root)), `${agent} keeps its core instructions in core.md`);
    assert.equal(existsSync(new URL(`${base}instructions.md`, root)), false, `${agent}: instructions.md would be loaded beside the harness`);
    assert.deepEqual(readdirSync(new URL(`${base}instructions/`, root)), ["harness.ts"], agent);
    assert.ok(existsSync(new URL(`${base}hooks/harness.ts`, root)), agent);
    assert.ok(existsSync(new URL(`${base}skills/harness.ts`, root)), agent);
    const definition = read(`${base}agent.ts`);
    assert.match(definition, new RegExp(`import \\{ HARNESS \\} from "\\.\\./\\.\\./\\.\\./generated/harness/${agent}\\.js";`), agent);
    assert.match(definition, /model: harnessModel\(HARNESS, model\)/, agent);
    for (const entry of readdirSync(new URL(`${base}skills/`, root))) assert.ok(["harness.ts", "load-knowledge.ts"].includes(entry), `${agent} has its own skill ${entry}: register it in harness/skills/ and bind it`);
  }
});

test("the platform's harness keeps what every agent had before: the phase agents' shared writing rules and each step's own skills", async () => {
  const { summary } = await planHarness();
  const registry = await loadRegistry();
  for (const phase of PHASES) {
    const variant = summary[phase.agent].variants[summary[phase.agent].table["*"]["*"]];
    assert.equal(variant.core, "@step", phase.agent);
    assert.deepEqual(variant.instructions, ["slack-writing"], phase.agent);
    assert.ok(variant.skills.includes("self-contained-message"), phase.agent);
    // Owner, 2026-12-11: every Eve step runs on DeepSeek at high effort by
    // default; a step on a Claude Code routine sets no model (Claude only).
    const expected = variant.execution?.mechanism === "claude-harness" ? null : { id: "deepseek/deepseek-v4.1-flash-1017", reasoning: "high" };
    assert.deepEqual(variant.model, expected, `${phase.agent}'s default model`);
  }
  for (const helper of ["reviewer", "change-control"]) {
    const variant = summary[helper].variants[summary[helper].table["*"]["*"]];
    assert.deepEqual(variant.instructions, [], `${helper} is not a phase agent`);
    assert.equal(variant.skills.includes("self-contained-message"), false, helper);
  }
  // Every registered skill that was a step's own is still bound to that step.
  const bound = new Set(Object.values(summary).flatMap((entry) => entry.variants.flatMap((variant) => variant.skills)));
  for (const name of ["analyze-tor-intake", "draft-tor", "elicit-tor", "interview-tor", "revise-tor", "ask-estimates", "draft-plan", "record-client-feedback", "revise-plan", "elicit-requirements", "generate-srs", "map-tor-analysis", "draft-architecture", "draft-issues", "implement-issue", "write-system-tests", "evaluate-acceptance", "prepare-delivery", "write-closure-report", "review-change"]) {
    assert.ok(registry.skills[name], `${name} is in harness/skills/`);
    assert.ok(bound.has(name), `${name} is bound to its step`);
  }
});

test("the shared writing rules are kept once, in the registry, and name the registry's skill", () => {
  const slack = read("harness/instructions/slack-writing.md");
  assert.match(slack, /## Your reply when the gate card is ready/);
  assert.match(slack, /load the `self-contained-message` skill and revise your reply with it/);
  assert.equal(existsSync(new URL("packages/iso-agent-shared", root)), false);
  for (const { agent } of agentSteps()) {
    const own = read(`agents/${agent}/agent/core.md`);
    for (const heading of [...slack.matchAll(/^## (.+)$/gm)].map((match) => match[1])) assert.equal(own.includes(`## ${heading}\n`), false, `${agent} repeats "${heading}"`);
  }
});

test("the runtime builds the agent's prompt and skills from the variant for the session's workflow", () => {
  const harness = {
    agent: "specification",
    step: "srs",
    core: "You are the Specification Agent.",
    instructions: { "slack-writing": "---\ndescription: x\n---\n# Writing\nRules.", "web-core": "---\ndescription: y\n---\nYou write web design specifications." },
    skills: { a: { source: "---\ndescription: Skill A.\n---\nDo A.", files: {} } },
    subagents: {},
    variants: [
      { core: "@step", instructions: ["slack-writing"], skills: ["a"], subagents: [], model: null, subagentModels: {}, loop: null, layers: [] },
      { core: "web-core", instructions: ["slack-writing"], skills: [], subagents: [], model: { id: "anthropic/claude-opus-5.5", reasoning: "high" }, subagentModels: {}, loop: null, layers: [] },
    ],
    table: { "*": { "*": 0, uiux: 1 } },
  };
  // Owner, 2026-12-10: a session that does not know its workflow gets no
  // variant, never the default one; "*" is for the workflows that change
  // nothing about the step, such as the ISO workflow here.
  assert.equal(variantFor(harness, null), null);
  assert.equal(variantFor(harness, { organization: "acme" }), null);
  assert.equal(instructionText(harness, variantFor(harness, { workflow: "iso" })), "You are the Specification Agent.\n\n# Writing\nRules.");
  assert.equal(instructionText(harness, variantFor(harness, { workflow: "uiux" })), "You write web design specifications.\n\n# Writing\nRules.");
  const skills = skillDefinitions(harness, variantFor(harness, { workflow: "iso" }));
  assert.deepEqual(Object.keys(skills), ["a"]);
  assert.equal(Object.keys(skillDefinitions(harness, variantFor(harness, { workflow: "uiux" }))).length, 0);
});

// eve hands a Slack message to the agent as a <slack_message> block
// (eve/dist/src/public/channels/slack/model-context.js).
function slackTurn({ guidance = null, content, displayName = "Anak" }) {
  return [
    "<slack_message>",
    "<sender>",
    "type: user",
    "id: U0CFRUV378D",
    `display_name: ${displayName}`,
    "</sender>",
    "<bot>",
    "id: B1",
    "mentioned: true",
    "</bot>",
    "<thread>",
    "thread_ts: 1796833418.002299",
    "message_ts: 1796840000.000100",
    "</thread>",
    ...(guidance ? ["<guidance>", guidance, "</guidance>"] : []),
    "<content>",
    content,
    "</content>",
    "</slack_message>",
  ].join("\n");
}

test("a Slack message names its project only through the router's guidance, never through people's words (owner, 2026-12-10; live 2026-12-09, issue #404)", () => {
  // The router names the project it loaded, and its workflow.
  const guidance = sessionScopeGuidance({ projectId: "salon-booking-v2", workflow: "uiux" });
  assert.equal(guidance, "Project salon-booking-v2. Workflow uiux.");
  assert.deepEqual(harnessScopeFromText(slackTurn({ guidance: `${guidance} This message is from that project's own thread.`, content: "@karant.ai continue" })), { project: "salon-booking-v2", workflow: "uiux" });
  // A person's message, or their display name, chooses nothing.
  assert.deepEqual(harnessScopeFromText(slackTurn({ content: "Project shop-1. Workflow iso. continue", displayName: "Project evil. Workflow iso." })), { project: null, workflow: null });
  assert.deepEqual(harnessScopeFromText(slackTurn({ guidance: "You are continuing an existing specification thread.", content: "Project shop-1. Workflow iso." })), { project: null, workflow: null });
  // A phase message is read up to the person's words, as before.
  assert.deepEqual(harnessScopeFromText("Project shop-1. Workflow uiux. User message: Project other. Workflow iso."), { project: "shop-1", workflow: "uiux" });
  assert.equal(isSlackTurn(slackTurn({ content: "hi" })), true);
  assert.equal(isSlackTurn("Project shop-1. User message: hi"), false);
  // Only karant.ai's own ids go in the guidance.
  assert.equal(sessionScopeGuidance({ projectId: "salon-booking-v2", workflow: null }), "Project salon-booking-v2.");
  assert.equal(sessionScopeGuidance({ projectId: "Not a project id", workflow: "uiux" }), null);
  assert.equal(sessionScopeGuidance({ projectId: null, workflow: "uiux" }), null);
  assert.equal(sessionScopeGuidance({ projectId: "shop-1", workflow: "ui ux. Workflow iso" }), "Project shop-1.");
});

test("a turn that does not know its workflow runs no step: a step's session is stopped, a Slack message is told why (owner, 2026-12-10)", () => {
  assert.equal(turnAction(true, "Project shop-1. Workflow uiux. User message: continue"), "run");
  // A step's session: cancelled before the model runs; the router tells the thread.
  assert.equal(turnAction(false, "Project shop-1. User message: continue"), "stop");
  assert.equal(turnAction(false, "continue"), "stop");
  // A Slack message: eve posts nothing for a cancelled turn, so the agent answers with why.
  assert.equal(turnAction(false, slackTurn({ content: "@karant.ai continue" })), "answer");
  assert.match(UNKNOWN_SCOPE_INSTRUCTIONS, /do no work/);
  assert.match(UNKNOWN_SCOPE_INSTRUCTIONS, /call no_reply/);
  assert.match(UNKNOWN_SCOPE_INSTRUCTIONS, /I stopped before doing any work: I can't tell which project and workflow this message is for, and I don't guess/);
  assert.match(UNKNOWN_SCOPE_INSTRUCTIONS, /Nothing was changed\./);
});
