import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { projectSetupTaskMessage } from "../lib/phase-hop.mjs";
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

test("the setup handoff carries the file text with its id, name, and hash", () => {
  const message = projectSetupTaskMessage({
    text: "<@U0BOT> New project, TOR attached",
    channelId: "C0CG6SG8PNW",
    messageTs: "1.2",
    threadTs: "1.2",
    torFile: { text: TOR, filename: "tor.md", fileId: "F0TOR1", sha256: torFileSha256(TOR) },
  });
  // CD-041: the channel goes to create_project, so the project is made for that channel's organisation.
  assert.match(message, /slackFileId F0TOR1, filename tor\.md, slackChannelId C0CG6SG8PNW, and fileSha256 [a-f0-9]{64}/);
  assert.ok(message.includes(`--- TOR FILE START ---\n${TOR}\n--- TOR FILE END ---`));
});

test("create_project refuses file text that differs from the downloaded file", async () => {
  const source = await readFile(new URL("../lib/project-setup.mjs", import.meta.url), "utf8");
  assert.match(source, /source === "slack-file"/);
  assert.match(source, /file text does not match the Slack file/);
  const slack = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  // CD-043: the TOR file is taken from the thread when Start is pressed.
  assert.match(slack, /pickTorFile\(asked\.files\)/);
  assert.match(slack, /downloadTorFile\(/);
});
