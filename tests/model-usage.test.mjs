// What each model call costs (cost-optimizer, issue #453): every call through
// the OpenRouter route leaves one usage record with the calling agent, the
// model, tokens and OpenRouter's reported cost, and the platform database
// keeps it. No test reaches a network: OpenRouter is a fake fetch, and the
// database is PGlite.
import assert from "node:assert/strict";
import test from "node:test";
import { callingAgent, callScope, callUsage, defaultCallSink, deliver, modelCallRecord, parentAgentOf, setCallScope, setSubagentParent } from "../lib/model-usage.mjs";
import { createModelRoute } from "../lib/model-route.mjs";
import { platformFixture } from "./platform-harness.mjs";

const prompt = [{ role: "user", content: [{ type: "text", text: "Say ok." }] }];
const usage = { prompt_tokens: 1200, completion_tokens: 30, total_tokens: 1230, cost: 0.0123, prompt_tokens_details: { cached_tokens: 1000 } };

function openRouterFake({ stream = false, status = 200 } = {}) {
  const calls = [];
  const fetch = async (url, init) => {
    const body = JSON.parse(String(init?.body ?? "{}"));
    calls.push({ body, headers: new Headers(init?.headers) });
    if (status !== 200) return new Response(JSON.stringify({ error: { message: "bad", code: status } }), { status, headers: { "content-type": "application/json" } });
    if (!stream) {
      return Response.json({
        id: "gen-test", provider: "Anthropic", model: body.model, object: "chat.completion", created: 1765000000,
        choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: "ok" } }],
        usage,
      });
    }
    const chunks = [
      { id: "gen-test", model: body.model, object: "chat.completion.chunk", created: 1765000000, choices: [{ index: 0, delta: { role: "assistant", content: "ok" } }] },
      { id: "gen-test", model: body.model, object: "chat.completion.chunk", created: 1765000000, choices: [{ index: 0, delta: {}, finish_reason: "stop" }], usage },
    ];
    const text = chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("") + "data: [DONE]\n\n";
    return new Response(text, { status: 200, headers: { "content-type": "text/event-stream" } });
  };
  return { fetch, calls };
}

function routed(fake, records) {
  return createModelRoute({ route: "openrouter", apiKey: "test-key", fetch: fake.fetch, sink: async (record) => records.push(record) }).languageModel("anthropic/claude-sonnet-5.5");
}

test("a call through OpenRouter asks for its cost and records the agent, model, tokens and cost", async () => {
  const fake = openRouterFake();
  const records = [];
  await routed(fake, records).doGenerate({ prompt, headers: { "x-title": "specification" } });
  assert.deepEqual(fake.calls[0].body.usage, { include: true }, "OpenRouter is asked to report the cost");
  assert.equal(fake.calls[0].headers.get("x-title"), null, "the attribution header is still not sent");
  assert.equal(records.length, 1);
  const [record] = records;
  assert.equal(record.event, "karant.model-call");
  assert.equal(record.agent, "specification");
  assert.equal(record.model, "anthropic/claude-sonnet-5.5");
  assert.equal(record.status, "ok");
  assert.equal(record.inputTokens, 1200);
  assert.equal(record.outputTokens, 30);
  assert.equal(record.cachedTokens, 1000);
  assert.equal(record.costUsd, 0.0123);
  assert.equal(typeof record.durationMs, "number");
});

test("a streamed call is recorded once, when its stream ends", async () => {
  const fake = openRouterFake({ stream: true });
  const records = [];
  const { stream } = await routed(fake, records).doStream({ prompt, headers: { "X-Title": "uiux" } });
  assert.equal(records.length, 0, "nothing is recorded before the stream is read");
  for await (const part of stream) void part;
  assert.equal(records.length, 1);
  assert.equal(records[0].agent, "uiux");
  assert.equal(records[0].status, "ok");
  assert.equal(records[0].costUsd, 0.0123);
  assert.equal(records[0].outputTokens, 30);
});

test("a call that fails is recorded as failed, and its error still reaches the caller", async () => {
  const records = [];
  await assert.rejects(routed(openRouterFake({ status: 400 }), records).doGenerate({ prompt }));
  assert.equal(records.length, 1);
  assert.equal(records[0].status, "failed");
  assert.equal(records[0].agent, "");
  assert.equal(records[0].costUsd, null);
});

