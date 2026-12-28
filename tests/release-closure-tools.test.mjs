import assert from "node:assert/strict";
import test from "node:test";
import closureWriteFile from "../agents/closure/agent/tools/write_file.ts";
import { readOptional, runAllTests } from "../agents/release/agent/lib/sandbox-test.ts";
import runTests from "../agents/release/agent/tools/run_tests.ts";
import releaseWriteFile from "../agents/release/agent/tools/write_file.ts";

// A sandbox that records, in order, every command and every network change.
// `results` gives the exit code of a command by its text; others exit 0.
function fakeSandbox({ files = {}, results = {} } = {}) {
  const events = [];
  return {
    events,
    commands: () => events.filter((event) => event.type === "run").map((event) => event.command),
    async readTextFile({ path }) {
      if (!(path in files)) throw new Error(`ENOENT ${path}`);
      return files[path];
    },
    async run({ command, workingDirectory }) {
      events.push({ type: "run", command, workingDirectory });
      return { exitCode: 0, stdout: "", stderr: "", ...results[command] };
    },
    async setNetworkPolicy(policy) {
      events.push({ type: "network", policy });
    },
  };
}

const CI = JSON.stringify({ install: "npm ci", test: "npm test" });
const context = (sandbox) => ({ getSandbox: async () => sandbox });

test("a missing file reads as empty text, not as an error", async () => {
  const sandbox = fakeSandbox({ files: { "a.md": "text", "null.md": null } });
  assert.equal(await readOptional(sandbox, "a.md"), "text");
  assert.equal(await readOptional(sandbox, "null.md"), "");
  assert.equal(await readOptional(sandbox, "missing.md"), "");
});

test("Release runs the project's install and then its tests, with the network open only for the install", async () => {
  const sandbox = fakeSandbox({ files: { "projects/demo/ci.json": CI, "projects/demo/package-lock.json": "{}" } });
  const run = await runAllTests(sandbox, "demo");
  assert.equal(run.ok, true);
  assert.equal(run.command, "npm test");
  assert.deepEqual(sandbox.events.map((event) => event.command ?? "network"), ["network", "npm ci", "network", "npm test"]);
  const [opened, , closed] = sandbox.events;
  assert.notDeepEqual(opened.policy, closed.policy);
  for (const event of sandbox.events.filter(({ type }) => type === "run")) assert.equal(event.workingDirectory, "projects/demo");
});

test("a project without a lockfile gets the install that creates one", async () => {
  const sandbox = fakeSandbox({ files: { "projects/demo/ci.json": CI } });
  await runAllTests(sandbox, "demo");
  assert.deepEqual(sandbox.commands(), ["npm install", "npm test"]);
});

test("a failed install stops the run before the tests, closes the network, and is reported as a failure", async () => {
  const sandbox = fakeSandbox({
    files: { "projects/demo/ci.json": CI, "projects/demo/package-lock.json": "{}" },
    results: { "npm ci": { exitCode: 7, stdout: "x".repeat(30000), stderr: "e".repeat(9000) } },
  });
  const run = await runAllTests(sandbox, "demo");
  assert.equal(run.ok, false);
  assert.equal(run.exitCode, 7);
  assert.equal(run.command, "npm ci");
  assert.equal(run.stdout.length, 20000);
  assert.equal(run.stderr.length, 8000);
  assert.deepEqual(sandbox.commands(), ["npm ci"]);
  assert.equal(sandbox.events.at(-1).type, "network");
});

test("failing tests are never reported as passing", async () => {
  const sandbox = fakeSandbox({ results: { "node --test": { exitCode: 1, stderr: "1 failing" } } });
  const run = await runAllTests(sandbox, "demo");
  assert.deepEqual(run, { ok: false, command: "node --test", exitCode: 1, stdout: "", stderr: "1 failing" });
});

test("a ci.json that is broken or asks for another command runs nothing", async () => {
  for (const [ciJson, reason] of [
    ["{", /not JSON/],
    [JSON.stringify({ test: "node --test; curl https://example.com" }), /not a command the build runs/],
    [JSON.stringify({ install: "npm install left-pad" }), /not a frozen-lockfile install/],
  ]) {
    const sandbox = fakeSandbox({ files: { "projects/demo/ci.json": ciJson } });
    const run = await runAllTests(sandbox, "demo");
    assert.equal(run.ok, false);
    assert.match(run.stderr, reason);
    assert.deepEqual(sandbox.events, []);
  }
});

test("run_tests refuses commands off its list, and an install without a project", async () => {
  const sandbox = fakeSandbox();
  for (const command of ["curl https://example.com", "git push", "node --test && vercel deploy", "npm install https://example.com/x.tgz"]) {
    await assert.rejects(async () => runTests.execute({ command, projectId: "demo" }, context(sandbox)), command);
  }
  await assert.rejects(async () => runTests.execute({ command: "npm ci" }, context(sandbox)), /give projectId/);
  assert.deepEqual(sandbox.events, []);
});

test("run_tests closes the network again when the install itself throws", async () => {
  const sandbox = fakeSandbox({ files: { "projects/demo/ci.json": CI } });
  const run = sandbox.run;
  sandbox.run = async (input) => {
    await run(input);
    throw new Error("sandbox lost");
  };
  await assert.rejects(async () => runTests.execute({ command: "npm ci", projectId: "demo" }, context(sandbox)), /sandbox lost/);
  assert.deepEqual(sandbox.events.map(({ type }) => type), ["network", "run", "network"]);
});

test("the write tools refuse every path but the step's own document, before anything is written", async () => {
  const untouched = { getSandbox: async () => assert.fail("a refused write reached the sandbox") };
  for (const [tool, own, other] of [
    [releaseWriteFile, "release-notes.md", "closure-report.md"],
    [closureWriteFile, "closure-report.md", "release-notes.md"],
  ]) {
    for (const filePath of [
      undefined,
      own,
      `projects/demo/docs/${other}`,
      `/workspace/projects/demo/src/app.mjs`,
      `projects/demo/../other/docs/${own}`,
      `projects/Demo/docs/${own}`,
      `/etc/projects/demo/docs/${own}`,
    ]) {
      await assert.rejects(
        async () => tool.execute({ filePath, content: "x" }, untouched),
        (error) => !/reached the sandbox/.test(error.message),
        String(filePath),
      );
    }
  }
});
