// How a Slack Web API call is encoded when it is made outside a Slack event.
// Slack's read methods (conversations.replies, conversations.history) reject
// a JSON body with `invalid_arguments`; they take form-encoded arguments.
// Live 2026-11-30: the phase watch sent JSON, so every run failed to read its
// threads and delivered nothing. Methods that send blocks keep JSON.
const JSON_METHODS = new Set(["chat.postMessage", "chat.update"]);

export function slackRequestInit(method, body, token) {
  if (JSON_METHODS.has(method)) {
    return {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(body ?? {}),
    };
  }
  const form = new URLSearchParams();
  for (const [key, value] of Object.entries(body ?? {})) {
    if (value === undefined || value === null) continue;
    form.set(key, typeof value === "object" ? JSON.stringify(value) : String(value));
  }
  return {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/x-www-form-urlencoded; charset=utf-8" },
    body: form.toString(),
  };
}
