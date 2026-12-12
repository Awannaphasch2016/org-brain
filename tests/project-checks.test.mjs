// CD-036: a project's own repository runs no workflow. karant.ai asks the
// platform's workflow to check each commit on a pull request there, and the
// workflow reports the results onto that commit.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { failuresFromAnnotations, readCheckFailures, trustedApp } from "../lib/check-failures.mjs";
import { appendCommitOnBranch, openPullRequestForBranch } from "../lib/github.mjs";
import { CHECK_EVENT, checksNeedRequest, checksStalledNote, inProjectRepository, requestProjectChecks, STALE_MS, UNSEEN_MS } from "../lib/project-checks.mjs";
import { readiness } from "../lib/readiness.mjs";
import { packageManagerFor, planLines, readCiConfig, runProjects } from "../scripts/project-ci.mjs";
import { startPostgres } from "../scripts/project-postgres.mjs";
import { checkRunBody, layoutProblems, readTarget } from "../scripts/project-repo-check.mjs";

const SHA = "a".repeat(40);
const NEW = "f".repeat(40);

function clients({ openPull = true } = {}) {
  const dispatched = [];
  const calls = [];
  const origin = { owner: "o", repo: "r", async request(method, path, options) { dispatched.push({ method, path, body: options?.body }); return {}; } };
  const home = {
    owner: "Karant-ai",
    repo: "demo",
    projectId: "demo",
    origin,
    identity: { botLogin: "org-brain-bot[bot]", kind: "github-app", label: "x" },
    async request(method, path, options) {
      calls.push(`${method} ${path}`);
      if (method === "GET" && path.includes("/git/ref/heads/")) return { object: { sha: SHA } };
      if (method === "GET" && path.includes("/git/commits/")) return { tree: { sha: "t" } };
      if (method === "POST" && path.endsWith("/git/blobs")) return { sha: "b" };
      if (method === "POST" && path.endsWith("/git/trees")) return { sha: "t2" };
      if (method === "POST" && path.endsWith("/git/commits")) return { sha: NEW };
      if (method === "PATCH") return {};
      if (method === "GET" && path.includes("/pulls?state=open")) return openPull ? [{ number: 4 }] : [];
      if (method === "POST" && path.endsWith("/pulls")) return { number: 4, html_url: "u", head: { sha: SHA } };
      throw new Error(`unhandled ${method} ${path} ${JSON.stringify(options ?? {})}`);
    },
  };
  return { origin, home, dispatched, calls };
}

test("a commit on a pull request in a project's repository asks the platform's workflow to check it", async () => {
  const { home, dispatched } = clients();
  await appendCommitOnBranch(home, { baseBranch: "main", branch: "impl/demo/s", message: "m", files: [{ path: "projects/demo/src/a.js", content: "x" }] });
  assert.deepEqual(dispatched, [{ method: "POST", path: "/repos/o/r/dispatches", body: { event_type: CHECK_EVENT, client_payload: { owner: "Karant-ai", repo: "demo", projectId: "demo", sha: NEW, branch: "impl/demo/s" } } }]);

  // Before the pull request exists, a commit asks for nothing (the build
  // commits issue by issue); opening the pull request asks.
  const early = clients({ openPull: false });
  await appendCommitOnBranch(early.home, { baseBranch: "main", branch: "impl/demo/s", message: "m", files: [{ path: "projects/demo/src/a.js", content: "x" }] });
  assert.equal(early.dispatched.length, 0);
  await openPullRequestForBranch(early.home, { title: "t", branch: "impl/demo/s", baseBranch: "main", body: "b" });
  assert.equal(early.dispatched.length, 1);
  assert.equal(early.dispatched[0].body.client_payload.sha, SHA);
});

test("nothing is asked for in the platform's own repository, and a failed request never fails the commit", async () => {
  const { home, dispatched } = clients();
  const plain = { ...home, origin: undefined, projectId: undefined };
  assert.equal(inProjectRepository(plain), false);
  await appendCommitOnBranch(plain, { baseBranch: "main", branch: "impl/demo/s", message: "m", files: [{ path: "projects/demo/src/a.js", content: "x" }] });
  assert.equal(dispatched.length, 0);
  assert.equal(await requestProjectChecks(plain, { sha: SHA }), false);

  const broken = clients();
  broken.origin.request = async () => { throw new Error("GitHub POST /dispatches failed (500)"); };
  const logged = console.error;
  console.error = () => undefined;
  try {
    assert.equal(await appendCommitOnBranch(broken.home, { baseBranch: "main", branch: "impl/demo/s", message: "m", files: [{ path: "projects/demo/src/a.js", content: "x" }] }), NEW);
  } finally {
    console.error = logged;
  }
});

