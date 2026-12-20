// ISS-001: the skeleton and the deployment configuration.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const json = (name) => JSON.parse(readFileSync(new URL(`../${name}`, import.meta.url), "utf8"));

test("package.json: ES modules, Node 24, start and test scripts, no dependencies", () => {
  const pkg = json("package.json");
  assert.equal(pkg.type, "module");
  assert.equal(pkg.engines.node, "24.x");
  assert.equal(pkg.scripts.start, "node server.mjs");
  assert.equal(pkg.scripts.test, "node --test");
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
});

test("vercel.json: every path to the function, in Singapore, no build or install step", () => {
  const config = json("vercel.json");
  assert.deepEqual(config.rewrites, [{ source: "/(.*)", destination: "/api/index" }]);
  assert.deepEqual(config.regions, ["sin1"]);
  assert.equal(config.buildCommand, undefined);
  assert.equal(config.installCommand, undefined);
});