test("a sink that fails never fails the call", async () => {
  const fake = openRouterFake();
  const model = createModelRoute({ route: "openrouter", apiKey: "test-key", fetch: fake.fetch, sink: async () => { throw new Error("database down"); } }).languageModel("anthropic/claude-sonnet-5.5");
  const errors = [];
  const original = console.error;
  console.error = (line) => errors.push(String(line));
  try {
    const result = await model.doGenerate({ prompt });
    assert.deepEqual(result.content.filter((part) => part.type === "text").map((part) => part.text), ["ok"]);
  } finally {
    console.error = original;
  }
  assert.match(errors.join("\n"), /could not be recorded: database down/);
  await deliver(null, {});
});

test("usage without a reported cost keeps the cost unknown; the agent comes only from x-title", () => {
  assert.deepEqual(callUsage({ usage: { inputTokens: { total: 5, cacheRead: 2 }, outputTokens: { total: 3 } } }), { inputTokens: 5, outputTokens: 3, cachedTokens: 2, costUsd: null });
  // W0-4: tokens nobody reported are unknown (null), not 0.
  assert.deepEqual(callUsage(), { inputTokens: null, outputTokens: null, cachedTokens: null, costUsd: null });
  assert.deepEqual(callUsage({ usage: { inputTokens: { total: undefined }, outputTokens: { total: 0 } }, providerMetadata: { openrouter: { usage: { promptTokens: 7 } } } }), { inputTokens: 7, outputTokens: 0, cachedTokens: null, costUsd: null }, "a reported 0 stays 0; a missing count falls through to OpenRouter's");
  assert.equal(modelCallRecord({ startedAt: Date.now() }).status, "unknown", "a record whose caller gave no status is not a success");
  assert.equal(callingAgent({ "user-agent": "eve" }), "");
  assert.equal(callingAgent(undefined), "");
  assert.equal(modelCallRecord({ startedAt: Number.NaN }).durationMs, null);
});

test("the database keeps each call, and sums calls, tokens and cost per agent and model", async () => {
  const { store } = await platformFixture();
  const lines = [];
  const original = console.log;
  console.log = (line) => lines.push(String(line));
  try {
    const sink = defaultCallSink({ store });
    await sink(modelCallRecord({ agent: "specification", model: "anthropic/claude-opus-5.5", startedAt: Date.now(), result: { providerMetadata: { openrouter: { usage: { promptTokens: 100, completionTokens: 10, cost: 0.5 } } } } }));
    await sink(modelCallRecord({ agent: "specification", model: "anthropic/claude-opus-5.5", startedAt: Date.now(), result: { providerMetadata: { openrouter: { usage: { promptTokens: 50, completionTokens: 5, cost: 0.25 } } } } }));
    await sink(modelCallRecord({ agent: "uiux", model: "anthropic/claude-sonnet-5.5", startedAt: Date.now(), status: "failed" }));
  } finally {
    console.log = original;
  }
  assert.equal(lines.filter((line) => line.includes('"event":"karant.model-call"')).length, 3, "each record is also logged");
  const summary = await store.modelCallSummary();
  assert.deepEqual(summary.map((row) => [row.agent, row.model, row.calls, row.input_tokens, row.output_tokens, row.cost_usd, row.calls_without_cost, row.failed_calls]), [
    ["specification", "anthropic/claude-opus-5.5", 2, 150, 15, 0.75, 0, 0],
    ["uiux", "anthropic/claude-sonnet-5.5", 1, 0, 0, 0, 1, 1],
  ]);
  assert.deepEqual(await store.modelCallSummary({ since: "2999-01-01T00:00:00Z" }), []);
});

test("a call records the project, workflow and organisation its session was working on (issue #465)", async () => {
  const fake = openRouterFake();
  const records = [];
  let scope = { project: "lunch-poll", workflow: "iso-29110", organization: "acme", source: "platform" };
  setCallScope(() => scope);
  try {
    const model = routed(fake, records);
    await model.doGenerate({ prompt, headers: { "x-title": "specification" } });
    scope = null;
    await model.doGenerate({ prompt, headers: { "x-title": "specification" } });
    setCallScope(() => {
      throw new Error("outside a turn");
    });
    assert.deepEqual(callScope(), { projectKey: "", workflow: "", organization: "" }, "a scope that cannot be read is empty");
  } finally {
    setCallScope(null);
  }
  assert.deepEqual(records.map((record) => [record.projectKey, record.workflow, record.organization, record.architecture, record.basis]), [
    ["lunch-poll", "iso-29110", "acme", "v2-eve", "measured"],
    ["", "", "", "v2-eve", "measured"],
  ]);
});

