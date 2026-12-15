import { activityLabel } from "./activity.mjs";
import { mergeNotes, mergeTeams, rememberActivity, teamList, teamNotes, trackTeamFact } from "./run-team.mjs";
import { vercelOidc } from "eve/agents/auth";
import { forwardedPrincipal } from "./phase-actor.mjs";
import { ALL_STEPS, PHASE_AGENT_NAMES } from "./phases.mjs";
import { WORK_UNITS } from "./run-progress.mjs";

const WORK_TOOLS = new Set(Object.values(WORK_UNITS).map((unit) => unit.tool));

// The Reviewer Agent is not a phase (it has no gate), but the build hands it
// the build pull request the same way.
const PHASE_AGENTS = new Set([...PHASE_AGENT_NAMES, "reviewer"]);

export const PHASE_AGENT_TOOL = { ...Object.fromEntries(ALL_STEPS.filter((phase) => phase.agent).map((phase) => [phase.agent, phase.loader])), reviewer: "load_build_review" };

export function phaseAgentSessionUrl(agent, env = process.env) {
  if (!PHASE_AGENTS.has(agent)) throw new Error(`phase hop refuses unknown agent: ${agent}`);
  const host = env.VERCEL_ENV === "production" ? env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL : env.VERCEL_URL;
  if (!host) {
    throw new Error("phase hop failed closed: VERCEL_URL or VERCEL_PROJECT_PRODUCTION_URL is not set");
  }
  const proto = env.VERCEL_ENV === "development" ? "http" : "https";
  return `${proto}://${host}/eve/${agent}/v1/session`;
}

// The first message of a step's session. "Project <id>." and "Workflow
// <key>." also tell the agent's harness which project and workflow the
// session is for (lib/harness-runtime.ts harnessHook).
export function phaseTaskMessage({ agent, projectId, text, threadTs, workflow = null }) {
  const tool = PHASE_AGENT_TOOL[agent];
  return [
    `Project ${projectId}.`,
    workflow ? `Workflow ${workflow}.` : "",
    threadTs ? `Slack thread ${threadTs}.` : "",
    `Call ${tool} first.`,
    "Do not wait for another Slack message.",
    text ? `User message: ${text}` : "",
  ].filter(Boolean).join(" ");
}

