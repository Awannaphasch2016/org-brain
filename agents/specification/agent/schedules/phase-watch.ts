import { defineSchedule } from "eve/schedules";
import * as Sentry from "@sentry/node";
import { PHASE_WATCH_MONITOR } from "../../../../lib/sentry-options.mjs";
import { specificationConfig } from "../../../../generated/config.js";
import { notesRecorder, registerReader } from "../../../../lib/orchestrator.mjs";
import { runPhaseWatch, runWebPhaseWatch } from "../../../../lib/phase-watch.mjs";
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
import { designerSettings, restartDesignRun, watchDesignRuns } from "../../../../lib/design-runs.mjs";
import { databaseConfigured, platform } from "../../../../lib/platform-db.mjs";
import { postRecord, reviseRecord } from "../../../../lib/thread-messages.mjs";
import { restartStepRun, stepRunActive, stepRunnerSettings, watchStepRuns } from "../../../../lib/step-runs.mjs";
import { editInRun, postToRun } from "../../../../lib/step-platform.js";
import { reconcileSandboxes } from "../../../../lib/resources.mjs";
import { vercelResources } from "../../../../lib/resources-vercel.mjs";
import { emit } from "../../../../lib/obs.mjs";
import { sweepObligations } from "../../../../lib/obligations.mjs";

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

// Whether the step runner is still on a project's step: no card is sent
// again for it meanwhile (lib/card-delivery.mjs).
const stepRunning = async ({ projectId, stage }: { projectId: string; stage: string }) =>
  databaseConfigured() ? stepRunActive(await platform(), projectId, stage) : false;

// Every 2 minutes: deliver long agent turns that ran past a read, so nobody
// has to reply "continue" (owner's request, 2026-11-29). A Vercel cron this
// frequent needs a paid plan.
export default defineSchedule({
  cron: PHASE_WATCH_MONITOR.config.schedule.value,
  // A Sentry cron monitor (CD-062): a run that does not check in, or throws, raises an
  // issue (lib/sentry-options.mjs). Without SENTRY_DSN this only runs it.
  run: (context) => Sentry.withMonitor(PHASE_WATCH_MONITOR.slug, () => phaseWatch(context), PHASE_WATCH_MONITOR.config),
});