test("the cost report sums cost per run, step, user and architecture, and says what is measured", async () => {
  const { db, store, anak, internal } = await platformFixture();
  await store.createProject({ orgId: internal.id, key: "lunch-poll", workflowDefinition: "iso-29110", repository: "org/lunch-poll", createdBy: anak.id });
  await store.createProject({ orgId: internal.id, key: "team-wiki", workflowDefinition: "iso-29110", repository: "org/team-wiki", createdBy: anak.id });
  await store.createProject({ orgId: internal.id, key: "old-idea", workflowDefinition: "iso-29110", repository: "org/old-idea", createdBy: anak.id });
  const gate = (project, stage, decision, n) =>
    db.query("insert into gate_cards (project_key, stage, pr, head_sha, channel_id, thread_ts, message_ts, state, decision, updated_at) values ($1, $2, 1, 'abc', 'C1', '1.0', $3, 'decided', $4, '2026-12-10T12:00:00Z')", [project, stage, `${project}-${stage}-${n}`, decision]);
  await gate("lunch-poll", "srs", "revise", 1);
  await gate("lunch-poll", "srs", "revise", 2);
  await gate("lunch-poll", "srs", "approved", 3);
  await gate("lunch-poll", "closure", "approved", 4);
  const call = (fields) => store.recordModelCall({ model: "anthropic/claude-sonnet-5.5", status: "ok", basis: "measured", inputTokens: 100, outputTokens: 10, organization: internal.key, workflow: "iso-29110", ...fields });
  await call({ projectKey: "old-idea", agent: "tor", costUsd: 0.1, at: "2026-11-01T10:00:00Z" });
  await call({ projectKey: "lunch-poll", agent: "specification", costUsd: 1, durationMs: 1000, at: "2026-12-10T10:00:00Z" });
  await call({ projectKey: "lunch-poll", agent: "specification", costUsd: 2, durationMs: 1000, at: "2026-12-10T10:05:00Z" });
  await call({ projectKey: "lunch-poll", agent: "architecture", costUsd: 3, at: "2026-12-10T11:00:00Z" });
  await call({ projectKey: "team-wiki", agent: "specification", costUsd: null, status: "failed", at: "2026-12-10T12:00:00Z" });
  await call({ projectKey: "team-wiki", agent: "tor", architecture: "v1-claude-routine", basis: "estimated", costUsd: 4.49, at: "2026-12-10T12:10:00Z" });
  await call({ projectKey: "", agent: "specification", costUsd: 0.5, at: "2026-12-10T13:00:00Z" });
  await call({ projectKey: "lunch-poll", agent: "specification", costUsd: 100, at: "2026-12-12T00:00:00Z" });

  const report = await store.costReport({ since: "2026-10-01T00:00:00Z", until: "2026-12-11T00:00:00Z", now: "2026-12-11T00:00:00Z" });
  assert.equal(report.dataSince, "2026-11-01T10:00:00.000Z", "the dashboard can say since when data is recorded");
  assert.deepEqual(report.runs.map((run) => [run.project_key, run.status, run.calls, run.cost_usd, run.architecture, run.basis, run.user_name, run.org_key]), [
    ["old-idea", "abandoned", 1, 0.1, "v2-eve", "measured", anak.display_name, internal.key],
    ["lunch-poll", "complete", 3, 6, "v2-eve", "measured", anak.display_name, internal.key],
    ["team-wiki", "in-progress", 2, 4.49, "v1-claude-routine,v2-eve", "estimated", anak.display_name, internal.key],
  ]);
  assert.equal(report.runsNotComplete, 2);
  const lunch = report.runs.find((run) => run.project_key === "lunch-poll");
  assert.equal(lunch.input_tokens, 300);
  assert.equal(lunch.duration_ms, 2000);
  assert.deepEqual(report.steps.filter((step) => step.project_key === "lunch-poll").map((step) => [step.agent, step.stage, step.calls, step.cost_usd, step.revisions]), [
    ["specification", "srs", 2, 3, 2],
    ["architecture", "architecture", 1, 3, 0],
  ], "each Revise at the gate counts as one more attempt of the step");
  const wiki = report.steps.filter((step) => step.project_key === "team-wiki");
  assert.deepEqual(wiki.map((step) => [step.agent, step.architecture, step.failed_calls, step.calls_without_cost, step.basis]), [
    ["specification", "v2-eve", 1, 1, "estimated"],
    ["tor", "v1-claude-routine", 0, 0, "estimated"],
  ]);
  assert.deepEqual(report.unattributed.map((step) => [step.agent, step.cost_usd]), [["specification", 0.5]], "calls with no project are shown apart");
  assert.deepEqual(report.users.map((user) => [user.user_name, user.runs, user.calls, user.cost_usd, user.basis]), [[anak.display_name, 3, 6, 10.59, "estimated"]]);
  assert.deepEqual(report.architectures.map((row) => [row.architecture, row.n, row.mean, row.median, row.sd, row.min, row.max, row.basis]), [
    ["v2-eve", 1, 6, 6, 0, 6, 6, "measured"],
  ], "statistics count complete runs only");
  assert.equal((await store.costReport({ since: "2999-01-01T00:00:00Z" })).runs.length, 0);
});

