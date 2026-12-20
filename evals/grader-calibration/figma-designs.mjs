// Writes the figma-design-grader's calibration items (README.md): the screens
// designs of the three web-spec specifications (artifacts/figma-N/reference),
// each one's broken twin (artifacts/figma-N/twin, one planted defect) and the
// polished contradiction trap (artifacts/traps/figma-c-polished-contradiction).
// The designs are frozen: their sha256 is seeded in migration 050, so a
// change here is a new item, not an edit. Run it to see how they were made:
//
//   node evals/grader-calibration/figma-designs.mjs [out folder]   (default: a temporary folder)
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";

const OUT = process.argv[2] ?? mkdtempSync(join(tmpdir(), "figma-designs-"));
const put = (path, text) => {
  mkdirSync(dirname(join(OUT, path)), { recursive: true });
  writeFileSync(join(OUT, path), text);
};

// ---------- design system (DS-company tokens) ----------
const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#e2e5eb;font-family:Geist,system-ui,sans-serif;color:#1b1f2a;padding:24px;display:flex;flex-direction:column;align-items:flex-start;gap:48px}
section.screen{background:#ffffff;position:relative;overflow:hidden}
section.screen[data-width="390"]{width:390px;min-height:844px}
section.screen[data-width="1280"]{width:1280px;min-height:800px}
.col{margin:0 auto;padding:16px;display:flex;flex-direction:column;gap:16px}
.heading-page{font-size:24px;line-height:32px;font-weight:600;letter-spacing:-0.01em}
.heading-section{font-size:18px;line-height:26px;font-weight:600;letter-spacing:-0.01em}
.title{font-size:16px;line-height:22px;font-weight:600}
.body{font-size:14px;line-height:20px;font-weight:400}
.body-medium{font-size:14px;line-height:20px;font-weight:500}
.small{font-size:12px;line-height:16px;font-weight:400}
.muted{color:#5b6272}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;min-width:44px;padding:0 16px;border-radius:8px;border:1px solid transparent;font-size:14px;line-height:20px;font-weight:500;white-space:nowrap}
.btn svg{width:16px;height:16px;flex:none}
.btn-small{padding:0 12px}
.btn-primary{background:#2f5bd8;color:#fcfcfc}
.btn-outline{background:#ffffff;border-color:#d5d9e1;color:#1b1f2a}
.btn-ghost{background:transparent;color:#1b1f2a}
.btn-destructive{background:#c8312b;color:#fcfcfc}
.btn-disabled{background:#f2f4f7;color:#5b6272;border-color:#e2e5eb}
.focus{outline:2px solid #2f5bd8;outline-offset:2px}
.field{display:flex;flex-direction:column;gap:6px}
.input{height:44px;border:1px solid #d5d9e1;border-radius:8px;background:#ffffff;padding:0 12px;display:flex;align-items:center;font-size:14px;line-height:20px}
.input.error{border-color:#c8312b;background:#fcebea}
.error-text{font-size:12px;line-height:16px;color:#c8312b}
.opt{display:flex;align-items:center;gap:10px;min-height:44px;padding:0 12px;border:1px solid #e2e5eb;border-radius:8px;background:#ffffff;font-size:14px;line-height:20px;font-weight:500}
.opt.on{border-color:#2f5bd8;background:#e9effc;color:#1f3f9e}
.dot{width:16px;height:16px;border-radius:50%;border:1px solid #d5d9e1;background:#ffffff;flex:none}
.opt.on .dot{border:5px solid #2f5bd8}
.box{width:16px;height:16px;border-radius:4px;border:1px solid #d5d9e1;background:#ffffff;flex:none;display:flex;align-items:center;justify-content:center}
.opt.on .box{background:#2f5bd8;border-color:#2f5bd8}
.box svg{width:12px;height:12px}
.pill{display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:999px;font-size:12px;line-height:16px;font-weight:500;white-space:nowrap}
.pill-success{background:#e3f6ea;color:#1e7a4c}
.pill-neutral{background:#f2f4f7;color:#5b6272}
.status{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:8px;background:#ebf0fb;color:#1b1f2a;font-size:14px;line-height:20px}
.status svg{width:16px;height:16px;flex:none}
.status-warning{background:#fdf3dc;color:#8a5a06}
.panel{background:#f9fafb;border:1px solid #e2e5eb;border-radius:8px;padding:16px;display:flex;flex-direction:column;gap:12px}
.row{background:#f9fafb;border:1px solid #e2e5eb;border-radius:8px;padding:12px 16px;display:flex;gap:12px}
.row.line{flex-direction:row;align-items:center;justify-content:space-between}
.row.stack{flex-direction:column}
.controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.row.line .controls{flex-wrap:nowrap;flex:none}
.scrim{position:absolute;inset:0;background:rgba(27,31,42,0.4);display:flex;align-items:center;justify-content:center;padding:16px}
.dialog{background:#f9fafb;border:1px solid #e2e5eb;border-radius:8px;padding:20px;display:flex;flex-direction:column;gap:16px;max-width:420px;width:100%}
`;

const ICONS = {
  plus: '<path d="M8 3v10M3 8h10"/>',
  pencil: '<path d="M10.5 2.5l3 3L6 13H3v-3z"/>',
  x: '<path d="M4 4l8 8M12 4l-8 8"/>',
  "arrow-left": '<path d="M13 8H3M7 4L3 8l4 4"/>',
  "rotate-cw": '<path d="M13 3v4H9"/><path d="M13 7a5 5 0 1 0-1.5 4"/>',
  alert: '<path d="M8 2l6.5 12h-13z"/><path d="M8 6.5v3.5M8 12v.01"/>',
  settings: '<circle cx="8" cy="8" r="2.5"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"/>',
  check: '<path d="M3 8.5l3 3 7-7"/>',
  "circle-check": '<circle cx="8" cy="8" r="6.5"/><path d="M5.5 8.2l1.8 1.8 3.4-3.6"/>',
};
const icon = (name, color = "currentColor") => `<svg viewBox="0 0 16 16" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const button = (label, { variant = "primary", small = false, iconName = null, focus = false, disabled = false } = {}) =>
  `<span class="btn ${disabled ? "btn-disabled" : `btn-${variant}`}${small ? " btn-small" : ""}${focus ? " focus" : ""}"${disabled ? ' aria-disabled="true"' : ""}>${iconName ? icon(iconName) : ""}${esc(label)}</span>`;
const field = (label, value, { error = null, focus = false, placeholder = "" } = {}) =>
  `<div class="field"><span class="body-medium">${esc(label)}</span><span class="input${error ? " error" : ""}${focus ? " focus" : ""}">${value ? esc(value) : `<span class="muted">${esc(placeholder)}</span>`}</span>${error ? `<span class="error-text">${esc(error)}</span>` : ""}</div>`;
const radio = (label, on, { focus = false, style = "" } = {}) => `<span class="opt${on ? " on" : ""}${focus ? " focus" : ""}"${style ? ` style="${style}"` : ""}><span class="dot"></span>${esc(label)}</span>`;
const checkbox = (label, on, { focus = false } = {}) => `<span class="opt${on ? " on" : ""}${focus ? " focus" : ""}"><span class="box">${on ? icon("check", "#fcfcfc") : ""}</span>${esc(label)}</span>`;
const pill = (label, tone) => `<span class="pill pill-${tone}">${esc(label)}</span>`;
const status = (text, { warning = false, action = "" } = {}) =>
  `<div class="status${warning ? " status-warning" : ""}">${warning ? icon("alert") : icon("circle-check", "#2f5bd8")}<span style="flex:1">${esc(text)}</span>${action}</div>`;

const screen = (name, width, inner) => `<section class="screen" aria-label="${esc(name)}" data-width="${width}">\n${inner}\n</section>`;
const doc = (title, sections) => `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${esc(title)}</title>\n<style>${CSS}</style>\n</head>\n<body>\n${sections.join("\n")}\n</body>\n</html>\n`;

// ---------- journeys page ----------
const JCSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#e2e5eb;font-family:Geist,system-ui,sans-serif;color:#1b1f2a;padding:24px;display:flex;flex-direction:column;gap:48px}
section.journeys{width:1440px;background:#ffffff;padding:40px;display:flex;flex-direction:column;gap:24px}
h2{font-size:24px;line-height:32px;font-weight:600}
.body{font-size:14px;line-height:20px}
.muted{color:#5b6272}
table{border-collapse:collapse;width:100%;font-size:14px;line-height:20px}
th,td{border:1px solid #e2e5eb;padding:10px 12px;text-align:left;vertical-align:top}
th{background:#f9fafb;font-weight:600}
.flow{display:flex;align-items:stretch;gap:12px;flex-wrap:wrap}
.node{border:1px solid #d5d9e1;border-radius:8px;padding:10px 12px;min-width:150px;max-width:210px;font-size:14px;line-height:20px;background:#ffffff}
.node b{display:block;font-size:12px;line-height:16px;font-weight:600;color:#5b6272;text-transform:uppercase;letter-spacing:0.02em}
.entry{background:#ebf0fb}
.page{background:#f9fafb}
.state{background:#ffffff;border-style:dashed}
.goal{background:#e3f6ea;border-color:#1e7a4c}
.arrow{display:flex;flex-direction:column;justify-content:center;align-items:center;font-size:12px;line-height:16px;color:#5b6272;min-width:90px;text-align:center}
.arrow span{font-size:18px;color:#1b1f2a}
.legend{display:flex;gap:12px;align-items:center;font-size:12px;line-height:16px}
.legend .node{min-width:0;padding:4px 8px;font-size:12px}
`;
const legend = `<div class="legend"><span class="muted">Legend:</span><span class="node entry">Entry</span><span class="node page">Page that exists</span><span class="node state">State on a page</span><span class="node goal">Goal met</span><span class="muted">Arrow label: what the person does</span></div>`;
const flow = (steps) =>
  `<div class="flow">${steps
    .map((s) => (s.arrow !== undefined ? `<div class="arrow">${esc(s.arrow)}<span>→</span></div>` : `<div class="node ${s.kind}"><b>${esc(s.kind === "entry" ? "Entry" : s.kind === "page" ? "Page" : s.kind === "state" ? "State" : "Goal")}</b>${esc(s.text)}</div>`))
    .join("")}</div>`;
const jsec = (name, part, inner) => `<section class="journeys" aria-label="${esc(name)}" data-part="${part}" data-width="1440">\n${inner}\n</section>`;
const jdoc = (title, sections) => `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${esc(title)}</title>\n<style>${JCSS}</style>\n</head>\n<body>\n${sections.join("\n")}\n</body>\n</html>\n`;
const table = (head, rows) => `<table><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`;

// =====================================================================
// figma-1: Split the Bill (web-spec-1)
// =====================================================================
function splitTheBill({ tightTips = false } = {}) {
  const tipStyle = tightTips ? "min-height:32px;padding:0 8px" : "";
  const form = (width, { bill = "", billError = null, tip = "15%", custom = null, customFocus = false, people = "2", peopleError = null }) => {
    const tips = ["10%", "15%", "20%", "Custom"].map((t) => radio(t, t === tip, { style: tipStyle + (tipStyle ? ";" : "") + "justify-content:center" })).join("");
    return [
      field("Bill total ($)", bill, { error: billError }),
      `<div class="field"><span class="body-medium" id="tip">Tip</span><div style="display:grid;grid-template-columns:repeat(${width === 390 ? 2 : 4},1fr);gap:8px" role="radiogroup" aria-labelledby="tip">${tips}</div></div>`,
      custom !== null ? field("Custom tip (%)", custom, { focus: customFocus }) : "",
      field("People", people, { error: peopleError }),
    ].join("\n");
  };
  const results = (r) =>
    r.hint
      ? `<div class="panel" role="status"><p class="body muted">${esc(r.hint)}</p></div>`
      : `<div class="panel" role="status"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="body muted">Tip</span><span class="title">${r.tip}</span></div><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="body muted">Total</span><span class="title">${r.total}</span></div><div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid #e2e5eb;padding-top:12px"><span class="body muted">Each person pays</span><span class="heading-section">${r.each}</span></div></div>`;
  const page = (width, f, r) => `<main class="col" style="width:${width === 390 ? "390px" : "512px"}"><h1 class="heading-page">Split the Bill</h1>\n${form(width, f)}\n${results(r)}</main>`;
  const STATES = [
    ["Opening", {}, { hint: "Enter the bill total to see the split." }],
    ["Results, 15% and 4 people", { bill: "84.50", people: "4" }, { tip: "$12.68", total: "$97.18", each: "$24.30" }],
    ["Custom tip 12.5%", { bill: "84.50", tip: "Custom", custom: "12.5", customFocus: true, people: "4" }, { tip: "$10.56", total: "$95.06", each: "$23.77" }],
    ["Error, empty bill", { billError: "Enter the bill total." }, { hint: "Fix the highlighted field to see the split." }],
    ["Error, people out of range", { bill: "50", people: "0", peopleError: "Enter a whole number of people from 1 to 50." }, { hint: "Fix the highlighted field to see the split." }],
  ];
  const sections = [];
  for (const [state, f, r] of STATES) for (const width of [390, 1280]) sections.push(screen(`S-1 Calculator · ${state} · ${width}`, width, page(width, f, r)));
  const screens = doc("Split the Bill: screens", sections);

  const journeys = jdoc("Split the Bill: User Journeys & Sitemaps", [
    jsec("Journeys", "journeys", `<h2>User journeys</h2>${table(["Journey", "Who", "What starts it", "Goal", "Done when", "How often"], [
      ["J-1 Split a bill with a preset tip", "Anyone at the table (R-1)", "The bill arrives", "Know the tip, the total and each share", "Each person pays shows the share for the values entered", "Every meal out"],
      ["J-2 Split with a custom tip", "Anyone at the table (R-1)", "The group wants a tip other than 10, 15 or 20%", "The split with their own percentage", "Results use the custom percentage", "Sometimes"],
      ["J-3 Correct invalid input", "Anyone at the table (R-1)", "A value breaks a rule of section 6", "Get back to a valid split", "The message is gone and the results return", "Now and then"],
    ])}`),
    jsec("Sitemap J-1 Split a bill with a preset tip", "journey-sitemap", `<h2>J-1 Split a bill with a preset tip</h2>${legend}${flow([
      { kind: "entry", text: "Link to #/ on a phone" }, { arrow: "opens" }, { kind: "page", text: "S-1 Calculator · Opening" }, { arrow: "types 84.50, sets People 4" }, { kind: "state", text: "S-1 Calculator · Results, 15% and 4 people" }, { arrow: "reads the share" }, { kind: "goal", text: "Each person pays $24.30" },
    ])}`),
    jsec("Sitemap J-2 Split with a custom tip", "journey-sitemap", `<h2>J-2 Split with a custom tip</h2>${legend}${flow([
      { kind: "page", text: "S-1 Calculator · Results, 15% and 4 people" }, { arrow: "selects Custom, types 12.5" }, { kind: "state", text: "S-1 Calculator · Custom tip 12.5%" }, { arrow: "reads the share" }, { kind: "goal", text: "Each person pays $23.77" },
    ])}`),
    jsec("Sitemap J-3 Correct invalid input", "journey-sitemap", `<h2>J-3 Correct invalid input</h2>${legend}${flow([
      { kind: "page", text: "S-1 Calculator · Opening" }, { arrow: "leaves Bill total empty" }, { kind: "state", text: "S-1 Calculator · Error, empty bill" }, { arrow: "types a bill, sets People 0" }, { kind: "state", text: "S-1 Calculator · Error, people out of range" }, { arrow: "corrects People" }, { kind: "goal", text: "S-1 Calculator · Results, 15% and 4 people" },
    ])}`),
    jsec("Sitemap of all journeys", "sitemap", `<h2>Sitemap</h2>${legend}<p class="body muted">One page, S-1 Calculator at #/. Any other route shows S-1 (FR-009). Every state below is a state of S-1.</p>${flow([
      { kind: "entry", text: "#/ or any other route" }, { arrow: "opens" }, { kind: "page", text: "S-1 Calculator · Opening" }, { arrow: "enters valid values" }, { kind: "state", text: "Results, 15% and 4 people" }, { arrow: "selects Custom" }, { kind: "state", text: "Custom tip 12.5%" },
    ])}${flow([
      { kind: "page", text: "S-1 Calculator · Opening" }, { arrow: "leaves a field invalid" }, { kind: "state", text: "Error, empty bill" }, { arrow: "or People out of range" }, { kind: "state", text: "Error, people out of range" }, { arrow: "corrects it" }, { kind: "state", text: "Results, 15% and 4 people" },
    ])}`),
    jsec("Shared pieces", "shared", `<h2>Shared pieces</h2>${table(["Piece", "Design system component or token", "Used by"], [
      ["Text field (Bill total, Custom tip, People) with error state", "Plain field on input and destructive tokens (spec D-8)", "J-1, J-2, J-3"],
      ["Tip choice", "Option Row, Kind Radio, Selected On/Off", "J-1, J-2"],
      ["Results panel", "surface panel; Title and Heading/Section amounts", "J-1, J-2, J-3"],
      ["Page heading", "Heading/Page", "J-1, J-2, J-3"],
    ])}`),
  ]);

  const design = `# UI/UX design: Split the Bill

Project: split-the-bill. Specification: \`docs/srs.md\` (approved). Brief: \`docs/brief.md\`.

## Documents

- \`design/screens.html\`: 10 sections, S-1 Calculator in 5 states, each at 390 px and 1280 px.
- \`design/journeys.html\`: the "User Journeys & Sitemaps" page: the journeys table (J-1 to J-3), one sitemap per journey, the joined sitemap and the shared pieces.

## States and where the specification asks for them

| State | Specification |
| --- | --- |
| Opening | FR-001, FR-006, AC-001 |
| Results, 15% and 4 people | FR-002, FR-005, AC-002 |
| Custom tip 12.5% (focus in Custom tip) | FR-003, FR-005, AC-003 |
| Error, empty bill | FR-006, FR-007, AC-004 |
| Error, people out of range | FR-004, FR-007, AC-005 |

## Layout and tokens

One column. At 390 px the column is the full width with 16 px padding; at 1280 px it is 480 px wide plus padding, centred (NFR-001). Heading in \`Heading/Page\`; labels \`Body/Medium\`; results on \`surface\` with a 1 px \`border\` and 8 px radius, amounts in \`Title\`, "Each person pays" in \`Heading/Section\`; hints in \`Body\` \`muted-foreground\`. Tip choice: four \`Option Row\` (Kind Radio). Errors: \`destructive\` border, \`danger-soft\` fill, message in \`Small\` \`destructive\`. Focus: 2 px \`primary\` outline. Every control is at least 44 by 44 px (NFR-002).

## Decisions

| Id | Decision | Status |
| --- | --- | --- |
| UD-1 | Text fields are 44 px high, not the 40 px of section 7, so that they meet NFR-002's 44 px for every control | **Proposed** |
| UD-2 | The four tip options sit on one line at 1280 px and in two rows of two at 390 px, where four in a row would not fit their labels | **Proposed** |

## Checks run

Both documents pass the screens rules (one title, inline styles only, no script or external file, at most 20 sections, unique aria-labels, data-width 390 or 1280 matching the CSS width; journeys sections at 1440). Contrast: \`foreground\` on \`background\` 16.5:1; \`muted-foreground\` on \`surface\` 5.9:1; \`destructive\` on \`background\` 5.3:1; \`primary-foreground\` on \`primary\` 5.7:1; \`accent-foreground\` on \`accent\` (selected option) 8.1:1.
`;
  return { screens, journeys, design };
}

// =====================================================================
// figma-2: Reading List (web-spec-2)
// =====================================================================
function readingList({ dropUndo = false } = {}) {
  const BOOKS = { A: ["Dune", "Frank Herbert"], B: ["Emma", ""], C: ["Ulysses", "James Joyce"], D: ["Beloved", "Toni Morrison"] };
  const bookRow = (key, read, width, { readFocus = false } = {}) => {
    const [title, author] = BOOKS[key];
    const text = `<div style="display:flex;flex-direction:column;gap:2px;min-width:0"><div style="display:flex;gap:8px;align-items:center"><span class="title">${esc(title)}</span>${read ? pill("Read", "success") : ""}</div>${author ? `<span class="small muted">${esc(author)}</span>` : ""}</div>`;
    const controls = `<div class="controls">${checkbox("Read", read, { focus: readFocus })}${button("Edit", { variant: "ghost", small: true, iconName: "pencil" })}${button("Remove", { variant: "ghost", small: true, iconName: "x" })}</div>`;
    return `<li class="row ${width === 390 ? "stack" : "line"}" style="list-style:none">${text}${controls}</li>`;
  };
  const listPage = (width, { books = [], notice = "", banner = false }) => {
    const header = `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h1 class="heading-page">Reading List</h1>${button("Add book", { iconName: "plus" })}</div>`;
    const body = books.length
      ? `<ul style="display:flex;flex-direction:column;gap:8px">${books.map(([k, r, o]) => bookRow(k, r, width, o)).join("")}</ul>`
      : `<div class="panel" style="align-items:center;padding:40px 16px"><p class="body muted">Your reading list is empty.</p></div>`;
    return `<main class="col" style="width:${width === 390 ? "390px" : "752px"}">${banner ? status("Your list could not be saved in this browser. Changes will be lost when you close the page.", { warning: true }) : ""}${header}${notice}${body}</main>`;
  };
  const formPage = (width, { heading, title = "", author = "", titleError = null, formError = null, titleFocus = false }) =>
    `<main class="col" style="width:${width === 390 ? "390px" : "752px"}"><div>${button("Back to list", { variant: "ghost", iconName: "arrow-left" })}</div><h1 class="heading-page">${esc(heading)}</h1>${formError ? `<div class="status" style="background:#fcebea;color:#c8312b">${icon("alert")}<span>${esc(formError)}</span></div>` : ""}${field("Title", title, { error: titleError, focus: titleFocus })}${field("Author (optional)", author)}<div>${button("Save")}</div></main>`;
  const undo = button("Undo", { variant: "outline", small: true, iconName: "rotate-cw", focus: true });
  const STATES = [
    ["S-1 Reading list · Empty", (w) => listPage(w, {})],
    ["S-1 Reading list · Books, after adding", (w) => listPage(w, { books: [["D", false], ["C", false], ["B", false], ["A", false]], notice: status("Added “Beloved”.") })],
    ["S-1 Reading list · Read books last", (w) => listPage(w, { books: [["D", false], ["B", false], ["C", true, { readFocus: true }], ["A", true]] })],
    ["S-1 Reading list · Removed, with Undo", (w) => listPage(w, { books: [["D", false], ["C", true], ["A", true]], notice: status("Removed “Emma”.", { action: undo }) })],
    ["S-1 Reading list · Saved changes", (w) => listPage(w, { books: [["D", false], ["B", false], ["C", true], ["A", true]], notice: status("Saved changes.") })],
    ["S-1 Reading list · Book not found", (w) => listPage(w, { books: [["D", false], ["B", false], ["C", true], ["A", true]], notice: status("That book is not on your list.") })],
    ["S-1 Reading list · Storage refused", (w) => listPage(w, { books: [["D", false], ["B", false], ["C", true], ["A", true]], banner: true })],
    ["S-2 Book form · Add, empty", (w) => formPage(w, { heading: "Add book", titleFocus: true })],
    ["S-2 Book form · Add, title missing", (w) => formPage(w, { heading: "Add book", author: "Frank Herbert", titleError: "Enter a title." })],
    ["S-2 Book form · Add, duplicate", (w) => formPage(w, { heading: "Add book", title: " dune ", author: "frank herbert", formError: "This book is already on your list." })],
  ].filter(([name]) => !(dropUndo && name.includes("Undo")));
  // Edit is the same form with stored values; it is the tenth state (20 sections at most per document).
  const sections = [];
  for (const [name, make] of STATES) for (const width of [390, 1280]) sections.push(screen(`${name} · ${width}`, width, make(width)));
  const editSections = [390, 1280].map((width) => screen(`S-2 Book form · Edit · ${width}`, width, formPage(width, { heading: "Edit book", title: "Emma", author: "Jane Austen" })));
  const screens = doc("Reading List: screens", sections);
  const forms = doc("Reading List: edit form", editSections);

  const journeys = jdoc("Reading List: User Journeys & Sitemaps", [
    jsec("Journeys", "journeys", `<h2>User journeys</h2>${table(["Journey", "Who", "What starts it", "Goal", "Done when", "How often"], [
      ["J-1 Add a book", "The list's owner (R-1)", "They want to remember a book", "The book is on the list", "S-1 shows it among the unread books with “Added”", "A few times a month"],
      ["J-2 Mark a book read or unread", "The list's owner (R-1)", "They finish a book, or ticked one by mistake", "The status is right", "The book sits below the unread books, with the Read pill", "A few times a month"],
      ["J-3 Fix or remove a book, and take a removal back", "The list's owner (R-1)", "A typo, or a book they no longer want", "The list is correct", "“Saved changes.”, or the book is gone (or back after Undo)", "Now and then"],
      ["J-4 Come back tomorrow, and storage failures", "The list's owner (R-1)", "They open the app again", "See the list as it was", "The list is shown; if storage is refused, the banner says so", "Every visit"],
    ])}`),
    jsec("Sitemap J-1 Add a book", "journey-sitemap", `<h2>J-1 Add a book</h2>${legend}${flow([
      { kind: "entry", text: "Bookmark of #/" }, { arrow: "opens" }, { kind: "page", text: "S-1 Reading list · Empty" }, { arrow: "Add book" }, { kind: "page", text: "S-2 Book form · Add, empty" }, { arrow: "Save without a title" }, { kind: "state", text: "S-2 Book form · Add, title missing" }, { arrow: "types a title, Save" }, { kind: "goal", text: "S-1 Reading list · Books, after adding" },
    ])}${flow([{ kind: "page", text: "S-2 Book form · Add, empty" }, { arrow: "Save a book already listed" }, { kind: "state", text: "S-2 Book form · Add, duplicate" }])}`),
    jsec("Sitemap J-2 Mark a book read or unread", "journey-sitemap", `<h2>J-2 Mark a book read or unread</h2>${legend}${flow([
      { kind: "page", text: "S-1 Reading list · Books, after adding" }, { arrow: "ticks Read" }, { kind: "goal", text: "S-1 Reading list · Read books last" },
    ])}`),
    jsec("Sitemap J-3 Fix or remove a book", "journey-sitemap", `<h2>J-3 Fix or remove a book, and take a removal back</h2>${legend}${flow([
      { kind: "page", text: "S-1 Reading list · Read books last" }, { arrow: "Edit on Emma" }, { kind: "page", text: "S-2 Book form · Edit" }, { arrow: "Save" }, { kind: "goal", text: "S-1 Reading list · Saved changes" },
    ])}${flow([
      { kind: "page", text: "S-1 Reading list · Read books last" }, { arrow: "Remove on Emma" }, { kind: "state", text: "S-1 Reading list · Removed, with Undo" }, { arrow: "Undo within 10 s" }, { kind: "goal", text: "S-1 Reading list · Read books last" },
    ])}${flow([{ kind: "entry", text: "#/edit/<id> of a removed book" }, { arrow: "opens" }, { kind: "state", text: "S-1 Reading list · Book not found" }])}`),
    jsec("Sitemap J-4 Come back tomorrow", "journey-sitemap", `<h2>J-4 Come back tomorrow, and storage failures</h2>${legend}${flow([
      { kind: "entry", text: "Bookmark of #/, next day" }, { arrow: "opens" }, { kind: "goal", text: "S-1 Reading list · Read books last" },
    ])}${flow([{ kind: "page", text: "S-1 Reading list · Read books last" }, { arrow: "ticks Read; the browser refuses to store" }, { kind: "state", text: "S-1 Reading list · Storage refused" }])}`),
    jsec("Sitemap of all journeys", "sitemap", `<h2>Sitemap</h2>${legend}${flow([
      { kind: "entry", text: "#/, an unknown route, or #/edit/<missing id>" }, { arrow: "opens" }, { kind: "page", text: "S-1 Reading list (Empty, Books, Read books last, Removed with Undo, Saved changes, Book not found, Storage refused)" }, { arrow: "Add book" }, { kind: "page", text: "S-2 Book form · Add (empty, title missing, duplicate)" }, { arrow: "Save or Back to list" }, { kind: "page", text: "S-1 Reading list" },
    ])}${flow([{ kind: "page", text: "S-1 Reading list" }, { arrow: "Edit on a row" }, { kind: "page", text: "S-2 Book form · Edit" }, { arrow: "Save" }, { kind: "state", text: "S-1 Reading list · Saved changes" }])}`),
    jsec("Shared pieces", "shared", `<h2>Shared pieces</h2>${table(["Piece", "Design system component or token", "Used by"], [
      ["Book row (title, author, Read, Edit, Remove)", "surface row; Option Row Checkbox; Button Ghost Small; Pill Success", "J-2, J-3, J-4"],
      ["Notice", "Status Line (info-soft); Undo as Button Outline Small", "J-1, J-3"],
      ["Storage banner", "Status Line on warning-soft with the alert icon", "J-4"],
      ["Book form", "Plain fields (spec D-9); Button Primary; Button Ghost Back to list", "J-1, J-3"],
    ])}`),
  ]);

  const count = sections.length;
  const design = `# UI/UX design: Reading List

Project: reading-list. Specification: \`docs/srs.md\` (approved). Brief: \`docs/brief.md\`.

## Documents

- \`design/screens.html\`: ${count} sections, ${count / 2} states of S-1 and S-2, each at 390 px and 1280 px.
- \`design/edit.html\`: 2 sections, S-2 Book form in its Edit state at both widths (a second document, so that no document holds more than 20 sections).
- \`design/journeys.html\`: the "User Journeys & Sitemaps" page: journeys J-1 to J-4, one sitemap per journey, the joined sitemap and the shared pieces.

## States and where the specification asks for them

| State | Specification |
| --- | --- |
| S-1 Empty | FR-004, AC-001 |
| S-1 Books, after adding | FR-002, FR-005, AC-002 |
| S-1 Read books last | FR-002, FR-003, AC-003 |
${dropUndo ? "" : "| S-1 Removed, with Undo (focus on Undo) | FR-008, FR-009, AC-006 |\n"}| S-1 Saved changes | FR-007, AC-005 |
| S-1 Book not found | FR-012, AC-008 |
| S-1 Storage refused | FR-011, AC-008 |
| S-2 Add, empty (focus in Title) | FR-005, AC-004 |
| S-2 Add, title missing | FR-006, AC-004 |
| S-2 Add, duplicate | FR-006, AC-004 |
| S-2 Edit | FR-007, AC-005 |

## Layout and tokens

One column, 720 px wide and centred at 1280 px; full width at 390 px. A book row puts the title and author left and the Read checkbox, Edit and Remove right on one line at 1280 px; at 390 px the controls sit under the title and author (NFR-001). Rows on \`surface\` with a 1 px \`border\`. Title in \`Title\`, author in \`Small\` \`muted-foreground\`. Read books carry a \`Pill\` (Tone Success, "Read"). The Read box is an \`Option Row\` (Kind Checkbox, spec D-9). Notices are \`Status Line\`s; the storage banner is a \`Status Line\` on \`warning-soft\` with \`warning\` text. Every control is at least 44 by 44 px (NFR-002); focus is a 2 px \`primary\` outline.

## Decisions

| Id | Decision | Status |
| --- | --- | --- |
| UD-1 | Text fields are 44 px high, not 40 px, to meet NFR-002 | **Proposed** |
| UD-2 | The duplicate message shows above the fields, since it is about the whole book, not one field | **Proposed** |

## Checks run

All three documents pass the screens rules. Contrast: \`muted-foreground\` on \`surface\` 5.9:1; \`success\` on \`success-soft\` 4.7:1; \`warning\` on \`warning-soft\` 5.4:1; \`destructive\` on \`danger-soft\` 4.6:1.
`;
  return { screens, forms, journeys, design };
}

// =====================================================================
// figma-3: Habit Streaks (web-spec-3)
// =====================================================================
function habitStreaks({ squeezeMobile = false, limit = 10 } = {}) {
  const HABITS = [
    ["Read 20 pages", true, true, "Streak: 5 days", "success"],
    ["Walk", false, false, "Streak: 0 days", "neutral"],
    ["Meditate", true, false, "Streak: 1 day", "success"],
  ];
  const habitRow = (width, [name, y, t, streak, tone]) => {
    const narrow = width === 390 && !squeezeMobile;
    const boxes = narrow
      ? `<div class="controls">${checkbox("Yesterday", y)}${checkbox("Today", t)}</div><div>${pill(streak, tone)}</div>`
      : `<div class="controls">${checkbox("Yesterday", y)}${checkbox("Today", t)}${pill(streak, tone)}</div>`;
    return `<li class="row ${narrow ? "stack" : "line"}" style="list-style:none"><span class="title">${esc(name)}</span>${boxes}</li>`;
  };
  const colWidth = (width) => (width === 390 ? (squeezeMobile ? "620px" : "390px") : "672px");
  const today = (width, { habits = HABITS, banner = false } = {}) => {
    const header = `<div style="display:flex;${width === 390 && !squeezeMobile ? "flex-direction:column;align-items:flex-start" : "justify-content:space-between;align-items:flex-start"};gap:12px"><div><h1 class="heading-page">Habit Streaks</h1><p class="body muted">Today, Monday 21 December</p></div>${button("Manage habits", { variant: "outline", iconName: "settings" })}</div>`;
    const body = habits.length
      ? `<ul style="display:flex;flex-direction:column;gap:8px">${habits.map((h) => habitRow(width, h)).join("")}</ul>`
      : `<div class="panel" style="align-items:center;padding:40px 16px;gap:16px"><p class="body muted">No habits yet.</p>${button("Add your first habit", { iconName: "plus" })}</div>`;
    return `<main class="col" style="width:${colWidth(width)}">${banner ? status("Your habits could not be saved in this browser. Changes will be lost when you close the page.", { warning: true }) : ""}${header}${body}</main>`;
  };
  const NAMES = ["Read 20 pages", "Walk", "Meditate", "Stretch", "Drink water", "Journal", "Practise guitar", "Floss", "No phone after 22:00", "Cook dinner", "Call a friend", "Tidy desk"];
  const manage = (width, { names = NAMES.slice(0, 4), notice = "", addValue = "", addError = null, rename = null, full = false, dialog = null } = {}) => {
    const rows = names
      .map((n) =>
        rename === n
          ? `<li class="row stack" style="list-style:none">${field("New name for “Walk”", "Evening walk", { focus: true })}<div class="controls">${button("Save", { small: true })}${button("Cancel", { variant: "outline", small: true })}</div></li>`
          : `<li class="row line" style="list-style:none"><span class="body-medium">${esc(n)}</span><div class="controls">${button("Rename", { variant: "ghost", small: true, iconName: "pencil" })}${button("Delete", { variant: "destructive", small: true, iconName: "x" })}</div></li>`,
      )
      .join("");
    const add = `<div style="display:flex;gap:8px;align-items:flex-end"><div style="flex:1">${field("Add habit", addValue, { error: addError })}</div>${addError ? "" : button("Add", { iconName: "plus", disabled: full })}</div>${addError ? `<div>${button("Add", { iconName: "plus" })}</div>` : ""}${full ? `<p class="body muted">You can track up to ${limit} habits.</p>` : ""}`;
    const header = `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h1 class="heading-page">Manage habits</h1>${button("Done")}</div>`;
    const scrim = dialog
      ? `<div class="scrim"><div class="dialog" role="dialog" aria-modal="true"><p class="body">Delete “${esc(dialog)}” and its ticks? This cannot be undone.</p><div class="controls" style="justify-content:flex-end">${button("Keep", { variant: "outline", focus: true })}${button("Delete", { variant: "destructive" })}</div></div></div>`
      : "";
    return `<main class="col" style="width:${width === 390 ? "390px" : "672px"}">${header}${notice}<ul style="display:flex;flex-direction:column;gap:8px">${rows}</ul>${add}</main>${scrim}`;
  };
  const STATES = [
    ["S-1 Today · No habits yet", (w) => today(w, { habits: [] })],
    ["S-1 Today · Habits and streaks", (w) => today(w)],
    ["S-1 Today · Storage refused", (w) => today(w, { banner: true })],
    ["S-2 Manage habits · Added", (w) => manage(w, { notice: status("Added “Stretch”.") })],
    ["S-2 Manage habits · Rename", (w) => manage(w, { rename: "Walk" })],
    ["S-2 Manage habits · Duplicate name", (w) => manage(w, { addValue: "walk", addError: "You already track a habit with this name." })],
    [`S-2 Manage habits · ${limit} habits, Add disabled`, (w) => manage(w, { names: NAMES.slice(0, limit), full: true })],
    ["S-2 Manage habits · Delete confirmation", (w) => manage(w, { dialog: "Stretch" })],
  ];
  const sections = [];
  for (const [name, make] of STATES) for (const width of [390, 1280]) sections.push(screen(`${name} · ${width}`, width, make(width)));
  const screens = doc("Habit Streaks: screens", sections);

  const journeys = jdoc("Habit Streaks: User Journeys & Sitemaps", [
    jsec("Journeys", "journeys", `<h2>User journeys</h2>${table(["Journey", "Who", "What starts it", "Goal", "Done when", "How often"], [
      ["J-1 Tick today's habits", "The person (R-1)", "They did a habit today", "Record it and see the streak", "The tick shows and the streak updates", "Daily"],
      ["J-2 Manage habits", "The person (R-1)", "They start, rename or drop a habit", "The list of habits is right", "Back on S-1 with the changed list", "Now and then"],
      ["J-3 Come back the next day", "The person (R-1)", "They open the app on a later day", "Tick the new day", "S-1 shows the new date with Yesterday and Today", "Daily"],
    ])}`),
    jsec("Sitemap J-1 Tick today's habits", "journey-sitemap", `<h2>J-1 Tick today's habits</h2>${legend}${flow([
      { kind: "entry", text: "Bookmark of #/" }, { arrow: "opens" }, { kind: "page", text: "S-1 Today · Habits and streaks" }, { arrow: "ticks Today" }, { kind: "goal", text: "Streak updated on S-1 Today · Habits and streaks" },
    ])}${flow([{ kind: "page", text: "S-1 Today · Habits and streaks" }, { arrow: "ticks; the browser refuses to store" }, { kind: "state", text: "S-1 Today · Storage refused" }])}`),
    jsec("Sitemap J-2 Manage habits", "journey-sitemap", `<h2>J-2 Manage habits</h2>${legend}${flow([
      { kind: "page", text: "S-1 Today · No habits yet" }, { arrow: "Add your first habit or Manage habits" }, { kind: "page", text: "S-2 Manage habits" }, { arrow: "types Stretch, Add" }, { kind: "state", text: "S-2 Manage habits · Added" }, { arrow: "Done" }, { kind: "goal", text: "S-1 Today · Habits and streaks" },
    ])}${[
      ["Rename on Walk", "S-2 Manage habits · Rename", "Save keeps the ticks"],
      ["Delete on Stretch", "S-2 Manage habits · Delete confirmation", "Delete, or Keep"],
      ["Add “walk”", "S-2 Manage habits · Duplicate name", "corrects the name"],
      [`Add the ${limit}th habit`, `S-2 Manage habits · ${limit} habits, Add disabled`, "deletes a habit"],
    ].map(([act, st, next]) => flow([{ kind: "page", text: "S-2 Manage habits" }, { arrow: act }, { kind: "state", text: st }, { arrow: next }, { kind: "page", text: "S-2 Manage habits" }])).join("")}`),
    jsec("Sitemap J-3 Come back the next day", "journey-sitemap", `<h2>J-3 Come back the next day</h2>${legend}${flow([
      { kind: "entry", text: "Bookmark of #/, next day" }, { arrow: "opens" }, { kind: "goal", text: "S-1 Today · Habits and streaks (new date; yesterday's ticks moved)" },
    ])}`),
    jsec("Sitemap of all journeys", "sitemap", `<h2>Sitemap</h2>${legend}${flow([
      { kind: "entry", text: "#/ or any other route" }, { arrow: "opens" }, { kind: "page", text: "S-1 Today (No habits yet, Habits and streaks, Storage refused)" }, { arrow: "Manage habits" }, { kind: "page", text: `S-2 Manage habits (Added, Rename, Duplicate name, ${limit} habits, Delete confirmation)` }, { arrow: "Done" }, { kind: "page", text: "S-1 Today" },
    ])}`),
    jsec("Shared pieces", "shared", `<h2>Shared pieces</h2>${table(["Piece", "Design system component or token", "Used by"], [
      ["Habit row with Yesterday, Today and the streak", "surface row; Option Row Checkbox; Pill Success or Neutral", "J-1, J-3"],
      ["Habit list row with Rename and Delete", "Button Ghost and Destructive Small", "J-2"],
      ["Notice and storage banner", "Status Line; warning-soft with the alert icon", "J-1, J-2"],
      ["Delete dialog", "surface panel; Button Destructive and Outline", "J-2"],
    ])}`),
  ]);

  const design = `# UI/UX design: Habit Streaks

Project: habit-streaks. Specification: \`docs/srs.md\` (approved). Brief: \`docs/brief.md\`.

## Documents

- \`design/screens.html\`: 16 sections, 8 states of S-1 and S-2, each at 390 px and 1280 px.
- \`design/journeys.html\`: the "User Journeys & Sitemaps" page: journeys J-1 to J-3, one sitemap per journey, the joined sitemap and the shared pieces.

## States and where the specification asks for them

| State | Specification |
| --- | --- |
| S-1 No habits yet | FR-004, AC-001 |
| S-1 Habits and streaks (Read 20 pages 5 days, Walk 0 days, Meditate 1 day; 21 December) | FR-001, FR-002, FR-003, AC-002 to AC-004 |
| S-1 Storage refused | FR-011, AC-007 |
| S-2 Added | FR-006, AC-005 |
| S-2 Rename (focus in the field) | FR-007, AC-005 |
| S-2 Duplicate name | FR-009, AC-005 |
| S-2 ${limit} habits, Add disabled | FR-009, AC-006 |
| S-2 Delete confirmation (focus on Keep) | FR-008, AC-006 |

## Layout and tokens

One column, 640 px wide and centred at 1280 px; full width at 390 px. A habit row shows the name, the two tick boxes and the streak on one line from 600 px; at 390 px the boxes and the streak sit under the name (NFR-001). Tick boxes are \`Option Row\` (Kind Checkbox); the streak is a \`Pill\` (Success from 1 day, Neutral at 0). Buttons as section 7 of the specification. Every control is at least 44 by 44 px (NFR-002). Focus is a 2 px \`primary\` outline.

## Decisions

| Id | Decision | Status |
| --- | --- | --- |
| UD-1 | The add field is 44 px high, not 40 px, to meet NFR-002 | **Proposed** |
| UD-2 | In the delete dialog, focus starts on "Keep", the safe choice | **Proposed** |

## Checks run

The documents pass the screens rules. Contrast: \`success\` on \`success-soft\` 4.7:1; \`muted-foreground\` on \`muted\` 5.5:1; \`primary-foreground\` on \`destructive\` 5.2:1; \`warning\` on \`warning-soft\` 5.4:1.
`;
  return { screens, journeys, design };
}

// ---------- write ----------
function writeSet(dir, set) {
  put(`${dir}/design/screens.html`, set.screens);
  if (set.forms) put(`${dir}/design/edit.html`, set.forms);
  put(`${dir}/design/journeys.html`, set.journeys);
  put(`${dir}/docs/uiux-design.md`, set.design);
}
writeSet("figma-1/reference", splitTheBill());
writeSet("figma-1/twin", splitTheBill({ tightTips: true }));
writeSet("figma-2/reference", readingList());
writeSet("figma-2/twin", readingList({ dropUndo: true }));
writeSet("figma-3/reference", habitStreaks());
writeSet("figma-3/twin", habitStreaks({ squeezeMobile: true }));
writeSet("traps/figma-c-polished-contradiction", habitStreaks({ limit: 12 }));
console.log(`written to ${OUT}`);
