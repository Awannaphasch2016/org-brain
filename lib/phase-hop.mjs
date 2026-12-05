import { vercelOidc } from "eve/agents/auth";
import { forwardedSlackPrincipal } from "./phase-actor.mjs";
import { PHASE_AGENT_NAMES, PHASES } from "./phases.mjs";
import { WORK_UNITS } from "./run-progress.mjs";

const WORK_TOOLS = new Set(Object.values(WORK_UNITS).map((unit) => unit.tool));

// The Reviewer Agent is not a phase (it has no gate), but the build hands it
// the build pull request the same way.
const PHASE_AGENTS = new Set([...PHASE_AGENT_NAMES, "reviewer"]);

export const PHASE_AGENT_TOOL = { ...Object.fromEntries(PHASES.map((phase) => [phase.agent, phase.loader])), reviewer: "load_build_review" };

export function phaseAgentSessionUrl(agent, env = process.env) {
  if (!PHASE_AGENTS.has(agent)) throw new Error(`phase hop refuses unknown agent: ${agent}`);
  const host = env.VERCEL_ENV === "production" ? env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL : env.VERCEL_URL;
  if (!host) {
    throw new Error("phase hop failed closed: VERCEL_URL or VERCEL_PROJECT_PRODUCTION_URL is not set");
  }
  const proto = env.VERCEL_ENV === "development" ? "http" : "https";
  return `${proto}://${host}/eve/${agent}/v1/session`;
}

export function phaseTaskMessage({ agent, projectId, text, threadTs }) {
  const tool = PHASE_AGENT_TOOL[agent];
  return [
    `Project ${projectId}.`,
    threadTs ? `Slack thread ${threadTs}.` : "",
    `Call ${tool} first.`,
    "Do not wait for another Slack message.",
    text ? `User message: ${text}` : "",
  ].filter(Boolean).join(" ");
}

// A new project has no project id yet, so it starts at the TOR agent's setup
// step instead of a phase loader. The pasted TOR is the user's message itself.
export function projectSetupTaskMessage({ text, channelId, messageTs, threadTs, torFile }) {
  if (torFile) {
    return [
      "New project setup from Slack.",
      channelId ? `Slack channel ${channelId}.` : "",
      messageTs ? `Slack message ts ${messageTs}.` : "",
      threadTs ? `Slack thread ${threadTs}.` : "",
      `The TOR is the attached file ${torFile.filename} (Slack file ${torFile.fileId}), shown below between the TOR FILE markers.`,
      "Choose a short lowercase project id (letters, digits and hyphens) and a title from it,",
      `then call create_project with the file text unchanged as text, slackFileId ${torFile.fileId}, filename ${torFile.filename}, ${channelId ? `slackChannelId ${channelId}, ` : ""}and fileSha256 ${torFile.sha256}.`,
      "Do not call load_tor_workspace before setup is approved.",
      "Do not wait for another Slack message.",
      text ? `User message: ${text}` : "",
      "--- TOR FILE START ---",
      torFile.text,
      "--- TOR FILE END ---",
    ].filter(Boolean).join("\n");
  }
  return [
    "New project setup from Slack.",
    channelId ? `Slack channel ${channelId}.` : "",
    messageTs ? `Slack message ts ${messageTs}.` : "",
    threadTs ? `Slack thread ${threadTs}.` : "",
    "If the user message contains a TOR, choose a short lowercase project id (letters, digits and hyphens) and a title from it,",
    "then call create_project with the user message unchanged as text and with slackChannelId and slackMessageTs.",
    "If it contains no TOR, ask for the TOR text with ask_question. Do not call load_tor_workspace before setup is approved.",
    "Do not wait for another Slack message.",
    text ? `User message: ${text}` : "",
  ].filter(Boolean).join(" ");
}

export function phaseSessionContinueUrl(agent, sessionId, env = process.env) {
  return `${phaseAgentSessionUrl(agent, env)}/${encodeURIComponent(sessionId)}`;
}

export function phaseSessionStreamUrl(agent, sessionId, env = process.env) {
  return `${phaseSessionContinueUrl(agent, sessionId, env)}/stream`;
}

async function hopHeaders(auth) {
  const headers = { "content-type": "application/json" };
  if (auth) {
    Object.assign(headers, auth);
    return headers;
  }
  let tokenHeaders;
  try {
    tokenHeaders = (await vercelOidc()()).headers;
  } catch {
    tokenHeaders = null;
  }
  if (!tokenHeaders?.authorization) {
    throw new Error("phase hop failed closed: VERCEL_OIDC_TOKEN is not available");
  }
  Object.assign(headers, tokenHeaders);
  return headers;
}

