// pnpm prepare:harness: resolves harness/ for every step's agent and writes
// what the agents load (harness/README.md):
//   harness/resolved.json                        every step's variants, for review
//   generated/harness/<agent>.ts                 the agent's variants and component text
//   agents/<agent>/agent/{instructions,skills,hooks}/harness.ts
//   agents/<agent>/agent/subagents/<subagent>/   one folder per subagent the agent may get
// The component files themselves are never copied: the generated modules
// import them from harness/ with ?raw, so each is kept once.
//
// node scripts/prepare-harness.mjs          write
// node scripts/prepare-harness.mjs --check  fail if anything written is out of date
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { fingerprintInput, HARNESS_HEADER, parseSubagent, resolveHarness, skillDescription, STEP_CORE, subagentTools, validateRegistry } from "../lib/harness.mjs";
import { ALL_STEPS } from "../lib/phases.mjs";
import { WORKFLOW_DEFINITIONS } from "../lib/workflows.mjs";

const ROOT = resolve(import.meta.dirname, "..");

function filesUnder(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...filesUnder(path));
    else out.push(path);
  }
  return out;
}

async function importDefault(path) {
  return (await import(`${pathToFileURL(path).href}?t=${statSync(path).mtimeMs}`)).default;
}

// harness/ as data: component names with what the resolver checks, plus the
// bindings, profiles, model aliases and organisation layers.
export async function loadRegistry(root = ROOT) {
  const base = join(root, "harness");
  const md = (dir) => (existsSync(join(base, dir)) ? readdirSync(join(base, dir)).filter((name) => name.endsWith(".md")).sort() : []);
  const instructions = {};
  for (const file of md("instructions")) instructions[file.slice(0, -3)] = { path: `harness/instructions/${file}` };
  const skills = {};
  for (const name of readdirSync(join(base, "skills")).sort()) {
    const dir = join(base, "skills", name);
    if (!existsSync(join(dir, "SKILL.md"))) continue;
    const source = readFileSync(join(dir, "SKILL.md"), "utf8");
    const files = filesUnder(dir).map((path) => relative(dir, path).split("\\").join("/")).filter((path) => path !== "SKILL.md");
    skills[name] = { path: `harness/skills/${name}/SKILL.md`, description: skillDescription(source), files };
  }
  const subagents = {};
  for (const file of md("subagents")) {
    const name = file.slice(0, -3);
    subagents[name] = { path: `harness/subagents/${file}`, ...parseSubagent(name, readFileSync(join(base, "subagents", file), "utf8")) };
  }
  const organizations = {};
  if (existsSync(join(base, "organizations"))) {
    for (const file of readdirSync(join(base, "organizations")).filter((name) => name.endsWith(".mjs")).sort()) organizations[file.slice(0, -4)] = await importDefault(join(base, "organizations", file));
  }
  return {
    instructions,
    skills,
    subagents,
    profiles: await importDefault(join(base, "profiles.mjs")),
    bindings: await importDefault(join(base, "bindings.mjs")),
    models: await importDefault(join(base, "models.mjs")),
    routines: existsSync(join(base, "routines.mjs")) ? await importDefault(join(base, "routines.mjs")) : {},
    organizations,
  };
}

// The text of every component a variant uses, by a stable key: the core,
// each instruction fragment, each subagent definition, and every file of
// every skill the step or one of its subagents loads.
export function variantTexts(root, agent, variant, registry) {
  const read = (path) => readFileSync(join(root, path), "utf8");
  const texts = { core: variant.core === STEP_CORE ? read(join("agents", agent, "agent", "core.md")) : read(registry.instructions[variant.core].path) };
  for (const name of variant.instructions) texts[`instructions/${name}`] = read(registry.instructions[name].path);
  const skills = new Set(variant.skills);
  for (const name of variant.subagents) {
    texts[`subagents/${name}`] = read(registry.subagents[name].path);
    for (const skill of registry.subagents[name].skills) skills.add(skill);
  }
  for (const name of skills) {
    texts[`skills/${name}/SKILL.md`] = read(registry.skills[name].path);
    for (const file of registry.skills[name].files) texts[`skills/${name}/${file}`] = read(join("harness", "skills", name, file));
  }
  return texts;
}

