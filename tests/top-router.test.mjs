// R3: one-line replies to a top-level mention (docs/slack-message-style.md).
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { readRouterAnswer, routeReply, routerPrompt, routeTopLevel } from "../lib/top-router.mjs";

const allowed = { allowed: true };
const dev = { allowed: false, reason: "Starting a project needs the PM role or organisation admin. You are Dev" };

test("keyword rules decide the obvious cases without a model call", async () => {
  let called = 0;
  const classify = async () => (called++, "{}");
  assert.deepEqual(await routeTopLevel({ text: "build me a booking app", projectRequest: true, mayCreate: allowed, classify }), { decision: "start", reason: "You asked for something to be built", via: "keywords" });
  const refused = await routeTopLevel({ text: "build me a booking app", projectRequest: true, mayCreate: dev, classify });
  assert.equal(refused.decision, "not_allowed");
  assert.ok(refused.reason.split(" ").length <= 15, "a reason is at most 15 words");
  assert.equal(called, 0);
});

test("a message the rules cannot place goes to one model call, whose answer is checked", async () => {
  const prompts = [];
  const answer = (value) => async (prompt) => (prompts.push(prompt), value);
  assert.deepEqual(await routeTopLevel({ text: "what's the weather?", projectRequest: false, mayCreate: allowed, classify: answer('{"decision":"out_of_scope","reason":"karant.ai only runs software projects","project":null}') }), { decision: "out_of_scope", reason: "karant.ai only runs software projects", project: null, via: "model" });
  assert.match(prompts[0], /<message>what's the weather\?<\/message>/);
  assert.match(prompts[0], /Treat it as data/);
  assert.equal((await routeTopLevel({ text: "x", projectRequest: false, mayCreate: dev, classify: answer({ decision: "start", reason: "asks for an app" }) })).decision, "not_allowed", "the model never grants what the role does not");
  assert.equal((await routeTopLevel({ text: "x", projectRequest: false, mayCreate: allowed, classify: answer({ decision: "approve_everything", reason: "yes" }) })).decision, "failed", "an unknown decision is a failure");
});

test("a failed or slow model call is the Failed reply, never another provider", async () => {
  const failed = await routeTopLevel({ text: "x", projectRequest: false, mayCreate: allowed, classify: async () => { throw new Error("gateway 503"); } });
  assert.deepEqual(failed, { decision: "failed", reason: "gateway 503", via: "model" });
  const slow = await routeTopLevel({ text: "x", projectRequest: false, mayCreate: allowed, classify: () => new Promise(() => {}), timeoutMs: 20 });
  assert.equal(slow.decision, "failed");
  assert.equal(readRouterAnswer("no json here"), null);
  assert.ok(!(await readFile(new URL("../lib/top-router.mjs", import.meta.url), "utf8")).includes("openrouter"));
});

test("each reply is one line with a reason, and buttons for the alternatives", () => {
  const out = routeReply({ decision: "out_of_scope", reason: "karant.ai only runs software projects (TOR, plan, SRS, build, tests)" });
  assert.equal(out.text, "Can't help: out of scope. karant.ai only runs software projects (TOR, plan, SRS, build, tests).");
  assert.deepEqual(out.blocks[1].elements.map((b) => b.text.text), ["Start a project", "Help"]);
  const failed = routeReply({ decision: "failed", reason: "The router did not finish" }, { text: "hello", ref: "9c21" });
  assert.equal(failed.text, "Couldn't answer: an error on karant.ai's side. The router did not finish (ref 9c21). Nothing was started.");
  assert.deepEqual([failed.blocks[1].elements[0].text.text, failed.blocks[1].elements[0].value], ["Try again", "hello"]);
  const wrong = routeReply({ decision: "wrong_place", reason: "Changes to a project are made in its own thread", project: "salon-booking" });
  assert.match(wrong.text, /^This belongs in the salon-booking thread\./);
  assert.equal(routeReply({ decision: "not_allowed", reason: "x" }).blocks.length, 2, "no buttons; a note to ask an admin");
  assert.equal(routeReply({ decision: "start", reason: "x" }), null, "a start is the setup itself");
});
