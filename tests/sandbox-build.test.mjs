// Behaviour of the Phase 5 build helpers in
// agents/implementation/agent/lib/sandbox-build.ts, against a fake sandbox:
// unreadable files, bad ci.json, failed installs, and what a commit may hold.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildFiles, readOptional, readPlan, runProjectTests } from "../agents/implementation/agent/lib/sandbox-build.ts";

function fakeSandbox({ files = {}, run = () => ({ exitCode: 0, stdout: "", stderr: "" }), network = true } = {}) {
  const calls = { run: [], policies: [] };
  const sandbox = {
    async readTextFile({ path }) {
      const value = files[path];
      if (value instanceof Error) throw value;
      return value ?? null;
    },
    async run(input) {
      calls.run.push(input);
      return run(input);
    },
  };
  if (network) sandbox.setNetworkPolicy = async (policy) => void calls.policies.push(policy);
  return { sandbox, calls };
}

test("readOptional gives an empty string for a missing file and for a read that throws", async () => {
  const { sandbox } = fakeSandbox({ files: { "a.txt": "hello", "bad.txt": new Error("EACCES") } });
  assert.equal(await readOptional(sandbox, "a.txt"), "hello");
  assert.equal(await readOptional(sandbox, "missing.txt"), "");
  assert.equal(await readOptional(sandbox, "bad.txt"), "");
});

test("runProjectTests refuses a ci.json that is not JSON and runs nothing", async () => {
  const { sandbox, calls } = fakeSandbox({ files: { "projects/p1/ci.json": "{not json" } });
  const result = await runProjectTests(sandbox, "p1");
  assert.equal(result.ok, false);
  assert.equal(result.exitCode, 1);
  assert.match(result.stderr, /not JSON/);
  assert.equal(calls.run.length, 0);
});

test("runProjectTests refuses a test command the build does not run", async () => {
  const { sandbox, calls } = fakeSandbox({ files: { "projects/p1/ci.json": JSON.stringify({ test: "curl http://x" }) } });
  const result = await runProjectTests(sandbox, "p1");
  assert.equal(result.ok, false);
  assert.match(result.stderr, /not a command the build runs/);
  assert.equal(calls.run.length, 0);
});

test("runProjectTests with no ci.json runs plain node --test inside the project folder", async () => {
  const { sandbox, calls } = fakeSandbox();
  const result = await runProjectTests(sandbox, "p1");
  assert.equal(result.ok, true);
  assert.equal(result.command, "node --test");
  assert.deepEqual(calls.run, [{ command: "node --test", workingDirectory: "projects/p1" }]);
});

test("runProjectTests reports a failing test run and keeps only the last 4000 characters of output", async () => {
  const long = "x".repeat(5000) + "END";
  const { sandbox } = fakeSandbox({ run: () => ({ exitCode: 3, stdout: long, stderr: long }) });
  const result = await runProjectTests(sandbox, "p1");
  assert.equal(result.ok, false);
  assert.equal(result.exitCode, 3);
  assert.equal(result.stdout.length, 4000);
  assert.ok(result.stdout.endsWith("END"));
  assert.equal(result.stderr.length, 4000);
});

test("runProjectTests stops after a failed install, without running the tests, and closes the network again", async () => {
  const files = {
    "projects/p1/ci.json": JSON.stringify({ install: "npm ci", test: "npm test" }),
    "projects/p1/package-lock.json": "{}",
  };
  const { sandbox, calls } = fakeSandbox({ files, run: () => ({ exitCode: 1, stdout: "", stderr: "install broke" }) });
  const result = await runProjectTests(sandbox, "p1");
  assert.equal(result.ok, false);
  assert.equal(result.command, "npm ci");
  assert.equal(result.stderr, "install broke");
  assert.equal(calls.run.length, 1, "the test command must not run after a failed install");
  assert.equal(calls.policies.length, 2, "the network opens for the install and is closed afterwards");
});

test("runProjectTests without a lockfile turns a frozen install into one that creates the lockfile", async () => {
  const files = { "projects/p1/ci.json": JSON.stringify({ install: "npm ci", test: "npm test" }) };
  const { sandbox, calls } = fakeSandbox({ files });
  const result = await runProjectTests(sandbox, "p1");
  assert.equal(result.ok, true);
  assert.equal(calls.run[0].command, "npm install");
  assert.equal(calls.run[1].command, "npm test");
});

test("runProjectTests fails when the install needs the network but the sandbox cannot change it", async () => {
  const files = {
    "projects/p1/ci.json": JSON.stringify({ install: "npm ci", test: "npm test" }),
    "projects/p1/package-lock.json": "{}",
  };
  const { sandbox, calls } = fakeSandbox({ files, network: false });
  await assert.rejects(runProjectTests(sandbox, "p1"), /cannot change its network policy/);
  assert.equal(calls.run.length, 0);
});

test("buildFiles takes the listed src/tests files and only the extra files that exist", async () => {
  const files = {
    "projects/p1/src/a.js": "a",
    "projects/p1/tests/a.test.js": "t",
    "projects/p1/package.json": "{}",
    "projects/p1/docs/implementation-report.md": "",
  };
  const { sandbox, calls } = fakeSandbox({
    files,
    run: () => ({ exitCode: 0, stdout: "projects/p1/src/a.js\n\n  projects/p1/tests/a.test.js  \n", stderr: "" }),
  });
  const result = await buildFiles(sandbox, "p1");
  assert.deepEqual(result, [
    { path: "projects/p1/src/a.js", content: "a" },
    { path: "projects/p1/tests/a.test.js", content: "t" },
    { path: "projects/p1/package.json", content: "{}" },
  ]);
  assert.match(calls.run[0].command, /find projects\/p1\/src projects\/p1\/tests/);
});

test("readPlan reads the three plan documents and leaves missing ones empty", async () => {
  const { sandbox } = fakeSandbox({ files: { "projects/p1/docs/srs.md": "srs" } });
  assert.deepEqual(await readPlan(sandbox, "p1"), { issues: "", architecture: "", srs: "srs" });
});
