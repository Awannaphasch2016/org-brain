// CD-028 (2026-12-01): agents run, test, and verify the application in their
// sandbox. Every sandbox opens with no network; an install tool opens only the
// registries of the project's stack, for that one command, then closes them.
// F-037: the second run chose a stack the build could not install.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { assertInstallCommand, assertTestCommand, isInstallCommand } from "../lib/implementation.mjs";
import { BUILD_INSTALL_COMMAND, BUILD_NETWORK, BUILD_TEST_COMMAND, NPM_REGISTRY, PROJECT_CODE_SANDBOXES, addedPackages, buildRunCommands, installNetworkPolicy, projectInstallNetwork, sandboxCommand, technologyErrors, withPackageNetwork } from "../lib/run-config.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

async function sandboxFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "workspace" || entry.name === "node_modules") continue;
      out.push(...(await sandboxFiles(path)));
    } else if (entry.name === "sandbox.ts" && /[/\\]sandbox$/.test(dir)) {
      out.push(relative(root, path).split("\\").join("/"));
    }
  }
  return out;
}

test("every sandbox opens with no network", async () => {
  assert.equal(BUILD_NETWORK, "deny-all");
  assert.equal(NPM_REGISTRY, "registry.npmjs.org");
  const files = await sandboxFiles(join(root, "agents"));
  for (const path of PROJECT_CODE_SANDBOXES) assert.ok(files.includes(path), `${path} exists`);
  for (const path of files) {
    const text = await readFile(join(root, path), "utf8");
    assert.doesNotMatch(text, /allow-all|allow:|subnets|NPM_REGISTRY/, path);
    // A harness subagent works in its lead's sandbox (harness/README.md),
    // so it has the network its lead's sandbox has.
    if (/defineParentSandbox\(\)/.test(text)) {
      const lead = path.replace(/\/subagents\/[^/]+\/sandbox\/sandbox\.ts$/, "/sandbox/sandbox.ts");
      assert.notEqual(lead, path, path);
      assert.ok(files.includes(lead), `${path}: its lead's sandbox ${lead} exists`);
      continue;
    }
    assert.match(text, PROJECT_CODE_SANDBOXES.includes(path) ? /networkPolicy: CLOSED_NETWORK/ : /networkPolicy: "deny-all"/, path);
  }
});

test("an install opens only the project's registries, for that command, and closes them again", async () => {
  assert.deepEqual(installNetworkPolicy({ runtime: "node", install: "npm ci" }), { allow: { "registry.npmjs.org": [] } });
  assert.deepEqual(installNetworkPolicy({ runtime: "python", install: "pip install -r requirements.txt" }), { allow: { "pypi.org": [], "files.pythonhosted.org": [] } });
  assert.equal(installNetworkPolicy({ runtime: "node", install: "" }), null, "a stack without packages gets no network");
  assert.equal(installNetworkPolicy({ runtime: "deno", install: "deno install" }), null);
  assert.equal(projectInstallNetwork("not json"), null);

  const calls = [];
  const sandbox = { setNetworkPolicy: async (policy) => calls.push(policy) };
  const policy = projectInstallNetwork(JSON.stringify({ runtime: "node", install: "npm ci" }));
  assert.equal(await withPackageNetwork(sandbox, policy, async () => { calls.push("install"); return 0; }), 0);
  assert.deepEqual(calls, [{ allow: { "registry.npmjs.org": [] } }, "install", "deny-all"]);

  calls.length = 0;
  await assert.rejects(withPackageNetwork(sandbox, policy, async () => { throw new Error("install failed"); }), /install failed/);
  assert.deepEqual(calls, [{ allow: { "registry.npmjs.org": [] } }, "deny-all"], "closed again after a failure");
  await assert.rejects(withPackageNetwork(sandbox, null, async () => 0), /installs no packages/);
  await assert.rejects(withPackageNetwork({}, policy, async () => 0), /cannot change its network policy/);
});

test("an agent installs the project's packages or named registry packages, nothing else", () => {
  for (const command of ["npm ci", "npm install", "pnpm install", "pnpm install --frozen-lockfile", "pnpm install --offline", "npm install zod", "npm install -D @types/node@24", "pnpm add zod@^3.23.8 date-fns", "pnpm add --save-dev vitest"]) {
    assert.ok(isInstallCommand(command), command);
    assert.equal(assertInstallCommand(command), command);
  }
  for (const command of ["npm install https://example.com/x.tgz", "npm install git+https://github.com/a/b", "npm install ../local", "npm ci && curl https://example.com", "npm ci; git push", "pnpm install --registry https://example.com", "yarn add zod", "npm install zod; rm -rf /", ""]) {
    assert.throws(() => assertInstallCommand(command), /install command is not allowlisted/, command);
  }
  // The project check (ci.json) installs only from the committed lockfile.
  for (const command of ["pnpm install --frozen-lockfile", "npm ci"]) assert.match(command, BUILD_INSTALL_COMMAND);
  assert.doesNotMatch("npm install", BUILD_INSTALL_COMMAND);
});

