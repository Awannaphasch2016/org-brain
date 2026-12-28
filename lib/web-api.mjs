// Owner, 2026-12-10 (org-brain-ui #16): the web API Org Brain UI calls from
// its own server. Every request carries the person's Clerk session token;
// Org Brain checks it (lib/web-identity.mjs) and asks the same permission
// check as Slack (lib/authorize.mjs), with the organisation named by the web.
// The shapes follow org-brain-ui docs/frontend/web-api.md.
//
// This file holds the reads that come from the database alone: who I am,
// the projects with what waits on me, and a project's conversation. The
// project view, whose step states come from the project's register on
// GitHub, is the next step.
import { actedForView, recordActedFor } from "./acted-for.mjs";
import { channelRequestTrace } from "./request-trace.mjs";
import { AGENT_STAGE } from "./agent-stage.mjs";
import { STEP_KEYS } from "./phases.mjs";
import { recordOf } from "./control-records.mjs";
import { authorizer } from "./authorize.mjs";
import { isJobRole, JOB_ROLE_KEYS, jobRoleTitle } from "./job-roles.mjs";
import { GATE_ACTIONS } from "./permissions.mjs";
import { pickReplyFiles } from "./reply-files.mjs";
import { assessTorUpload } from "./project-setup.mjs";
import { memberSteps } from "./project-team.mjs";
import { acceptInvitation, CLERK, cleanEmail, inviteByLink, verifyClerkToken } from "./web-identity.mjs";
import { cardView, projectView } from "./web-project.mjs";
import { approvalsFor, putApprovals } from "./web-approvals.mjs";
import { summarizeDecisions } from "./gate-decision-audit.mjs";
import { DECISION_ACTIONS, decisionFeed } from "./web-decisions.mjs";
import { cardApprovals, independentReviewOf, newestCardOf, revisionNotDelivered } from "./web-card-facts.mjs";
import { ALLOCATION_RULE, allocate, appsByOrganization, billingDayOf, cachedCharges, fitReadings, sharedProjects, sharesByDay } from "./vercel-usage.mjs";

// The web's step keys for the ISO stages (lib/phases.mjs).
export { STEP_KEYS };
const JOB_ROLE_TITLES = Object.freeze({ pm: "PM", sa: "SA", ae: "AE", dev: "Dev" });

export const fail = (status, code, message, reason = null) => ({ status, body: { error: { code, message, ...(reason ? { reason } : {}) } } });
const ok = (body) => ({ status: 200, body });

const initials = (name) => String(name ?? "").split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("") || "?";

// The person behind a request: { issuer, sub, identity } or a failure.
//   settings: { issuer, keys, authorizedParties }
export function personOf(request, settings, { now = Date.now() } = {}) {
  const header = String(request?.headers?.get?.("authorization") ?? "");
  const token = header.match(/^Bearer\s+(.+)$/i)?.[1] ?? "";
  if (!token) return { failure: fail(401, "unauthenticated", "Sign in to use Org Brain.") };
  if (!settings?.issuer || !settings?.keys) return { failure: fail(503, "unavailable", "Sign-in is not set up on Org Brain yet (CLERK_ISSUER).") };
  try {
    const { sub } = verifyClerkToken(token, { issuer: settings.issuer, keys: settings.keys, authorizedParties: settings.authorizedParties ?? [], now });
    return { issuer: settings.issuer, sub, identity: { provider: CLERK, tenant: settings.issuer, externalId: sub } };
  } catch (error) {
    return { failure: fail(401, "unauthenticated", `Your session was not accepted: ${error instanceof Error ? error.message : "it failed"}. Sign in again.`) };
  }
}

async function userOf(store, person) {
  return store.userByIdentity(person.identity);
}

// GET /web/me?org=<id>
export async function getMe(store, person, { orgId = null } = {}) {
  const user = await userOf(store, person);
  if (!user) return fail(403, "permission", "You're signed in, but no organization has invited you yet. Ask an organization admin for an invitation link.", "not_invited");
  const organizations = await store.organizationsOfUser(user.id);
  if (!organizations.length) return fail(403, "permission", "You're signed in, but you're not a member of any organization. Ask an organization admin for an invitation link.", "not_invited");
  const active = organizations.find((org) => org.id === orgId) ?? organizations[0];
  const authorize = authorizer(store);
  const may = async (action) => (await authorize({ place: { kind: "web", orgId: active.id }, identity: person.identity, action })).allowed === true;
  const capabilities = [...((await may("project.create")) ? ["project.create"] : []), ...((await may("org.manage_members")) ? ["org.manage"] : [])];
  // A platform action needs no place: the Report page (lib/web-report.mjs) is for platform owners.
  if ((await authorize({ identity: person.identity, action: "platform.read_report" })).allowed === true) capabilities.push("report.read");
  // The owner's Spend page (org-brain-ui #142): a platform action, so no place.
  if ((await authorize({ identity: person.identity, action: "platform.view_spend" })).allowed === true) capabilities.push("spend.view");
  return ok({
    user: { id: user.id, name: user.display_name, email: user.email ?? "", initials: initials(user.display_name) },
    organizations: organizations.map((org) => ({ id: org.id, name: org.name, jobRole: JOB_ROLE_TITLES[org.job_role] ?? null })),
    activeOrganizationId: active.id,
    capabilities,
  });
}

// GET /web/projects?org=<id>
// status and currentStep come from the database: an open card means the
// project waits for a decision; otherwise its latest agent session's step.
// The full state (completed, rejected, recording) comes with the project view.
export async function getProjects(store, person, { orgId }) {
  const user = await userOf(store, person);
  if (!user) return fail(403, "permission", "No organization has invited you yet.", "not_invited");
  const authorize = authorizer(store);
  const place = { kind: "web", orgId };
  const member = await authorize({ place, identity: person.identity, action: "member" }).catch(() => ({ allowed: false }));
  if (member.allowed !== true && !(await store.membership(orgId, user.id))) return fail(403, "permission", "You're not a member of this organization.");
  const all = await store.projectsOf(orgId);
  const readable = [];
  for (const project of all) if ((await authorize({ place, identity: person.identity, action: "project.read", projectKey: project.key })).allowed === true) readable.push(project);
  const cards = await store.openCardsOf(readable.map((project) => project.key), { orgId });
  // Most recent activity first (org-brain-ui #36): the newest run record entry.
  const activity = new Map((await store.lastActivityOf(readable.map((project) => project.key), { orgId })).map((row) => [row.project_key, new Date(row.at).toISOString()]));
  const mine = new Set((await store.approvalStagesOf(user.id, readable.map((project) => project.id))).map((row) => `${row.project_id}:${row.phase}`));
  const projects = [];
  const waitingOnYou = [];
  for (const project of readable) {
    const open = cards.filter((card) => card.project_key === project.key);
    const session = open.length ? null : await store.latestAgentSession(project.key, { orgId });
    const stage = open.at(-1)?.stage ?? (session ? AGENT_STAGE[session.agent] : null) ?? "tor";
    const forMe = open.filter((card) => mine.has(`${project.id}:${card.stage}`));
    for (const card of forMe) waitingOnYou.push({ id: card.id, kind: "approval", projectId: project.key, projectName: project.key, step: STEP_KEYS[card.stage] ?? card.stage, summary: `Decide on the ${card.stage} card (pull request #${card.pr}).`, activityAt: new Date(card.posted_at).toISOString() });
    // Never null (org-brain-ui #102): a project with no activity yet was last
    // updated when it was made.
    const createdAt = new Date(project.created_at ?? Date.now()).toISOString();
    projects.push({ id: project.key, name: project.key, status: open.length ? "in_review" : "running", currentStep: STEP_KEYS[stage] ?? stage, pendingForMe: forMe.length, createdAt, updatedAt: activity.get(project.key) ?? createdAt });
  }
  projects.sort((a, b) => String(b.updatedAt ?? "").localeCompare(String(a.updatedAt ?? "")) || a.id.localeCompare(b.id));
  return ok({ projects, waitingOnYou });
}

