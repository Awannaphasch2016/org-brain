// T2 (docs/improvement-plan.md): the architecture decides the technology, and
// the project's run configuration (ci.json) follows from it. Findings F-004 and
// F-022: the first run left runtime, storage and the test command to the
// build; the second chose a stack the build could not install.
//
// This file imports nothing, so a workflow body may use it.

// The build sandbox opens with networkPolicy "deny-all"
// (agents/implementation/agent/sandbox/sandbox.ts; a test keeps the two in
// step): it runs unit tests that need no packages. The product itself is
// installed, built, and verified by the project check on GitHub.
export const BUILD_NETWORK = "deny-all";

// The same pattern as ALLOWED_TEST in lib/implementation.mjs (a test keeps them equal).
export const BUILD_TEST_COMMAND = /^node --test(?: [\w./-]+)?$/;

export const TECHNOLOGY_DECISIONS = Object.freeze([
  { key: "runtime", label: "Runtime", hint: "the language runtime and its version, for example Node.js 24" },
  { key: "framework", label: "Framework", hint: "the application framework, or none" },
  { key: "storage", label: "Storage", hint: "where the product keeps its data in UAT and in production" },
  { key: "production sign-in", label: "Production sign-in", hint: "how real users sign in, or none when the product has no sign-in" },
  { key: "uat hosting", label: "UAT hosting", hint: "where the UAT environment runs" },
  { key: "uat sign-in", label: "UAT sign-in", hint: "how people sign in on the UAT link" },
  { key: "release hosting", label: "Release hosting", hint: "where production runs" },
  { key: "install command", label: "Install command", hint: "the command that installs the project's packages, or none" },
  { key: "build command", label: "Build command", hint: "the command that builds the product for a deployment, or none" },
  { key: "start command", label: "Start command", hint: "the command that starts the product so a browser can open it, or none when it is not a web application" },
  { key: "test command", label: "Test command", hint: "the command that runs the project's unit tests; the build sandbox can run node --test" },
]);

const DEFERRED = /^(?:tbd|tba|to be (?:decided|agreed|confirmed|determined)|deferred|pending|open|unknown|undecided|\?+|-+)\b|(?:decide|decided|chosen|choose|left)\s+(?:later|(?:at|in|during|by|to)\s+(?:the\s+)?(?:build|implementation|planning))/i;
const DECIDED_BY = /\bU[A-Z0-9]{6,}\b.*\b\d{4}-\d{2}-\d{2}\b/;

function cells(line) {
  return line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
}

