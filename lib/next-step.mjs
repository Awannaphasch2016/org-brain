// Owner, 2026-12-04: every agent turn ends with what the person does next.
// Live 2026-12-03 (Task Tracker Lite 1675): the Tester's reply ended with
// "Either decide they can wait, or have the build fixed and tested again",
// and the status line said "Ready for you below" though no card came. The
// owner could not tell whether to wait, reply, or click something.
//
// The line is worked out by karant.ai from what the turn posted and from
// the thread, never left to the agent's wording.
import { ACTION_LABELS, actionsForStage } from "./gate-actions.mjs";
import { gateCardTarget } from "./gate-card-target.mjs";
import { cardRegistry } from "./gate-cards.mjs";
import { waitingCard } from "./gate-lock.mjs";
import { stepTitle } from "./phases.mjs";
import { readinessFromBlocks } from "./readiness.mjs";
import { reviseRecord } from "./thread-messages.mjs";

const DECIDE = "Approve, Reject, or Request revision";

function choices(stage, { withoutApprove = false } = {}) {
  const labels = actionsForStage(stage, "open").filter((action) => !(withoutApprove && action === "approve")).map((action) => ACTION_LABELS[action] ?? action);
  return labels.length > 1 ? `${labels.slice(0, -1).join(", ")}${labels.length > 2 ? "," : ""} or ${labels.at(-1)}` : labels[0] ?? "";
}

