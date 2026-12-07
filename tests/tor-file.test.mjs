import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { downloadTorFile, pickTorFile, torFileSha256 } from "../lib/tor-file.mjs";

const TOR = "# Task Tracker Lite\n\n1.1 Document Identification\n";
const FILE = { id: "F0TOR1", type: "file", name: "tor.md", url: "https://files.slack.com/files-pri/T0-F0TOR1/tor.md", size: TOR.length };

function respond(body, { status = 200, type = "text/markdown" } = {}) {
  const bytes = Buffer.from(body, "utf8");
  return { ok: status < 400, status, headers: new Headers({ "content-type": type }), arrayBuffer: async () => bytes };
}

test("only one .md or .txt attachment is taken as the TOR", () => {
  assert.equal(pickTorFile([]).status, "none");
  assert.equal(pickTorFile([FILE]).status, "file");
  assert.equal(pickTorFile([{ ...FILE, name: "tor.txt" }]).status, "file");
  assert.match(pickTorFile([{ ...FILE, name: "tor.pdf" }]).reason, /\.md or \.txt/);
  assert.match(pickTorFile([FILE, { ...FILE, id: "F2", name: "b.md" }]).reason, /one TOR file/);
  assert.match(pickTorFile([{ ...FILE, size: 2_000_000 }]).reason, /larger than 1 MB/);
});

test("the TOR file is downloaded from Slack with the bot token and hashed", async () => {
  const calls = [];
  const result = await downloadTorFile({
    file: FILE,
    token: "test-bot-token",
    fetchImpl: async (url, init) => {
      calls.push({ url, auth: init.headers.authorization });
      return respond(TOR);
    },
  });
  assert.equal(result.ok, true);
  assert.equal(result.text, TOR);
  assert.equal(result.sha256, torFileSha256(TOR));
  assert.equal(result.fileId, "F0TOR1");
  assert.deepEqual(calls, [{ url: FILE.url, auth: "Bearer test-bot-token" }]);
});

test("the bot token is never sent outside Slack's file hosts, and bad files are refused", async () => {
  const fetchImpl = async () => assert.fail("no request leaves for a non-Slack URL");
  assert.equal((await downloadTorFile({ file: { ...FILE, url: "https://evil.example/tor.md" }, token: "t", fetchImpl })).ok, false);
  assert.equal((await downloadTorFile({ file: { ...FILE, url: "http://files.slack.com/x" }, token: "t", fetchImpl })).ok, false);
  const html = await downloadTorFile({ file: FILE, token: "t", fetchImpl: async () => respond("<html>", { type: "text/html" }) });
  assert.match(html.reason, /sign-in page/);
  const binary = await downloadTorFile({ file: FILE, token: "t", fetchImpl: async () => respond("a\u0000b") });
  assert.match(binary.reason, /binary/);
  const big = await downloadTorFile({ file: FILE, token: "t", fetchImpl: async () => respond("x".repeat(1_000_001)) });
  assert.match(big.reason, /larger than 1 MB/);
});

test("Setup saves the downloaded file's text, unchanged, under the file's Slack id", async () => {
  const slack = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const load = slack.slice(slack.indexOf("async function loadInput("), slack.indexOf("// Setup step 5: what Create project will do."));
  // The file is taken from what the person who started the setup sent in its thread.
  assert.match(slack, /pickTorFile\(sent\.files\)/);
  assert.match(load, /downloadTorFile\(\{ file: found\.picked\.file, token: await slackBotToken\(/);
  // The terms of reference are the file alone, so the saved text matches the file.
  assert.match(load, /about\.kind === "brief" && found\.sent\.text \? `\$\{found\.sent\.text\}\\n\\n\$\{downloaded\.text\}` : downloaded\.text/);
  assert.match(load, /ref: `file:\$\{downloaded\.fileId\}`/);
  assert.match(load, /ref: `msg:\$\{ctx\.slack\.channelId\}:\$\{found\.sent\.firstTs \?\? threadTs\}`/);
  assert.equal(torFileSha256(TOR).length, 64);
});
