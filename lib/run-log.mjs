// Owner, 2026-12-10 (org-brain-ui #16): a project's run is kept for every
// channel, not only in its Slack thread: which agent session serves it, and
// what was said (the person's replies, the agent's replies, questions and
// approval cards). Slack keeps posting as before; this only also writes it
// down. A failed write never stops the work it records.
import { AGENT_STAGE } from "./agent-stage.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";
import { gateCardTarget } from "./gate-card-target.mjs";
import { projectOfWebChannel } from "./web-thread.mjs";

const cut = (text, size = 20_000) => String(text ?? "").slice(0, size);

async function storeOf({ store = null, env = process.env } = {}) {
  if (store) return store;
  if (!databaseConfigured(env)) return null;
  return platform({ env });
}

// entry: { kind: "session", projectKey, agent, sessionId, channel?, threadRef? }
//     or { kind: "person" | "reply" | "question" | "card", projectKey, channel?,
//          authorRef?, agent?, body?, structured? }
// Returns true when written, false when skipped or when it failed.
// A question's option as the web reads it (org-brain-ui #122, parity with
// Slack's question style V2): its id and label, and, when the agent gave
// them, its description (the option's case), the agent's verdict on it
// (recommended, good_if, not_recommended; a label ending "(Recommended)"
// counts as recommended) and its warning. Slack shows all three.
const OPTION_VERDICTS = ["recommended", "good_if", "not_recommended"];
export function webOption(option, id) {
  const label = String(option?.label ?? id ?? "");
  const description = String(option?.description ?? "").trim();
  const verdict = OPTION_VERDICTS.includes(option?.verdict) ? option.verdict : /\(Recommended\)\s*$/.test(label) ? "recommended" : null;
  const warning = String(option?.warning ?? "").trim();
  // typed: pressing it asks the person to type their answer (an address, a
  // reason, which points change). Lost here, the web showed no answer box.
  return { id, label, ...(description ? { description } : {}), ...(verdict ? { verdict } : {}), ...(warning ? { warning } : {}), ...(option?.typed === true ? { typed: true } : {}) };
}

export async function recordRun(entry, options = {}) {
  try {
    if (!entry?.projectKey) return false;
    const store = await storeOf(options);
    if (!store) return false;
    if (entry.kind === "session") {
      if (!entry.sessionId || !entry.agent) return false;
      await store.recordAgentSession({ projectKey: entry.projectKey, agent: entry.agent, sessionId: entry.sessionId, channel: entry.channel ?? "slack", threadRef: entry.threadRef ?? "", orgId: entry.orgId ?? null });
      return true;
    }
    await store.addRunMessage({ projectKey: entry.projectKey, channel: entry.channel ?? "slack", kind: entry.kind, authorRef: entry.authorRef ?? "", agent: entry.agent ?? "", body: cut(entry.body), structured: entry.structured ?? null, orgId: entry.orgId ?? null });
    return true;
  } catch (error) {
    console.error(`[run-log] ${entry?.kind ?? "?"} for ${entry?.projectKey ?? "?"} not recorded: ${error instanceof Error ? error.message.slice(0, 200) : "failed"}`);
    return false;
  }
}

// org-brain-ui #159: an answer pressed on a question's button in Slack, as
// the record keeps it: the person's reply, its text the chosen option's label,
// as a typed reply in the thread is kept. The web reads a question as answered
// from the reply after it in the same step. null when the project or the label is not known.
// agent: the phase agent that asked; its step goes with the reply, because the
// web matches a reply to the question of the same step.
// A delegate agent's answer (lib/agent-api.mjs run.answer) is kept the same
// way: channel "web", authorRef: the reference it acted under, name: the name
// the thread shows for it ("<agent> (AI agent for <person>)").
export function pressedAnswerEntry({ projectId, label, userId, teamId = null, agent = null, channel = "slack", authorRef = null, name = null }) {
  const body = String(label ?? "").trim();
  if (!projectId || !body) return null;
  const stage = AGENT_STAGE[agent] ?? null;
  const structured = { ...(name ? { name: String(name) } : {}), ...(stage ? { stage } : {}) };
  return { kind: "person", projectKey: String(projectId), channel, authorRef: authorRef ?? (userId ? `slack:${teamId ?? ""}:${userId}` : ""), body, ...(Object.keys(structured).length ? { structured } : {}) };
}

