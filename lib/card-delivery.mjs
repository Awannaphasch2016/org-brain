// L-111 (owner, 2026-12-06): a gate card is checked against Slack's limits
// before it is sent, Slack's answer is read, a temporary failure gets one more
// attempt, and a failure that stays is said in the thread with a button that
// reports it to the developers.
//
// Live 2026-12-06 (Task Tracker Lite 1675, pull request #339): one section of
// the UAT card was 4,076 characters. Slack allows 3,000 and refused the whole
// message; nothing read the answer, so the thread said "decide on the card
// above" and no card was there.
//
// Two attempts in all. When the first fails for a reason another attempt can
// fix, the thread says so and the phase watch (every 2 minutes) makes the
// second. The card waiting for that attempt is kept on the pull request, so
// the watch sends exactly what was built.
import { gateCardTarget } from "./gate-card-target.mjs";
import { CARD_EVENT, cardMetadata, cardRegistry } from "./gate-cards.mjs";
import { commentOnPullRequest, getPullRequestStatus, listIssueComments } from "./github.mjs";
import { parseFencedRecord } from "./gate-decision.mjs";
import { publishWaiting } from "./agent-bus-notify.mjs";
import { nextStepLine, nextStepMessage } from "./next-step.mjs";
import { annotateGateCards } from "./open-items.mjs";
import { PHASES, stepTitle } from "./phases.mjs";
import { renderGateCard, stageDocumentPath } from "./slack-gate.mjs";
import { postRecord, reviseRecord } from "./thread-messages.mjs";
import { clientFor } from "./thread-target.mjs";

export const CARD_ATTEMPTS = 2;

// Slack's limits for the parts a card uses, from Slack's own type definitions
// (@slack/types 3.3.1). The number of blocks in one message is Slack's
// documented 50.
export const SLACK_LIMITS = Object.freeze({
  blocks: 50,
  headerText: 150,
  sectionText: 3000,
  fieldText: 2000,
  fields: 10,
  contextElements: 10,
  contextText: 3000,
  actionElements: 25,
  buttonText: 75,
  buttonValue: 2000,
  buttonUrl: 3000,
  blockId: 255,
  inputLabel: 2000,
});

const SHORTENED = "_Shortened to fit Slack. The rest is in the pull request._";

function size(value) {
  return String(value ?? "").length;
}

// Every part of the card that is over one of Slack's limits.
// -> [{ block, type, part, size, limit, fixable }]
export function cardProblems(card) {
  const problems = [];
  const blocks = card?.blocks ?? [];
  const add = (block, type, part, found, limit, fixable = false) => {
    if (found > limit) problems.push({ block, type, part, size: found, limit, fixable });
  };
  add(-1, "message", "blocks", blocks.length, SLACK_LIMITS.blocks);
  blocks.forEach((block, index) => {
    const type = String(block?.type ?? "");
    add(index, type, "block_id", size(block?.block_id), SLACK_LIMITS.blockId);
    if (type === "header") add(index, type, "text", size(block?.text?.text), SLACK_LIMITS.headerText, true);
    if (type === "section") {
      add(index, type, "text", size(block?.text?.text), SLACK_LIMITS.sectionText, true);
      add(index, type, "fields", (block?.fields ?? []).length, SLACK_LIMITS.fields);
      (block?.fields ?? []).forEach((field) => add(index, type, "field", size(field?.text), SLACK_LIMITS.fieldText));
    }
    if (type === "context") {
      add(index, type, "elements", (block?.elements ?? []).length, SLACK_LIMITS.contextElements);
      (block?.elements ?? []).forEach((element) => add(index, type, "text", size(element?.text), SLACK_LIMITS.contextText, true));
    }
    if (type === "actions") {
      add(index, type, "elements", (block?.elements ?? []).length, SLACK_LIMITS.actionElements);
      for (const element of block?.elements ?? []) {
        add(index, type, "button text", size(element?.text?.text), SLACK_LIMITS.buttonText);
        add(index, type, "button value", size(element?.value), SLACK_LIMITS.buttonValue);
        add(index, type, "button url", size(element?.url), SLACK_LIMITS.buttonUrl);
      }
    }
    if (type === "input") add(index, type, "label", size(block?.label?.text), SLACK_LIMITS.inputLabel);
  });
  return problems;
}

