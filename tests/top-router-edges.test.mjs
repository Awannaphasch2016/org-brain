// What the Slack-facing helpers do with bad input: the router and its model
// answer, a check's failure annotations, and the PDF link.
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import test from "node:test";
import { failuresFromAnnotations, readCheckFailures, SUMMARY_TITLE, trustedApp, withCheckFailures } from "../lib/check-failures.mjs";
import { documentResponse, isDocumentToken, keepDocumentPdf, newDocumentToken } from "../lib/document-links.mjs";
import { answerQuestion, helpAnswerPrompt, readRouterAnswer, routeReply, routerPrompt, routeTopLevel } from "../lib/top-router.mjs";

test("a model answer is read only when its decision is the model's to make and it gives a reason", () => {
  assert.deepEqual(readRouterAnswer('Sure:\n```json\n{"decision":"unclear","reason":"  two\\n words. "}\n```'), { decision: "unclear", reason: "two words", project: null });
  for (const decision of ["not_allowed", "failed", undefined]) assert.equal(readRouterAnswer({ decision, reason: "because" }), null, String(decision));
  for (const reason of [undefined, "", " . "]) assert.equal(readRouterAnswer({ decision: "start", reason }), null, JSON.stringify(reason));
  for (const raw of [null, "{not json}", "[]"]) assert.equal(readRouterAnswer(raw), null, String(raw));
});

test("a project name from the model that could carry Slack markup is dropped", () => {
  const project = (name) => readRouterAnswer({ decision: "wrong_place", reason: "one project", project: name }).project;
  assert.equal(project(" salon-booking "), "salon-booking");
  assert.equal(project("a".repeat(60)), "a".repeat(60));
  for (const name of ["<!channel>", "*bold*", "a".repeat(61), "", 7]) assert.equal(project(name), null, String(name));
});

test("a project request with no permission answer is refused", async () => {
  assert.deepEqual(await routeTopLevel({ text: "build an app", projectRequest: true, mayCreate: undefined }), { decision: "not_allowed", reason: "your role doesn't allow starting a project", via: "keywords" });
});

test("with no model set up, an unplaced message is unclear", async () => {
  const routed = await routeTopLevel({ text: "hello", projectRequest: false, mayCreate: { allowed: true }, classify: null });
  assert.deepEqual([routed.decision, routed.via], ["unclear", "keywords"]);
});

test("a model call that throws before it starts is a failure, and its time limit does not fire later", async (t) => {
  const late = [];
  const note = (error) => late.push(error.message);
  process.on("unhandledRejection", note);
  t.after(() => process.off("unhandledRejection", note));
  const broken = () => { throw new Error("no key"); };
  assert.deepEqual(await routeTopLevel({ text: "x", projectRequest: false, mayCreate: { allowed: true }, classify: broken, timeoutMs: 10 }), { decision: "failed", reason: "no key", via: "model" });
  assert.deepEqual(await answerQuestion({ question: "x", facts: [], answer: broken, timeoutMs: 10 }), { ok: false, reason: "no key" });
  await wait(40);
  assert.deepEqual(late, []);
});

test("a slow model call says which one was slow", async () => {
  const never = () => new Promise(() => {});
  assert.equal((await routeTopLevel({ text: "x", projectRequest: false, mayCreate: { allowed: true }, classify: never, timeoutMs: 5 })).reason, "the router timed out");
  assert.equal((await answerQuestion({ question: "x", facts: [], answer: never, timeoutMs: 5 })).reason, "the answer timed out");
});

test("prompts keep to their limits: 2000 characters a text, 80 facts, no empty fact", () => {
  assert.match(routerPrompt("m".repeat(2001)), /<message>m{2000}<\/message>/);
  const lines = helpAnswerPrompt({ question: "q".repeat(2001), facts: ["", null, "f".repeat(2001), ...Array.from({ length: 100 }, (_, index) => `fact ${index}`)] }).split("\n");
  const facts = lines.slice(lines.indexOf("<facts>") + 1, lines.indexOf("</facts>"));
  assert.equal(facts.length, 80);
  assert.equal(facts[0], "f".repeat(2000));
  assert.equal(facts[1], "fact 0");
  assert.equal(lines.at(-1), `<question>${"q".repeat(2000)}</question>`);
});

