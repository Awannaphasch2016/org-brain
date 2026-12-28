// The bot token and Slack calls of a deployment with one workspace.
import assert from "node:assert/strict";
import test from "node:test";

// The module chooses its credentials when it is loaded, so the settings that
// would turn on Vercel Connect or a database are removed first.
for (const name of Object.keys(process.env)) if (/^SLACK_|DATABASE|POSTGRES|^PG/.test(name)) delete process.env[name];
const { slackBotToken, slackCredentials, slackWebApi } = await import("../lib/slack-token.ts");

test("without a connector or self-install, every workspace uses the deployment's token as it is now", async (t) => {
  t.after(() => delete process.env.SLACK_BOT_TOKEN);
  assert.equal(slackCredentials, undefined);
  assert.equal(await slackBotToken("T1"), null);
  process.env.SLACK_BOT_TOKEN = "test-token";
  assert.equal(await slackBotToken("T1"), "test-token");
  assert.equal(await slackBotToken(), "test-token");
});

test("a Slack call without a token is refused before anything is sent", async () => {
  await assert.rejects(slackWebApi(async () => assert.fail("nothing is sent"))("chat.postMessage", { channel: "C1" }), /^Error: no Slack bot token$/);
});

test("a Slack call goes to its method with the token and gives back Slack's answer, refusals included", async (t) => {
  t.after(() => delete process.env.SLACK_BOT_TOKEN);
  process.env.SLACK_BOT_TOKEN = "test-token";
  const calls = [];
  const api = slackWebApi(async (url, init) => (calls.push([url, init.headers.authorization, init.body]), Response.json({ ok: false, error: "channel_not_found" })), "T1");
  assert.deepEqual(await api("conversations.replies", { channel: "C1", ts: "1.0" }), { ok: false, error: "channel_not_found" });
  assert.deepEqual(calls, [["https://slack.com/api/conversations.replies", "Bearer test-token", "channel=C1&ts=1.0"]]);
});