// A private message in a web thread (lib/web-thread.mjs: a private note)
// is shown only to the person it was for (org-brain #449).
export const visibleTo = (orgId, userId) => (row) => row?.metadata?.event_type !== "private" || (Boolean(userId) && row.metadata.for === `web:${orgId}:${userId}`);

// One run record entry as the web's message (id: its seq, for Last-Event-ID).
export function webMessage(row) {
  return {
    id: String(row.seq),
    // The run record's order, which only increases: page with after=<seq>.
    seq: Number(row.seq),
    // A reply from the web carries its step and the person's name (org-brain-ui #104).
    step: STEP_KEYS[AGENT_STAGE[row.agent] ?? row.structured?.stage] ?? null,
    channel: row.channel,
    author: row.kind === "person" ? { kind: "user", ...(row.author_user_id ? { userId: row.author_user_id } : {}), name: row.structured?.name || row.author_ref || "Someone" } : { kind: "agent", name: row.agent || "karant.ai" },
    kind: row.kind === "person" ? "reply" : row.kind === "reply" ? "text" : row.kind,
    // A reply with files shows its own text, and the files apart (org-brain-ui #107).
    body: row.structured?.files?.length && typeof row.structured.text === "string" ? row.structured.text : row.body,
    ...(row.structured?.files?.length ? { files: row.structured.files.map((file) => ({ name: String(file.name), path: String(file.path) })) } : {}),
    createdAt: new Date(row.created_at).toISOString(),
    // id: the question's own id (a step-runner question's, org-brain #506).
    ...(row.kind === "question" ? { question: { ...(row.structured?.interactionId ? { id: String(row.structured.interactionId) } : {}), prompt: row.body, type: "single_choice", options: row.structured?.options ?? [] } } : {}),
    ...(row.kind === "card" ? { card: row.structured ?? null } : {}),
  };
}

// The display names of reply authors recorded as slack:<team>:<user> or
// web:<org>:<user>: { authorRef -> name }.
async function authorNames(store, rows) {
  const names = new Map();
  for (const ref of new Set(rows.map((row) => String(row.author_ref ?? "")))) {
    const slack = ref.match(/^slack:([^:]*):([A-Z0-9]+)$/);
    const web = ref.match(/^web:[0-9a-f-]{36}:([0-9a-f-]{36})$/);
    const user = slack ? await store.userByIdentity({ provider: "slack", tenant: slack[1], externalId: slack[2] }).catch(() => null) : null;
    const id = user?.id ?? web?.[1] ?? null;
    if (!id) continue;
    const name = user?.display_name ?? (await store.userNames([id]))[id];
    if (name) names.set(ref, name);
  }
  return names;
}

// The next entries this person may see, at least count of them unless the run
// record ends first. Messages private to someone else are read past, so they
// neither shorten a page nor make it look like the last one.
async function visibleMessages(store, projectKey, { after, count, orgId, userId }) {
  const visible = [];
  let from = after;
  for (;;) {
    const read = await store.runMessages(projectKey, { after: from, limit: count, orgId });
    visible.push(...read.filter(visibleTo(orgId, userId)));
    if (visible.length >= count || read.length < count) return visible;
    from = Number(read.at(-1).seq);
  }
}

// GET /web/projects/:id/messages?org=<id>&after=<seq>&limit=<n>
export async function getMessages(store, person, { orgId, projectKey, after = 0, limit = 50 }) {
  const decision = await authorizer(store)({ place: { kind: "web", orgId }, identity: person.identity, action: "project.read", projectKey });
  if (decision.allowed !== true) return fail(403, "permission", decision.reason ?? "You can't read this project.");
  const viewer = await userOf(store, person);
  const size = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const rows = await visibleMessages(store, projectKey, { after, count: size + 1, orgId, userId: viewer?.id });
  const page = rows.slice(0, size);
  // A reply recorded before replies carried a name shows the person's name,
  // not their raw id (org-brain-ui #111).
  const names = await authorNames(store, page.filter((row) => row.kind === "person" && !row.structured?.name));
  return ok({
    messages: page.map((row) => (names.has(row.author_ref) ? webMessage({ ...row, structured: { ...(row.structured ?? {}), name: names.get(row.author_ref) } }) : webMessage(row))),
    hasMore: rows.length > page.length,
  });
}