test("the wrong-place reply without a project name, and Try again within Slack's 2000-character value", () => {
  assert.equal(routeReply({ decision: "wrong_place", reason: "one project" }).text, "This belongs in a project's thread. one project.");
  assert.equal(routeReply({ decision: "failed", reason: "late" }, { text: "x".repeat(3000) }).blocks[1].elements[0].value.length, 2000);
});

const failure = (title, message) => ({ annotation_level: "failure", title, message });

test("a summary that cannot be read falls back to the one-per-test annotations", () => {
  const perTest = failure("proof: adds: a task", "expected 1,\n got 0");
  const expected = { total: null, failed: [{ name: "adds: a task", error: "expected 1, got 0" }], truncated: false };
  for (const message of ["{cut", "null", JSON.stringify({ schema: 2, failed: [] }), JSON.stringify({ schema: 1, failed: "x" })]) {
    assert.deepEqual(failuresFromAnnotations([failure(SUMMARY_TITLE, message), perTest]), expected, message);
  }
  assert.equal(failuresFromAnnotations([failure(SUMMARY_TITLE, "{cut")]), null, "the summary itself is never a failed test");
  assert.equal(failuresFromAnnotations([{ ...perTest, annotation_level: "warning" }]), null);
  assert.equal(failuresFromAnnotations({ message: "Not Found" }), null);
});

test("a summary's entries are cut to 300 characters, and one without a name is dropped", () => {
  const summary = failure(SUMMARY_TITLE, JSON.stringify({ schema: 1, total: "9", truncated: true, failed: [null, { error: "no name" }, { name: "n".repeat(301), error: "e".repeat(300) }] }));
  assert.deepEqual(failuresFromAnnotations([summary]), { total: null, failed: [{ name: `${"n".repeat(299)}…`, error: "e".repeat(300) }], truncated: true });
});

test("a check run with no app, or in a project repository with no known bot, is not trusted", async () => {
  assert.equal(trustedApp({ owner: "o", repo: "r" }, null), false);
  assert.equal(trustedApp({ origin: {}, projectId: "demo" }, "github-actions"), false);
  const request = async () => assert.fail("nothing may be read");
  assert.equal(await readCheckFailures({ owner: "o", repo: "r", request }, { app: "github-actions" }), null, "no run id");
});

test("a check whose annotations cannot be read keeps its name, and the next check is still read", async () => {
  const run = (id) => ({ id, app: "github-actions" });
  const client = {
    owner: "o",
    repo: "r",
    async request(_method, path) {
      if (path.includes("/check-runs/1/")) throw new Error("403");
      return [failure("proof: b", "no")];
    },
  };
  const items = [{ name: "a", state: "failed", run: run(1) }, { name: "b", state: "passed", found: true, run: run(2) }, { name: "c", state: "failed", run: null }];
  const result = await withCheckFailures(client, { items });
  assert.equal(result.items, items);
  assert.deepEqual(items.map((item) => item.failures), [undefined, { total: null, failed: [{ name: "b", error: "no" }], truncated: false, url: null }, undefined]);
  assert.equal(await withCheckFailures(client, null), null);
});

test("a malformed document token never reaches the store", async () => {
  const store = { documentPdf: async () => assert.fail("the store was asked") };
  const token = newDocumentToken();
  for (const bad of [token.slice(1), `${token}a`, `${token}\n`, `${token.slice(1)}/`, "", null, [token]]) {
    assert.equal(isDocumentToken(bad), false, JSON.stringify(bad));
    assert.equal((await documentResponse(store, bad)).status, 404);
  }
});

test("a served filename cannot break out of its header, and the page is kept private", async () => {
  const response = await documentResponse({ documentPdf: async () => ({ filename: 'a"; x=ü\r\nb.pdf', pdf_base64: "" }) }, newDocumentToken());
  assert.equal(response.headers.get("content-disposition"), 'inline; filename="a___x____b.pdf"');
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  assert.equal(response.headers.get("cache-control"), "private, max-age=31536000, immutable");
});

test("no link is given for a PDF that could not be kept", async () => {
  const store = { saveDocumentPdf: async () => { throw new Error("database down"); } };
  await assert.rejects(keepDocumentPdf(store, { filename: "a.pdf", title: "A", bytes: Buffer.from("x") }, { env: {} }), /^Error: database down$/);
});
