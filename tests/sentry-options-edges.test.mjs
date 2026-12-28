// What leaves for Sentry in the less common shapes (lib/sentry-options.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { scrubEvent, scrubSpan, sentryOptions } from "../lib/sentry-options.mjs";

const TOKEN = `xoxb-${"1".repeat(20)}`;

test("a breadcrumb's data loses secret-shaped values too, not only its message", () => {
  const event = scrubEvent({
    breadcrumbs: [
      { category: "console", message: `got ${TOKEN}`, data: { logger: "console", arguments: [`got ${TOKEN}`, 7] } },
      { category: "http", data: { url: `https://example.test/?token=${TOKEN}`, status_code: 200 } },
    ],
  });
  assert.deepEqual(event.breadcrumbs, [
    { category: "console", message: "got [redacted]", data: { logger: "console", arguments: ["got [redacted]", 7] } },
    { category: "http", data: { url: "https://example.test/?token=[redacted]", status_code: 200 } },
  ]);
});

test("an event or span with missing or odd parts passes through unchanged instead of throwing", () => {
  for (const nothing of [null, undefined, "text"]) {
    assert.equal(scrubEvent(nothing), nothing);
    assert.equal(scrubSpan(nothing), nothing);
  }
  const event = { message: { formatted: "x" }, exception: { values: [{ type: "Error" }] }, breadcrumbs: [{ category: "ui" }], extra: null };
  assert.deepEqual(scrubEvent(structuredClone(event)), event);
  assert.deepEqual(scrubSpan({ name: "chat" }), { name: "chat" });
});

test("Sentry's own environment and release win over Vercel's, and an empty DSN is off", () => {
  const options = sentryOptions({ SENTRY_DSN: "", SENTRY_ENVIRONMENT: "trial", VERCEL_ENV: "production", SENTRY_RELEASE: "r-1", VERCEL_GIT_COMMIT_SHA: "abc" });
  assert.deepEqual([options.enabled, options.dsn, options.environment, options.release], [false, undefined, "trial", "r-1"]);
  assert.equal(options.beforeSend, scrubEvent);
});