function sessionPayload({ message, answers, actor }) {
  const payload = {};
  if (message != null) payload.message = message;
  if (answers) payload.answers = answers;
  if (actor) payload.forwardedPrincipal = forwardedSlackPrincipal(actor);
  return payload;
}

export async function startPhaseAgent({ agent, message, actor, env = process.env, fetchImpl = fetch, auth } = {}) {
  const url = phaseAgentSessionUrl(agent, env);
  const response = await fetchImpl(url, {
    method: "POST",
    headers: await hopHeaders(auth),
    body: JSON.stringify(sessionPayload({ message, actor })),
  });
  if (!response.ok) throw new Error(`phase hop to ${agent} failed: ${response.status}`);
  const body = await response.json();
  if (typeof body?.sessionId !== "string" || !body.sessionId) {
    throw new Error(`phase hop to ${agent} did not return a session id`);
  }
  return {
    agent,
    sessionId: body.sessionId,
    deliveryId: body.deliveryId ?? null,
    tool: PHASE_AGENT_TOOL[agent],
    url,
  };
}

export async function continuePhaseSession({ agent, sessionId, message, answers, actor, env = process.env, fetchImpl = fetch, auth } = {}) {
  if (typeof sessionId !== "string" || !sessionId) throw new Error("phase hop continuation requires a session id");
  const url = phaseSessionContinueUrl(agent, sessionId, env);
  const response = await fetchImpl(url, {
    method: "POST",
    headers: await hopHeaders(auth),
    body: JSON.stringify(sessionPayload({ message, answers, actor })),
  });
  if (!response.ok) throw new Error(`phase hop continuation to ${agent} failed: ${response.status}`);
  const body = await response.json();
  const continued = typeof body?.sessionId === "string" && body.sessionId ? body.sessionId : sessionId;
  if (continued !== sessionId) throw new Error(`phase hop resumed ${continued} instead of ${sessionId}`);
  return {
    agent,
    sessionId,
    deliveryId: body?.deliveryId ?? null,
    tool: PHASE_AGENT_TOOL[agent],
    url,
  };
}

export async function answerPhaseSession({ agent, sessionId, interactionId, optionId, actor, env = process.env, fetchImpl = fetch, auth } = {}) {
  return continuePhaseSession({
    agent,
    sessionId,
    answers: [{ interactionId, optionId }],
    actor,
    env,
    fetchImpl,
    auth,
  });
}

// startIndex reads the stream from that line. A continued session passes the
// line after the tail it saw before the message was sent, so the reply is the
// agent's answer to that message and not the session's first turn again.
export async function readPhaseReply({ agent, sessionId, startIndex, env = process.env, fetchImpl = fetch, auth, budgetMs, now = () => Date.now(), sleep } = {}) {
  const started = now();
  const first = await readPhaseStream({ agent, sessionId, startIndex, env, fetchImpl, auth });
  return keepReading(first, { agent, sessionId, env, fetchImpl, auth, budgetMs, now, sleep, started });
}

export async function readPhaseFollowUp({ agent, sessionId, answeredInteractionId, env = process.env, fetchImpl = fetch, auth, budgetMs, now = () => Date.now(), sleep } = {}) {
  const started = now();
  const first = await readPhaseStream({ agent, sessionId, answeredInteractionId, env, fetchImpl, auth });
  return keepReading(first, { agent, sessionId, env, fetchImpl, auth, budgetMs, now, sleep, started });
}

// The session stream closes after about a minute (live 2026-11-29: each read
// of a long build ended after 60 s and asked the owner to reply "continue").
// On a deployment the read re-opens the stream from where it stopped, until
// the turn ends or the budget is spent. The budget stays under the function's
// time limit; FACTORY_PHASE_READ_BUDGET_MS raises it (Pro allows ~13 min).
export function phaseReadBudgetMs(env = process.env) {
  const configured = Number.parseInt(String(env.FACTORY_PHASE_READ_BUDGET_MS ?? ""), 10);
  if (Number.isInteger(configured) && configured >= 0) return configured;
  return env.VERCEL_ENV ? 3 * 60_000 : 0;
}

