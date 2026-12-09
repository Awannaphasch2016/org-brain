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
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const eve = join(root, "node_modules", "eve", "bin", "eve.js");
const agents = readdirSync(join(root, "agents")).filter((name) => existsSync(join(root, "agents", name, "agent", "agent.ts"))).sort();
const only = process.argv.slice(2);
const TOKEN_MISSING = /VERCEL_OIDC_TOKEN is missing/;
const outputOf = (run) => `${run.stdout ?? ""}\n${run.stderr ?? ""}`;

function build(agent, args, env = process.env) {
  const once = () => spawnSync(process.execPath, [eve, "build", ...args], { cwd: join(root, "agents", agent), encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env });
  let run = once();
  // A build reads the gateway's model list over the network. One failed fetch
  // is retried, so a network blip does not fail the check (CI, 2026-11-30).
  if (run.status !== 0 && /Failed to load AI Gateway model metadata/.test(outputOf(run))) run = once();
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

const failed = [];
for (const agent of agents) {
  if (only.length && !only.includes(agent)) continue;
  const started = Date.now();
  const full = build(agent, ["--skip-sandbox-prewarm"]);
  let problem = full.status === 0 ? null : { stage: "build", output: outputOf(full) };
  let sandbox = null;
  if (!problem) {
    const run = build(agent, [], { ...process.env, VERCEL: "1", VERCEL_OIDC_TOKEN: "" });
    sandbox = sandboxCheckResult(run.status, outputOf(run));
    if (!sandbox.ok) problem = { stage: "sandbox check, as on Vercel", output: outputOf(run) };
  }
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  if (!problem) {
    console.log(`ok   ${agent} (${seconds}s, ${sandbox.templates} sandbox template(s) checked)`);
    continue;
  }
  failed.push(agent);
  const output = problem.output.split("\n").filter((line) => !/^\s*[├└]/.test(line));
  console.error(`FAIL ${agent} (${seconds}s, ${problem.stage})\n${output.slice(-40).join("\n")}`);
}
if (failed.length) {
  console.error(`\n${failed.length} agent build(s) failed: ${failed.join(", ")}`);
  process.exit(1);
}