// Text cut at a line end so it fits, with a line saying it was shortened.
function shortened(text, limit) {
  const room = limit - SHORTENED.length - 1;
  const cut = String(text).slice(0, room);
  const end = cut.lastIndexOf("\n");
  return `${end > room / 2 ? cut.slice(0, end) : cut.trimEnd()}\n${SHORTENED}`;
}

// The card with every over-long text shortened. A problem that shortening
// cannot fix (too many buttons, a button's value) is left for the caller.
// -> { ok, card, problems, shortened }
export function fitCard(card) {
  const before = cardProblems(card);
  if (before.length === 0) return { ok: true, card, problems: [], shortened: [] };
  const blocks = (card?.blocks ?? []).map((block) => {
    const type = String(block?.type ?? "");
    if (type === "header" && size(block?.text?.text) > SLACK_LIMITS.headerText) {
      return { ...block, text: { ...block.text, text: `${String(block.text.text).slice(0, SLACK_LIMITS.headerText - 1)}…` } };
    }
    if (type === "section" && size(block?.text?.text) > SLACK_LIMITS.sectionText) {
      return { ...block, text: { ...block.text, text: shortened(block.text.text, SLACK_LIMITS.sectionText) } };
    }
    if (type === "context" && (block?.elements ?? []).some((element) => size(element?.text) > SLACK_LIMITS.contextText)) {
      return { ...block, elements: block.elements.map((element) => (size(element?.text) > SLACK_LIMITS.contextText ? { ...element, text: shortened(element.text, SLACK_LIMITS.contextText) } : element)) };
    }
    return block;
  });
  const fitted = { ...card, blocks };
  const problems = cardProblems(fitted);
  return { ok: problems.length === 0, card: fitted, problems, shortened: before.filter((problem) => problem.fixable) };
}

function problemWords(problems) {
  return problems.slice(0, 5).map((problem) => `block ${problem.block + 1} (${problem.type}) ${problem.part}: ${problem.size} of ${problem.limit}`).join("; ");
}

// Slack's error codes for a posted message, by what can be done about them.
// Another attempt can fix the first group; nothing but a change to the message
// fixes the second; a person has to fix the channel or the app for the third.
const TEMPORARY = new Set(["ratelimited", "rate_limited", "internal_error", "fatal_error", "service_unavailable", "request_timeout"]);
const ACCESS = new Set(["channel_not_found", "not_in_channel", "is_archived", "not_authed", "invalid_auth", "account_inactive", "token_revoked", "token_expired", "missing_scope", "no_permission", "restricted_action"]);
const FORMAT = new Set(["msg_too_long", "no_text", "too_many_attachments", "invalid_blocks", "invalid_blocks_format", "invalid_arg_name", "invalid_array_arg", "invalid_charset", "invalid_form_data", "invalid_post_type", "missing_post_type", "invalid_arguments"]);

function detailOf(result) {
  const messages = result?.response_metadata?.messages;
  return Array.isArray(messages) && messages.length ? messages.map((entry) => String(entry)).join(" ").slice(0, 500) : null;
}

