import { createHmac, timingSafeEqual } from "node:crypto";
import { markVerifiedDecision, sealMergeAuthorization } from "./merge-auth.mjs";

export const DECISION_SCHEMA = 1;
export const DECISION_KIND = "factory-gate-decision";
export const PENDING_KIND = "factory-gate-pending";
export const REASON_PROMPT = "Reply in this thread with the reason or comments";

const SHA = /^[0-9a-f]{40}$/i;
const SLACK_USER = /^U[A-Z0-9]+$/;
// Owner, 2026-12-10 (org-brain-ui #38): a decision taken on Org Brain UI is
// signed by the Org Brain user, in their organisation: web:<orgId>:<userId>.
const WEB_DECIDER = /^web:([0-9a-f-]{36}):([0-9a-f-]{36})$/;
const SLACK_DECIDER = /^slack:[^:\s]+:(U[A-Z0-9]+)$/;
const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;
const UUID = /^[0-9a-f-]{36}$/;
export const UNSIGNED_DECISION = "decision record is unsigned and no longer counts; decide the gate again on karant.ai";

export function gateIdempotencyKey({ repo, pr, teamId, channel, messageTs, userId, action, headSha }) {
  return [repo, pr, teamId, channel, messageTs, userId, action, headSha].join(":");
}

export function decisionMac(decision, signingSecret) {
  const material = [
    String(decision.schema),
    decision.kind,
    decision.repo,
    String(decision.pr),
    decision.headSha,
    decision.baseSha ?? "",
    decision.action,
    decision.decidedBy,
    decision.projectId,
    decision.stage,
    // The event the decision is bound to: the Slack card message, or the web card.
    (decision.slack ?? decision.web).ts,
    (decision.slack ?? decision.web).requestTimestamp,
    decision.idempotencyKey,
    decision.reason ?? "",
    (decision.humanCommits ?? []).join(","),
    // Owner, 2026-12-13: a decision an AI agent took for the person also
    // signs which agent and which grant (absent from every other record, so
    // their signatures are unchanged).
    ...(decision.web?.agent ? [`agent:${decision.web.agent.id}:${decision.web.agent.grant}`] : []),
  ].join("\n");
  return createHmac("sha256", signingSecret).update(material).digest("hex");
}

export function buildDecision(input) {
  const decision = {
    schema: DECISION_SCHEMA,
    kind: DECISION_KIND,
    projectId: input.projectId,
    stage: input.stage,
    repo: input.repo,
    pr: input.pr,
    headSha: input.headSha,
    baseSha: input.baseSha ?? null,
    action: input.action,
    decidedBy: input.decidedBy,
    decidedAt: input.decidedAt,
    ...(input.web
      ? {
          // The person's Clerk session was checked by Org Brain (lib/web-identity.mjs),
          // or (agent-key) the key of an AI agent the person delegated this
          // decision to, with the grant it used (lib/agent-delegation.mjs).
          web: {
            ts: input.web.cardId,
            organization: input.web.orgId,
            tokenVerified: true,
            verification: input.web.agent ? "agent-key" : "clerk",
            requestTimestamp: input.web.requestTimestamp,
            ...(input.web.agent ? { agent: { id: input.web.agent.id, name: input.web.agent.name ?? null, grant: input.web.agent.grant } } : {}),
          },
        }
      : {
          slack: {
            channel: input.slack.channel,
            ts: input.slack.ts,
            permalink: input.slack.permalink ?? null,
            signatureVerified: true,
            verification: input.slack.verification,
            requestTimestamp: input.slack.requestTimestamp,
          },
        }),
    reason: input.reason ?? null,
    humanCommits: input.humanCommits ?? [],
    idempotencyKey: input.idempotencyKey,
  };
  if (input.signingSecret) {
    (decision.slack ?? decision.web).mac = decisionMac(decision, input.signingSecret);
  }
  return decision;
}

