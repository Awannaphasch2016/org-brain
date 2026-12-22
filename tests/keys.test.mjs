// CD-083 (owner, 23 Dec 2026): keys behind one command (lib/keys.mjs): a key
// reaches a command's environment and never the screen, `ob` reads its own,
// and a direct call to Doppler is refused by a hook. No test here talks to
// Doppler: `fetch` is a stand-in that holds made-up values.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CONFIGS, KeyError, accountKeyName, busName, hasKey, ownKeys, replacer, runWithKeys } from "../lib/keys.mjs";
import { runKeys } from "../scripts/ob.mjs";
import { REFUSAL, dopplerCall } from "../scripts/keys-guard.mjs";

const SECRET = "sk-test-0123456789abcdefghij";
const HELD = {
  "karant/platform-defaults": { OPENROUTER_API_KEY: SECRET, CALIBRATION_WRITER_DATABASE_URL: "postgres://writer:pw-123456@host/db", EXPERIMENTS_DATABASE_URL: "postgres://exp:pw-654321@host/db", EMPTY_ONE: "" },
  "karant/karant-token": { OB_KEY_HUGO: "kob_hugo_0123456789", OB_KEY_ZOE: "kob_zoe_9876543210" },
};
// A stand-in for Doppler's API that records every value it gave out.
function doppler({ fail = false } = {}) {
  const given = [];
  const fetch = async (url) => {
    if (fail) return { ok: false, status: 503, json: async () => ({}) };
    const at = new URL(url);
    const held = HELD[`${at.searchParams.get("project")}/${at.searchParams.get("config")}`] ?? {};
    if (at.pathname.endsWith("/secrets/names")) return { ok: true, status: 200, json: async () => ({ names: Object.keys(held) }) };
    const name = at.searchParams.get("name");
    given.push(name);
    return { ok: true, status: 200, json: async () => ({ name, value: { raw: held[name] ?? null } }) };
  };
  return { fetch, given };
}
const sink = () => {
  const pieces = [];
  return { write: (piece) => pieces.push(piece), text: () => pieces.join("") };
};
const NODE = process.execPath;

test("has says present or absent and where it looked, and never reads a value", async () => {
  const d = doppler();
  assert.deepEqual(await hasKey("OPENROUTER_API_KEY", d), { name: "OPENROUTER_API_KEY", present: true, in: ["karant/platform-defaults"], lookedIn: CONFIGS.map((c) => `${c.project}/${c.config}`) });
  assert.deepEqual(await hasKey("NO_SUCH_KEY", d), { name: "NO_SUCH_KEY", present: false, in: [], lookedIn: ["karant/platform-defaults", "karant/karant-token"] });
  assert.deepEqual(d.given, []);
  await assert.rejects(hasKey("lower case", d), (error) => error instanceof KeyError && error.code === "invalid_input");
  // Doppler unreachable is "could not look", never "absent".
  await assert.rejects(hasKey("OPENROUTER_API_KEY", doppler({ fail: true })), (error) => error.code === "could_not_look");
});

test("run hands the command only the keys named, and a printed value comes out as the key's name", async () => {
  const d = doppler();
  const [out, err] = [sink(), sink()];
  const script = "console.log('key=' + process.env.OPENROUTER_API_KEY); console.error('again ' + process.env.OPENROUTER_API_KEY); console.log('other=' + (process.env.EXPERIMENTS_DATABASE_URL ?? 'not given'));";
  const code = await runWithKeys({ names: ["OPENROUTER_API_KEY"], command: NODE, args: ["-e", script], env: { PATH: process.env.PATH }, fetch: d.fetch, stdout: out, stderr: err });
  assert.equal(code, 0);
  assert.equal(out.text(), "key=[OPENROUTER_API_KEY]\nother=not given\n");
  assert.equal(err.text(), "again [OPENROUTER_API_KEY]\n");
  assert.deepEqual(d.given, ["OPENROUTER_API_KEY"]);
  assert.ok(!out.text().includes(SECRET) && !err.text().includes(SECRET));
});

