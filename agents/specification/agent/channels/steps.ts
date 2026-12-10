import { defineChannel, GET, POST } from "eve/channels";
import { databaseConfigured, platform } from "../../../../lib/platform-db.mjs";
import { handOverStep, postToRun, stepPlatform } from "../../../../lib/step-platform.js";
import { bearerKey, receiveStepCheck, receiveStepProgress, receiveStepReport, STEP_PATH, stepRunInputs, stepRunKnowledge, stoppedStepNotice, type StepResult, type StepRun } from "../../../../lib/step-runs.mjs";

// Owner, 2026-12-10: the ISO steps run on the Karant step runner, a Claude
// Code routine (docs/agent-architecture/iso-step-runner.md). These are the
// addresses a step run uses. Each answers only to the run's one-time key
// (lib/step-runs.mjs). They start no conversation.
const json = (status: number, body: unknown) => Response.json(body, { status });
const NO_DATABASE = { error: "the platform's database is not connected" };

async function bodyOf(request: Request): Promise<{ ok: true; body: unknown } | { ok: false }> {
  try {
    return { ok: true, body: await request.json() };
  } catch {
    return { ok: false };
  }
}

export default defineChannel({
  routes: [
    GET(`${STEP_PATH}/:runId/inputs`, async (request, { params, waitUntil }) => {
      if (!databaseConfigured()) return json(503, NO_DATABASE);
      const store = await platform();
      const { adapter, team } = stepPlatform(store);
      const answer = await stepRunInputs({ store, runId: params.runId, key: bearerKey(request), adapter, team });
      // A run that cannot do its step stopped: the thread is told why.
      const stopped = answer.stopped;
      if (stopped?.thread_ts && stopped.channel_id) waitUntil(Promise.resolve(postToRun(stopped, stoppedStepNotice(stopped, answer.reason ?? "it could not start", { started: false }))).catch(() => undefined));
      return json(answer.status, answer.body);
    }),
    GET(`${STEP_PATH}/:runId/knowledge`, async (request, { params }) => {
      if (!databaseConfigured()) return json(503, NO_DATABASE);
      const store = await platform();
      const answer = await stepRunKnowledge({ store, runId: params.runId, key: bearerKey(request), readKnowledge: stepPlatform(store).readKnowledge });
      return json(answer.status, answer.body);
    }),
    POST(`${STEP_PATH}/:runId/progress`, async (request, { params }) => {
      if (!databaseConfigured()) return json(503, NO_DATABASE);
      const read = await bodyOf(request);
      if (!read.ok) return json(400, { error: "the check-in is not JSON" });
      const answer = await receiveStepProgress({ store: await platform(), runId: params.runId, key: bearerKey(request), body: read.body });
      return json(answer.status, answer.body);
    }),
    POST(`${STEP_PATH}/:runId/check`, async (request, { params }) => {
      if (!databaseConfigured()) return json(503, NO_DATABASE);
      const read = await bodyOf(request);
      if (!read.ok) return json(400, { error: "the check request is not JSON" });
      const store = await platform();
      const answer = await receiveStepCheck({ store, runId: params.runId, key: bearerKey(request), body: read.body, adapter: stepPlatform(store).adapter });
      return json(answer.status, answer.body);
    }),
    POST(`${STEP_PATH}/:runId/report`, async (request, { params, waitUntil }) => {
      if (!databaseConfigured()) return json(503, NO_DATABASE);
      const read = await bodyOf(request);
      if (!read.ok) return json(400, { error: "the report is not JSON" });
      const store = await platform();
      const answer = await receiveStepReport({ store, runId: params.runId, key: bearerKey(request), body: read.body, adapter: stepPlatform(store).adapter });
      // The step runner is answered at once; karant.ai asks the questions,
      // or commits the files and posts the approval card, after that.
      const run = answer.run as StepRun | undefined;
      const result = answer.result as StepResult | undefined;
      if (answer.status === 202 && run?.thread_ts && run.channel_id && result) waitUntil(handOverStep(store, run, result));
      return json(answer.status, answer.body);
    }),
  ],
});
