// OD-8 (2026-11-30): the sandboxes that install or run a project's code reach
// the npm registry and nothing else; every other sandbox stays closed. The
// build installs only from a lockfile and runs only the allowlisted test
// commands. F-037: the second run chose a stack the build could not install.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { assertInstallCommand, assertTestCommand } from "../lib/implementation.mjs";
import { BUILD_INSTALL_COMMAND, BUILD_NETWORK, BUILD_TEST_COMMAND, NPM_REGISTRY, PROJECT_CODE_SANDBOXES, buildRunCommands, technologyErrors } from "../lib/run-config.mjs";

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

test("only the sandboxes that install or run project code reach the npm registry, and nothing else", async () => {
  assert.deepEqual(BUILD_NETWORK, { allow: { [NPM_REGISTRY]: [] } });
  assert.equal(NPM_REGISTRY, "registry.npmjs.org");
  const files = await sandboxFiles(join(root, "agents"));
  for (const path of PROJECT_CODE_SANDBOXES) assert.ok(files.includes(path), `${path} exists`);
  assert.ok(files.length > PROJECT_CODE_SANDBOXES.length);
  for (const path of files) {
    const text = await readFile(join(root, path), "utf8");
    const policies = [...text.matchAll(/networkPolicy:\s*([^)]*?)\s*\}\)\);?$/gm)];
    if (PROJECT_CODE_SANDBOXES.includes(path)) {
      assert.match(text, /networkPolicy: \{ allow: \{ \[NPM_REGISTRY\]: \[\] \} \}/, path);
      assert.match(text, /import \{ NPM_REGISTRY \} from "(?:\.\.\/)+lib\/run-config\.mjs";/, path);
      assert.doesNotMatch(text, /allow-all|subnets|\*\./, path);
    } else {
      assert.match(text, /networkPolicy: "deny-all"/, path);
      assert.doesNotMatch(text, /NPM_REGISTRY|allow:/, path);
    }
    assert.ok(policies.length <= 1, path);
  }
});

test("the build installs only from a lockfile", () => {
  for (const command of ["pnpm install --frozen-lockfile", "npm ci"]) {
    assert.equal(assertInstallCommand(command), command);
    assert.match(command, BUILD_INSTALL_COMMAND);
  }
  for (const command of ["npm install", "pnpm install", "pnpm add next", "npm ci && curl https://example.com", "npm ci; git push", "pnpm install --frozen-lockfile --registry https://example.com", "yarn install", ""]) {
    assert.throws(() => assertInstallCommand(command), /install command is not allowlisted/, command);
  }
});

test("the build runs the decided test command and refuses anything else", () => {
  for (const command of ["node --test", "node --test tests/unit", "pnpm test", "npm test"]) {
    assert.equal(assertTestCommand(command), command);
    assert.match(command, BUILD_TEST_COMMAND);
  }
  for (const command of ["pnpm run deploy", "npm test && git push", "vercel deploy", "curl https://example.com", "npx next build", "pnpm exec vitest", "node --test; rm -rf /"]) {
    assert.throws(() => assertTestCommand(command), /test command is not allowlisted/, command);
  }
});

test("ci.json decides the build's commands, within the allowlist", () => {
  assert.deepEqual(buildRunCommands(""), { ok: true, install: "", test: "node --test" });
  assert.deepEqual(buildRunCommands(JSON.stringify({ install: "pnpm install --frozen-lockfile", test: "pnpm test" })), { ok: true, install: "pnpm install --frozen-lockfile", test: "pnpm test" });
  assert.match(buildRunCommands(JSON.stringify({ install: "npm install", test: "npm test" })).error, /not a frozen-lockfile install/);
  assert.match(buildRunCommands(JSON.stringify({ install: "", test: "vitest" })).error, /not a command the build runs/);
  assert.match(buildRunCommands("{").error, /not JSON/);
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
  assert.match(technologyErrors(table.replace("pnpm install --frozen-lockfile", "pnpm install")).join("\n"), /installs only from a lockfile/);
});