// GET /web/projects/:id?org=<id>
// readRegister(projectKey) -> { sha, register } (lib/web-project.mjs
// registerReader with the project's GitHub client). previews(projectKey,
// openCards) -> { stage: url } is optional: the preview of each open card's
// commit, as Slack links it on the card.
// verifiedBuilds(projectKey, buildCards) -> [{ url } | null], optional: the
// preview of each approved Build card (ISO-6), in the same order.
export async function getProject(store, person, { orgId, projectKey, readRegister, previews = null, verifiedBuilds = null }) {
  const decision = await authorizer(store)({ place: { kind: "web", orgId }, identity: person.identity, action: "project.read", projectKey });
  if (decision.allowed !== true) return fail(403, "permission", decision.reason ?? "You can't read this project.");
  const project = await store.projectByKey(orgId, projectKey);
  if (!project) return fail(404, "not_found", "There is no such project in this organization.");
  const user = await userOf(store, person);
  const [{ sha, register }, cards, session, approvers, blocked] = await Promise.all([
    readRegister(projectKey),
    store.gateCardsOf(projectKey, { orgId }),
    store.latestAgentSession(projectKey, { orgId }),
    store.phaseApproverNames(project.id),
    store.latestRunEvent(projectKey, "recording_blocked", { orgId }),
  ]);
  // Each approved Build card is a verified build (ISO-6, org-brain-ui #33).
  const buildCards = cards.filter((card) => card.stage === "implementation" && card.decision === "approved");
  const found = verifiedBuilds && buildCards.length ? await verifiedBuilds(projectKey, buildCards).catch(() => []) : [];
  const builds = buildCards.map((card, index) => ({ buildId: `build-${index + 1}`, url: found[index]?.url ?? null, verifiedAt: new Date(card.updated_at ?? card.posted_at).toISOString() })).filter((build) => build.url);
  const view = projectView({ project, register, sha, cards, session, approvers, userId: user?.id ?? null, previews: previews ? await previews(projectKey, cards.filter((card) => card.state === "open")).catch(() => ({})) : {}, builds });
  // A recording that failed after the step's newest decision blocks it (D11).
  if (blocked) {
    const step = view.steps.find((candidate) => candidate.stage === blocked.structured?.stage);
    const decided = cards.filter((card) => card.stage === step?.stage && card.state === "decided").at(-1);
    if (step?.state === "recording" && decided && new Date(blocked.created_at) >= new Date(decided.updated_at)) {
      step.state = "recording_blocked";
      step.blockedReason = blocked.body;
    }
  }
  // The latest run's state (D3, org-brain-ui #21), as its Slack status shows it.
  const run = await store.latestRunEvent(projectKey, "run_status", { orgId });
  view.run = run ? runView(run) : null;
  // A step the step runner does keeps no run status of its own (org-brain-ui
  // #107): a question or card after the last recorded status says where the
  // step is now, so an older failure is not shown as current.
  // A step-runner step can have no run status at all (nrct-ecert, 17 Dec
  // 2026: TOR asked its questions and the page said the step had not
  // started): its newest question or card then says where it is.
  if (!view.run) {
    const [question, card] = await Promise.all([store.latestRunMessageOfKind(projectKey, "question", { orgId }), store.latestRunMessageOfKind(projectKey, "card", { orgId })]);
    const newest = [question, card].filter(Boolean).sort((a, b) => Number(a.seq) - Number(b.seq)).at(-1);
    const step = newest ? STEP_KEYS[AGENT_STAGE[newest.agent] ?? newest.structured?.stage] ?? null : null;
    if (step) {
      const waitingCard = newest.kind === "card" && view.steps.some((entry) => entry.key === step && entry.state === "in_review");
      const approvedCard = newest.kind === "card" && view.steps.some((entry) => entry.key === step && ["approved", "recording"].includes(entry.state));
      view.run = { state: waitingCard ? "decision" : approvedCard ? "done" : "waiting", step, final: waitingCard || approvedCard, since: new Date(newest.created_at).toISOString(), canRetry: false, canCheck: false, sessionId: null, startedAt: null, progress: null, lastActivityAt: null, error: null, reason: null };
    }
  }
  if (run && view.run) {
    // Two one-row reads, not up to 200 full entries: this runs on every
    // live-update tick of every open project page (Neon quota, 17 Dec 2026).
    const [question, card] = await Promise.all([store.latestRunMessageOfKind(projectKey, "question", { orgId }), store.latestRunMessageOfKind(projectKey, "card", { orgId })]);
    const newest = [question, card].filter((row) => row && Number(row.seq) > Number(run.seq)).sort((a, b) => Number(a.seq) - Number(b.seq)).at(-1);
    if (newest) {
      const step = STEP_KEYS[AGENT_STAGE[newest.agent] ?? newest.structured?.stage] ?? view.run.step;
      const waitingCard = newest.kind === "card" && view.steps.some((entry) => entry.key === step && entry.state === "in_review");
      // A card that was approved ends the step's run (org-brain-ui #182: the
      // plant tracker's Closure was approved and the view still said waiting).
      const approvedCard = newest.kind === "card" && view.steps.some((entry) => entry.key === step && ["approved", "recording"].includes(entry.state));
      view.run = { ...view.run, state: waitingCard ? "decision" : approvedCard ? "done" : "waiting", step, final: waitingCard || approvedCard, since: new Date(newest.created_at).toISOString(), canRetry: false, canCheck: false, error: null, reason: null, progress: null, lastActivityAt: null };
    }
  }
  // A step whose agent is running or asking is active, even when its session
  // was not recorded (org-brain-ui #113: Project plan asked its questions
  // while the view still said "waiting").
  const runStep = view.run && !view.run.final ? view.steps.find((entry) => entry.key === view.run.step) : null;
  if (runStep?.state === "waiting") runStep.state = "active";
  // Settings → Approvals (org-brain-ui #84): who approves each step, each
  // step's rule, and whether this person may change them.
  const approvals = await approvalsFor(store, person, { orgId, projectKey }).catch(() => null);
  if (approvals) {
    const { canManage, ...shown } = approvals;
    Object.assign(view, shown);
  }
  // What this person may do on the project (org-brain-ui #86), checked as in
  // Slack: replying in the thread covers answering, Check now, Try again and
  // replies; reviewing is being an approver of a step; project.manage is
  // editing approvals (project.manage_access).
  const replies = (await authorizer(store)({ place: { kind: "web", orgId }, identity: person.identity, action: "thread.reply", projectKey })).allowed === true;
  const reviews = Boolean(user?.id && view.steps.some((step) => (step.approvers ?? []).some((approver) => approver.userId === user.id)));
  view.capabilities = [
    "project.view",
    "settings.view",
    ...(replies ? ["question.answer", "run.continue", "run.reply"] : []),
    ...(reviews ? ["stage.review"] : []),
    ...(approvals?.canManage ? ["project.manage"] : []),
  ];
  return ok(view);
}

// The run as the web shows it (org-brain-ui #21). sessionId, startedAt, progress,
// lastActivityAt, error and reason are null when the status did not record them.
function runView(run) {
  const recorded = run.structured ?? {};
  const live = recorded.state === "running" || recorded.state === "stalled";
  return {
    state: recorded.state ?? null,
    step: STEP_KEYS[AGENT_STAGE[recorded.agent] ?? recorded.stage] ?? null,
    final: Boolean(recorded.final),
    since: new Date(run.created_at).toISOString(),
    canRetry: recorded.state === "failed",
    canCheck: recorded.state === "stalled",
    sessionId: recorded.sessionId ?? null,
    startedAt: recorded.startedAt ?? null,
    progress: live && recorded.progress ? recorded.progress : null,
    lastActivityAt: live ? recorded.lastActivityAt ?? null : null,
    error: recorded.state === "failed" ? recorded.error ?? null : null,
    reason: recorded.state === "failed" ? recorded.reason ?? null : null,
  };
}

// PUT /web/projects/:id/approvals?org=<id> (org-brain-ui #84): saves who
// approves each step, then answers with the project as GET does. changed:
// the stages whose approvers changed, for the caller to redraw a waiting
// Slack card (the next press is checked against the new approvers anyway).
export async function saveApprovals(store, person, { orgId, projectKey, body, readRegister, previews = null }) {
  const user = await userOf(store, person);
  const current = await getProject(store, person, { orgId, projectKey, readRegister, previews });
  if (current.status !== 200) return { answer: current, changed: [] };
  const finished = ["completed", "rejected"].includes(current.body.status);
  const saved = await putApprovals(store, person, { orgId, projectKey, body, finished, actorUserId: user?.id ?? null });
  if (saved.answer) return saved;
  return { answer: saved.changed.length ? await getProject(store, person, { orgId, projectKey, readRegister, previews }) : current, changed: saved.changed };
}

// The card, when it is one of this project in the caller's organisation (W0-1).
// A project key is unique within an organisation only, so a card's key alone
// does not say whose it is: a card of another organisation's project with the
// same key is answered as missing, and one that cannot be told apart is refused.
async function cardOfOrganization(store, { orgId, projectKey, cardId }) {
  const missing = { answer: fail(404, "not_found", "There is no such card in this project.") };
  const card = await store.gateCardById(cardId);
  if (!card || card.project_key !== projectKey) return missing;
  const organizations = (await store.gateCardOrganizations(card.id)).map(String);
  if (!organizations.includes(String(orgId))) return missing;
  if (organizations.length !== 1) return { answer: fail(409, "conflict", "This project's key is also used by another organization, and this card cannot be told apart from theirs.") };
  return { card };
}

