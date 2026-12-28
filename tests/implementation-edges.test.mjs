// What a build may commit (lib/implementation.mjs) and what the build's test
// report reads from odd output (scripts/report-test-failures.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { planImplementationPullRequest, runLocalTests } from "../lib/implementation.mjs";
import { annotationCommands, failedTests, summaryMarkdown } from "../scripts/report-test-failures.mjs";

const plan = (...paths) => planImplementationPullRequest({ fixture: false, testsOk: true, projectId: "demo", files: paths.map((path) => ({ path })) });

test("a build may commit its source, its tests, its report and the project's own settings files", () => {
  const paths = ["src/app/page.tsx", "tests/app.test.mjs", "docs/implementation-report.md", "ci.json", "package.json", "pnpm-lock.yaml", "package-lock.json", "vercel.json"].map((rest) => `projects/demo/${rest}`);
  assert.deepEqual(plan(...paths), { ok: true, paths });
  assert.deepEqual(plan("projects\\demo\\src\\app.mjs"), { ok: true, paths: ["projects/demo/src/app.mjs"] }, "backslashes are read as slashes");
  assert.deepEqual(plan("projects/demo/src/api/[...nextauth]/route.ts"), { ok: true, paths: ["projects/demo/src/api/[...nextauth]/route.ts"] }, "dots inside a name are not a parent folder");
});

test("a build may not commit another project, the platform's files, or the project's approved documents", () => {
  for (const path of ["projects/demo-2/src/app.mjs", "projects/other/src/app.mjs", "lib/build.mjs", "/projects/demo/src/app.mjs", "projects/demo/docs/srs.md", "projects/demo/project.yaml", "projects/demo/srcs/app.mjs", "projects/demo/src/", "projects/demo/sub/package.json"]) {
    assert.deepEqual(plan(path), { ok: false, error: `Refusing to commit ${path}` }, path);
  }
  assert.deepEqual(plan("projects/demo/src/app.mjs", "lib/build.mjs"), { ok: false, error: "Refusing to commit lib/build.mjs" }, "one refused file refuses the whole commit");
});

test("a parent folder in a path cannot lead a commit out of the project", () => {
  for (const path of ["projects/demo/src/../../other/src/app.mjs", "projects/demo/tests/../../../lib/build.mjs", "projects/demo/src/../project.yaml"]) {
    assert.deepEqual(plan(path), { ok: false, error: `Refusing to commit ${path}` }, path);
  }
  assert.equal(plan("projects\\demo\\src\\..\\project.yaml").ok, false);
});

test("a local test run refuses a command outside the list before it starts anything", () => {
  assert.throws(() => runLocalTests("/nonexistent", "node --test tests && echo done"), /test command is not allowlisted/);
  assert.throws(() => runLocalTests("/nonexistent", null), /test command is not allowlisted: ""/);
});

test("a run whose folder does not exist is a failed run, not a passed one", () => {
  const result = runLocalTests("/nonexistent/folder");
  assert.equal(result.ok, false);
  assert.equal(result.exitCode, 1);
});

test("colours are dropped, and without a failing-tests section every failed line counts once", () => {
  const output = ["\u001b[31m✖ adds two numbers (1.5ms)\u001b[39m", "  Expected 3", "✖ slow one (2.1s)", "✖ adds two numbers (1.4ms)", "ℹ tests 4", "ℹ tests 3"].join("\n");
  assert.deepEqual(failedTests(output), { total: 7, failed: [{ name: "adds two numbers", error: "Expected 3" }, { name: "slow one", error: "" }] });
});

test("a failing-tests section ends where the next command starts, and later sections are read too", () => {
  const output = ["✖ outside any section (1ms)", "✖ failing tests:", "✖ first (1ms)", "  boom", "> demo@1.0.0 test:browser", "✖ printed while running (1ms)", "✖ failing tests:", "✖ second (1ms)", "  bang"].join("\n");
  assert.deepEqual(failedTests(output).failed, [{ name: "first", error: "boom" }, { name: "second", error: "bang" }]);
});

test("a test without an error keeps the error a later line gives it, and no output is no failure", () => {
  assert.deepEqual(failedTests("✖ again (1ms)\n✖ again (1ms)\n  the reason").failed, [{ name: "again", error: "the reason" }]);
  assert.deepEqual(failedTests(undefined), { total: 0, failed: [] });
});

test("the summary annotation is shortened, and says so, when it would be too long", () => {
  const failed = Array.from({ length: 400 }, (_, index) => ({ name: `test ${index}`, error: "x".repeat(300) }));
  const command = annotationCommands("Checks", { total: 400, failed }).at(-1);
  const message = command.slice(command.indexOf("::", 2) + 2);
  const summary = JSON.parse(message);
  assert.equal(summary.truncated, true);
  assert.ok(message.length <= 60000);
  assert.ok(summary.failed.length > 100 && summary.failed.length < 400);
  assert.deepEqual(summary.failed[0], failed[0]);
  assert.equal(failed.length, 400, "the report given is not changed");
});

test("the job summary leaves out a total it does not know and an error it does not have", () => {
  assert.equal(summaryMarkdown("Checks", { total: 0, failed: [{ name: "a", error: "" }, { name: "b", error: "boom" }] }), "### Checks: 2 failed\n\n- ✖ a\n- ✖ b — boom\n");
});
