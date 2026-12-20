// ISS-004: the request handler and the adapters' shared parts.
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { test } from "node:test";
import { BODY_LIMIT, readBody, respond } from "../lib/body.mjs";
import { handle } from "../lib/handler.mjs";

const post = (fields) => handle({ method: "POST", path: "/", body: new URLSearchParams(fields).toString() });

// Replaces console's writers for the duration of fn and returns what was written.
function captureConsole(fn) {
  const written = [];
  const saved = {};
  for (const name of ["log", "info", "warn", "error", "debug"]) {
    saved[name] = console[name];
    console[name] = (...args) => written.push(args.join(" "));
  }
  try {
    fn();
  } finally {
    Object.assign(console, saved);
  }
  return written;
}

test("GET / answers the opening page", () => {
  const result = handle({ method: "GET", path: "/" });
  assert.equal(result.status, 200);
  assert.match(result.body, /value="15" checked/);
  assert.doesNotMatch(result.body, /Each person pays/);
});

test("POST / with AC-002's values answers the split and keeps the values", () => {
  const result = post({ bill: "84.50", tip: "15", custom: "", people: "4" });
  assert.equal(result.status, 200);
  for (const amount of ["$12.68", "$97.18", "$24.30"]) assert.ok(result.body.includes(amount), amount);
  assert.match(result.body, /name="bill" value="84.50"/);
  assert.match(result.body, /name="people" value="4"/);
});

test("an invalid POST / answers the messages and no result", () => {
  const result = post({ bill: "", tip: "15", custom: "", people: "0" });
  assert.equal(result.status, 200);
  assert.match(result.body, /Enter the bill total\./);
  assert.match(result.body, /Enter a whole number of people from 1 to 50\./);
  assert.doesNotMatch(result.body, /Each person pays/);
});

test("any other path or method answers 404 Page not found", () => {
  for (const request of [{ method: "GET", path: "/anything" }, { method: "POST", path: "/split", body: "" }, { method: "PUT", path: "/" }, { method: "DELETE", path: "/" }]) {
    const result = handle(request);
    assert.equal(result.status, 404, JSON.stringify(request));
    assert.match(result.body, /Page not found/);
  }
});

test("every answer is HTML and no-store", () => {
  for (const result of [handle({ method: "GET", path: "/" }), post({ bill: "1", people: "1" }), handle({ method: "GET", path: "/x" })]) {
    assert.equal(result.headers["cache-control"], "no-store");
    assert.equal(result.headers["content-type"], "text/html; charset=utf-8");
  }
});

test("P-003: handle() writes nothing to the console", () => {
  const written = captureConsole(() => {
    post({ bill: "84.50", tip: "15", custom: "", people: "4" });
    post({ bill: "abc", tip: "custom", custom: "101", people: "0" });
    handle({ method: "GET", path: "/" });
  });
  assert.deepEqual(written, []);
});

test("a body over 2,048 bytes is cut at 2,048 bytes", async () => {
  const body = await readBody(Readable.from([Buffer.alloc(1500, "a"), Buffer.alloc(1500, "b")]));
  assert.equal(body.length, BODY_LIMIT);
  assert.equal(body, "a".repeat(1500) + "b".repeat(BODY_LIMIT - 1500));
});

test("a throwing handler answers 500 with the fixed text and logs only the error name", () => {
  const response = { status: null, headers: null, text: null, writeHead(status, headers) { this.status = status; this.headers = headers; }, end(text) { this.text = text; } };
  const written = captureConsole(() => respond(response, () => { throw new TypeError("bill 84.50 was bad"); }));
  assert.equal(response.status, 500);
  assert.equal(response.text, "Something went wrong. Please try again.");
  assert.deepEqual(written, [JSON.stringify({ event: "server_error", errorName: "TypeError" })]);
});
