// The Agent Playground's runs (Ivy, 18 Dec 2026): one writer/verifier pair
// run alone, outside any workflow run, on an input and settings a person
// chooses, so two settings can be compared on the same input.
//
// The first pair is the SRS unit (srs-writer + srs-verifier). It runs the
// same loop as a workflow run (lib/intelligent-unit.mjs runUnit: rubric,
// threshold, rounds, findings back to the writer), with the subagents' own
// instructions and skills (generated/playground-srs-pair.mjs). What differs:
//   - no tools: the writer gets the whole input as text and returns the SRS
//     itself as its work, not a commit; nothing is written to any repository
//     and nobody is asked a question (an open question stays open in the
//     SRS and the verifier can mark it [person]);
//   - the company-knowledge skill, built at deploy time, is left out.
//
// Spending: every playground run together may spend at most CAP_USD. A model
// call is sent only after it has reserved what it could cost within the cap
// (model_test_budgets, experiment PLAYGROUND_EXPERIMENT, the same ledger as
// the UI/UX model test in lib/model-test.mjs); once the cap is reached, the
// call is not sent and the run fails, saying why. A reservation needs the
// model's price, read from model_prices (lib/model-prices.mjs). Every call also passes the platform's own spend
// reservation (lib/spend-reservation.mjs) like every other paid call.
//
// Records, append-only, no new table:
//   run_events  project_key PLAYGROUND_PROJECT: the run's start (settings,
//               input as payload), each step of the loop (unit.*), and its
//               end (kind "playground", name "playground.run": outcome,
//               scores, findings, rounds, cost, duration; the output as payload)
//   model_calls each model call, as the route records every call, with the
//               agent playground:srs-writer or playground:srs-verifier
import { runUnit, unitSummary } from "./intelligent-unit.mjs";
import { srsUnit } from "./srs-unit-core.mjs";
import { PERSON_QUOTE_ASK, PERSON_QUOTE_DROPPED, consistencyFindings, missingCaseInputs, quotesTheInputs, srsRefusals } from "./srs-refusals.mjs";
import { ARMS } from "./model-test-arms.mjs";

export const PLAYGROUND_EXPERIMENT = "agent-playground";
export const PLAYGROUND_PROJECT = "agent-playground";
export const CAP_USD = 10;
export const INPUT_MAX = 60_000;
export const EXTRA_MAX = 4_000;
export const MAX_ROUNDS = 3;
export const PAIRS = Object.freeze(["srs"]);

// The models a run may choose: short name -> the arm (model, host). Only
// models karant.ai's route serves (lib/model-route.mjs OPENROUTER_MODELS):
// DeepSeek and Haiku. A call reads its model's price from the database
// (model_prices, lib/model-prices.mjs) and is not sent when it has none.
const SERVED = /^(deepseek|anthropic)\//;
export const PLAYGROUND_MODELS = Object.freeze(Object.fromEntries(ARMS.filter((arm) => SERVED.test(arm.model)).map((arm) => [arm.workflow.replace(/^uiux-test-/, ""), arm])));
// The agent name the route records a playground call under (model_calls).
export const PLAYGROUND_AGENT_PREFIX = "playground:";
export const DEFAULT_PLAYGROUND_MODEL = "deepseek";

export const PLAYGROUND_NOTE = [
  "# Agent Playground run",
  "",
  "This is an isolated test run of this agent, outside any project's workflow. You have no tools: no load_project, ask_question, open_items, validate_srs, submit_srs_draft or file tools, and no repository. Where your instructions tell you to call a tool, work from the input below instead.",
  "- Everything you know about the project is in the input message. Treat it as the approved TOR and project plan.",
  "- Where you would ask the person, do not decide it yourself: list it in the work as an open question for the person.",
  "- Return the full document as your work (not a commit), and in decisions only what the input itself records as decided.",
  "- Reply with one JSON object only, no other text.",
].join("\n");

const WRITER_SHAPE = 'Reply with JSON: {"work": "<the full SRS in Markdown>", "decisions": [{"question": "...", "answer": "...", "decidedBy": "..."}]}';
const VERIFIER_SHAPE = 'Reply with JSON: {"scores": [{"criterion": "<criterion id>", "score": <1-10>, "evidence": "..."}], "findings": [{"text": "...", "kind": "writer" | "person" | "unit"}]}';

const fail = (message) => ({ ok: false, error: message });

