// CD-036: which project, and which repository, a thread's newest gate card
// belongs to. Code that acts on a thread (the gate lock, the readiness
// watch, a re-sent revision, the next-step line) gets its GitHub client for
// this target, so it reads the pull request in the repository the card was
// made in: the platform's repository before the project had its own, the
// project's repository after.
import { gateCardTarget } from "./gate-card-target.mjs";
import { parseFencedRecord } from "./gate-decision.mjs";

const THREAD_PROJECT_KIND = "factory-thread-project";

function fromApp(message) {
  return Boolean(message?.bot_id || message?.botId || message?.isBot || message?.isMe);
}

// { projectId, repo } from the newest gate card, { projectId, repo: null }
// from the thread's project record when the cards carry no blocks here, or
// null for a thread that belongs to no project yet.
export function threadTarget(messages) {
  const list = [...(messages ?? [])].reverse();
  for (const message of list) {
    if (!fromApp(message) || !Array.isArray(message?.blocks)) continue;
    const target = gateCardTarget({ blocks: message.blocks });
    if (target?.projectId) return { projectId: target.projectId, repo: target.repo ?? null };
  }
  for (const message of list) {
    const record = parseFencedRecord(message?.text ?? message?.body ?? "", THREAD_PROJECT_KIND);
    if (typeof record?.projectId === "string" && record.projectId) return { projectId: record.projectId, repo: null };
  }
  return null;
}

// The client for a card, a decision, or a thread target.
export function clientFor(createClient, target) {
  return createClient(target ? { projectId: target.projectId ?? null, repo: target.repo ?? null } : null);
}
