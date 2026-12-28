// Owner, 23 Dec 2026 (CD-080): every session that is launched has Claude-Mem and the
// other environment updates, and the set-up of a cloud machine is tested. A
// session that started outside the org-brain folder never ran the check that
// reports a missing update, so on such a machine nothing was ever installed.
//
// These tests run the real scripts in cloud-env/ inside a throwaway home
// folder with fake updates. Nothing is installed on the machine that runs
// them: no test runs a real update's `apply`, and the setup script is run with
// its two fixed system paths pointed into the throwaway folder.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { listEnvUpdates, parseEnvUpdateLines } from "../scripts/agentctl.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CLOUD_ENV = join(ROOT, "cloud-env");
const made = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});

// A throwaway machine: a home folder, a folder that holds the checkouts (the
// setup script starts there), and an org-brain checkout holding the real
// runner and hook scripts with fake updates beside them.
function machine(updates = {}) {
  const base = mkdtempSync(join(tmpdir(), "cloud-env-"));
  made.push(base);
  const home = join(base, "home");
  const checkouts = join(base, "checkouts");
  const bin = join(base, "bin");
  const repo = join(checkouts, "org-brain");
  mkdirSync(home, { recursive: true });
  mkdirSync(bin, { recursive: true });
  mkdirSync(join(repo, "cloud-env", "updates"), { recursive: true });
  for (const name of ["apply-updates.sh", "install-session-hook.sh", "session-start.sh"]) {
    cpSync(join(CLOUD_ENV, name), join(repo, "cloud-env", name));
  }
  for (const [id, behaviour] of Object.entries(updates)) {
    const apply = behaviour === "fails" ? 'echo "the install broke" >&2; return 1' : 'printf "%s" "${ENV_UPDATE_CONTEXT:-}" >"$mark"';
    writeFileSync(
      join(repo, "cloud-env", "updates", `${id}.sh`),
      `#!/usr/bin/env bash\n# title: fake update ${id}\nmark="$HOME/installed-${id}"\ncheck() { [ -f "$mark" ]; }\napply() { ${apply}; }\n"\${1:?usage: $0 check|apply}"\n`,
    );
  }
  // A stand-in for npm, so nothing is fetched or installed.
  writeFileSync(join(bin, "npm"), '#!/bin/sh\necho "$@" >>"$HOME/npm-calls"\n');
  chmodSync(join(bin, "npm"), 0o755);
  const env = { HOME: home, PATH: `${bin}:/usr/bin:/bin`, LANG: "C" };
  const run = (args, options = {}) =>
    spawnSync("bash", args, { cwd: options.cwd ?? checkouts, env: { ...env, ...options.env }, input: options.input ?? "", encoding: "utf8", timeout: 60_000 });
  return {
    base,
    home,
    checkouts,
    bin,
    repo,
    run,
    runner: (extra = [], options) => run([join(repo, "cloud-env", "apply-updates.sh"), ...extra], options),
    installed: (id) => existsSync(join(home, `installed-${id}`)),
    state: (id) => join(home, ".claude", "env-updates", id),
    settings: () => JSON.parse(readFileSync(join(home, ".claude", "settings.json"), "utf8")),
  };
}

async function eventually(check, what, ms = 15_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return;
    await new Promise((done) => setTimeout(done, 100));
  }
  assert.fail(`${what} did not happen within ${ms} ms`);
}

// ---- the runner: cloud-env/apply-updates.sh ----

test("the runner applies what a machine lacks, in order, and says so line by line", () => {
  const m = machine({ "0001-first": "works", "0002-second": "works" });
  const first = m.runner();
  assert.equal(first.status, 0, first.stderr);
  assert.deepEqual(
    parseEnvUpdateLines(first.stdout).map((r) => [r.id, r.status]),
    [
      ["0001-first", "applied"],
      ["0002-second", "applied"],
    ],
    "agentctl reads the runner's lines, so they must stay in the form it parses",
  );
  assert.ok(m.installed("0001-first") && m.installed("0002-second"));
  assert.match(readFileSync(m.state("0001-first"), "utf8"), /^applied\t/);

  const second = m.runner();
  assert.equal(second.status, 0);
  assert.deepEqual(
    parseEnvUpdateLines(second.stdout).map((r) => r.status),
    ["present", "present"],
    "a second run installs nothing",
  );
});

test("a failing update is reported, exits 1, and does not stop the updates after it", () => {
  const m = machine({ "0001-broken": "fails", "0002-fine": "works" });
  const done = m.runner();
  assert.equal(done.status, 1);
  const [broken, fine] = parseEnvUpdateLines(done.stdout);
  assert.equal(broken.status, "failed");
  assert.match(broken.detail, /the install broke/, "the end of the update's own output is the detail");
  assert.equal(fine.status, "applied");
  assert.ok(m.installed("0002-fine"));
  assert.match(readFileSync(m.state("0001-broken"), "utf8"), /^failed\t/);
});

