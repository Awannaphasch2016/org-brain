// CD-083 (owner, 23 Dec 2026): keys behind one command (lib/keys.mjs): a key
// reaches a command's environment and never the screen, `ob` reads its own,
// and a direct call to Doppler is refused by a hook. No test here talks to
// Doppler: `fetch` is a stand-in that holds made-up values.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as keys from "../lib/keys.mjs";
import { CONFIGS, KeyError, accountKeyName, busName, hasKey, loadOwnKeys, replacer, runWithKeys } from "../lib/keys.mjs";
import { keysFor, runKeys } from "../scripts/ob.mjs";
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
    // Two keys that share their characters: each place is replaced; which of the two names it gets is not promised.
    assert.match(printed, /^a \[(K|LONGER)\] b \[(K|LONGER)\]\[(K|LONGER)\] c \[(K|LONGER)\] d$/, `pieces of ${size}: ${printed}`);
    assert.ok(!printed.includes(SECRET.slice(0, 8)) && !printed.includes("and-more"));
  }
  // A value under eight characters is replaced only where it stands whole; under four, not at all.
  const short = replacer(new Map([["PIN", "1234"], ["TINY", "ab"]]));
  assert.equal(short.write("code 1234, part 123, ab") + short.end(), "code [PIN], part 123, ab");
});

test("the start of a key, a key wrapped over lines, and the password of a database address are replaced too", async () => {
  const d = doppler();
  const run = async (names, script) => {
    const out = sink();
    await runWithKeys({ names, command: NODE, args: ["-e", script], env: { PATH: process.env.PATH }, fetch: d.fetch, stdout: out, stderr: sink() });
    return out.text();
  };
  // The first twenty characters, as someone debugging would print them.
  assert.equal(await run(["OPENROUTER_API_KEY"], "console.log(process.env.OPENROUTER_API_KEY.slice(0, 20) + '...')"), "[OPENROUTER_API_KEY]...\n");
  // Wrapped at sixteen characters, as a narrow table does.
  const wrapped = await run(["OPENROUTER_API_KEY"], "console.log(process.env.OPENROUTER_API_KEY.match(/.{1,16}/g).join('\\n'))");
  assert.ok(!/[0-9a-j]{8}/.test(wrapped), wrapped);
  assert.match(wrapped, /^\[OPENROUTER_API_KEY\]\n\[OPENROUTER_API_KEY\]/);
  // The password alone, and a parsed address.
  const url = "CALIBRATION_WRITER_DATABASE_URL";
  assert.equal(await run([url], `console.log(new URL(process.env.${url}).password)`), `[${url}]\n`);
  const parsed = await run([url], `const u = new URL(process.env.${url}); console.log(JSON.stringify({ host: u.host, user: u.username, password: u.password }))`);
  assert.equal(parsed, `{"host":"host","user":"writer","password":"[${url}]"}\n`);
  // A password given after the "?" is replaced by itself too.
  const out = replacer(new Map([["DB", "postgres://host/db?user=x&password=query-pw-98765&sslmode=require"]]));
  assert.equal(out.write("pw is query-pw-98765, mode require") + out.end(), "pw is [DB], mode require");
  // The address's host and the word "postgres" are not secret and stay readable.
  assert.equal(await run([url], "console.log('connecting to postgres at host')"), "connecting to postgres at host\n");
});

