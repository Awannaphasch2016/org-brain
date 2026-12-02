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
// result; redeploy() stops the app, runs the build command again, and starts
// it, as a redeploy would. A scenario file imports nothing.
import { spawn, spawnSync } from "node:child_process";
import { request as httpRequest } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { renderVerificationComment } from "../lib/verification.mjs";
import { readCiConfig } from "./project-ci.mjs";

const root = resolve(import.meta.dirname, "..");
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const DESKTOP = { viewport: { width: 1280, height: 860 } };

export function scenarioFiles(projectDir) {
  const dir = join(projectDir, "tests", "e2e");
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((name) => /\.scenario\.mjs$/.test(name)).sort().map((name) => join(dir, name));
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
      lines.push(`| ${result.id} ${result.title} | ${result.browser} | ${result.size} | ${result.ok ? "pass" : "fail"} | ${failed.join("; ").replace(/\|/g, "/") || "none"} |`);
    }
  }
  if (runUrl) lines.push("", `Videos: the \`verification\` artifact of ${runUrl}`);
  return lines.join("\n");
}

function sh(command, { cwd, env, label }) {
  console.log(`# ${label}: ${command}`);
  const result = spawnSync("bash", ["-c", command], { cwd, env, stdio: "inherit" });
  if (result.status !== 0) throw new Error(`${label} failed (exit ${result.status})`);
}

// A local Postgres over TLS, as a managed host would offer it. Uses the
// PostgreSQL installed on the runner; returns the connection settings.
// What a project's build and start see of the check's Postgres. Both names
// point at the same database: projects run migrations and other session-level
// work on DATABASE_URL_UNPOOLED, as on their Vercel deployments
// (knowledge/guidelines/architecture-design.md, Storage). Live 2026-12-02: a
// build that migrates on DATABASE_URL_UNPOOLED failed here with only
// DATABASE_URL set, and the Tester recorded it as a product defect.
export const VERIFY_DATABASE_URL = "postgres://app:verify@localhost:54329/verify";

export function postgresEnv(workDir) {
  return {
    DATABASE_URL: VERIFY_DATABASE_URL,
    DATABASE_URL_UNPOOLED: VERIFY_DATABASE_URL,
    PGSSLROOTCERT: `${workDir}/postgres-ca.crt`,
    NODE_EXTRA_CA_CERTS: `${workDir}/postgres-ca.crt`,
  };
}

export function startPostgres(workDir) {
  // Any installed version; the newest first.
  const versions = existsSync("/usr/lib/postgresql") ? readdirSync("/usr/lib/postgresql").filter((name) => /^\d+$/.test(name)).sort((a, b) => Number(b) - Number(a)) : [];
  const bin = versions.map((version) => `/usr/lib/postgresql/${version}/bin`).find((dir) => existsSync(`${dir}/initdb`));
  if (!bin) throw new Error("PostgreSQL is not installed on this runner");
  const dir = join(workDir, "postgres");
  mkdirSync(join(dir, "certs"), { recursive: true });
  const certs = join(dir, "certs");
  const run = (command) => {
    const result = spawnSync("bash", ["-c", command], { encoding: "utf8" });
    if (result.status !== 0) throw new Error(`${command.split(" ")[0]} failed: ${result.stderr}`);
  };
  run(`cd ${certs} && openssl req -x509 -newkey rsa:2048 -nodes -keyout ca.key -out ca.crt -days 2 -subj "/CN=Verification CA" 2>/dev/null`);
  run(`cd ${certs} && openssl req -newkey rsa:2048 -nodes -keyout server.key -out server.csr -subj "/CN=localhost" 2>/dev/null`);
  writeFileSync(join(certs, "ext.cnf"), "subjectAltName=DNS:localhost,IP:127.0.0.1\n");
  run(`cd ${certs} && openssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out server.crt -days 2 -extfile ext.cnf 2>/dev/null`);
  chmodSync(join(certs, "server.key"), 0o600);
  writeFileSync(join(dir, "password"), "verify\n");
  // The runner's temporary folder must be readable by the postgres user.
  const asPostgres = process.getuid?.() === 0 ? (command) => `su postgres -c '${command}'` : (command) => `sudo -u postgres bash -c '${command}'`;
  run(process.getuid?.() === 0 ? `chown -R postgres:postgres ${dir} && chmod 755 ${workDir}` : `sudo chown -R postgres:postgres ${dir} && chmod 755 ${workDir}`);
  run(asPostgres(`${bin}/initdb -D ${dir}/data -A scram-sha-256 --pwfile=${dir}/password -U app >/dev/null`));
  const conf = [`port = 54329`, `listen_addresses = '127.0.0.1'`, `ssl = on`, `ssl_cert_file = '${certs}/server.crt'`, `ssl_key_file = '${certs}/server.key'`, `unix_socket_directories = '${dir}'`].join("\n");
  writeFileSync(join(workDir, "postgres-extra.conf"), `${conf}\n`);
  run(asPostgres(`cat ${workDir}/postgres-extra.conf >> ${dir}/data/postgresql.conf`));
  run(asPostgres(`${bin}/pg_ctl -D ${dir}/data -l ${dir}/log -w start >/dev/null`));
  run(`PGPASSWORD=verify psql "host=127.0.0.1 port=54329 user=app dbname=postgres sslmode=require" -qc "create database verify"`);
  run(process.getuid?.() === 0 ? `cp ${certs}/ca.crt ${workDir}/postgres-ca.crt && chmod 644 ${workDir}/postgres-ca.crt` : `sudo cp ${certs}/ca.crt ${workDir}/postgres-ca.crt && sudo chmod 644 ${workDir}/postgres-ca.crt`);
  const admin = `PGPASSWORD=verify psql "host=127.0.0.1 port=54329 user=app dbname=postgres sslmode=require" -q`;
  return {
    reset: () => run(`${admin} -c "drop database if exists verify with (force)" -c "create database verify"`),
    env: postgresEnv(workDir),
    stop: () => spawnSync("bash", ["-c", asPostgres(`${bin}/pg_ctl -D ${dir}/data -m fast stop >/dev/null`)]),
  };
}

