import { defineChannel, GET, POST } from "eve/channels";
import { bearerKey, DESIGN_PATH, designerSettings, handOverDesign, readScreens, receiveProgress, receiveReport, runInputs } from "../../../../lib/design-runs.mjs";
import { documentAttacher } from "../../../../lib/document-delivery.mjs";
import { readRepoTextFile } from "../../../../lib/github.mjs";
import { deliverPhaseOutput, notesRecorder, registerReader } from "../../../../lib/orchestrator.mjs";
import { createGateGithubClient } from "../../../../lib/github-token.js";
import { databaseConfigured, platform } from "../../../../lib/platform-db.mjs";
import { slackWebApi } from "../../../../lib/slack-token.js";
import { followProjectLine, postRecord, reviseRecord } from "../../../../lib/thread-messages.mjs";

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

// Owner, 2026-12-09 (UI/UX v2): the screens an import brings into Figma,
// read from the project's repository at the commit the import names.
async function readImport(projectKey: string, ref: string) {
  return readScreens(await createGateGithubClient(projectKey), { projectKey, ref });
}

type DesignRun = { id: string; project_key: string; thread_ts: string; channel_id: string; workspace_id: string; kind: string; note: string; started_by: string; status_ts?: string };

async function handOver(run: DesignRun, result: unknown) {
  const slack = slackWebApi(fetch, run.workspace_id || null);
  const post = (payload: Record<string, any>) => postRecord(slack, { channelId: run.channel_id, threadTs: run.thread_ts }, payload as { text: string });
  // The run's status message says it finished; the card follows it.
  if (run.status_ts) {
    const text = run.kind === "import"
      ? ":white_check_mark: UI/UX design: the designer imported the screens into Figma. karant.ai is recording the import in the project's repository; the approval card follows."
      : ":white_check_mark: UI/UX design: the designer finished. karant.ai is putting the design in the project's repository; the approval card follows.";
    await reviseRecord(slack, { channelId: run.channel_id }, run.status_ts, { text, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text }] }] }).catch(() => undefined);
  }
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
          // No run status here: the project's message follows the card itself.
          followLine: (line: Parameters<typeof followProjectLine>[2]) => followProjectLine(slack, { channelId: run.channel_id, threadTs: run.thread_ts }, line),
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
      const answer = await runInputs({ store: await platform(), runId: params.runId, key: bearerKey(request), readBrief, readImport });
      return json(answer.status, answer.body);
    }),
    // Plan #347 (owner, 2026-12-07): the designer checks in while it works,
    // so karant.ai can tell an active designer from a stopped one.
    POST(`${DESIGN_PATH}/:runId/progress`, async (request, { params }) => {
      if (!databaseConfigured()) return json(503, { error: "the platform's database is not connected" });
      let body: unknown = null;
      try {
        body = await request.json();
      } catch {
        return json(400, { error: "the check-in is not JSON" });
      }
      const answer = await receiveProgress({ store: await platform(), runId: params.runId, key: bearerKey(request), body });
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
      const answer = await receiveReport({ store, runId: params.runId, key: bearerKey(request), body, figmaToken: designerSettings()?.figmaToken ?? process.env.FIGMA_TOKEN ?? null, readImport });
      // The designer is answered at once; the design goes into the project's
      // repository and its approval card into the thread after that.
      const run = (answer as { run?: DesignRun }).run;
      const result = (answer as { result?: unknown }).result;
      if (answer.status === 202 && run?.thread_ts && run.channel_id && result) waitUntil(handOver(run, result));
      return json(answer.status, answer.body);
    }),
  ],
});
