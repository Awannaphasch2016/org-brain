// Builds every agent on its own, the way Vercel builds each service. The root
// `eve build` does not apply the checks a single agent's build applies: on
// 2026-11-30 a workflow tool that reached node:crypto passed `pnpm check` and
// then failed every production build until it was fixed.
//
// Each agent is built twice:
// 1. In full, without the sandbox step (--skip-sandbox-prewarm). This proves
//    that the agent compiles and bundles.
// 2. As Vercel builds it (VERCEL=1), up to its sandbox templates. Before Eve
//    makes a template, it checks the agent's sandbox graph. On 2026-12-08 a
//    grader subagent that shared its lead's sandbox and had a skill passed
//    `pnpm check` and then failed the Vercel build of pull request #392 in that
//    check. Making a template needs Vercel's token. The token is set empty
//    here, so this build never makes a sandbox: once the graph passes, Eve
//    stops each template with "VERCEL_OIDC_TOKEN is missing", which is the
//    expected end.
//
// Agents are built side by side, up to BUILD_AGENTS_JOBS at a time (default:
// one per CPU, at most 4; on 4 CPUs 13 agents took 54 s instead of 113 s); each agent's two builds stay in
// order, and its report is printed when it finishes (owner, 21 Dec 2026:
// speed up pnpm check).
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { existsSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const eve = join(root, "node_modules", "eve", "bin", "eve.js");
const agents = readdirSync(join(root, "agents")).filter((name) => existsSync(join(root, "agents", name, "agent", "agent.ts"))).sort();
const only = process.argv.slice(2);
const TOKEN_MISSING = /VERCEL_OIDC_TOKEN is missing/;
const outputOf = (run) => `${run.stdout ?? ""}\n${run.stderr ?? ""}`;

function runEve(agent, args, env) {
  return new Promise((resolveRun) => {
    const child = spawn(process.execPath, [eve, "build", ...args], { cwd: join(root, "agents", agent), env });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("close", (status) => resolveRun({ status, stdout, stderr }));
    child.on("error", (error) => resolveRun({ status: 1, stdout, stderr: `${stderr}\n${error.message}` }));
  });
}

async function build(agent, args, env = process.env) {
  let run = await runEve(agent, args, env);
  // A build reads the gateway's model list over the network. One failed fetch
  // is retried, so a network blip does not fail the check (CI, 2026-11-30).
  if (run.status !== 0 && /Failed to load AI Gateway model metadata/.test(outputOf(run))) run = await runEve(agent, args, env);
  // The build output is only needed to prove the agent builds. Left in place
  // it is picked up by the tests that walk the repository.
  for (const leftover of [".output", ".vercel", ".eve"]) rmSync(join(root, "agents", agent, leftover), { recursive: true, force: true });
  return run;
}

// The sandbox templates Eve tried to make. The check passed when it reached
// them all and stopped only for the missing token.
function sandboxCheckResult(status, output) {
  if (status === 0) return { ok: true, templates: 0 };
  const templates = [...output.matchAll(/failed to initialize sandbox template "([^"]+)" on provider "([^"]+)": ([^\n]*)/g)];
  const lastLine = output.trim().split("\n").at(-1) ?? "";
  const ok = templates.length > 0 && templates.every((match) => TOKEN_MISSING.test(match[3])) && TOKEN_MISSING.test(lastLine);
  return { ok, templates: templates.length };
}

async function check(agent) {
  const started = Date.now();
  const full = await build(agent, ["--skip-sandbox-prewarm"]);
  let problem = full.status === 0 ? null : { stage: "build", output: outputOf(full) };
  let sandbox = null;
  if (!problem) {
    const run = await build(agent, [], { ...process.env, VERCEL: "1", VERCEL_OIDC_TOKEN: "" });
    sandbox = sandboxCheckResult(run.status, outputOf(run));
    if (!sandbox.ok) problem = { stage: "sandbox check, as on Vercel", output: outputOf(run) };
  }
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  if (!problem) {
    console.log(`ok   ${agent} (${seconds}s, ${sandbox.templates} sandbox template(s) checked)`);
    return true;
  }
  const output = problem.output.split("\n").filter((line) => !/^\s*[├└]/.test(line));
  console.error(`FAIL ${agent} (${seconds}s, ${problem.stage})\n${output.slice(-40).join("\n")}`);
  return false;
}

function jobCount(env = process.env, cpus = availableParallelism()) {
  const asked = Number.parseInt(env.BUILD_AGENTS_JOBS ?? "", 10);
  if (Number.isInteger(asked) && asked > 0) return asked;
  return Math.max(1, Math.min(4, cpus));
}

const selected = agents.filter((agent) => !only.length || only.includes(agent));
const queue = [...selected];
const failed = [];
const started = Date.now();
const jobs = jobCount();
await Promise.all(
  Array.from({ length: Math.min(jobs, queue.length) }, async () => {
    for (let agent = queue.shift(); agent; agent = queue.shift()) if (!(await check(agent))) failed.push(agent);
  }),
);
console.log(`${selected.length - failed.length} of ${selected.length} agent(s) built in ${((Date.now() - started) / 1000).toFixed(1)}s, ${jobs} at a time`);
if (failed.length) {
  console.error(`\n${failed.length} agent build(s) failed: ${failed.sort().join(", ")}`);
  process.exit(1);
}
