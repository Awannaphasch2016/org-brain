// Verifies a project's product the way a person would: install, build, start
// it, walk its scenarios in real browsers, and record a video of each.
// Run by .github/workflows/project-ci.yml (job "verify"), where packages can be
// installed; the agents' sandboxes cannot (F-037, F-042: in the second run the
// owner was asked to build and click through the app by hand).
//
//   node scripts/project-verify.mjs run '<projects-json>' <out-dir>
//
// A project takes part when its ci.json has a "start" command. Scenarios are
// projects/<id>/tests/e2e/*.scenario.mjs:
//
//   export const scenario = { id: "SC-01", title: "...", criteria: ["AC-003"], phone: true };
//   export default async function run({ page, baseUrl, env, step, check, redeploy }) { ... }
//
// step(title, line) puts a caption on the page; check(label, fn) records a
// result: it passes when fn returns true or returns nothing, and fails when fn
// throws or returns false; redeploy() stops the app, runs the build command
// again, and starts it, as a redeploy would. A scenario file imports nothing.
import { spawn, spawnSync } from "node:child_process";
import { request as httpRequest } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { renderVerificationComment } from "../lib/verification.mjs";
import { readCiConfig } from "./project-ci.mjs";
import { removeWork, startPostgres } from "./project-postgres.mjs";

// The check's Postgres moved to scripts/project-postgres.mjs, which the
// project's tests use too; these names stay importable from here.
export { postgresEnv, startPostgres, VERIFY_DATABASE_URL } from "./project-postgres.mjs";

const root = resolve(import.meta.dirname, "..");
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const DESKTOP = { viewport: { width: 1280, height: 860 } };

export function scenarioFiles(projectDir) {
  const dir = join(projectDir, "tests", "e2e");
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((name) => /\.scenario\.mjs$/.test(name)).sort().map((name) => join(dir, name));
}

// A scenario may fix the time the product sees: `now: "2026-12-14T09:00:00+07:00"`
// (a date, a time, and an offset or Z). The product is started with that
// instant in KARANT_NOW, and the browser's clock is set to it, so a rule that
// depends on the day or the time of day is checked on any day the check runs
// (live 2026-12-11, lunch-poll-runner-1: the poll took votes only on weekday
// mornings, so no browser run could save a vote at night or on a weekend).
const FIXED_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

export function scenarioTime(meta) {
  if (meta?.now === undefined || meta?.now === null) return null;
  const text = String(meta.now);
  if (!FIXED_TIME.test(text) || Number.isNaN(Date.parse(text))) {
    throw new Error(`scenario ${meta.id}: now must be a date and time with an offset, like "2026-12-14T09:00:00+07:00" (got ${JSON.stringify(meta.now)})`);
  }
  return { label: text, iso: new Date(text).toISOString() };
}

export function scenarioEnv(env, meta) {
  const time = scenarioTime(meta);
  return time ? { ...env, KARANT_NOW: time.iso } : env;
}

// Every scenario runs in every browser at desktop size; a scenario marked
// phone also runs at phone size in the first browser.
export function verificationPlan(ci, scenarios) {
  const runs = [];
  for (const scenario of scenarios) {
    for (const browser of ci.browsers) runs.push({ scenario, browser, size: "desktop" });
    if (scenario.meta?.phone) runs.push({ scenario, browser: ci.browsers[0], size: "phone" });
  }
  return runs;
}

// A check passes when its function returns true, or finishes without
// returning anything: a scenario may return its condition or assert by
// throwing, as node:test and Playwright tests do. It fails when the function
// throws or returns a false value (live 2026-12-11, lunch-poll-runner-1: every
// check asserted by throwing and returned nothing, so each was recorded as
// failed and 0 of 32 runs passed whatever the product showed).
export async function checkPassed(condition) {
  try {
    const value = await condition();
    return value === undefined || Boolean(value);
  } catch {
    return false;
  }
}

export function summarize(results) {
  const failed = results.filter((result) => !result.ok);
  return { ok: failed.length === 0, total: results.length, passed: results.length - failed.length, failed: failed.length };
}

