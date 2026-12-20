// The Agent Playground's catalog (Ivy, 18 Dec 2026): every phase agent under
// agents/ and every subagent it can open, with its model setting, the files
// its instructions and skills come from, its tools, and the input and output
// schema where the code has one. It is read from the code, never written by
// hand: `node scripts/agent-catalog.mjs` writes generated/agent-catalog.mjs,
// and tests/agent-catalog.test.mjs fails while that file is out of date or
// misses an agent directory.
//
// Sources, per phase agent (agents/<name>/agent/):
//   agent.ts           the environment settings that name its model
//   core.md            its own core instructions
//   tools/<tool>.ts     its tools (file name = tool name)
//   subagents/<name>/  each subagent: agent.ts (description, model), its
//                      instructions file, tools/ and skills/
//   harness/resolved.json  its step, and each harness variant's model,
//                      instructions, skills, subagents and grade-refine loop
// Skills and instructions are named by the files they are read from.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { VERDICT_SCHEMA, WORK_SCHEMA } from "./intelligent-unit.mjs";
import MODELS from "../harness/models.mjs";

// The model an agent or fixed subagent runs on when no environment setting
// and no harness binding names one (harness/models.mjs).
export const DEFAULT_MODEL = Object.freeze({ id: MODELS.aliases[MODELS.default.id] ?? MODELS.default.id, reasoning: MODELS.default.reasoning ?? null });

// The writer/verifier pairs (lib/intelligent-unit.mjs) whose loop runs as
// code: their output schemas are the loop's. The rubric is the file the
// unit's criteria are parsed from.
export const UNITS = Object.freeze({
  srs: Object.freeze({ agent: "specification", writer: "srs-writer", verifier: "srs-verifier", rubric: "knowledge/guidelines/srs-verification-rubric.md", tool: "run_srs_unit", playground: true }),
  architecture: Object.freeze({ agent: "architecture", writer: "architecture-writer", verifier: "architecture-verifier", rubric: "knowledge/guidelines/architecture-verification-rubric.md", tool: "run_architecture_unit", playground: false }),
});

const list = (dir) => (existsSync(dir) ? readdirSync(dir).sort() : []);
const dirs = (dir) => list(dir).filter((name) => statSync(join(dir, name)).isDirectory());
const tsNames = (dir) => list(dir).filter((name) => name.endsWith(".ts")).map((name) => name.replace(/\.ts$/, ""));
const read = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "");

// The environment settings an agent.ts reads its model from, in order.
export function modelEnvOf(source) {
  return [...String(source).matchAll(/process\.env\.([A-Z0-9_]+)/g)].map((match) => match[1]).filter((name, i, all) => all.indexOf(name) === i);
}

function frontMatter(markdown) {
  const block = String(markdown).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  const fields = {};
  let key = null;
  for (const line of block.split("\n")) {
    const item = line.match(/^\s+-\s+(.+)$/);
    if (item && key) {
      fields[key] = [...(Array.isArray(fields[key]) ? fields[key] : []), item[1].trim()];
      continue;
    }
    const pair = line.match(/^([a-zA-Z]+):\s*(.*)$/);
    if (pair) {
      key = pair[1];
      fields[key] = pair[2].trim();
    }
  }
  return fields;
}

// The files a skill wrapper (skills/<name>.ts) reads its text from: its
// `?raw` imports and generated modules, relative to the repository.
function skillSources(root, file) {
  const source = read(file);
  const base = join(file, "..");
  return [...source.matchAll(/from\s+"([^"]+)"/g)]
    .map((match) => match[1])
    .filter((spec) => spec.startsWith("."))
    .map((spec) => relative(root, join(base, spec.replace(/\?raw$/, ""))));
}

