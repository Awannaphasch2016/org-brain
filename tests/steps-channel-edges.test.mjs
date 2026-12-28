// The addresses a step run calls (agents/specification/agent/channels/steps.ts):
// what each answers without a database or with a broken body, and what is done
// after the answer. The channel is loaded with its framework, database and
// platform replaced; the step functions it calls are fakes set by each test.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";

const FAKED = ["stepRunInputs", "stepRunKnowledge", "receiveStepProgress", "receiveStepCheck", "receiveStepReport"];
const fakes = (globalThis.stepsChannelFakes = {});
const call = (name) => `export const ${name} = (...args) => globalThis.stepsChannelFakes.${name}(...args);`;
const stepRuns = new URL("../lib/step-runs.mjs", import.meta.url).href;
const STUBS = [
  [/^eve\/channels$/, "export const defineChannel = (channel) => channel; export const GET = (path, handle) => ({ method: 'GET', path, handle }); export const POST = (path, handle) => ({ method: 'POST', path, handle });"],
  [/\/platform-db\.mjs$/, ["databaseConfigured", "platform"].map(call).join("\n")],
  [/\/step-platform\.js$/, ["handOverStep", "postToRun", "stepPlatform"].map(call).join("\n")],
  [/\/step-runs\.mjs$/, [`export * from ${JSON.stringify(stepRuns)};`, ...FAKED.map(call)].join("\n")],
];
const hooks = registerHooks({
  resolve(specifier, context, next) {
    const stub = context.parentURL?.endsWith("/channels/steps.ts") && STUBS.find(([pattern]) => pattern.test(specifier));
    return stub ? { url: `data:text/javascript,${encodeURIComponent(stub[1])}`, shortCircuit: true } : next(specifier, context);
  },
});
const { default: channel } = await import("../agents/specification/agent/channels/steps.ts");
hooks.deregister();

const STORE = { name: "store" };
const RUN = { id: "r1", thread_ts: "1.0", channel_id: "C1", stage: "tor" };

beforeEach(() => {
  for (const name of [...FAKED, "handOverStep", "postToRun"]) fakes[name] = async () => assert.fail(`${name} was not expected`);
  fakes.databaseConfigured = () => true;
  fakes.platform = async () => STORE;
  fakes.stepPlatform = () => ({ adapter: "adapter", team: "team", readKnowledge: "readKnowledge" });
});

async function request(name, { body } = {}) {
  const route = channel.routes.find(({ path }) => path.endsWith(`/:runId/${name}`));
  const later = [];
  const init = { method: route.method, headers: { authorization: "Bearer key-1" }, ...(route.method === "POST" ? { body: body ?? "{}" } : {}) };
  const response = await route.handle(new Request("https://platform.example/x", init), { params: { runId: "r1" }, waitUntil: (work) => later.push(work) });
  return { status: response.status, body: await response.json(), later };
}

test("without a database every address answers 503 and does nothing", async () => {
  fakes.databaseConfigured = () => false;
  fakes.platform = async () => assert.fail("no database to open");
  for (const name of ["inputs", "knowledge", "progress", "check", "report"]) {
    assert.deepEqual(await request(name), { status: 503, body: { error: "the platform's database is not connected" }, later: [] }, name);
  }
});

test("a body that is not JSON is refused before the run is touched", async () => {
  for (const name of ["progress", "check", "report"]) assert.equal((await request(name, { body: "{broken" })).status, 400, name);
});

test("each address passes on the run, its key and the body, and answers what the step function says", async () => {
  const functions = { inputs: "stepRunInputs", knowledge: "stepRunKnowledge", progress: "receiveStepProgress", check: "receiveStepCheck", report: "receiveStepReport" };
  for (const [name, called] of Object.entries(functions)) {
    let given;
    fakes[called] = async (input) => ((given = input), { status: 401, body: { error: "wrong key" } });
    assert.deepEqual(await request(name, { body: '{"note":"x"}' }), { status: 401, body: { error: "wrong key" }, later: [] }, name);
    assert.deepEqual([given.store, given.runId, given.key], [STORE, "r1", "key-1"], name);
    if (["progress", "check", "report"].includes(name)) assert.deepEqual(given.body, { note: "x" }, name);
  }
});

test("a run that stopped at its inputs is told in its thread, and a failed post does not fail the answer", async () => {
  const told = [];
  fakes.stepRunInputs = async () => ({ status: 409, body: { error: "stopped" }, stopped: RUN, reason: "no knowledge" });
  fakes.postToRun = async (run) => {
    told.push(run);
    throw new Error("Slack is down");
  };
  const answer = await request("inputs");
  assert.equal(answer.status, 409);
  assert.deepEqual(told, [RUN]);
  assert.deepEqual(await Promise.all(answer.later), [undefined]);
  // A run without a thread has nowhere to be told.
  fakes.stepRunInputs = async () => ({ status: 409, body: {}, stopped: { ...RUN, thread_ts: null } });
  assert.equal((await request("inputs")).later.length, 0);
});

test("only an accepted report of a run with a thread is handed over", async () => {
  const handed = [];
  fakes.handOverStep = async (...args) => handed.push(args);
  const report = async (answer) => {
    fakes.receiveStepReport = async () => ({ status: 202, body: {}, run: RUN, result: { status: "done" }, ...answer });
    return (await request("report")).later.length;
  };
  assert.equal(await report({}), 1);
  assert.deepEqual(handed, [[STORE, RUN, { status: "done" }]]);
  assert.equal(await report({ status: 200 }), 0, "a report sent twice");
  assert.equal(await report({ result: undefined }), 0);
  assert.equal(await report({ run: { ...RUN, channel_id: null } }), 0);
  assert.equal(handed.length, 1);
});
