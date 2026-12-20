// What every phase agent records about its own work (owner, 18 Dec 2026:
// maximise the context an authorised agent has to diagnose a run, with
// platform features first). Three files under each agent's
// agent/instrumentation/ export these:
//
// - otel.ts: the trace policy. eve records model and tool content in traces
//   only for public conversations or development by default; our runs are
//   private Slack and web conversations, so their traces had no content.
//   Recording both directions for every audience also keeps Workflow's
//   transcripts (eve deletes them on completion when a direction is off).
// - agent-runs.ts: Vercel Agent Runs, eve's built-in destination, with an
//   export policy that replaces secret-shaped values before they leave.
// - karant.ts: lifecycle events (sessions, turns, model calls, tool and
//   subagent calls, questions to a person) stored in run_events by
//   lib/obs.mjs, so a failed turn keeps why it failed and what the model said
//   last (17 Dec: the SRS writer's schema failures left no trace).
import { defineInstrumentation } from "eve/instrumentation";
import { agentRuns, otel } from "eve/instrumentation/otel";
import * as Sentry from "@sentry/node";
import { emit, redactSecrets } from "./obs.mjs";
import { sentryOptions } from "./sentry-options.mjs";

const everything = () => ({ emit: true, recordInputs: true, recordOutputs: true }) as const;

export function karantOtel() {
  return otel({ tracePolicy: everything });
}

const SECRET_SHAPE = /(ghs_|ghp_|github_pat_|xox[a-z]-|sk-[A-Za-z0-9-_]{16,}|Bearer\s+[A-Za-z0-9._~+/=-]{10,})/;

export function karantAgentRuns() {
  return agentRuns({
    exportPolicy: {
      attribute: ({ value }) => {
        if (typeof value === "string" && SECRET_SHAPE.test(value)) return { replace: true, value: redactSecrets(value) };
        if (Array.isArray(value) && value.some((entry) => typeof entry === "string" && SECRET_SHAPE.test(entry))) {
          return { replace: true, value: value.map((entry) => (typeof entry === "string" ? redactSecrets(entry) : String(entry))) };
        }
        return { emit: true };
      },
    },
  });
}

// What this process knows about each session, from its session.started, so a
// later event that carries only a session id can say whose it was.
type Known = { agent: string; root: string; parent: string; parentAgent: string; eveTraceId: string };
const sessions = new Map<string, Known>();
// The last thing the model said in each session, for a turn that then fails.
const lastSaid = new Map<string, { text: string; finishReason: string }>();
const KEEP = 500;

function remember<V>(map: Map<string, V>, key: string, value: V) {
  map.delete(key);
  map.set(key, value);
  if (map.size > KEEP) map.delete(map.keys().next().value as string);
}

function where(sessionId: string, rootSessionId = "") {
  const known = sessions.get(sessionId);
  return {
    sessionId,
    rootSessionId: rootSessionId || known?.root || "",
    parentSessionId: known?.parent ?? "",
    agent: known?.agent ?? "",
    parentAgent: known?.parentAgent ?? "",
    eveTraceId: known?.eveTraceId ?? "",
  };
}

function textOf(content: readonly { type: string; text?: string; toolName?: string; input?: unknown }[] | undefined) {
  return (content ?? [])
    .map((part) => (part.type === "text" || part.type === "reasoning" ? `[${part.type}] ${part.text ?? ""}` : part.type === "tool-call" ? `[tool-call ${part.toolName}] ${JSON.stringify(part.input ?? null)}` : `[${part.type}]`))
    .join("\n");
}

function costOf(event: { usage?: { costUsd?: number }; providerMetadata?: Readonly<Record<string, unknown>> }) {
  if (Number.isFinite(event.usage?.costUsd)) return event.usage?.costUsd;
  const openrouter = event.providerMetadata?.openrouter as { usage?: { cost?: number } } | undefined;
  return Number.isFinite(openrouter?.usage?.cost) ? openrouter?.usage?.cost : undefined;
}