test("the build runs the decided test command and refuses anything else", () => {
  for (const command of ["node --test", "node --test tests/unit", "pnpm test", "npm test"]) {
    assert.equal(assertTestCommand(command), command);
    assert.match(command, BUILD_TEST_COMMAND);
  }
  // A test file is named after what it tests: a refused word in its path is only a name (live 2026-12-16).
  for (const path of ["tests/system/deploy-migration.test.mjs", "projects/demo/tests/system/vercel-preview.test.mjs", "tests/system/ssh-keys.test.mjs", "tests/system/curl-headers.test.mjs"]) {
    assert.equal(assertTestCommand(`node --test ${path}`), `node --test ${path}`);
  }
  for (const command of ["node --test a b", "node --test a;curl x", "node --test $(curl x)", "node --test --import ./x.mjs", "node --test a && vercel deploy", "pnpm run deploy", "npm test && git push", "vercel deploy", "curl https://example.com", "npx next build", "pnpm exec vitest", "node --test; rm -rf /"]) {
    assert.throws(() => assertTestCommand(command), /test command is not allowlisted/, command);
  }
});

test("ci.json decides the build's commands; the first build creates the lockfile", () => {
  const npm = JSON.stringify({ runtime: "node", install: "npm ci", test: "npm test" });
  assert.deepEqual(buildRunCommands(""), { ok: true, install: "", test: "node --test", createsLockfile: false, network: null });
  assert.deepEqual(buildRunCommands(npm), { ok: true, install: "npm ci", test: "npm test", createsLockfile: false, network: { allow: { "registry.npmjs.org": [] } } });
  assert.deepEqual(buildRunCommands(npm, { hasLockfile: false }), { ok: true, install: "npm install", test: "npm test", createsLockfile: true, network: { allow: { "registry.npmjs.org": [] } } });
  assert.equal(buildRunCommands(JSON.stringify({ install: "pnpm install --frozen-lockfile", test: "pnpm test" }), { hasLockfile: false }).install, "pnpm install");
  assert.match(buildRunCommands(JSON.stringify({ install: "npm install", test: "npm test" })).error, /not a frozen-lockfile install/);
  assert.match(buildRunCommands(JSON.stringify({ install: "", test: "vitest" })).error, /not a command the build runs/);
  assert.match(buildRunCommands("{").error, /not JSON/);
});

test("the build card lists every package the build added or changed", () => {
  const base = JSON.stringify({ dependencies: { next: "15.1.0", pg: "8.13.1" } });
  const head = JSON.stringify({ dependencies: { next: "15.1.0", pg: "8.13.3", zod: "^3.23.8" }, devDependencies: { "@types/pg": "8.11.10" } });
  assert.deepEqual(addedPackages(base, head), ["@types/pg@8.11.10", "pg@8.13.3", "zod@^3.23.8"]);
  assert.deepEqual(addedPackages(null, base), ["next@15.1.0", "pg@8.13.1"]);
  assert.deepEqual(addedPackages(base, base), []);
});

test("an architecture choosing Next.js and Neon with a frozen install passes the technology check", () => {
  const rows = {
    Runtime: "Node.js 24",
    Framework: "Next.js (App Router)",
    Storage: "Neon (managed Postgres), one database per environment",
    "Production sign-in": "email and password",
    "UAT hosting": "Vercel preview deployment behind Deployment Protection",
    "UAT sign-in": "named demo identities",
    "Release hosting": "Vercel production deployment",
    "Install command": "pnpm install --frozen-lockfile",
    "Build command": "pnpm build",
    "Start command": "pnpm start",
    "Test command": "pnpm test",
  };
  const table = ["### Technology decisions", "", "| Decision | Choice | Decided by |", "| --- | --- | --- |", ...Object.entries(rows).map(([decision, choice]) => `| ${decision} | ${choice} | U0CFRUV378D 2026-11-30 |`), ""].join("\n");
  assert.deepEqual(technologyErrors(table), []);
  assert.match(technologyErrors(table.replace("pnpm install --frozen-lockfile", "pnpm install")).join("\n"), /installs only from the lockfile the build commits/);
});

// lunch-poll-runner-1 (2026-12-11, OI-026 and OI-029): the sandbox image has
// no pnpm, so a pnpm command puts it there first when it is missing.
test("a pnpm command brings pnpm into the sandbox first; other commands run unchanged", () => {
  for (const command of ["node --test", "npm ci", "npm test", "node --test tests/system/a.test.mjs"]) assert.equal(sandboxCommand(command), command);
  for (const command of ["pnpm install --frozen-lockfile", "pnpm test", "pnpm add zod"]) {
    const wrapped = sandboxCommand(command);
    assert.ok(wrapped.endsWith(`; ${command}`), wrapped);
    assert.match(wrapped, /command -v pnpm .*\|\| npm install --no-fund --no-audit --prefix "\$HOME\/\.karant-pnpm" pnpm@10/);
    assert.match(wrapped, /^export PATH="\$HOME\/\.karant-pnpm\/node_modules\/\.bin:\$PATH"; /);
  }
});