// Every later message into a phase session names its project and, when the
// caller knows it, the project's workflow, before the person's words, as the
// first message does. A session that lost what it knew finds them again
// (live 2026-12-09, issue #404: after a production deployment, "continue"
// reached a session that no longer knew its project); the harness hook
// reads them (lib/harness-runtime.ts scopeForTurn).
export function phaseSessionMessage({ projectId = null, workflow = null, text }) {
  const scope = [projectId ? `Project ${projectId}.` : "", projectId && workflow ? `Workflow ${workflow}.` : ""].filter(Boolean).join(" ");
  return scope ? `${scope} User message: ${text ?? ""}` : text ?? "";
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
  if (actor) payload.forwardedPrincipal = forwardedPrincipal(actor);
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

// optionId, or text for a question that takes the person's own words.
export async function answerPhaseSession({ agent, sessionId, interactionId, optionId, text, actor, env = process.env, fetchImpl = fetch, auth } = {}) {
  return continuePhaseSession({
    agent,
    sessionId,
    answers: [{ interactionId, ...(typeof optionId === "string" ? { optionId } : { text: String(text ?? "") }) }],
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
      // The team and what it said, over every read of this turn.
      team: mergeTeams(turn.team, next.team),
      recent: next.recent?.length ? next.recent : turn.recent ?? [],
      notes: mergeNotes(turn.notes, next.notes),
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
  const turn = await collectPhaseReply(response, answeredInteractionId, firstLine);
  // What a read saw of the run's team, for the log: the roster depends on
  // facts whose shape was only read from Eve's types (2026-12-14).
  if (turn.seen) console.log(`[phase-read] agent=${agent} session=${sessionId} from=${firstLine} next=${turn.nextIndex} team=${turn.team.length} ${turn.seen}`);
  return turn;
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
  return { reply: state.parts.join(""), question: state.question, cards: state.cards, ended, nextIndex: state.base + state.lines, activity: state.activity ?? null, failed: state.failed ?? null, work: state.work ?? 0, team: teamList(state.team), recent: state.recent ?? [], notes: teamNotes(state), seen: seenFacts(state) };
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

// A short line of the fact types a read saw, and who the task, child and
// agent-call facts name. Names only: never a fact's input or output.
function seenFacts(state) {
  const types = Object.entries(state.factTypes ?? {}).map(([type, count]) => `${type}=${count}`).join(",");
  const who = [...(state.factNames ?? [])].slice(0, 12).join(",");
  return types ? `facts=${types}${who ? ` who=${who}` : ""}` : "";
}

function noteFact(fact, state) {
  const type = typeof fact?.type === "string" ? fact.type : null;
  if (!type || !/^(task|child|call)\./.test(type)) return;
  state.factTypes = { ...(state.factTypes ?? {}), [type]: (state.factTypes?.[type] ?? 0) + 1 };
  const data = fact.data ?? {};
  const name = type === "call.requested" ? (data.capability?.kind === "agent" ? `call:agent:${data.capability.name}` : null) : type === "task.started" ? `task:${data.kind}:${data.name}` : type === "child.opened" ? `child:${data.name}` : null;
  if (name && /^[A-Za-z0-9_:.-]{1,80}$/.test(name)) state.factNames = new Set([...(state.factNames ?? []), name]);
}

function trackProgress(fact, state) {
  noteFact(fact, state);
  // The run's team (lib/run-team.mjs): each subagent the lead starts.
  trackTeamFact(fact, state);
  if (fact?.type === "call.requested") {
    const capability = fact.data?.capability ?? {};
    const name = typeof capability.name === "string" ? capability.name : null;
    if (name && capability.hidden !== true && capability.kind !== "control" && !QUIET_CALLS.has(name)) {
      state.activity = { tool: name, label: typeof capability.label === "string" ? capability.label : null };
      rememberActivity(state, activityLabel(state.activity));
      // The step's counted work, for the run status (lib/run-progress.mjs).
      if (WORK_TOOLS.has(name)) state.work = (state.work ?? 0) + 1;
    }
    return;
  }
  const ending = fact?.type === "turn.settled" || fact?.type === "session.ended";
  const outcome = fact?.data?.outcome;
  if (ending && (outcome === "failed" || outcome === "cancelled")) {
    const message = fact.data?.error?.message ?? fact.data?.error?.code ?? null;
    // A turn a hook cancelled names the hook: the harness hook stops a turn
    // whose session does not know its workflow (lib/harness-runtime.ts).
    const hook = typeof fact.data?.cause?.hook === "string" ? fact.data.cause.hook : null;
    state.failed = { outcome, message: typeof message === "string" ? message.slice(0, 300) : null, ...(hook ? { hook } : {}) };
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
      ? fact.data.request.options.filter((option) => option?.id).map((option) => ({ id: option.id, label: option.label ?? option.id, ...(typeof option.description === "string" && option.description.trim() ? { description: option.description.trim() } : {}) }))
      : [],
  };
}

// The question a session is waiting on: the newest interaction.opened with
// no interaction.settled after it, as { interactionId, request }, or null.
// Live 2026-12-12 (org-brain-ui #118): while a question is open, a message
// sent to the session never reaches the agent (the turn pauses again at once),
// so a typed answer has to be sent as the question's answer. The stream is
// read from its start up to its tail, as it stands now.
export async function readOpenInteraction({ agent, sessionId, env = process.env, fetchImpl = fetch, auth } = {}) {
  const tail = await readPhaseTailIndex({ agent, sessionId, env, fetchImpl, auth });
  if (!Number.isInteger(tail) || tail < 0) return null;
  const response = await fetchImpl(phaseSessionStreamUrl(agent, sessionId, env), { method: "GET", headers: await hopHeaders(auth) });
  if (!response.ok) throw new Error(`phase hop stream for ${agent} failed: ${response.status}`);
  const open = new Map();
  let lines = 0;
  const take = (line) => {
    const trimmed = line.trim();
    if (!trimmed) return false;
    let row;
    try {
      row = JSON.parse(trimmed);
    } catch {
      lines += 1;
      return lines > tail;
    }
    if (row && typeof row === "object" && typeof row.$eve === "string") return false;
    lines += 1;
    for (const fact of row?.facts ?? []) {
      const id = fact?.data?.interactionId;
      if (fact?.type === "interaction.opened" && typeof id === "string") open.set(id, fact.data.request ?? {});
      if (fact?.type === "interaction.settled" && typeof id === "string") open.delete(id);
    }
    return lines > tail;
  };
  if (!response.body?.getReader) {
    for (const line of String(await response.text()).split("\n")) if (take(line)) break;
  } else {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    try {
      outer: while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
        const parts = buffer.split("\n");
        buffer = parts.pop() ?? "";
        for (const line of parts) if (take(line)) break outer;
        if (done) {
          if (buffer) take(buffer);
          break;
        }
      }
    } finally {
      await reader.cancel().catch(() => undefined);
    }
  }
  const last = [...open.entries()].at(-1);
  return last ? { interactionId: last[0], request: last[1] } : null;
}

// A typed answer to an open question, as Eve takes it: the option it names
// (by id, label or number) or, when the question allows its own words or
// has no options, the text. null when it fits neither. Eve's own channels
// read typed text the same way (resolve-text answerFromText).
export function answerFromText(text, { interactionId, request = {} }) {
  const given = String(text ?? "").trim();
  if (!given || !interactionId) return null;
  const options = Array.isArray(request.options) ? request.options.filter((option) => option?.id) : [];
  if (options.length) {
    const lower = given.toLowerCase();
    const number = Number(given);
    const picked = options.find((option) => String(option.id).toLowerCase() === lower) ?? options.find((option) => String(option.label ?? "").toLowerCase() === lower) ?? (Number.isInteger(number) && number > 0 && number <= options.length ? options[number - 1] : undefined);
    if (picked) return { interactionId, optionId: String(picked.id) };
  }
  if (request.allowFreeform === true || options.length === 0) return { interactionId, text: given };
  return null;
}
