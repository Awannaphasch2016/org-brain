// Builds every agent on its own, the way Vercel builds each service. The root
// `eve build` does not apply the checks a single agent's build applies: on
// 2026-11-30 a workflow tool that reached node:crypto passed `pnpm check` and
// then failed every production build until it was fixed.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const eve = join(root, "node_modules", "eve", "bin", "eve.js");
const agents = readdirSync(join(root, "agents")).filter((name) => existsSync(join(root, "agents", name, "agent", "agent.ts"))).sort();
const only = process.argv.slice(2);
const failed = [];
for (const agent of agents) {
  if (only.length && !only.includes(agent)) continue;
  const started = Date.now();
  const build = () => spawnSync(process.execPath, [eve, "build", "--skip-sandbox-prewarm"], { cwd: join(root, "agents", agent), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  let run = build();
  // A build reads the gateway's model list over the network. One failed fetch
  // is retried, so a network blip does not fail the check (CI, 2026-11-30).
  if (run.status !== 0 && /Failed to load AI Gateway model metadata/.test(`${run.stdout}${run.stderr}`)) run = build();
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  // The build output is only needed to prove the agent builds. Left in place
  // it is picked up by the tests that walk the repository.
  for (const leftover of [".output", ".vercel", ".eve"]) rmSync(join(root, "agents", agent, leftover), { recursive: true, force: true });
  if (run.status === 0) {
    console.log(`ok   ${agent} (${seconds}s)`);
    continue;
  }
  failed.push(agent);
  const output = `${run.stdout ?? ""}\n${run.stderr ?? ""}`.split("\n").filter((line) => !/^\s*[├└]/.test(line));
  console.error(`FAIL ${agent} (${seconds}s)\n${output.slice(-40).join("\n")}`);
}
if (failed.length) {
  console.error(`\n${failed.length} agent build(s) failed: ${failed.join(", ")}`);
  process.exit(1);
}
