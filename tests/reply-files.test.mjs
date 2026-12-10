// Owner, 2026-12-10 (org-brain-ui #16): replies to an agent can carry files;
// step 1 reads .md, .txt, .csv and .json up to 1 MB, at most 5 per reply.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { downloadReplyFile, pickReplyFiles, refusedFilesNotice, replyFilePath, safeFileName, withReplyFiles } from "../lib/reply-files.mjs";

const SLACK = "https://files.slack.com/files-pri/T1-F1/notes.md";
const reply = (body, { type = "text/plain", status = 200 } = {}) => async () => ({ ok: status === 200, status, headers: { get: () => type }, arrayBuffer: async () => Buffer.from(body) });

test("only text files within the limits are taken; the rest are named with the reason", () => {
  const files = [{ name: "a.md", size: 10 }, { name: "b.pdf", size: 10 }, { name: "c.csv", size: 2_000_000 }, ...["d", "e", "f", "g", "h"].map((n) => ({ name: `${n}.txt`, size: 1 }))];
  const { accepted, refused } = pickReplyFiles(files);
  assert.deepEqual(accepted.map((f) => f.name), ["a.md", "d.txt", "e.txt", "f.txt", "g.txt"]);
  assert.deepEqual(refused.map((f) => f.name), ["b.pdf", "c.csv", "h.txt"]);
  assert.match(refused[0].reason, /only \.md, \.txt, \.csv and \.json/);
  assert.match(refused[1].reason, /larger than 1 MB/);
  assert.match(refused[2].reason, /at most 5 files/);
  assert.match(refusedFilesNotice(refused), /^Not read: b\.pdf \(.*\); c\.csv \(.*\); h\.txt \(.*\)\. Nothing was stored for them\./);
  assert.equal(refusedFilesNotice([]), null);
});

test("a file is downloaded from Slack as UTF-8 text, and refused otherwise", async () => {
  assert.deepEqual(await downloadReplyFile({ file: { name: "notes.md", url: SLACK }, token: "x", fetchImpl: reply("# Notes") }), { ok: true, name: "notes.md", text: "# Notes" });
  assert.match((await downloadReplyFile({ file: { name: "notes.md", url: "https://evil.example/notes.md" }, token: "x", fetchImpl: reply("x") })).reason, /not a Slack upload/);
  assert.match((await downloadReplyFile({ file: { name: "notes.md", url: SLACK }, token: "x", fetchImpl: reply("<html>", { type: "text/html" }) })).reason, /sign-in page/);
  assert.match((await downloadReplyFile({ file: { name: "bad.txt", url: SLACK }, token: "x", fetchImpl: reply(Buffer.from([0xff, 0xfe, 0x00])) })).reason, /not UTF-8/);
  assert.match((await downloadReplyFile({ file: { name: "d.json", url: SLACK }, token: "x", fetchImpl: reply("{nope") })).reason, /not valid JSON/);
  assert.match((await downloadReplyFile({ file: { name: "big.txt", url: SLACK }, token: "x", fetchImpl: reply("x".repeat(1_000_001)) })).reason, /larger than 1 MB/);
});

test("files are kept under the project's intake/replies and given to the agent with the reply", async () => {
  assert.equal(replyFilePath("demo", "Client notes (v2).md", new Date(Date.UTC(2026, 11, 10, 16, 30, 0))), "projects/demo/intake/replies/20261210T163000Z-Client-notes-v2-.md");
  assert.equal(safeFileName("../../etc/passwd"), "etc-passwd");
  const text = withReplyFiles("Here are the figures.", [{ name: "f.csv", path: "projects/demo/intake/replies/x-f.csv", text: "a,b\n1,2" }]);
  assert.match(text, /^Here are the figures\.\n\nThe person attached this file to the reply:\n--- File: f\.csv \(kept at projects\/demo\/intake\/replies\/x-f\.csv\) ---\na,b\n1,2\n--- End of f\.csv ---$/);
  assert.equal(withReplyFiles("plain", []), "plain");
  const slack = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.match(slack, /const text = await replyWithFiles\(ctx, \{ message, projectId, threadTs \}\);[\s\S]{0,400}return phaseHop\(\{ ctx, projectState, text,/);
  assert.match(slack, /storeReplyFiles\(client, \{ projectId: at\.projectId, files: read/);
});
