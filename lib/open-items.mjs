import { gateCardTarget } from "./gate-card-target.mjs";
// T1 (docs/improvement-plan.md): one register of open items per project,
// projects/<id>/open-items.md. Each item names the phase that needs it. A gate
// cannot be approved while an item needed by that gate (or earlier) is open,
// and only a person resolves an item: the resolution records who decided and
// when. Findings F-001 to F-005: gaps were judged only by whether they blocked
// the current document, so hosting and sign-in passed every gate.
import { PHASES } from "./phases.mjs";
import { blockingAt, itemsOfObligations, obligationsOfOpenItems } from "./obligations.mjs";
import { documentLink, GATE_LINKS_BLOCK, LINK_LABELS, withCardLink } from "./slack-gate.mjs";

export const REGISTER_FILE = "open-items.md";

const PHASE_IDS = PHASES.map((phase) => phase.id);
const ITEM_LINE = /^- (OI-\d{3}) \| needed-by: ([a-z-]+) \| (open|resolved) \| (.+)$/;
// A person's Slack id, or an Org Brain user's web id (org brain #449: a
// person who works only on the web), then the date.
const DECIDED_BY = /^(?:U[A-Z0-9]{6,}|web:[0-9a-f-]{36}:[0-9a-f-]{36}) \d{4}-\d{2}-\d{2}$/;

// The usual questions every project must answer, with the default proposed
// for the owner to confirm. The catalogue is company knowledge: it lives in
// knowledge/defaults/defaults.json and is generated into this data module by
// pnpm prepare:knowledge. A default is a proposal, never a decision.
export { DEFAULTS_CATALOGUE } from "../generated/defaults-catalogue.mjs";
import { DEFAULTS_CATALOGUE } from "../generated/defaults-catalogue.mjs";

// One change to a register at a time. A model may ask for several changes in
// one reply, and those tool calls run together: each read the register,
// changed its own item and wrote the whole file back, so the last write won.
// Live 2026-12-11 (lunch-poll-runner-1): the owner confirmed six items in one
// answer and three stayed open; confirmed again, one of three stayed open.
// work: () => Promise; it starts once every earlier change to `key` has ended.
const registerQueues = new Map();