export function renderSummary({ project, commit, status, results, reason = "", runUrl = "" }) {
  const counts = summarize(results);
  const lines = [
    `### Verification of \`${project}\``,
    "",
    `Commit \`${String(commit ?? "").slice(0, 12)}\`. Result: **${status}**${reason ? ` (${reason})` : ""}.`,
  ];
  if (results.length) {
    lines.push("", `${counts.passed} of ${counts.total} scenario runs passed.`, "", "| Scenario | Browser | Size | Result | Failed checks |", "| --- | --- | --- | --- | --- |");
    for (const result of results) {
      const failed = result.checks.filter((entry) => !entry.ok).map((entry) => entry.label);
      if (result.error) failed.push(`stopped: ${result.error}`);
      const at = result.now ? ` (time set to ${result.now})` : "";
      lines.push(`| ${result.id} ${result.title}${at} | ${result.browser} | ${result.size} | ${result.ok ? "pass" : "fail"} | ${failed.join("; ").replace(/\|/g, "/") || "none"} |`);
    }
  }
  if (runUrl) lines.push("", `Videos: the \`verification\` artifact of ${runUrl}`);
  return lines.join("\n");
}

// The project's installed commands (next, vite, tsc...) are on PATH for the
// install, build, start and reset commands, as they are when Vercel or a
// package script runs them. Without it a ci.json build of "next build" stops
// with "next: command not found" (exit 127; lunch-poll-runner-3, 2026-12-15).
export function commandEnv(cwd, env) {
  const bin = join(cwd, "node_modules", ".bin");
  return { ...env, PATH: env.PATH ? `${bin}:${env.PATH}` : bin };
}

function sh(command, { cwd, env, label }) {
  console.log(`# ${label}: ${command}`);
  const result = spawnSync("bash", ["-c", command], { cwd, env, stdio: "inherit" });
  if (result.status !== 0) throw new Error(`${label} failed (exit ${result.status})`);
}

// A process ended by a signal keeps exitCode null and has a signalCode.
function hasExited(child) {
  return child.exitCode !== null || child.signalCode !== null;
}

function startApp(ci, { cwd, env, baseUrl }) {
  console.log(`# start: ${ci.start}`);
  // Its own process group, so stopping it also stops what the command started
  // (npx, for example, starts the server as a child). The command runs as
  // written, as install, build and reset do: "exec" in front of it broke
  // "MODE=x node server.mjs" and ran only the first of "a && b".
  const child = spawn("bash", ["-c", ci.start], { cwd, env, stdio: ["ignore", "inherit", "inherit"], detached: true });
  return {
    child,
    baseUrl,
    ready: (async () => {
      for (let attempt = 0; attempt < 120; attempt += 1) {
        if (hasExited(child)) throw new Error(`the app exited (code ${child.exitCode}) before it answered`);
        try {
          await fetch(baseUrl, { redirect: "manual" });
          return;
        } catch {
          await new Promise((done) => setTimeout(done, 500));
        }
      }
      throw new Error("the app did not answer within 60 seconds");
    })(),
  };
}

function signalGroup(child, signal) {
  try {
    process.kill(-child.pid, signal);
  } catch {
    // Already gone.
  }
}

async function stopApp(app) {
  if (!app) return;
  if (!hasExited(app.child)) {
    await new Promise((done) => {
      const hard = setTimeout(done, 5000);
      app.child.once("exit", () => {
        clearTimeout(hard);
        done();
      });
      signalGroup(app.child, "SIGTERM");
    });
  }
  signalGroup(app.child, "SIGKILL");
  // The port is free again before the next start.
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      await fetch(app.baseUrl, { redirect: "manual" });
      await new Promise((done) => setTimeout(done, 250));
    } catch {
      return;
    }
  }
}

// The browser reaches the product over HTTPS, as on the real host: a local
// TLS front forwards to the app with x-forwarded-proto set. WebKit keeps no
// Secure cookie over plain http, so without this a sign-in never sticks there
// (CI, 2026-11-30).
export function startHttpsFront(workDir, { appPort, port }) {
  const dir = join(workDir, "front");
  mkdirSync(dir, { recursive: true });
  const made = spawnSync("bash", ["-c", `cd ${dir} && openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 2 -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" 2>/dev/null`]);
  if (made.status !== 0) throw new Error("could not make a certificate for the HTTPS front");
  const server = createHttpsServer({ key: readFileSync(join(dir, "key.pem")), cert: readFileSync(join(dir, "cert.pem")) }, (incoming, outgoing) => {
    const forward = httpRequest({ host: "127.0.0.1", port: appPort, method: incoming.method, path: incoming.url, headers: { ...incoming.headers, "x-forwarded-proto": "https", "x-forwarded-host": incoming.headers.host ?? `localhost:${port}` } }, (answer) => {
      outgoing.writeHead(answer.statusCode ?? 502, answer.headers);
      answer.pipe(outgoing);
    });
    forward.on("error", () => {
      outgoing.writeHead(502);
      outgoing.end("the product did not answer");
    });
    incoming.pipe(forward);
  });
  return new Promise((done, fail) => {
    server.once("error", fail);
    server.listen(port, "127.0.0.1", () => done({ url: `https://localhost:${port}`, close: () => new Promise((closed) => server.close(() => closed())) }));
  });
}

