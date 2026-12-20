// Sentry's options (CD-062, lib/sentry-options.mjs): nothing is sent without a DSN,
// prompt and reply content is sent, and secrets are redacted.
import test from "node:test";
import assert from "node:assert/strict";
import { GEN_AI_CONTENT, PHASE_WATCH_MONITOR, scrubEvent, scrubSpan, sentryOptions } from "../lib/sentry-options.mjs";

test("without SENTRY_DSN, Sentry is off", () => {
  const options = sentryOptions({});
  assert.equal(options.dsn, undefined);
  assert.equal(options.enabled, false);
  assert.equal(options.environment, "development");
});

test("with a DSN, Sentry runs in Vercel's environment and release, with gen_ai content and without personal data", () => {
  const options = sentryOptions({ SENTRY_DSN: "https://k@o1.ingest.us.sentry.io/2", VERCEL_ENV: "production", VERCEL_GIT_COMMIT_SHA: "abc123" });
  assert.equal(options.enabled, true);
  assert.equal(options.environment, "production");
  assert.equal(options.release, "abc123");
  assert.deepEqual(options.dataCollection.genAI, { inputs: true, outputs: true });
  assert.deepEqual(GEN_AI_CONTENT, { inputs: true, outputs: true });
  assert.equal(options.sendDefaultPii, false);
  assert.equal(options.tracesSampleRate, 1);
});

test("an event's message, exception, breadcrumbs and extra lose secret-shaped values", () => {
  const token = `xoxb-${"1".repeat(20)}`;
  const event = scrubEvent({
    message: `failed with ${token}`,
    exception: { values: [{ type: "Error", value: `Bearer ${"a".repeat(30)}` }] },
    breadcrumbs: [{ message: `ghp_${"b".repeat(20)}` }],
    extra: { arguments: `sk-${"c".repeat(30)}`, count: 2 },
  });
  assert.equal(event.message, "failed with [redacted]");
  assert.equal(event.exception.values[0].value, "[redacted]");
  assert.equal(event.breadcrumbs[0].message, "[redacted]");
  assert.equal(event.extra.arguments, "[redacted]");
  assert.equal(event.extra.count, 2);
});

test("the phase watch monitor matches its schedule", () => {
  assert.equal(PHASE_WATCH_MONITOR.slug, "phase-watch");
  assert.equal(PHASE_WATCH_MONITOR.config.schedule.value, "*/2 * * * *");
});

test("a span's attributes lose secret-shaped values, so recorded prompts and replies cannot carry tokens", () => {
  const span = scrubSpan({
    name: "chat",
    attributes: {
      "gen_ai.input.messages": `use ghs_${"d".repeat(20)}`,
      "gen_ai.output.messages": { value: `token xoxp-${"2".repeat(20)}`, type: "string" },
      "gen_ai.usage.input_tokens": 12,
      tags: [`sk-${"e".repeat(30)}`],
    },
  });
  assert.equal(span.attributes["gen_ai.input.messages"], "use [redacted]");
  assert.deepEqual(span.attributes["gen_ai.output.messages"], { value: "token [redacted]", type: "string" });
  assert.equal(span.attributes["gen_ai.usage.input_tokens"], 12);
  assert.deepEqual(span.attributes.tags, ["[redacted]"]);
  assert.equal(sentryOptions({}).beforeSendSpan, scrubSpan);
});