function retryAfterOf(result) {
  const seconds = Number(result?.retry_after ?? result?.retryAfter ?? result?.response_metadata?.retry_after ?? result?.response_metadata?.retryAfter);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

// What became of one send. result: Slack's answer; error: what was thrown
// when there was no answer.
// -> { kind: "delivered" | "temporary" | "format" | "access" | "unknown", code, detail, retryAfter, ts }
export function sendOutcome({ result = null, error = null } = {}) {
  if (error) return { kind: "temporary", code: "no_reply", detail: String(error instanceof Error ? error.message : error).slice(0, 300), retryAfter: null, ts: null };
  // Only an answer that says "not ok" is a refusal. A sender that hands
  // back nothing has sent the message and kept the answer to itself.
  if (!result || typeof result !== "object" || result.ok !== false) return { kind: "delivered", code: null, detail: null, retryAfter: null, ts: result?.ts ?? result?.message?.ts ?? null, channel: result?.channel ?? null, metadata: result?.message?.metadata?.event_type ?? null };
  const code = String(result.error ?? "unknown_error");
  const kind = TEMPORARY.has(code) ? "temporary" : ACCESS.has(code) ? "access" : FORMAT.has(code) || code.startsWith("invalid_") ? "format" : "unknown";
  return { kind, code, detail: detailOf(result), retryAfter: retryAfterOf(result), ts: null };
}

// The outcome in words a reviewer can read.
export function reasonWords(outcome) {
  if (outcome?.code === "no_reply") return "Slack did not answer";
  if (outcome?.code === "ratelimited" || outcome?.code === "rate_limited") return "Slack is limiting how fast messages can be posted";
  if (outcome?.kind === "temporary") return "Slack reported a problem on its side";
  if (outcome?.code === "local_check") return "the card is larger than Slack allows";
  if (outcome?.kind === "format") return "Slack rejected the card's format";
  if (outcome?.kind === "access") return "the app may not post in this channel";
  return `Slack answered "${outcome?.code ?? "unknown"}"`;
}

async function send(post, payload) {
  try {
    return sendOutcome({ result: await post(payload) });
  } catch (error) {
    return sendOutcome({ error });
  }
}

// ── What the thread keeps ────────────────────────────────────────────────

// Slack shows a message's blocks, so these markers in its text are never
// seen. The watch reads them back to find a card that is still owed.
function mark(kind, target) {
  return `(${kind} ${target.projectId} ${target.pr} ${String(target.headSha).slice(0, 12)})`;
}
const MARK = /\((card-owed|card-failed) ([a-z0-9][a-z0-9-]*) (\d+) ([0-9a-f]{12})\)/;

function fromApp(message) {
  return Boolean(message?.bot_id || message?.botId || message?.isBot || message?.isMe);
}

function where(target) {
  return `${stepTitle({ stage: target.stage })} approval card (pull request #${target.pr})`;
}

// Said when the first attempt failed and a second follows.
export function owedNotice(target, outcome) {
  const words = `:warning: The ${where(target)} did not reach Slack: ${reasonWords(outcome)}. It is being sent again within two minutes: attempt ${CARD_ATTEMPTS} of ${CARD_ATTEMPTS}. Nothing is needed from you yet.`;
  return { text: `${words.replace(":warning: ", "")} ${mark("card-owed", target)}`, blocks: [{ type: "section", text: { type: "mrkdwn", text: words } }] };
}

export const NOTIFY_ACTION = "gate:notify-developers";
export const DELIVERY_BLOCK = "delivery:actions";

function links(target) {
  const base = target.repo ? `https://github.com/${target.repo}` : null;
  if (!base) return "";
  const path = stageDocumentPath(target.stage);
  const document = path ? `<${base}/blob/${target.headSha}/projects/${target.projectId}/${path}|View the document>  ·  ` : "";
  return `\nMeanwhile: ${document}<${base}/pull/${target.pr}|Open the pull request>`;
}

// Said when the card was refused for good, or both attempts failed.
export function failureMessage(target, outcome, attempts) {
  const why = outcome?.kind === "temporary"
    ? `Slack did not accept it in ${attempts} attempts (last answer: ${reasonWords(outcome)}). No more attempts are made.`
    : `${reasonWords(outcome)[0].toUpperCase()}${reasonWords(outcome).slice(1)}${outcome?.code && outcome.code !== "local_check" ? ` (\`${outcome.code}\`)` : ""}, so sending it again will not help. A developer needs to fix it.`;
  const words = [
    `:warning: *The ${where(target)} could not be delivered.*`,
    `Project \`${target.projectId}\` · commit \`${String(target.headSha).slice(0, 7)}\``,
    why,
    `The workflow is *still waiting for your decision*. Nothing was approved or merged.${links(target)}`,
  ].join("\n");
  const value = JSON.stringify({ projectId: target.projectId, stage: target.stage, pr: target.pr, headSha: target.headSha, repo: target.repo ?? null });
  return {
    text: `The ${where(target)} could not be delivered. ${mark("card-failed", target)}`,
    blocks: [
      { type: "section", text: { type: "mrkdwn", text: words } },
      { type: "actions", block_id: DELIVERY_BLOCK, elements: [{ type: "button", action_id: NOTIFY_ACTION, text: { type: "plain_text", text: "Notify developers" }, value }] },
    ],
  };
}

