// The product check outside its browser walk: how the product is started and
// stopped, what is refused, and what the summary says. A fake browser stands
// in for Playwright, so these run where no browser is installed.
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { request } from "node:https";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { renderSummary, scenarioFiles, startHttpsFront, summarize, verifyProject } from "../scripts/project-verify.mjs";

const SERVER = `import { createServer } from "node:http";
createServer((request, response) => response.end(process.env.MODE ?? "no mode")).listen(Number(process.env.PORT), "127.0.0.1");
`;

const PASSING = scenario(`await check("the product answers", async () => (await fetch("http://localhost:" + env.APP_PORT)).ok);`);

function scenario(body, meta = '{ id: "SC-01", title: "Walk" }') {
  return `export const scenario = ${meta};\nexport default async function run({ env, step, check, redeploy }) {\n${body}\n}\n`;
}

async function freePort() {
  const server = createServer();
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address();
  await new Promise((done) => server.close(done));
  return port;
}

async function project(t, { ci = {}, scenarios = { "walk.scenario.mjs": PASSING } } = {}) {
  const base = mkdtempSync(join(tmpdir(), "verify-edges-"));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const source = join(base, "source");
  mkdirSync(join(source, "tests", "e2e"), { recursive: true });
  const port = await freePort();
  writeFileSync(join(source, "server.mjs"), SERVER);
  writeFileSync(join(source, "ci.json"), JSON.stringify({ runtime: "node", version: "24", start: "node server.mjs", port, env: { APP_PORT: String(port) }, ...ci }));
  for (const [name, text] of Object.entries(scenarios)) writeFileSync(join(source, "tests", "e2e", name), text);
  return { source, outDir: join(base, "out"), port };
}

// A browser that opens nothing: page calls do nothing and no video is made.
function fakePlaywright({ launchError = null } = {}) {
  const seen = { launched: 0, closed: 0, captions: [] };
  const page = {
    setDefaultTimeout() {},
    waitForTimeout: async () => {},
    evaluate: async (_script, title, line) => void seen.captions.push([title, line]),
  };
  const launch = async () => {
    if (launchError) throw launchError;
    seen.launched += 1;
    return { newContext: async () => ({ newPage: async () => page, close: async () => {} }), close: async () => void (seen.closed += 1) };
  };
  return { seen, chromium: { launch } };
}

const verify = ({ source, outDir }, playwright = fakePlaywright()) => verifyProject("demo", { source, outDir, playwright, log: () => {} });

const answers = (port) => fetch(`http://localhost:${port}`).then(() => true, () => false);

test("a project with no start command or no scenario is not applicable, and nothing is started", async (t) => {
  const playwright = fakePlaywright();
  assert.deepEqual(await verify(await project(t, { ci: { start: "" } }), playwright), { project: "demo", status: "not-applicable", reason: "ci.json has no start command", results: [] });
  assert.deepEqual(await verify(await project(t, { scenarios: { "notes.mjs": "" } }), playwright), { project: "demo", status: "not-applicable", reason: "no tests/e2e/*.scenario.mjs", results: [] });
  assert.equal(playwright.seen.launched, 0);
});

test("scenario files are found by their ending and walked in name order", async (t) => {
  const { source } = await project(t, { scenarios: { "b.scenario.mjs": "", "a.scenario.mjs": "", "helper.mjs": "", "a.scenario.mjs.bak": "" } });
  assert.deepEqual(scenarioFiles(source), ["a", "b"].map((name) => join(source, "tests", "e2e", `${name}.scenario.mjs`)));
  assert.deepEqual(scenarioFiles(join(source, "missing")), []);
});

test("a passing walk is recorded, and the product and the browser are stopped after it", async (t) => {
  const made = await project(t);
  const playwright = fakePlaywright();
  const report = await verify(made, playwright);
  assert.deepEqual(report, {
    project: "demo",
    status: "passed",
    reason: "",
    results: [{ id: "SC-01", title: "Walk", criteria: [], browser: "chromium", size: "desktop", now: null, ok: true, checks: [{ label: "the product answers", ok: true }], error: null, video: null }],
  });
  assert.equal(playwright.seen.closed, 1);
  assert.equal(await answers(made.port), false, "the product no longer runs");
});

test("a start command runs as the shell reads it: a variable in front, or several commands", async (t) => {
  const isStarted = scenario(`await check("started in the mode asked for", async () => (await (await fetch("http://localhost:" + env.APP_PORT)).text()) === "production");`);
  for (const start of ["MODE=production node server.mjs", "export MODE=production && node server.mjs"]) {
    const made = await project(t, { ci: { start }, scenarios: { "walk.scenario.mjs": isStarted } });
    const report = await verify(made);
    assert.deepEqual([report.status, report.reason], ["passed", ""], start);
    assert.equal(await answers(made.port), false, `the product is stopped: ${start}`);
  }
});

test("a scenario that checks nothing, or stops, fails; the checks before the stop are kept", async (t) => {
  const report = await verify(await project(t, {
    scenarios: {
      "a.scenario.mjs": scenario("", '{ id: "SC-01", title: "Empty" }'),
      "b.scenario.mjs": scenario('await check("first", () => true); throw new Error("the button is gone\\nstack line");', '{ id: "SC-02", title: "Stops" }'),
    },
  }));
  assert.equal(report.status, "failed");
  assert.deepEqual(report.results.map(({ id, ok, checks, error }) => ({ id, ok, checks, error })), [
    { id: "SC-01", ok: false, checks: [], error: "the scenario recorded no checks" },
    { id: "SC-02", ok: false, checks: [{ label: "first", ok: true }], error: "the button is gone" },
  ]);
});