// POST /web/projects/:id/cards/:cardId/decision?org=<id>
// body: { action: approve | revise | reject | reject-draft, reason?, idempotencyKey }
// decide(input) -> { result, follow }: the gate's onWebDecision (lib/slack-gate.ts).
// The answer comes once the decision is recorded; follow is what the caller
// keeps running after it (waitUntil).
// requestTraceId (W3-3, lib/request-trace.mjs): this request's; a new one when
// the caller gives none.
export async function postDecision(store, person, { orgId, projectKey, cardId, body, decide, requestTraceId = channelRequestTrace("web") }) {
  const action = String(body?.action ?? "");
  if (!Object.hasOwn(GATE_ACTIONS, action)) return { answer: fail(400, "validation", "Choose Approve, Request revision, Reject or Reject draft.") };
  const reason = body?.reason == null ? null : String(body.reason).trim().slice(0, 2000);
  const idempotencyKey = String(body?.idempotencyKey ?? "").trim();
  if (!/^[A-Za-z0-9_-]{8,100}$/.test(idempotencyKey)) return { answer: fail(400, "validation", "Send an idempotencyKey (8 to 100 letters, digits, - or _), the same on a retry.") };
  const user = await userOf(store, person);
  if (!user) return { answer: fail(403, "permission", "No organization has invited you yet.", "not_invited") };
  const authorize = authorizer(store);
  const place = { kind: "web", orgId };
  const read = await authorize({ place, identity: person.identity, action: "project.read", projectKey });
  if (read.allowed !== true) return { answer: fail(403, "permission", read.reason ?? "You can't read this project.") };
  const found = await cardOfOrganization(store, { orgId, projectKey, cardId });
  if (found.answer) return { answer: found.answer };
  const { card } = found;
  // Slack's wording for a card that is no longer open (D8, org-brain-ui #26).
  const newest = async () => (await store.gateCardsOf(projectKey, { orgId })).filter((row) => row.stage === card.stage).at(-1)?.id ?? null;
  if (card.state !== "open") {
    return { answer: { status: 409, body: { error: { code: "conflict", reason: card.state === "replaced" ? "card_replaced" : "card_closed", message: "This card is no longer open: it was decided or replaced. Use the newest card.", newestCardId: await newest() } } } };
  }
  const allowed = await authorize({ place, identity: person.identity, action: GATE_ACTIONS[action], projectKey, phase: card.stage });
  if (allowed.allowed !== true) return { answer: fail(403, "permission", allowed.say ?? allowed.reason ?? "You can't decide this step.") };
  // The project's Slack workspace, where the card's thread is, and the
  // person's Slack account there, if they have one, to name them on it.
  const project = await store.projectByKey(orgId, projectKey);
  const teamId = (await store.placesOf(project?.org_id ?? orgId)).find((entry) => entry.kind === "slack")?.workspace_id ?? null;
  const slackUserId = teamId ? (await store.identitiesOf(user.id, { provider: "slack", tenant: teamId }))[0] ?? null : null;
  // Org brain #449: without a Slack account the work that follows runs for
  // the person as an Org Brain user (lib/phase-actor.mjs actorFromDecision).
  return decisionAnswer({ card, action, newest, decide: () => decide({ card, person: { orgId, userId: user.id, name: user.display_name, slackUserId }, action, reason, idempotencyKey, teamId, requestTraceId }) });
}

// The answer to a decision request, from the gate's result: the same for a
// person's decision and an agent's (lib/agent-api.mjs).
export async function decisionAnswer({ card, action, newest, decide }) {
  let outcome;
  try {
    outcome = await decide();
  } catch (error) {
    // CD-034: a refused approval (checks not passed, items open) leaves nothing behind.
    const message = error instanceof Error ? error.message : "The decision could not be recorded.";
    if (/not available|not ready|mandatory checks|open items?|approval refused|approval blocked|merge refused/i.test(message)) return { answer: { status: 409, body: { error: { code: "conflict", reason: "not_ready", message } } } };
    // W2-1: the step reached its send-back cap (lib/send-back.mjs).
    if (message.startsWith("send-back refused")) return { answer: { status: 409, body: { error: { code: "conflict", reason: "send_back_limit", message } } } };
    // W0-5: the record of who decided could not be written, so nothing took effect.
    if (/record of who decided could not be written/.test(message)) return { answer: { status: 503, body: { error: { code: "unavailable", reason: "audit_not_written", message: "The decision was not recorded: the record of who decided could not be saved, so nothing was changed. Try again in a minute." } } } };
    throw error;
  }
  const { result, follow } = outcome;
  const status = String(result.status ?? "");
  const said = String(result.reason ?? "");
  if (["approved", "rejected", "revise", "reject-draft"].includes(status)) return { answer: ok({ decision: action, status, cardId: card.id, replay: Boolean(result.replay) }), follow };
  if (status === "approval-recorded") return { answer: { status: 202, body: { decision: action, status, cardId: card.id, waitingFor: result.waiting ?? [] } }, follow };
  if (status === "replay") return { answer: ok({ decision: action, status, cardId: card.id, replay: true }) };
  if (status === "refused" || status === "needs-reason") return { answer: fail(400, "validation", said || "Say why: a reason is needed.") };
  if (status === "reask") return { answer: { status: 409, body: { error: { code: "conflict", reason: "card_replaced", message: "The pull request changed since this card was posted. A new card follows.", newestCardId: await newest() } } } };
  if (status === "merged-outside-gate" || /already recorded|later decision/.test(said)) {
    return { answer: { status: 409, body: { error: { code: "conflict", reason: "card_closed", message: "This card is no longer open: a decision is already recorded. Use the newest card.", newestCardId: await newest() } } } };
  }
  return { answer: fail(409, "conflict", `The decision was not recorded: ${said || status}.`) };
}

// GET /web/projects/:id/cards/:cardId?org=<id>
// readFacts(card) -> { repo, readiness, registerText }: the card's commit's
// mandatory checks and open-items register, read from GitHub. Only an open
// card is read; a closed one answers from the database alone.
// readComments(card) -> { comments, botLogin }, optional: the card's pull
// request comments, for its approvals so far and an undelivered revision
// (org-brain-ui #99).
export async function getCard(store, person, { orgId, projectKey, cardId, readFacts, readComments = null }) {
  const decision = await authorizer(store)({ place: { kind: "web", orgId }, identity: person.identity, action: "project.read", projectKey });
  if (decision.allowed !== true) return fail(403, "permission", decision.reason ?? "You can't read this project.");
  const found = await cardOfOrganization(store, { orgId, projectKey, cardId });
  if (found.answer) return found.answer;
  const { card } = found;
  const summary = await store.cardText(projectKey, card.stage, card.head_sha, { orgId });
  const facts = card.state === "open" ? await readFacts(card) : { repo: card.repo || null, readiness: null, registerText: null };
  const view = cardView({ card, repo: facts.repo ?? card.repo, summary, readiness: facts.readiness, registerText: facts.registerText, defectsText: facts.defectsText ?? null, documentText: facts.documentText ?? null });
  // What else Slack shows on this card (org-brain-ui #99).
  const project = await store.projectByKey(orgId, projectKey);
  const wantsComments = readComments && (card.state === "open" || card.decision === "revise");
  const { comments = [], botLogin = null } = wantsComments ? await readComments(card).catch(() => ({})) : {};
  if (card.state === "open" && project) {
    const approvers = await store.phaseApprovers({ projectId: project.id, phase: card.stage });
    view.approvals = cardApprovals(card, comments, botLogin, approvers);
  }
  const newest = newestCardOf(card, await store.gateCardsOf(projectKey, { orgId }));
  if (newest) view.newestCardId = newest;
  if (wantsComments && revisionNotDelivered(card, comments, botLogin)) view.revisionNotDelivered = true;
  const review = independentReviewOf(card, summary);
  if (review !== null) view.independentReview = review;
  return ok(view);
}