// The failure message once someone has reported it: the button is gone.
export function reportedMessage(target, { userId = null, url = null } = {}) {
  const by = userId ? ` by <@${userId}>` : " automatically";
  const record = url ? `<${url}|pull request #${target.pr}>` : `pull request #${target.pr}`;
  const words = [
    `:white_check_mark: *Reported${by}.* The error details and a link to this thread are saved on ${record} for the developers.`,
    `The ${where(target)} is still not delivered. The workflow is *still waiting for your decision*.`,
  ].join("\n");
  return { text: `Reported: the ${where(target)} could not be delivered. ${mark("card-failed", target)}`, blocks: [{ type: "section", text: { type: "mrkdwn", text: words } }] };
}

function sameTarget(a, b) {
  return a.projectId === b.projectId && Number(a.pr) === Number(b.pr) && String(b.headSha).startsWith(String(a.headSha).slice(0, 12));
}

// A card still owed to the thread: the newest notice of a failed first
// attempt, unless the card or a failure message for it came after.
// -> { projectId, pr, headSha (12 characters) } or null
export function owedCard(messages) {
  const list = messages ?? [];
  for (let index = list.length - 1; index >= 0; index -= 1) {
    const message = list[index];
    if (!fromApp(message)) continue;
    const match = String(message?.text ?? "").match(MARK);
    if (!match) continue;
    if (match[1] !== "card-owed") return null;
    const owed = { projectId: match[2], pr: Number(match[3]), headSha: match[4] };
    const later = list.slice(index + 1).some((entry) => {
      const target = Array.isArray(entry?.blocks) ? gateCardTarget({ blocks: entry.blocks }) : null;
      return Boolean(target) && sameTarget(owed, target);
    });
    return later ? null : owed;
  }
  return null;
}

// ── What the pull request keeps ──────────────────────────────────────────

export const DELIVERY_KIND = "factory-card-delivery";

// status: "retrying" (a second attempt follows), "failed", "delivered".
export function renderDeliveryRecord({ target, status, attempt, outcome, slack = null, card = null, problems = null, at }) {
  const record = { schema: 1, kind: DELIVERY_KIND, projectId: target.projectId, stage: target.stage, pr: target.pr, headSha: target.headSha, status, attempt, of: CARD_ATTEMPTS, error: outcome ? { kind: outcome.kind, code: outcome.code, detail: outcome.detail ?? null, retryAfter: outcome.retryAfter ?? null } : null, problems, slack, at, card };
  const lead = status === "delivered"
    ? `**Approval card delivered to Slack** on attempt ${attempt} of ${CARD_ATTEMPTS}.`
    : status === "retrying"
      ? `**Approval card not delivered to Slack yet** (attempt ${attempt} of ${CARD_ATTEMPTS}): ${reasonWords(outcome)}. The next attempt follows within two minutes. The workflow is waiting for a decision.`
      : `**Approval card could not be delivered to Slack** (attempt ${attempt} of ${CARD_ATTEMPTS}): ${reasonWords(outcome)}${outcome?.code ? ` (\`${outcome.code}\`)` : ""}. The workflow is waiting for a decision; nothing was approved or merged.`;
  return [lead, "", `<!-- ${DELIVERY_KIND} v1 -->`, "```json", JSON.stringify(record), "```", ""].join("\n");
}

// The newest delivery record for a card. target.headSha may be 12 characters.
// A record counts only when the app wrote it: it holds a card that is posted
// as it is, so nobody else's comment may supply one. The card it holds must
// be the card of the same pull request and commit.
export function latestDelivery(comments, target, botLogin = null) {
  for (const comment of [...(comments ?? [])].reverse()) {
    if (botLogin && comment?.authorLogin !== botLogin) continue;
    const record = parseFencedRecord(comment?.body, DELIVERY_KIND);
    if (!record || !sameTarget({ projectId: target.projectId, pr: target.pr, headSha: target.headSha }, record)) continue;
    const held = record.card ? gateCardTarget(record.card) : null;
    if (record.card && !(held && sameTarget(record, held) && held.stage === record.stage)) return { ...record, card: null };
    return record;
  }
  return null;
}

// The pull request as the place delivery records are kept. Every call is for
// a failed or repeated send, never for a card that went through first time.
export function deliveryLog(createClient) {
  return {
    record: async (target, body) => commentOnPullRequest(await clientFor(createClient, target), target.pr, body),
    latest: async (target) => {
      const client = await clientFor(createClient, target);
      return latestDelivery(await listIssueComments(client, target.pr), target, client.identity?.botLogin ?? null);
    },
  };
}

// ── Sending ──────────────────────────────────────────────────────────────

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function keep(log, target, record) {
  if (!log) return null;
  try {
    return await log.record(target, renderDeliveryRecord({ target, ...record }));
  } catch (error) {
    console.error(`[card-delivery] record for #${target.pr} failed: ${error instanceof Error ? error.message.slice(0, 200) : "failed"}`);
    return null;
  }
}