// W0-4, unknown stays unknown: a call whose writer did not know its outcome,
// basis or tokens is stored and reported as unknown, not as a success with 0
// tokens.
test("a model call stored without status, basis or tokens stays unknown, and the reports count it", async () => {
  const { db, store, internal } = await platformFixture();
  await store.recordModelCall({ agent: "specification", model: "m", projectKey: "p1", organization: internal.key, costUsd: 1, at: "2026-12-10T10:00:00Z" });
  await store.recordModelCall({ agent: "specification", model: "m", projectKey: "p1", organization: internal.key, status: "ok", basis: "measured", inputTokens: 100, outputTokens: 10, cachedTokens: 0, costUsd: 2, at: "2026-12-10T10:01:00Z" });
  await store.recordModelCall({ agent: "specification", model: "m", projectKey: "p1", organization: internal.key, status: "failed", basis: "bogus", inputTokens: Number.NaN, outputTokens: 5, costUsd: 0, at: "2026-12-10T10:02:00Z" });
  const rows = (await db.query("select status, basis, input_tokens, output_tokens, cached_tokens from model_calls order by at")).rows;
  assert.deepEqual(rows, [
    { status: "unknown", basis: "unknown", input_tokens: null, output_tokens: null, cached_tokens: null },
    { status: "ok", basis: "measured", input_tokens: 100, output_tokens: 10, cached_tokens: 0 },
    { status: "failed", basis: "unknown", input_tokens: null, output_tokens: 5, cached_tokens: null },
  ]);
  const [summary] = await store.modelCallSummary({ since: "2026-12-01T00:00:00Z" });
  assert.deepEqual([summary.calls, summary.input_tokens, summary.output_tokens, summary.calls_without_tokens, summary.failed_calls, summary.calls_unknown_status], [3, 100, 15, 2, 1, 1], "unknown is counted apart, never as 0 tokens or a failure");
  const report = await store.costReport({ since: "2026-12-01T00:00:00Z", until: "2026-12-11T00:00:00Z", now: "2026-12-11T00:00:00Z" });
  const run = report.runs.find((entry) => entry.project_key === "p1");
  assert.deepEqual([run.calls, run.input_tokens, run.calls_without_tokens, run.failed_calls, run.calls_unknown_status, run.basis], [3, 100, 2, 1, 1, "estimated"], "unknown basis is never shown as measured");
  const [byAgent] = await store.modelSpendByAgent({ since: "2026-12-01T00:00:00Z", until: "2026-12-11T00:00:00Z" });
  assert.equal(byAgent.calls_without_tokens, 2);
});

