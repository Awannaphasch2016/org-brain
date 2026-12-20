// The Agent Playground's web contract (docs/agent-playground.md): the exact
// shape of every answer its routes give Org Brain UI. lib/web-playground.mjs
// must answer in this shape, and tests/playground-contract.test.mjs checks
// the real answers against it. docs/contracts/playground.schema.json is the
// same contract as JSON Schema, written by `node scripts/agent-catalog.mjs`,
// for org-brain-ui to test its page against.
//
// Why: on 20 Dec 2026 the page crashed in production because a field
// the spec described only in prose (a variant's model, an object) was read as
// text on the other side. A shape that is not written down as a schema and
// checked on both sides is not a contract.
import { z } from "zod";

const text = z.string();
const usd = z.number().nonnegative();
const modelRef = z.object({ id: text, reasoning: text.nullable().optional() });

const unitOfSubagent = z.object({ id: text, role: z.enum(["writer", "verifier"]), rubric: text, playground: z.boolean() });

export const subagentContract = z.object({
  name: text,
  kind: z.enum(["fixed", "harness"]),
  description: text,
  model: z.union([
    z.object({ source: z.literal("environment"), env: z.array(text), fallback: modelRef }),
    z.object({ source: z.literal("harness"), definitionModel: text.nullable(), variants: z.array(modelRef) }),
  ]),
  files: z.object({ agent: text, instructions: z.array(text), skills: z.array(text) }),
  skills: z.array(text),
  tools: z.array(text),
  unit: unitOfSubagent.nullable(),
  // A JSON Schema object, or null: shown as JSON, never as text.
  output: z.record(z.string(), z.unknown()).nullable(),
});

export const variantContract = z.object({
  index: z.number().int().nonnegative(),
  workflows: z.array(text),
  // An object, not text: show model.id (and model.reasoning when set).
  model: modelRef.nullable(),
  core: text,
  instructions: z.array(text),
  skills: z.array(z.object({ name: text, file: text })),
  subagents: z.array(text),
  loop: z.record(z.string(), z.unknown()).nullable(),
  execution: text.nullable(),
});

export const agentContract = z.object({
  name: text,
  kind: z.literal("phase-agent"),
  step: text.nullable(),
  dir: text,
  model: z.object({ env: z.array(text), fallback: modelRef, variants: z.array(modelRef) }),
  files: z.object({ agent: text, core: text.nullable() }),
  tools: z.array(text),
  variants: z.array(variantContract),
  subagents: z.array(subagentContract),
  unit: z.object({ id: text, tool: text, writer: text, verifier: text, rubric: text, playground: z.boolean() }).nullable(),
  input: z.object({ kind: text, runsAlone: z.boolean() }),
});

export const budgetContract = z.object({ capUsd: usd, spentUsd: usd, heldUsd: usd, leftUsd: usd });

export const catalogContract = z.object({
  version: z.number().int(),
  generatedFrom: z.array(text),
  agents: z.array(agentContract),
  playground: z.object({
    pairs: z.array(z.object({ pair: text, agent: text, writer: text, verifier: text })),
    // prices: null when model_prices has no price for the model.
    models: z.array(z.object({ name: text, model: text, host: text, prices: z.object({ input: usd, output: usd, cacheRead: usd }).nullable() })),
    defaults: z.object({ model: text, threshold: z.number().int(), maxRounds: z.number().int() }),
    capUsd: usd,
    budget: budgetContract,
  }),
});

export const settingsContract = z.object({
  pair: text,
  model: text,
  writerModel: text,
  verifierModel: text,
  threshold: z.number().int().min(1).max(10),
  maxRounds: z.number().int().min(1),
  extraInstructions: text,
  verifierInstructions: text,
  label: text,
});

const scoreContract = z.object({ criterion: text, score: z.number().int().min(1).max(10).nullable(), evidence: text, passed: z.boolean() });
const findingContract = z.object({ text, kind: z.enum(["writer", "person", "unit"]) });

// A run while it is running has only its start; once it ended, the rest.
export const runContract = z.object({
  id: text,
  startedAt: text.optional(),
  endedAt: text.optional(),
  status: z.enum(["running", "accepted", "escalated", "failed"]),
  reason: text.optional(),
  settings: settingsContract,
  inputChars: z.number().int().nullable().optional(),
  scores: z.array(scoreContract).optional(),
  findings: z.array(findingContract).optional(),
  rounds: z.array(z.object({ round: z.number().int(), accepted: z.boolean(), scores: z.array(scoreContract), findings: z.array(findingContract), workChars: z.number().int() })).optional(),
  calls: z.array(z.object({ agent: text, model: text, costUsd: usd, inputTokens: z.number(), outputTokens: z.number(), durationMs: z.number(), status: text })).optional(),
  costUsd: usd.nullable().optional(),
  durationMs: z.number().int().nullable().optional(),
  outputChars: z.number().int().optional(),
  input: text.optional(),
  output: text.optional(),
});

export const runsContract = z.object({ runs: z.array(runContract), budget: budgetContract });

export const startContract = z.object({ run: z.object({ id: text, status: z.literal("running"), settings: settingsContract }), budget: budgetContract });

export const errorContract = z.object({ error: z.object({ code: text, message: text, reason: text.optional() }) });

// The whole contract as JSON Schema, by route.
export function contractJsonSchema() {
  const of = (schema) => z.toJSONSchema(schema, { target: "draft-2020-12" });
  return {
    $comment: "Generated by `node scripts/agent-catalog.mjs` from lib/playground-contract.mjs. Do not edit. The Agent Playground's web contract (docs/agent-playground.md).",
    routes: {
      "GET /web/playground/catalog": { 200: of(catalogContract) },
      "GET /web/playground/runs": { 200: of(runsContract) },
      "POST /web/playground/runs": { 202: of(startContract) },
      errors: of(errorContract),
    },
  };
}