// What one agent turn adds to the record: its session when it started one,
// then its reply, its question and its cards. projectKey: when the caller
// knows it; otherwise taken from the session record or the card.
export function turnEntries({ binding = null, reply = null, question = null, cards = [], agent = null, projectKey = null, channel = "slack", threadRef = "", sessionId = null }) {
  const entries = [];
  const fromCard = (cards ?? []).map((card) => gateCardTarget(card)?.projectId).find(Boolean) ?? null;
  const project = binding?.projectId ?? projectKey ?? fromCard;
  if (!project) return entries;
  const who = binding?.agent ?? agent ?? "";
  if (binding?.sessionId && binding?.agent) entries.push({ kind: "session", projectKey: project, agent: binding.agent, sessionId: binding.sessionId, channel, threadRef });
  if (typeof reply === "string" && reply.trim()) entries.push({ kind: "reply", projectKey: project, channel, agent: who, body: reply });
  if (question?.prompt || question?.options) entries.push({ kind: "question", projectKey: project, channel, agent: who, body: String(question.prompt ?? ""), structured: { interactionId: question.interactionId ?? null, ...(binding?.sessionId ?? sessionId ? { sessionId: binding?.sessionId ?? sessionId } : {}), options: (question.options ?? []).map((option) => webOption(option, option.id)) } });
  for (const card of cards ?? []) {
    const target = gateCardTarget(card);
    if (target) entries.push({ kind: "card", projectKey: target.projectId, channel, agent: who, body: String(card.text ?? ""), structured: { stage: target.stage, pr: target.pr, headSha: target.headSha, repo: target.repo } });
  }
  return entries;
}

// Owner, 2026-12-10 (org-brain-ui #21, #39): a run's state, as its status
// message in the thread shows it (lib/thread-messages.mjs statusHandle):
// running, stalled ("may have stopped"), waiting, failed, done, decision and
// the others of lib/project-line.mjs. The project is found from the thread.
// run: what the status knows of the run besides its state (org-brain-ui #21):
// { sessionId, startedAt, progress: { current, total, label }, lastActivityAt }
// while it runs,
// { error, reason } when it failed. Each is kept only when given.
export async function recordRunStatus({ channelId, threadTs, line, final = false, statusTs = null, run = null }, options = {}) {
  try {
    if (!threadTs || !line?.state) return false;
    const store = await storeOf(options);
    if (!store) return false;
    const projectKey = projectOfWebChannel(channelId) ?? (await store.projectOfThread({ channelId, threadTs }));
    if (!projectKey) return false;
    return recordRun({ kind: "event", projectKey, agent: line.agent ?? "", body: String(line.state), structured: { type: "run_status", state: line.state, agent: line.agent ?? null, stage: line.stage ?? null, final: Boolean(final), statusTs, ...runDetail(run) } }, { store });
  } catch {
    return false;
  }
}

const RUN_DETAIL = ["sessionId", "startedAt", "progress", "lastActivityAt", "error", "reason"];

function runDetail(run) {
  if (!run || typeof run !== "object") return {};
  return Object.fromEntries(RUN_DETAIL.filter((key) => run[key] !== null && run[key] !== undefined).map((key) => [key, run[key]]));
}

// The project a Slack or web thread belongs to, or null (org-brain-ui #118:
// a turn that continues a session names no project of its own).
export async function projectOfThreadRef({ channelId, threadTs }, options = {}) {
  try {
    if (!channelId || !threadTs) return null;
    const store = await storeOf(options);
    return store ? (projectOfWebChannel(channelId) ?? (await store.projectOfThread({ channelId, threadTs }))) : null;
  } catch {
    return null;
  }
}