const CAPTION = (title, line) => {
  let el = document.getElementById("__verification");
  if (!el) {
    el = document.createElement("div");
    el.id = "__verification";
    el.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:rgba(17,24,39,.94);color:#fff;font:15px/1.4 system-ui,sans-serif;padding:10px 16px;pointer-events:none";
    document.documentElement.appendChild(el);
  }
  el.innerHTML = "";
  const head = document.createElement("div");
  head.style.cssText = "font-weight:700;color:#fbbf24";
  head.textContent = title;
  const body = document.createElement("div");
  body.textContent = line;
  el.append(head, body);
};

async function runScenario({ playwright, plan, ci, app, appContext, outDir }) {
  const { scenario, browser, size } = plan;
  const meta = scenario.meta;
  const name = `${meta.id}-${browser}${size === "phone" ? "-phone" : ""}`;
  const videoDir = join(outDir, `.raw-${name}`);
  const time = scenarioTime(meta);
  const result = { id: meta.id, title: meta.title, criteria: meta.criteria ?? [], browser, size, now: time?.label ?? null, ok: false, checks: [], error: null, video: null };
  let instance;
  try {
    instance = await playwright[browser].launch();
  } catch (error) {
    result.error = `${browser} could not start: ${String(error?.message ?? error).split("\n")[0].slice(0, 200)}`;
    return result;
  }
  const options = size === "phone" ? PHONE : DESKTOP;
  const context = await instance.newContext({ ...options, ignoreHTTPSErrors: true, recordVideo: { dir: videoDir, size: options.viewport } });
  const page = await context.newPage();
  page.setDefaultTimeout(15_000);
  if (time) await page.clock.setFixedTime(new Date(time.iso));
  const step = async (title, line, pause = 1800) => {
    try {
      await page.evaluate(CAPTION, title, line);
    } catch {
      // A page that is navigating has no document yet; the next step shows its caption.
    }
    await page.waitForTimeout(pause);
  };
  const check = async (label, condition) => {
    const ok = await checkPassed(condition);
    result.checks.push({ label, ok });
    if (!ok) await step("CHECK FAILED", label, 2500);
    return ok;
  };
  const redeploy = async () => {
    await stopApp(app.current);
    if (ci.build) sh(ci.build, { ...appContext, label: "build (redeploy)" });
    app.current = startApp(ci, appContext);
    await app.current.ready;
  };
  try {
    await scenario.run({ page, baseUrl: appContext.browserUrl ?? appContext.baseUrl, env: { ...appContext.ciEnv }, step, check, redeploy });
    result.ok = result.checks.length > 0 && result.checks.every((entry) => entry.ok);
    if (result.checks.length === 0) result.error = "the scenario recorded no checks";
  } catch (error) {
    result.error = String(error?.message ?? error).split("\n")[0].slice(0, 300);
    await step("SCENARIO STOPPED", result.error, 2500).catch(() => undefined);
  } finally {
    await context.close();
    await instance.close();
  }
  const raw = existsSync(videoDir) ? readdirSync(videoDir).find((file) => file.endsWith(".webm")) : null;
  if (raw) {
    renameSync(join(videoDir, raw), join(outDir, `${name}.webm`));
    result.video = `${name}.webm`;
  }
  rmSync(videoDir, { recursive: true, force: true });
  return result;
}

// What sets a run's database up before it starts: the project's reset
// command before every run, the first one included; without one, the build
// again for every run after the first (the first run follows the build that
// ran just before it). null: nothing to run.
export function setupBeforeRun(ci, { first }) {
  if (ci.reset) return { command: ci.reset, label: "reset" };
  if (!first && ci.build) return { command: ci.build, label: "build (fresh database)" };
  return null;
}

