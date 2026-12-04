// CD-032 (owner, 2026-12-02): while a step waits at its gate, the only
// accepted human actions are the card's Approve, Reject, and Request
// revision. An ordinary thread message reaches no agent and changes nothing;
// the sender is told privately how to use the card, and the message is logged
// as refused.
import { getPullRequestStatus, listIssueComments } from "./github.mjs";
import { parseDecisionComment } from "./gate-decision.mjs";

// A gate card's message text (renderGateCard): "<Step>: ready for your
// decision (pull request #N)".
const CARD_TEXT = /: ready for your decision \(pull request #(\d+)\)\s*$/;

function fromApp(message) {
  return Boolean(message?.bot_id || message?.botId || message?.isBot || message?.isMe);
}

// The pull request of the newest gate card in the thread, or null.
export function latestGateCard(messages) {
  for (const message of [...(messages ?? [])].reverse()) {
    if (!fromApp(message)) continue;
    const match = String(message?.text ?? "").match(CARD_TEXT);
    if (match) return { pr: Number(match[1]), ts: message?.ts ?? null };
  }
  return null;
}

// Whether that card's step is waiting for a decision: its pull request is
// open and no decision is recorded for its current commit.
export async function pendingGate(client, messages) {
  const card = latestGateCard(messages);
  if (!card) return null;
  let pull;
  try {
    pull = await getPullRequestStatus(client, card.pr);
  } catch (error) {
    // CD-036: a card made in the platform's repository before the project
    // moved names a pull request the project's repository does not have.
    if (client?.origin && error instanceof Error && /failed \(404\)/.test(error.message)) return null;
    throw error;
  }
  if (pull.state !== "open" || !pull.headSha) return null;
  const botLogin = client.identity?.botLogin ?? null;
  const decided = (await listIssueComments(client, card.pr)).some((comment) => {
    if (botLogin && comment.authorLogin !== botLogin) return false;
    const parsed = parseDecisionComment(comment.body);
    return parsed.ok && parsed.decision.pr === card.pr && parsed.decision.headSha === pull.headSha;
  });
  if (decided) return null;
  return { pr: card.pr, headSha: pull.headSha, cardTs: card.ts };
}

export function gateLockNotice(pending) {
  return [
    `This step is waiting for your decision on pull request #${pending.pr}, so this message was not passed to the agent and changed nothing.`,
    "Use the buttons on its card: Approve, Reject, or Request revision. Request revision and Reject open a field on the card for your instructions or reason.",
  ].join(" ");
}
