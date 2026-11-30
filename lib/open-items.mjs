// T1 (docs/improvement-plan.md): one register of open items per project,
// projects/<id>/open-items.md. Each item names the phase that needs it. A gate
// cannot be approved while an item needed by that gate (or earlier) is open,
// and only a person resolves an item: the resolution records who decided and
// when. Findings F-001 to F-005: gaps were judged only by whether they blocked
// the current document, so hosting and sign-in passed every gate.
import { PHASES } from "./phases.mjs";

export const REGISTER_FILE = "open-items.md";

const PHASE_IDS = PHASES.map((phase) => phase.id);
const ITEM_LINE = /^- (OI-\d{3}) \| needed-by: ([a-z-]+) \| (open|resolved) \| (.+)$/;
const DECIDED_BY = /^U[A-Z0-9]{6,} \d{4}-\d{2}-\d{2}$/;

// The usual questions every project must answer, with the default proposed
// for the owner to confirm (owner's decisions D-1, D-3, D-4 of 2026-11-30).
// A default is a proposal, never a decision.
export const DEFAULTS_CATALOGUE = Object.freeze([
  { key: "post-closure-owner", neededBy: "project-plan", summary: "Who owns work left open after closure, and where it is tracked", proposed: null },
  { key: "production-deployer", neededBy: "project-plan", summary: "Which role, and which Slack user, triggers the production deployment", proposed: "The gate approver (D-4)" },
  { key: "uat-participants", neededBy: "project-plan", summary: "Who carries out UAT, and who may give client feedback", proposed: "The gate approver" },
  { key: "users-and-roles", neededBy: "srs", summary: "Whether the product has one user or many; with many, who they are, their roles, and how user accounts are created and made available (registration or provisioning, real or simulated) (D-5)", proposed: null },
  { key: "runtime", neededBy: "architecture", summary: "Runtime and version the product is built and tested on", proposed: "Node 24" },
  // Owner's decision, 2026-11-30: Neon is the default store.
  { key: "storage", neededBy: "architecture", summary: "Where the product stores its data in UAT and in production", proposed: "Neon Postgres from the Vercel Marketplace, with separate databases for UAT and production" },
  { key: "sign-in", neededBy: "architecture", summary: "Sign-in provider for real users in production", proposed: null },
  { key: "uat-hosting", neededBy: "architecture", summary: "Where the UAT environment is hosted", proposed: "Vercel preview deployment (D-1)" },
  { key: "uat-sign-in", neededBy: "architecture", summary: "How people sign in on the UAT walkthrough link", proposed: "Named demo identities behind deployment protection (D-3)" },
  { key: "release-hosting", neededBy: "architecture", summary: "Where the release (production) is hosted", proposed: "Vercel production deployment (D-1)" },
  { key: "account-provisioning", neededBy: "architecture", summary: "How user accounts are provisioned in UAT and in production (D-5)", proposed: "UAT: seeded demo accounts (simulated); production: as the SRS requires, through the production sign-in" },
  // T3, first part (owner's decision D-2): the approver gets a link to walk
  // through the product at UAT and at release. Deploying is still done by a
  // person; the link, or the reason there is none, is that person's answer.
  { key: "uat-walkthrough-link", neededBy: "uat", summary: "The link where the UAT build can be walked through, and how to sign in there; or why this project has none (D-2)", proposed: null },
  { key: "production-link", neededBy: "closure", summary: "The link to the production deployment; or why this project has none (D-2)", proposed: null },
]);

// A phase pull request tool reads the register from its sandbox; an empty
// string means "no register" and nothing is committed for it.
export async function readRegisterFrom(sandbox, projectId) {
  try {
    return (await sandbox.readTextFile({ path: `projects/${projectId}/${REGISTER_FILE}` })) ?? "";
  } catch {
    return "";
  }
}

export function phaseIndex(id) {
  return PHASE_IDS.indexOf(id);
}

function fields(rest) {
  const parts = rest.split(" | ");
  const out = { summary: parts.shift().trim() };
  for (const part of parts) {
    const match = part.match(/^([a-z-]+):\s*(.*)$/);
    if (match) out[match[1]] = match[2].trim();
  }
  return out;
}

export function parseOpenItems(markdown) {
  const items = [];
  for (const line of String(markdown ?? "").split("\n")) {
    const match = line.match(ITEM_LINE);
    if (!match) continue;
    const extra = fields(match[4]);
    items.push({
      id: match[1],
      neededBy: match[2],
      status: match[3],
      summary: extra.summary,
      proposed: extra.proposed ?? null,
      decision: extra.decision ?? null,
      decidedBy: extra["decided-by"] ?? null,
      raisedIn: extra["raised-in"] ?? null,
    });
  }
  return items;
}

