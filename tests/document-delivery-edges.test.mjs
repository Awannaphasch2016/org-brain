// The refusals and fallbacks of putting a document in the Slack thread.
import assert from "node:assert/strict";
import test from "node:test";
import { approverIdentity, approverName, documentAttacher, uploadToSlack } from "../lib/document-delivery.mjs";

const HEAD = "a".repeat(40);
const target = { projectId: "demo", stage: "tor", pr: 7, headSha: HEAD };

// A Slack that answers each method from a table and keeps every call.
function fakeSlack(answers = {}) {
  const calls = [];
  const all = {
    "files.getUploadURLExternal": { ok: true, upload_url: "https://upload.test/1", file_id: "F1" },
    "files.completeUploadExternal": { ok: true, files: [{ id: "F1", permalink: "https://slack.test/F1" }] },
    "chat.postMessage": { ok: true, ts: "2.0" },
    ...answers,
  };
  const slack = async (method, body) => {
    calls.push({ method, body });
    if (all[method] instanceof Error) throw all[method];
    return all[method];
  };
  return { slack, calls, methods: () => calls.map((call) => call.method) };
}

const upload = (slack, extra = {}) =>
  uploadToSlack({ slack, fetchImpl: async () => ({ ok: true }), channelId: "C1", threadTs: "1.0", filename: "X.pdf", title: "X", bytes: Buffer.from("%PDF-1"), ...extra });

test("a refused upload ticket stops before any bytes are sent", async () => {
  const { slack, methods } = fakeSlack({ "files.getUploadURLExternal": { ok: false, error: "missing_scope" } });
  let sent = 0;
  await assert.rejects(upload(slack, { fetchImpl: async () => { sent += 1; return { ok: true }; } }), { message: "files.getUploadURLExternal failed: missing_scope" });
  assert.equal(sent, 0);
  assert.deepEqual(methods(), ["files.getUploadURLExternal"]);
});

test("bytes that did not arrive are never shared", async () => {
  const { slack, methods } = fakeSlack();
  await assert.rejects(upload(slack, { fetchImpl: async () => ({ ok: false, status: 500 }) }), { message: "file upload failed: 500" });
  assert.deepEqual(methods(), ["files.getUploadURLExternal"]);
});

test("a share Slack refuses fails with Slack's reason", async () => {
  const { slack } = fakeSlack({ "files.completeUploadExternal": { ok: false, error: "not_in_channel" } });
  await assert.rejects(upload(slack), { message: "files.completeUploadExternal failed: not_in_channel" });
});

test("a missing link is looked up, and a shared file without one still succeeds", async () => {
  const done = { ok: true, files: [{ id: "OTHER", permalink: "https://slack.test/other" }] };
  const found = fakeSlack({ "files.completeUploadExternal": done, "files.info": { ok: true, file: { permalink: "https://slack.test/info" } } });
  assert.deepEqual(await upload(found.slack), { fileId: "F1", permalink: "https://slack.test/info" });
  const down = fakeSlack({ "files.completeUploadExternal": done, "files.info": new Error("down") });
  assert.deepEqual(await upload(down.slack), { fileId: "F1", permalink: null });
});

test("a link line Slack refuses is an error, not a silent loss of the PDF", async () => {
  const { slack } = fakeSlack({ "chat.postMessage": { ok: false, error: "channel_not_found" } });
  await assert.rejects(upload(slack, { share: false }), { message: "the PDF F1 was uploaded but its link line was not posted: channel_not_found" });
});

test("an approver recorded without a Slack id is named as recorded, with no Slack lookup", async () => {
  const { slack, calls } = fakeSlack();
  const decision = { decidedBy: "owner@example.test" };
  assert.deepEqual(await approverIdentity(slack, decision), { name: "owner@example.test", title: null, organisation: null, slackId: null });
  assert.equal(await approverName(slack, decision), "owner@example.test");
  assert.deepEqual(calls, []);
});

// A repository holding the given files at one commit; paths read are kept.
function repository(files) {
  const read = [];
  const client = {
    request: async (_method, path) => {
      const [, file, ref] = path.match(/\/contents\/(.+?)\?ref=(.+)$/);
      read.push(`${decodeURIComponent(file)}@${decodeURIComponent(ref)}`);
      const content = files[decodeURIComponent(file)];
      if (content instanceof Error) throw content;
      if (content === undefined) return null; // what the real client gives for a missing file
      return { content: Buffer.from(content).toString("base64"), encoding: "base64" };
    },
  };
  return { client, read };
}

function attacher(files, slackAnswers) {
  const repo = repository(files);
  const { slack, calls, methods } = fakeSlack(slackAnswers);
  const rendered = [];
  const attach = (keep) =>
    documentAttacher({
      createClient: async () => repo.client,
      slack,
      channelId: "C1",
      threadTs: "1.0",
      fetchImpl: async () => ({ ok: true }),
      render: async (markdown, meta) => {
        rendered.push(meta);
        return { bytes: Buffer.from("%PDF-"), documentId: "DEMO-TOR", title: "A <b> | c & d" };
      },
      now: () => "2026-11-14T09:00:00.000Z",
      keep,
    });
  return { attach, rendered, read: repo.read, calls, methods };
}

test("no document stage, no project or no file at the commit gives null and posts nothing", async () => {
  const made = attacher({});
  const attach = made.attach(async () => "https://karant.test/d/1");
  assert.equal(await attach({ target: { ...target, stage: "no-such-stage" } }), null);
  assert.equal(await attach({ target: { ...target, projectId: null } }), null);
  assert.deepEqual(made.read, []);
  assert.equal(await attach({ target }), null);
  assert.deepEqual(made.read, [`projects/demo/docs/tor.md@${HEAD}`]);
  assert.deepEqual(made.rendered, []);
  assert.deepEqual(made.calls, []);
});

test("an unreadable project.yaml costs the title only: the document is still delivered", async () => {
  for (const yaml of [new Error("GitHub is down"), "not a key line"]) {
    const made = attacher({ "projects/demo/docs/tor.md": "# TOR\n", "projects/demo/project.yaml": yaml });
    const result = await made.attach(async () => null)({ target });
    assert.deepEqual(result, { permalink: "https://slack.test/F1", documentId: "DEMO-TOR", fileId: "F1" });
    assert.equal(made.rendered[0].projectTitle, null);
    assert.equal(made.calls.at(-1).body.channel_id, "C1", "shared in the thread, the default");
  }
});

test("the approved copy escapes the title inside its link, and a refused post is an error", async () => {
  const files = { "projects/demo/docs/tor.md": "# TOR\n" };
  const input = { target, status: "approved", decision: { decidedBy: "owner@example.test", decidedAt: "2026-11-14T08:00:00.000Z" }, ref: "b".repeat(40) };
  const keep = async () => "https://karant.test/d/1";
  const made = attacher(files);
  assert.deepEqual(await made.attach(keep)(input), { permalink: "https://karant.test/d/1", documentId: "DEMO-TOR", fileId: null });
  assert.ok(made.calls[0].body.text.includes("<https://karant.test/d/1|A &lt;b&gt; / c &amp; d>"), made.calls[0].body.text);
  assert.equal(made.rendered[0].commit, "b".repeat(40));
  assert.equal(made.rendered[0].approvedAt, "2026-11-14T08:00:00.000Z");
  const refused = attacher(files, { "chat.postMessage": { ok: false, error: "is_archived" } });
  await assert.rejects(refused.attach(keep)(input), { message: "posting the baseline link failed: is_archived" });
});