test("a value printed in pieces, many times, or all at once is still replaced", () => {
  for (const size of [1, 3, 7, 50, 1000]) {
    const out = replacer(new Map([["K", SECRET], ["LONGER", `${SECRET}-and-more`]]));
    const text = `a ${SECRET} b ${SECRET}${SECRET} c ${SECRET}-and-more d`;
    let printed = "";
    for (let i = 0; i < text.length; i += size) printed += out.write(text.slice(i, i + size));
    printed += out.end();
    assert.equal(printed, "a [K] b [K][K] c [LONGER] d", `pieces of ${size}`);
  }
  // A value too short to tell from ordinary text is left alone.
  const short = replacer(new Map([["PIN", "1234"]]));
  assert.equal(short.write("code 1234") + short.end(), "code 1234");
});

test("the command's exit code is passed on, and a key that is not there stops before anything runs", async () => {
  const d = doppler();
  assert.equal(await runWithKeys({ names: ["OPENROUTER_API_KEY"], command: NODE, args: ["-e", "process.exit(3)"], env: { PATH: process.env.PATH }, fetch: d.fetch, stdout: sink(), stderr: sink() }), 3);
  let started = false;
  const never = () => {
    started = true;
  };
  await assert.rejects(runWithKeys({ names: ["NO_SUCH_KEY"], command: NODE, fetch: d.fetch, spawnChild: never }), (error) => error.code === "absent" && /karant\/platform-defaults, karant\/karant-token/.test(error.message));
  await assert.rejects(runWithKeys({ names: ["EMPTY_ONE"], command: NODE, fetch: d.fetch, spawnChild: never }), (error) => error.code === "absent");
  await assert.rejects(runWithKeys({ names: [], command: NODE, fetch: d.fetch, spawnChild: never }), (error) => error.code === "invalid_input");
  await assert.rejects(runWithKeys({ names: ["OPENROUTER_API_KEY"], command: undefined, fetch: d.fetch, spawnChild: never }), (error) => error.code === "invalid_input");
  assert.equal(started, false);
});

test("an account key is handed over only to the platform agent it names", async () => {
  const d = doppler();
  await assert.rejects(runWithKeys({ names: ["OB_KEY_ZOE"], command: NODE, agent: "hugo", fetch: d.fetch }), (error) => error.code === "not_allowed");
  await assert.rejects(runWithKeys({ names: ["OB_KEY_ZOE"], command: NODE, agent: null, fetch: d.fetch }), (error) => error.code === "not_allowed");
  assert.deepEqual(d.given, []);
  const out = sink();
  assert.equal(await runWithKeys({ names: ["OB_KEY_HUGO"], command: NODE, args: ["-e", "console.log(process.env.OB_KEY_HUGO)"], env: { PATH: process.env.PATH }, agent: "hugo", fetch: d.fetch, stdout: out, stderr: sink() }), 0);
  assert.equal(out.text(), "[OB_KEY_HUGO]\n");
});

test("ob reads its own keys: the caller's account key into OB_KEY, and only the variables not already set", async () => {
  const d = doppler();
  const added = await ownKeys({ env: { OPENROUTER_API_KEY: "already-set" }, agent: "hugo", fetch: d.fetch });
  assert.deepEqual(Object.keys(added).sort(), ["CALIBRATION_WRITER_DATABASE_URL", "EXPERIMENTS_DATABASE_URL", "OB_KEY"]);
  assert.equal(added.OB_KEY, HELD["karant/karant-token"].OB_KEY_HUGO);
  assert.ok(!d.given.includes("OPENROUTER_API_KEY") && !d.given.includes("OB_KEY_ZOE"));
  // A platform agent with no key in Doppler gets none, and ob then says so itself.
  assert.equal((await ownKeys({ env: {}, agent: "noor", fetch: d.fetch })).OB_KEY, undefined);
  assert.deepEqual(await ownKeys({ env: { OB_KEY: "x", OPENROUTER_API_KEY: "x", CALIBRATION_WRITER_DATABASE_URL: "x", EXPERIMENTS_DATABASE_URL: "x" }, agent: "hugo", fetch: d.fetch }), {});
  assert.equal(accountKeyName("agent-test"), "OB_KEY_AGENT_TEST");
  assert.throws(() => accountKeyName("Not A Name"), (error) => error.code === "unknown_actor");
});