test("--check installs nothing and names what is missing", () => {
  const m = machine({ "0001-first": "works" });
  const done = m.runner(["--check"]);
  assert.equal(done.status, 0);
  assert.deepEqual(parseEnvUpdateLines(done.stdout).map((r) => [r.id, r.status]), [["0001-first", "missing"]]);
  assert.equal(m.installed("0001-first"), false);
  assert.equal(existsSync(m.state("0001-first")), false, "a missing update is not written down as an outcome");
});

test("--only applies one update, and an unknown option is refused", () => {
  const m = machine({ "0001-first": "works", "0002-second": "works" });
  const only = m.runner(["--only", "0002-second"]);
  assert.equal(only.status, 0);
  assert.deepEqual(parseEnvUpdateLines(only.stdout).map((r) => r.id), ["0002-second"]);
  assert.equal(m.installed("0001-first"), false);
  // A bare --only used to loop for ever: `shift 2` fails with one argument left.
  const bare = m.runner(["--only"]);
  assert.equal(bare.status, 2, "a bare --only is refused, not looped on");
  assert.match(bare.stderr, /--only needs an update id/);
  const unknown = m.runner(["--everything"]);
  assert.equal(unknown.status, 2);
  assert.match(unknown.stderr, /unknown option/);
});

test("two runs never install at once: a held lock is waited for, then given up on", () => {
  const m = machine({ "0001-first": "works" });
  const lock = join(m.home, ".claude", "env-updates", ".lock");
  mkdirSync(lock, { recursive: true });
  const blocked = m.runner([], { env: { ENV_UPDATE_LOCK_WAIT: "1" } });
  assert.equal(blocked.status, 3);
  assert.match(blocked.stderr, /another run of the environment updates/);
  assert.equal(m.installed("0001-first"), false, "nothing is applied while another run holds the lock");
  assert.equal(m.runner(["--check"], { env: { ENV_UPDATE_LOCK_WAIT: "1" } }).status, 0, "a check never waits for the lock");
});

test("a lock left by a run that died is taken over, and a finished run leaves no lock", () => {
  const m = machine({ "0001-first": "works" });
  const lock = join(m.home, ".claude", "env-updates", ".lock");
  mkdirSync(lock, { recursive: true });
  const aged = spawnSync("touch", ["-d", "2 hours ago", lock]);
  assert.equal(aged.status, 0);
  const done = m.runner([], { env: { ENV_UPDATE_LOCK_WAIT: "1" } });
  assert.equal(done.status, 0, done.stderr);
  assert.ok(m.installed("0001-first"));
  assert.equal(existsSync(lock), false);
});

// ---- the real updates in cloud-env/updates/ ----