async function phaseWatch({ waitUntil }: { waitUntil: (promise: Promise<unknown>) => void }) {
    const slack = slackWebApi();
    // Org brain #449, step 3: the projects used only from the web, whatever
    // Slack's state. Their documents are not attached as PDFs on the web yet.
    if (databaseConfigured()) {
      waitUntil(
        (async () => {
          try {
            const results = await runWebPhaseWatch({
              store: await platform(),
              readRegister: registerReader(createGateGithubClient),
              recordNotes: notesRecorder(createGateGithubClient),
              findPreview: vercelSettings ? previewFinder({ vercel: vercelClient(vercelSettings) }) : null,
              readinessWatch: readinessWatcher({ createClient: createGateGithubClient, documentsFor: null, findPreview: vercelSettings ? previewFinder({ vercel: vercelClient(vercelSettings) }) : null }),
              cardRetry: cardRetrier({ createClient: createGateGithubClient, readRegister: registerReader(createGateGithubClient), report: notesRecorder(createGateGithubClient).report, stepRunning }),
              redeliver: revisionRedeliverer({ createClient: createGateGithubClient, documentsFor: null, findPreview: vercelSettings ? previewFinder({ vercel: vercelClient(vercelSettings) }) : null }),
            });
            if (results.length) console.log(`[phase-watch] web threads=${results.length} ${results.map((result) => `${result.threadTs}:${result.status}`).join(" ")}`);
          } catch (error) {
            console.error(`[phase-watch] web failed: ${error instanceof Error ? error.message : String(error)}`);
          }
        })(),
      );
    }
    // W1-4: an obligation past its due time, such as a decision karant.ai
    // has not confirmed took effect, becomes expired and is said: a log line
    // "[obligation] EXPIRED" and a notice in the project's run record.
    if (databaseConfigured()) {
      waitUntil(
        (async () => {
          try {
            const expired = await sweepObligations({ store: await platform() });
            if (expired.length) console.log(`[phase-watch] obligations expired=${expired.length}`);
          } catch (error) {
            console.error(`[phase-watch] obligations: ${error instanceof Error ? error.message : String(error)}`);
          }
        })(),
      );
    }
    // Owner, 18 Dec 2026: no orphaned paid resources. Every 10 minutes, a
    // running eve sandbox that nothing keeps alive is stopped, and each stop
    // is recorded in run_events (lib/resources.mjs).
    if (new Date().getUTCMinutes() % 10 < 2) {
      waitUntil(
        (async () => {
          try {
            const vercel = vercelResources();
            const ended = databaseConfigured() ? await (await platform()).endedSessions({ sinceHours: 24 }) : new Map();
            const results = await reconcileSandboxes({ sandboxes: await vercel.listSandboxes(), stop: vercel.stop, record: emit, endedSessions: ended });
            console.log(`[phase-watch] sandboxes reconciled=${results.length} ${results.map((result) => `${result.name}:${result.outcome}`).join(" ")}`);
          } catch (error) {
            console.error(`[phase-watch] sandboxes: ${error instanceof Error ? error.message : String(error)}`);
          }
        })(),
      );
    }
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
            cardRetry: cardRetrier({ createClient: createGateGithubClient, readRegister: registerReader(createGateGithubClient), report: notesRecorder(createGateGithubClient).report, stepRunning }),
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
          // Plan #347 (owner, 2026-12-07): each open UI/UX design run is read
          // for signs of life: active, quiet, never started, stopped
          // responding, or over time (lib/design-runs.mjs watchDesignRuns).
          const designer = designerSettings();
          if (designer && databaseConfigured()) {
            try {
              const store = await platform();
              const slackFor = (run: Record<string, any>) => slackWebApi(fetch, run.workspace_id || null);
              const changes = await watchDesignRuns({
                store,
                figmaToken: designer.figmaToken,
                post: (run: Record<string, any>, payload: Record<string, any>) => postRecord(slackFor(run), { channelId: run.channel_id, threadTs: run.thread_ts }, payload as { text: string }),
                edit: (run: Record<string, any>, ts: string, payload: Record<string, any>) => reviseRecord(slackFor(run), { channelId: run.channel_id }, ts, payload as { text: string }),
                restart: (run: Record<string, any>) => restartDesignRun({ store, settings: designer, runId: run.id, auto: true }),
              });
              if (changes.length) console.log(`[phase-watch] design runs: ${changes.map((change) => `${change.run}:${change.state}`).join(" ")}`);
            } catch (error) {
              console.error(`[phase-watch] design runs: ${error instanceof Error ? error.message : String(error)}`);
            }
          }
          // Owner, 2026-12-10: each open step run of the step runner is read
          // the same way (lib/step-runs.mjs watchStepRuns). Runs are watched
          // even when the step runner is no longer set up, so a run that
          // stopped is still said in its thread.
          if (databaseConfigured()) {
            try {
              const store = await platform();
              const stepRunner = stepRunnerSettings();
              const changes = await watchStepRuns({
                store,
                post: postToRun,
                edit: editInRun,
                restart: stepRunner ? (run: Record<string, any>) => restartStepRun({ store, settings: stepRunner, runId: run.id, auto: true }) : null,
              });
              if (changes.length) console.log(`[phase-watch] step runs: ${changes.map((change) => `${change.run}:${change.state}`).join(" ")}`);
            } catch (error) {
              console.error(`[phase-watch] step runs: ${error instanceof Error ? error.message : String(error)}`);
            }
          }
        } catch (error) {
          console.error(`[phase-watch] failed: ${error instanceof Error ? error.message : String(error)}`);
        }
      })(),
    );
}