export function withRegister(key, work) {
  const before = registerQueues.get(key) ?? Promise.resolve();
  const run = before.then(() => work());
  const settled = run.then(() => undefined, () => undefined);
  registerQueues.set(key, settled);
  settled.then(() => {
    if (registerQueues.get(key) === settled) registerQueues.delete(key);
  });
  return run;
}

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
  // Windows line ends too: with a \r left on the line no item would match, and
  // a register without items blocks no gate.
  for (const line of String(markdown ?? "").split(/\r?\n/)) {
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
      default: extra.default ?? null,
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
// W1-4: an open item is an obligation (lib/obligations.mjs): a decision a
// person makes, blocking the gate of the step that needs it and every later
// one. The items due are the open items whose obligations block this gate
// (tests/obligations.test.mjs keeps this the same as before, item for item).
export function itemsDueAt(items, stage) {
  return itemsOfObligations(blockingAt(obligationsOfOpenItems(items), stage));
}

function renderLine(item) {
  const parts = [`- ${item.id}`, `needed-by: ${item.neededBy}`, item.status, item.summary];
  if (item.proposed) parts.push(`proposed: ${item.proposed}`);
  if (item.decision) parts.push(`decision: ${item.decision}`);
  if (item.decidedBy) parts.push(`decided-by: ${item.decidedBy}`);
  if (item.raisedIn) parts.push(`raised-in: ${item.raisedIn}`);
  if (item.default) parts.push(`default: ${item.default}`);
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

// Text for one field of a register line: on one line, and without the "|" that
// separates the fields.
function fieldText(text) {
  return String(text ?? "").replace(/\s*\|\s*/g, ", ").replace(/\s+/g, " ").trim();
}

// Whether two answers are the same words, whatever their case and punctuation.
// Letters of every script count (with their marks, as in Thai): otherwise two
// different Thai answers would both read as empty, and so as the same.
function sameWords(a, b) {
  const words = (text) => String(text ?? "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
  return words(a) === words(b);
}

export function addOpenItem(markdown, projectId, { neededBy, summary, proposed = null, raisedIn }) {
  if (phaseIndex(neededBy) < 0) throw new Error(`unknown phase: ${neededBy}`);
  if (!fieldText(summary)) throw new Error("an open item needs a summary");
  const items = parseOpenItems(markdown);
  const next = items.reduce((max, item) => Math.max(max, Number(item.id.slice(3))), 0) + 1;
  const item = { id: `OI-${String(next).padStart(3, "0")}`, neededBy, status: "open", summary: fieldText(summary), proposed: proposed ? fieldText(proposed) : null, raisedIn: raisedIn ?? null };
  return { item, text: renderOpenItems(projectId, [...items, item]) };
}

export function resolveOpenItem(markdown, projectId, { id, decision, decidedBy, on }) {
  const items = parseOpenItems(markdown);
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new Error(`no open item ${id}`);
  const by = `${String(decidedBy ?? "").trim()} ${on}`;
  if (!DECIDED_BY.test(by)) throw new Error("an item is resolved only by a person: give their Slack user id (from ask_question's responder)");
  const text = fieldText(decision);
  if (!text) throw new Error("a resolution needs the decision");
  // A resolved default says whether the person confirmed the company's
  // proposed answer or changed it, so the gate card can show every override.
  const outcome = item.proposed ? (sameWords(text, item.proposed) ? "confirmed" : "changed") : null;
  Object.assign(item, { status: "resolved", decision: text, decidedBy: by, default: outcome });
  return { item, text: renderOpenItems(projectId, items) };
}

// L-112: what a person decided for a gate, as counts. The register records
// each decision as confirming the company's default, changing it, or having
// had no default; the comparison is of the two texts, so "changed" means
// "recorded as changed".
// -> { total, changed, confirmed, none, ids, items } or null without a register
export function decisionCounts(markdown, stage) {
  if (markdown === null || markdown === undefined) return null;
  const items = parseOpenItems(markdown).filter((item) => item.status === "resolved" && item.neededBy === stage && item.decision);
  const changed = items.filter((item) => item.default === "changed").length;
  const confirmed = items.filter((item) => item.default === "confirmed").length;
  return { total: items.length, changed, confirmed, none: items.length - changed - confirmed, ids: items.map((item) => item.id), items };
}

// One line for the card and for the pull request comment.
export function decisionsLine(counts, { bold = "*" } = {}) {
  if (!counts?.total) return null;
  const parts = [`${bold}Decisions for this gate: ${counts.total}${bold}`];
  if (counts.changed) parts.push(`${counts.changed} recorded as changed from the company default`);
  if (counts.confirmed) parts.push(`${counts.confirmed} confirmed the company default`);
  if (counts.none) parts.push(`${counts.none} had no default`);
  return parts.join("  ·  ");
}

export const DECISIONS_HEADING = "Decisions for this gate";

// The full list, for the phase document: every decision in its own words.
export function decisionsSection(markdown, stage) {
  const counts = decisionCounts(markdown, stage);
  if (!counts?.total) return null;
  const outcome = (item) => (item.default === "confirmed" ? "company default confirmed" : item.default === "changed" ? "recorded as changed from the company default" : "no company default");
  const lines = counts.items.map((item) => {
    const was = item.default === "changed" && item.proposed ? ` The default was: ${item.proposed}.` : "";
    return `- **${item.id}** (${outcome(item)}): ${item.summary}. **Decision:** ${item.decision}${/[.!?)]$/.test(item.decision) ? "" : "."}${was}${item.decidedBy ? ` Decided by ${item.decidedBy}.` : ""}`;
  });
  return [`## ${DECISIONS_HEADING}`, "", decisionsLine(counts, { bold: "" }).replace(/  ·  /g, "; ") + ".", "", ...lines].join("\n");
}

export function openItemsSection(markdown, stage) {
  if (markdown === null || markdown === undefined) return null;
  const items = parseOpenItems(markdown);
  const due = itemsDueAt(items, stage);
  const laterItems = items.filter((item) => item.status === "open" && !due.includes(item));
  const later = laterItems.length;
  // A few are named; a long list early in a project is only counted.
  const named = later > 0 && later <= 5 ? `: ${laterItems.map((item) => item.id).join(", ")}` : "";
  const lines = due.length
    ? [`*Open items due by this gate: ${due.length}.* Approve is refused until they are resolved.`, ...due.map((item) => `• ${item.id} ${item.summary}${item.proposed ? ` (proposed: ${item.proposed})` : ""}`)]
    : [`*Open items:* none due at this gate (${later} for later gates${named}).`];
  if (due.length) lines.push(`Open for later gates: ${later}${named}.`);
  // What a person decided for this gate, as counts (L-112). The list itself
  // is in the phase document or the register, one click away: on 2026-12-06
  // the lists made one section of a card 4,076 characters, over Slack's
  // limit, and the reviewer had to read twelve bullets to find four ids.
  const decided = decisionsLine(decisionCounts(markdown, stage));
  if (decided) lines.push(decided);
  // Every company default this project has changed so far, on every card.
  const changed = items.filter((item) => item.status === "resolved" && item.default === "changed");
  if (changed.length) lines.push(`Company defaults changed in this project so far: ${changed.length} (${changed.slice(0, 12).map((item) => item.id).join(", ")}${changed.length > 12 ? ", …" : ""}).`);
  return lines.join("\n");
}

// Stages whose document carries the "Decisions for this gate" section.
export const DECISIONS_IN_DOCUMENT = new Set(["uat"]);

export function decisionsUrl(target) {
  if (!target?.repo || !target.headSha || !target.projectId) return null;
  if (DECISIONS_IN_DOCUMENT.has(target.stage)) return documentLink({ ...target, anchor: `#${DECISIONS_HEADING.toLowerCase().replace(/ /g, "-")}` })?.url ?? null;
  return `https://github.com/${target.repo}/blob/${target.headSha}/projects/${target.projectId}/${REGISTER_FILE}`;
}

function gateTarget(card) {
  const target = gateCardTarget(card);
  return target ? { stage: target.stage, pr: target.pr, headSha: target.headSha, projectId: target.projectId, repo: target.repo ?? null } : null;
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
    // Above the links (L-112: the result, what needs attention, the
    // decisions, then the links and the buttons); above the buttons on a
    // card without links.
    const links = blocks.findIndex((block) => block?.block_id === GATE_LINKS_BLOCK);
    const at = links >= 0 ? links : blocks.findIndex((block) => block?.type === "actions");
    blocks.splice(at, 0, { type: "section", text: { type: "mrkdwn", text: section } });
    // L-112: "Read decisions" lands on the full list: the section the
    // workflow writes into the phase document, or the register at this commit.
    const url = decisionCounts(text, target.stage)?.total ? decisionsUrl(target) : null;
    out.push(url ? withCardLink({ ...card, blocks }, { label: LINK_LABELS.decisions, url }) : { ...card, blocks });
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
