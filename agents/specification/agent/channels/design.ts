import { defineChannel, GET, POST } from "eve/channels";
import { bearerKey, DESIGN_PATH, designerSettings, receiveReport, runInputs } from "../../../../lib/design-runs.mjs";
import { readRepoTextFile } from "../../../../lib/github.mjs";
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

export default defineChannel({
  routes: [
    GET(`${DESIGN_PATH}/:runId/inputs`, async (request, { params }) => {
      if (!databaseConfigured()) return json(503, { error: "the platform's database is not connected" });
      const answer = await runInputs({ store: await platform(), runId: params.runId, key: bearerKey(request), readBrief });
      return json(answer.status, answer.body);
    }),
    POST(`${DESIGN_PATH}/:runId/report`, async (request, { params }) => {
      if (!databaseConfigured()) return json(503, { error: "the platform's database is not connected" });
      let body: unknown = null;
      try {
        body = await request.json();
      } catch {
        return json(400, { error: "the report is not JSON" });
      }
      const store = await platform();
      const answer = await receiveReport({ store, runId: params.runId, key: bearerKey(request), body, figmaToken: designerSettings()?.figmaToken ?? process.env.FIGMA_TOKEN ?? null });
      // The project's thread hears that the design arrived.
      const run = (answer as { run?: { thread_ts?: string; channel_id?: string; workspace_id?: string; project_key?: string } }).run;
      const result = (answer as { result?: { fileUrl: string; figma: { version: string; pages: unknown[] } } }).result;
      if (answer.status === 202 && run?.thread_ts && run.channel_id && result) {
        const text = `The designer finished a design run for \`${run.project_key}\`: <${result.fileUrl}|the Figma file>, version ${result.figma.version}, ${result.figma.pages.length} page${result.figma.pages.length === 1 ? "" : "s"}.`;
        await postRecord(slackWebApi(fetch, run.workspace_id || null), { channelId: run.channel_id, threadTs: run.thread_ts }, { text }).catch((error: unknown) => console.error(`[design] notice: ${error instanceof Error ? error.message : "failed"}`));
      }
      return json(answer.status, answer.body);
    }),
  ],
});