export function renderDecisionComment(decision, identityLabel) {
  return [
    "Factory gate decision. A comment counts only when its GitHub author is the gate identity and the signed Slack check inside the record passes.",
    identityLabel ? `GitHub identity: ${identityLabel}` : null,
    "",
    "<!-- factory-gate-decision v1 -->",
    "```json",
    JSON.stringify(decision, null, 2),
    "```",
    "",
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export function buildPending(input) {
  return {
    schema: DECISION_SCHEMA,
    kind: PENDING_KIND,
    projectId: input.projectId,
    stage: input.stage,
    repo: input.repo,
    pr: input.pr,
    headSha: input.headSha,
    action: input.action,
    requestedBy: input.requestedBy,
    idempotencyKey: input.idempotencyKey,
    slack: {
      channel: input.slack.channel,
      threadTs: input.slack.threadTs ?? null,
      messageTs: input.slack.messageTs,
    },
  };
}

export function renderPendingComment(pending, identityLabel) {
  return [
    REASON_PROMPT,
    identityLabel ? `GitHub identity: ${identityLabel}` : null,
    "",
    "<!-- factory-gate-pending v1 -->",
    "```json",
    JSON.stringify(pending, null, 2),
    "```",
    "",
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export function parseFencedRecord(body, kind) {
  if (typeof body !== "string" || !body.includes(`"kind"`)) return null;
  const fences = body.matchAll(/```json\s*([\s\S]*?)```/g);
  for (const fence of fences) {
    try {
      const parsed = JSON.parse(fence[1]);
      if (parsed && parsed.kind === kind) return parsed;
    } catch {
      continue;
    }
  }
  return null;
}

export function parseDecisionComment(body) {
  const parsed = parseFencedRecord(body, DECISION_KIND);
  if (!parsed) return { ok: false, reason: "decision record is missing" };
  if (parsed.schema !== DECISION_SCHEMA) return { ok: false, reason: "unknown schema" };
  if (typeof parsed.projectId !== "string" || !PROJECT_ID.test(parsed.projectId)) {
    return { ok: false, reason: "decision project is invalid" };
  }
  if (typeof parsed.repo !== "string" || !/^[^/\s]+\/[^/\s]+$/.test(parsed.repo)) {
    return { ok: false, reason: "decision repo is invalid" };
  }
  if (!Number.isInteger(parsed.pr) || parsed.pr < 1) return { ok: false, reason: "decision pull request is invalid" };
  if (typeof parsed.headSha !== "string" || !SHA.test(parsed.headSha)) {
    return { ok: false, reason: "decision head SHA is invalid" };
  }
  if (!["approve", "reject", "revise"].includes(parsed.action)) {
    return { ok: false, reason: "decision action is invalid" };
  }
  if (typeof parsed.decidedBy !== "string") return { ok: false, reason: "decision actor is invalid" };
  if (WEB_DECIDER.test(parsed.decidedBy)) {
    // A web decision: the session was verified and the record is bound to it.
    if (parsed.slack || !parsed.web || parsed.web.tokenVerified !== true || !["clerk", "agent-key"].includes(parsed.web.verification) || typeof parsed.web.mac !== "string") {
      return { ok: false, reason: "web session was not verified" };
    }
    // An agent's decision names the agent and its grant; a person's names neither.
    const agent = parsed.web.agent;
    const agentNamed = agent != null && UUID.test(String(agent.id ?? "")) && UUID.test(String(agent.grant ?? ""));
    if ((parsed.web.verification === "agent-key") !== agentNamed || (agent != null && !agentNamed)) return { ok: false, reason: "web session was not verified" };
    if (parsed.web.organization !== WEB_DECIDER.exec(parsed.decidedBy)[1]) return { ok: false, reason: "decision actor is invalid" };
  } else {
    if (!SLACK_DECIDER.test(parsed.decidedBy)) return { ok: false, reason: "decision actor is invalid" };
    if (parsed.web || !parsed.slack || parsed.slack.signatureVerified !== true) {
      return { ok: false, reason: "slack signature was not verified" };
    }
  }
  if (typeof parsed.idempotencyKey !== "string" || !parsed.idempotencyKey) {
    return { ok: false, reason: "decision idempotency key is missing" };
  }
  return { ok: true, decision: parsed };
}

export function slackUserIdFromDecidedBy(decidedBy) {
  const match = String(decidedBy).match(SLACK_DECIDER);
  return match?.[1] ?? null;
}

// The Org Brain user of a web decision, or null.
export function webUserIdFromDecidedBy(decidedBy) {
  return String(decidedBy).match(WEB_DECIDER)?.[2] ?? null;
}

function macMatches(decision, signingSecret) {
  const via = decision.slack ?? decision.web;
  if (!signingSecret || typeof via?.mac !== "string") return false;
  const expected = decisionMac(decision, signingSecret);
  const actual = via.mac;
  const expectedBytes = Buffer.from(expected);
  const actualBytes = Buffer.from(actual);
  return expectedBytes.length === actualBytes.length && timingSafeEqual(expectedBytes, actualBytes);
}

export function verifyGateDecision({
  comment,
  expectedAuthorLogin,
  repo,
  pullNumber,
  liveHeadSha,
  allowedUserIds,
  projectId,
  signingSecret,
  ciGreen = true,
  requireCi = true,
  expectedAction = "approve",
}) {
  if (!comment || comment.authorLogin !== expectedAuthorLogin) {
    return { ok: false, reason: "decision comment is not authored by the gate identity" };
  }
  const parsed = parseDecisionComment(comment.body);
  if (!parsed.ok) return parsed;
  const decision = parsed.decision;
  if (decision.repo !== repo) return { ok: false, reason: "wrong repo" };
  if (decision.pr !== pullNumber) return { ok: false, reason: "wrong pull request" };
  if (decision.headSha !== liveHeadSha) return { ok: false, reason: "head SHA moved after approval" };
  if (projectId && decision.projectId !== projectId) return { ok: false, reason: "wrong project" };
  if (decision.action !== expectedAction) {
    return {
      ok: false,
      reason: expectedAction === "approve" ? "decision is not an approval" : `decision is not ${expectedAction}`,
    };
  }
  const webUser = webUserIdFromDecidedBy(decision.decidedBy);
  if (webUser) {
    // A web decision: its decider must be one the platform lets approve here,
    // and the record must carry the gate's signature (always required).
    if (!Array.isArray(allowedUserIds) || !allowedUserIds.includes(decision.decidedBy)) return { ok: false, reason: "decider is not on the allowlist" };
    if (!macMatches(decision, signingSecret)) return { ok: false, reason: "decision is not bound to the verified web session" };
    if (requireCi && !ciGreen) return { ok: false, reason: "required CI is not green" };
    return { ok: true, decision, verified: markVerifiedDecision(decision), authorization: sealMergeAuthorization({ kind: "gate", repo, pr: pullNumber, headSha: liveHeadSha }) };
  }
  const userId = slackUserIdFromDecidedBy(decision.decidedBy);
  if (!userId || !SLACK_USER.test(userId) || !Array.isArray(allowedUserIds) || !allowedUserIds.includes(userId)) {
    return { ok: false, reason: "decider is not on the allowlist" };
  }
  const verification = decision.slack.verification;
  if (verification !== "hmac" && verification !== "eve-connect") {
    return { ok: false, reason: "slack signature was not verified" };
  }
  if (verification === "eve-connect" && !String(expectedAuthorLogin).endsWith("[bot]")) {
    return { ok: false, reason: "eve-connect decisions require the GitHub App bot" };
  }
  // W0-7: every decision record must carry the gate's signature, whatever
  // channel it came through. Authorship alone is not enough: any process that
  // posts comments as the same GitHub App could otherwise write a decision.
  // Records written before this rule without a signature are refused too; the
  // owner decides again on karant.ai, which writes a signed record.
  if (typeof decision.slack.mac !== "string") {
    return { ok: false, reason: UNSIGNED_DECISION };
  }
  if (!macMatches(decision, signingSecret)) return { ok: false, reason: "decision is not bound to the signed Slack event" };
  if (requireCi && !ciGreen) return { ok: false, reason: "required CI is not green" };
  return {
    ok: true,
    decision,
    verified: markVerifiedDecision(decision),
    authorization: sealMergeAuthorization({
      kind: "gate",
      repo,
      pr: pullNumber,
      headSha: liveHeadSha,
    }),
  };
}

// Only the required checks decide (owner's decision, 2026-11-30, "Option 2"):
// the platform's own Vercel preview and any other check on a project pull
// request do not block that project's gate.
function requiredNames({ requiredChecks, requiredCheckName }) {
  const names = Array.isArray(requiredChecks) && requiredChecks.length ? requiredChecks : [requiredCheckName ?? "check"];
  const clean = names.map((name) => (typeof name === "string" ? name.trim() : ""));
  return clean.every((name) => /^[A-Za-z0-9._-]{1,100}$/.test(name)) ? clean : null;
}

// Newer first by start time, then by GitHub's increasing run id.
function newerRun(left, right) {
  const time = (run) => {
    const started = Date.parse(run?.startedAt ?? run?.started_at ?? "");
    return Number.isFinite(started) ? started : 0;
  };
  if (time(left) !== time(right)) return time(left) > time(right);
  return Number(left?.id ?? 0) > Number(right?.id ?? 0);
}

// "success" (every required check passed), "failure" (one failed), or
// "pending" (one is still running, queued, or not reported yet).
export function ciState({ checkRuns, requiredChecks, requiredCheckName }) {
  const names = requiredNames({ requiredChecks, requiredCheckName });
  if (!names) return "failure";
  const runs = Array.isArray(checkRuns) ? checkRuns : [];
  let pending = false;
  for (const name of names) {
    // Only the newest run of a check counts. Live 2026-11-29 (#129): after a
    // reopen re-ran CI, GitHub still listed the old failed run on the commit.
    const own = runs.filter((run) => run.name === name);
    const latest = own.reduce((newest, run) => (!newest || newerRun(run, newest) ? run : newest), null);
    if (!latest || latest.status !== "completed") {
      pending = true;
      continue;
    }
    if (latest.conclusion !== "success") return "failure";
  }
  return pending ? "pending" : "success";
}

export function ciIsGreen(input) {
  return ciState(input) === "success";
}

// The checks a gate waits for: the platform's check on every pull request,
// and the project's own check and browser verification on a pull request that
// carries product code. Browser verification must pass on a build branch; on
// a test branch its failures are the report's defects (CD-034; lib/readiness.mjs
// adds the phase's others).
export function requiredChecksForBranch(headRef, platformCheck = "check") {
  const ref = String(headRef ?? "");
  const code = /^(?:impl|test)\/[a-z0-9][a-z0-9-]*\//.test(ref) && !ref.includes("/baseline/");
  if (!code) return [platformCheck];
  return ref.startsWith("impl/") ? [platformCheck, "project", "verify"] : [platformCheck, "project"];
}
