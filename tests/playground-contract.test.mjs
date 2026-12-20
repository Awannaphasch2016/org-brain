// The Agent Playground's web contract (lib/playground-contract.mjs): every
// answer its routes give is checked against the written schema, so a shape
// that drifts fails here before Org Brain UI reads it (20 Dec 2026:
// the page crashed because a variant's model, an object, was read as text).
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { catalogContract, contractJsonSchema, runsContract, startContract, errorContract } from "../lib/playground-contract.mjs";
import { getPlaygroundCatalog, getPlaygroundRuns, postPlaygroundRun } from "../lib/web-playground.mjs";
import { playgroundLedger, runPlayground } from "../lib/agent-playground.mjs";
import { fakeCallModel } from "../lib/agent-playground-local.mjs";
import { runEvent } from "../lib/obs.mjs";
import { SRS_PAIR } from "../generated/playground-srs-pair.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const person = (externalId) => ({ identity: { provider: "clerk", tenant: ISSUER, externalId } });
const INPUT = "# TOR\nStaff record when they water each plant.\n# Plan\nOne release in four weeks.";

function conforms(contract, body, what) {
  const checked = contract.safeParse(body);
  assert.ok(checked.success, `${what} breaks the contract: ${checked.success ? "" : JSON.stringify(checked.error.issues.slice(0, 5))}`);
}

test("a variant's model is an object { id, reasoning }, never text, and the contract says so", () => {
  const variant = catalogContract.shape.agents.element.shape.variants.element;
  assert.equal(variant.shape.model.safeParse("deepseek/deepseek-v4.1-flash-1017").success, false);
  assert.equal(variant.shape.model.safeParse({ id: "deepseek/deepseek-v4.1-flash-1017", reasoning: "high" }).success, true);
  assert.equal(variant.shape.model.safeParse(null).success, true);
});

test("every route answers in the contract's shape: catalog, runs (running, finished, failed), start and refusals", async () => {
  const { store, anak } = await platformFixture();
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const owner = person("user_anak");

  const catalog = await getPlaygroundCatalog(store, owner);
  assert.equal(catalog.status, 200);
  conforms(catalogContract, catalog.body, "GET /web/playground/catalog");

  const record = (fields) => store.recordRunEvent(runEvent(fields));
  const callModel = fakeCallModel({ ledger: playgroundLedger({ store }), rubric: SRS_PAIR.rubric });
  // A run that is still running: only its start is recorded.
  await record({ kind: "playground", name: "playground.run.started", outcome: "running", projectKey: "agent-playground", payload: INPUT, attrs: { playgroundRunId: "11111111-1111-4111-8111-111111111111", settings: { pair: "srs", model: "deepseek", writerModel: "deepseek", verifierModel: "deepseek", threshold: 8, maxRounds: 2, extraInstructions: "", verifierInstructions: "", label: "" }, inputChars: INPUT.length } });
  const started = await postPlaygroundRun(store, owner, { body: { input: INPUT, label: "a" }, start: () => {} });
  assert.equal(started.status, 202);
  conforms(startContract, started.body, "POST /web/playground/runs");
  const finished = await runPlayground({ input: INPUT, settings: { label: "b", model: "haiku" }, texts: SRS_PAIR, callModel, record });
  const failed = await runPlayground({ input: INPUT, settings: { label: "c" }, texts: SRS_PAIR, callModel: async () => { throw new Error("provider down"); }, record });
  assert.equal(failed.run.status, "failed");

  const list = await getPlaygroundRuns(store, owner);
  conforms(runsContract, list.body, "GET /web/playground/runs");
  const statuses = list.body.runs.map((run) => run.status);
  for (const status of ["running", "failed"]) assert.ok(statuses.includes(status), `a ${status} run is checked too`);
  const pair = await getPlaygroundRuns(store, owner, { ids: `${finished.run.id},${failed.run.id}` });
  conforms(runsContract, pair.body, "GET /web/playground/runs?ids=");
  assert.ok(pair.body.runs.every((run) => typeof run.output === "string" && typeof run.input === "string"));

  conforms(errorContract, (await getPlaygroundCatalog(store, person("user_nobody"))).body, "a 403");
  conforms(errorContract, (await postPlaygroundRun(store, owner, { body: { input: "" }, start: () => {} })).body, "a 400");
});

test("docs/contracts/playground.schema.json is the contract as written (node scripts/agent-catalog.mjs)", () => {
  const written = JSON.parse(readFileSync(new URL("../docs/contracts/playground.schema.json", import.meta.url), "utf8"));
  assert.deepEqual(written, JSON.parse(JSON.stringify(contractJsonSchema())));
});