function startApp(ci, { cwd, env, baseUrl }) {
  console.log(`# start: ${ci.start}`);
  // Its own process group, so stopping it also stops what the command started
  // (npx, for example, starts the server as a child).
  const child = spawn("bash", ["-c", `exec ${ci.start}`], { cwd, env, stdio: ["ignore", "inherit", "inherit"], detached: true });
  return {
    child,
    baseUrl,
    ready: (async () => {
      for (let attempt = 0; attempt < 120; attempt += 1) {
        if (child.exitCode !== null) throw new Error(`the app exited (code ${child.exitCode}) before it answered`);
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
  if (app.child.exitCode === null) {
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
  const result = { id: meta.id, title: meta.title, criteria: meta.criteria ?? [], browser, size, ok: false, checks: [], error: null, video: null };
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
  const step = async (title, line, pause = 1800) => {
    try {
      await page.evaluate(CAPTION, title, line);
    } catch {
      // A page that is navigating has no document yet; the next step shows its caption.
    }
    await page.waitForTimeout(pause);
  };
  const check = async (label, condition) => {
    let ok = false;
    try {
      ok = Boolean(await condition());
    } catch {
      ok = false;
    }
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
    const env = { ...process.env, ...ci.env, ...(database?.env ?? {}), PORT: String(ci.port), NEXT_TELEMETRY_DISABLED: "1" };
    front = await startHttpsFront(work, { appPort: ci.port, port: ci.port + 1000 });
    const appContext = { cwd, env, baseUrl, browserUrl: front.url, ciEnv: ci.env };
    if (ci.install) sh(ci.install, { ...appContext, label: "install" });
    if (ci.build) sh(ci.build, { ...appContext, label: "build" });
    const scenarios = [];
    for (const file of files) {
      const copy = join(cwd, "tests", "e2e", file.split("/").pop());
      const module = await import(pathToFileURL(copy).href);
      if (typeof module.default !== "function" || !module.scenario?.id) throw new Error(`${file.split("/").pop()} must export scenario { id, title } and a default function`);
      scenarios.push({ meta: module.scenario, run: module.default });
    }
    const results = [];
    let first = true;
    for (const plan of verificationPlan(ci, scenarios)) {
      // Each run starts as a person opening a fresh deployment would: an
      // empty database, set up again by the project's reset command (or its
      // build command), and a newly started app.
      if (!first && database) {
        database.reset();
        const again = ci.reset || ci.build;
        if (again) sh(again, { ...appContext, label: ci.reset ? "reset" : "build (fresh database)" });
      }
      first = false;
      app.current = startApp(ci, appContext);
      await app.current.ready;
      log(`# scenario ${plan.scenario.meta.id} in ${plan.browser} (${plan.size})`);
      results.push(await runScenario({ playwright, plan, ci, app, appContext, outDir: projectOut }));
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

// The database folder belongs to the postgres user; cleaning up never fails
// the verification.
function removeWork(work) {
  try {
    rmSync(work, { recursive: true, force: true });
  } catch {
    spawnSync("bash", ["-c", `${process.getuid?.() === 0 ? "" : "sudo "}rm -rf '${work}'`]);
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