// The variant's fingerprint (lib/harness.mjs fingerprintInput): equal for
// two runs exactly when they ran the same team with the same texts.
export function variantFingerprint(root, agent, variant, registry) {
  return `sha256:${createHash("sha256").update(fingerprintInput(variant, variantTexts(root, agent, variant, registry))).digest("hex").slice(0, 16)}`;
}

// Every agent folder and the step it serves: the phase whose agent it is,
// else a step named after the agent (reviewer, change-control).
export function agentSteps(root = ROOT) {
  return readdirSync(join(root, "agents"))
    .filter((agent) => existsSync(join(root, "agents", agent, "agent", "agent.ts")))
    .sort()
    .map((agent) => ({ agent, step: ALL_STEPS.find((step) => step.agent === agent)?.id ?? agent }));
}

const ident = (prefix, name) => `${prefix}_${name.replace(/[^A-Za-z0-9]/g, "_")}`;
const up = (from, to) => {
  const path = relative(dirname(from), to).split("\\").join("/");
  return path.startsWith(".") ? path : `./${path}`;
};
const json = (value) => JSON.stringify(value, null, 2);

function agentModule(root, agent, step, resolved, registry) {
  const file = join(root, "generated", "harness", `${agent}.ts`);
  const used = (kind) => [...new Set(resolved.variants.flatMap((variant) => (kind === "instructions" ? [variant.core, ...variant.instructions] : variant[kind])).filter((name) => name !== "@step"))].sort();
  const lines = [HARNESS_HEADER, `import type { AgentHarness } from "${up(file, join(root, "lib", "harness-runtime.js"))}";`, `import core from "${up(file, join(root, "agents", agent, "agent", "core.md"))}?raw";`];
  const instructions = [];
  for (const name of used("instructions")) {
    lines.push(`import ${ident("instruction", name)} from "${up(file, join(root, registry.instructions[name].path))}?raw";`);
    instructions.push(`    ${JSON.stringify(name)}: ${ident("instruction", name)},`);
  }
  const skills = [];
  for (const name of used("skills")) {
    lines.push(`import ${ident("skill", name)} from "${up(file, join(root, registry.skills[name].path))}?raw";`);
    const files = registry.skills[name].files.map((path) => {
      const id = ident(`skill_${name}`, path);
      lines.push(`import ${id} from "${up(file, join(root, "harness", "skills", name, path))}?raw";`);
      return `${JSON.stringify(path)}: ${id}`;
    });
    skills.push(`    ${JSON.stringify(name)}: { source: ${ident("skill", name)}, files: {${files.length ? ` ${files.join(", ")} ` : ""}} },`);
  }
  const subagents = [];
  for (const name of used("subagents")) {
    lines.push(`import ${ident("subagent", name)} from "${up(file, join(root, registry.subagents[name].path))}?raw";`);
    subagents.push(`    ${JSON.stringify(name)}: ${ident("subagent", name)},`);
  }
  const indent = (text) => text.split("\n").join("\n  ");
  lines.push(
    "",
    "export const HARNESS: AgentHarness = {",
    `  agent: ${JSON.stringify(agent)},`,
    `  step: ${JSON.stringify(step)},`,
    "  core,",
    `  instructions: {${instructions.length ? `\n${instructions.join("\n")}\n  ` : ""}},`,
    `  skills: {${skills.length ? `\n${skills.join("\n")}\n  ` : ""}},`,
    `  subagents: {${subagents.length ? `\n${subagents.join("\n")}\n  ` : ""}},`,
    `  variants: ${indent(json(resolved.variants))},`,
    `  table: ${indent(json(resolved.table))},`,
    "};",
    "",
  );
  return { path: file, content: lines.join("\n") };
}

