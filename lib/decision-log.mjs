// Every human decision is acknowledged in the thread and logged before the
// agent acts on it (CD-031, owner, 2026-12-02). A decision is an answer
// button, a reply in a project thread, or a gate decision. The log is one
// GitHub issue per project that the workflow creates and owns; each decision
// is a comment on it. The decider is recorded on every decision so that
// permission rules can be added later without changing this record.
import { parseFencedRecord } from "./gate-decision.mjs";

export const DECISION_KIND = "factory-decision";
export const DECISION_SOURCES = Object.freeze(["button", "reply", "gate", "refused"]);

const SLACK_USER = /^[UW][A-Z0-9]{6,}$/;
const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;
const QUESTION_MAX = 300;
const ANSWER_MAX = 500;

function oneLine(text, max) {
  const flat = String(text ?? "").replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

// The record of one decision. Throws when the decider is not a Slack user.
export function decisionRecord({ projectId = null, step = null, question = null, answer, userId, teamId = null, at = new Date(), source, ref = null, link = null }) {
  if (typeof userId !== "string" || !SLACK_USER.test(userId)) throw new Error("a decision needs the deciding person's Slack user id");
  if (!DECISION_SOURCES.includes(source)) throw new Error(`unknown decision source: ${source}`);
  const when = at instanceof Date ? at : new Date(at);
  if (Number.isNaN(when.getTime())) throw new Error("a decision needs a valid time");
  return {
    schema: 1,
    kind: DECISION_KIND,
    projectId: typeof projectId === "string" && PROJECT_ID.test(projectId) ? projectId : null,
    step: step ?? null,
    question: question ? oneLine(question, QUESTION_MAX) : null,
    answer: oneLine(answer, ANSWER_MAX),
    decidedBy: teamId ? `slack:${teamId}:${userId}` : `slack:${userId}`,
    userId,
    decidedAt: when.toISOString(),
    source,
    ref: ref ?? null,
    link: link ?? null,
  };
}

function minuteUtc(iso) {
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
}

// The line people read, in Slack mrkdwn.
export function decisionLine(record) {
  if (record.source === "refused") return `Not accepted while the step waits for a decision: message from <@${record.userId}> · ${minuteUtc(record.decidedAt)}`;
  const parts = [
    record.source === "reply" ? `Message from <@${record.userId}>` : `Answered by <@${record.userId}>`,
    minuteUtc(record.decidedAt),
  ];
  if (record.source !== "reply") parts.splice(0, 0, `*${record.answer}*`);
  const head = record.source === "reply" ? `${parts.join(" · ")}: "${oneLine(record.answer, 160)}"` : parts.join(" · ");
  return record.question ? `${head}\nQuestion: ${oneLine(record.question, 200)}` : head;
}

// The answered question card: the buttons are replaced by the decision, so it
// cannot be clicked twice and the thread shows what was decided.
export function answeredCard(record) {
  const blocks = [];
  if (record.question) blocks.push({ type: "section", text: { type: "mrkdwn", text: record.question } });
  blocks.push({
    type: "context",
    elements: [{ type: "mrkdwn", text: `Answered: *${record.answer}* · by <@${record.userId}> · ${minuteUtc(record.decidedAt)}` }],
  });
  // color null: the edit also clears the question card's colour bar and its buttons.
  return { text: `Answered: ${record.answer}`, blocks, color: null };
}

// The decision log issue of a project.
export function decisionLogMarker(projectId) {
  return `<!-- factory-decision-log project=${projectId} -->`;
}

export function decisionLogTitle(projectId) {
  return `Decision log: ${projectId}`;
}

export function renderDecisionComment(record) {
  const lines = [
    `**${record.source === "gate" ? "Gate decision" : record.source === "reply" ? "Message" : record.source === "refused" ? "Message not accepted (a gate was pending, CD-032)" : "Answer"}** by \`${record.decidedBy}\` at ${record.decidedAt}`,
    "",
  ];
  if (record.step) lines.push(`Step: ${record.step}`);
  if (record.question) lines.push(`Question: ${record.question}`);
  lines.push(`${record.source === "reply" ? "Message" : "Answer"}: ${record.answer}`);
  if (record.link) lines.push(`Record: ${record.link}`);
  lines.push("", `<!-- ${DECISION_KIND} v1 -->`, "```json", JSON.stringify(record, null, 2), "```", "");
  return lines.join("\n");
}

export function decisionsFromComments(comments) {
  const out = [];
  for (const comment of comments ?? []) {
    const record = parseFencedRecord(String(comment?.body ?? ""), DECISION_KIND);
    if (record?.kind === DECISION_KIND) out.push(record);
  }
  return out;
}

function api(client, path) {
  return `/repos/${client.owner}/${client.repo}${path}`;
}

// The thread remembers its project's log issue in a quiet record, so the log
// is found without GitHub's issue list (live 2026-12-02: during a GitHub
// outage the list lagged, and each decision created another log issue).
export const DECISION_LOG_KIND = "factory-decision-log";

export function decisionLogRecord(projectId, issue) {
  const visible = `Decision log for \`${projectId}\`: issue #${issue}.`;
  const record = ["```json", JSON.stringify({ schema: 1, kind: DECISION_LOG_KIND, projectId, issue }, null, 2), "```"].join("\n");
  return { text: `${visible}\n${record}`, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text: visible }] }] };
}