// A run's settings, checked: { pair, model, writerModel, verifierModel,
// threshold, maxRounds, extraInstructions, verifierInstructions, label }.
export function playgroundSettings(raw = {}) {
  const pair = raw.pair ?? "srs";
  if (!PAIRS.includes(pair)) return fail(`Only these pairs run alone yet: ${PAIRS.join(", ")}.`);
  const model = raw.model ?? DEFAULT_PLAYGROUND_MODEL;
  const writerModel = raw.writerModel ?? model;
  const verifierModel = raw.verifierModel ?? model;
  for (const name of [model, writerModel, verifierModel]) {
    if (!PLAYGROUND_MODELS[name]) return fail(`Choose a model from: ${Object.keys(PLAYGROUND_MODELS).join(", ")}.`);
  }
  const threshold = raw.threshold === undefined ? 8 : Number(raw.threshold);
  if (!Number.isInteger(threshold) || threshold < 1 || threshold > 10) return fail("threshold must be a whole number from 1 to 10.");
  const maxRounds = raw.maxRounds === undefined ? 2 : Number(raw.maxRounds);
  if (!Number.isInteger(maxRounds) || maxRounds < 1 || maxRounds > MAX_ROUNDS) return fail(`maxRounds must be a whole number from 1 to ${MAX_ROUNDS}.`);
  const text = (value, name) => {
    if (value === undefined || value === null) return "";
    if (typeof value !== "string" || value.length > EXTRA_MAX) throw new Error(`${name} must be text of at most ${EXTRA_MAX} characters.`);
    return value.trim();
  };
  try {
    // The three refusals of lib/srs-refusals.mjs, each off unless asked for.
    // A run with none on has no `refusals` in its settings, as before.
    const refusals = srsRefusals(raw.refusals ?? {});
    const judges = raw.judges === undefined || raw.judges === null ? null : Number(raw.judges);
    if (judges !== null && !(Number.isInteger(judges) && judges >= 2 && judges <= 3)) throw new Error("judges must be 2 or 3");
    return {
      ok: true,
      settings: {
        pair, model, writerModel, verifierModel, threshold, maxRounds,
        extraInstructions: text(raw.extraInstructions, "extraInstructions"),
        verifierInstructions: text(raw.verifierInstructions, "verifierInstructions"),
        label: text(raw.label, "label").slice(0, 100),
        ...(Object.values(refusals).some(Boolean) ? { refusals } : {}),
        // For a test of a steadier judgment: that many fresh verifiers a
        // round, medians per criterion (lib/intelligent-unit.mjs). Recorded
        // only when asked for.
        ...(judges === null ? {} : { judges }),
      },
    };
  } catch (error) {
    return fail(error.message);
  }
}

export function checkInput(input) {
  if (typeof input !== "string" || !input.trim()) return fail("Give the input: the project material the writer works from (for the SRS: the TOR and project plan).");
  if (input.length > INPUT_MAX) return fail(`The input has at most ${INPUT_MAX} characters.`);
  return { ok: true, input };
}

// The unit the run's loop runs: the SRS unit with the run's threshold and rounds.
export function playgroundUnit(rubric, settings) {
  return { ...srsUnit(rubric), threshold: settings.threshold, maxRounds: settings.maxRounds };
}

// The system prompt of each subagent in the run.
export function systemPrompts(texts, settings) {
  const extra = (title, value) => (value ? `\n\n---\n\n# ${title}\n\n${value}` : "");
  return {
    "srs-writer": `${PLAYGROUND_NOTE}\n\n---\n\n${texts.writer}${extra("Extra instructions for this run", settings.extraInstructions)}\n\n${WRITER_SHAPE}`,
    "srs-verifier": `${PLAYGROUND_NOTE}\n\n---\n\n${texts.verifier}${extra("Extra instructions for this run", settings.verifierInstructions)}\n\n${VERIFIER_SHAPE}`,
  };
}