test("the session's name on the agent bus: the preset, then the session's binding, then the one agent the machine knows", () => {
  const dir = mkdtempSync(join(tmpdir(), "keys-"));
  assert.equal(busName({ env: { AGENTCTL_AGENT: "ivy", AGENTCTL_STATE_DIR: dir } }), "ivy");
  assert.equal(busName({ env: { AGENTCTL_STATE_DIR: dir } }), null);
  writeFileSync(join(dir, "hugo.json"), "{}");
  assert.equal(busName({ env: { AGENTCTL_STATE_DIR: dir } }), "hugo");
  writeFileSync(join(dir, "zoe.json"), "{}");
  assert.equal(busName({ env: { AGENTCTL_STATE_DIR: dir } }), null, "two agents on one machine: the name is not guessed");
  mkdirSync(join(dir, "sessions"));
  writeFileSync(join(dir, "sessions", "s-1.json"), JSON.stringify({ agent: "zoe" }));
  assert.equal(busName({ env: { AGENTCTL_STATE_DIR: dir, CLAUDE_SESSION_ID: "s-1" } }), "zoe");
});

test("the ob command line: keys has answers in an envelope, keys run passes the exit code, and any other command is left alone", async () => {
  const d = doppler();
  assert.equal(await runKeys(["prices", "list"], d), null);
  assert.deepEqual((await runKeys(["keys", "has", "OB_KEY_ZOE"], d)).envelope.result.in, ["karant/karant-token"]);
  const out = sink();
  const ran = await runKeys(["keys", "run", "--keys", "OPENROUTER_API_KEY,EXPERIMENTS_DATABASE_URL", "--", NODE, "-e", "console.log(process.env.EXPERIMENTS_DATABASE_URL); process.exit(4)"], { env: { PATH: process.env.PATH }, fetch: d.fetch, stdout: out, stderr: sink() });
  assert.deepEqual(ran, { code: 4 });
  assert.equal(out.text(), "[EXPERIMENTS_DATABASE_URL]\n");
  assert.equal((await runKeys(["keys", "run", "--keys", "OPENROUTER_API_KEY"], d)).envelope.error.code, "invalid_input");
  assert.equal((await runKeys(["keys", "show", "X"], d)).envelope.error.code, "unknown_command");
  assert.equal((await runKeys(["keys", "has", "X_Y"], doppler({ fail: true }))).envelope.error.code, "could_not_look");
});

test("the hook refuses a call to Doppler and lets a mention through", () => {
  const bash = (command) => dopplerCall("Bash", { command });
  for (const call of [
    'K=$(curl -s -H "Authorization: Bearer proxyinjected" "https://api.doppler.com/v3/configs/config/secret?project=karant&name=X" | jq -r .value.raw)',
    "doppler run --only-secrets OB_KEY_ZOE -- node x.mjs",
    "cd /tmp && DOPPLER_TOKEN=dp.st.x doppler secrets get X --plain",
    "echo hi; ~/.local/bin/doppler secrets download --no-file",
    "wget -qO- https://api.doppler.com/v3/me",
  ]) assert.equal(bash(call), true, call);
  for (const mention of [
    "grep -rn doppler docs/",
    'git commit -m "Keys: ob reads its own from api.doppler.com"',
    "node scripts/ob.mjs keys run --keys OPENROUTER_API_KEY -- node probe.mjs",
    "node scripts/ob.mjs keys has MEM0_API_KEY",
    "cat .claude/skills/doppler/SKILL.md",
  ]) assert.equal(bash(mention), false, mention);
  assert.equal(dopplerCall("Read", { file_path: "doppler run" }), false);
  assert.match(REFUSAL, /ob\.mjs keys run --keys/);
});