// The failure is said in the thread. When even that cannot be posted, it is
// reported to the developers without waiting for a click.
async function fail({ post, log, report, target, outcome, attempts, slack, threadTs = null, problems = null, now }) {
  await keep(log, target, { status: "failed", attempt: attempts, outcome, slack, problems, at: now().toISOString() });
  const said = outcome.kind === "access" ? { kind: "access" } : await send(post, { ...failureMessage(target, outcome, attempts), threadTs });
  if (said.kind !== "delivered" && typeof report === "function") {
    await Promise.resolve(report({ target, outcome, attempts, slack, auto: true })).catch(() => undefined);
  }
  console.error(`[card-delivery] ${target.projectId} ${target.stage} #${target.pr} not delivered: ${outcome.kind} ${outcome.code}${outcome.detail ? ` ${outcome.detail}` : ""}`);
  return { status: "failed", outcome, attempts, said: said.kind === "delivered" };
}

// Sends one gate card: checked, sent, its answer read.
// post: (payload) => Slack's answer. log: deliveryLog(...) or null.
// slack: { channel, threadTs }, kept with the record for the report.
// -> { status: "delivered" | "owed" | "failed", card, outcome, attempts }
// registry: where the card is registered once Slack has it (lib/gate-cards.mjs).
export async function sendGateCard({ post, card, threadTs = null, log = null, report = null, slack = null, wait = pause, now = () => new Date(), registry = cardRegistry() }) {
  const target = gateCardTarget(card);
  const fitted = fitCard(card);
  // Owner, 2026-12-09: the card carries its identity as message metadata.
  const metadata = cardMetadata(target);
  const payload = { text: fitted.card.text, blocks: fitted.card.blocks, threadTs, ...(metadata ? { metadata } : {}) };
  const registered = async (outcome) => {
    if (!target || outcome.kind !== "delivered" || !registry) return;
    await registry.record({ target, channelId: slack?.channel ?? outcome.channel ?? null, threadTs: threadTs ?? slack?.threadTs ?? null, messageTs: outcome.ts, metadataKept: outcome.metadata === CARD_EVENT });
  };
  // A message that is not a gate card is sent as it is.
  if (!target) {
    const outcome = fitted.ok ? await send(post, payload) : { kind: "format", code: "local_check", detail: problemWords(fitted.problems) };
    return { status: outcome.kind === "delivered" ? "delivered" : "failed", card: fitted.card, outcome, attempts: 1 };
  }
  if (!fitted.ok) {
    const outcome = { kind: "format", code: "local_check", detail: problemWords(fitted.problems), retryAfter: null };
    return { card: fitted.card, ...(await fail({ post, log, report, target, outcome, attempts: 1, slack, threadTs, problems: fitted.problems, now })) };
  }
  let outcome = await send(post, payload);
  if (outcome.kind === "delivered") {
    await registered(outcome);
    return { status: "delivered", card: fitted.card, outcome, attempts: 1 };
  }
  let attempts = 1;
  if (outcome.kind === "temporary") {
    // The second attempt is the watch's, when the card is kept and the
    // thread could be told. Otherwise it is made here, after a short wait.
    const kept = await keep(log, target, { status: "retrying", attempt: 1, outcome, slack, card: { text: fitted.card.text, blocks: fitted.card.blocks }, at: now().toISOString() });
    const told = kept ? await send(post, { ...owedNotice(target, outcome), threadTs }) : { kind: "skipped" };
    if (told.kind === "delivered") return { status: "owed", card: fitted.card, outcome, attempts };
    await wait(Math.min(Math.max(outcome.retryAfter ?? 2, 1), 5) * 1000);
    outcome = await send(post, payload);
    attempts = 2;
    if (outcome.kind === "delivered") {
      await registered(outcome);
      if (kept) await keep(log, target, { status: "delivered", attempt: 2, outcome: null, slack, at: now().toISOString() });
      return { status: "delivered", card: fitted.card, outcome, attempts };
    }
  }
  return { card: fitted.card, ...(await fail({ post, log, report, target, outcome, attempts, slack, threadTs, now })) };
}

