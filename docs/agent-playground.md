# Agent Playground: page spec (first slice)

Owner: Ivy (agent-evaluator platform agent). For Farah (org-brain-ui), to build after her access-control work. Terms: `GLOSSARY.md` "Agent Playground", "Playground run", "Phase agent", "Subagent".

## What the page is for

A platform owner picks a phase agent or subagent, sees how it is set up, runs the SRS writer + verifier pair alone on an input with chosen settings, and compares two playground runs side by side with their scores, findings and cost.

Who sees it: platform owners only. Show the nav item when `GET /web/me` has `report.read` in `capabilities`. A 403 from any route below means "not for you": hide the page.

## Contract

The shapes below are written as a schema in `lib/playground-contract.mjs`. `tests/playground-contract.test.mjs` checks every real answer against it, and `docs/contracts/playground.schema.json` is the same contract as JSON Schema, for org-brain-ui to test its page against. The schema wins where this page and the schema differ. Note `agents[].variants[].model`: an object `{ id, reasoning }` or null, never text (the page crashed on 20 Dec 2026 when it was read as text).

## Routes (Org Brain, under `https://<org-brain>/eve/specification/v1`)

All take the person's Clerk token (`Authorization: Bearer`), like the other `/web` routes.

### `GET /web/playground/catalog`

```
{
  version: 1,
  agents: [{
    name: "specification", kind: "phase-agent", step: "srs", dir,
    model: { env: ["SPECIFICATION_AGENT_MODEL"], fallback: { id, reasoning }, variants: [{ id, reasoning }] },
    files: { agent, core },                       // repository paths
    tools: ["ask_question", ...],
    variants: [{ index, workflows: ["iso", ...], model: { id, reasoning } | null, core, instructions: [path], skills: [{ name, file }], subagents: [name], loop, execution }],
    subagents: [{
      name: "srs-writer", kind: "fixed" | "harness", description,
      model: { source: "environment", env, fallback } | { source: "harness", definitionModel, variants },
      files: { agent, instructions: [path], skills: [path] }, skills: [name], tools: [name],
      unit: { id: "srs", role: "writer" | "verifier", rubric, playground } | null,
      output: <JSON schema> | null
    }],
    unit: { id, tool, writer, verifier, rubric, playground } | null,
    input: { kind: "task-message", runsAlone: false }
  }],
  playground: {
    pairs: [{ pair: "srs", agent: "specification", writer: "srs-writer", verifier: "srs-verifier" }],
    models: [{ name: "deepseek", model, host, prices: { input, output, cacheRead } }],   // per million tokens, USD, from model_prices; null when the database has none
    defaults: { model: "deepseek", threshold: 8, maxRounds: 2 },
    capUsd: 10,
    budget: { capUsd, spentUsd, heldUsd, leftUsd }
  }
}
```

### `POST /web/playground/runs`

Body: `{ pair: "srs", input, model?, writerModel?, verifierModel?, threshold? (1-10), maxRounds? (1-3), extraInstructions? (≤4000), verifierInstructions? (≤4000), label? (≤100) }`. `input` is the project material (TOR and plan), at most 60,000 characters.

Answers `202 { run: { id, status: "running", settings }, budget }` at once; the run goes on in the background (a few minutes). `400 validation` with a message to show; `409 cap_reached` when the $10 is spent; `403` for anyone but a platform owner (`platform.run_playground`).

### `GET /web/playground/runs` and `GET /web/playground/runs?ids=<id>,<id>`

`{ runs: [run], budget }`, newest first. With `ids` (up to 4), each run also has `input` and `output` (the SRS Markdown). A run:

```
{ id, startedAt, endedAt?, status: "running" | "accepted" | "escalated" | "failed", reason,
  settings: { pair, model, writerModel, verifierModel, threshold, maxRounds, extraInstructions, verifierInstructions, label },
  scores: [{ criterion, score (1-10 | null), evidence, passed }],
  findings: [{ text, kind: "writer" | "person" | "unit" }],
  rounds: [{ round, accepted, scores, findings, workChars }],
  calls: [{ agent, model, costUsd, inputTokens, outputTokens, durationMs, status }],
  costUsd, durationMs, inputChars, outputChars }
```

Poll every 10 s while a run you started is `running`.

## What the page shows

1. **Catalog** (left list): phase agents, each with its subagents nested. Badge "can run alone" when `unit.playground` is true (today: the SRS pair only).
2. **Agent detail**: model (environment setting names, default model and reasoning effort, harness variants per workflow), instructions and skills as repository paths (link to GitHub `main`), tools as chips, output schema (collapsible JSON) for unit subagents.
3. **Try it** (SRS pair only): input textarea, model select (from `playground.models`, with price per million tokens), optional different verifier model, threshold, rounds, extra instructions for the writer and for the verifier, label. Spend meter: "$0.42 of $10.00 spent". Run button disabled when `leftUsd` is 0.
4. **Runs** table: label, started, models, threshold/rounds, status, lowest score, findings count, cost, duration. Pick two rows → Compare.
5. **Compare**: two columns. Settings diff highlighted; one row per rubric criterion with both scores (below threshold in the warning colour) and each score's evidence on hover; findings by kind; cost and duration; the two outputs side by side, scrollable.

States: empty (no runs yet), running (spinner on the row), failed (show `reason`), cap reached (banner).

## Not in this slice

Editing prompts in place, phase agents run with fixture projects, pairs other than SRS, ranking which agent caused a failure.

## Limits to say on the page

A playground run gives the writer no tools: it gets the input as text, cannot ask a person, and returns the SRS itself. The company-knowledge skill is left out. So its scores are for comparing settings with each other, not a forecast of a workflow run's scores.