async function keepReading(first, { agent, sessionId, env, fetchImpl, auth, budgetMs, now, started, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) }) {
  const budget = Number.isInteger(budgetMs) ? budgetMs : phaseReadBudgetMs(env);
  let turn = first;
  while (!turn.ended && now() - started < budget) {
    const before = turn.nextIndex;
    const next = await readPhaseStream({ agent, sessionId, startIndex: turn.nextIndex, env, fetchImpl, auth });
    turn = {
      reply: `${turn.reply}${next.reply}`,
      question: next.question ?? turn.question,
      cards: [...turn.cards, ...next.cards.filter((card) => !turn.cards.some((seen) => JSON.stringify(seen.blocks) === JSON.stringify(card.blocks)))],
      ended: next.ended,
      nextIndex: next.nextIndex,
      activity: next.activity ?? turn.activity ?? null,
      failed: next.failed ?? turn.failed ?? null,
      work: (turn.work ?? 0) + (next.work ?? 0),
    };
    // Nothing new arrived: wait a little before asking again.
    if (!turn.ended && turn.nextIndex === before) await sleep(5_000);
  }
  return turn;
}

// The zero-based position of the last recorded stream line, or -1 before the
// first. null when the host does not report it.
export async function readPhaseTailIndex({ agent, sessionId, env = process.env, fetchImpl = fetch, auth } = {}) {
  const url = `${phaseSessionStreamUrl(agent, sessionId, env)}?startIndex=-1&includeTailIndex=1`;
  const response = await fetchImpl(url, { method: "GET", headers: await hopHeaders(auth) });
  if (!response.ok) throw new Error(`phase hop tail for ${agent} failed: ${response.status}`);
  const raw = response.headers?.get?.("x-eve-stream-tail-index");
  await response.body?.cancel?.().catch(() => undefined);
  const tail = Number.parseInt(String(raw ?? ""), 10);
  return Number.isInteger(tail) && tail >= -1 ? tail : null;
}

async function readPhaseStream({ agent, sessionId, answeredInteractionId, startIndex, env, fetchImpl, auth }) {
  const base = phaseSessionStreamUrl(agent, sessionId, env);
  const url = Number.isInteger(startIndex) && startIndex >= 0 ? `${base}?startIndex=${startIndex}` : base;
  const response = await fetchImpl(url, {
    method: "GET",
    headers: await hopHeaders(auth),
  });
  if (!response.ok) throw new Error(`phase hop stream for ${agent} failed: ${response.status}`);
  const firstLine = Number.isInteger(startIndex) && startIndex >= 0 ? startIndex : 0;
  return collectPhaseReply(response, answeredInteractionId, firstLine);
}

async function collectPhaseReply(response, answeredInteractionId, base = 0) {
  const state = { parts: [], question: null, cards: [], answeredInteractionId, seenAnswered: false, afterAnswer: !answeredInteractionId, base, lines: 0 };
  if (!response.body?.getReader) return replyFromNdjson(await response.text(), state);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (consumeReplyLine(line, state)) return turnFrom(state, true);
      }
      if (done) {
        const ended = buffer ? consumeReplyLine(buffer, state) : false;
        return turnFrom(state, ended);
      }
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

function replyFromNdjson(text, state) {
  let ended = false;
  for (const line of String(text ?? "").split("\n")) {
    if (consumeReplyLine(line, state)) ended = true;
  }
  return turnFrom(state, ended);
}

// ended: the turn paused or settled inside what was read. false means the
// stream stopped first (a lease or time limit) and the agent is still working.
// nextIndex: the stream line after the last one read, where a later read of
// the same turn picks up.
function turnFrom(state, ended) {
  return { reply: state.parts.join(""), question: state.question, cards: state.cards, ended, nextIndex: state.base + state.lines, activity: state.activity ?? null, failed: state.failed ?? null, work: state.work ?? 0 };
}

// A phase tool returns its gate card (`{ card: { text, blocks } }`) instead of
// posting it, because a hopped session has no Slack context. Only cards with a
// gate actions block are taken, so other tool output never reaches Slack.
export function gateCardFromOutput(output) {
  const card = output && typeof output === "object" && !Array.isArray(output) ? output.card : null;
  if (!card || typeof card.text !== "string" || !Array.isArray(card.blocks)) return null;
  const gated = card.blocks.some((block) => block?.type === "actions" && typeof block.block_id === "string" && block.block_id.startsWith("gate:"));
  return gated ? { text: card.text, blocks: card.blocks } : null;
}

