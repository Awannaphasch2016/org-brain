// C-002 Page renderer. Returns the calculator page and the "Page not found"
// page as complete HTML strings: no script, inline CSS, every value escaped.
import { formatDollars } from "./split.mjs";

const OPENING = Object.freeze({ bill: "", tip: "15", custom: "", people: "2" });
const TIPS = [
  ["10", "10%"],
  ["15", "15%"],
  ["20", "20%"],
  ["custom", "Custom"],
];

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

const STYLE = `
  body { margin: 0; font-family: system-ui, sans-serif; color: #1b1f2a; background: #ffffff; }
  main { box-sizing: border-box; width: 100%; padding: 16px; margin: 0 auto; }
  @media (min-width: 512px) { main { width: 480px; } }
  h1 { font-size: 24px; line-height: 32px; margin: 0 0 16px; }
  label, legend { display: block; font-weight: 500; margin: 12px 0 4px; }
  input[type="text"] { box-sizing: border-box; width: 100%; min-height: 44px; padding: 8px 12px; font-size: 16px; border: 1px solid #d5d9e1; border-radius: 8px; }
  input[aria-invalid="true"] { border-color: #c8312b; background: #fcebea; }
  fieldset { border: 0; padding: 0; margin: 0; }
  .tips { display: flex; flex-wrap: wrap; gap: 8px; }
  .tips label { display: flex; align-items: center; gap: 8px; min-height: 44px; min-width: 44px; padding: 0 12px; margin: 0; border: 1px solid #d5d9e1; border-radius: 8px; font-weight: 400; }
  .message { color: #c8312b; font-size: 14px; margin: 4px 0 0; }
  button { min-height: 44px; margin-top: 16px; padding: 0 20px; font-size: 16px; color: #fcfcfc; background: #2f5bd8; border: 0; border-radius: 8px; }
  :focus-visible { outline: 2px solid #2f5bd8; outline-offset: 2px; }
  .result { margin-top: 16px; padding: 16px; background: #f9fafb; border: 1px solid #e2e5eb; border-radius: 8px; }
  .result dt { color: #5b6272; }
  .result dd { margin: 0 0 8px; font-size: 18px; font-weight: 600; }
`;

function layout(title, body) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${STYLE}</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;
}

function field(name, label, values, errors) {
  const error = errors[name];
  const describedBy = error ? ` aria-describedby="${name}-message" aria-invalid="true"` : "";
  const message = error ? `\n<p class="message" id="${name}-message">${escapeHtml(error)}</p>` : "";
  return `<label for="${name}">${escapeHtml(label)}</label>
<input type="text" inputmode="decimal" id="${name}" name="${name}" value="${escapeHtml(values[name])}"${describedBy}>${message}`;
}

// FR-001, FR-003, FR-004, FR-005. With no arguments, the opening state.
export function renderPage({ values = OPENING, errors = {}, result = null } = {}) {
  const tips = TIPS.map(([value, label]) => `<label><input type="radio" name="tip" value="${value}"${values.tip === value ? " checked" : ""}> ${label}</label>`).join("\n");
  const panel = result
    ? `<section class="result" aria-label="Result">
<dl>
<dt>Tip</dt><dd>${formatDollars(result.tipCents)}</dd>
<dt>Total</dt><dd>${formatDollars(result.totalCents)}</dd>
<dt>Each person pays</dt><dd>${formatDollars(result.shareCents)}</dd>
</dl>
</section>`
    : "";
  return layout(
    "Bill Splitter",
    `<h1>Bill Splitter</h1>
<form method="post" action="/">
${field("bill", "Bill total ($)", values, errors)}
<fieldset>
<legend>Tip</legend>
<div class="tips">
${tips}
</div>
</fieldset>
${field("custom", "Custom tip (%)", values, errors)}
${field("people", "People", values, errors)}
<button type="submit">Split</button>
</form>
${panel}`,
  );
}

// FR-007.
export function renderNotFound() {
  return layout("Page not found", `<h1>Page not found</h1>\n<p><a href="/">Back to the calculator</a></p>`);
}
