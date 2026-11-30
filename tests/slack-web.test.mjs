import assert from "node:assert/strict";
import test from "node:test";
import { slackRequestInit } from "../lib/slack-web.mjs";

test("Slack read methods are form-encoded; Slack rejects them as JSON", () => {
  // Live 2026-11-30: conversations.replies sent as JSON returned
  // invalid_arguments, so the phase watch never found a waiting thread.
  const init = slackRequestInit("conversations.replies", { channel: "C1", ts: "1796038729.527199", limit: 200, cursor: undefined }, "xoxb-test");
  assert.match(init.headers["content-type"], /^application\/x-www-form-urlencoded/);
  assert.equal(init.body, "channel=C1&ts=1796038729.527199&limit=200");
  assert.equal(init.headers.authorization, "Bearer xoxb-test");
  assert.match(slackRequestInit("conversations.history", { channel: "C1" }, "t").headers["content-type"], /form-urlencoded/);
});

test("messages with blocks stay JSON", () => {
  const init = slackRequestInit("chat.postMessage", { channel: "C1", text: "hi", blocks: [{ type: "section" }] }, "t");
  assert.match(init.headers["content-type"], /^application\/json/);
  assert.deepEqual(JSON.parse(init.body).blocks, [{ type: "section" }]);
});