export function validateOpenItems(markdown) {
  const errors = [];
  const items = parseOpenItems(markdown);
  const ids = new Set();
  for (const item of items) {
    if (ids.has(item.id)) errors.push(`${item.id} appears more than once`);
    ids.add(item.id);
    if (phaseIndex(item.neededBy) < 0) errors.push(`${item.id} is needed by an unknown phase: ${item.neededBy}`);
    if (item.status === "resolved") {
      if (!item.decision) errors.push(`${item.id} is resolved without a decision`);
      if (!DECIDED_BY.test(item.decidedBy ?? "")) errors.push(`${item.id} is resolved without decided-by (the deciding person's Slack id and the date)`);
    }
  }
  const lines = String(markdown ?? "").split("\n").filter((line) => /^- OI-/.test(line));
  if (lines.length !== items.length) errors.push("a line starting with - OI- is not in the register format");
  return { ok: errors.length === 0, errors, items };
}

// Items that must be resolved before the gate for `stage` can be approved.
export function itemsDueAt(items, stage) {
  const at = phaseIndex(stage);
  if (at < 0) return [];
  return items.filter((item) => item.status === "open" && phaseIndex(item.neededBy) >= 0 && phaseIndex(item.neededBy) <= at);
}

function renderLine(item) {
  const parts = [`- ${item.id}`, `needed-by: ${item.neededBy}`, item.status, item.summary];
  if (item.proposed) parts.push(`proposed: ${item.proposed}`);
  if (item.decision) parts.push(`decision: ${item.decision}`);
  if (item.decidedBy) parts.push(`decided-by: ${item.decidedBy}`);
  if (item.raisedIn) parts.push(`raised-in: ${item.raisedIn}`);
  return parts.join(" | ");
}

const HEADER = [
  "Every item names the phase that needs it. The gate for that phase cannot be approved while the item is open.",
  "Only a person resolves an item: `decision:` says what was decided and `decided-by:` gives that person's Slack id and the date.",
  "A `proposed:` value is a default for the owner to confirm, not a decision.",
];

export function renderOpenItems(projectId, items) {
  return [`# Open items: ${projectId}`, "", ...HEADER, "", ...items.map(renderLine), ""].join("\n");
}

export function seedOpenItems(projectId) {
  return renderOpenItems(
    projectId,
    DEFAULTS_CATALOGUE.map((entry, index) => ({
      id: `OI-${String(index + 1).padStart(3, "0")}`,
      neededBy: entry.neededBy,
      status: "open",
      summary: entry.summary,
      proposed: entry.proposed,
      raisedIn: "setup",
    })),
  );
}

export function addOpenItem(markdown, projectId, { neededBy, summary, proposed = null, raisedIn }) {
  if (phaseIndex(neededBy) < 0) throw new Error(`unknown phase: ${neededBy}`);
  const clean = (text) => String(text ?? "").replace(/\s*\|\s*/g, ", ").replace(/\s+/g, " ").trim();
  if (!clean(summary)) throw new Error("an open item needs a summary");
  const items = parseOpenItems(markdown);
  const next = items.reduce((max, item) => Math.max(max, Number(item.id.slice(3))), 0) + 1;
  const item = { id: `OI-${String(next).padStart(3, "0")}`, neededBy, status: "open", summary: clean(summary), proposed: proposed ? clean(proposed) : null, raisedIn: raisedIn ?? null };
  return { item, text: renderOpenItems(projectId, [...items, item]) };
}

export function resolveOpenItem(markdown, projectId, { id, decision, decidedBy, on }) {
  const items = parseOpenItems(markdown);
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new Error(`no open item ${id}`);
  const by = `${String(decidedBy ?? "").trim()} ${on}`;
  if (!DECIDED_BY.test(by)) throw new Error("an item is resolved only by a person: give their Slack user id (from ask_question's responder)");
  const text = String(decision ?? "").replace(/\s*\|\s*/g, ", ").replace(/\s+/g, " ").trim();
  if (!text) throw new Error("a resolution needs the decision");
  Object.assign(item, { status: "resolved", decision: text, decidedBy: by });
  return { item, text: renderOpenItems(projectId, items) };
}

