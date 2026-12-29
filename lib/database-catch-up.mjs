// CD-033, for the phase watch (every 2 minutes): a project whose architecture
// chose Neon, whose UAT runs on Vercel, and whose plan was approved before the
// platform had a Neon key has no database, so its previews fail (live
// 2026-12-02: task-tracker-lite-1675, pull request #302). The watch creates
// the database once per project and records that in the thread, without
// waiting for the next approval.
import { CATCH_UP_STAGES, HOST_VERCEL, STORAGE_NEON, deploymentPlan } from "./deployment.mjs";
import { gateCardTarget } from "./gate-card-target.mjs";
import { parseFencedRecord } from "./gate-decision.mjs";
import { nextStepLine, pendingDecisionReader } from "./next-step.mjs";
import { trace } from "./trace.mjs";
import { postRecord } from "./thread-messages.mjs";
import { clientFor } from "./thread-target.mjs";

export const DATABASE_CATCH_UP_KIND = "factory-database-catch-up";

function fromApp(message) {
  return Boolean(message?.bot_id || message?.botId || message?.isBot || message?.isMe);
}

// The project of the newest build, test, or UAT card in the thread: its plan
// is approved, so its database should exist.
export function codeCardProject(messages) {
  for (const message of [...(messages ?? [])].reverse()) {
    if (!fromApp(message) || !Array.isArray(message?.blocks)) continue;
    const target = gateCardTarget({ blocks: message.blocks });
    if (target) return CATCH_UP_STAGES.has(target.stage) ? target : null;
  }
  return null;
}

// A failed attempt is recorded too, so the thread says it once per attempt;
// the watch tries again at its next run, up to CATCH_UP_ATTEMPTS times
// (live 2026-12-04: the first attempt failed and was recorded as done).
export const CATCH_UP_ATTEMPTS = 3;

// Owner, 2026-12-04: a notice from the phase watch is not an agent run, so
// it says so, and it ends with the person's next step like an agent turn
// (lib/next-step.mjs). Live: "The Neon database … is set up." left the owner
// asking whether something was still running and what to do.
export const NOTHING_RUNNING = "This is a background check, not an agent run: nothing is running now.";

export function catchUpRecord(projectId, line, { failed = false, next = null } = {}) {
  const what = line || `The Neon database for \`${projectId}\` is set up, and its connection settings are on the project's Vercel previews.`;
  const visible = failed ? what : `${what} The next preview deployment uses it. ${NOTHING_RUNNING}`;
  const record = ["```json", JSON.stringify({ schema: 1, kind: DATABASE_CATCH_UP_KIND, projectId, ...(failed ? { status: "failed" } : {}) }, null, 2), "```"].join("\n");
  const blocks = [{ type: "context", elements: [{ type: "mrkdwn", text: visible.slice(0, 2900) }] }];
  if (next) blocks.push({ type: "context", elements: [{ type: "mrkdwn", text: next }] });
  return { text: `${visible}${next ? `\n${next.replace(/\*/g, "")}` : ""}\n${record}`, blocks };
}

// vercelOnApproval says "was not set up" when it failed.
const saysFailed = (line) => /was not set up/.test(line);

function catchUpRecords(messages, projectId) {
  return (messages ?? [])
    .filter(fromApp)
    .map((message) => {
      const text = String(message?.text ?? "");
      const record = parseFencedRecord(text, DATABASE_CATCH_UP_KIND);
      // Records written before 2026-12-04 carry no status: their text says
      // whether the attempt failed.
      return record && !record.status && saysFailed(text) ? { ...record, status: "failed" } : record;
    })
    .filter((record) => record?.projectId === projectId);
}

// Done when one attempt succeeded, or when every allowed attempt failed.
export function caughtUp(messages, projectId) {
  const records = catchUpRecords(messages, projectId);
  return records.some((record) => record.status !== "failed") || records.length >= CATCH_UP_ATTEMPTS;
}

// catchUp: the Vercel host's approval step (lib/vercel-previews.mjs
// vercelOnApproval) called with catchUp: true. It finds or creates the Neon
// project and stores its variables on the Vercel project; it returns a line
// only when it created one or failed.
// pendingDecision: finds the thread's card still waiting for a decision
// (lib/next-step.mjs pendingDecisionReader); by default from createClient.
export function databaseCatcher({ createClient, readText, catchUp, ref = "main", pendingDecision = pendingDecisionReader(createClient) }) {
  return async ({ slack, channelId, threadTs, messages }) => {
    const target = codeCardProject(messages);
    if (!target || caughtUp(messages, target.projectId)) return null;
    const architecture = await readText(await clientFor(createClient, target), `projects/${target.projectId}/docs/architecture.md`, ref);
    const plan = deploymentPlan(architecture);
    if (plan?.uat?.host !== HOST_VERCEL || plan?.storage?.provider !== STORAGE_NEON) return null;
    const line = await catchUp({ decision: { stage: target.stage, projectId: target.projectId }, mergeCommit: ref, architecture, catchUp: true });
    const failed = typeof line === "string" && saysFailed(line);
    const attempt = catchUpRecords(messages, target.projectId).length + 1;
    const shown = failed
      ? line.replace(/ Nothing else is affected; the next approval tries again\.$/, attempt < CATCH_UP_ATTEMPTS ? ` Nothing else is affected. karant.ai tries again in a few minutes (attempt ${attempt} of ${CATCH_UP_ATTEMPTS}).` : ` Nothing else is affected. That was the last automatic attempt; the next approval in this project tries again.`)
      : line;
    const pending = typeof pendingDecision === "function" ? await pendingDecision(messages, { channelId, threadTs }).catch(() => null) : null;
    const next = nextStepLine({ pending });
    await postRecord(slack, { channelId, threadTs }, catchUpRecord(target.projectId, shown, { failed, next }));
    trace({ project: target.projectId, thread: threadTs, step: "database-catch-up", result: failed ? "failed" : line ? "posted" : "existed", attempt });
    return { status: "database-catch-up" };
  };
}
