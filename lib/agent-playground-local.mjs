// A stand-in for the platform store and the model, for the Agent Playground's
// tests and for trying it without a database or model keys
// (scripts/agent-playground.mjs --fake). Nothing here is used in production.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseRubric } from "./srs-unit-core.mjs";
import { jsonOf } from "./agent-playground.mjs";
import { estimatedCost } from "./model-test.mjs";

// The store's playground methods, kept in memory or in a JSON file.
export function localStore(file = null) {
  const state = file && existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { runEvents: [], budgets: {}, modelCalls: [] };
  const save = () => file && writeFileSync(file, JSON.stringify(state, null, 1));
  const budget = (experiment) => state.budgets[experiment] ?? null;
  return {
    state,
    async recordRunEvent(record) {
      state.runEvents.push({ id: state.runEvents.length + 1, at: record.at, kind: record.kind, name: record.name, outcome: record.outcome, project_key: record.projectKey, stage: record.stage, agent: record.agent, round: record.round, cost_usd: record.costUsd, duration_ms: record.durationMs, attrs: JSON.parse(JSON.stringify(record.attrs ?? {})), payload: record.payload ?? "" });
      save();
    },
    async runEventsOf({ projectKey }) {
      return state.runEvents.filter((row) => row.project_key === projectKey);
    },
    async reserveModelTest({ experiment, capUsd, amount }) {
      state.budgets[experiment] ??= { experiment, cap_usd: capUsd, committed_usd: 0, reserved_usd: 0 };
      const row = state.budgets[experiment];
      if (row.committed_usd + row.reserved_usd + amount > row.cap_usd) return null;
      row.reserved_usd += amount;
      save();
      return { ...row };
    },
    async settleModelTest({ experiment, reserved, cost }) {
      const row = state.budgets[experiment];
      row.reserved_usd = Math.max(0, row.reserved_usd - reserved);
      row.committed_usd += cost;
      save();
      return { ...row };
    },
    async modelTestBudget(experiment) {
      return budget(experiment) ? { ...budget(experiment) } : null;
    },
    async recordModelCall(record) {
      state.modelCalls.push(record);
      save();
    },
  };
}

// A model that answers like the pair, deterministically: the writer drafts a
// short SRS (longer, with a glossary, when its instructions ask for one), and
// the verifier scores each rubric criterion by what the draft holds. Its cost
// is worked out from characters at FAKE_PRICE, and it keeps
// the cap: it reserves before it answers, like the real call.
// The stand-in model's price in US dollars per million tokens.
export const FAKE_PRICE = Object.freeze({ input: 0.1, output: 0.3, cacheRead: 0.01 });

export function fakeCallModel({ ledger, rubric }) {
  const criteria = parseRubric(rubric).map((entry) => entry.id);
  return async ({ agent, model, system, messages }) => {
    const inputTokens = Math.ceil((system.length + messages.reduce((n, m) => n + m.content.length, 0)) / 4);
    const reserve = estimatedCost(FAKE_PRICE, { inputTokens, outputTokens: 4000 });
    const held = ledger ? await ledger.reserve(reserve) : { ok: true };
    if (!held.ok) throw new Error(held.reason);
    let text;
    if (agent === "srs-writer") {
      const round = messages.filter((m) => m.role === "user").length;
      const glossary = /glossary/i.test(system);
      const work = [`# Software Requirements Specification (round ${round})`, "", "## 1. Introduction", messages[0].content.slice(0, 400), ...(glossary ? ["", "## Glossary", "- SRS: Software Requirements Specification"] : []), ...(round > 1 ? ["", "## Revisions", "Addressed the verifier's findings."] : [])].join("\n");
      text = JSON.stringify({ work, decisions: [] });
    } else {
      const work = messages.at(-1).content;
      const round = Number(work.match(/round (\d+)\)/)?.[1] ?? 1);
      const base = (/## Glossary/.test(work) ? 7 : 5) + round;
      const scores = criteria.map((criterion, i) => ({ criterion, score: Math.min(10, base + (i % 2)), evidence: `fake evidence for ${criterion}` }));
      text = JSON.stringify({ scores, findings: scores.filter((s) => s.score < 8).map((s) => ({ text: `${s.criterion} needs more detail`, kind: "writer" })) });
    }
    const outputTokens = Math.ceil(text.length / 4);
    const costUsd = estimatedCost(FAKE_PRICE, { inputTokens, outputTokens });
    if (ledger) await ledger.settle({ reserved: reserve, cost: costUsd });
    jsonOf(text);
    return { text, costUsd, inputTokens, outputTokens };
  };
}