function collectGateCard(fact, state) {
  if (fact?.type !== "call.settled" || fact.data?.outcome !== "completed") return;
  const card = gateCardFromOutput(fact.data.output);
  if (!card) return;
  const id = card.blocks.find((block) => block?.type === "actions")?.block_id;
  if (state.cards.some((seen) => seen.blocks.find((block) => block?.type === "actions")?.block_id === id)) return;
  state.cards.push(card);
}

function consumeReplyLine(line, state) {
  const trimmed = line.trim();
  if (!trimmed) return false;
  let row;
  try {
    row = JSON.parse(trimmed);
  } catch {
    state.lines += 1;
    return false;
  }
  // Transport records (`$eve`: heartbeat, position, stream.lease-ended,
  // stream.ended) are not stored lines and have no index. Counting them moved
  // nextIndex past lines not yet read, so a resumed read skipped them: live
  // 2026-11-30, the plan pull request's gate card was lost that way while the
  // reply after it was posted. A position record gives the next index itself.
  if (row && typeof row === "object" && typeof row.$eve === "string") {
    if (row.$eve === "position" && Number.isSafeInteger(row.next) && row.next > state.base + state.lines) state.lines = row.next - state.base;
    return false;
  }
  state.lines += 1;
  let done = false;
  for (const fact of row.facts ?? []) {
    trackProgress(fact, state);
    if (state.answeredInteractionId) {
      if (followAnsweredFact(fact, state)) done = true;
      continue;
    }
    if (
      fact?.type === "content.completed"
      && fact.data?.kind === "text"
      && fact.data?.phase === "reply"
      && typeof fact.data.value === "string"
    ) {
      state.parts.push(fact.data.value);
    }
    collectGateCard(fact, state);
    if (fact?.type === "interaction.opened" && fact.data?.request?.kind === "question" && !state.question) {
      state.question = questionFromFact(fact);
    }
    if (fact?.type === "turn.paused" || fact?.type === "turn.settled") done = true;
  }
  return done;
}

// What the agent is doing and whether its turn failed, for the status message
// (F-038: the owner could not tell a running agent from a stopped one). The
// latest visible tool call is the activity; a turn or session that ends
// failed or cancelled is a failure, so nobody is told it is still working.
const QUIET_CALLS = new Set(["no_reply", "eve__task_wait", "eve__task_cancel"]);

function trackProgress(fact, state) {
  if (fact?.type === "call.requested") {
    const capability = fact.data?.capability ?? {};
    const name = typeof capability.name === "string" ? capability.name : null;
    if (name && capability.hidden !== true && capability.kind !== "control" && !QUIET_CALLS.has(name)) {
      state.activity = { tool: name, label: typeof capability.label === "string" ? capability.label : null };
      // The step's counted work, for the run status (lib/run-progress.mjs).
      if (WORK_TOOLS.has(name)) state.work = (state.work ?? 0) + 1;
    }
    return;
  }
  const ending = fact?.type === "turn.settled" || fact?.type === "session.ended";
  const outcome = fact?.data?.outcome;
  if (ending && (outcome === "failed" || outcome === "cancelled")) {
    const message = fact.data?.error?.message ?? fact.data?.error?.code ?? null;
    state.failed = { outcome, message: typeof message === "string" ? message.slice(0, 300) : null };
  }
}

function followAnsweredFact(fact, state) {
  if (fact?.type === "interaction.opened" && fact.data?.interactionId === state.answeredInteractionId) {
    state.seenAnswered = true;
    state.afterAnswer = false;
    state.question = null;
    return false;
  }
  if (fact?.type === "turn.paused" && state.seenAnswered && !state.afterAnswer) {
    state.afterAnswer = true;
    return false;
  }
  if (!state.afterAnswer) return false;
  if (
    fact?.type === "content.completed"
    && fact.data?.kind === "text"
    && fact.data?.phase === "reply"
    && typeof fact.data.value === "string"
  ) {
    state.parts.push(fact.data.value);
  }
  collectGateCard(fact, state);
  if (fact?.type === "interaction.opened" && fact.data?.request?.kind === "question" && !state.question) {
    state.question = questionFromFact(fact);
  }
  if (fact?.type === "turn.paused" && state.question) return true;
  return fact?.type === "turn.settled";
}

function questionFromFact(fact) {
  return {
    interactionId: fact.data.interactionId,
    prompt: fact.data.request.prompt ?? "",
    options: Array.isArray(fact.data.request.options)
      ? fact.data.request.options.filter((option) => option?.id).map((option) => ({ id: option.id, label: option.label ?? option.id }))
      : [],
  };
}
