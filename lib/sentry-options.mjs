// Sentry for karant.ai (CD-062; owner, 21 Dec 2026: "lets add sentry too. so later we
// have logs from sentry vs vercel by then we can run experiments to determine
// which is better"). Sentry adds what Vercel Agent Runs and run_events do not:
// errors grouped into issues across runs and releases, alerts, and the errors
// the app catches and only logs (console.error), which reach no run record.
//
// Without SENTRY_DSN the SDK sends nothing, so tests, builds and sandboxes
// without the variable are unchanged.
import { redactSecrets } from "./obs.mjs";

// Prompts, model replies and tool inputs and outputs go to Sentry too (owner,
// 21 Dec 2026: "add to sentry too"), as they do to Vercel Agent Runs and
// run_events, so the comparison is like for like. For client projects they
// hold the client's documents. Sentry filters keys such as auth and password;
// eve's trace policy (lib/eve-observability.ts) already records content for
// every audience.
export const GEN_AI_CONTENT = Object.freeze({ inputs: true, outputs: true });

// The every-2-minutes phase watch, as a Sentry cron monitor: a missed or
// failed check-in raises an issue (agents/specification/agent/schedules).
export const PHASE_WATCH_MONITOR = Object.freeze({
  slug: "phase-watch",
  config: Object.freeze({ schedule: Object.freeze({ type: "crontab", value: "*/2 * * * *" }), checkinMargin: 2, maxRuntime: 5, timezone: "UTC" }),
});

// Every value that leaves for Sentry passes the same secret redaction as
// run_events (lib/obs.mjs).
export function scrubEvent(event) {
  if (!event || typeof event !== "object") return event;
  if (typeof event.message === "string") event.message = redactSecrets(event.message);
  for (const exception of event.exception?.values ?? []) {
    if (typeof exception.value === "string") exception.value = redactSecrets(exception.value);
  }
  for (const crumb of event.breadcrumbs ?? []) {
    if (typeof crumb.message === "string") crumb.message = redactSecrets(crumb.message);
    // The console and request breadcrumbs keep the same text again in data
    // (the logged arguments, the request's URL).
    scrubStrings(crumb.data);
  }
  scrubStrings(event.extra);
  return event;
}

// Spans carry prompts, replies and tool data as attributes. Sentry streams
// spans one by one, so they pass here, not through beforeSendTransaction.
export function scrubSpan(span) {
  if (span && typeof span === "object") scrubStrings(span.attributes);
  return span;
}

function scrubStrings(record) {
  if (!record || typeof record !== "object") return;
  for (const key of Object.keys(record)) {
    const value = record[key];
    if (typeof value === "string") record[key] = redactSecrets(value);
    else if (value && typeof value === "object" && typeof value.value === "string") record[key] = { ...value, value: redactSecrets(value.value) };
    else if (Array.isArray(value)) record[key] = value.map((entry) => (typeof entry === "string" ? redactSecrets(entry) : entry));
  }
}

// The options for Sentry.init / Sentry.eveInstrumentation, from the
// environment. Every trace is kept: we run a few dozen steps a week, and the
// comparison with Vercel needs whole runs, not a sample.
export function sentryOptions(env = process.env) {
  const dsn = env.SENTRY_DSN || undefined;
  return {
    dsn,
    enabled: Boolean(dsn),
    environment: env.SENTRY_ENVIRONMENT || env.VERCEL_ENV || "development",
    release: env.SENTRY_RELEASE || env.VERCEL_GIT_COMMIT_SHA || undefined,
    tracesSampleRate: 1.0,
    sendDefaultPii: false,
    dataCollection: { genAI: { ...GEN_AI_CONTENT } },
    beforeSend: scrubEvent,
    beforeSendSpan: scrubSpan,
  };
}
