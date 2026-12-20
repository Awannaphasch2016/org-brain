// Sentry for karant.ai (owner, 21 Dec 2026: "lets add sentry too. so later we
// have logs from sentry vs vercel by then we can run experiments to determine
// which is better"). Sentry adds what Vercel Agent Runs and run_events do not:
// errors grouped into issues across runs and releases, alerts, and the errors
// the app catches and only logs (console.error), which reach no run record.
//
// Without SENTRY_DSN the SDK sends nothing, so tests, builds and sandboxes
// without the variable are unchanged.
import { redactSecrets } from "./obs.mjs";

// Prompts, model replies and tool inputs and outputs stay out of Sentry: for
// client projects they hold the client's documents. Vercel Agent Runs and
// run_events keep them. Spans still carry model, tool, tokens, cost and time.
export const GEN_AI_CONTENT = Object.freeze({ inputs: false, outputs: false });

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
  }
  if (event.extra && typeof event.extra === "object") {
    for (const key of Object.keys(event.extra)) {
      if (typeof event.extra[key] === "string") event.extra[key] = redactSecrets(event.extra[key]);
    }
  }
  return event;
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
    beforeSendTransaction: scrubEvent,
  };
}