test("every update has an id, a title, a check and an apply, and a bare machine lacks it", () => {
  const files = readdirSync(join(CLOUD_ENV, "updates")).filter((name) => name.endsWith(".sh"));
  assert.ok(files.length >= 1);
  assert.deepEqual(
    listEnvUpdates(ROOT).map((u) => `${u.id}.sh`),
    files.sort(),
    "every script in the folder is one agentctl lists",
  );
  const m = machine();
  for (const name of files) {
    const path = join(CLOUD_ENV, "updates", name);
    const text = readFileSync(path, "utf8");
    assert.match(name, /^[0-9]{4}-[a-z0-9-]+\.sh$/, name);
    assert.match(text, /^# title: .+$/m, `${name} has a title line`);
    assert.match(text, /^check\(\) \{$/m, `${name} has a check`);
    assert.match(text, /^apply\(\) \{$/m, `${name} has an apply`);
    assert.equal(spawnSync("bash", ["-n", path]).status, 0, `${name} is valid bash`);
    assert.notEqual(m.run([path, "check"]).status, 0, `${name}: a bare machine must count as lacking it`);
  }
});

// The check is not run whole here: the update puts /opt/node24/bin first on PATH,
// so on a machine with AgentMail installed it would find the real CLI, not a fake.
test("the AgentMail update's check takes 1.10.30 for a different version than 1.10.3", () => {
  const text = readFileSync(join(CLOUD_ENV, "updates", "0002-agentmail-cli.sh"), "utf8");
  const line = text.match(/agentmail --version 2>\/dev\/null \| (grep [^|]+?) \|\| return 1/);
  assert.ok(line, "the check compares the CLI's version with grep");
  const matches = (output) => spawnSync("bash", ["-c", `VERSION=1.10.3; echo "${output}" | ${line[1]}`]).status === 0;
  assert.equal(matches("agentmail 1.10.3"), true, "the pinned version is in place");
  assert.equal(matches("agentmail 1.10.30"), false, "1.10.30 is another version");
  assert.equal(matches("agentmail 1x10x3"), false, "a dot is a dot");
});

test("the Claude-Mem update pins its version, starts no daemon during set-up and sends no usage data", () => {
  const text = readFileSync(join(CLOUD_ENV, "updates", "0001-claude-mem.sh"), "utf8");
  assert.match(text, /^VERSION=\d+\.\d+\.\d+$/m);
  assert.match(text, /claude-mem@\$VERSION" install .*--no-auto-start/);
  assert.match(text, /telemetry disable/);
  assert.match(text, /ENV_UPDATE_CONTEXT:-\}" != "setup"/);
});

// ---- the hook every session runs: install-session-hook.sh and session-start.sh ----

test("the session hook is registered once, keeps what the settings already hold, and follows a moved checkout", () => {
  const m = machine({ "0001-first": "works" });
  mkdirSync(join(m.home, ".claude"), { recursive: true });
  writeFileSync(
    join(m.home, ".claude", "settings.json"),
    JSON.stringify({ permissions: { allow: ["mcp__Figma"] }, hooks: { SessionStart: [{ hooks: [{ type: "command", command: "echo other" }] }], Stop: [] } }),
  );
  const install = join(m.repo, "cloud-env", "install-session-hook.sh");
  assert.equal(m.run([install, m.repo]).status, 0);
  assert.equal(m.run([install, m.repo]).status, 0);
  const settings = m.settings();
  const commands = settings.hooks.SessionStart.flatMap((group) => group.hooks.map((hook) => hook.command));
  assert.deepEqual(commands, ["echo other", `bash "${m.repo}/cloud-env/session-start.sh"`]);
  assert.deepEqual(settings.permissions.allow, ["mcp__Figma"]);
  assert.deepEqual(settings.hooks.Stop, []);

  const moved = join(m.checkouts, "elsewhere");
  cpSync(m.repo, moved, { recursive: true });
  assert.equal(m.run([install, moved]).status, 0);
  const after = m.settings().hooks.SessionStart.flatMap((group) => group.hooks.map((hook) => hook.command));
  assert.deepEqual(after, ["echo other", `bash "${moved}/cloud-env/session-start.sh"`]);

  assert.equal(m.run([install, "org-brain"]).status, 2, "a relative path would break when a session starts in another folder");
  assert.equal(m.run([install, join(m.base, "nothing-here")]).status, 2);
});

test("a session that starts on a machine lacking an update gets it installed, from any folder", async () => {
  const m = machine({ "0001-first": "works" });
  assert.equal(m.run([join(m.repo, "cloud-env", "install-session-hook.sh"), m.repo]).status, 0);
  const [command] = m.settings().hooks.SessionStart.flatMap((group) => group.hooks.map((hook) => hook.command));
  // Claude Code runs the registered command with the hook's JSON on stdin. The
  // session here starts in the home folder, not in the org-brain checkout.
  const started = m.run(["-c", command], { cwd: m.home, input: JSON.stringify({ session_id: "s1", hook_event_name: "SessionStart" }) });
  assert.equal(started.status, 0, started.stderr);
  assert.match(started.stdout, /this machine lacked 0001-first/);
  assert.match(started.stdout, /installed in the background/);
  await eventually(() => m.installed("0001-first"), "the background install");
  await eventually(() => !existsSync(join(m.home, ".claude", "env-updates", ".lock")), "the release of the lock");

  const again = m.run(["-c", command], { cwd: m.home, input: "{}" });
  assert.equal(again.status, 0);
  assert.equal(again.stdout, "", "a machine that has everything is told nothing");
});

// ---- the setup script of the cloud environment: cloud-env/setup-script.sh ----

const SETUP = readFileSync(join(CLOUD_ENV, "setup-script.sh"), "utf8");

test("the setup script fits what a cloud environment accepts and holds no secret", () => {
  const lines = SETUP.split("\n");
  assert.ok(lines.length <= 100, "at most 100 lines");
  for (const [index, line] of lines.entries()) {
    assert.ok(Buffer.byteLength(line) <= 200, `line ${index + 1} is at most 200 bytes`);
  }
  assert.doesNotMatch(SETUP, /\r|[\u0000-\u0008\u000b-\u001f]/, "no carriage returns or control characters");
  assert.equal(spawnSync("bash", ["-n", join(CLOUD_ENV, "setup-script.sh")]).status, 0, "valid bash");
  assert.doesNotMatch(SETUP, /sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{16,}|k(ag|ob)_[A-Za-z0-9]{8,}|AKIA[0-9A-Z]{16}|password\s*=|secret\s*=/i);
  assert.doesNotMatch(SETUP, /\/home\/|\/root\//, "a checkout is reached by its relative folder, never by a fixed path");
  const updates = SETUP.indexOf("ENV_UPDATE_CONTEXT=setup bash org-brain/cloud-env/apply-updates.sh");
  const hook = SETUP.indexOf('bash org-brain/cloud-env/install-session-hook.sh "$PWD/org-brain"');
  assert.ok(updates > 0, "it applies the environment updates");
  assert.ok(hook > updates, "it then registers the session hook");
});

test("the README shows the same lines as the setup script", () => {
  const readme = readFileSync(join(CLOUD_ENV, "updates", "README.md"), "utf8");
  const block = /## Setup script[\s\S]*?```bash\n([\s\S]*?)```/.exec(readme)?.[1];
  assert.ok(block, "the README has a setup script section with a bash block");
  for (const line of block.split("\n").filter((text) => text.trim())) {
    assert.ok(SETUP.includes(line), `the setup script has the README's line: ${line}`);
  }
});

// The setup script names two places outside the home folder: the Node 24
// folder and the Vercel link. For the test they point into the throwaway
// folder; every other character of the script runs as it is stored.
function setupFor(m, { node24 }) {
  const opt = join(m.base, "opt-node24-bin");
  const usrLocal = join(m.base, "usr-local-bin");
  mkdirSync(usrLocal, { recursive: true });
  if (node24) {
    mkdirSync(opt, { recursive: true });
    writeFileSync(join(opt, "npm"), '#!/bin/sh\necho "node24 $@" >>"$HOME/npm-calls"\n');
    chmodSync(join(opt, "npm"), 0o755);
  }
  const text = SETUP.replaceAll("/opt/node24/bin", opt).replaceAll("/usr/local/bin", usrLocal);
  assert.doesNotMatch(text, /\/opt\/node24|\/usr\/local\/bin/, "no fixed system path is left to run against the real machine");
  const path = join(m.base, "setup-under-test.sh");
  writeFileSync(path, text);
  return path;
}

test("a new machine ends with its permissions, skills, updates and session hook, and a second run changes nothing", () => {
  const m = machine({ "0001-first": "works" });
  mkdirSync(join(m.repo, "cloud-env", "claude", "skills", "example"), { recursive: true });
  writeFileSync(join(m.repo, "cloud-env", "claude", "skills", "example", "SKILL.md"), "# example\n");
  const script = setupFor(m, { node24: true });

  const first = m.run([script]);
  assert.equal(first.status, 0, first.stderr);
  const settings = m.settings();
  assert.ok(settings.permissions.allow.includes("mcp__Figma"));
  assert.ok(settings.permissions.allow.includes("mcp__Neon__run_sql"));
  assert.ok(existsSync(join(m.home, ".claude", "skills", "example", "SKILL.md")), "skills kept in cloud-env/claude are copied in");
  assert.match(readFileSync(join(m.home, "npm-calls"), "utf8"), /^node24 install -g --silent vercel@65\.14\.0$/m);
  assert.equal(readFileSync(join(m.home, "installed-0001-first"), "utf8"), "setup", "updates run in the set-up context, which starts no daemon");
  const hooks = settings.hooks.SessionStart.flatMap((group) => group.hooks.map((hook) => hook.command));
  assert.deepEqual(hooks, [`bash "${m.repo}/cloud-env/session-start.sh"`], "the hook names the checkout by the path it has on this machine");

  const second = m.run([script]);
  assert.equal(second.status, 0, second.stderr);
  assert.deepEqual(m.settings(), settings, "nothing is added twice");
});

test("a machine without Node 24 installs the Vercel CLI with the npm it has", () => {
  const m = machine({ "0001-first": "works" });
  const done = m.run([setupFor(m, { node24: false })]);
  assert.equal(done.status, 0, done.stderr);
  assert.match(readFileSync(join(m.home, "npm-calls"), "utf8"), /^install -g --silent vercel@65\.14\.0$/m);
});

test("a failing update does not stop a machine from being set up, and is said out loud", () => {
  const m = machine({ "0001-broken": "fails", "0002-fine": "works" });
  const done = m.run([setupFor(m, { node24: true })]);
  assert.equal(done.status, 0, "a setup script that fails stops the session from starting");
  assert.match(done.stdout, /0001-broken failed/);
  assert.match(done.stdout, /environment updates: some failed; continuing/);
  assert.ok(m.installed("0002-fine"));
  assert.equal(m.settings().hooks.SessionStart.length, 1, "the session hook is still registered, so a later start tries again");
});

test("a session without the org-brain checkout is still set up", () => {
  const m = machine();
  rmSync(m.repo, { recursive: true, force: true });
  const done = m.run([setupFor(m, { node24: true })]);
  assert.equal(done.status, 0, done.stderr);
  assert.ok(m.settings().permissions.allow.includes("mcp__Figma"));
  assert.equal(m.settings().hooks, undefined, "no hook is registered for a script that is not there");
});
