// B2, the compact card every message in a project thread uses
// (docs/slack-message-style.md, owner, 12 December 2026): a colour bar for
// its kind, a bold title, an optional italic intro, at most five
// "Label  value" rows, the bold "Waiting on" row last, then an optional grey
// footer. This file imports nothing.

export const KIND_COLORS = Object.freeze({
  working: "#1d6fe0",
  question: "#8a4fd8",
  done: "#2eb67d",
  decision: "#e8912d",
  error: "#e01e5a",
});

export const MAX_ROWS = 5;

// Agent dots on the working card (T1, S3): running, idle, slow, stuck.
export const DOTS = Object.freeze({ running: "🟢", idle: "⚪", slow: "🟠", stuck: "🔴" });

// { kind, title, intro?, rows?: [[label, value]], waitingOn?, footer? } ->
// { blocks, color }. Empty rows are left out; rows past the fifth are dropped.
export function b2Card({ kind = "working", title, intro = "", rows = [], waitingOn = "", footer = "" }) {
  const lines = [`*${title}*`];
  if (intro) lines.push(intro);
  for (const [label, value] of rows.filter((row) => row && row[1]).slice(0, MAX_ROWS)) lines.push(`${label}   ${value}`);
  if (waitingOn) lines.push(`*Waiting on   ${waitingOn}*`);
  const blocks = [{ type: "section", text: { type: "mrkdwn", text: lines.join("\n") } }];
  if (footer) blocks.push({ type: "context", elements: [{ type: "mrkdwn", text: footer }] });
  return { blocks, color: KIND_COLORS[kind] ?? KIND_COLORS.working };
}

// What people see of a payload's blocks, as text: section text and context
// elements, one block a line. For tests and for the web's plain view.
export function shownText(blocks) {
  return (blocks ?? [])
    .map((block) => block?.text?.text ?? (block?.elements ?? []).map((element) => element?.text?.text ?? element?.text ?? "").join(""))
    .filter((line) => typeof line === "string")
    .join("\n");
}

// The Slack body fields for a payload. A payload with a colour puts its
// blocks in one attachment, which draws the colour bar, and keeps its title
// line as the message's own block above the bar. Slack shows a message's
// `text` whenever the message has no blocks of its own, attachments or not
// (live 2026-12-14: every coloured status showed its readers' text, markers
// and record included, above its card). An empty blocks list clears blocks an
// earlier version of the message had.
export function slackLayout(payload, { edit = false } = {}) {
  const blocks = payload?.blocks ?? null;
  if (payload?.color && blocks?.length) {
    const { head, rest } = splitTitle(blocks);
    return rest.length ? { blocks: [head], attachments: [{ color: payload.color, blocks: rest }] } : { blocks: [head], attachments: [] };
  }
  const out = {};
  if (blocks && (edit || blocks.length > 0)) out.blocks = blocks;
  if (edit && payload?.color === null) out.attachments = [];
  return out;
}

// A card's first section starts with its title line: that line alone is the
// message's own block, and everything after it stays in the colour bar.
function splitTitle(blocks) {
  const [first, ...others] = blocks;
  const text = first?.type === "section" && first.text?.type === "mrkdwn" && typeof first.text.text === "string" ? first.text.text : null;
  if (text === null) return { head: first, rest: others };
  const cut = text.indexOf("\n");
  if (cut < 0) return { head: first, rest: others };
  const section = (part) => ({ ...first, text: { ...first.text, text: part } });
  return { head: section(text.slice(0, cut)), rest: [section(text.slice(cut + 1)), ...others] };
}

// What a sent message shows, top to bottom: its own blocks, then the blocks
// in its colour bar.
export function sentBlocks(body) {
  return [...(body?.blocks ?? []), ...(body?.attachments?.[0]?.blocks ?? [])];
}