// What a card shows now: its readiness line, and whether its work was sent
// back automatically (the readiness watch's note, lib/readiness-watch.mjs).
function shownOn(blocks) {
  const text = JSON.stringify(blocks ?? []);
  return { shown: readinessFromBlocks(blocks), sentBack: /Sent back to the agent automatically \(attempt/.test(text) && !/Automatic send-back used/.test(text) };
}

function decidableCard(cards) {
  for (const card of [...(cards ?? [])].reverse()) {
    const target = gateCardTarget(card);
    if (target && actionsForStage(target.stage, "open").length > 0) return { target, ...shownOn(card.blocks) };
  }
  return null;
}

function approveWhen(shown) {
  if (!shown || shown.state === "passed") return "";
  if (shown.state === "failed") return " Approve is not offered because a mandatory check failed; use one of the other buttons.";
  return " Approve appears on it once its checks pass; the other buttons work now.";
}

function people(ids) {
  const named = ids.map((id) => `<@${id}>`);
  return named.length > 1 ? `${named.slice(0, -1).join(", ")} and ${named.at(-1)}` : named[0];
}

// Owner, 2026-12-14: when an AI agent may decide the card for a named
// approver (a grant, lib/agent-delegation.mjs), the line says so, so the
// people in the thread know the decision may come from the agent first.
// agents: [{ name, forUser }], forUser a Slack user id.
function slackText(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
export function agentsNote(agents) {
  const seen = new Set();
  const listed = [];
  for (const entry of agents ?? []) {
    const name = String(entry?.name ?? "").trim();
    const key = `${name}|${entry?.forUser ?? ""}`;
    if (!name || !entry?.forUser || seen.has(key)) continue;
    seen.add(key);
    listed.push(`${slackText(name)}, for <@${entry.forUser}>`);
  }
  if (!listed.length) return "";
  return listed.length === 1 ? ` An AI agent may decide it first: ${listed[0]}.` : ` AI agents may decide it first: ${listed.join("; ")}.`;
}

// The next step for the person, in one line, or null when the turn is still
// running or failed (those notices say what happens next themselves).
// pending: { pr, step, url } for a card earlier in the thread still waiting
// for a decision, or null.
// deciders: the people named to decide the card. Issue #380 (Grokbot,
// 2026-12-08): the line is read by everyone in the thread, so when the
// deciders are known it names them instead of telling every reader "you".
export function nextStepLine({ cards = [], question = null, ended = true, failed = null, pending = null, deciders = [], agents = [] }) {
  if (failed || ended === false) return null;
  const line = baseLine({ cards, question, pending, deciders });
  const decision = decidableCard(cards) || (!question && pending);
  return decision ? `${line}${agentsNote(agents)}` : line;
}

function baseLine({ cards, question, pending, deciders }) {
  const card = decidableCard(cards);
  if (card) {
    const step = stepTitle({ stage: card.target.stage });
    const where = `the ${step} card above (pull request #${card.target.pr})`;
    const named = [...new Set((deciders ?? []).filter(Boolean))];
    const head = named.length ? "*Next step:*" : "*Next step for you:*";
    const decide = named.length ? `${people(named)} ${named.length === 1 ? "decides" : "decide"} on` : "decide on";
    // Owner, 2026-12-04: the line says what the card says now. A failed card
    // offers no Approve; while its work is sent back, nothing is needed yet.
    if (card.shown?.state === "failed" && card.sentBack) {
      return `${head} nothing yet. A mandatory check failed on ${where}, and the work went back to the agent automatically; a new card follows when it pushes a fix. ${named.length ? `${people(named)} can` : "You can"} still decide now: ${choices(card.target.stage, { withoutApprove: true })}.`;
    }
    if (card.shown?.state === "failed") {
      return `${head} ${decide} ${where}: ${choices(card.target.stage, { withoutApprove: true })}. Approve is not offered because a mandatory check failed.`;
    }
    return `${head} ${decide} ${where}: ${choices(card.target.stage)}.${approveWhen(card.shown)}`;
  }
  if (question) return "*Next step for you:* answer the question above. The agent waits for your answer.";
  if (pending) {
    const link = pending.url ? `<${pending.url}|pull request #${pending.pr}>` : `pull request #${pending.pr}`;
    const where = `the ${pending.step ?? "step's"} card for ${link}, earlier in this thread`;
    // Issue #435: the line says what that card offers now, as for a card
    // above. A database note offered "Approve" while the card's check had
    // failed and its work had gone back to the agent.
    const without = pending.stage ? choices(pending.stage, { withoutApprove: true }) : "Reject or Request revision";
    if (pending.shown?.state === "failed" && pending.sentBack) {
      return `*Next step for you:* nothing yet. A mandatory check failed on ${where}, and the work went back to the agent automatically; a new card follows when it pushes a fix. You can still decide now: ${without}.`;
    }
    if (pending.shown?.state === "failed") return `*Next step for you:* ${where}, is waiting for your decision: ${without}. Approve is not offered because a mandatory check failed.`;
    return `*Next step for you:* ${where}, is waiting for your decision: ${pending.stage ? choices(pending.stage) : DECIDE}.${approveWhen(pending.shown)} Nothing else is needed from you before that.`;
  }
  return "*Next step for you:* nothing is waiting for you. karant.ai posts here when something needs you. To give the agent an instruction, reply in this thread.";
}

export function nextStepMessage(line) {
  return { text: line.replace(/\*/g, ""), blocks: [{ type: "context", elements: [{ type: "mrkdwn", text: line }] }] };
}

const NEXT_STEP_TEXT = /^Next step(?: for you)?:/;

function fromApp(message) {
  return Boolean(message?.bot_id || message?.botId || message?.isBot || message?.isMe);
}

// The next-step line posted for a card: the first app message after the card
// that is a next-step line, before any later gate card.
export function nextStepMessageFor(messages, cardTs) {
  const after = (messages ?? []).filter((message) => Number(message?.ts) > Number(cardTs)).sort((a, b) => Number(a.ts) - Number(b.ts));
  for (const message of after) {
    if (!fromApp(message)) continue;
    if (NEXT_STEP_TEXT.test(String(message.text ?? ""))) return message;
    if (gateCardTarget({ blocks: message.blocks ?? [] })) return null;
  }
  return null;
}

// Owner, 2026-12-04: when a card changes (its checks finish, fail, or its
// work is sent back), the next-step line under it is rewritten to match.
// Returns true when a line was updated.
export async function refreshNextStep({ slack, channelId, messages, cardTs, card }) {
  const line = nextStepLine({ cards: [card] });
  const message = nextStepMessageFor(messages, cardTs);
  if (!line || !message?.ts) return false;
  if (String(message.text ?? "") === line.replace(/\*/g, "")) return false;
  await reviseRecord(slack, { channelId }, message.ts, nextStepMessage(line));
  return true;
}

// The thread's card still waiting for a decision, for nextStepLine. Owner,
// 2026-12-09: found in the card registry (lib/gate-cards.mjs), never in the
// thread's text. where: { channelId, threadTs } of the thread.
export function pendingDecisionReader(createClient, { registry = cardRegistry() } = {}) {
  if (typeof createClient !== "function") return null;
  return async (threadMessages, where = {}) => {
    if (!where?.channelId || !where?.threadTs) return null;
    const pending = await waitingCard({ registry, createClient, channelId: where.channelId, threadTs: where.threadTs });
    if (!pending) return null;
    const found = { pr: pending.pr, step: stepTitle({ stage: pending.stage }), url: pending.repo ? `https://github.com/${pending.repo}/pull/${pending.pr}` : null, projectId: pending.projectId, stage: pending.stage };
    // What the card shows now, read from the card's own message, which the
    // registry's timestamp names (the thread's text is still not searched).
    const message = pending.cardTs ? (threadMessages ?? []).find((entry) => String(entry?.ts) === String(pending.cardTs)) : null;
    const state = message ? shownOn(message.blocks) : null;
    return state?.shown ? { ...found, shown: state.shown, sentBack: state.sentBack } : found;
  };
}