export function decisionLogFromMessages(messages, projectId) {
  for (const message of [...(messages ?? [])].reverse()) {
    const record = parseFencedRecord(String(message?.text ?? ""), DECISION_LOG_KIND);
    if (record?.projectId === projectId && Number.isInteger(record.issue)) return record.issue;
  }
  return null;
}

// Finds the project's decision log issue, or creates it once. knownIssue
// (from the thread) is checked first; the issue list is the fallback, and of
// several matching issues the oldest is the log.
export async function ensureDecisionLog(client, projectId, { knownIssue = null } = {}) {
  if (!PROJECT_ID.test(String(projectId ?? ""))) throw new Error(`invalid project id: ${projectId}`);
  const marker = decisionLogMarker(projectId);
  if (Number.isInteger(knownIssue)) {
    const known = await client.request("GET", api(client, `/issues/${knownIssue}`), { allowNotFound: true });
    if (known && !known.pull_request && String(known.body ?? "").includes(marker)) return { number: known.number, url: known.html_url, created: false };
  }
  const matches = [];
  for (let page = 1; page <= 10; page += 1) {
    const batch = await client.request("GET", api(client, `/issues?state=all&per_page=100&page=${page}`));
    if (!Array.isArray(batch) || batch.length === 0) break;
    matches.push(...batch.filter((issue) => !issue.pull_request && String(issue.body ?? "").includes(marker)));
    if (batch.length < 100) break;
  }
  if (matches.length > 0) {
    const oldest = matches.reduce((a, b) => (b.number < a.number ? b : a));
    return { number: oldest.number, url: oldest.html_url, created: false };
  }
  const created = await client.request("POST", api(client, "/issues"), {
    body: {
      title: decisionLogTitle(projectId),
      body: [
        `Every human decision for \`${projectId}\`: answers to agent questions, replies in the project's thread, and gate decisions, with who made each and when (CD-031).`,
        "",
        "karant.ai writes this log. Each comment is one decision.",
        "",
        marker,
      ].join("\n"),
    },
  });
  return { number: created.number, url: created.html_url, created: true };
}

// Adds one decision to the project's log. Returns the comment's link.
export async function logDecision(client, record, { knownIssue = null } = {}) {
  if (!record?.projectId) return null;
  const log = await ensureDecisionLog(client, record.projectId, { knownIssue });
  const comment = await client.request("POST", api(client, `/issues/${log.number}/comments`), {
    body: { body: renderDecisionComment(record) },
  });
  return { issue: log.number, url: comment?.html_url ?? log.url, created: log.created };
}

// For a decision made in a Slack thread: the project the thread is bound to
// and the text of the clicked question message, read from Slack.
export async function threadDecisionContext({ slack, channelId, threadTs, messageTs = null, projectIdFrom }) {
  const messages = [];
  let cursor;
  try {
    for (let page = 0; page < 5; page += 1) {
      const result = await slack.request("conversations.replies", { channel: channelId, ts: threadTs, limit: 200, ...(cursor ? { cursor } : {}) });
      if (!result?.ok) break;
      messages.push(...(result.messages ?? []));
      cursor = result.response_metadata?.next_cursor;
      if (!cursor) break;
    }
  } catch {
    // The decision is still acknowledged and logged without them.
  }
  const clicked = messageTs ? messages.find((message) => message?.ts === messageTs) : null;
  const projectId = typeof projectIdFrom === "function" ? projectIdFrom(messages) : null;
  return {
    projectId,
    question: clicked ? String(clicked.text ?? "") || null : null,
    logIssue: projectId ? decisionLogFromMessages(messages, projectId) : null,
  };
}

// A gate decision (Approve, Reject, Request revision), from the signed record
// the gate keeps on the pull request.
export function gateDecisionRecord(decision, { repo = null } = {}) {
  const by = String(decision?.decidedBy ?? "").match(/^slack:(?:([^:]+):)?([UW][A-Z0-9]+)$/);
  if (!by) return null;
  const pr = Number(decision?.pr);
  const action = String(decision?.action ?? "");
  const answer = decision?.reason ? `${action}: ${decision.reason}` : action;
  return decisionRecord({
    projectId: decision?.projectId ?? null,
    step: decision?.stage ?? null,
    question: Number.isInteger(pr) ? `Gate for pull request #${pr} at commit ${String(decision?.headSha ?? "").slice(0, 7)}` : "Gate",
    answer,
    userId: by[2],
    teamId: by[1] ?? null,
    at: decision?.decidedAt ?? new Date(),
    source: "gate",
    ref: decision?.idempotencyKey ?? null,
    link: repo && Number.isInteger(pr) ? `https://github.com/${repo}/pull/${pr}` : null,
  });
}