export function karantLifecycle() {
  return defineInstrumentation({
    tracePolicy: everything,
    events: {
      "session.started": async (event) => {
        const parent = event.parentLineage;
        const parentAgent = parent ? (sessions.get(parent.sessionId)?.agent ?? "") : "";
        const known = { agent: event.agentName ?? parent?.subagentName ?? "", root: event.rootSessionId, parent: parent?.sessionId ?? "", parentAgent, eveTraceId: event.traceSeed?.traceId ?? "" };
        remember(sessions, event.sessionId, known);
        await emit({
          kind: "session", name: "session.started", outcome: "started", ...where(event.sessionId, event.rootSessionId),
          attrs: { channel: event.channelKind ?? "", audience: event.channelAudience ?? "", title: event.title ?? "", parentCallId: parent?.callId ?? "", subagent: parent?.subagentName ?? "" },
        });
      },
      "session.ended": async (event) => {
        await emit({ kind: "session", name: "session.ended", outcome: event.outcome, error: event.error ?? undefined, ...where(event.sessionId) });
      },
      "turn.settled": async (event) => {
        if (event.outcome === "completed") return;
        const said = lastSaid.get(event.sessionId);
        await emit({
          kind: "turn", name: "turn.settled", outcome: event.outcome, error: event.error ?? undefined, ...where(event.sessionId),
          payload: said?.text, attrs: { turnId: event.turnId, lastFinishReason: said?.finishReason ?? "" },
        });
      },
      "model.retried": async (event) => {
        await emit({ kind: "model", name: "model.retried", outcome: "retried", error: event.error ?? undefined, ...where(event.scope.sessionId, event.scope.rootSessionId), attrs: { attempt: event.scope.attempt } });
      },
      "model.call.settled": async (event) => {
        const scope = where(event.scope.sessionId, event.scope.rootSessionId);
        if (event.outcome === "failed") {
          await emit({ kind: "model", name: "model.call.settled", outcome: "failed", error: event.error ?? undefined, ...scope });
          return;
        }
        const text = textOf(event.content);
        if (text) remember(lastSaid, event.scope.sessionId, { text, finishReason: event.finishReason });
        await emit({
          kind: "model", name: "model.call.settled", outcome: event.finishReason, ...scope,
          inputTokens: event.usage.inputTokens, outputTokens: event.usage.outputTokens, cachedTokens: event.usage.inputTokenDetails?.cacheReadTokens, costUsd: costOf(event),
          attrs: { model: event.responseModelId ?? "", turnId: event.scope.turnId ?? "", outputChars: text.length },
        });
      },
      "call.requested": (event, ctx) => {
        ctx.state.set({ tool: event.toolName, startedAt: Date.now() });
      },
      "call.settled": async (event, ctx) => {
        const started = ctx.state.get() as { tool?: string } | undefined;
        ctx.state.set(undefined);
        await emit({
          kind: "call", name: "call.settled", outcome: event.outcome, error: event.error ?? undefined, ...where(event.scope.sessionId, event.scope.rootSessionId),
          inputTokens: event.usage?.inputTokens, outputTokens: event.usage?.outputTokens, costUsd: event.usage?.costUsd, durationMs: event.durationMs,
          payload: event.outcome === "completed" ? undefined : JSON.stringify(event.output ?? null),
          attrs: { tool: started?.tool ?? "", errorCode: event.errorCode ?? "", reason: event.reason ?? "", turnId: event.scope.turnId ?? "" },
        });
      },
      "interaction.opened": async (event) => {
        await emit({ kind: "interaction", name: "interaction.opened", outcome: event.kind, ...where(event.scope.sessionId, event.scope.rootSessionId), attrs: { call: event.call?.name ?? "", interactionId: event.interactionId } });
      },
      "interaction.settled": async (event) => {
        await emit({ kind: "interaction", name: "interaction.settled", outcome: event.outcome, error: event.error ?? undefined, ...where(event.scope.sessionId, event.scope.rootSessionId), attrs: { reason: event.reason ?? "", interactionId: event.interactionId, responder: event.responder?.type ?? "" } });
      },
    },
  });
}

// Sentry (CD-062, lib/sentry-options.mjs): errors grouped across runs, the
// console.error lines of failures the app catches and only logs, and agent
// spans with prompt and reply content. sentry.ts under each phase agent's
// agent/instrumentation/ exports this.
export function karantSentry() {
  const options = sentryOptions();
  return defineInstrumentation(
    Sentry.eveInstrumentation({
      ...options,
      integrations: (defaults) => [...defaults, Sentry.captureConsoleIntegration({ levels: ["error"] })],
    }),
  );
}
