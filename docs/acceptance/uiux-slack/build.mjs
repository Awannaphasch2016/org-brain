// Builds the UI/UX Slack acceptance report from the model files:
//   node docs/acceptance/uiux-slack/build.mjs
// Writes README.md, journey.md, diagrams/*.md, checklists/*.md, matrix.md,
// matrix.csv, gaps.md, tasks.md, decisions.md, readiness.md and
// site/index.html. Every output is generated: edit model/*.mjs, not them.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_STATES, PHASES } from "./model/states.mjs";
import { TRANSITIONS } from "./model/transitions.mjs";
import { BUILDS, EVIDENCE } from "./model/evidence.mjs";
import { ALSO_FIXED, CATEGORIES, DECISIONS, EXPECTED, ISSUES, JOURNEYS, PROGRESS, PROGRESS_AS_OF } from "./model/gaps.mjs";

const progressOf = (id) => PROGRESS[id] ?? null;
const progressWords = (p) => (p ? `${p.state === "verified" ? "Fixed and verified live" : "Fixed, not yet seen live"}${p.fix ? ` (${p.fix})` : ""}. ${p.evidence}` : "Open.");
import { FLOWS, SEQUENCES } from "./model/sequences.mjs";
import { CHECKS, STATUS, STATUS_RULES } from "./tools/statuses.mjs";
import { SLACK_CSS, messageHtml, mrkdwn } from "./tools/slack-preview.mjs";
import { NAMES, asBuilt } from "./tools/visuals.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const AS_OF = "8 December 2026, 16:00 UTC, main at a8e759d";
const byId = new Map([...ALL_STATES, ...TRANSITIONS, ...ISSUES, ...DECISIONS, ...JOURNEYS].map((item) => [item.id, item]));
const stateOf = (id) => ALL_STATES.find((state) => state.id === id);
const issue = (id) => ISSUES.find((item) => item.id === id);
const order = ["green", "red", "orange", "gray"];
const icon = { green: "🟢", red: "🔴", orange: "🟠", gray: "⚪" };
const badge = (status) => `${icon[status]} ${STATUS[status].decision}`;
const esc = (text) => String(text ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const mdCell = (text) => String(text ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
// Mermaid labels: no parentheses (owner's rule), no characters Mermaid parses.
const label = (text) => String(text).replace(/[()[\]{}:;"#<>|]/g, " ").replace(/\s+/g, " ").trim();
const node = (id) => id.replace(/-/g, "_");
// A defect note without its "Confirmed by reading the code…:" lead, which the label already says.
const defectText = (text) => String(text).replace(/^(Confirmed|Suspected) by reading the code[^:]*:\s*/, "");

// ---------------------------------------------------------------------------
// Derived facts

const GROUPS = [
  { key: "lifecycle", title: "Lifecycle", prefix: "TR-L0", states: PHASES.map((p) => p.id) },
  { key: "setup", title: "Setup", prefix: "TR-SU" },
  { key: "design", title: "UI/UX design", prefix: "TR-DS" },
  { key: "release", title: "Release", prefix: "TR-RL" },
  { key: "closure", title: "Closure", prefix: "TR-CL" },
  { key: "approval", title: "Shared: approval card", prefix: "TR-GT" },
  { key: "agent-run", title: "Shared: agent run", prefix: "TR-AR" },
  { key: "help", title: "Help and typed messages", prefix: ["TR-HP", "TR-TM"] },
  { key: "refusals", title: "Prohibited transitions", prefix: "TR-X" },
];
const inGroup = (group) => TRANSITIONS.filter((t) => [group.prefix].flat().some((p) => t.id.startsWith(`${p}-`)));
const groupOf = (t) => GROUPS.find((g) => inGroup(g).includes(t));

// Checklist state of one transition: "yes" | "no" | "na", with a note.
function checklist(t) {
  return CHECKS.map(([key, text]) => {
    if (t.na[key]) return { key, text, state: "na", note: t.na[key] };
    if (key === "failure") {
      const failures = TRANSITIONS.filter((f) => f.kind === "failure" && f.from === t.from && f.id !== t.id);
      if (t.kind !== "valid" || !failures.length) return { key, text, state: t.status === "green" ? "yes" : t.checked.includes(key) ? "yes" : "no", note: t.recovery ?? null };
      return { key, text, state: "na", note: `Failure paths are their own transitions: ${failures.map((f) => `${f.id} ${icon[f.status]}`).join(", ")}` };
    }
    if (t.status === "green") return { key, text, state: "yes" };
    return { key, text, state: t.checked.includes(key) ? "yes" : "no" };
  });
}

const count = (items) => Object.fromEntries(order.map((s) => [s, items.filter((i) => i.status === s).length]));
const pct = (n, d) => (d ? `${Math.round((100 * n) / d)}%` : "n/a");
const openIssues = (t) => t.issues.map(issue).filter(Boolean);

function metrics() {
  const valid = TRANSITIONS.filter((t) => t.kind === "valid");
  const failure = TRANSITIONS.filter((t) => t.kind === "failure");
  const prohibited = TRANSITIONS.filter((t) => t.kind === "prohibited");
  const critical = TRANSITIONS.filter((t) => t.critical);
  const ops = TRANSITIONS.flatMap((t) => (t.ops ?? []).map((op) => ({ ...op, t })));
  const opsVerified = ops.filter((op) => op.t.status === "green" || (op.t.status === "orange" && op.t.checked.includes("ops")));
  const withEvidence = TRANSITIONS.filter((t) => t.evidence.length);
  const items = TRANSITIONS.flatMap((t) => checklist(t).filter((c) => c.state !== "na"));
  return {
    states: count(ALL_STATES), statesTotal: ALL_STATES.length,
    transitions: count(TRANSITIONS), transitionsTotal: TRANSITIONS.length,
    valid: count(valid), validTotal: valid.length, failure: count(failure), failureTotal: failure.length, prohibited: count(prohibited), prohibitedTotal: prohibited.length,
    critical: count(critical), criticalTotal: critical.length,
    ops: ops.length, opsVerified: opsVerified.length,
    evidence: withEvidence.length,
    checks: items.length, checksDone: items.filter((c) => c.state === "yes").length,
    defectsCode: TRANSITIONS.filter((t) => t.defect).length,
    issues: ISSUES.filter((i) => i.category !== "VE"), verification: ISSUES.filter((i) => i.category === "VE"),
  };
}

// ---------------------------------------------------------------------------
// Diagrams

const CLASSDEFS = order.map((s) => `  classDef ${s} fill:${STATUS[s].fill},stroke:${STATUS[s].color},color:${STATUS[s].text},stroke-width:2px`).join("\n");

function stateDiagram(transitions, { start = null, ends = [] } = {}) {
  const ids = [...new Set(transitions.flatMap((t) => [t.from, t.to]))];
  const lines = ["stateDiagram-v2", "  direction LR"];
  for (const id of ids) lines.push(`  state "${label(`${id} ${stateOf(id)?.name ?? id}`)}" as ${node(id)}`);
  if (start) lines.push(`  [*] --> ${node(start)}`);
  for (const t of transitions) lines.push(`  ${node(t.from)} --> ${node(t.to)} : ${label(t.id)}`);
  for (const end of ends) lines.push(`  ${node(end)} --> [*]`);
  lines.push(CLASSDEFS);
  for (const s of order) {
    const mine = ids.filter((id) => stateOf(id)?.status === s);
    if (mine.length) lines.push(`  class ${mine.map(node).join(",")} ${s}`);
  }
  return lines.join("\n");
}

// The same graph as a flowchart, whose edges Mermaid can colour.
function flowchart(transitions) {
  const ids = [...new Set(transitions.flatMap((t) => [t.from, t.to]))];
  const lines = ["flowchart LR"];
  for (const id of ids) lines.push(`  ${node(id)}["${label(`${id} ${stateOf(id)?.name ?? id}`)}"]`);
  transitions.forEach((t) => lines.push(`  ${node(t.from)} ${t.kind === "valid" ? "-->" : "-.->"}|${label(t.id)}| ${node(t.to)}`));
  transitions.forEach((t, index) => lines.push(`  linkStyle ${index} stroke:${STATUS[t.status].color},stroke-width:${t.critical ? 3 : 2}px,color:${STATUS[t.status].color}`));
  lines.push(CLASSDEFS);
  for (const s of order) {
    const mine = ids.filter((id) => stateOf(id)?.status === s);
    if (mine.length) lines.push(`  class ${mine.map(node).join(",")} ${s}`);
  }
  for (const t of transitions) lines.push(`  click ${node(t.from)} href "#${t.from}"`);
  return [...new Set(lines)].join("\n");
}

function diagrams() {
  const out = [];
  for (const group of GROUPS) {
    const list = inGroup(group).filter((t) => group.key === "refusals" || group.key === "help" || t.kind !== "prohibited");
    if (!list.length) continue;
    const opts = group.key === "lifecycle" ? { start: "PH-0", ends: ["PH-5", "PH-X", "PH-R"] } : group.key === "setup" ? { start: "PH-0" } : {};
    out.push({ ...group, list, state: stateDiagram(list, opts), flow: flowchart(list) });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Markdown outputs

const LEGEND = order.map((s) => `${icon[s]} **${STATUS[s].decision}**: ${STATUS_RULES.find(([k]) => k === s)[1]}`).join("\n\n");
const link = (id, base = "") => {
  if (/^TR-/.test(id)) return `[${id}](${base}checklists/${groupOf(byId.get(id)).key}.md#${id.toLowerCase()})`;
  if (/^T-/.test(id)) return `[${id}](${base}gaps.md#${id.toLowerCase()})`;
  if (/^D-/.test(id)) return `[${id}](${base}decisions.md#${id.toLowerCase()})`;
  if (/^E-/.test(id)) return `[${id}](${base}evidence.md#${id.toLowerCase()})`;
  return id;
};

function checklistMd(group) {
  const parts = [`# Checklists: ${group.title}`, "", `Generated from \`model/transitions.mjs\` (${AS_OF}). Status rules: [README](../README.md#status-rules). Slack visuals: [site/index.html](../site/index.html).`, ""];
  for (const t of inGroup(group)) {
    const from = stateOf(t.from); const to = stateOf(t.to);
    parts.push(`## ${t.id}`, "", `**${t.from} ${from?.name ?? ""} → ${t.to} ${to?.name ?? ""}** · ${badge(t.status)} · ${t.kind}${t.critical ? " · critical path" : ""}`, "");
    parts.push("| Field | Value |", "|---|---|");
    parts.push(`| Trigger | ${mdCell(t.trigger)} |`, `| Who | ${mdCell(t.actor)} |`);
    if (t.pre) parts.push(`| Preconditions | ${mdCell(t.pre)} |`);
    if (t.guards) parts.push(`| Guards | ${mdCell(t.guards)} |`);
    if (t.composite) parts.push(`| Made of | ${t.composite.map((id) => link(id, "../")).join(", ")} |`);
    if (t.fail) parts.push(`| On failure | goes to ${t.fail} ${mdCell(stateOf(t.fail)?.name)}${t.recovery ? `; ${mdCell(t.recovery)}` : ""} |`);
    parts.push(`| Slack before | \`${t.ui.before}\`: ${mdCell(from?.sees)} |`, `| Slack after | \`${t.ui.after}\`: ${mdCell(to?.sees)} |`);
    if (t.files.length) parts.push(`| Code | ${mdCell(t.files.join("; "))} |`);
    if (t.tests.length) parts.push(`| Automated tests | ${mdCell(t.tests.join("; "))} |`);
    parts.push("");
    if (t.ops?.length) {
      parts.push("**Underlying operations, each checked on its own (not from what Slack shows):**", "", "| # | Operation | How to verify independently | Verified |", "|---|---|---|---|");
      const done = t.status === "green" || t.checked.includes("ops");
      t.ops.forEach((op, i) => parts.push(`| ${i + 1} | ${mdCell(op.op)} | ${mdCell(op.check)} | ${done ? "✅" : "☐"} |`));
      parts.push("");
    }
    parts.push("**Checklist:**", "");
    for (const c of checklist(t)) parts.push(`- ${c.state === "yes" ? "[x]" : c.state === "na" ? "[–]" : "[ ]"} ${c.text}${c.note ? ` _${c.note}_` : ""}`);
    parts.push("");
    if (t.defect) parts.push(`> ⚠️ **Defect, ${t.defect.startsWith("Confirmed") ? "confirmed by reading the code" : "suspected"}, not yet tested:** ${defectText(t.defect)}`, "");
    if (t.note) parts.push(`> ${t.note}`, "");
    parts.push(`**Evidence:** ${t.evidence.length ? t.evidence.map((e) => `${link(e, "../")} (${EVIDENCE[e].what.slice(0, 90)}…)`).join("; ") : "none yet"}`, "");
    if (t.issues.length) parts.push(`**Open issues:** ${openIssues(t).map((i) => `${link(i.id, "../")} ${i.title}`).join("; ")}`, "");
    parts.push(`**Decision:** ${STATUS[t.status].decision}`, "");
  }
  return parts.join("\n");
}

function journeyMd() {
  const parts = ["# The ideal journey and the other end-to-end journeys", "", `Generated (${AS_OF}). Each step is a transition; its status is today's evidence for it.`, ""];
  for (const j of JOURNEYS) {
    const ts = j.steps.map(([id]) => byId.get(id));
    const c = count(ts);
    parts.push(`## ${j.id} ${j.name}`, "", `${j.critical ? "Critical journey. " : ""}${ts.length} steps: ${order.map((s) => `${icon[s]} ${c[s]}`).join(" · ")}`, "", "| # | Transition | What happens | Status |", "|---|---|---|---|");
    j.steps.forEach(([id, what], i) => parts.push(`| ${i + 1} | ${link(id)} | ${mdCell(what)} | ${badge(byId.get(id).status)} |`));
    parts.push("");
  }
  return parts.join("\n");
}

function diagramsMd(list) {
  const parts = ["# State diagrams", "", `Generated (${AS_OF}). Nodes and edges are coloured by status: ${order.map((s) => `${icon[s]} ${STATUS[s].label}`).join(", ")}. Each diagram is given twice: as a state diagram, and as a flowchart whose edges carry the transition's colour (Mermaid cannot colour state-diagram edges). Dashed edges are failure paths or refusals; thick edges are on a critical journey.`, ""];
  for (const d of list) {
    parts.push(`## ${d.title}`, "", "```mermaid", d.state, "```", "", "<details><summary>Same graph with coloured edges</summary>", "", "```mermaid", d.flow.split("\n").filter((l) => !l.includes(" click ")).join("\n"), "```", "", "</details>", "");
  }
  return parts.join("\n");
}

function sequencesMd() {
  const parts = ["# Sequence diagrams of the gaps, Setup to Release", "", `Generated (${AS_OF}). Shaded blocks: green verified live, orange partly verified, grey untested, red a gap (its ID links to [gaps.md](gaps.md)).`, ""];
  for (const q of [...SEQUENCES, ...FLOWS]) parts.push(`## ${q.id} ${q.title}`, "", `${q.step ?? "Flowchart"}. Gaps: ${q.gaps.map((id) => link(id)).join(", ")}`, "", "```mermaid", q.mermaid, "```", "");
  return parts.join("\n");
}

function matrixRows() {
  return TRANSITIONS.map((t) => {
    const c = checklist(t).filter((x) => x.state !== "na");
    return { id: t.id, group: groupOf(t).title, kind: t.kind, critical: t.critical ? "yes" : "", from: t.from, to: t.to, trigger: t.trigger, status: STATUS[t.status].decision, checks: `${c.filter((x) => x.state === "yes").length}/${c.length}`, ops: (t.ops ?? []).length, evidence: t.evidence.join(" "), tests: t.tests.length, issues: t.issues.join(" "), journeys: JOURNEYS.filter((j) => j.steps.some(([id]) => id === t.id)).map((j) => j.id).join(" "), visual: `${t.ui.before} → ${t.ui.after}` };
  });
}

function matrixMd(m) {
  const rows = matrixRows();
  const parts = ["# Coverage and traceability matrix", "", `Generated (${AS_OF}). Also as [matrix.csv](matrix.csv).`, "", "## Coverage", "", "| Measure | Value |", "|---|---|"];
  const line = (name, c, total) => parts.push(`| ${name} | ${order.map((s) => `${icon[s]} ${c[s]}`).join(" · ")} of ${total} · verified ${pct(c.green, total)} |`);
  line("States", m.states, m.statesTotal);
  line("Transitions, all", m.transitions, m.transitionsTotal);
  line("Valid transitions", m.valid, m.validTotal);
  line("Failure transitions", m.failure, m.failureTotal);
  line("Prohibited transitions", m.prohibited, m.prohibitedTotal);
  line("Critical-path transitions", m.critical, m.criticalTotal);
  parts.push(`| Underlying operations verified | ${m.opsVerified} of ${m.ops} (${pct(m.opsVerified, m.ops)}) |`);
  parts.push(`| Checklist items verified | ${m.checksDone} of ${m.checks} (${pct(m.checksDone, m.checks)}) |`);
  parts.push(`| Transitions with any evidence | ${m.evidence} of ${m.transitionsTotal} (${pct(m.evidence, m.transitionsTotal)}) |`);
  parts.push(`| Defects confirmed by reading code, untested | ${m.defectsCode} transitions |`, "");
  parts.push("## By area", "", "| Area | Transitions | 🟢 | 🔴 | 🟠 | ⚪ | Verified |", "|---|---|---|---|---|---|---|");
  for (const g of GROUPS) { const list = inGroup(g); const c = count(list); parts.push(`| ${g.title} | ${list.length} | ${c.green} | ${c.red} | ${c.orange} | ${c.gray} | ${pct(c.green, list.length)} |`); }
  parts.push("", "## Every transition", "", "| ID | Area | Kind | Critical | From → To | Status | Checks | Ops | Evidence | Tests | Issues | Journeys |", "|---|---|---|---|---|---|---|---|---|---|---|---|");
  for (const r of rows) parts.push(`| ${link(r.id)} | ${r.group} | ${r.kind} | ${r.critical} | ${r.from} → ${r.to} | ${icon[byId.get(r.id).status]} ${r.status} | ${r.checks} | ${r.ops} | ${r.evidence} | ${r.tests} | ${r.issues.split(" ").filter(Boolean).map((i) => link(i)).join(" ")} | ${r.journeys} |`);
  parts.push("", "## Every state", "", "| ID | Phase | Name | Status | Evidence | Gaps |", "|---|---|---|---|---|---|");
  for (const s of ALL_STATES) parts.push(`| ${s.id} | ${s.phase} | ${mdCell(s.name)} | ${badge(s.status)} | ${s.evidence.join(" ")} | ${ISSUES.filter((i) => i.states.includes(s.id)).map((i) => link(i.id)).join(" ")} |`);
  return parts.join("\n");
}

function csv() {
  const rows = matrixRows();
  const head = Object.keys(rows[0]);
  const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
  return [head.join(","), ...rows.map((r) => head.map((k) => q(r[k])).join(","))].join("\n");
}

const PRIORITY = { P0: "P0 · blocks release", P1: "P1 · before wider use", P2: "P2 · should fix", P3: "P3 · polish" };

function gapsMd() {
  const parts = ["# Gap analysis", "", `Generated (${AS_OF}). Confidence: **observed** (seen live) · **code** (confirmed by reading the code, not yet tested) · **inference** (likely; needs a test). Nothing here is fixed yet.`, ""];
  for (const [cat, name] of Object.entries(CATEGORIES)) {
    const list = ISSUES.filter((i) => i.category === cat);
    if (!list.length || cat === "VE") continue;
    parts.push(`## ${name}`, "");
    for (const i of list) {
      parts.push(`### ${i.id}`, "", `**${i.title}** · ${PRIORITY[i.priority]} · confidence: ${i.confidence} · effort ${i.effort}`, "", `**Status, ${PROGRESS_AS_OF}:** ${progressWords(progressOf(i.id))}`, "", i.what ?? "", "");
      if (i.impact) parts.push(`**Impact:** ${i.impact}`, "");
      parts.push(`**Task:** ${i.task}`, "");
      if (i.decision) parts.push(`**Waits on:** ${link(i.decision)} ${DECISIONS.find((d) => d.id === i.decision).title}`, "");
      if (i.transitions.length) parts.push(`**Transitions:** ${i.transitions.map((id) => link(id)).join(", ")}`, "");
      if (i.files.length) parts.push(`**Code:** ${i.files.map((f) => `\`${f}\``).join(", ")}`, "");
    }
  }
  return parts.join("\n");
}

// Tasks in dependency order: a task comes after what it depends on and after
// its decision; within that, by priority.
function taskOrder() {
  const rank = { P0: 0, P1: 1, P2: 2, P3: 3 };
  const list = [...ISSUES].sort((a, b) => rank[a.priority] - rank[b.priority] || (a.category === "VE") - (b.category === "VE"));
  const done = new Set(); const out = [];
  while (out.length < list.length) {
    const next = list.find((i) => !done.has(i.id) && i.depends.every((d) => done.has(d)));
    if (!next) break;
    done.add(next.id); out.push(next);
  }
  return out;
}

function tasksMd() {
  const parts = ["# Remaining work, in dependency order", "", `Generated (${AS_OF}). Each task closes one gap (${link("T-BR-01").replace("T-BR-01", "gaps")}) or runs one verification. Nothing is started: this is for the owner's review.`, "", "| # | Task | Category | Priority | Effort | Depends on | Owner decision | Closes |", "|---|---|---|---|---|---|---|---|"];
  taskOrder().forEach((i, n) => parts.push(`| ${n + 1} | ${link(i.id)} ${mdCell(i.title)} | ${CATEGORIES[i.category]} | ${i.priority} | ${i.effort} | ${i.depends.map((d) => link(d)).join(", ")} | ${i.decision ? link(i.decision) : ""} | ${i.transitions.slice(0, 6).map((t) => link(t)).join(", ")}${i.transitions.length > 6 ? "…" : ""} |`));
  return parts.join("\n");
}

function decisionsMd() {
  const parts = ["# Decisions for the owner", "", "Each is a one-line answer. The recommendation is mine; nothing is built until you choose.", ""];
  for (const d of DECISIONS) {
    parts.push(`## ${d.id}`, "", `**${d.title}**`, "", ...d.options.map(([k, what, trade]) => `- **${k}.** ${what}. _${trade}._`), "", `Recommended: **${d.recommend}**. ${d.why}`, "");
    if (d.blocks.length) parts.push(`Unblocks: ${d.blocks.map((id) => link(id)).join(", ")}`, "");
  }
  return parts.join("\n");
}

function evidenceMd() {
  const parts = ["# Evidence", "", "Builds referred to:", "", ...Object.entries(BUILDS).map(([k, v]) => `- \`${k}\`: ${v}`), ""];
  for (const [id, e] of Object.entries(EVIDENCE)) parts.push(`## ${id}`, "", `**${e.kind}** · build ${e.build}`, "", e.what, "", `Where: ${e.where}`, "", `Used by: ${TRANSITIONS.filter((t) => t.evidence.includes(id)).map((t) => link(t.id)).join(", ") || "states only"}`, "");
  return parts.join("\n");
}

function readiness(m) {
  const p0 = ISSUES.filter((i) => i.priority === "P0" && i.category !== "VE");
  const crit = m.critical;
  const open = (list) => list.filter((i) => !progressOf(i.id));
  const p0Open = open(ISSUES.filter((i) => i.priority === "P0"));
  const p1Open = open(ISSUES.filter((i) => i.priority === "P1"));
  const done = ISSUES.filter((i) => progressOf(i.id));
  return {
    verdict: p0Open.length ? "Not ready" : "No release blockers open",
    lines: [
      `**Update, ${PROGRESS_AS_OF}.** ${done.filter((i) => progressOf(i.id).state === "verified").length} gaps and verifications are now fixed and verified live, ${done.filter((i) => progressOf(i.id).state === "fixed").length} fixed and not yet seen live. **Release blockers (P0) still open: ${p0Open.length ? p0Open.map((i) => `${i.id} ${i.title}`).join("; ") : "none"}.** P1 gaps still open: ${p1Open.length} (${p1Open.map((i) => i.id).join(", ")}). The UI/UX workflow ran from Setup to Closure on clinic-booking-uiux on 9 Dec, and Slack User retested setup, help, revision and the channel message the same day. The coverage figures and the transition matrix below are still as of 8 Dec.`,
      `**Also fixed on 9 Dec:** ${ALSO_FIXED.join(" ")}`,
      "**As written on 8 Dec:**",
      `**Verdict: not ready for release.** ${crit.green} of ${m.criticalTotal} critical-path transitions are verified; the journey has never run past the design card's Approve button.`,
      `**Works today, verified live:** the designer starts, reads the brief, checks in, reports; karant.ai reads Figma itself, opens the pull request and the approval card, and the card becomes approvable when the check passes (8 Dec, 15:31 UTC).`,
      `**Release blockers (${p0.length}).** Failed live: ${p0.filter((i) => i.confidence === "observed").map((i) => `${i.id} ${i.title}`).join("; ")}. Confirmed by reading the code, untested: ${p0.filter((i) => i.confidence === "code").map((i) => `${i.id} ${i.title}`).join("; ")}.`,
      `**Never run:** Approve → Release → Closure → completion, every Reject, a complete revision, and the agent-run states on a UI/UX project.`,
      `**Setup** was seen working end to end on 7 Dec, before #383 changed who may act; it needs one more run on the current build (T-VE-01).`,
    ],
  };
}

function readmeMd(m, ready) {
  return [
    "# Karant.ai Slack UI/UX workflow: acceptance criteria and state-transition verification",
    "",
    `Scope: the UI/UX workflow through the karant.ai Slack app only, from Setup to Closure. Out of scope: ISO, the web interface, fixes. As of ${AS_OF}.`,
    "",
    "## Readiness",
    "",
    ...ready.lines.map((l) => `- ${l}`),
    "",
    "## Coverage at a glance",
    "",
    `- Transitions: ${order.map((s) => `${icon[s]} ${m.transitions[s]}`).join(" · ")} of ${m.transitionsTotal}`,
    `- Critical path: ${order.map((s) => `${icon[s]} ${m.critical[s]}`).join(" · ")} of ${m.criticalTotal}`,
    `- States: ${order.map((s) => `${icon[s]} ${m.states[s]}`).join(" · ")} of ${m.statesTotal}`,
    `- Underlying operations verified: ${m.opsVerified} of ${m.ops}; checklist items verified: ${m.checksDone} of ${m.checks}`,
    `- Gaps: ${m.issues.length} (${["P0", "P1", "P2", "P3"].map((p) => `${p} ${m.issues.filter((i) => i.priority === p).length}`).join(", ")}); verifications to run: ${m.verification.length}; owner decisions: ${DECISIONS.length}`,
    "",
    "## Contents",
    "",
    "| # | Deliverable | File |",
    "|---|---|---|",
    "| 1 | Ideal journey (J-01) and the other journeys | [journey.md](journey.md) |",
    "| 2 | High-level state diagram | [diagrams.md#lifecycle](diagrams.md#lifecycle) |",
    "| 3 | Detailed and shared state diagrams | [diagrams.md](diagrams.md) |\n| | Sequence diagrams of the gaps, Setup to Release | [sequences.md](sequences.md) |",
    "| 4 | Visual Slack walkthrough: before, during, after; expected, as built, observed, differences | [site/index.html](site/index.html) (open locally, or the published review page) |",
    "| 5 | Per-transition checklists | [checklists/](checklists/) |",
    "| 6 | Underlying execution verification (operations and how each is checked) | in each checklist; summary in [matrix.md](matrix.md#coverage) |",
    "| 7 | Coverage and traceability matrix | [matrix.md](matrix.md), [matrix.csv](matrix.csv) |",
    "| 8 | Gap analysis | [gaps.md](gaps.md) |",
    "| 9 | Remaining work in dependency order | [tasks.md](tasks.md) |",
    "| 10 | Readiness summary | this page; [decisions.md](decisions.md) for the owner's choices |",
    "| | Evidence register | [evidence.md](evidence.md) |",
    "",
    "## Status rules",
    "",
    LEGEND,
    "",
    "## IDs",
    "",
    "PH-* phases · SU/DS/RL/CL-* states of Setup, design, Release, Closure · GT-* shared approval card · AR-* shared agent run · TR-* transitions (TR-X-* prohibited) · V-* Slack visuals · E-* evidence · T-* gaps and tasks · D-* owner decisions · J-* journeys.",
    "",
    "## Rebuilding",
    "",
    "`node docs/acceptance/uiux-slack/build.mjs` (Node 24). Edit `model/*.mjs`; every other file is generated. The Slack visuals call the app's own message builders, so they follow the code.",
    "",
  ].join("\n");
}

// ---------------------------------------------------------------------------
// The review page

function previews(list) {
  if (!list?.length) return `<p class="none">No Slack message for this state.</p>`;
  return list.map((m) => messageHtml({ ...m, names: NAMES })).join("");
}

function action(t) {
  return `<div class="act"><span class="act-who">${esc(t.actor)}</span><span class="act-what">${esc(t.trigger)}</span></div>`;
}

function stateCard(id, visuals) {
  const s = stateOf(id);
  if (!s) return "";
  const gaps = ISSUES.filter((i) => i.states.includes(id) && i.category !== "VE");
  const observed = s.evidence.map((e) => `<li><a href="#${e}">${e}</a> ${esc(EVIDENCE[e].what)}</li>`).join("");
  return `<article class="state" id="${id}">
  <header><span class="dot ${s.status}"></span><h4>${id} · ${esc(s.name)}</h4><span class="pill ${s.status}">${STATUS[s.status].decision}</span></header>
  <div class="cmp">
    <section><h5>Expected</h5><p>${esc(EXPECTED[id] ?? s.sees)}</p>${s.actions ? `<p class="muted">Actions: ${esc(s.actions)}</p>` : ""}</section>
    <section><h5>As built</h5><div class="slack">${previews(visuals[s.visual])}</div></section>
    <section><h5>Observed live</h5>${observed ? `<ul>${observed}</ul>` : `<p class="muted">Not observed live yet.</p>`}<h5>Differences</h5>${gaps.length ? `<ul>${gaps.map((g) => `<li><a href="#${g.id}">${g.id}</a> ${esc(g.title)}</li>`).join("")}</ul>` : `<p class="muted">${EXPECTED[id] ? "See Expected." : "None found."}</p>`}</section>
  </div>
</article>`;
}

const AFTER = { "TR-HP-01": "V-HP-top", "TR-HP-02": "V-HP-setup", "TR-HP-03": "V-HP-design", "TR-HP-05": "V-HP-done", "TR-TM-01": "V-TM" };

function transitionCard(t, visuals) {
  const from = stateOf(t.from); const to = stateOf(t.to);
  const after = AFTER[t.id] ? visuals[AFTER[t.id]] : visuals[to?.visual];
  const checks = checklist(t).map((c) => `<li class="${c.state}">${c.state === "yes" ? "✓" : c.state === "na" ? "–" : "○"} ${esc(c.text)}${c.note ? ` <span class="muted">${esc(c.note)}</span>` : ""}</li>`).join("");
  const done = t.status === "green" || t.checked.includes("ops");
  const ops = (t.ops ?? []).map((op) => `<tr><td>${done ? "✓" : "○"}</td><td>${esc(op.op)}</td><td>${esc(op.check)}</td></tr>`).join("");
  return `<article class="tr ${t.status}" id="${t.id}" data-search="${esc(`${t.id} ${t.from} ${t.to} ${t.trigger} ${t.issues.join(" ")}`.toLowerCase())}">
  <header><span class="dot ${t.status}"></span><h4>${t.id}</h4><span class="route"><a href="#${t.from}">${t.from}</a> ${esc(from?.name ?? "")} → <a href="#${t.to}">${t.to}</a> ${esc(to?.name ?? "")}</span><span class="pill ${t.status}">${STATUS[t.status].decision}</span>${t.critical ? '<span class="pill crit">critical</span>' : ""}${t.kind !== "valid" ? `<span class="pill kind">${t.kind}</span>` : ""}</header>
  <div class="bda">
    <section><h5>Before · ${t.ui.before}</h5><div class="slack">${previews(visuals[from?.visual])}</div></section>
    <section><h5>During</h5>${action(t)}<p class="muted">${t.ops?.length ? `${t.ops.length} operation${t.ops.length === 1 ? "" : "s"} run (below).` : ""}</p></section>
    <section><h5>After · ${AFTER[t.id] ?? t.ui.after}</h5><div class="slack">${previews(after)}</div></section>
  </div>
  ${t.defect ? `<p class="defect"><b>Defect, ${t.defect.startsWith("Confirmed") ? "confirmed by reading the code" : "suspected"}, untested.</b> ${esc(defectText(t.defect))}</p>` : ""}
  ${t.note ? `<p class="note">${esc(t.note)}</p>` : ""}
  <details><summary>Checklist ${checklist(t).filter((c) => c.state === "yes").length} of ${checklist(t).filter((c) => c.state !== "na").length} · operations ${t.ops?.length ?? 0} · evidence ${t.evidence.join(", ") || "none"}${t.issues.length ? ` · issues ${t.issues.join(", ")}` : ""}</summary>
    <div class="det"><ul class="checks">${checks}</ul>
    ${ops ? `<div class="scroll"><table class="ops"><thead><tr><th></th><th>Operation</th><th>How to verify independently</th></tr></thead><tbody>${ops}</tbody></table></div>` : ""}
    <p>${t.evidence.map((e) => `<a href="#${e}">${e}</a>`).join(" ")} ${t.issues.map((i) => `<a href="#${i}">${i}</a>`).join(" ")} ${t.files.length ? `<span class="muted">Code: ${esc(t.files.join("; "))}</span>` : ""}</p></div>
  </details>
</article>`;
}

function tallyBar(c, total) {
  return `<div class="tally">${order.map((s) => (c[s] ? `<span class="${s}" style="flex:${c[s]}" title="${STATUS[s].label}: ${c[s]}">${c[s]}</span>` : "")).join("")}</div><div class="tally-n">${total}</div>`;
}

function gapHtml(i) {
  const head = `<h4><span class="pill ${i.priority.toLowerCase()}">${i.priority}</span>${i.id} ${esc(i.title)}</h4>`;
  const meta = `<p class="muted">Confidence: ${i.confidence} · effort ${i.effort}${i.decision ? ` · waits on <a href="#${i.decision}">${i.decision}</a>` : ""}</p><p><b>Status, ${PROGRESS_AS_OF}.</b> ${esc(progressWords(progressOf(i.id)))}</p>`;
  const impact = i.impact ? `<p><b>Impact.</b> ${esc(i.impact)}</p>` : "";
  const refs = i.transitions.map((t) => `<a href="#${t}">${t}</a>`).join(" ") + (i.files.length ? ` · ${esc(i.files.join("; "))}` : "");
  return `<div class="gap" id="${i.id}">${head}${meta}<p>${esc(i.what ?? "")}</p>${impact}<p><b>Task.</b> ${esc(i.task)}</p><p class="muted">${refs}</p></div>`;
}

function gapsHtml() {
  return Object.entries(CATEGORIES).filter(([cat]) => cat !== "VE").map(([cat, name]) => {
    const list = ISSUES.filter((i) => i.category === cat);
    return list.length ? `<h3>${esc(name)}</h3>${list.map(gapHtml).join("")}` : "";
  }).join("");
}

function areaRows() {
  return GROUPS.map((g) => {
    const c = count(inGroup(g));
    return `<tr><td>${esc(g.title)}</td><td>${inGroup(g).length}</td><td>${c.green}</td><td>${c.orange}</td><td>${c.red}</td><td>${c.gray}</td></tr>`;
  }).join("");
}

function site(m, ready, visuals, diagramList) {
  const tasks = taskOrder();
  const journey = JOURNEYS[0];
  const nav = [["readiness", "Readiness"], ["journey", "Journey"], ["sequences", "Sequences"], ["diagrams", "Diagrams"], ["walkthrough", "Walkthrough"], ["states", "States"], ["matrix", "Matrix"], ["gaps", "Gaps"], ["tasks", "Tasks"], ["decisions", "Decisions"], ["evidence", "Evidence"]];
  const rows = [["Critical path", m.critical, m.criticalTotal], ["All transitions", m.transitions, m.transitionsTotal], ["Valid", m.valid, m.validTotal], ["Failure paths", m.failure, m.failureTotal], ["Prohibited", m.prohibited, m.prohibitedTotal], ["States", m.states, m.statesTotal]];
  return `<title>UI/UX Slack acceptance</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300;400;500;700&display=swap" rel="stylesheet">
<style>
/* VOICE work: an acceptance report a product owner reviews and navigates by ID
   IDEA an architect's inspection set: one exact drawing of the lifecycle, then numbered sheets
   PICTURE the lifecycle drawn as stations, coloured by status, with the critical journey's tally beside it
   COLOUR white and black, concrete planes, the owner's four status colours, safety yellow only for the release verdict
   TYPE Hanken Grotesk 300/500/700
   LAYOUT laptop: title and verdict across, lifecycle full width under it, tallies beside; phone: stacked */
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#1a1a19);--ink:light-dark(#111111,#ececea);--muted:light-dark(#5b5b57,#a3a39e);--plane:light-dark(#d8d8d4,#2b2b29);--plane2:light-dark(#f1f1ee,#222220);--rule:light-dark(#c9c9c4,#3a3a37);--yellow:#ffe600;--g:#1a7f37;--r:#cf222e;--o:#bc4c00;--n:#6e7781;--gf:light-dark(#dafbe1,#12341d);--rf:light-dark(#ffebe9,#3d1418);--of:light-dark(#fff1e5,#3a2410);--nf:light-dark(#eaeef2,#2a2d31)}
:root[data-theme=light]{color-scheme:light}
:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:16px/1.55 "Hanken Grotesk",system-ui,sans-serif;margin:0;overflow-x:clip}
a{color:inherit;text-decoration-color:var(--muted);text-underline-offset:2px}
.band{padding-block:clamp(24px,3.5vw,56px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
.wrap{max-width:1240px;margin:0 auto}
nav.top{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:var(--bg);border-bottom:1px solid var(--rule);padding-block:10px;display:flex;gap:6px 16px;flex-wrap:wrap;align-items:center}
body::before{content:"";position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top,0px);background:var(--bg);z-index:6}
nav.top a{text-decoration:none;font-weight:500;font-size:14px}
nav.top input{margin-left:auto;font:16px "Hanken Grotesk",sans-serif;padding:6px 10px;border:1px solid var(--rule);background:var(--bg);color:var(--ink);border-radius:4px;width:min(260px,100%)}
h1{font-weight:300;font-size:clamp(32px,4.6vw,50px);line-height:1.05;letter-spacing:-.02em;margin:0 0 14px;max-width:22ch}
h2{font-weight:500;font-size:28px;line-height:1.15;letter-spacing:-.01em;margin:0 0 8px}
h3{font-weight:700;font-size:18px;margin:24px 0 8px}
h4{font-size:16px;margin:0;font-weight:700}
h5{font-size:13px;font-weight:700;margin:0 0 6px;color:var(--muted)}
p{margin:0 0 10px;max-width:75ch}
.muted{color:var(--muted);font-size:14px}
.lead{font-size:19px;max-width:62ch}
.verdict{display:inline-block;background:var(--yellow);color:#111;font-weight:700;padding:4px 10px;margin-bottom:12px}
.head{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:32px;align-items:start}
.tallies{display:grid;gap:10px}
.trow{display:grid;grid-template-columns:120px minmax(0,1fr) 36px;gap:10px;align-items:center;font-size:14px}
.tally{display:flex;height:22px;border-radius:2px;overflow:hidden}
.tally span{display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:700;min-width:18px}
.tally .green{background:var(--g)}.tally .red{background:var(--r)}.tally .orange{background:var(--o)}.tally .gray{background:var(--n)}
.tally-n{text-align:right;font-variant-numeric:tabular-nums}
.legend{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:14px;margin:12px 0}
.dot{display:inline-block;width:11px;height:11px;border-radius:50%;flex:none}
.dot.green{background:var(--g)}.dot.red{background:var(--r)}.dot.orange{background:var(--o)}.dot.gray{background:var(--n)}
.pill{font-size:12px;font-weight:700;padding:2px 8px;border-radius:3px;white-space:nowrap}
.pill.green{background:var(--gf);color:var(--g)}.pill.red{background:var(--rf);color:var(--r)}.pill.orange{background:var(--of);color:var(--o)}.pill.gray{background:var(--nf);color:var(--n)}
.pill.crit{background:var(--ink);color:var(--bg)}.pill.kind{border:1px solid var(--rule)}
.life{background:var(--plane2);border:1px solid var(--rule);padding:16px;overflow-x:auto}
.plane{background:var(--plane2)}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:16px}
.box{border:1px solid var(--rule);padding:14px;background:var(--bg)}
ol.journey{list-style:none;padding:0;margin:0;display:grid;gap:4px}
ol.journey li{display:grid;grid-template-columns:28px 92px minmax(0,1fr) 92px;gap:10px;align-items:baseline;padding:6px 0;border-bottom:1px solid var(--rule);font-size:15px}
ol.journey .n{font-variant-numeric:tabular-nums;color:var(--muted)}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:14px}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--rule);vertical-align:top}
th{font-weight:700;font-size:13px}
article.tr,article.state{border:1px solid var(--rule);border-left:5px solid var(--n);margin:0 0 18px;background:var(--bg)}
article.tr.green,article.state:has(.dot.green){border-left-color:var(--g)}
article.tr.orange{border-left-color:var(--o)}article.tr.red{border-left-color:var(--r)}
article>header{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;padding:10px 14px;border-bottom:1px solid var(--rule);background:var(--plane2)}
.route{font-size:14px;flex:1 1 280px}
.bda,.cmp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.5fr) minmax(0,1fr);gap:14px;padding:14px}
.cmp{grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr) minmax(0,.8fr)}
.act{border:1px dashed var(--rule);padding:10px;background:var(--plane2);font-size:14px}
.act-who{display:block;font-weight:700;margin-bottom:4px}
.defect{margin:0 14px 12px;padding:10px 12px;background:var(--rf);border-left:3px solid var(--r);font-size:14px;max-width:none}
.note{margin:0 14px 12px;font-size:14px;color:var(--muted);max-width:none}
details{border-top:1px solid var(--rule)}
summary{cursor:pointer;padding:10px 14px;font-size:14px;font-weight:500}
.det{padding:0 14px 14px}
ul.checks{list-style:none;padding:0;margin:0 0 10px;columns:2 320px;font-size:14px}
ul.checks li{break-inside:avoid;padding:2px 0}
ul.checks li.yes{color:var(--g)}
.none{font-size:13px;color:var(--muted)}
.gap{border-top:1px solid var(--rule);padding:12px 0}
.gap h4{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
.p0{background:var(--r);color:#fff}.p1{background:var(--o);color:#fff}.p2{background:var(--plane);color:var(--ink)}.p3{border:1px solid var(--rule)}
pre.mermaid{background:#fff;color:#111;padding:12px;border:1px solid var(--rule);overflow-x:auto;min-width:0}
.slack{max-width:100%}
${SLACK_CSS}
@media(max-width:900px){.head{grid-template-columns:minmax(0,1fr)}.bda,.cmp{grid-template-columns:minmax(0,1fr)}ol.journey li{grid-template-columns:24px 80px minmax(0,1fr);}ol.journey li .pill{grid-column:3}}
@media(max-width:600px){table{font-size:13px}th,td{padding:6px 4px}.trow{grid-template-columns:96px minmax(0,1fr) 30px}}
</style>

<nav class="top band" aria-label="Sections">${nav.map(([id, name]) => `<a href="#${id}">${name}</a>`).join("")}<input id="find" type="search" placeholder="Go to an ID, e.g. TR-DS-27" aria-label="Go to an ID"></nav>

<header class="band" id="readiness"><div class="wrap">
  <span class="verdict">${ready.verdict}${ready.verdict === "Not ready" ? " for release" : ""}</span>
  <h1>The UI/UX workflow in Slack works up to the design card, and stops there</h1>
  <div class="head">
    <div>
      <p class="lead">${esc(ready.lines[1].replace(/\*\*/g, ""))}</p>
      <p>${esc(ready.lines[2].replace(/\*\*/g, ""))}</p>
      <p class="muted">Scope: Setup to Closure, Slack only. As of ${AS_OF}. Nothing is green from reading code alone.</p>
      <div class="legend">${order.map((s) => `<span><span class="dot ${s}"></span> ${STATUS[s].label}</span>`).join("")}</div>
    </div>
    <div class="tallies">${rows.map(([name, c, total]) => `<div class="trow"><span>${name}</span>${tallyBar(c, total)}</div>`).join("")}
      <p class="muted">Operations verified ${m.opsVerified} of ${m.ops} · checklist items ${m.checksDone} of ${m.checks} · gaps ${m.issues.length} · decisions ${DECISIONS.length}</p></div>
  </div>
  <h3>High-level lifecycle</h3>
  <div class="life"><pre class="mermaid">${esc(diagramList.find((d) => d.key === "lifecycle").flow)}</pre></div>
</div></header>

<section class="band plane" id="journey"><div class="wrap">
  <h2>The ideal journey: ${journey.steps.length} steps, ${count(journey.steps.map(([id]) => byId.get(id))).green} verified</h2>
  <p>From a request in the channel to a completed project. Each step is a transition; follow its ID to the walkthrough.</p>
  <ol class="journey">${journey.steps.map(([id, what], i) => `<li><span class="n">${i + 1}</span><a href="#${id}">${id}</a><span>${esc(what)}</span><span class="pill ${byId.get(id).status}">${STATUS[byId.get(id).status].decision}</span></li>`).join("")}</ol>
  <h3>Other journeys</h3>
  <div class="cols">${JOURNEYS.slice(1).map((j) => `<div class="box"><h4>${j.id} ${esc(j.name)}</h4><p class="muted">${j.steps.map(([id]) => `<a href="#${id}">${id}</a> <span class="dot ${byId.get(id).status}"></span>`).join(" → ")}</p></div>`).join("")}</div>
</div></section>

<section class="band" id="sequences"><div class="wrap">
  <h2>Where the gaps sit: Slack, karant.ai on Vercel, GitHub, the designer and the Release agent</h2>
  <p>Setup to Release, one diagram per stage. Shaded blocks: <span class="pill green">verified live</span> <span class="pill orange">partly verified</span> <span class="pill gray">untested</span> <span class="pill red">gap</span>. A crossed arrow is a message that is lost.</p>
  ${[...SEQUENCES, ...FLOWS].map((q) => `<h3 id="${q.id}">${q.id} · ${esc(q.title)}</h3><p class="muted">${esc(q.step ?? "Flowchart")} · gaps ${q.gaps.map((id) => `<a href="#${id}">${id}</a>`).join(" ")}</p><pre class="mermaid">${esc(q.mermaid)}</pre>`).join("\n")}
</div></section>

<section class="band plane" id="diagrams"><div class="wrap">
  <h2>State diagrams, by area</h2>
  <p>Edges carry their transition's colour; dashed edges are failures or refusals; thick edges are on a critical journey. Click a state to jump to it.</p>
  ${diagramList.filter((d) => d.key !== "lifecycle").map((d) => `<h3 id="diagram-${d.key}">${esc(d.title)}</h3><pre class="mermaid">${esc(d.flow)}</pre>`).join("\n")}
</div></section>

<section class="band plane" id="walkthrough"><div class="wrap">
  <h2>Visual walkthrough, transition by transition</h2>
  <p>Each transition shows Slack before, the action during, and Slack after. "As built" messages are made by the app's own message builders with the clinic-booking-uiux data; the checklist and the independent checks are under each.</p>
  ${GROUPS.filter((g) => g.key !== "lifecycle").map((g) => `<h3 id="walk-${g.key}">${esc(g.title)}</h3>${inGroup(g).map((t) => transitionCard(t, visuals)).join("")}`).join("\n")}
</div></section>

<section class="band" id="states"><div class="wrap">
  <h2>States: expected, as built, observed, differences</h2>
  ${ALL_STATES.map((s) => stateCard(s.id, visuals)).join("\n")}
</div></section>

<section class="band plane" id="matrix"><div class="wrap">
  <h2>Coverage and traceability</h2>
  <div class="scroll"><table><thead><tr><th>Area</th><th>Transitions</th><th>Verified</th><th>Partial</th><th>Failed</th><th>Untested</th></tr></thead><tbody>${areaRows()}</tbody></table></div>
  <h3>Every transition</h3>
  <div class="scroll"><table><thead><tr><th>ID</th><th>From → To</th><th>Status</th><th>Checks</th><th>Evidence</th><th>Issues</th><th>Journeys</th></tr></thead><tbody>${matrixRows().map((r) => `<tr><td><a href="#${r.id}">${r.id}</a></td><td>${r.from} → ${r.to}</td><td><span class="pill ${byId.get(r.id).status}">${r.status}</span></td><td>${r.checks}</td><td>${r.evidence.split(" ").filter(Boolean).map((e) => `<a href="#${e}">${e}</a>`).join(" ")}</td><td>${r.issues.split(" ").filter(Boolean).map((i) => `<a href="#${i}">${i}</a>`).join(" ")}</td><td>${r.journeys}</td></tr>`).join("")}</tbody></table></div>
</div></section>

<section class="band" id="gaps"><div class="wrap">
  <h2>Gaps: ${m.issues.filter((i) => i.priority === "P0").length} block release, ${m.issues.length} in all</h2>
  <p>Confidence: observed (seen live), code (confirmed by reading the code, untested), inference (likely; needs a test).</p>
  ${gapsHtml()}
</div></section>

<section class="band plane" id="tasks"><div class="wrap">
  <h2>Remaining work, in dependency order</h2>
  <div class="scroll"><table><thead><tr><th>#</th><th>Task</th><th>Priority</th><th>Effort</th><th>After</th><th>Decision</th></tr></thead><tbody>${tasks.map((i, n) => `<tr id="${i.category === "VE" ? i.id : `task-${i.id}`}"><td>${n + 1}</td><td><a href="#${i.id}">${i.id}</a> ${esc(i.title)}<br><span class="muted">${esc(CATEGORIES[i.category])}${i.category === "VE" ? ` · ${esc(i.task)}` : ""}</span></td><td>${i.priority}</td><td>${i.effort}</td><td>${i.depends.map((d) => `<a href="#${d}">${d}</a>`).join(" ")}</td><td>${i.decision ? `<a href="#${i.decision}">${i.decision}</a>` : ""}</td></tr>`).join("")}</tbody></table></div>
</div></section>

<section class="band" id="decisions"><div class="wrap">
  <h2>Decisions for the owner</h2>
  <div class="cols">${DECISIONS.map((d) => `<div class="box" id="${d.id}"><h4>${d.id} ${esc(d.title)}</h4><ul>${d.options.map(([k, what, trade]) => `<li><b>${k}.</b> ${esc(what)}. <span class="muted">${esc(trade)}.</span></li>`).join("")}</ul><p><b>Recommended: ${d.recommend}.</b> ${esc(d.why)}</p>${d.blocks.length ? `<p class="muted">Unblocks ${d.blocks.map((b) => `<a href="#${b}">${b}</a>`).join(" ")}</p>` : ""}</div>`).join("")}</div>
</div></section>

<section class="band plane" id="evidence"><div class="wrap">
  <h2>Evidence</h2>
  <div class="scroll"><table><thead><tr><th>ID</th><th>Kind</th><th>Build</th><th>What it shows</th><th>Where to check it</th></tr></thead><tbody>${Object.entries(EVIDENCE).map(([id, e]) => `<tr id="${id}"><td>${id}</td><td>${e.kind}</td><td>${esc(e.build)}</td><td>${esc(e.what)}</td><td>${esc(e.where)}</td></tr>`).join("")}</tbody></table></div>
</div></section>

<script>
{
  // Diagrams: rendered natively where the host does it; otherwise Mermaid is loaded here.
  const pending = () => document.querySelector("pre.mermaid:not([data-processed])");
  setTimeout(() => {
    if (!pending() || window.mermaid) return;
    const tag = document.createElement("script");
    tag.src = "https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js";
    tag.onload = () => { try { mermaid.initialize({ startOnLoad: false, securityLevel: "loose", theme: "default", flowchart: { useMaxWidth: false }, maxTextSize: 200000 }); mermaid.run(); } catch (e) {} };
    document.body.appendChild(tag);
  }, 800);
  const find = document.getElementById("find");
  find.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const id = find.value.trim().toUpperCase();
    const el = document.getElementById(id);
    if (el) { el.scrollIntoView({ block: "start" }); const d = el.querySelector("details"); if (d) d.open = true; history.replaceState(null, "", "#" + id); }
  });
}
</script>`;
}

// ---------------------------------------------------------------------------

const m = metrics();
const ready = readiness(m);
const visuals = await asBuilt();
const diagramList = diagrams();
const files = {
  "README.md": readmeMd(m, ready),
  "journey.md": journeyMd(),
  "sequences.md": sequencesMd(),
  "diagrams.md": diagramsMd(diagramList),
  "matrix.md": matrixMd(m),
  "matrix.csv": csv(),
  "gaps.md": gapsMd(),
  "tasks.md": tasksMd(),
  "decisions.md": decisionsMd(),
  "evidence.md": evidenceMd(),
  "site/index.html": site(m, ready, visuals, diagramList),
};
for (const g of GROUPS) if (inGroup(g).length) files[`checklists/${g.key}.md`] = checklistMd(g);
for (const d of diagramList) { files[`diagrams/${d.key}.state.mmd`] = d.state; files[`diagrams/${d.key}.flow.mmd`] = d.flow; }
for (const [path, content] of Object.entries(files)) {
  await mkdir(dirname(join(ROOT, path)), { recursive: true });
  await writeFile(join(ROOT, path), `${content.trimEnd()}\n`);
}
const missing = TRANSITIONS.flatMap((t) => [t.from, t.to].filter((id) => !stateOf(id)).map((id) => `${t.id}: ${id}`));
const badRefs = [...TRANSITIONS.flatMap((t) => [...t.issues, ...t.evidence]), ...ISSUES.flatMap((i) => [...i.transitions, ...i.depends, ...(i.decision ? [i.decision] : [])]), ...JOURNEYS.flatMap((j) => j.steps.map(([id]) => id))].filter((id) => !byId.has(id) && !EVIDENCE[id]);
const noVisual = ALL_STATES.filter((s) => !visuals[s.visual]).map((s) => s.id);
console.log(JSON.stringify({ files: Object.keys(files).length, transitions: TRANSITIONS.length, states: ALL_STATES.length, missing, badRefs: [...new Set(badRefs)], noVisual, unordered: ISSUES.length - taskOrder().length }, null, 1));
