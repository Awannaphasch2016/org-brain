// GET /web/waiting (first release, Step 2 "Waiting on you"; owner, 17 Dec 2026):
// everything that waits on the signed-in person, in every organization they
// belong to, longest-waiting first. Until now the web listed only open cards
// (GET /web/projects `waitingOnYou`), so a phase agent's question, such as
// office-plant-watering-tracker's acceptance question of 16 Dec, could be
// seen only on its project page.
//
// Four kinds:
//   approval      an open card on a step the person approves
//   question      a phase agent's question the run still waits on, in a
//                 project the person may answer (run.answer); with its due
//                 point (dueAt, ASK_DUE_MS after it was asked) and state:
//                 open, or expired once past due (W1-4, lib/obligations.mjs)
//   platform_agent_request  a platform agent's work parked until the owner
//                 answers (the agent bus), for platform owners only
//   spend_cap     W2-3: karant.ai's spend cap is reached and the owner is
//                 asked to decide (an open obligation of kind decision,
//                 lib/spend-reservation.mjs), for platform owners only
import { authorizer } from "./authorize.mjs";
import { NEEDS_OWNER_SQL, TEST_AGENT } from "./web-platform-agents.mjs";
import { STEP_KEYS, fail, webMessage } from "./web-api.mjs";
import { stepTitle } from "./phases.mjs";
import { askObligation, obligationView } from "./obligations.mjs";
import { SPEND_CAP_USD, spendCapKey } from "./spend-reservation.mjs";

// How far back a question is looked for. A question older than this that is
// still open is a project left alone, not something waiting on a person today.
export const QUESTION_WINDOW_DAYS = 30;

// The questions a run still waits on, from a project's messages in order
// (webMessage shape). The same rule as Org Brain UI's withAgentQuestions
// (src/services/http/web-mapping.ts, #111 and #159), so the Waiting page and
// the project page never disagree:
// - each reply answers the oldest question of its step still waiting;
// - a question is armed once the run's `waiting` status event follows it;
// - a later status event that is not `waiting` means the run moved past every
//   armed question, answered or not.
export function openQuestions(messages) {
  const waiting = new Map();
  const pending = new Map();
  const isReply = (m) => m.kind === "reply" || (m.kind === "text" && m.author?.kind === "user");
  messages.forEach((m, i) => {
    const step = m.step ?? "";
    if (m.kind === "question") {
      waiting.set(step, [...(waiting.get(step) ?? []), i]);
      pending.set(step, [...(pending.get(step) ?? []), i]);
    } else if (m.kind === "event") {
      const state = String(m.body ?? "").trim().toLowerCase();
      if (state === "waiting") pending.set(step, []);
      else if (state) {
        const armed = (waiting.get(step) ?? []).filter((q) => !(pending.get(step) ?? []).includes(q));
        waiting.set(step, (waiting.get(step) ?? []).filter((q) => !armed.includes(q)));
      }
    } else if (isReply(m)) {
      const q = waiting.get(step)?.shift();
      if (q !== undefined) pending.set(step, (pending.get(step) ?? []).filter((x) => x !== q));
    }
  });
  return [...waiting.values()].flat().sort((a, b) => a - b).map((i) => messages[i]);
}

// A question stays open only while its step is where the run is: once any
// later message belongs to another step, the run moved on and the question is
// left behind (org-brain-ui #177: TOR questions of 12 Dec listed while the
// run was at UAT; the web's #163 rule).
export function stillOnStep(messages, open) {
  return open.filter((question) => {
    const at = messages.indexOf(question);
    return !messages.slice(at + 1).some((m) => m.step && m.step !== question.step);
  });
}

const iso = (value) => new Date(value).toISOString();
const line = (text, limit = 160) => {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  return clean.length > limit ? `${clean.slice(0, limit - 1)}…` : clean;
};

// Whether a run record row counts when open questions are looked for: not a
// private one, and not an event that says something other than the run's status.
function tellsOfQuestions(row) {
  if (row.metadata?.event_type === "private") return false;
  const otherEvent = row.kind === "event" && row.structured?.type && row.structured.type !== "run_status";
  return !otherEvent;
}

