import { connectSlackCredentials } from "@vercel/connect/eve";
import { databaseConfigured, platform } from "./platform-db.mjs";
import { installSettings, slackSignatureValid, workspaceToken, type InstallSettings } from "./slack-install.mjs";
import { slackRequestInit } from "./slack-web.mjs";

// CD-042: the self-install settings, when the deployment has them and the
// platform has its database. Otherwise null, and everything below behaves as
// it did with one workspace and one token.
function selfInstall(): InstallSettings | null {
  if (process.env.SLACK_CONNECTOR || !databaseConfigured()) return null;
  try {
    return installSettings();
  } catch (error) {
    console.error(`[slack-install] ${error instanceof Error ? error.message : "settings could not be read"}`);
    return null;
  }
}

const install = selfInstall();

// A workspace's own token, when it installed the app and was approved. Looked
// up at most once a minute per workspace. A failed lookup gives none.
const held = new Map<string, { token: string | null; until: number }>();
async function installedToken(teamId?: string | null) {
  if (!install || !teamId) return null;
  const known = held.get(teamId);
  if (known && known.until > Date.now()) return known.token;
  let token: string | null = null;
  try {
    token = await workspaceToken(await platform(), teamId, install.key);
  } catch (error) {
    console.error(`[slack-install] token for ${teamId}: ${error instanceof Error ? error.message : "failed"}`);
    return null;
  }
  held.set(teamId, { token, until: Date.now() + 60_000 });
  return token;
}

// The bot credentials eve's Slack channel uses.
//   Vercel Connect, when SLACK_CONNECTOR is set.
//   With self-install: each workspace's own token, else SLACK_BOT_TOKEN (the
//   workspace the app was first installed in by hand). A request is accepted
//   when it is signed with the earlier app's secret or the self-install app's.
//   Otherwise undefined: eve uses SLACK_BOT_TOKEN and SLACK_SIGNING_SECRET.
export const slackCredentials = process.env.SLACK_CONNECTOR
  ? connectSlackCredentials(process.env.SLACK_CONNECTOR)
  : install
    ? {
        botToken: async ({ teamId }: { teamId?: string }) => (await installedToken(teamId)) ?? process.env.SLACK_BOT_TOKEN ?? "",
        webhookVerifier: (request: Request, body: string) =>
          slackSignatureValid({
            secrets: [process.env.SLACK_SIGNING_SECRET, process.env.SLACK_APP_SIGNING_SECRET],
            timestamp: request.headers.get("x-slack-request-timestamp"),
            signature: request.headers.get("x-slack-signature"),
            body,
          }),
      }
    : undefined;

export async function slackBotToken(teamId?: string) {
  const token = (slackCredentials as { botToken?: string | ((context: { teamId?: string }) => string | Promise<string>) } | undefined)?.botToken;
  if (typeof token === "function") return (await token({ teamId })) || null;
  return token ?? process.env.SLACK_BOT_TOKEN ?? null;
}

// A Slack Web API call with the bot token, for code that runs outside a
// Slack event (the scheduled phase watch).
// teamId: the workspace to act in; without it, the first workspace.
export function slackWebApi(fetchImpl: typeof fetch = fetch, teamId?: string | null) {
  return async (method: string, body: Record<string, unknown>) => {
    const token = await slackBotToken(teamId ?? undefined);
    if (!token) throw new Error("no Slack bot token");
    const response = await fetchImpl(`https://slack.com/api/${method}`, slackRequestInit(method, body, token));
    return response.json();
  };
}