function plain(text) {
  return String(text ?? "").replace(/[`*_]/g, "").trim();
}

// Rows of the "Technology decisions" table: Decision | Choice | Decided by.
export function technologyDecisions(architecture) {
  const lines = String(architecture ?? "").split("\n");
  const start = lines.findIndex((line) => /^#{2,4}\s+Technology decisions\s*$/i.test(line.trim()));
  if (start < 0) return null;
  const rows = new Map();
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,4}\s/.test(line)) break;
    if (!line.trim().startsWith("|")) continue;
    const [decision, choice, decidedBy] = cells(line).map(plain);
    if (!decision || /^-+$/.test(decision.replace(/[\s:]/g, "")) || /^decision$/i.test(decision)) continue;
    rows.set(decision.toLowerCase(), { decision, choice: choice ?? "", decidedBy: decidedBy ?? "" });
  }
  return rows;
}

export function isNone(choice) {
  return /^none\b/i.test(plain(choice));
}

export function parseRuntime(choice) {
  const text = plain(choice);
  const node = text.match(/\bnode(?:\.?js)?\s*v?(\d+)(?:\.[\dx.]+)?/i);
  if (node) return { runtime: "node", version: node[1] };
  const python = text.match(/\bpython\s*v?(\d+(?:\.\d+)?)/i);
  if (python) return { runtime: "python", version: python[1] };
  return null;
}

export function technologyErrors(architecture, { buildNetwork = BUILD_NETWORK } = {}) {
  const rows = technologyDecisions(architecture);
  if (rows === null) return ["Decisions and deferrals has no Technology decisions table (Decision | Choice | Decided by)"];
  const errors = [];
  for (const { key, label, hint } of TECHNOLOGY_DECISIONS) {
    const row = rows.get(key);
    if (!row) {
      errors.push(`Technology decisions is missing ${label}: ${hint}`);
      continue;
    }
    if (!row.choice || DEFERRED.test(row.choice)) errors.push(`${label} is not decided ("${row.choice || "empty"}"). The architecture gate does not pass a deferred technology decision; ask the person.`);
    if (!DECIDED_BY.test(row.decidedBy)) errors.push(`${label} does not say who decided it: give the person's Slack user id and the date`);
  }
  const runtime = rows.get("runtime");
  if (runtime?.choice && !DEFERRED.test(runtime.choice) && !parseRuntime(runtime.choice)) errors.push(`Runtime "${runtime.choice}" is not a runtime the project check can run: use Node.js or Python with a version`);
  const test = rows.get("test command");
  if (test && isNone(test.choice)) errors.push("Test command cannot be none: the build and the test phase run it");
  // The build runs tests through an allowlist (lib/implementation.mjs):
  // "node --test", optionally with one path. Anything else could not be run.
  if (test?.choice && !DEFERRED.test(test.choice) && !isNone(test.choice) && !BUILD_TEST_COMMAND.test(plain(test.choice))) {
    errors.push(`Test command is "${test.choice}", but the build can run only "node --test" (optionally with one path). Decide a test command the build can run.`);
  }
  // Packages are allowed (owner's decision, 2026-11-30). The build sandbox has
  // no network, so the unit tests it runs must need none: logic stays in plain
  // modules. Installing, building, starting, and walking the product through
  // in browsers is done by the project check on GitHub (scripts/project-verify.mjs).
  const install = rows.get("install command");
  const build = rows.get("build command");
  const start = rows.get("start command");
  if (install?.choice && !DEFERRED.test(install.choice) && !isNone(install.choice) && start && isNone(start.choice) && build && isNone(build.choice)) {
    errors.push("Install command installs packages, but there is no build or start command: say how the product is built and started, so the project check can verify it");
  }
  return errors;
}

// ci.json for .github/workflows/project-ci.yml, from the decisions.
export function ciConfigFromArchitecture(architecture) {
  const rows = technologyDecisions(architecture);
  if (rows === null) return null;
  const runtime = parseRuntime(rows.get("runtime")?.choice);
  const test = plain(rows.get("test command")?.choice);
  if (!runtime || !test || isNone(test)) return null;
  const command = (key) => {
    const value = plain(rows.get(key)?.choice);
    return !value || isNone(value) ? "" : value;
  };
  const config = { runtime: runtime.runtime, version: runtime.version, install: command("install command"), test, build: command("build command"), start: command("start command") };
  // A Postgres store is provided by the project check.
  if (/postgres/i.test(plain(rows.get("storage")?.choice))) config.services = ["postgres"];
  return config;
}

export function renderCiConfig(config) {
  return `${JSON.stringify(config, null, 2)}\n`;
}

// What differs between a project's ci.json and the architecture's decisions.
export function ciConfigMismatch(ciJsonText, architecture) {
  const expected = ciConfigFromArchitecture(architecture);
  if (expected === null) return [];
  let actual;
  try {
    actual = JSON.parse(String(ciJsonText ?? ""));
  } catch {
    return ["ci.json is missing or is not JSON; write it from the architecture's Technology decisions"];
  }
  const out = [];
  if (expected.services && !(actual?.services ?? []).includes("postgres")) out.push('ci.json services must include "postgres", because the architecture stores data in Postgres');
  for (const key of ["runtime", "version", "install", "test", "build", "start"]) {
    if (String(actual?.[key] ?? "") !== String(expected[key])) out.push(`ci.json ${key} is "${actual?.[key] ?? ""}", but the architecture decided "${expected[key]}"`);
  }
  return out;
}