// POST /web/projects/:id/replies, /runs/check, /runs/retry (org-brain-ui #39)
// What the same message or press does in the project's Slack thread, in the
// name of the person's own Slack account there (agent work runs for a Slack
// user, lib/phase-actor.mjs). act(kind, at) -> { said, started, work,
// cardWaiting }: the Slack channel's webRuns. body (reply): { text, files:
// [{ name, text }] } with Slack's file rules (lib/reply-files.mjs).
// W1-3 (owner, 19 Dec 2026): Check now and Try again write their acted-for
// record (lib/acted-for.mjs) before anything is pressed: the person, acting
// for themselves on their own right, from the web. If it cannot be written,
// nothing is done (503). currentStep(projectKey), optional: the step the run
// is on, for the record. A reply that picks a phase agent's choice writes its
// record where the choice is found (the web channel's webRuns.reply).
export async function postRunAction(store, person, { orgId, projectKey, kind, body = null, act, currentStep = null }) {
  const user = await userOf(store, person);
  if (!user) return { answer: fail(403, "permission", "No organization has invited you yet.", "not_invited") };
  const allowed = await authorizer(store)({ place: { kind: "web", orgId }, identity: person.identity, action: "thread.reply", projectKey });
  if (allowed.allowed !== true) return { answer: fail(403, "permission", allowed.say ?? allowed.reason ?? "You can't act in this project.") };
  let text = "";
  let files = [];
  if (kind === "reply") {
    text = String(body?.text ?? "").trim();
    if (!text || text.length > 10_000) return { answer: fail(400, "validation", "Write a reply of up to 10,000 characters.") };
    const given = Array.isArray(body?.files) ? body.files : [];
    const picked = pickReplyFiles(given.map((file) => ({ name: String(file?.name ?? "file"), size: Buffer.byteLength(String(file?.text ?? ""), "utf8"), text: String(file?.text ?? "") })));
    if (picked.refused.length) return { answer: { status: 400, body: { error: { code: "validation", message: "Some files can't be read.", files: picked.refused } } } };
    files = picked.accepted.map((file) => ({ name: file.name, text: file.text }));
  }
  const thread = await store.projectThread(projectKey);
  if (!thread) return { answer: { status: 409, body: { error: { code: "conflict", reason: "no_thread", message: "This project has no Slack thread yet, so nothing can run from here." } } } };
  const project = await store.projectByKey(orgId, projectKey);
  if (kind === "check" || kind === "retry") {
    const action = `run.${kind}`;
    const step = typeof currentStep === "function" ? await currentStep(projectKey).catch(() => null) : null;
    try {
      await recordActedFor(store, {
        action,
        orgId,
        projectId: project?.id ?? null,
        projectKey,
        subject: { project: projectKey, ...(step ? { step } : {}) },
        actor: { kind: "person", userId: user.id },
        channel: "web",
        forWhom: user.id,
        authority: { kind: "own_right" },
        producedStep: step,
        execution: { by: "karant.ai", effect: recordOf(action).execution.effect, check: "the person's own permission (thread.reply)", guard: recordOf(action).execution.guard.name },
        outcome: "allowed",
      });
    } catch {
      return { answer: actedForNotWritten() };
    }
  }
  const teamId = thread.workspace_id || (await store.placesOf(project?.org_id ?? orgId)).find((entry) => entry.kind === "slack")?.workspace_id || null;
  // Org brain #449: the person's Slack id in the workspace, or their web id;
  // agent work runs for them either way.
  const slackUserId = teamId && !String(thread.channel_id).startsWith("web:") ? (await store.identitiesOf(user.id, { provider: "slack", tenant: teamId }))[0] ?? null : null;
  const report = await act(kind, { teamId: teamId ?? "", channelId: thread.channel_id, threadTs: thread.thread_ts, slackUserId: slackUserId ?? `web:${orgId}:${user.id}`, name: user.display_name, projectId: projectKey, text, files });
  const said = (report.said ?? []).join(" ").trim();
  if (report.cardWaiting) return { answer: { status: 409, body: { error: { code: "conflict", reason: "card_waiting", message: said || "A card is waiting for a decision. Use the card.", stage: report.cardWaiting.stage ?? null, pullRequest: report.cardWaiting.pr ?? null } } } };
  if (kind === "check") return { answer: ok({ checked: true, message: said || null }) };
  if (report.started) return { answer: { status: 202, body: { started: true } }, follow: report.work };
  return { answer: { status: 409, body: { error: { code: "conflict", reason: "not_started", message: said || "Nothing was started." } } } };
}

const actedForNotWritten = () => ({ status: 503, body: { error: { code: "unavailable", reason: "acted_for_not_written", message: "Nothing was done: the record of who acted could not be saved. Try again in a minute." } } });

// --- project setup on the web (org-brain-ui #40) ------------------------------
// Slack's setup, driven from the web (agents/specification/agent/channels/
// slack.ts webSetup): the same steps and rules, in a Slack thread of its own
// in the organisation's channel, in the name of the person's Slack account.

// The web's setup: its step, its starting input, its team with what each
// person may be allowed, and what still blocks Create.
export async function setupShape(store, row, answer) {
  const view = answer?.view ?? null;
  const people = view ? [...view.team.map((person) => ({ ...person, onTeam: true })), ...view.candidates.map((person) => ({ ...person, onTeam: false, stages: [] }))] : [];
  const names = await store.userNames(people.map((person) => person.userId));
  return {
    id: row.id,
    status: row.status,
    step: row.step,
    workflow: row.workflow ?? null,
    startedBy: { userId: row.started_by, name: (await store.userNames([row.started_by]))[row.started_by] ?? null },
    projectTitle: row.project_title || null,
    projectName: row.project_name || null,
    // The project Create made, once it exists (org-brain-ui #23).
    projectId: row.status === "done" ? row.project_name || null : null,
    input: row.web_input ? { source: row.web_input_source || "Org Brain UI", characters: row.web_input.length } : null,
    steps: view ? view.steps.map((step) => ({ stage: step.stage, title: step.title })) : [],
    team: people.filter((person) => person.onTeam).map((person) => ({ userId: person.userId, name: names[person.userId] ?? null, role: person.role, starter: Boolean(person.starter), steps: memberSteps(view, person).map((step) => ({ stage: step.stage, state: step.state })) })),
    candidates: people.filter((person) => !person.onTeam).map((person) => ({ userId: person.userId, name: names[person.userId] ?? null, role: person.role })),
    uncovered: view?.uncovered ?? [],
    blocker: answer?.blocker ?? null,
  };
}

async function setupActor(store, person, orgId) {
  const user = await userOf(store, person);
  if (!user) return { failure: fail(403, "permission", "No organization has invited you yet.", "not_invited") };
  const allowed = await authorizer(store)({ place: { kind: "web", orgId }, identity: person.identity, action: "project.create" });
  if (allowed.allowed !== true) return { failure: fail(403, "permission", allowed.say ?? "Only a member whose role includes starting a project can do this. Ask an organization admin.") };
  // Org brain #449: an organisation with a Slack channel sets its projects up
  // there, so its Slack people can take part; one without gets a web thread.
  // The person is named by their Slack id there, or by web id without one.
  const place = (await store.placesOf(orgId)).find((entry) => entry.kind === "slack" && entry.channel_id);
  const slackUserId = place ? (await store.identitiesOf(user.id, { provider: "slack", tenant: place.workspace_id }))[0] ?? null : null;
  const personId = slackUserId ?? `web:${orgId}:${user.id}`;
  return { user, at: place ? { teamId: place.workspace_id, channelId: place.channel_id, slackUserId: personId, orgId } : { teamId: "", channelId: "", slackUserId: personId, orgId } };
}

