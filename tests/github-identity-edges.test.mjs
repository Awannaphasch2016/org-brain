import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { formatGithubIdentityLine, resolveGithubIdentityFromEnv, selectGithubCredentialSource } from "../lib/github-identity.mjs";
import { bangkokNow, checkSignoff } from "../scripts/signoff.mjs";

const json = (body, status = 200) => ({ ok: status < 400, status, statusText: "", text: async () => JSON.stringify(body) });
const noFetch = async () => assert.fail("GitHub must not be called");

test("any partial set of App credentials is incomplete, whatever else is configured", () => {
  const app = { GITHUB_APP_ID: "1", GITHUB_APP_PRIVATE_KEY: "k", GITHUB_APP_INSTALLATION_ID: "2" };
  const others = { GITHUB_CONNECTOR: "github/connector", GITHUB_TOKEN: "t" };
  assert.equal(selectGithubCredentialSource({ ...app, ...others }), "github-app");
  for (const name of Object.keys(app)) {
    assert.equal(selectGithubCredentialSource({ ...app, ...others, [name]: "" }), "incomplete-app", `${name} is empty`);
    assert.equal(selectGithubCredentialSource({ ...others, [name]: app[name] }), "incomplete-app", `only ${name}`);
  }
});

test("FACTORY_REQUIRE_APP refuses only when it is 1", () => {
  assert.equal(selectGithubCredentialSource({ FACTORY_REQUIRE_APP: "1", GITHUB_TOKEN: "t" }), "app-required");
  assert.equal(selectGithubCredentialSource({ FACTORY_REQUIRE_APP: "0", GITHUB_TOKEN: "t" }), "personal-token");
});

test("a connector without a token callback, or with an empty token, does not fall back to the personal token", async () => {
  const env = { GITHUB_CONNECTOR: "github/connector", GITHUB_TOKEN: "ghp_pat" };
  await assert.rejects(resolveGithubIdentityFromEnv({ env, fetchImpl: noFetch, log() {} }), { message: "GitHub connector token callback is missing." });
  await assert.rejects(resolveGithubIdentityFromEnv({ env, fetchImpl: noFetch, getConnectorToken: async () => "", log() {} }), { message: "GitHub connector returned an empty token." });
});

test("no credential at all is refused before GitHub is called", async () => {
  await assert.rejects(resolveGithubIdentityFromEnv({ env: {}, fetchImpl: noFetch, log() {} }), /^Error: Set GITHUB_APP_ID/);
});

test("the connector and the personal token give the whole identity and log one line without the token", async () => {
  for (const [kind, env] of [["github-connector", { GITHUB_CONNECTOR: "github/connector" }], ["personal-token", { GITHUB_TOKEN: "secret-token" }]]) {
    const lines = [];
    const identity = await resolveGithubIdentityFromEnv({ env, fetchImpl: async () => json({ login: "someone" }), getConnectorToken: async () => "secret-token", log: (line) => lines.push(line) });
    assert.deepEqual(identity, { token: "secret-token", kind, botLogin: "someone", label: `${kind} (someone)` });
    assert.deepEqual(lines, [`[github-identity] kind=${kind} login=someone`]);
  }
});

test("the identity line is null when no identity is known", () => {
  assert.equal(formatGithubIdentityLine({ label: "github-app (factory[bot])" }), "GitHub identity: github-app (factory[bot])");
  assert.equal(formatGithubIdentityLine(undefined), null);
  assert.equal(formatGithubIdentityLine({}), null);
});

test("a sign-off is accepted from five minutes before to one minute after, and not beyond", () => {
  const now = new Date("2026-12-14T21:17:00Z");
  const verdict = (time) => checkSignoff(`— Zara, 2026-12-15 ${time} (Bangkok)`, now) === null;
  assert.deepEqual(["04:11", "04:12", "04:18", "04:19"].map(verdict), [false, true, true, false]);
});

test("the Stop hook reads the last written reply from the transcript, past tool calls and broken lines", () => {
  const dir = mkdtempSync(join(tmpdir(), "signoff-"));
  try {
    const transcript = join(dir, "transcript.jsonl");
    const reply = (text) => JSON.stringify({ type: "assistant", message: { content: [{ type: "text", text }] } });
    const tail = [JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name: "Bash" }] } }), JSON.stringify({ type: "user", message: { content: "ok" } }), "{broken"];
    const stop = (path) => execFileSync(process.execPath, ["scripts/signoff.mjs", "stop"], { cwd: new URL("..", import.meta.url), input: JSON.stringify({ transcript_path: path }) }).toString();
    const wrong = "Zara, 2001-01-01 00:00 (Bangkok)";
    const right = `Zara, ${bangkokNow()} (Bangkok)`;
    writeFileSync(transcript, [reply(right), reply(wrong), ...tail].join("\n"));
    assert.equal(JSON.parse(stop(transcript)).decision, "block");
    writeFileSync(transcript, [reply(wrong), reply(right), ...tail].join("\n"));
    assert.equal(stop(transcript), "");
    assert.equal(stop(join(dir, "missing.jsonl")), "", "a missing transcript never stops the turn");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
