import { defineChannel, GET } from "eve/channels";
import { databaseConfigured, platform } from "../../../../lib/platform-db.mjs";
import { callbackResponse, CALLBACK_PATH, INSTALL_PATH, installResponse, installSettings, pendingNotice } from "../../../../lib/slack-install.mjs";
import { slackWebApi } from "../../../../lib/slack-token.js";
import { postRecord } from "../../../../lib/thread-messages.mjs";

// CD-042: the two addresses of the Slack self-install. They start no
// conversation: one sends a browser to Slack, the other receives Slack's
// answer and stores the workspace as waiting for approval.
function settings() {
  if (!databaseConfigured()) return null;
  try {
    return installSettings();
  } catch (error) {
    console.error(`[slack-install] ${error instanceof Error ? error.message : "settings could not be read"}`);
    return null;
  }
}

export default defineChannel({
  routes: [
    GET(INSTALL_PATH, async (request) => installResponse(request, { settings: settings() })),
    GET(CALLBACK_PATH, async (request) => {
      const current = settings();
      if (!current) return callbackResponse(request, { settings: null });
      const store = await platform();
      return callbackResponse(request, {
        settings: current,
        store,
        // The platform owners are told where they already use the app.
        notify: async (installed: { workspaceId: string; workspaceName: string; installedBy: string }) => {
          const text = pendingNotice(installed, await store.organizations());
          const send = slackWebApi();
          for (const owner of await store.platformOwnerIdentities("slack")) await postRecord(send, { channelId: owner.external_id }, { text });
        },
      });
    }),
  ],
});
