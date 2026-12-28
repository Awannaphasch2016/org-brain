// T2 (docs/improvement-plan.md): the architecture decides the technology, and
// the project's run configuration (ci.json) follows from it. Findings F-004 and
// F-022: the first run left runtime, storage and the test command to the
// build; the second chose a stack the build could not install.
//
// This file imports nothing, so a workflow body may use it.

// Owner's decision CD-028 (2026-12-01): agents run, test, and verify the
// application in their sandbox before the pull request. Every sandbox opens
// with no network. A package the project needs is installed only through the
// platform's tools, which open the registries of the project's stack for that
// one install command and close the network again (withPackageNetwork). The
// registries come from the stack the approved architecture decided; a stack
// without packages gets none. A test keeps each sandbox file closed.
export const CLOSED_NETWORK = "deny-all";
export const BUILD_NETWORK = CLOSED_NETWORK;
export const PACKAGE_REGISTRIES = Object.freeze({
  node: Object.freeze(["registry.npmjs.org"]),
  python: Object.freeze(["pypi.org", "files.pythonhosted.org"]),
});
export const NPM_REGISTRY = PACKAGE_REGISTRIES.node[0];
export const PROJECT_CODE_SANDBOXES = Object.freeze([
  "agents/implementation/agent/sandbox/sandbox.ts",
  "agents/implementation/agent/subagents/build-reviewer/sandbox/sandbox.ts",
  "agents/tester/agent/sandbox/sandbox.ts",
  "agents/acceptance/agent/sandbox/sandbox.ts",
  "agents/reviewer/agent/sandbox/sandbox.ts",
  "agents/release/agent/sandbox/sandbox.ts",
]);

// The network an install may use for a project: its stack's registries, or
// null when the project installs nothing or its runtime has no known registry.
export function installNetworkPolicy(config) {
  if (!String(config?.install ?? "").trim()) return null;
  const hosts = PACKAGE_REGISTRIES[String(config?.runtime ?? "node")] ?? [];
  if (hosts.length === 0) return null;
  return { allow: Object.fromEntries(hosts.map((host) => [host, []])) };
}

// installNetworkPolicy for a project's ci.json text.
export function projectInstallNetwork(ciJsonText) {
  try {
    return installNetworkPolicy(JSON.parse(String(ciJsonText ?? "")));
  } catch {
    return null;
  }
}

// The sandbox image has Node and npm but no pnpm (lunch-poll-runner-1,
// 2026-12-11: the Testing and UAT steps' installs failed with "pnpm: command
// not found", open items OI-026 and OI-029). A pnpm command first puts pnpm in
// the sandbox, from the npm registry the install already has open, when it is
// missing. The command the agent asked for runs unchanged after it. Only
// commands the allowlist accepted come here; commands run through bash -lc.
export const SANDBOX_PNPM = "pnpm@10";
const SANDBOX_PNPM_HOME = "$HOME/.karant-pnpm";
export function sandboxCommand(command) {
  const text = String(command ?? "");
  if (!/^pnpm\s/.test(text)) return text;
  return [
    `export PATH="${SANDBOX_PNPM_HOME}/node_modules/.bin:$PATH"`,
    `{ command -v pnpm >/dev/null 2>&1 || npm install --no-fund --no-audit --prefix "${SANDBOX_PNPM_HOME}" ${SANDBOX_PNPM} >&2 || { echo "pnpm is not in this sandbox and could not be installed" >&2; exit 127; }; }`,
    text,
  ].join("; ");
}

// Runs one install with the project's registries open, and closes the
// network again whatever happens.
export async function withPackageNetwork(sandbox, policy, run) {
  if (!policy) throw new Error("this project installs no packages: its architecture has no install command, or its runtime has no package registry");
  if (typeof sandbox?.setNetworkPolicy !== "function") throw new Error("this sandbox cannot change its network policy");
  await sandbox.setNetworkPolicy(policy);
  try {
    return await run();
  } finally {
    await sandbox.setNetworkPolicy(CLOSED_NETWORK);
  }
}

// What the project check on GitHub (ci.json) runs: a frozen-lockfile install,
// so CI installs exactly what the agent installed and tested.
export const BUILD_INSTALL_COMMAND = /^(?:pnpm install --frozen-lockfile|npm ci)$/;