// The first JSON object in a reply, or null.
export function jsonOf(text) {
  const raw = String(text ?? "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start < 0 || end <= start) return null;
    try {
      return JSON.parse(raw.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}

// openAgent for runUnit: each subagent is a conversation with one model, no
// tools. callModel({ agent, model, system, messages }) -> { text } or throws.
export function playgroundOpenAgent({ settings, prompts, callModel }) {
  return (name) => {
    const model = name === "srs-verifier" ? settings.verifierModel : settings.writerModel;
    const messages = [];
    return {
      async send(message) {
        messages.push({ role: "user", content: String(message) });
        let outcome;
        try {
          const { text } = await callModel({ agent: name, model, system: prompts[name], messages: [...messages] });
          messages.push({ role: "assistant", content: String(text ?? "") });
          const data = jsonOf(text);
          outcome = data ? { status: "completed", reply: text, data } : { status: "failed", reply: text, data: undefined, error: { code: "no_json", message: "the reply was not a JSON object" } };
        } catch (error) {
          outcome = { status: "failed", reply: "", data: undefined, error: { code: error?.code ?? "model_call", message: error instanceof Error ? error.message : String(error) } };
        }
        return { result: async () => outcome };
      },
    };
  };
}

const newId = () => globalThis.crypto.randomUUID();

// Runs one pair alone and records it. store: the platform store (or a test
// double with recordRunEvent). callModel: as above; it is given `onCost`
// through `meter` so the run's cost is the sum of its calls'.
//   texts: { writer, verifier, rubric } (generated/playground-srs-pair.mjs)
export async function runPlayground({ input, settings: raw, texts, callModel, record, now = () => Date.now(), runId = newId(), signal } = {}) {
  const checked = playgroundSettings(raw);
  if (!checked.ok) return { ok: false, status: 400, error: checked.error };
  const given = checkInput(input);
  if (!given.ok) return { ok: false, status: 400, error: given.error };
  const settings = checked.settings;
  const unit = playgroundUnit(texts.rubric, settings);
  const prompts = systemPrompts(texts, settings);
  const started = now();
  const calls = [];
  const metered = async (call) => {
    const at = now();
    try {
      const result = await callModel({ ...call, runId });
      calls.push({ agent: call.agent, model: call.model, costUsd: Number(result.costUsd ?? 0), inputTokens: result.inputTokens ?? 0, outputTokens: result.outputTokens ?? 0, durationMs: now() - at, status: "ok" });
      return result;
    } catch (error) {
      calls.push({ agent: call.agent, model: call.model, costUsd: Number(error?.costUsd ?? 0), inputTokens: 0, outputTokens: 0, durationMs: now() - at, status: "failed" });
      throw error;
    }
  };
  const base = { projectKey: PLAYGROUND_PROJECT, stage: settings.pair, attrs: { playgroundRunId: runId } };
  const note = async (fields) => {
    try {
      await record?.({ ...base, ...fields, attrs: { ...base.attrs, ...(fields.attrs ?? {}) } });
    } catch {
      // Recording never stops the run.
    }
  };
  await note({ kind: "playground", name: "playground.run.started", outcome: "running", agent: unit.id, payload: input, attrs: { settings, inputChars: input.length } });
  const result = await runUnit({
    unit,
    input,
    openAgent: playgroundOpenAgent({ settings, prompts, callModel: metered }),
    signal,
    record: (event) => note({ ...event, attrs: { ...(event.attrs ?? {}) } }),
    ...(settings.refusals?.inputCheck ? { inputCheck: missingCaseInputs } : {}),
    // The work is the whole document here, traceability table included.
    ...(settings.refusals?.consistencyPass ? { check: (work) => { const found = consistencyFindings(work); return { ok: found.length === 0, errors: found.map((text) => `the document disagrees with itself: ${text}`) }; } } : {}),
    ...(settings.judges ? { judges: settings.judges } : {}),
    ...(settings.refusals?.personQuote ? { personQuote: { quotes: quotesTheInputs, ask: PERSON_QUOTE_ASK, dropped: PERSON_QUOTE_DROPPED } } : {}),
  });
  const last = result.rounds.at(-1);
  const run = {
    id: runId,
    pair: settings.pair,
    settings,
    status: result.status,
    reason: result.reason ?? "",
    summary: unitSummary(result),
    rounds: result.rounds.map((round) => ({ round: round.round, accepted: round.accepted, scores: round.scores, findings: round.findings, workChars: String(round.work ?? "").length, ...(round.check?.ok === false ? { checkErrors: round.check.errors } : {}), ...(round.droppedFindings ? { droppedFindings: round.droppedFindings } : {}), ...(round.judgments ? { judgments: round.judgments } : {}) })),
    ...(result.refused ? { refused: true } : {}),
    scores: result.scores ?? last?.scores ?? [],
    findings: last?.findings ?? [],
    output: String(result.work ?? last?.work ?? ""),
    costUsd: Number(calls.reduce((sum, call) => sum + call.costUsd, 0).toFixed(6)),
    calls,
    durationMs: now() - started,
  };
  await note({
    kind: "playground", name: "playground.run", outcome: run.status, agent: unit.id,
    costUsd: run.costUsd, durationMs: run.durationMs, round: run.rounds.length, maxRounds: settings.maxRounds,
    inputTokens: calls.reduce((sum, call) => sum + call.inputTokens, 0), outputTokens: calls.reduce((sum, call) => sum + call.outputTokens, 0),
    errorMessage: run.status === "failed" ? run.reason : "",
    payload: run.output,
    attrs: { settings, status: run.status, reason: run.reason, scores: run.scores, findings: run.findings, rounds: run.rounds, calls },
  });
  return { ok: true, run };
}

// The runs recorded in run_events, newest first: each run's start and, once
// it ended, its result. rows: run_events rows of PLAYGROUND_PROJECT.
export function playgroundRuns(rows, { ids = null, withOutput = false } = {}) {
  const byId = new Map();
  for (const row of rows) {
    if (row.kind !== "playground") continue;
    const id = row.attrs?.playgroundRunId;
    if (!id || (ids && !ids.includes(id))) continue;
    const entry = byId.get(id) ?? { id };
    if (row.name === "playground.run.started") {
      entry.startedAt = new Date(row.at).toISOString();
      entry.settings = row.attrs.settings;
      entry.inputChars = row.attrs.inputChars ?? null;
      if (withOutput) entry.input = row.payload ?? "";
      entry.status ??= "running";
    }
    if (row.name === "playground.run") {
      Object.assign(entry, {
        endedAt: new Date(row.at).toISOString(),
        settings: entry.settings ?? row.attrs.settings,
        status: row.attrs.status ?? row.outcome,
        reason: row.attrs.reason ?? "",
        scores: row.attrs.scores ?? [],
        findings: row.attrs.findings ?? [],
        rounds: row.attrs.rounds ?? [],
        calls: row.attrs.calls ?? [],
        costUsd: row.cost_usd === null || row.cost_usd === undefined ? null : Number(row.cost_usd),
        durationMs: row.duration_ms ?? null,
        outputChars: String(row.payload ?? "").length,
        ...(withOutput ? { output: row.payload ?? "" } : {}),
      });
    }
    byId.set(id, entry);
  }
  return [...byId.values()].sort((a, b) => String(b.startedAt ?? b.endedAt ?? "").localeCompare(String(a.startedAt ?? a.endedAt ?? "")));
}

// The cap's ledger on the platform's database, as the UI/UX model test keeps
// its own (lib/model-test.mjs platformLedger), and each call's usage in
// model_calls. Without a database no call is sent.
export function playgroundLedger({ store }) {
  return {
    async reserve(amount) {
      if (!store) return { ok: false, reason: "The Agent Playground keeps its spending cap in the platform's database, which is not connected here, so no call is sent." };
      const budget = await store.reserveModelTest({ experiment: PLAYGROUND_EXPERIMENT, capUsd: CAP_USD, amount });
      if (budget) return { ok: true, budget };
      const now = await store.modelTestBudget(PLAYGROUND_EXPERIMENT);
      return { ok: false, reason: `The Agent Playground may spend at most $${CAP_USD.toFixed(2)} across all its runs. $${Number(now?.committed_usd ?? 0).toFixed(2)} is spent and $${Number(now?.reserved_usd ?? 0).toFixed(2)} is held by calls still running, so this call (up to $${Number(amount).toFixed(2)}) was not sent.` };
    },
    async settle({ reserved, cost }) {
      await store.settleModelTest({ experiment: PLAYGROUND_EXPERIMENT, reserved, cost });
    },
  };
}

// What is spent and left of the cap.
export async function playgroundBudget(store) {
  const row = store ? await store.modelTestBudget(PLAYGROUND_EXPERIMENT) : null;
  const spent = Number(row?.committed_usd ?? 0);
  const held = Number(row?.reserved_usd ?? 0);
  return { capUsd: CAP_USD, spentUsd: spent, heldUsd: held, leftUsd: Math.max(0, CAP_USD - spent - held) };
}