// ── The phase watch's part ───────────────────────────────────────────────

const CARD_ABOVE = /^Next step(?: for you)?: (?:nothing yet\. A mandatory check failed on|(?:<@[A-Z0-9]+>(?:, <@[A-Z0-9]+>)*(?: and <@[A-Z0-9]+>)? )?decides? on) the (.+?) card above \(pull request #(\d+)\)/;

// A card the thread points to that is not in it: a next-step line says
// "decide on the … card above" and no card for that pull request exists.
// -> { stage, pr } or null
export function missingCard(messages) {
  const list = messages ?? [];
  const carded = new Set();
  for (const message of list) {
    const target = Array.isArray(message?.blocks) ? gateCardTarget({ blocks: message.blocks }) : null;
    if (target) carded.add(Number(target.pr));
    const marked = fromApp(message) ? String(message?.text ?? "").match(MARK) : null;
    if (marked) carded.add(Number(marked[3]));
  }
  for (const message of [...list].reverse()) {
    if (!fromApp(message)) continue;
    const match = String(message?.text ?? "").match(CARD_ABOVE);
    if (!match) continue;
    const phase = PHASES.find((entry) => entry.title === match[1]);
    const pr = Number(match[2]);
    return phase && !carded.has(pr) ? { stage: phase.stage, pr } : null;
  }
  return null;
}

// Runs in the phase watch for one thread.
//  1. A card owed after a failed first attempt gets its second attempt.
//  2. A card the thread points to but never received is built again from the
//     pull request and sent (the cards lost before L-111 was applied).
// -> { status } or null when there was nothing to do.
// stepRunning({ projectId, stage }) -> boolean: whether the step runner is
// still on that step. Live 2026-12-17 (office-plant-watering-tracker #37):
// Request revision started the step runner's revision run, which is not a
// phase session, so the watch took the thread for idle and posted a card
// again for the commit just sent back, 20 seconds after the decision.
export function cardRetrier({ createClient, readRegister = null, report = null, wait = pause, clock = () => new Date(), registry = cardRegistry(), stepRunning = null }) {
  const log = deliveryLog(createClient);
  return async ({ slack, channelId, threadTs, messages, projectId = null, idle = true }) => {
    const post = (payload) => postRecord(slack, { channelId, threadTs }, payload);
    const place = { channel: channelId, threadTs };
    const owed = owedCard(messages);
    if (owed) {
      const record = await log.latest(owed);
      if (!record) return null;
      const target = { projectId: record.projectId, stage: record.stage, pr: record.pr, headSha: record.headSha, repo: gateCardTarget(record.card ?? {})?.repo ?? null };
      if (record.status === "delivered") return null;
      if (record.status === "failed" || record.attempt >= CARD_ATTEMPTS || !record.card) {
        // Both attempts are used: only the failure message is still owed.
        const said = await send(post, { ...failureMessage(target, record.error ?? { kind: "unknown", code: "unknown" }, record.attempt ?? CARD_ATTEMPTS), threadTs });
        return { status: said.kind === "delivered" ? "card-failed" : "card-unreachable" };
      }
      const notBefore = Date.parse(record.at ?? "") + Number(record.error?.retryAfter ?? 0) * 1000;
      if (Number.isFinite(notBefore) && clock().getTime() < notBefore) return { status: "card-waiting" };
      const outcome = await send(post, { text: record.card.text, blocks: record.card.blocks, threadTs });
      if (outcome.kind === "delivered") {
        if (registry) await registry.record({ target, channelId, threadTs, messageTs: outcome.ts, metadataKept: outcome.metadata === CARD_EVENT });
        await keep(log, target, { status: "delivered", attempt: CARD_ATTEMPTS, outcome: null, slack: place, at: clock().toISOString() });
        const line = nextStepLine({ cards: [record.card] });
        if (line) {
          const said = await send(post, { ...nextStepMessage(line), threadTs });
          await publishWaiting({ line, channelId, threadTs, messageTs: said.ts ?? null, projectId: target.projectId ?? null });
        }
        return { status: "card-delivered" };
      }
      await fail({ post, log, report, target, outcome, attempts: CARD_ATTEMPTS, slack: place, threadTs, now: clock });
      return { status: "card-failed" };
    }
    const missing = idle && projectId ? missingCard(messages) : null;
    if (!missing) return null;
    if (stepRunning && (await Promise.resolve(stepRunning({ projectId, stage: missing.stage })).catch(() => false))) return null;
    const client = await clientFor(createClient, { projectId });
    const pull = await getPullRequestStatus(client, missing.pr);
    if (pull.state !== "open" || !pull.headSha) return null;
    const card = renderGateCard({ projectId, stage: missing.stage, repo: `${client.owner}/${client.repo}`, pr: missing.pr, headSha: pull.headSha });
    const [annotated] = await annotateGateCards([card], readRegister);
    const sent = await sendGateCard({ post, card: annotated ?? card, threadTs, log, report, slack: place, wait, now: clock, registry });
    if (sent.status === "delivered") {
      const line = nextStepLine({ cards: [sent.card] });
      if (line) {
        const said = await send(post, { ...nextStepMessage(line), threadTs });
        await publishWaiting({ line, channelId, threadTs, messageTs: said.ts ?? null, projectId });
      }
    }
    return { status: `card-recovered-${sent.status}` };
  };
}

// ── The report ───────────────────────────────────────────────────────────

export function threadLink(slack) {
  if (!slack?.channel || !slack?.threadTs) return null;
  return `https://slack.com/archives/${slack.channel}/p${String(slack.messageTs ?? slack.threadTs).replace(".", "")}${slack.messageTs ? `?thread_ts=${slack.threadTs}` : ""}`;
}

// What the developers get: which card, what Slack said, and where.
export function deliveryReport({ target, record = null, outcome = null, attempts = null, slack = null, reporter = null, auto = false, at }) {
  const error = outcome ?? record?.error ?? null;
  return {
    what: "Slack delivery failure: approval card",
    projectId: target.projectId,
    stage: target.stage,
    step: stepTitle({ stage: target.stage }),
    pr: target.pr,
    repo: target.repo ?? null,
    headSha: target.headSha,
    error: error ? { kind: error.kind ?? null, code: error.code ?? null, detail: error.detail ?? null } : null,
    attempts: attempts ?? record?.attempt ?? null,
    of: CARD_ATTEMPTS,
    problems: record?.problems ?? null,
    thread: threadLink(slack ?? record?.slack ?? null),
    reportedBy: reporter,
    auto,
    gate: "waiting for a decision",
    at,
  };
}

// For the button: the record of the failure is read from the pull request,
// the report is handed to the developers' channel (lib/developer-notice.mjs),
// and the message says it was reported.
export async function reportFailedCard({ createClient, notify, slack, channelId, threadTs = null, messageTs = null, target, userId = null, now = () => new Date() }) {
  const client = await clientFor(createClient, target);
  const record = latestDelivery(await listIssueComments(client, target.pr), target, client.identity?.botLogin ?? null);
  const report = deliveryReport({ target: { ...target, repo: target.repo ?? `${client.owner}/${client.repo}` }, record, slack: { channel: channelId, threadTs: threadTs ?? messageTs, messageTs }, reporter: userId, at: now().toISOString() });
  const sent = await notify(report, { client });
  if (messageTs) await reviseRecord(slack, { channelId }, messageTs, reportedMessage(target, { userId, url: sent?.url ?? null }));
  return { report, sent };
}
