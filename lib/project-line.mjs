// Plan #347 (owner, 2026-12-06): a project's message in the channel says
// where the project is and whose turn it is, so nobody has to open the
// thread to find out:
//
//   :file_folder: task-tracker-lite · ISO · started by @anak
//   Now: TOR · waiting for approval. Next to act: @anak.
//
// The second line follows the project's run status and its approvals
// (lib/thread-messages.mjs followProjectLine). This file only works out the
// words; it talks to no service.
import { stepTitle } from "./phases.mjs";

const mrkdwn = (text) => ({ type: "section", text: { type: "mrkdwn", text: String(text).slice(0, 2900) } });
const context = (text) => ({ type: "context", elements: [{ type: "mrkdwn", text: String(text).slice(0, 2900) }] });
const HEAD = /^:file_folder: \*([a-z0-9][a-z0-9-]*)\* · (.+?) · started by <@([UW][A-Z0-9]+)>/;

export const NO_STATE = "Everything about this project is in the thread under this message.";

// Once the project exists: its id and workflow, for the rest of its life,
// and under it where it is now. now, next: from lineWords; without them the
// line only points to the thread.
export function projectNamedLine({ starter, projectId, workflow, now = null, next = null }) {
  const state = now ? `*Now:* ${now} *Next to act:* ${next ?? "nobody."}` : NO_STATE;
  return {
    text: `Project ${projectId}, started by <@${starter}>.${now ? ` Now: ${now} Next to act: ${next ?? "nobody."}` : ""}`,
    blocks: [mrkdwn(`:file_folder: *${projectId}* · ${workflow} · started by <@${starter}>`), context(state)],
  };
}

// What a message of the app says about its project, when it is a project's
// first message in the channel: { projectId, workflow, starter, state }, or
// null for any other message. state: the words of its second line.
export function projectLineOf(message) {
  if (!message || !(message.bot_id || message.botId || message.isBot || message.isMe)) return null;
  const head = String(message.blocks?.[0]?.text?.text ?? "").match(HEAD);
  if (!head) return null;
  return { projectId: head[1], workflow: head[2], starter: head[3], state: String(message.blocks?.[1]?.elements?.[0]?.text ?? "") };
}

function people(ids) {
  const named = [...new Set((ids ?? []).filter((id) => typeof id === "string" && /^[UW][A-Z0-9]+$/.test(id)))];
  return named.length ? named.map((id) => `<@${id}>`).join(", ") : null;
}

// The words for one state of a project.
//   agent or stage  the step
//   state           "running" | "stalled" | "decision" | "waiting" | "failed"
//                   | "done" | "approved" | "complete" | "rejected" | "revision"
//   waitingFor      Slack ids of the people who have to act
// Returns { now, next }, or null for a state that changes nothing.
export function lineWords({ agent = null, stage = null, state, waitingFor = [] } = {}) {
  const step = stepTitle(agent ? { agent } : { stage });
  const who = people(waitingFor);
  switch (state) {
    case "running":
      return { now: `${step} · karant.ai is working.`, next: "nobody yet; the result is posted in the thread." };
    case "stalled":
      return { now: `${step} · the run may have stopped.`, next: "anyone on the project: press Check now in the thread." };
    case "decision":
      return { now: `${step} · waiting for approval.`, next: who ? `${who}.` : "nobody is allowed to approve this step yet; a PM allows someone in the thread." };
    case "waiting":
      return { now: `${step} · the agent asked a question.`, next: who ? `${who}.` : "whoever started this step, in the thread." };
    case "failed":
      return { now: `${step} · stopped with an error.`, next: "anyone on the project: reply \"continue\" in the thread." };
    case "done":
      return { now: `${step} · the agent replied in the thread.`, next: "whoever asked, in the thread." };
    case "approved":
      return { now: `${step} approved · the next step is starting.`, next: "nobody yet." };
    case "complete":
      return { now: `${step} approved · every step of this project is approved.`, next: "nobody." };
    case "rejected":
      return { now: `${step} rejected.`, next: "nobody; the project stops here unless it is started again." };
    case "revision":
      return { now: `${step} · sent back for revision; karant.ai is working.`, next: "nobody yet; the result is posted in the thread." };
    default:
      return null;
  }
}

// The project's message with a new state, or null when the message is not a
// project's or already says exactly this.
export function movedProjectLine(message, state) {
  const line = projectLineOf(message);
  const words = lineWords(state);
  if (!line || !words) return null;
  const next = projectNamedLine({ starter: line.starter, projectId: line.projectId, workflow: line.workflow, ...words });
  return next.blocks[1].elements[0].text === line.state ? null : next;
}
