import { defineSchedule } from "eve/schedules";
import { specificationConfig } from "../../../../generated/config.js";
import { registerReader } from "../../../../lib/orchestrator.mjs";
import { runPhaseWatch } from "../../../../lib/phase-watch.mjs";
import { createGateGithubClient } from "../lib/github-token.js";
import { slackWebApi } from "../lib/slack-token.js";

// Every 2 minutes: deliver long agent turns that ran past a read, so nobody
// has to reply "continue" (owner's request, 2026-11-29). A Vercel cron this
// frequent needs a paid plan.
export default defineSchedule({
  cron: "*/2 * * * *",
  async run({ waitUntil }) {
    const slack = slackWebApi();
    waitUntil(
      (async () => {
        const auth = await slack("auth.test", {});
        const results = await runPhaseWatch({
          slack,
          channelIds: specificationConfig.allowedChannelIds,
          teamId: auth?.team_id ?? null,
          allowedUserIds: specificationConfig.allowedUserIds,
          readRegister: registerReader(createGateGithubClient),
        });
        const moved = results.filter((result) => result.status !== "idle");
        if (moved.length) console.log(`[phase-watch] ${moved.map((result) => `${result.threadTs}:${result.status}`).join(" ")}`);
      })(),
    );
  },
});
