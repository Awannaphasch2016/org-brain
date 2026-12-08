// Renders Slack Block Kit messages as HTML that looks like Slack, for the
// acceptance report's visual walkthrough. Read-only: it never talks to Slack.
// Supports the blocks karant.ai posts: header, section, context, actions
// (buttons, static selects, plain-text inputs), input, divider.

const EMOJI = {
  white_check_mark: "✅", large_orange_circle: "🟠", large_blue_circle: "🔵", hourglass: "⌛", hourglass_flowing_sand: "⏳",
  art: "🎨", arrows_counterclockwise: "🔄", warning: "⚠️", file_folder: "📁", x: "❌", lock: "🔒", heavy_check_mark: "✔️",
  red_circle: "🔴", leftwards_arrow_with_hook: "↩️", no_entry: "⛔", information_source: "ℹ️", speech_balloon: "💬", hammer_and_wrench: "🛠️", large_yellow_circle: "🟡", large_green_circle: "🟢", pushpin: "📌", memo: "📝", ballot_box_with_check: "☑️",
};

const esc = (text) => String(text ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Slack mrkdwn to HTML: links, mentions, dates, emoji, bold, italic, code.
export function mrkdwn(text, names = {}) {
  let out = esc(text);
  out = out.replace(/&lt;!date\^(\d+)\^[^|]*\|([^&]*)&gt;/g, (_, unix) => `<span class="sl-date">${new Date(Number(unix) * 1000).toISOString().slice(11, 16)} UTC</span>`);
  out = out.replace(/&lt;@([A-Z0-9]+)(?:\|([^&]*))?&gt;/g, (_, id, label) => `<span class="sl-mention">@${esc(label || names[id] || id)}</span>`);
  out = out.replace(/&lt;(https?:[^|&]+)\|([^&]*)&gt;/g, (_, url, label) => `<a class="sl-link" href="${url}" target="_blank" rel="noopener">${label}</a>`);
  out = out.replace(/&lt;(https?:[^&]+)&gt;/g, (_, url) => `<a class="sl-link" href="${url}" target="_blank" rel="noopener">${url}</a>`);
  out = out.replace(/:([a-z0-9_+-]+):/g, (whole, name) => EMOJI[name] ?? whole);
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/(^|[\s(])\*([^*\n]+)\*/g, "$1<b>$2</b>");
  out = out.replace(/(^|[\s(])_([^_\n]+)_/g, "$1<i>$2</i>");
  return out.replace(/\n/g, "<br>");
}

function element(el, names) {
  if (!el) return "";
  if (el.type === "button") {
    const style = el.style === "primary" ? " sl-primary" : el.style === "danger" ? " sl-danger" : "";
    return `<span class="sl-btn${style}" title="action_id: ${esc(el.action_id)}">${esc(el.text?.text ?? "")}</span>`;
  }
  if (el.type === "static_select" || el.type === "users_select" || el.type === "external_select") {
    const shown = el.initial_option?.text?.text ?? el.placeholder?.text ?? "Choose";
    return `<span class="sl-select" title="action_id: ${esc(el.action_id)}">${esc(shown)} ▾</span>`;
  }
  if (el.type === "plain_text_input") return `<span class="sl-input">${esc(el.placeholder?.text ?? "")}</span>`;
  if (el.type === "mrkdwn" || el.type === "plain_text") return mrkdwn(el.text, names);
  if (el.type === "image") return `<span class="sl-ctx">[image]</span>`;
  return "";
}

export function blocksHtml(blocks = [], names = {}) {
  return blocks.map((block) => {
    switch (block.type) {
      case "header":
        return `<div class="sl-header">${esc(block.text?.text)}</div>`;
      case "section": {
        const text = block.text ? `<div class="sl-text">${mrkdwn(block.text.text, names)}</div>` : "";
        const fields = (block.fields ?? []).map((f) => `<div class="sl-text">${mrkdwn(f.text, names)}</div>`).join("");
        const accessory = block.accessory ? `<div class="sl-actions">${element(block.accessory, names)}</div>` : "";
        return `<div class="sl-section">${text}${fields}${accessory}</div>`;
      }
      case "context":
        return `<div class="sl-ctx">${(block.elements ?? []).map((e) => element(e, names)).join(" ")}</div>`;
      case "actions":
        return `<div class="sl-actions">${(block.elements ?? []).map((e) => element(e, names)).join("")}</div>`;
      case "input":
        return `<div class="sl-section"><div class="sl-text"><b>${esc(block.label?.text ?? "")}</b></div>${element(block.element, names)}</div>`;
      case "divider":
        return `<hr class="sl-hr">`;
      default:
        return "";
    }
  }).join("");
}

// One message: who posted it, whether only one person sees it, and its body.
export function messageHtml({ who = "karant.ai", bot = true, ephemeral = false, text = "", blocks = null, edited = false, note = null, names = {} }) {
  const body = blocks?.length ? blocksHtml(blocks, names) : `<div class="sl-text">${mrkdwn(text, names)}</div>`;
  const initial = esc(who.replace(/^@/, "")[0]?.toUpperCase() ?? "?");
  return `<div class="sl-msg${ephemeral ? " sl-eph" : ""}">
  <div class="sl-av${bot ? "" : " sl-av-u"}">${initial}</div>
  <div class="sl-main"><div class="sl-who">${esc(who)}${bot ? ' <span class="sl-app">APP</span>' : ""}${ephemeral ? ' <span class="sl-only">Only visible to you</span>' : ""}${edited ? ' <span class="sl-edited">(edited)</span>' : ""}</div>${body}${note ? `<div class="sl-note">${esc(note)}</div>` : ""}</div>
</div>`;
}

export const SLACK_CSS = `
.sl-pane{background:#fff;color:#1d1c1d;border:1px solid #ddd;border-radius:8px;padding:6px 10px;font:15px/1.46 Lato,-apple-system,"Segoe UI",sans-serif}
.sl-pane .sl-label{font:700 11px system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#616061;padding:4px 0}
.sl-thread{border-left:3px solid #1264a3;padding-left:8px;margin-left:6px}
.sl-msg{display:grid;grid-template-columns:36px minmax(0,1fr);gap:8px;padding:6px 0}
.sl-eph{border:1.5px dashed #9aa4b2;border-radius:6px;padding:6px;background:#f8f8f8}
.sl-av{width:36px;height:36px;border-radius:6px;background:#4a154b;color:#fff;display:grid;place-items:center;font-weight:700}
.sl-av-u{background:#1264a3}
.sl-who{font-weight:900;font-size:15px}
.sl-app{font:700 10px system-ui;background:#e8e8e8;color:#616061;border-radius:3px;padding:1px 4px;vertical-align:middle}
.sl-only,.sl-edited{font-weight:400;font-size:12px;color:#616061}
.sl-header{font-weight:900;font-size:17px;margin:4px 0}
.sl-section{margin:3px 0}
.sl-text{overflow-wrap:anywhere}
.sl-ctx{font-size:12.5px;color:#616061;margin:3px 0;overflow-wrap:anywhere}
.sl-actions{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.sl-btn{display:inline-block;border:1px solid #c6c6c6;border-radius:4px;padding:3px 12px;font-weight:700;font-size:13px;background:#fff;color:#1d1c1d}
.sl-btn.sl-primary{background:#007a5a;border-color:#007a5a;color:#fff}
.sl-btn.sl-danger{color:#e01e5a;border-color:#e01e5a}
.sl-select{display:inline-block;border:1px solid #c6c6c6;border-radius:4px;padding:3px 10px;font-size:13px;background:#fff}
.sl-input{display:inline-block;border:1px solid #c6c6c6;border-radius:4px;padding:3px 10px;min-width:200px;font-size:13px;color:#888}
.sl-mention{background:#e8f5fa;color:#1264a3;border-radius:3px;padding:0 2px}
.sl-link{color:#1264a3}
.sl-date{border-bottom:1px dotted #888}
.sl-hr{border:0;border-top:1px solid #ddd}
.sl-note{font:12px system-ui;color:#8a6d00;background:#fff8db;border-radius:4px;padding:3px 6px;margin-top:4px}
.sl-pane code{background:#f6f6f6;border:1px solid #e0e0e0;border-radius:3px;padding:0 3px;font-size:12.5px;color:#c01343}
`;