function rootDefinitions(root, agent) {
  const base = join(root, "agents", agent, "agent");
  const harnessModule = join(root, "generated", "harness", `${agent}.js`);
  const runtime = join(root, "lib", "harness-runtime.js");
  const definition = (dir, fn, note) => {
    const path = join(base, dir, "harness.ts");
    return { path, content: [HARNESS_HEADER, note, `import { ${fn} } from "${up(path, runtime)}";`, `import { HARNESS } from "${up(path, harnessModule)}";`, "", `export default ${fn}(HARNESS);`, ""].join("\n") };
  };
  return [
    definition("instructions", "harnessInstructions", "// The step's core instructions and the instruction fragments its harness binds."),
    definition("skills", "harnessSkills", "// The skills the step's harness binds, for the project's workflow and organisation."),
    definition("hooks", "harnessHook", "// Finds the project's workflow and organisation before the session's first model call."),
  ];
}

function subagentFolder(root, agent, name, registry) {
  const subagent = registry.subagents[name];
  const base = join(root, "agents", agent, "agent", "subagents", name);
  const at = (path) => join(base, path);
  const files = [];
  files.push({
    path: at("agent.ts"),
    content: [HARNESS_HEADER, `// ${name}: offered only while the step's harness lists it (harness/subagents/${name}.md).`, `import { harnessSubagent } from "${up(at("agent.ts"), join(root, "lib", "harness-runtime.js"))}";`, `import { HARNESS } from "${up(at("agent.ts"), join(root, "generated", "harness", `${agent}.js`))}";`, "", `export default harnessSubagent(HARNESS, ${JSON.stringify(name)});`, ""].join("\n"),
  });
  // No skills/ folder: Eve refuses a subagent on its lead's sandbox that has
  // one, so the skills it lists are appended to its instructions (withSkillTexts).
  const instructionsPath = at("instructions.ts");
  const skillImports = subagent.skills.map((skill) => `import ${ident("skill", skill)} from "${up(instructionsPath, join(root, registry.skills[skill].path))}?raw";`);
  const skillTexts = subagent.skills.map((skill) => `${JSON.stringify(skill)}: ${ident("skill", skill)}`).join(", ");
  files.push({
    path: instructionsPath,
    content: [
      HARNESS_HEADER,
      `import { defineInstructions } from "eve/instructions";`,
      `import { ${subagent.skills.length ? "splitFrontMatter, withSkillTexts" : "splitFrontMatter"} } from "${up(instructionsPath, join(root, "lib", "harness.mjs"))}";`,
      `import source from "${up(instructionsPath, join(root, subagent.path))}?raw";`,
      ...skillImports,
      "",
      subagent.skills.length
        ? `// The skills ${name} lists come as text in its instructions: Eve refuses skills on a subagent that shares its lead's sandbox.\nexport default defineInstructions({ content: withSkillTexts(splitFrontMatter(source).body, { ${skillTexts} }) });`
        : "export default defineInstructions({ content: splitFrontMatter(source).body });",
      "",
    ].join("\n"),
  });
  const tools = subagentTools(subagent);
  for (const tool of tools.disabled) files.push({ path: at(`tools/${tool}.ts`), content: [HARNESS_HEADER, `// Not in ${name}'s tools: ${subagent.tools.join(", ") || "none"}.`, `import { disableTool } from "eve/tools";`, "", "export default disableTool();", ""].join("\n") });
  for (const tool of tools.optIn) files.push({ path: at(`tools/${tool}.ts`), content: [HARNESS_HEADER, `export { default } from "eve/tools/${tool}";`, ""].join("\n") });
  files.push({
    path: at("sandbox/sandbox.ts"),
    content: [HARNESS_HEADER, "// The subagent works in its lead's workspace: what one writes, the other reads.", `import { defineParentSandbox } from "eve/sandbox";`, "", "export default defineParentSandbox();", ""].join("\n"),
  });
  return files;
}