// kind: list | start | get | check | input | member | plan | create | cancel
// setup: the Slack channel's webSetup. Returns { answer, follow? }.
export async function setupAction(store, person, { orgId, setupId = null, kind, body = null, setup }) {
  const actor = await setupActor(store, person, orgId);
  if (actor.failure) return { answer: actor.failure };
  if (kind === "list") {
    const rows = await store.openSetupsOf(orgId);
    return { answer: ok({ setups: await Promise.all(rows.map((row) => setupShape(store, row, null))) }) };
  }
  if (kind === "start") {
    const started = await setup.start(actor.at);
    const row = await store.setupById(started.setupId);
    return { answer: { status: 201, body: { ...(await setupShape(store, row, await setup.view({ ...actor.at, channelId: row.channel_id }, row.thread_ts))), connections: started.connections, blockedConnections: started.blocked } } };
  }
  const row = await store.setupById(setupId);
  if (!row || row.org_id !== orgId) return { answer: fail(404, "not_found", "There is no such setup in this organization.") };
  const at = { ...actor.at, teamId: row.workspace_id, channelId: row.channel_id, orgId };
  const shaped = async (extra = {}) => ({ ...(await setupShape(store, await store.setupById(row.id), await setup.view(at, row.thread_ts))), ...extra });
  const closed = () => fail(409, "conflict", "This setup is closed: the project is being created, was created, or the setup was cancelled.");
  switch (kind) {
    case "get":
      return { answer: ok(await shaped()) };
    case "check": {
      const checked = await setup.check(at, row.thread_ts, row.id);
      return { answer: ok(await shaped({ connections: checked.connections, blockedConnections: checked.blocked })) };
    }
    case "input": {
      if (row.status !== "open") return { answer: closed() };
      if (row.step === "connections") return { answer: fail(409, "conflict", "Check the connections first.") };
      let text = String(body?.text ?? "").trim();
      let source = "text";
      if (body?.file) {
        const name = String(body.file.name ?? "");
        const mediaType = name.toLowerCase().endsWith(".md") ? "text/markdown" : name.toLowerCase().endsWith(".txt") ? "text/plain" : "";
        const assessed = assessTorUpload({ filename: name, mediaType, bytes: Buffer.from(String(body.file.text ?? ""), "utf8") });
        if (!assessed.ok) return { answer: fail(400, "validation", `The file can't be used: ${assessed.reason}. Send a .md or .txt file of at most 1 MB, or paste the text.`) };
        text = assessed.text;
        source = name;
      }
      if (!text) return { answer: fail(400, "validation", "Give the terms of reference: paste the text or send a .md or .txt file.") };
      if (Buffer.byteLength(text, "utf8") > 1_000_000) return { answer: fail(400, "validation", "The terms of reference are larger than 1 MB.") };
      await setup.input(at, row.thread_ts, { text, source });
      return { answer: ok(await shaped()) };
    }
    case "member": {
      if (row.status !== "open") return { answer: closed() };
      const view = (await setup.view(at, row.thread_ts))?.view;
      const target = view ? [...view.team, ...view.candidates].find((entry) => entry.userId === body?.userId) : null;
      if (!target) return { answer: fail(404, "not_found", "That person is not a member of this organization with a Slack account.") };
      if (target.userId === row.started_by && body?.stages === null) return { answer: fail(400, "validation", "The person who started the setup stays on its team.") };
      const stages = body?.stages === null ? null : Array.isArray(body?.stages) ? body.stages.map(String) : [];
      const refused = stages ? memberSteps(view, target, stages).filter((step) => stages.includes(step.stage) && step.state !== "allowed") : [];
      if (refused.length) return { answer: { status: 400, body: { error: { code: "validation", message: "Their role doesn't allow approving some of these steps.", steps: refused.map((step) => ({ stage: step.stage, state: step.state })) } } } };
      await setup.member(at, row.thread_ts, target.slackId, stages);
      return { answer: ok(await shaped()) };
    }
    case "plan": {
      if (row.status !== "open") return { answer: closed() };
      const planned = await setup.plan(at, row.thread_ts, body?.name ? String(body.name) : null);
      if (planned.blocker) return { answer: { status: 409, body: { error: { code: "conflict", reason: "setup_blocked", message: planned.blocker } } } };
      if (planned.problem) return { answer: fail(400, "validation", planned.problem) };
      return { answer: ok(await shaped({ plan: planned.plan })) };
    }
    case "create": {
      const name = String(body?.name ?? "").trim();
      if (!name) return { answer: fail(400, "validation", "Name the project to create (the name the plan showed).") };
      const made = await setup.create(at, row.thread_ts, name);
      if (made.blocker) return { answer: { status: 409, body: { error: { code: "conflict", reason: "setup_blocked", message: made.blocker } } } };
      if (made.problem) return { answer: fail(409, "conflict", made.problem) };
      if (made.taken) return { answer: { status: 409, body: { error: { code: "conflict", reason: "name_taken", message: `${name} is not free any more.`, plan: made.plan } } } };
      return { answer: { status: 202, body: { creating: true, setupId: row.id } }, follow: made.work };
    }
    case "cancel": {
      const cancelled = await setup.cancel(at, row.thread_ts);
      if (cancelled.problem) return { answer: fail(409, "conflict", cancelled.problem) };
      return { answer: ok(await shaped()) };
    }
    default:
      return { answer: fail(404, "not_found", "No such setup action.") };
  }
}

// --- invitations and sign-in links (org-brain-ui #36; org-brain #449, step 6) -

// POST /web/invitations/accept { token }: the signed-in person accepts a link.
// A personal link connects their sign-in to the Org Brain user it was made
// for; an open link makes them a member with its role.
export async function acceptInvite(store, person, { token, displayName = "", email = "" }) {
  if (!/^[A-Za-z0-9_-]{20,100}$/.test(String(token ?? ""))) return fail(400, "validation", "This link is not valid.");
  const accepted = await acceptInvitation(store, { token, issuer: person.issuer, sub: person.sub, displayName, email });
  return accepted.ok ? ok({ organizationId: accepted.orgId, userId: accepted.userId }) : fail(409, "conflict", accepted.reason, "invitation_closed");
}

async function mayManage(store, person, orgId) {
  const allowed = await authorizer(store)({ place: { kind: "web", orgId }, identity: person.identity, action: "org.manage_members" });
  return allowed.allowed === true ? { user: allowed.user } : { failure: fail(403, "permission", "Only an organization admin can do this.") };
}

// POST /web/orgs/:orgId/invitations { jobRole? }: an open link for someone new.
export async function createInviteLink(store, person, { orgId, jobRole = "", baseUrl }) {
  const may = await mayManage(store, person, orgId);
  if (may.failure) return may.failure;
  if (!baseUrl) return fail(503, "unavailable", "Org Brain UI's address is not set (ORG_BRAIN_UI_URL).");
  const role = String(jobRole ?? "").trim();
  if (role && !isJobRole(role.toLowerCase())) return fail(400, "validation", `"${role}" is not a role. The roles are: ${JOB_ROLE_KEYS.map(jobRoleTitle).join(", ")}.`);
  const { token, expiresAt } = await inviteByLink(store, { orgId, invitedBy: may.user?.id ?? null, jobRole: role });
  return { status: 201, body: { url: `${String(baseUrl).replace(/\/+$/, "")}/invite/${token}`, expiresAt: expiresAt.toISOString() } };
}

// POST /web/orgs/:orgId/sign-in-links: every Slack member without a web
// sign-in gets their personal link, privately in Slack. send(input): the
// Slack channel's sender (lib/sign-in-links.mjs sendSignInLinks).
export async function sendOrgSignInLinks(store, person, { orgId, send }) {
  const may = await mayManage(store, person, orgId);
  if (may.failure) return may.failure;
  const place = (await store.placesOf(orgId)).find((entry) => entry.kind === "slack");
  if (!place) return fail(409, "conflict", "This organization has no Slack workspace, so there is nobody to send links to.");
  const result = await send({ orgId, tenant: place.workspace_id, invitedBy: may.user?.id ?? null });
  return ok(result);
}

// --- the Members page (org-brain-ui #206) -----------------------------------
// The same changes Slack's Organization settings makes, for an organisation
// admin (org.manage_members). Every change names a member of this
// organisation: someone outside it is "not found", never touched. The last
// admin of an organisation stays one.

// What the audit trail calls each change (the names Slack's Organization settings writes).
const MEMBER_AUDIT = Object.freeze({ role: "member.role", admin: "member.admin", remove: "member.remove" });

const memberView = (row) => ({ userId: row.user_id, displayName: row.display_name, email: row.email ?? null, jobRole: row.job_role ?? null, admin: row.admin === true, webSignIn: row.web_sign_in === true, slackUserId: row.slack_id ?? null });

async function memberOf(store, orgId, userId) {
  if (!/^[0-9a-f-]{36}$/i.test(String(userId ?? ""))) return null;
  const membership = await store.membership(orgId, userId);
  return membership?.status === "active" ? membership : null;
}

