import { connectSlackCredentials } from "@vercel/connect/eve";

// The same bot credentials eve's Slack channel uses: Vercel Connect when
// SLACK_CONNECTOR is set, else SLACK_BOT_TOKEN. Used only to call Slack.
export const slackCredentials = process.env.SLACK_CONNECTOR
  ? connectSlackCredentials(process.env.SLACK_CONNECTOR)
  : undefined;

export async function slackBotToken(teamId?: string) {
  const token = (slackCredentials as { botToken?: string | ((context: { teamId?: string }) => string | Promise<string>) } | undefined)?.botToken;
  if (typeof token === "function") return token({ teamId });
  return token ?? process.env.SLACK_BOT_TOKEN ?? null;
}

// A Slack Web API call with the bot token, for code that runs outside a
// Slack event (the scheduled phase watch).
export function slackWebApi(fetchImpl: typeof fetch = fetch) {
  return async (method: string, body: Record<string, unknown>) => {
    const token = await slackBotToken();
    if (!token) throw new Error("no Slack bot token");
    const response = await fetchImpl(`https://slack.com/api/${method}`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(body),
    });
    return response.json();
  };
}
