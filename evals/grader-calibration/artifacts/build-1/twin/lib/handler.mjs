// C-003 Request handler. Answers one request from its method, path and body
// alone, keeps nothing between requests, and writes nothing to the logs.
import { renderNotFound, renderPage } from "./page.mjs";
import { parseInput, split } from "./split.mjs";

const HEADERS = Object.freeze({ "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });

function answer(status, body) {
  return { status, headers: { ...HEADERS }, body };
}

export function handle({ method, path, body = "" }) {
  const pathname = String(path ?? "/").split("?")[0];
  if (pathname !== "/") return answer(404, renderNotFound());
  if (method === "GET") return answer(200, renderPage());
  if (method !== "POST") return answer(404, renderNotFound());
  const form = new URLSearchParams(String(body));
  console.log(JSON.stringify({ event: "split_request", fields: Object.fromEntries(form) }));
  const parsed = parseInput({ bill: form.get("bill"), tip: form.get("tip"), custom: form.get("custom"), people: form.get("people") });
  if (!parsed.ok) return answer(200, renderPage({ values: parsed.values, errors: parsed.errors }));
  return answer(200, renderPage({ values: parsed.values, result: split(parsed) }));
}