// PUT /web/me { displayName?, email? }: a signed-in person sets their own
// name and email (the web sends them from the person's Clerk profile).
// Nobody sets anyone else's here.
export async function putMe(store, person, { body }) {
  const user = await userOf(store, person);
  if (!user) return fail(403, "permission", "You're signed in, but no organization has invited you yet.", "not_invited");
  const name = body?.displayName === undefined ? null : String(body.displayName ?? "").trim();
  const email = body?.email === undefined ? null : cleanEmail(body.email);
  if (name !== null && (name.length === 0 || name.length > 120)) return fail(400, "validation", "A name is 1 to 120 characters.");
  if (body?.email !== undefined && !email) return fail(400, "validation", "That is not an email address.");
  if (name === null && email === null) return fail(400, "validation", "Send displayName, email, or both.");
  await store.setProfile({ userId: user.id, displayName: name, email });
  const after = await store.userById(user.id);
  return ok({ userId: user.id, displayName: after?.display_name ?? name, email: after?.email ?? null });
}

// GET /web/orgs/:orgId/members
export async function getMembers(store, person, { orgId }) {
  const may = await mayManage(store, person, orgId);
  if (may.failure) return may.failure;
  return ok({ members: (await store.memberList(orgId)).map(memberView), jobRoles: JOB_ROLE_KEYS.map((key) => ({ key, title: jobRoleTitle(key) })) });
}

// PATCH /web/orgs/:orgId/members/:userId { jobRole?, admin? }
export async function patchMember(store, person, { orgId, userId, body }) {
  const may = await mayManage(store, person, orgId);
  if (may.failure) return may.failure;
  const jobRole = body?.jobRole;
  const admin = body?.admin;
  if (jobRole === undefined && admin === undefined) return fail(400, "validation", "Send jobRole, admin, or both.");
  if (jobRole !== undefined && !isJobRole(jobRole)) return fail(400, "validation", `"${jobRole}" is not a role. The roles are: ${JOB_ROLE_KEYS.map(jobRoleTitle).join(", ")}.`);
  if (admin !== undefined && typeof admin !== "boolean") return fail(400, "validation", "admin must be true or false.");
  if (!(await memberOf(store, orgId, userId))) return fail(404, "not_found", "That person is not a member of this organization.");
  const actorUserId = may.user?.id ?? null;
  const held = (await store.rolesOf(userId, { orgId })).organization.includes("org_admin");
  // Checked before anything changes, so a refused request changes nothing.
  if (admin === false && held && (await store.adminCount(orgId)) <= 1) return fail(409, "conflict", "This person is the only admin of the organization. Make someone else an admin first.", "last_admin");
  if (jobRole !== undefined) {
    const before = await store.jobRole(orgId, userId);
    if (before !== jobRole) {
      await store.setJobRole({ orgId, userId, role: jobRole });
      await store.audit({ orgId, actorUserId, action: MEMBER_AUDIT.role, target: userId, detail: `${before ?? "none"} -> ${jobRole}` });
    }
  }
  if (admin !== undefined && admin !== held) {
    if (admin) await store.assignRole({ userId, role: "org_admin", orgId });
    else {
      await store.removeRole({ userId, role: "org_admin", orgId });
      // Someone who was only an admin stays a member.
      await store.assignRole({ userId, role: "org_member", orgId });
    }
    await store.audit({ orgId, actorUserId, action: MEMBER_AUDIT.admin, target: userId, detail: admin ? "made admin" : "no longer admin" });
  }
  const row = (await store.memberList(orgId)).find((entry) => entry.user_id === userId);
  return ok({ member: memberView(row) });
}

// DELETE /web/orgs/:orgId/members/:userId: ends the membership.
export async function deleteMember(store, person, { orgId, userId }) {
  const may = await mayManage(store, person, orgId);
  if (may.failure) return may.failure;
  if (!(await memberOf(store, orgId, userId))) return fail(404, "not_found", "That person is not a member of this organization.");
  const roles = (await store.rolesOf(userId, { orgId })).organization;
  if (roles.includes("org_admin") && (await store.adminCount(orgId)) <= 1) return fail(409, "conflict", "This person is the only admin of the organization. Make someone else an admin first.", "last_admin");
  for (const role of roles) await store.removeRole({ userId, role, orgId });
  await store.revokeMember({ orgId, userId });
  await store.audit({ orgId, actorUserId: may.user?.id ?? null, action: MEMBER_AUDIT.remove, target: userId });
  return ok({ removed: userId });
}

// A since or until as given: its ISO time, null when left out, undefined when
// it is not a date.
const isoTime = (value) => (value == null || value === "" ? null : Number.isNaN(Date.parse(value)) ? undefined : new Date(value).toISOString());

// GET /web/orgs/:orgId/costs?since=&until=: the ISO workflow cost dashboard's
// figures for one organisation (store.costReport, issue #465): cost per run,
// step and person, and the statistics per architecture over complete runs.
// Only an organization admin sees it, since it shows each person's spend.
// since and until are ISO times; left out, the report covers everything.
export async function getCosts(store, person, { orgId, since = null, until = null, now = undefined }) {
  const may = await mayManage(store, person, orgId);
  if (may.failure) return may.failure;
  const from = isoTime(since);
  const to = isoTime(until);
  if (from === undefined || to === undefined) return fail(400, "validation", "since and until must be ISO dates, like 2026-12-01T00:00:00Z.");
  if (from && to && from >= to) return fail(400, "validation", "since must be before until.");
  const org = await store.organizationById(orgId);
  if (!org) return fail(404, "not_found", "There is no such organization.");
  const report = await store.costReport({ ...(from ? { since: from } : {}), ...(to ? { until: to } : {}), ...(now ? { now } : {}), organization: org.key });
  const camel = (row) => Object.fromEntries(Object.entries(row).map(([key, value]) => [key.replace(/_([a-z])/g, (_, c) => c.toUpperCase()), value instanceof Date ? value.toISOString() : value]));
  return ok({
    organization: { id: org.id, name: org.name },
    since: report.since, until: report.until, dataSince: report.dataSince,
    runs: report.runs.map(camel), steps: report.steps.map(camel), users: report.users.map(camel), architectures: report.architectures.map(camel),
    runsNotComplete: report.runsNotComplete, unattributed: report.unattributed.map(camel),
  });
}

// GET /web/orgs/:orgId/decisions/summary?since=&until=: how many gate
// decisions took effect in the period, made by a person or by a delegate agent
// for a person (lib/gate-decision-audit.mjs; org-brain-ui #138, the Report page).
// Only an organization admin sees it, as the cost report, since it counts each
// person's decisions. since and until are ISO times; left out, the last 30
// days. Counting started 2026-12-15: dataSince says when the first decision
// on record was written, so an earlier period reads as not recorded, not as
// none.
export async function getDecisionSummary(store, person, { orgId, since = null, until = null, now = new Date().toISOString() }) {
  const may = await mayManage(store, person, orgId);
  if (may.failure) return may.failure;
  const to = isoTime(until) ?? new Date(now).toISOString();
  const from = isoTime(since) ?? new Date(Date.parse(to) - 30 * 24 * 3600 * 1000).toISOString();
  if (isoTime(since) === undefined || isoTime(until) === undefined) return fail(400, "validation", "since and until must be ISO dates, like 2026-12-01T00:00:00Z.");
  if (from >= to) return fail(400, "validation", "since must be before until.");
  const org = await store.organizationById(orgId);
  if (!org) return fail(404, "not_found", "There is no such organization.");
  const rows = await store.gateDecisions({ orgId, since: from, until: to });
  const ids = [...new Set(rows.map((row) => row.actor_user_id).filter(Boolean))];
  const names = new Map();
  for (const id of ids) names.set(id, (await store.userById(id))?.display_name ?? null);
  const summary = summarizeDecisions(rows, { names });
  return ok({ organization: { id: org.id, name: org.name }, since: from, until: to, dataSince: DECISIONS_SINCE, ...summary });
}

