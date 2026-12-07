import { defineChannel, GET, POST } from "eve/channels";
import { bearerKey, DESIGN_PATH, designerSettings, handOverDesign, receiveReport, runInputs } from "../../../../lib/design-runs.mjs";
import { documentAttacher } from "../../../../lib/document-delivery.mjs";
import { readRepoTextFile } from "../../../../lib/github.mjs";
import { deliverPhaseOutput, notesRecorder, registerReader } from "../../../../lib/orchestrator.mjs";
import { createGateGithubClient } from "../../../../lib/github-token.js";
import { databaseConfigured, platform } from "../../../../lib/platform-db.mjs";
import { slackWebApi } from "../../../../lib/slack-token.js";
import { postRecord } from "../../../../lib/thread-messages.mjs";

// Plan #347 (owner, 2026-12-08): the two addresses the designer, a Claude
// Code task that draws in Figma, uses during a design run. Each answers only
// to the run's one-time key (lib/design-runs.mjs). They start no
// conversation.
const json = (status: number, body: unknown) => Response.json(body, { status });

async function readBrief(projectKey: string) {
  const client = await createGateGithubClient(projectKey);
  const repository = (await client.request("GET", `/repos/${client.owner}/${client.repo}`)) as { default_branch?: string };
  return readRepoTextFile(client, `projects/${projectKey}/docs/brief.md`, repository.default_branch ?? "main");
}

type DesignRun = { id: string; project_key: string; thread_ts: string; channel_id: string; workspace_id: string; kind: string; note: string; started_by: string };

async function handOver(run: DesignRun, result: unknown) {
  const slack = slackWebApi(fetch, run.workspace_id || null);
  const post = (payload: Record<string, any>) => postRecord(slack, { channelId: run.channel_id, threadTs: run.thread_ts }, payload as { text: string });
  try {
    await handOverDesign({
      run,
      result,
      createClient: createGateGithubClient,
      post,
      deliver: (given: Record<string, unknown>) =>
        deliverPhaseOutput({
          ...given,
          readRegister: registerReader(createGateGithubClient),
          recordNotes: notesRecorder(createGateGithubClient),
          attachDocument: documentAttacher({ createClient: createGateGithubClient, slack, channelId: run.channel_id, threadTs: run.thread_ts }),
        } as Parameters<typeof deliverPhaseOutput>[0]),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message.slice(0, 300) : "it failed";
    console.error(`[design] hand-over of run ${run.id}: ${reason}`);
    await post({ text: `The designer finished, but karant.ai could not put the design in the project's repository: ${reason}. The design is kept in Figma; tell the platform team so they can hand it over again.` }).catch(() => undefined);
  }
}

export default defineChannel({
  routes: [
    GET(`${DESIGN_PATH}/:runId/inputs`, async (request, { params }) => {
      if (!databaseConfigured()) return json(503, { error: "the platform's database is not connected" });
      const answer = await runInputs({ store: await platform(), runId: params.runId, key: bearerKey(request), readBrief });
      return json(answer.status, answer.body);
    }),
    POST(`${DESIGN_PATH}/:runId/report`, async (request, { params, waitUntil }) => {
      if (!databaseConfigured()) return json(503, { error: "the platform's database is not connected" });
      let body: unknown = null;
      try {
        body = await request.json();
      } catch {
        return json(400, { error: "the report is not JSON" });
      }
      const store = await platform();
      const answer = await receiveReport({ store, runId: params.runId, key: bearerKey(request), body, figmaToken: designerSettings()?.figmaToken ?? process.env.FIGMA_TOKEN ?? null });
      // The designer is answered at once; the design goes into the project's
      // repository and its approval card into the thread after that.
      const run = (answer as { run?: DesignRun }).run;
      const result = (answer as { result?: unknown }).result;
      if (answer.status === 202 && run?.thread_ts && run.channel_id && result) waitUntil(handOver(run, result));
      return json(answer.status, answer.body);
    }),
  ],
});