// What an agent may run through the install tools: the project's install
// (frozen, or creating the lockfile when there is none yet), or adding named
// packages from the registry. No URLs, git, or local paths, and no < or > in a
// version range: the command runs through bash, which reads them as redirects.
const PACKAGE = String.raw`(?:@[a-z0-9][\w.~-]*\/)?[a-z0-9][\w.~-]*(?:@[\w.^~=*-]+)?`;
export const AGENT_INSTALL_COMMAND = new RegExp(
  String.raw`^(?:pnpm install(?: --frozen-lockfile| --offline)?|npm ci|npm install|(?:npm install|pnpm add)(?: (?:-D|--save-dev))?(?: ${PACKAGE})+)$`,
);

// The packages a project declares (dependencies and devDependencies).
export function declaredPackages(packageJsonText) {
  try {
    const json = JSON.parse(String(packageJsonText ?? ""));
    return { ...(json?.dependencies ?? {}), ...(json?.devDependencies ?? {}) };
  } catch {
    return {};
  }
}

// Packages the head declares that the base did not, or declares at another
// version: what the build card lists so the person sees every package added.
export function addedPackages(basePackageJson, headPackageJson) {
  const base = declaredPackages(basePackageJson);
  return Object.entries(declaredPackages(headPackageJson))
    .filter(([name, version]) => base[name] !== version)
    .map(([name, version]) => `${name}@${version}`)
    .sort();
}

// The same pattern as ALLOWED_TEST in lib/implementation.mjs (a test keeps them equal).
export const BUILD_TEST_COMMAND = /^(?:node --test(?: [\w./-]+)?|pnpm test|npm test)$/;

// The install and test commands of a project's ci.json. A project without
// ci.json runs "node --test" and installs nothing. Without a lockfile yet, the
// frozen install becomes the install that creates it (the first build).
export function buildRunCommands(ciJsonText, { hasLockfile = true } = {}) {
  let config = {};
  if (String(ciJsonText ?? "").trim()) {
    try {
      config = JSON.parse(String(ciJsonText));
    } catch {
      return { ok: false, error: "ci.json is not JSON" };
    }
  }
  let install = String(config?.install ?? "").trim();
  const test = String(config?.test ?? "").trim() || "node --test";
  if (install && !BUILD_INSTALL_COMMAND.test(install)) {
    return { ok: false, error: `ci.json install "${install}" is not a frozen-lockfile install: use "pnpm install --frozen-lockfile" or "npm ci"` };
  }
  if (!BUILD_TEST_COMMAND.test(test)) {
    return { ok: false, error: `ci.json test "${test}" is not a command the build runs: use "node --test", "pnpm test", or "npm test"` };
  }
  const createsLockfile = Boolean(install) && !hasLockfile;
  if (createsLockfile) install = install.startsWith("pnpm") ? "pnpm install" : "npm install";
  return { ok: true, install, test, createsLockfile, network: installNetworkPolicy({ ...config, install }) };
}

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

// A choice that is only question marks or dashes is an empty cell, so it is deferred too.
const DEFERRED = /^(?:tbd|tba|to be (?:decided|agreed|confirmed|determined)|deferred|pending|open|unknown|undecided)\b|^(?:\?+|-+)(?:\b|$)|(?:decide|decided|chosen|choose|left)\s+(?:later|(?:at|in|during|by|to)\s+(?:the\s+)?(?:build|implementation|planning))/i;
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

export function technologyErrors(architecture) {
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
  // The build runs tests through an allowlist (lib/implementation.mjs).
  if (test?.choice && !DEFERRED.test(test.choice) && !isNone(test.choice) && !BUILD_TEST_COMMAND.test(plain(test.choice))) {
    errors.push(`Test command is "${test.choice}", but the build runs only "node --test" (optionally with one path), "pnpm test", or "npm test". Decide a test command the build can run.`);
  }
  // Packages are allowed (CD-028). The project check installs from the
  // lockfile the build commits; the build installs through the platform's
  // tools, with only the stack's registries open for that install.
  const install = rows.get("install command");
  const build = rows.get("build command");
  const start = rows.get("start command");
  if (install?.choice && !DEFERRED.test(install.choice) && !isNone(install.choice) && !BUILD_INSTALL_COMMAND.test(plain(install.choice))) {
    errors.push(`Install command is "${install.choice}", but the project check installs only from the lockfile the build commits: "pnpm install --frozen-lockfile" or "npm ci"`);
  }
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