// busSql: the agent bus read client (web-platform-agents busReader), or null.
export async function getWaiting(store, person, { busSql = null, since = null, now = new Date() } = {}) {
  const user = await store.userByIdentity(person.identity);
  if (!user) return fail(403, "permission", "No organization has invited you yet.", "not_invited");
  const authorize = authorizer(store);
  const from = since ?? new Date(now.getTime() - QUESTION_WINDOW_DAYS * 86_400_000).toISOString();
  const items = [];

  for (const org of await store.organizationsOfUser(user.id)) {
    const place = { kind: "web", orgId: org.id };
    const organization = { id: org.id, name: org.name };
    const may = async (action, projectKey) => (await authorize({ place, identity: person.identity, action, projectKey }).catch(() => ({ allowed: false }))).allowed === true;
    const readable = [];
    for (const project of await store.projectsOf(org.id)) if (await may("project.read", project.key)) readable.push(project);
    if (!readable.length) continue;

    const mine = new Set((await store.approvalStagesOf(user.id, readable.map((p) => p.id))).map((row) => `${row.project_id}:${row.phase}`));
    for (const card of await store.openCardsOf(readable.map((p) => p.key), { orgId: org.id })) {
      const project = readable.find((p) => p.key === card.project_key);
      if (!project || !mine.has(`${project.id}:${card.stage}`)) continue;
      items.push({
        id: `card:${card.id}`,
        kind: "approval",
        organization,
        project: { id: project.key, name: project.key },
        step: STEP_KEYS[card.stage] ?? card.stage,
        summary: `Decide on the ${stepTitle({ stage: card.stage })} card (pull request #${card.pr}).`,
        waitingSince: iso(card.posted_at),
        cardId: String(card.id),
      });
    }

    const answerable = [];
    for (const project of readable) if (await may("run.answer", project.key)) answerable.push(project);
    const rows = answerable.length ? await store.recentRunMessages(answerable.map((p) => p.key), { since: from, orgId: org.id }) : [];
    for (const project of answerable) {
      const messages = rows.filter((row) => row.project_key === project.key && tellsOfQuestions(row)).map((row) => ({ ...webMessage(row), agent: row.agent }));
      for (const m of stillOnStep(messages, openQuestions(messages))) {
        items.push({
          id: `question:${project.key}:${m.seq}`,
          kind: "question",
          organization,
          project: { id: project.key, name: project.key },
          step: m.step,
          summary: line(m.body),
          waitingSince: m.createdAt,
          question: { ...(m.question?.id ? { id: m.question.id } : {}), prompt: m.body, options: m.question?.options ?? [], askedBy: m.agent || m.author?.name || "karant.ai" },
          // W1-4: an ask is an obligation with a due point. Past it, the
          // question is shown as expired; it stays here, unanswered.
          ...(({ dueAt, state }) => ({ dueAt, state }))(askObligation({ createdAt: m.createdAt, step: m.step }, { now })),
        });
      }
    }
  }

  // The agent bus holds the platform agents' work; what waits on the owner
  // there is the platform owner's to see (as on the Report page).
  if (busSql && (await authorize({ identity: person.identity, action: "platform.read_report" }).catch(() => ({ allowed: false }))).allowed === true) {
    for (const row of await busSql.query(NEEDS_OWNER_SQL, [TEST_AGENT])) {
      items.push({
        id: `agent:${row.id}`,
        kind: "platform_agent_request",
        organization: null,
        project: null,
        step: null,
        summary: line(row.reason ? `${row.title}: ${String(row.reason).replace(/^parked:\s*/, "")}` : row.title),
        waitingSince: iso(row.since),
        platformAgent: row.agent,
        url: row.url ?? null,
      });
    }
  }

  // W2-3: the spend cap reached is the platform owner's to decide.
  if ((await authorize({ identity: person.identity, action: "platform.view_spend" }).catch(() => ({ allowed: false }))).allowed === true) {
    const org = await store.internalOrganization();
    const prefix = spendCapKey("");
    for (const row of org ? await store.obligationsOf({ orgId: org.id, state: "open" }) : []) {
      if (!String(row.key ?? "").startsWith(prefix)) continue;
      const o = obligationView(row);
      const spent = Number(o.subject?.spentUsd ?? 0);
      items.push({
        id: `obligation:${o.id}`,
        kind: "spend_cap",
        organization: { id: org.id, name: org.name },
        project: null,
        step: null,
        summary: `karant.ai's spend cap of $${SPEND_CAP_USD} for ${o.subject?.period ?? "this month"} is reached ($${spent.toFixed(2)} spent): runs are stopped until you decide.`,
        waitingSince: iso(row.created_at),
        dueAt: o.dueAt,
        state: o.state,
      });
    }
  }

  items.sort((a, b) => a.waitingSince.localeCompare(b.waitingSince) || a.id.localeCompare(b.id));
  return { status: 200, body: { items } };
}