test("what the filter does not catch is known: fewer than eight characters at a time, and a value in another form", async () => {
  const d = doppler();
  const out = sink();
  await runWithKeys({ names: ["OPENROUTER_API_KEY"], command: NODE, args: ["-e", "const k = process.env.OPENROUTER_API_KEY; console.log(k.match(/.{1,4}/g).join(' ')); console.log([...k].reverse().join(''))"], env: { PATH: process.env.PATH }, fetch: d.fetch, stdout: out, stderr: sink() });
  // This test pins the limit so that docs/commands.md stays true: both lines come out in clear.
  assert.ok(out.text().includes(SECRET.slice(0, 4) + " " + SECRET.slice(4, 8)));
  assert.ok(out.text().includes([...SECRET].reverse().join("")));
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

test("ob reads its own keys: the caller's account key into OB_KEY, only the variables not set, and only what the command uses", async () => {
  const d = doppler();
  const env = { OPENROUTER_API_KEY: "already-set" };
  const set = await loadOwnKeys(env, { agent: "hugo", fetch: d.fetch, wanted: ["CALIBRATION_WRITER_DATABASE_URL", "OPENROUTER_API_KEY"] });
  // The names it set come back, never a value.
  assert.deepEqual(set, ["CALIBRATION_WRITER_DATABASE_URL", "OB_KEY"]);
  assert.equal(env.OB_KEY, HELD["karant/karant-token"].OB_KEY_HUGO);
  assert.equal(env.OPENROUTER_API_KEY, "already-set");
  assert.equal(env.EXPERIMENTS_DATABASE_URL, undefined, "a key the command does not use is not loaded");
  assert.deepEqual(d.given.sort(), ["CALIBRATION_WRITER_DATABASE_URL", "OB_KEY_HUGO"]);
  // A platform agent with no key in Doppler gets none, and ob then says so itself.
  const none = {};
  assert.deepEqual(await loadOwnKeys(none, { agent: "noor", fetch: d.fetch }), []);
  assert.equal(none.OB_KEY, undefined);
  assert.equal(accountKeyName("agent-test"), "OB_KEY_AGENT_TEST");
  assert.throws(() => accountKeyName("Not A Name"), (error) => error.code === "unknown_actor");
});

test("with every key already set, ob does not ask Doppler at all, so an unreachable Doppler stops nothing", async () => {
  const down = doppler({ fail: true });
  const env = { OB_KEY: "x", CALIBRATION_WRITER_DATABASE_URL: "x" };
  assert.deepEqual(await loadOwnKeys(env, { agent: "hugo", fetch: down.fetch, wanted: ["CALIBRATION_WRITER_DATABASE_URL"] }), []);
  await assert.rejects(loadOwnKeys({}, { agent: "hugo", fetch: down.fetch, wanted: ["CALIBRATION_WRITER_DATABASE_URL"] }), (error) => error.code === "could_not_look");
});

test("each ob command names the keys it uses, and no more", () => {
  assert.deepEqual(keysFor("prices list"), ["CALIBRATION_WRITER_DATABASE_URL"]);
  assert.deepEqual(keysFor("experiments record"), ["CALIBRATION_WRITER_DATABASE_URL", "EXPERIMENTS_DATABASE_URL"]);
  assert.deepEqual(keysFor("spend show"), ["OPENROUTER_API_KEY"]);
  assert.deepEqual(keysFor("no such command"), []);
});

test("no function of lib/keys.mjs hands a key's value back to its caller", async () => {
  const d = doppler();
  const secrets = Object.values(HELD).flatMap((config) => Object.values(config)).filter(Boolean);
  const env = {};
  const answers = [await keys.keyNames(d), await keys.hasKey("OPENROUTER_API_KEY", d), await keys.loadOwnKeys(env, { agent: "hugo", fetch: d.fetch, wanted: ["OPENROUTER_API_KEY"] }), keys.accountKeyName("hugo")];
  for (const secret of secrets) assert.ok(!JSON.stringify(answers).includes(secret));
  assert.equal(keys.values, undefined);
  assert.equal(keys.ownKeys, undefined);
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
    "env doppler secrets get X",
    "command doppler secrets get X",
    "env -i PATH=/bin curl https://api.doppler.com/v3/me",
    `node -e "import('./lib/keys.mjs').then(m => m.loadOwnKeys(process.env)).then(console.log)"`,
    "node --input-type=module -e 'import * as k from \"./lib/keys.mjs\"'",
  ]) assert.equal(bash(call), true, call);
  for (const mention of [
    "grep -rn doppler docs/",
    'grep -rn "https://api.doppler.com" lib/',
    'git commit -m "Keys: ob reads its own from https://api.doppler.com"',
    "node scripts/ob.mjs keys run --keys OPENROUTER_API_KEY -- node probe.mjs",
    "node scripts/ob.mjs keys has MEM0_API_KEY",
    "cat .claude/skills/doppler/SKILL.md",
    "grep -n loadOwnKeys lib/keys.mjs",
    "node --test tests/keys.test.mjs",
  ]) assert.equal(bash(mention), false, mention);
  assert.equal(dopplerCall("Read", { file_path: "doppler run" }), false);
  assert.match(REFUSAL, /ob\.mjs keys run --keys/);
});

test("what the hook does not see is known: a host built from pieces, a host in a variable, an address kept in a file", () => {
  // Pinned so that docs/commands.md stays true. Each is a deliberate act.
  for (const hidden of ['curl "https://api.doppler"".com/v3/me"', 'H=api.doppler.com; curl "https://$H/v3/me"', "curl -K request.txt"]) assert.equal(dopplerCall("Bash", { command: hidden }), false, hidden);
});
