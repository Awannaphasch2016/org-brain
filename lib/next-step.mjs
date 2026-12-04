// Owner, 2026-12-04: every agent turn ends with what the person does next.
// Live 2026-12-03 (Task Tracker Lite 1675): the Tester's reply ended with
// "Either decide they can wait, or have the build fixed and tested again",
// and the status line said "Ready for you below" though no card came. The
// owner could not tell whether to wait, reply, or click something.
//
// The line is worked out by ISO Workflows from what the turn posted and from
// the thread, never left to the agent's wording.
import { ACTION_LABELS, actionsForStage } from "./gate-actions.mjs";
import { gateCardTarget } from "./gate-card-target.mjs";
import { pendingGate } from "./gate-lock.mjs";
import { stepTitle } from "./phases.mjs";
import { readinessFromBlocks } from "./readiness.mjs";

const DECIDE = "Approve, Reject, or Request revision";

function choices(stage) {
  const labels = actionsForStage(stage, "open").map((action) => ACTION_LABELS[action] ?? action);
  return labels.length > 1 ? `${labels.slice(0, -1).join(", ")}${labels.length > 2 ? "," : ""} or ${labels.at(-1)}` : labels[0] ?? "";
}

function decidableCard(cards) {
  for (const card of [...(cards ?? [])].reverse()) {
    const target = gateCardTarget(card);
    if (target && actionsForStage(target.stage, "open").length > 0) return { target, shown: readinessFromBlocks(card.blocks) };
  }
  return null;
}

function approveWhen(shown) {
  if (!shown || shown.state === "passed") return "";
  if (shown.state === "failed") return " Approve is not offered because a mandatory check failed; use one of the other buttons.";
  return " Approve appears on it once its checks pass; the other buttons work now.";
}

// The next step for the person, in one line, or null when the turn is still
// running or failed (those notices say what happens next themselves).
// pending: { pr, step, url } for a card earlier in the thread still waiting
// for a decision, or null.
export function nextStepLine({ cards = [], question = null, ended = true, failed = null, pending = null }) {
  if (failed || ended === false) return null;
  const card = decidableCard(cards);
  if (card) {
    const step = stepTitle({ stage: card.target.stage });
    return `*Next step for you:* decide on the ${step} card above (pull request #${card.target.pr}): ${choices(card.target.stage)}.${approveWhen(card.shown)}`;
  }
  if (question) return "*Next step for you:* answer the question above. The agent waits for your answer.";
  if (pending) {
    const link = pending.url ? `<${pending.url}|pull request #${pending.pr}>` : `pull request #${pending.pr}`;
    return `*Next step for you:* the ${pending.step ?? "step's"} card for ${link}, earlier in this thread, is waiting for your decision: ${DECIDE}. Nothing else is needed from you before that.`;
  }
  return "*Next step for you:* nothing is waiting for you. ISO Workflows posts here when something needs you. To give the agent an instruction, reply in this thread.";
}

export function nextStepMessage(line) {
  return { text: line.replace(/\*/g, ""), blocks: [{ type: "context", elements: [{ type: "mrkdwn", text: line }] }] };
}

// The thread's card still waiting for a decision, for nextStepLine.
// threadMessages: the thread as Slack holds it (app messages flagged).
export function pendingDecisionReader(createClient) {
  if (typeof createClient !== "function") return null;
  return async (threadMessages) => {
    if (!threadMessages?.length) return null;
    const client = await createClient();
    const pending = await pendingGate(client, threadMessages);
    if (!pending) return null;
    const card = threadMessages.find((message) => message?.ts && message.ts === pending.cardTs);
    const step = String(card?.text ?? "").match(/^(.+?): ready for your decision/)?.[1] ?? null;
    return { pr: pending.pr, step, url: `https://github.com/${client.owner}/${client.repo}/pull/${pending.pr}` };
  };
}
