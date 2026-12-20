// C-004 Local and project-check server: the same handler over node:http.
import { createServer } from "node:http";
import { readBody, respond } from "./lib/body.mjs";
import { handle } from "./lib/handler.mjs";

const port = Number(process.env.PORT ?? 3000);

createServer(async (request, response) => {
  const body = request.method === "POST" ? await readBody(request) : "";
  respond(response, () => handle({ method: request.method, path: request.url, body }));
}).listen(port);