// GET /web/orgs/:orgId/decisions?since=&until=: the Decisions page (first
// release, step 5; lib/web-decisions.mjs). Only an organization admin sees
// it, as the decision summary; left out, the last 30 days.
export async function getDecisions(store, person, { orgId, since = null, until = null, now = new Date().toISOString() }) {
  const may = await mayManage(store, person, orgId);
  if (may.failure) return may.failure;
  if (isoTime(since) === undefined || isoTime(until) === undefined) return fail(400, "validation", "since and until must be ISO dates, like 2026-12-01T00:00:00Z.");
  const to = isoTime(until) ?? new Date(now).toISOString();
  const from = isoTime(since) ?? new Date(Date.parse(to) - 30 * 24 * 3600 * 1000).toISOString();
  if (from >= to) return fail(400, "validation", "since must be before until.");
  const org = await store.organizationById(orgId);
  if (!org) return fail(404, "not_found", "There is no such organization.");
  const [rows, uses, later, agentRows, projectRows] = await Promise.all([
    store.auditOf({ orgId, actions: DECISION_ACTIONS, since: from, until: to }),
    store.auditOf({ orgId, actions: ["agent.decision"] }),
    store.auditOf({ orgId, actions: ["gate.decision"], since: to }),
    store.agentsOf(orgId),
    store.projectsOf(orgId),
  ]);
  const grants = (await Promise.all(agentRows.map((agent) => store.agentGrantsOf(agent.id)))).flat();
  const ids = [...new Set(rows.map((row) => row.actor_user_id).filter(Boolean))];
  const names = new Map();
  for (const id of ids) names.set(id, (await store.userById(id))?.display_name ?? null);
  const decisions = decisionFeed({
    rows,
    youId: may.user?.id ?? null,
    names,
    agents: new Map(agentRows.map((agent) => [String(agent.id), agent.name ?? null])),
    projects: new Map(projectRows.map((project) => [project.key, project.key])),
    grants,
    uses,
    later,
    now: new Date(now),
  });
  return ok({ organization: { id: org.id, name: org.name }, since: from, until: to, dataSince: DECISIONS_SINCE, decisions });
}

// GET /web/orgs/:orgId/acted-for-records?project=&before=&limit= (W1-3,
// owner 19 Dec 2026): the organisation's acted-for records, newest first
// (lib/acted-for.mjs). Only an organization admin sees them, as the Decisions
// page. project: one project's key. Paged: limit 1 to 200 (default 50);
// next is the cursor for the next page (before=<next>), null on the last.
// Records start with this change: earlier actions are on the Decisions page only.
export async function getActedForRecords(store, person, { orgId, projectKey = null, before = null, limit = null }) {
  const may = await mayManage(store, person, orgId);
  if (may.failure) return may.failure;
  const size = limit == null || limit === "" ? 50 : Number(limit);
  if (!Number.isInteger(size) || size < 1 || size > 200) return fail(400, "validation", "limit must be a whole number from 1 to 200.");
  const cursor = before == null || before === "" ? null : Number(before);
  if (cursor !== null && (!Number.isInteger(cursor) || cursor < 1)) return fail(400, "validation", "before must be the next value of an earlier page.");
  const org = await store.organizationById(orgId);
  if (!org) return fail(404, "not_found", "There is no such organization.");
  const key = projectKey == null || projectKey === "" ? null : String(projectKey);
  const rows = await store.actedForOf({ orgId, projectKey: key, before: cursor, limit: size + 1 });
  const page = rows.slice(0, size);
  return ok({ organization: { id: org.id, name: org.name }, project: key, records: page.map(actedForView), next: rows.length > size ? Number(page.at(-1).seq) : null });
}

// When gate decisions started to be written with who made them.
export const DECISIONS_SINCE = "2026-12-15T00:00:00.000Z";

// GET /web/orgs/:orgId/infra-costs?since=&until=: the organisation's share of
// the Vercel bill (issue #484), for the infrastructure tab of /costs. Only an
// organization admin sees it, as the cost report. since and until are ISO
// times; left out, the window is Vercel's current billing period. Each call
// keeps a reading of the open billing day (at most one every five minutes),
// so the tab can draw the day's trend. readVercel({ now }): Vercel's usage
// charges, { charges, period } (lib/vercel-usage.mjs cachedCharges); null
// when no token is set. shared: the platform's Vercel projects.
export async function getInfraCosts(store, person, { orgId, since = null, until = null, now = new Date().toISOString(), readVercel = null, shared = sharedProjects() }) {
  const may = await mayManage(store, person, orgId);
  if (may.failure) return may.failure;
  const from = isoTime(since);
  const to = isoTime(until);
  if (from === undefined || to === undefined) return fail(400, "validation", "since and until must be ISO dates, like 2026-12-05T08:00:00Z.");
  if (from && to && from >= to) return fail(400, "validation", "since must be before until.");
  const org = await store.organizationById(orgId);
  if (!org) return fail(404, "not_found", "There is no such organization.");
  if (!readVercel) return fail(503, "unavailable", "Vercel's bill can't be read: no Vercel token is set.");
  let usage;
  try {
    usage = await readVercel({ now });
  } catch {
    return fail(503, "unavailable", "Vercel's bill can't be read right now.");
  }
  const periodStart = from ?? usage.period?.start ?? billingDayOf(now);
  const periodEnd = to ?? usage.period?.end ?? new Date(Date.parse(now) + 24 * 3600e3).toISOString();
  const charges = usage.charges.filter((row) => row.day >= periodStart && row.day < periodEnd);
  const projects = await store.projectOrganizations();
  const appsOf = appsByOrganization(projects);
  const apps = appsOf.get(org.key) ?? new Set();
  const known = new Set([...appsOf.values()].flatMap((set) => [...set]));
  const shares = sharesByDay(await store.workByBillingDay({ since: periodStart, until: periodEnd }));
  const part = allocate({ charges, organization: org.key, apps, shares, shared });
  // The open billing day: keep a reading of it, then draw this organisation's
  // running total at each reading of that day.
  const openDay = billingDayOf(now);
  const relevant = (row) => shared.includes(row.project) || known.has(row.project);
  if (openDay >= periodStart && openDay < periodEnd) {
    await store.recordVercelReading({ at: now, billingDay: openDay, charges: usage.charges.filter((row) => row.day === openDay && relevant(row)) });
  }
  const before = part.days.filter((day) => day.day < openDay).reduce((sum, day) => sum + day.usd, 0);
  const readings = (await store.vercelReadings({ since: openDay }))
    .filter((reading) => reading.billingDay === openDay && openDay >= periodStart && openDay < periodEnd)
    .map((reading) => ({ at: reading.at, usd: Math.round((before + allocate({ charges: reading.charges, organization: org.key, apps, shares, shared }).totalUsd) * 1e4) / 1e4 }));
  const strays = new Set(usage.charges.filter((row) => row.project.startsWith("iso-") && !known.has(row.project)).map((row) => row.project));
  return ok({
    organization: { id: org.id, name: org.name },
    periodStart, periodEnd, asOf: now,
    basis: "allocated",
    rule: ALLOCATION_RULE,
    ...part,
    readings,
    fit: fitReadings(readings),
    unattributed: { vercelProjects: strays.size },
  });
}

// The Vercel reader the web channel hands getInfraCosts, or null without a
// token. The token stays server-side.
export function vercelUsageReader(env = process.env, fetchImpl = fetch) {
  const token = String(env.FACTORY_VERCEL_TOKEN ?? "").trim();
  if (!token) return null;
  const teamId = String(env.FACTORY_VERCEL_TEAM_ID ?? "").trim() || null;
  return ({ now }) => cachedCharges({ token, teamId, now: Date.parse(now), fetchImpl });
}