export function openItemsSection(markdown, stage) {
  if (markdown === null || markdown === undefined) return null;
  const items = parseOpenItems(markdown);
  const due = itemsDueAt(items, stage);
  const later = items.filter((item) => item.status === "open" && !due.includes(item)).length;
  const lines = due.length
    ? [`*Open items due by this gate: ${due.length}.* Approve is refused until they are resolved.`, ...due.map((item) => `• ${item.id} ${item.summary}${item.proposed ? ` (proposed: ${item.proposed})` : ""}`)]
    : ["*Open items due by this gate:* none."];
  lines.push(`Open for later gates: ${later}.`);
  // What a person decided for this gate, so the approver sees it on the card:
  // for example the walkthrough link at UAT.
  const decided = items.filter((item) => item.status === "resolved" && item.neededBy === stage && item.decision);
  if (decided.length) {
    const short = (text, limit) => (text.length > limit ? `${text.slice(0, limit - 1)}…` : text);
    lines.push("*Decided for this gate:*", ...decided.slice(0, 8).map((item) => `• ${item.id} ${short(item.summary, 90)}: ${short(item.decision, 220)}`));
    if (decided.length > 8) lines.push(`…and ${decided.length - 8} more in the register.`);
  }
  return lines.join("\n");
}

function gateTarget(card) {
  const actions = (card?.blocks ?? []).find((block) => block?.type === "actions");
  const match = String(actions?.block_id ?? "").match(/^gate:([a-z-]+):(\d+):([0-9a-f]{7,40})/);
  const text = JSON.stringify(card ?? {});
  const project = text.match(/Project `([a-z0-9][a-z0-9-]*)`/);
  // The button id carries a shortened commit id; the card's Head line has it whole.
  const head = text.match(/Head `([0-9a-f]{40})`/);
  if (!match || !project || !head || !head[1].startsWith(match[3])) return null;
  return { stage: match[1], pr: Number(match[2]), headSha: head[1], projectId: project[1] };
}

// Adds the open-items section to every gate card, read from the register at
// the card's head commit. A card whose register cannot be read goes out as it is.
export async function annotateGateCards(cards, readRegister) {
  const out = [];
  for (const card of cards ?? []) {
    const target = gateTarget(card);
    if (!target || phaseIndex(target.stage) < 0 || typeof readRegister !== "function") {
      out.push(card);
      continue;
    }
    let text = null;
    try {
      text = await readRegister(target);
    } catch {
      text = null;
    }
    const section = openItemsSection(text, target.stage);
    if (!section) {
      out.push(card);
      continue;
    }
    const blocks = [...card.blocks];
    const at = blocks.findIndex((block) => block?.type === "actions");
    blocks.splice(at, 0, { type: "section", text: { type: "mrkdwn", text: section } });
    out.push({ ...card, blocks });
  }
  return out;
}

export function openItemsRefusal(markdown, stage) {
  if (markdown === null || markdown === undefined) return null;
  const due = itemsDueAt(parseOpenItems(markdown), stage);
  if (due.length === 0) return null;
  return `open items due by the ${stage} gate are not resolved: ${due.map((item) => `${item.id} ${item.summary}`).join("; ")}`;
}

// The gate reads the register at the pull request's head commit. Projects set
// up before the register (no open-items.md) are not checked.
export async function assertOpenItemsResolved(readText, { projectId, stage, ref, prefix = "approval refused" }) {
  if (phaseIndex(stage) < 0) return;
  const text = await readText(`projects/${projectId}/${REGISTER_FILE}`, ref);
  const refusal = openItemsRefusal(text, stage);
  if (refusal) throw new Error(`${prefix}: ${refusal}`);
}

// What a new register would lose from the one already on the base branch.
// An agent that did not load the register sees it as empty, starts a new one,
// and its pull request replaces the project's decisions. Live 2026-11-30: the
// architecture pull request replaced eleven items with four new ones.
export function registerLosses(baseText, nextText) {
  const next = new Map(parseOpenItems(nextText).map((item) => [item.id, item]));
  const losses = [];
  for (const item of parseOpenItems(baseText)) {
    const kept = next.get(item.id);
    if (!kept) losses.push(`${item.id} is missing`);
    else if (kept.summary !== item.summary || kept.neededBy !== item.neededBy) losses.push(`${item.id} was replaced by a different item`);
    else if (item.status === "resolved" && (kept.status !== "resolved" || kept.decision !== item.decision || kept.decidedBy !== item.decidedBy)) losses.push(`${item.id} had its recorded decision changed`);
  }
  return losses;
}