function subagentOf(root, agentDir, name, resolvedStep) {
  const dir = join(agentDir, "subagents", name);
  const source = read(join(dir, "agent.ts"));
  const fromHarness = /harnessSubagent\(/.test(source);
  const harnessFile = `harness/subagents/${name}.md`;
  const definition = fromHarness ? frontMatter(read(join(root, harnessFile))) : {};
  const instructions = fromHarness ? [harnessFile] : list(dir).filter((file) => /^instructions\.(md|ts)$/.test(file)).map((file) => relative(root, join(dir, file)));
  const skills = fromHarness
    ? (Array.isArray(definition.skills) ? definition.skills : []).map((skill) => ({ name: skill, files: [`harness/skills/${skill}/SKILL.md`] }))
    : tsNames(join(dir, "skills")).map((skill) => ({ name: skill, files: skillSources(root, join(dir, "skills", `${skill}.ts`)) }));
  const tools = fromHarness
    ? String(definition.tools ?? "").split(",").map((tool) => tool.trim()).filter(Boolean)
    : tsNames(join(dir, "tools"));
  const unit = Object.entries(UNITS).find(([, entry]) => entry.writer === name || entry.verifier === name);
  // A harness subagent's model is the step variant's subagentModels entry;
  // a fixed one's comes from the environment settings its agent.ts reads.
  const variantModels = (resolvedStep?.variants ?? [])
    .filter((variant) => variant.subagents?.includes(name))
    .map((variant) => variant.subagentModels?.[name] ?? variant.model ?? null)
    .filter(Boolean);
  return {
    name,
    kind: fromHarness ? "harness" : "fixed",
    description: fromHarness ? String(definition.description ?? "") : (source.match(/description:\s*"([^"]*)"/)?.[1] ?? ""),
    model: fromHarness
      ? { source: "harness", definitionModel: definition.model ?? null, variants: unique(variantModels) }
      : { source: "environment", env: modelEnvOf(source), fallback: DEFAULT_MODEL },
    files: { agent: relative(root, join(dir, "agent.ts")), instructions, skills: skills.flatMap((skill) => skill.files) },
    skills: skills.map((skill) => skill.name),
    tools,
    unit: unit ? { id: unit[0], role: unit[1].writer === name ? "writer" : "verifier", rubric: unit[1].rubric, playground: unit[1].playground } : null,
    output: unit ? (unit[1].writer === name ? WORK_SCHEMA : VERDICT_SCHEMA) : null,
  };
}

function unique(values) {
  const seen = new Set();
  return values.filter((value) => {
    const key = JSON.stringify(value);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// The catalog of the repository at root.
export function buildCatalog(root) {
  const resolved = JSON.parse(read(join(root, "harness/resolved.json")) || "{}").steps ?? {};
  const agents = dirs(join(root, "agents")).map((name) => {
    const agentDir = join(root, "agents", name, "agent");
    const step = resolved[name] ?? null;
    const variants = (step?.variants ?? []).map((variant, index) => ({
      index,
      workflows: Object.entries(step.table ?? {}).flatMap(([organization, table]) =>
        Object.entries(table ?? {}).filter(([, at]) => at === index).map(([workflow]) => (organization === "*" ? workflow : `${organization}/${workflow}`)),
      ),
      model: variant.model ?? null,
      core: variant.core ?? "@step",
      instructions: (variant.instructions ?? []).map((fragment) => `harness/instructions/${fragment}.md`),
      skills: (variant.skills ?? []).map((skill) => ({ name: skill, file: `harness/skills/${skill}/SKILL.md` })),
      subagents: variant.subagents ?? [],
      loop: variant.loop ?? null,
      execution: variant.execution?.mechanism ?? null,
    }));
    const unit = Object.entries(UNITS).find(([, entry]) => entry.agent === name);
    return {
      name,
      kind: "phase-agent",
      step: step?.step ?? null,
      dir: `agents/${name}/agent`,
      model: { env: modelEnvOf(read(join(agentDir, "agent.ts"))), fallback: DEFAULT_MODEL, variants: unique(variants.map((variant) => variant.model).filter(Boolean)) },
      files: { agent: `agents/${name}/agent/agent.ts`, core: existsSync(join(agentDir, "core.md")) ? `agents/${name}/agent/core.md` : null },
      tools: tsNames(join(agentDir, "tools")),
      variants,
      subagents: dirs(join(agentDir, "subagents")).map((sub) => subagentOf(root, agentDir, sub, step)),
      unit: unit ? { id: unit[0], tool: unit[1].tool, writer: unit[1].writer, verifier: unit[1].verifier, rubric: unit[1].rubric, playground: unit[1].playground } : null,
      // A phase agent's input is its task message; it needs a real project
      // (repository, earlier documents), so it cannot run alone yet.
      input: { kind: "task-message", runsAlone: false },
    };
  });
  return { version: 1, generatedFrom: ["agents/", "harness/resolved.json", "harness/subagents/"], agents };
}

export function renderCatalogModule(catalog) {
  return [
    "// Generated by `node scripts/agent-catalog.mjs` from agents/ and harness/ (lib/agent-catalog.mjs).",
    "// Do not edit: change the code it is read from and run the script again.",
    `export const AGENT_CATALOG = Object.freeze(${JSON.stringify(catalog, null, 2)});`,
    "",
  ].join("\n");
}

// The texts the SRS pair runs with in the playground, as the subagents get
// them: each one's instructions file, then its skills' source files in order.
// The company-knowledge skill is generated at build time and left out.
export function srsPairTexts(root) {
  const catalog = buildCatalog(root);
  const spec = catalog.agents.find((agent) => agent.name === UNITS.srs.agent);
  const text = (name) => {
    const sub = spec.subagents.find((entry) => entry.name === name);
    const files = [...sub.files.instructions, ...sub.files.skills.filter((file) => !file.startsWith("generated/"))];
    return files.map((file) => read(join(root, file)).replace(/^---[\s\S]*?---\s*/, "").trim()).filter(Boolean).join("\n\n---\n\n");
  };
  return { writer: text(UNITS.srs.writer), verifier: text(UNITS.srs.verifier), rubric: read(join(root, UNITS.srs.rubric)) };
}

export function renderSrsPairModule(texts) {
  return [
    "// Generated by `node scripts/agent-catalog.mjs` (lib/agent-catalog.mjs srsPairTexts): the SRS writer's",
    "// and verifier's instructions and skills, and the rubric, for the Agent Playground. Do not edit.",
    `export const SRS_PAIR = Object.freeze(${JSON.stringify(texts, null, 2)});`,
    "",
  ].join("\n");
}