test("a lost request or a run that died is asked for again; a run in progress is left alone", () => {
  const now = Date.parse("2026-12-04T12:00:00Z");
  const none = readiness({ stage: "implementation", projectId: "demo", checkRuns: [] }).items;
  assert.equal(checksNeedRequest(none, { cardAgeMs: UNSEEN_MS - 1, now }), false, "the request may still be on its way");
  assert.equal(checksNeedRequest(none, { cardAgeMs: UNSEEN_MS, now }), true);
  // Issue #380: asked again once every 10 minutes for an hour, then once an hour, not on every watch run.
  const min = 60_000;
  const asked = [];
  for (let age = 0; age <= 4 * 60 * min; age += 2 * min) if (checksNeedRequest(none, { cardAgeMs: age, now })) asked.push(age / min);
  assert.deepEqual(asked, [10, 20, 30, 40, 50, 60, 70, 130, 190]);
  const running = (startedAt) => readiness({ stage: "implementation", projectId: "demo", checkRuns: ["check", "project", "verify"].map((name, id) => ({ id, name, status: "in_progress", conclusion: null, startedAt, app: "org-brain-bot" })) }).items;
  assert.equal(checksNeedRequest(running(new Date(now - 20 * 60_000).toISOString()), { cardAgeMs: 60 * 60_000, now }), false, "asking again would cancel the run");
  assert.equal(checksNeedRequest(running(new Date(now - STALE_MS).toISOString()), { cardAgeMs: 2 * STALE_MS, now }), true);
  const done = readiness({ stage: "implementation", projectId: "demo", checkRuns: ["check", "project", "verify"].map((name, id) => ({ id, name, status: "completed", conclusion: "success", startedAt: new Date(now - 2 * STALE_MS).toISOString() })) }).items;
  assert.equal(checksNeedRequest(done, { cardAgeMs: 2 * STALE_MS, now }), false);
});

