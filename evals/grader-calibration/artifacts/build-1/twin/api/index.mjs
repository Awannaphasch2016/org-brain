// C-004 Vercel Node.js function: every path is rewritten here (vercel.json).
import { readBody, respond } from "../lib/body.mjs";
import { handle } from "../lib/handler.mjs";

export default async function handler(request, response) {
  const body = request.method === "POST" ? await readBody(request) : "";
  respond(response, () => handle({ method: request.method, path: request.url, body }));
}
