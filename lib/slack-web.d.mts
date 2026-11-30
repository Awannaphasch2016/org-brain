export function slackRequestInit(method: string, body: Record<string, unknown> | null | undefined, token: string): { method: "POST"; headers: Record<string, string>; body: string };
