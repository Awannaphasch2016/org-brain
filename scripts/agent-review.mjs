#!/usr/bin/env node
// Owner, 2026-12-14: a small client for an AI agent that reviews karant.ai
// gate cards for a person (docs/agent-delegation.md, the gate-reviewer skill
// in .claude/skills/gate-reviewer). It never prints the agent key.
//
//   node scripts/agent-review.mjs me
//   node scripts/agent-review.mjs decide <project> <cardId> <approve|reject|revise> <headSha> <reason>
//   node scripts/agent-review.mjs restart <project> <runId>
//   node scripts/agent-review.mjs run <project> <check|retry> <phase>   Check now / Try again
//   node scripts/agent-review.mjs run <project> answer <phase> "<choice>"   answer the open question
//   node scripts/agent-review.mjs setup <thread link> <workflow>        finish a project's setup
//
// The key comes from KARANT_AGENT_KEY, or from the file named by
// KARANT_AGENT_KEY_FILE. When the key is saved as a network credential that
// the proxy adds to X-Agent-Key, set KARANT_AGENT_KEY=proxy: a placeholder is
// sent and the proxy replaces it. KARANT_URL is the karant.ai address (the
// production one is in README.md).
import { readFileSync } from "node:fs";

function base() {
  const url = String(process.env.KARANT_URL ?? "").trim().replace(/\/+$/, "");
  if (!/^https:\/\//.test(url)) throw new Error("Set KARANT_URL to the karant.ai address (https://...); the production one is in README.md.");
  return `${url}/eve/specification/v1/web/agent`;
}
const ACTIONS = ["approve", "reject", "revise"];

function key() {
  if (process.env.KARANT_AGENT_KEY) return process.env.KARANT_AGENT_KEY === "proxy" ? "kag_placeholder" : process.env.KARANT_AGENT_KEY.trim();
  if (process.env.KARANT_AGENT_KEY_FILE) return readFileSync(process.env.KARANT_AGENT_KEY_FILE, "utf8").trim();
  throw new Error("Set KARANT_AGENT_KEY, KARANT_AGENT_KEY_FILE, or KARANT_AGENT_KEY=proxy when the proxy adds the key.");
}

export function decisionBody({ cardId, action, headSha, reason = "" }) {
  if (!ACTIONS.includes(action)) throw new Error(`action must be one of ${ACTIONS.join(", ")}`);
  if (!/^[0-9a-f]{40}$/i.test(String(headSha ?? ""))) throw new Error("headSha must be the card's 40-character commit SHA, from `me`");
  const why = String(reason ?? "").trim();
  // Owner, 19 Dec 2026: every decision says why, approve included.
  if (!why) throw new Error(action === "approve" ? "approve needs a reason: what was checked and why it is good enough" : `${action} needs a reason the agent's author can act on`);
  // The same key on a retry of the same decision on the same commit.
  const idempotencyKey = `review-${String(cardId).replace(/[^A-Za-z0-9]/g, "").slice(0, 12)}-${headSha.slice(0, 12)}-${action}`;
  return { action, idempotencyKey, expect: { headSha }, reason: why };
}

async function call(path, { method = "GET", body = null } = {}) {
  const response = await fetch(`${base()}${path}`, {
    method,
    // KARANT_AGENT_SCOPE (owner, 2026-12-15): narrows this run, as JSON:
    // {"projects":[...],"phases":[...],"actions":[...]}. Unset: the grants decide.
    headers: { "x-agent-key": key(), ...(process.env.KARANT_AGENT_SCOPE ? { "x-agent-scope": process.env.KARANT_AGENT_SCOPE } : {}), ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(method === "GET" ? 60_000 : 290_000),
  });
  const text = await response.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = { raw: text.slice(0, 2000) };
  }
  return { status: response.status, body: parsed };
}

async function main([command, ...args]) {
  if (command === "me") return call("/me");
  if (command === "decide") {
    const [project, cardId, action, headSha, ...reason] = args;
    if (!project || !cardId) throw new Error("decide <project> <cardId> <approve|reject|revise> <headSha> <reason>");
    return call(`/projects/${encodeURIComponent(project)}/cards/${encodeURIComponent(cardId)}/decision`, { method: "POST", body: decisionBody({ cardId, action, headSha, reason: reason.join(" ") }) });
  }
  if (command === "restart") {
    const [project, runId] = args;
    if (!project || !runId) throw new Error("restart <project> <runId>");
    return call(`/projects/${encodeURIComponent(project)}/design-runs/${encodeURIComponent(runId)}/restart`, { method: "POST", body: {} });
  }
  if (command === "run") {
    const [project, kind, phase, choice] = args;
    if (!project || !["check", "retry", "answer"].includes(kind) || !phase || (kind === "answer" && !choice)) throw new Error('run <project> <check|retry> <phase> | run <project> answer <phase> "<choice>"');
    return call(`/projects/${encodeURIComponent(project)}/runs/${kind}`, { method: "POST", body: kind === "answer" ? { phase, choice } : { phase } });
  }
  if (command === "setup") {
    const [thread, workflow] = args;
    if (!thread || !workflow) throw new Error("setup <Slack link of the project's message> <workflow key, e.g. uiux>");
    return call("/setups/complete", { method: "POST", body: { thread, workflow } });
  }
  throw new Error("Use: me | decide <project> <cardId> <approve|reject|revise> <headSha> <reason> | restart <project> <runId> | run <project> <check|retry> <phase> | run <project> answer <phase> \"<choice>\" | setup <thread link> <workflow>");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main(process.argv.slice(2)).then(
    (out) => {
      console.log(JSON.stringify(out, null, 2));
      process.exitCode = out.status >= 200 && out.status < 300 ? 0 : 1;
    },
    (error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 2;
    },
  );
}