test("the workflow's request is checked, and the repository may hold only the project's folder", async () => {
  const env = { TARGET_OWNER: "Karant-ai", TARGET_REPO: "demo", TARGET_PROJECT: "demo", TARGET_SHA: SHA };
  assert.deepEqual(readTarget(env), { owner: "Karant-ai", repo: "demo", project: "demo", sha: SHA });
  assert.throws(() => readTarget({ ...env, TARGET_SHA: "main; rm -rf /" }), /sha is not valid/);
  assert.throws(() => readTarget({ ...env, TARGET_OWNER: "a/b" }), /owner is not valid/);
  assert.throws(() => readTarget({ ...env, TARGET_REPO: "other" }), /not the project's/);

  const dir = await mkdtemp(join(tmpdir(), "layout-"));
  await mkdir(join(dir, ".git"));
  await mkdir(join(dir, "projects", "demo"), { recursive: true });
  await writeFile(join(dir, "projects", "demo", "project.yaml"), "id: demo\n");
  assert.deepEqual(layoutProblems(dir, "demo"), []);
  // CD-041: GitHub's first commit in a repository made with its project.
  await writeFile(join(dir, "README.md"), "# demo\n");
  assert.deepEqual(layoutProblems(dir, "demo"), []);
  await mkdir(join(dir, ".github", "workflows"), { recursive: true });
  await mkdir(join(dir, "projects", "other"));
  assert.deepEqual(layoutProblems(dir, "demo").sort(), [".github", "projects/other"]);
});

test("failed tests reach the gate card through the reported check run", async () => {
  const body = checkRunBody({ name: "project", sha: SHA, result: "failure", runUrl: "https://github.com/o/r/actions/runs/9", projectId: "demo", failures: { label: "Project build and tests", total: 12, failed: [{ name: "adds a task", error: "expected 1, got 0" }, { name: "lists tasks", error: "" }] } });
  assert.equal(body.name, "project");
  assert.equal(body.head_sha, SHA);
  assert.equal(body.conclusion, "failure");
  assert.equal(body.details_url, "https://github.com/o/r/actions/runs/9");
  // What karant.ai reads back from those annotations.
  assert.deepEqual(failuresFromAnnotations(body.output.annotations), { total: 12, failed: [{ name: "adds a task", error: "expected 1, got 0" }, { name: "lists tasks", error: "" }], truncated: false });
  assert.equal(checkRunBody({ name: "verify", sha: SHA, result: "success", projectId: "demo" }).conclusion, "success");
  assert.equal(checkRunBody({ name: "verify", sha: SHA, result: "skipped", projectId: "demo" }).conclusion, "cancelled", "a job that did not run is never a pass");

  // In a project's repository the platform's app reports the checks, so its
  // runs are the trusted ones there; elsewhere only GitHub Actions' are.
  const { home } = clients();
  home.request = async () => body.output.annotations;
  assert.equal(trustedApp(home, "org-brain-bot"), true);
  assert.equal(trustedApp(home, "github-actions"), false);
  assert.equal(trustedApp({ owner: "o", repo: "r" }, "github-actions"), true);
  assert.equal(trustedApp({ owner: "o", repo: "r" }, "org-brain-bot"), false);
  assert.equal((await readCheckFailures(home, { id: 5, app: "org-brain-bot", url: "u" })).failed.length, 2);
  assert.equal(await readCheckFailures(home, { id: 5, app: "someone-else", url: "u" }), null);
});

test("the workflow reports each check as soon as its own job ends, and keeps the platform's token away from project code", async () => {
  const workflow = await readFile(new URL("../.github/workflows/project-repo-ci.yml", import.meta.url), "utf8");
  assert.match(workflow, /repository_dispatch:\n\s+types: \[project-check\]/);
  // The jobs that run the project's code get a read-only token and never the
  // one that reports.
  for (const job of ["project", "verify"]) {
    const start = workflow.indexOf(`\n  ${job}:\n`);
    const text = workflow.slice(start, workflow.indexOf("\n  # ", start + 1));
    assert.match(text, /permission-contents: read/);
    assert.equal(/permission-checks|GH_TOKEN/.test(text), false, job);
    assert.match(text, /persist-credentials: false/);
  }
  for (const reporter of ["report-project", "report-verify"]) assert.match(workflow, new RegExp(`\\n  ${reporter}:\\n\\s+needs: \\[target, `));
  // Nothing from the request is put into a shell command.
  assert.equal(/run:.*client_payload/.test(workflow), false);
});

// Issue #435: a project that installs with "pnpm install --frozen-lockfile"
// failed "Project build and tests" with "pnpm: command not found", because the
// check set up Node, which brings only npm.
test("the project check installs pnpm for a project whose commands run it, at the version the project names", async () => {
  const dir = await mkdtemp(join(tmpdir(), "package-manager-"));
  const config = (commands) => ({ ...readCiConfig(dir), ...commands });
  const platform = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8")).packageManager;
  assert.equal(packageManagerFor(dir, config({ install: "npm ci", test: "npm test" })), "");
  assert.equal(packageManagerFor(dir, config({ install: "", test: "node --test" })), "");
  assert.equal(packageManagerFor(dir, config({ install: "pnpm install --frozen-lockfile", test: "pnpm test" })), platform);
  assert.equal(packageManagerFor(dir, config({ install: "npm ci", start: "cd app && pnpm start" })), platform);
  await writeFile(join(dir, "package.json"), JSON.stringify({ packageManager: "pnpm@9.15.4+sha512.b2dc20e2fc72b3e18848459b37359a32064663e5627a51e4c74b2c29dd8e8e0491483c3abb40789cfd578bf362fb6ba8261b05f0387d76792ed6e23ea3b1b6a0" }));
  assert.equal(packageManagerFor(dir, config({ install: "pnpm install --frozen-lockfile" })), "pnpm@9.15.4");
  // A version that is not one goes nowhere near the shell: the platform's is used.
  await writeFile(join(dir, "package.json"), JSON.stringify({ packageManager: 'pnpm@9"; curl https://example.com; "' }));
  assert.equal(packageManagerFor(dir, config({ install: "pnpm install --frozen-lockfile" })), platform);
  // Both checks install it after Node and before the project's commands, in
  // the job that runs them and in browser verification.
  for (const file of ["project-ci.yml", "project-repo-ci.yml"]) {
    const workflow = await readFile(new URL(`../.github/workflows/${file}`, import.meta.url), "utf8");
    for (const [job, last] of [["project", "project-ci.mjs run"], ["verify", "project-verify.mjs run"]]) {
      const start = workflow.indexOf(`\n  ${job}:\n`);
      const text = workflow.slice(start, workflow.indexOf("\n  # ", start + 1) >>> 0);
      const install = text.indexOf('npm install -g --no-audit --no-fund "$PACKAGE_MANAGER"');
      assert.ok(install > text.indexOf("actions/setup-node@") && text.indexOf("actions/setup-node@") > 0, `${file} ${job}: pnpm after Node`);
      assert.ok(install < text.indexOf(last), `${file} ${job}: pnpm before the project's commands`);
      assert.match(text, /PACKAGE_MANAGER: \$\{\{ steps\.plan\.outputs\.package_manager \}\}/);
    }
  }
});

// Issue #360: a card whose checks never report says so, and stops saying so once they do.
test("checks that do not report for too long put a warning on the card", () => {
  const now = Date.parse("2026-12-04T12:00:00Z");
  const none = readiness({ stage: "implementation", projectId: "demo", checkRuns: [] }).items;
  assert.equal(checksStalledNote(none, { cardAgeMs: UNSEEN_MS - 1, now }), null);
  const unseen = checksStalledNote(none, { cardAgeMs: UNSEEN_MS, now });
  assert.match(unseen, /have not started after 10 minutes/);
  assert.match(unseen, /Project repository checks/);
  assert.equal(checksStalledNote(none, { cardAgeMs: 3 * UNSEEN_MS, now }), unseen, "the same text, so the card is edited once");
  const running = (startedAt) => readiness({ stage: "implementation", projectId: "demo", checkRuns: ["check", "project", "verify"].map((name, id) => ({ id, name, status: "in_progress", conclusion: null, startedAt, app: "org-brain-bot" })) }).items;
  assert.equal(checksStalledNote(running(new Date(now - 20 * 60_000).toISOString()), { cardAgeMs: 60 * 60_000, now }), null);
  assert.match(checksStalledNote(running(new Date(now - STALE_MS).toISOString()), { cardAgeMs: 2 * STALE_MS, now }), /running for over 75 minutes/);
  const done = readiness({ stage: "implementation", projectId: "demo", checkRuns: ["check", "project", "verify"].map((name, id) => ({ id, name, status: "completed", conclusion: "success", startedAt: new Date(now - 2 * STALE_MS).toISOString() })) }).items;
  assert.equal(checksStalledNote(done, { cardAgeMs: 2 * STALE_MS, now }), null);
});

// Live 2026-12-11: lunch-poll-runner-1 declares "services": ["postgres"], and
// its store tests skip themselves without DATABASE_URL. The project job gave
// them none, so they never ran, while the Testing card counted every project
// test as passed and a test decision named them as its proof.
async function projectsWith(projects) {
  const projectsRoot = await mkdtemp(join(tmpdir(), "projects-"));
  for (const [id, ci, files = {}] of projects) {
    await mkdir(join(projectsRoot, id, "tests", "system"), { recursive: true });
    await writeFile(join(projectsRoot, id, "ci.json"), JSON.stringify({ runtime: "node", version: "24", ...ci }));
    for (const [file, text] of Object.entries(files)) await writeFile(join(projectsRoot, id, file), text);
  }
  return projectsRoot;
}

test("a project that declares a Postgres runs its install, tests and system tests against the check's own", async () => {
  const seen = join(await mkdtemp(join(tmpdir(), "seen-")), "seen.txt");
  const record = (label) => `echo "${label} ${"$"}{DATABASE_URL:-none}" >> '${seen}'`;
  const systemTest = `import { appendFileSync } from "node:fs";\nimport test from "node:test";\ntest("system", () => appendFileSync(${JSON.stringify(seen)}, "with-db system " + (process.env.DATABASE_URL ?? "none") + "\\n"));\n`;
  const projectsRoot = await projectsWith([
    ["with-db", { services: ["postgres"], install: record("with-db install"), test: record("with-db test") }, { "tests/system/db.test.mjs": systemTest }],
    ["no-db", { install: record("no-db install"), test: record("no-db test") }],
  ]);
  const started = [];
  let stopped = 0;
  const startDatabase = (dir) => {
    started.push(dir);
    return { env: { DATABASE_URL: "postgres://check/db", DATABASE_URL_UNPOOLED: "postgres://check/db" }, stop: () => { stopped += 1; } };
  };
  // The project's own "node --test" runs as on the check's runner, not as a
  // child of this test run.
  const saved = { DATABASE_URL: process.env.DATABASE_URL, NODE_TEST_CONTEXT: process.env.NODE_TEST_CONTEXT };
  delete process.env.DATABASE_URL;
  delete process.env.NODE_TEST_CONTEXT;
  try {
    assert.equal(runProjects(["with-db", "no-db"], { projectsRoot, startDatabase, log: () => {} }), false);
  } finally {
    for (const [name, value] of Object.entries(saved)) if (value !== undefined) process.env[name] = value;
  }
  assert.deepEqual((await readFile(seen, "utf8")).trim().split("\n"), [
    "with-db install postgres://check/db",
    "with-db test postgres://check/db",
    "with-db system postgres://check/db",
    "no-db install none",
    "no-db test none",
  ]);
  // One database, for the project that declares it, in a folder of its own
  // outside the project's copy, stopped and removed afterwards.
  assert.equal(started.length, 1);
  assert.match(started[0], /project-db-with-db-/);
  assert.equal(stopped, 1);
  assert.equal(existsSync(started[0]), false);
});

test("a project whose Postgres cannot start fails the check instead of passing with its database tests skipped", async () => {
  const seen = join(await mkdtemp(join(tmpdir(), "seen-")), "seen.txt");
  const projectsRoot = await projectsWith([["with-db", { services: ["postgres"], test: `echo ran >> '${seen}'` }]]);
  const lines = [];
  const failed = runProjects(["with-db"], { projectsRoot, startDatabase: () => { throw new Error("PostgreSQL is not installed on this runner"); }, log: (line) => lines.push(line) });
  assert.equal(failed, true);
  assert.equal(existsSync(seen), false, "no command ran");
  assert.deepEqual(lines, ["# with-db: the check could not start the Postgres that ci.json declares: PostgreSQL is not installed on this runner"]);
});

test("the plan asks the project job for PostgreSQL when a project it tests declares one, and both checks install it before the tests", async () => {
  const projectsRoot = await projectsWith([
    ["with-db", { services: ["postgres"], test: "node --test" }],
    ["no-db", { test: "node --test" }],
  ]);
  assert.ok(planLines(["no-db"], projectsRoot).includes("project_postgres=false"));
  const both = planLines(["no-db", "with-db"], projectsRoot);
  assert.ok(both.includes("project_postgres=true"));
  // Browser verification has its own: this project has no start command and
  // no scenarios, so it is not verified.
  assert.ok(both.includes("postgres=false"));
  for (const file of ["project-ci.yml", "project-repo-ci.yml"]) {
    const workflow = await readFile(new URL(`../.github/workflows/${file}`, import.meta.url), "utf8");
    const start = workflow.indexOf("\n  project:\n");
    const text = workflow.slice(start, workflow.indexOf("\n  # ", start + 1) >>> 0);
    const install = text.indexOf("if: steps.plan.outputs.project_postgres == 'true'");
    assert.ok(install > 0, `${file}: the project job installs PostgreSQL`);
    assert.ok(install < text.indexOf("project-ci.mjs run"), `${file}: before the project's commands`);
    assert.match(text.slice(install, text.indexOf("project-ci.mjs run")), /sudo apt-get install -y -qq postgresql/);
  }
});

// The real database, where this machine has PostgreSQL and may act as its
// user (as the check's runners do once the job installed it).
function canStartPostgres() {
  const root = "/usr/lib/postgresql";
  if (!existsSync(root) || !readdirSync(root).some((version) => existsSync(`${root}/${version}/bin/initdb`))) return false;
  return process.getuid?.() === 0 || spawnSync("sudo", ["-n", "true"]).status === 0;
}

test("the project's tests reach the check's real Postgres", { skip: canStartPostgres() ? false : "PostgreSQL is not installed here" }, async () => {
  const projectsRoot = await projectsWith([["with-db", { services: ["postgres"], test: `test "$(psql "$DATABASE_URL" -tAc 'select 41 + 1')" = 42 && test "$DATABASE_URL_UNPOOLED" = "$DATABASE_URL"` }]]);
  assert.equal(runProjects(["with-db"], { projectsRoot, log: () => {} }), false);
});