export async function verifyProject(id, { outDir, playwright, source = join(root, "projects", id), log = console.log }) {
  const ci = readCiConfig(source);
  const files = scenarioFiles(source);
  if (!ci.start) return { project: id, status: "not-applicable", reason: "ci.json has no start command", results: [] };
  if (files.length === 0) return { project: id, status: "not-applicable", reason: "no tests/e2e/*.scenario.mjs", results: [] };
  const work = mkdtempSync(join(tmpdir(), `verify-${id}-`));
  const cwd = join(work, "project");
  cpSync(source, cwd, { recursive: true });
  const projectOut = join(outDir, id);
  mkdirSync(projectOut, { recursive: true });
  const baseUrl = `http://localhost:${ci.port}`;
  let database = null;
  let front = null;
  const app = { current: null };
  try {
    database = ci.services.includes("postgres") ? startPostgres(work) : null;
    const env = commandEnv(cwd, { ...process.env, ...ci.env, ...(database?.env ?? {}), PORT: String(ci.port), NEXT_TELEMETRY_DISABLED: "1" });
    front = await startHttpsFront(work, { appPort: ci.port, port: ci.port + 1000 });
    const appContext = { cwd, env, baseUrl, browserUrl: front.url, ciEnv: ci.env };
    if (ci.install) sh(ci.install, { ...appContext, label: "install" });
    if (ci.build) sh(ci.build, { ...appContext, label: "build" });
    const scenarios = [];
    for (const file of files) {
      const copy = join(cwd, "tests", "e2e", file.split("/").pop());
      const module = await import(pathToFileURL(copy).href);
      if (typeof module.default !== "function" || !module.scenario?.id) throw new Error(`${file.split("/").pop()} must export scenario { id, title } and a default function`);
      scenarioTime(module.scenario);
      scenarios.push({ meta: module.scenario, run: module.default });
    }
    const results = [];
    let first = true;
    for (const plan of verificationPlan(ci, scenarios)) {
      // Each run starts as a person opening a fresh deployment would: an
      // empty database, set up again by the project's reset command (or its
      // build command), and a newly started app.
      // The first run too (nrct-ecert, 18 Dec 2026): its database is empty
      // after the build, so without the reset its seed is missing and the
      // first scenario's sign-in failed.
      const prepare = database ? setupBeforeRun(ci, { first }) : null;
      if (prepare) {
        database.reset();
        sh(prepare.command, { ...appContext, label: prepare.label });
      }
      first = false;
      const runContext = { ...appContext, env: scenarioEnv(appContext.env, plan.scenario.meta) };
      app.current = startApp(ci, runContext);
      await app.current.ready;
      log(`# scenario ${plan.scenario.meta.id} in ${plan.browser} (${plan.size})${runContext.env.KARANT_NOW ? ` at ${runContext.env.KARANT_NOW}` : ""}`);
      results.push(await runScenario({ playwright, plan, ci, app, appContext: runContext, outDir: projectOut }));
      await stopApp(app.current);
    }
    const counts = summarize(results);
    return { project: id, status: counts.ok ? "passed" : "failed", reason: "", results };
  } catch (error) {
    return { project: id, status: "failed", reason: String(error?.message ?? error).split("\n")[0].slice(0, 300), results: [] };
  } finally {
    await stopApp(app.current);
    await front?.close();
    database?.stop();
    removeWork(work);
  }
}

function loadPlaywright() {
  const from = process.env.PLAYWRIGHT_MODULE_DIR;
  const require = createRequire(from ? join(from, "package.json") : import.meta.url);
  return require("playwright");
}

async function main([command, list, outDir]) {
  // comment <out-dir>: the pull request comment for a finished run.
  if (command === "comment") {
    const dir = list;
    const data = existsSync(join(dir, "verification.json")) ? JSON.parse(readFileSync(join(dir, "verification.json"), "utf8")) : { commit: process.env.VERIFY_COMMIT ?? "", reports: [] };
    const summary = existsSync(join(dir, "verification.md")) ? readFileSync(join(dir, "verification.md"), "utf8") : "The verification did not finish; see the run's log.";
    process.stdout.write(`${renderVerificationComment(data, summary)}\n`);
    return;
  }
  if (command !== "run" || !outDir) {
    console.error("usage: project-verify.mjs run <projects-json> <out-dir>");
    process.exit(2);
  }
  mkdirSync(outDir, { recursive: true });
  const playwright = loadPlaywright();
  const commit = process.env.VERIFY_COMMIT ?? "";
  const runUrl = process.env.VERIFY_RUN_URL ?? "";
  const reports = [];
  for (const id of JSON.parse(list || "[]")) {
    const report = await verifyProject(id, { outDir, playwright });
    reports.push({ ...report, commit });
    console.log(renderSummary({ ...report, commit, runUrl }));
  }
  writeFileSync(join(outDir, "verification.json"), `${JSON.stringify({ commit, runUrl, reports }, null, 2)}\n`);
  writeFileSync(join(outDir, "verification.md"), `${reports.map((report) => renderSummary({ ...report, commit, runUrl })).join("\n\n")}\n`);
  process.exit(reports.some((report) => report.status === "failed") ? 1 : 0);
}

if (process.argv[1] === new URL(import.meta.url).pathname) await main(process.argv.slice(2));
