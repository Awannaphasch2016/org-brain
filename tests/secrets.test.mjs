import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { check, compare, expectedNames, listNames, loadRegistry, runArgs, scrub, target, where } from "../scripts/secrets.mjs";

const registry = loadRegistry();
// Built at run time so no scanner takes it for a real token.
const FAKE = ["dp", "st", "prd", "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789"].join(".");

// A stand-in for the doppler binary: answers by subcommand.
const fake = (answers) => (bin, args) => {
  assert.equal(bin, "doppler");
  const key = Object.keys(answers).find((k) => args.join(" ").startsWith(k));
  const a = answers[key] ?? { status: 1, stderr: "unexpected call" };
  return { status: a.status ?? 0, stdout: a.stdout ?? "", stderr: a.stderr ?? "" };
};

test("the registry holds names and purposes, and nothing that looks like a value", () => {
  const text = readFileSync(new URL("../secrets/registry.json", import.meta.url), "utf8");
  for (const pattern of [/dp\.[a-z]+\.[A-Za-z0-9]{8,}/, /sk-[A-Za-z0-9-]{16,}/, /xox[abp]-/, /ghp_[A-Za-z0-9]{20,}/, /-----BEGIN/, /postgres(ql)?:\/\//]) {
    assert.doesNotMatch(text, pattern);
  }
  const deliveries = new Set(Object.keys(registry.delivery));
  for (const s of registry.secrets) {
    assert.match(s.name, /^[A-Z][A-Z0-9_]*$/);
    assert.ok(s.for && s.doppler.length && s.delivery.length, s.name);
    for (const d of s.delivery) assert.ok(deliveries.has(d), `${s.name}: ${d}`);
    for (const d of s.doppler) assert.ok(registry.doppler.projects[d.split("/")[0]], `${s.name}: ${d}`);
    assert.deepEqual(Object.keys(s).filter((k) => /value|secret$|token$/i.test(k)), []);
  }
  for (const i of registry.integrations) assert.ok(deliveries.has(i.delivery), i.service);
});

test("a machine's project and config come from its environment, else the registry", () => {
  assert.deepEqual(target(registry, {}), { project: "platform-agents", config: "prd" });
  assert.deepEqual(target(registry, { DOPPLER_PROJECT: "github-ci", DOPPLER_CONFIG: "ci" }), { project: "github-ci", config: "ci" });
  assert.ok(expectedNames(registry, { project: "platform-agents", config: "prd" }).includes("AGENT_BUS_DATABASE_URL"));
  assert.ok(!expectedNames(registry, { project: "platform-agents", config: "prd" }).includes("SLACK_BOT_TOKEN"), "a platform agent's config does not hold the product's secrets");
});

test("missing and unregistered names are reported without Doppler's own names", () => {
  assert.deepEqual(compare(["A", "B"], ["B", "C", "DOPPLER_PROJECT", "DOPPLER_CONFIG", "DOPPLER_ENVIRONMENT"]), { missing: ["A"], unregistered: ["C"] });
});

test("names are listed without values, whatever shape doppler answers in", () => {
  const asObject = fake({ secrets: { stdout: JSON.stringify({ A: { computed: "value-a" }, B: {} }) } });
  const res = listNames(registry, { run: asObject, env: {} });
  assert.deepEqual(res, { ok: true, names: ["A", "B"] });
  assert.doesNotMatch(JSON.stringify(res), /value-a/);
  assert.deepEqual(listNames(registry, { run: fake({ secrets: { stdout: '["B","A"]' } }), env: {} }).names, ["A", "B"]);
});

test("check passes when the config holds every registry secret, and names what is missing otherwise", () => {
  const names = expectedNames(registry, target(registry, {}));
  const answers = (list) => ({ "--version": { stdout: "v3.77.1\n" }, me: { stdout: JSON.stringify({ type: "service_token", workplace: { name: "w" } }) }, secrets: { stdout: JSON.stringify(list) } });
  const good = check(registry, { run: fake(answers(names)), env: { DOPPLER_TOKEN: "proxy-injected" } });
  assert.equal(good.ok, true, good.lines.join("\n"));
  const bad = check(registry, { run: fake(answers([])), env: { DOPPLER_TOKEN: "proxy-injected" } });
  assert.equal(bad.ok, false);
  assert.match(bad.lines.join("\n"), /missing AGENT_BUS_DATABASE_URL/);
});

test("check says who can fix it when the network or the token is the problem, and never echoes a token", () => {
  const blocked = check(registry, { run: fake({ "--version": { stdout: "v3.77.1" }, me: { status: 1, stderr: "Forbidden (agent proxy: no rule or network setting allows this host)" } }), env: { DOPPLER_TOKEN: "x" } });
  assert.match(blocked.lines.join("\n"), /network rules do not allow api\.doppler\.com/);
  const refused = check(registry, { run: fake({ "--version": { stdout: "v3.77.1" }, me: { status: 1, stderr: `Doppler Error: Invalid Service token ${FAKE}` } }), env: { DOPPLER_TOKEN: FAKE } });
  const text = refused.lines.join("\n");
  assert.match(text, /Only the owner can save one/);
  assert.ok(!text.includes(FAKE));
  assert.equal(scrub(`Authorization: Bearer ${FAKE}`), "Authorization: Bearer ***");
  const absent = check(registry, { run: () => ({ error: Object.assign(new Error("spawn"), { code: "ENOENT" }) }), env: {} });
  assert.match(absent.lines[0], /not installed.*env-apply/);
});

test("run injects into the command only, keeps nothing on disk, and can be narrowed", () => {
  assert.deepEqual(runArgs(registry, { command: ["node", "x.mjs"] }, {}), ["run", "--no-fallback", "--project", "platform-agents", "--config", "prd", "--", "node", "x.mjs"]);
  assert.deepEqual(runArgs(registry, { only: ["A", "B"], command: ["env"] }, {}).slice(6, 8), ["--only-secrets", "A,B"]);
});

test("where tells a platform agent how a credential reaches it", () => {
  const [figma] = where(registry, "api.figma.com");
  assert.equal(figma.delivery, "network-secret");
  const [bus] = where(registry, "AGENT_BUS_DATABASE_URL");
  assert.ok(bus.doppler.includes("platform-agents/prd"));
  assert.deepEqual(where(registry, "NO_SUCH_THING"), []);
});
