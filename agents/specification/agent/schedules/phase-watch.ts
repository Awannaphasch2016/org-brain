import { defineSchedule } from "eve/schedules";
import { specificationConfig } from "../../../../generated/config.js";
import { notesRecorder, registerReader } from "../../../../lib/orchestrator.mjs";
import { runPhaseWatch } from "../../../../lib/phase-watch.mjs";
import { documentAttacher } from "../../../../lib/document-delivery.mjs";
import { previewFinder, vercelClient, vercelConfig, vercelOnApproval, vercelProjectName } from "../../../../lib/vercel-previews.mjs";
import { neonClient, neonConfig, provisionDatabase } from "../../../../lib/neon-projects.mjs";
import { readRepoTextFile } from "../../../../lib/github.mjs";
import { databaseCatcher } from "../../../../lib/database-catch-up.mjs";
import { parseIssues } from "../../../../lib/issues-validate.mjs";

const vercelSettings = vercelConfig();
const neonSettings = neonConfig();
import { createGateGithubClient, projectLocation } from "../../../../lib/github-token.js";
import { slackWebApi } from "../../../../lib/slack-token.js";
import { revisionRedeliverer } from "../../../../lib/revision-delivery.mjs";
import { readinessWatcher } from "../../../../lib/readiness-watch.mjs";
import { setupStarter, watchActors } from "../../../../lib/access.js";
import { cardRetrier } from "../../../../lib/card-delivery.mjs";
import { designerSettings, noticeSilentRuns } from "../../../../lib/design-runs.mjs";
import { databaseConfigured, platform } from "../../../../lib/platform-db.mjs";
import { postRecord } from "../../../../lib/thread-messages.mjs";

// CD-033: a project that chose Neon and runs UAT on Vercel gets its missing
// database once, when the platform has both a Vercel token and a Neon key.
const catchUpDatabase = vercelSettings && neonSettings
  ? databaseCatcher({
      createClient: createGateGithubClient,
      readText: readRepoTextFile,
      catchUp: vercelOnApproval({
        vercel: vercelClient(vercelSettings),
        createClient: createGateGithubClient,
        readText: readRepoTextFile,
        locate: projectLocation,
        database: (projectId: string) => (setVariables: (variables: Record<string, unknown>[]) => Promise<unknown>) =>
          provisionDatabase(neonClient({ apiKey: neonSettings.apiKey }), { name: vercelProjectName(projectId), orgId: neonSettings.orgId, region: neonSettings.region, setVariables }),
      }),
    })
  : null;

// Every 2 minutes: deliver long agent turns that ran past a read, so nobody
// has to reply "continue" (owner's request, 2026-11-29). A Vercel cron this
// frequent needs a paid plan.
export default defineSchedule({
  cron: "*/2 * * * *",
  async run({ waitUntil }) {
    const slack = slackWebApi();
    // Every run logs one line, and a failure is logged instead of lost: live
    // 2026-11-30 the job ran every 2 minutes, finished in about 130 ms, and
    // delivered nothing, with no log line to say why.
    waitUntil(
      (async () => {
        try {
          const auth = await slack("auth.test", {});
          if (!auth?.ok) {
            console.error(`[phase-watch] Slack auth.test failed: ${String(auth?.error ?? "no response")}`);
            return;
          }
          // The draft document of a thread's card, for every path that ends
          // in a card: a late turn, a revision sent late, and the card that
          // follows an automatic send-back.
          const documentsFor = ({ channelId, threadTs }: { channelId: string; threadTs: string | null }) =>
            documentAttacher({ createClient: createGateGithubClient, slack, channelId, threadTs });
          const results = await runPhaseWatch({
            slack,
            channelIds: specificationConfig.allowedChannelIds,
            teamId: auth.team_id ?? null,
            allowedUserIds: await watchActors(auth.team_id ?? null, specificationConfig.allowedUserIds),
            readRegister: registerReader(createGateGithubClient),
            recordNotes: notesRecorder(createGateGithubClient),
            documentsFor,
            findPreview: vercelSettings ? previewFinder({ vercel: vercelClient(vercelSettings) }) : null,
            readinessWatch: readinessWatcher({ createClient: createGateGithubClient, documentsFor, findPreview: vercelSettings ? previewFinder({ vercel: vercelClient(vercelSettings) }) : null }),
            // L-111: the second attempt for a gate card that did not reach Slack.
            cardRetry: cardRetrier({ createClient: createGateGithubClient, readRegister: registerReader(createGateGithubClient), report: notesRecorder(createGateGithubClient).report }),
            catchUpDatabase,
            // The build's feature issues, for the status's work count.
            workTotal: async ({ agent, projectId }: { agent: string; projectId: string }) => {
              if (agent !== "implementation") return null;
              const text = await readRepoTextFile(await createGateGithubClient(projectId), `projects/${projectId}/docs/feature-issues.md`, "main");
              const count = parseIssues(text ?? "").length;
              return count > 0 ? count : null;
            },
            // Plan #347: a project started from the menu hangs under the app's own message.
            starterOf: ({ channelId, threadTs }: { channelId: string; threadTs: string }) => setupStarter(auth.team_id ?? null, channelId, threadTs),
            redeliver: revisionRedeliverer({ createClient: createGateGithubClient, documentsFor, findPreview: vercelSettings ? previewFinder({ vercel: vercelClient(vercelSettings) }) : null }),
          });
          console.log(`[phase-watch] threads=${results.length} ${results.map((result) => `${result.threadTs}:${result.status}`).join(" ")}`);
          // Plan #347: a UI/UX design run that sent nothing back in 30 minutes
          // is said in its thread once, with a way to start it again.
          if (designerSettings() && databaseConfigured()) {
            try {
              const silent = await noticeSilentRuns({
                store: await platform(),
                post: (run: Record<string, any>, payload: { text: string; blocks: Record<string, unknown>[] }) =>
                  postRecord(slackWebApi(fetch, run.workspace_id || null), { channelId: run.channel_id, threadTs: run.thread_ts }, payload),
              });
              if (silent.length) console.log(`[phase-watch] design runs silent: ${silent.map((run) => run.id).join(" ")}`);
            } catch (error) {
              console.error(`[phase-watch] design runs: ${error instanceof Error ? error.message : String(error)}`);
            }
          }
        } catch (error) {
          console.error(`[phase-watch] failed: ${error instanceof Error ? error.message : String(error)}`);
        }
      })(),
    );
  },
});