// Everything prepare:harness writes, without writing it.
export async function planHarness(root = ROOT) {
  const registry = await loadRegistry(root);
  const steps = agentSteps(root);
  const known = { steps: [...new Set([...ALL_STEPS.map((step) => step.id), ...steps.map((entry) => entry.step)])], workflows: Object.keys(WORKFLOW_DEFINITIONS) };
  const errors = validateRegistry(registry, known);
  if (errors.length) throw new Error(`harness/ has ${errors.length} problem(s):\n- ${errors.join("\n- ")}`);
  const workflows = [null, ...known.workflows];
  const organizations = [null, ...Object.keys(registry.organizations)];
  const files = [];
  const summary = {};
  const keep = new Set();
  for (const { agent, step } of steps) {
    const variants = [];
    const indexOf = (variant) => {
      const key = json(variant);
      let index = variants.findIndex((entry) => json(entry) === key);
      if (index < 0) index = variants.push(variant) - 1;
      return index;
    };
    const table = {};
    const fingerprinted = (variant) => ({ ...variant, fingerprint: variantFingerprint(root, agent, variant, registry) });
    for (const organization of organizations) {
      const row = {};
      for (const workflow of workflows) row[workflow ?? "*"] = indexOf(fingerprinted(resolveHarness(registry, { step, workflow, organization })));
      const compact = { "*": row["*"] };
      for (const [workflow, index] of Object.entries(row)) if (workflow !== "*" && index !== row["*"]) compact[workflow] = index;
      const platformRow = table["*"];
      if (organization && json(compact) === json(platformRow)) continue;
      table[organization ?? "*"] = compact;
    }
    const resolved = { variants, table };
    summary[agent] = { step, ...resolved };
    files.push(agentModule(root, agent, step, resolved, registry), ...rootDefinitions(root, agent));
    for (const name of [...new Set(variants.flatMap((variant) => variant.subagents))].sort()) {
      keep.add(join(root, "agents", agent, "agent", "subagents", name));
      files.push(...subagentFolder(root, agent, name, registry));
    }
  }
  files.push({ path: join(root, "harness", "resolved.json"), content: `${json({ note: "Generated by pnpm prepare:harness. Each step's harness per workflow and organisation: table[organisation][workflow] is the index of its variant (\"*\": any other).", steps: summary })}\n` });
  // Generated subagent folders the harness no longer gives an agent.
  const stale = [];
  for (const { agent } of steps) {
    const dir = join(root, "agents", agent, "agent", "subagents");
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const definition = join(path, "agent.ts");
      if (!keep.has(path) && existsSync(definition) && readFileSync(definition, "utf8").startsWith(HARNESS_HEADER)) stale.push(path);
    }
  }
  return { files, stale, summary, subagentDirs: [...keep].sort() };
}

// Files out of date, missing, or stale, as paths relative to root.
export async function harnessDrift(root = ROOT) {
  const { files, stale, subagentDirs } = await planHarness(root);
  const drift = files.filter((file) => !existsSync(file.path) || readFileSync(file.path, "utf8") !== file.content).map((file) => relative(root, file.path));
  // A generated subagent folder holds only what is written for it.
  const expected = new Set(files.map((file) => file.path));
  for (const dir of subagentDirs) {
    if (!existsSync(dir)) continue;
    for (const path of filesUnder(dir)) if (!expected.has(path)) drift.push(relative(root, path));
  }
  return [...drift, ...stale.map((path) => relative(root, path))];
}

async function main() {
  const check = process.argv.includes("--check");
  if (check) {
    const drift = await harnessDrift(ROOT);
    if (drift.length) {
      console.error(`The harness files are out of date. Run pnpm prepare:harness and commit the result:\n- ${drift.join("\n- ")}`);
      process.exit(1);
    }
    console.log("harness: up to date");
    return;
  }
  const { files, stale, summary, subagentDirs } = await planHarness(ROOT);
  for (const path of stale) rmSync(path, { recursive: true, force: true });
  // A generated subagent folder is rewritten whole, so a tool or skill that
  // was dropped does not linger.
  const expected = new Set(files.map((file) => file.path));
  for (const dir of subagentDirs) if (existsSync(dir)) for (const path of filesUnder(dir)) if (!expected.has(path)) rmSync(path, { force: true });
  let written = 0;
  for (const file of files) {
    if (existsSync(file.path) && readFileSync(file.path, "utf8") === file.content) continue;
    mkdirSync(dirname(file.path), { recursive: true });
    writeFileSync(file.path, file.content);
    written += 1;
  }
  const variants = Object.values(summary).reduce((sum, entry) => sum + entry.variants.length, 0);
  console.log(`harness: ${Object.keys(summary).length} agents, ${variants} variants, ${written} file(s) written, ${stale.length} stale subagent folder(s) removed`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