test("a subagent's call takes its parent agent's project when that is the only one of the last hour (issue #465)", async () => {
  const { db, store } = await platformFixture();
  setSubagentParent("srs-writer", "specification");
  assert.equal(parentAgentOf("srs-writer"), "specification");
  assert.equal(parentAgentOf("specification"), "");
  assert.equal(modelCallRecord({ agent: "srs-writer", startedAt: Date.now() }).parentAgent, "specification");
  const call = (fields) => store.recordModelCall({ model: "anthropic/claude-sonnet-5.5", costUsd: 0.1, ...fields });
  await call({ agent: "specification", projectKey: "lunch-poll", workflow: "iso-29110", organization: "acme", at: "2026-12-10T21:07:00Z" });
  await call({ agent: "srs-writer", parentAgent: "specification", at: "2026-12-10T21:15:00Z" });
  await call({ agent: "srs-writer", parentAgent: "specification", at: "2026-12-10T22:30:00Z" });
  await call({ agent: "specification", projectKey: "team-wiki", workflow: "iso-29110", organization: "acme", at: "2026-12-10T21:10:00Z" });
  await call({ agent: "srs-writer", parentAgent: "specification", at: "2026-12-10T21:20:00Z" });
  await call({ agent: "srs-writer", projectKey: "own-scope", at: "2026-12-10T21:21:00Z" });
  const rows = (await db.query("select agent, project_key, workflow, organization, attributed_by from model_calls order by at")).rows;
  assert.deepEqual(rows.map((row) => [row.agent, row.project_key, row.workflow, row.organization, row.attributed_by]), [
    ["specification", "lunch-poll", "iso-29110", "acme", "session"],
    ["specification", "team-wiki", "iso-29110", "acme", "session"],
    ["srs-writer", "lunch-poll", "iso-29110", "acme", "parent"],
    ["srs-writer", "", "", "", ""],
    ["srs-writer", "own-scope", "", "", "session"],
    ["srs-writer", "", "", "", ""],
  ], "one project in the hour: taken; two projects, or none within the hour: left empty");
});

test("every fixed subagent names the agent it belongs to, so its calls are counted to that agent's project", async () => {
  const { readdir, readFile } = await import("node:fs/promises");
  const root = new URL("../agents/", import.meta.url);
  const missing = [];
  let found = 0;
  for (const agent of await readdir(root)) {
    const subagents = new URL(`${agent}/agent/subagents/`, root);
    let names = [];
    try {
      names = await readdir(subagents);
    } catch {
      continue;
    }
    for (const name of names) {
      let text = "";
      try {
        text = await readFile(new URL(`${name}/agent.ts`, subagents), "utf8");
      } catch {
        continue;
      }
      if (!text.includes("routedModel(")) continue;
      found += 1;
      if (!text.includes(`{ subagent: "${name}", parent: "${agent}" }`)) missing.push(`${agent}/${name}`);
    }
  }
  assert.ok(found >= 5, "the fixed subagents are found");
  assert.deepEqual(missing, []);
});

// Zoe, 18 Dec 2026: Agent Playground runs are no customer's project, so
// their calls never show in the cost report as a run, a step or a user's.
test("the cost report leaves out Agent Playground calls", async () => {
  const { store, anak, internal } = await platformFixture();
  await store.createProject({ orgId: internal.id, key: "lunch-poll", workflowDefinition: "iso-29110", repository: "org/lunch-poll", createdBy: anak.id });
  await store.recordModelCall({ agent: "specification", model: "m", costUsd: 1, projectKey: "lunch-poll", organization: internal.key, workflow: "iso-29110", at: "2026-12-10T10:00:00Z" });
  await store.recordModelCall({ agent: "srs-writer", model: "m", costUsd: 0.2, projectKey: "agent-playground", workflow: "agent-playground", architecture: "playground", at: "2026-12-10T10:01:00Z" });
  await store.recordModelCall({ agent: "playground:srs-verifier", model: "m", costUsd: 0.1, at: "2026-12-10T10:02:00Z" });
  const report = await store.costReport({ since: "2026-12-01T00:00:00Z", until: "2026-12-11T00:00:00Z", now: "2026-12-11T00:00:00Z" });
  assert.deepEqual(report.runs.map((run) => run.project_key), ["lunch-poll"]);
  assert.ok(report.steps.every((step) => step.project_key !== "agent-playground"));
  assert.deepEqual(report.unattributed, []);
});