test("a browser that cannot start is a failed run that says so", async (t) => {
  const report = await verify(await project(t), fakePlaywright({ launchError: new Error("Executable doesn't exist\nmore") }));
  assert.equal(report.status, "failed");
  assert.deepEqual([report.results[0].ok, report.results[0].error], [false, "chromium could not start: Executable doesn't exist"]);
});

test("a redeploy builds again and starts the product again", async (t) => {
  const made = await project(t, {
    ci: { build: "echo built >> builds.txt", start: "MODE=$(wc -l < builds.txt | tr -d ' ') node server.mjs" },
    scenarios: { "walk.scenario.mjs": scenario(`const mode = async () => (await fetch("http://localhost:" + env.APP_PORT)).text();
await check("one build", async () => (await mode()) === "1");
await redeploy();
await check("two builds", async () => (await mode()) === "2");`) },
  });
  const report = await verify(made);
  assert.deepEqual(report.results[0].checks, [{ label: "one build", ok: true }, { label: "two builds", ok: true }]);
  assert.equal(await answers(made.port), false, "the product started by the redeploy is stopped too");
});

test("a failed build, a product that exits, and a malformed scenario fail the check with the cause", async (t) => {
  const reasonOf = async (options) => {
    const report = await verify(await project(t, options));
    assert.deepEqual([report.status, report.results], ["failed", []]);
    return report.reason;
  };
  assert.equal(await reasonOf({ ci: { build: "exit 3" } }), "build failed (exit 3)");
  assert.equal(await reasonOf({ ci: { start: "node -e 'process.exit(4)'" } }), "the app exited (code 4) before it answered");
  assert.equal(await reasonOf({ scenarios: { "walk.scenario.mjs": 'export const scenario = { id: "SC-01" };' } }), "walk.scenario.mjs must export scenario { id, title } and a default function");
});

test("a product ended by a signal is noticed at once, not waited for", { timeout: 30_000 }, async (t) => {
  const report = await verify(await project(t, { ci: { start: "kill -KILL $$" } }));
  assert.equal(report.status, "failed");
  assert.match(report.reason, /^the app exited /);
});

test("the project's own folder is left as it was: the check works on a copy", async (t) => {
  const made = await project(t, { ci: { build: "echo changed > server-note.txt && echo '// built' >> server.mjs" } });
  const kept = `${made.source}-before`;
  cpSync(made.source, kept, { recursive: true });
  assert.equal((await verify(made)).status, "passed");
  assert.equal(readFileSync(join(made.source, "server.mjs"), "utf8"), readFileSync(join(kept, "server.mjs"), "utf8"));
});

test("the HTTPS front tells the product the request was HTTPS, and answers 502 when the product is down", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "verify-front-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const [appPort, port] = [await freePort(), await freePort() + 1000];
  const app = createServer((incoming, response) => {
    let body = "";
    incoming.on("data", (chunk) => (body += chunk)).on("end", () => {
      response.writeHead(201, { "content-type": "application/json" });
      response.end(JSON.stringify([incoming.method, incoming.url, incoming.headers["x-forwarded-proto"], incoming.headers["x-forwarded-host"], body]));
    });
  });
  await new Promise((done) => app.listen(appPort, "127.0.0.1", done));
  const front = await startHttpsFront(dir, { appPort, port });
  t.after(() => front.close());
  const post = () => new Promise((done, fail) => {
    const call = request({ host: "127.0.0.1", port, path: "/votes?day=1", method: "POST", rejectUnauthorized: false, agent: false, headers: { host: `localhost:${port}` } }, (response) => {
      let body = "";
      response.on("data", (chunk) => (body += chunk)).on("end", () => done({ status: response.statusCode, body }));
    });
    call.on("error", fail);
    call.end("yes");
  });
  assert.equal(front.url, `https://localhost:${port}`);
  const answer = await post();
  assert.deepEqual([answer.status, JSON.parse(answer.body)], [201, ["POST", "/votes?day=1", "https", `localhost:${port}`, "yes"]]);
  app.closeAllConnections();
  await new Promise((done) => app.close(done));
  assert.deepEqual(await post(), { status: 502, body: "the product did not answer" });
});

test("the summary counts runs and keeps a failed check's text inside its table cell", () => {
  const run = (over) => ({ id: "SC-01", title: "Walk", browser: "webkit", size: "phone", ok: true, checks: [], error: null, ...over });
  const results = [run(), run({ ok: false, checks: [{ label: "a | b", ok: false }, { label: "fine", ok: true }], error: "timed out" })];
  assert.deepEqual(summarize(results), { ok: false, total: 2, passed: 1, failed: 1 });
  const lines = renderSummary({ project: "demo", commit: "0123456789abcdef", status: "failed", results, runUrl: "https://example.test/run" }).split("\n");
  assert.ok(lines.includes("Commit `0123456789ab`. Result: **failed**."));
  assert.deepEqual(lines.filter((line) => line.startsWith("| SC-01")), [
    "| SC-01 Walk | webkit | phone | pass | none |",
    "| SC-01 Walk | webkit | phone | fail | a / b; stopped: timed out |",
  ]);
  assert.equal(renderSummary({ project: "demo", commit: null, status: "failed", reason: "build failed (exit 3)", results: [] }).includes("scenario runs passed"), false);
});
