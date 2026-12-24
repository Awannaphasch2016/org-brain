// Three refusals for the requirements step, each OFF unless its setting is
// on (owner's direction of 24 Dec 2026, to be tested before anything is
// turned on). All three are code: none calls a model.
//
//   inputCheck       the step does not start when an input a real run has is
//                    absent, and says which
//   consistencyPass  before the verifier reads a draft, what the document
//                    says in two places is compared where code can compare
//                    it exactly; a mismatch goes back to the writer
//   personQuote      a finding that needs a person must quote the passage of
//                    the inputs it looked at; one without a quotation is
//                    returned to the verifier once and then dropped, with a
//                    recorded reason
//
// What the consistency pass does NOT compare: two wordings of a defined
// term. That is a judgment, and a check that guesses would send the writer
// findings that are not so.

export const SRS_REFUSALS_OFF = Object.freeze({ inputCheck: false, consistencyPass: false, personQuote: false });

// The three for the REAL step. ALL OFF: the step runs as it did. Turning one
// on is a change of this line in a pull request of its own, on the owner's
// word, after the test of 24 Dec 2026.
export const SRS_REFUSALS = SRS_REFUSALS_OFF;

// The settings, checked: three booleans, each false unless given true.
export function srsRefusals(raw = {}) {
  const out = {};
  for (const key of Object.keys(SRS_REFUSALS_OFF)) {
    if (raw?.[key] !== undefined && typeof raw[key] !== "boolean") throw new Error(`${key} must be true or false`);
    out[key] = raw?.[key] === true;
  }
  return Object.freeze(out);
}

// --- (a) the inputs ----------------------------------------------------------

// What a real run of the step is given (lib/srs-unit.mjs readSrsDraft, and
// the project's record of its baselines). Each is { name, present }.
// found: { tor, plan, analysis, register, torCommit, torSha256, planSha256 }
export function missingSrsInputs(found = {}) {
  const text = (value) => typeof value === "string" && value.trim().length > 0;
  const wanted = [
    ["the approved TOR (docs/tor.md)", text(found.tor)],
    ["the approved project plan (docs/project-plan.md)", text(found.plan)],
    ["the TOR analysis (docs/tor-analysis.md)", text(found.analysis)],
    ["the open-items register", text(found.register)],
    ["the TOR baseline's merge commit", /^[0-9a-f]{40}$/.test(String(found.torCommit ?? ""))],
    ["the TOR baseline's sha256", /^[0-9a-f]{64}$/.test(String(found.torSha256 ?? ""))],
    ["the project plan's sha256", /^[0-9a-f]{64}$/.test(String(found.planSha256 ?? ""))],
  ];
  return wanted.filter(([, present]) => !present).map(([name]) => name);
}

// The same question for a case given as one text (the Agent Playground,
// where the writer has no tools): each part is looked for by its heading or
// its form. A part under another name is reported missing; that errs on
// refusing.
export function missingCaseInputs(input) {
  const text = String(input ?? "");
  const heading = (pattern) => new RegExp(`^#{1,4} .*(?:${pattern})`, "im").test(text);
  const wanted = [
    ["the approved TOR", heading("approved TOR|docs/tor\\.md")],
    ["the approved project plan", heading("project plan|docs/project-plan\\.md")],
    ["the TOR analysis", heading("TOR analysis|docs/tor-analysis\\.md")],
    ["the elicitation log (the answers already given)", heading("elicitation log|docs/elicitation-log\\.md")],
    ["the open-items register", heading("open-items register|open items register")],
    ["the TOR baseline's merge commit", /\b[0-9a-f]{40}\b/.test(text)],
    ["a baseline sha256", /\b[0-9a-f]{64}\b/.test(text)],
  ];
  return wanted.filter(([, present]) => !present).map(([name]) => name);
}

export function inputRefusalText(missing) {
  return `the step did not start: ${missing.length === 1 ? "an input a real run has is" : "inputs a real run has are"} missing: ${missing.join("; ")}`;
}

// --- (b) what the document says in two places --------------------------------

const ID = /\b(?:FR|NFR|AC)-\d{3}\b/g;

function blocks(document) {
  const text = String(document ?? "");
  const heads = [...text.matchAll(/^#{2,4} ((?:FR|NFR|AC)-\d{3})\b.*$/gm)];
  return heads.map((head, index) => {
    const end = text.slice(head.index + head[0].length).search(/^#{1,4} /m);
    const stop = end === -1 ? text.length : head.index + head[0].length + end;
    const body = text.slice(head.index + head[0].length, Math.min(stop, heads[index + 1]?.index ?? text.length));
    const status = body.match(/^\s*(?:[-*]\s+)?Status\s*:\s*(.+)$/im)?.[1]?.trim().toLowerCase() ?? null;
    return { id: head[1], status };
  });
}

// The rows of the traceability table: in `traceability` when the step keeps
// it as a file of its own, else under a heading of the document that names
// it. A row is a table line whose first cell is one requirement id.
function traceabilityIds(document, traceability) {
  let text = typeof traceability === "string" && traceability.trim() ? traceability : null;
  if (text === null) {
    const all = String(document ?? "");
    const head = all.match(/^#{1,4} .*docs\/traceability\.md.*$/im);
    if (!head) return null;
    // The file is carried at the end of the document, with headings of its
    // own (seen in real drafts: a "# Title" under the "## Appendix" line), so
    // everything after the heading that names it is read as the table.
    text = all.slice(head.index + head[0].length);
  }
  return [...text.matchAll(/^\|\s*((?:FR|NFR)-\d{3})\s*\|/gm)].map((row) => row[1]);
}

// -> the mismatches, each one plain sentence for the writer. Empty: none found.
export function consistencyFindings(document, { traceability = null } = {}) {
  const text = String(document ?? "");
  const found = blocks(text);
  const out = [];
  const defined = new Map();
  for (const block of found) defined.set(block.id, (defined.get(block.id) ?? 0) + 1);
  for (const [id, times] of defined) if (times > 1) out.push(`${id} is defined ${times} times; an identifier names one requirement or criterion`);

  const referred = new Set(text.match(ID) ?? []);
  const unknown = [...referred].filter((id) => !defined.has(id)).sort();
  if (unknown.length) out.push(`these identifiers are referred to and defined nowhere in the document: ${unknown.join(", ")}`);

  const statusOf = new Map(found.map((block) => [block.id, block.status]));
  for (const line of text.matchAll(/^\s*(?:%%\s*)?Shows\s*:\s*(.+)$/gim)) {
    const ids = line[1].match(ID) ?? [];
    // Requirements only: an acceptance criterion carries no status of its own.
    // And only where a status was read: a status line in a form this does
    // not read says nothing, and is not held against the diagram.
    const notApproved = ids.filter((id) => /^(?:FR|NFR)-/.test(id) && typeof statusOf.get(id) === "string" && !statusOf.get(id).startsWith("approved"));
    if (notApproved.length) out.push(`a diagram's "Shows" line names requirements that are not Approved: ${[...new Set(notApproved)].join(", ")}`);
  }

  const rows = traceabilityIds(text, traceability);
  if (rows !== null) {
    const requirements = found.filter((block) => /^(?:FR|NFR)-/.test(block.id)).map((block) => block.id);
    const absent = requirements.filter((id) => !rows.includes(id));
    const extra = [...new Set(rows.filter((id) => !defined.has(id)))];
    const twice = [...new Set(rows.filter((id, index) => rows.indexOf(id) !== index))];
    if (absent.length) out.push(`the traceability table has no row for: ${[...new Set(absent)].join(", ")}`);
    if (extra.length) out.push(`the traceability table has rows for identifiers the document does not define: ${extra.join(", ")}`);
    if (twice.length) out.push(`the traceability table has more than one row for: ${twice.join(", ")}`);
  }

  // A stated count of requirements, where the document states one in these
  // words. Both readings of "how many" are allowed: with and without the
  // withdrawn ones.
  for (const [pattern, prefix, name] of [[/\b(\d+)\s+functional requirements\b/gi, "FR-", "functional requirements"], [/\b(\d+)\s+non-functional requirements\b/gi, "NFR-", "non-functional requirements"]]) {
    // Each identifier once: one defined twice is reported above, not counted twice here.
    const all = found.filter((block, index) => block.id.startsWith(prefix) && found.findIndex((other) => other.id === block.id) === index);
    const live = all.filter((block) => block.status !== "withdrawn"); // vocab-lint: ignore (a requirement's own status word, lib/srs-structure.mjs)
    for (const stated of text.matchAll(pattern)) {
      const n = Number(stated[1]);
      if (n !== all.length && n !== live.length) out.push(`the document says "${stated[0]}" and defines ${all.length}${live.length !== all.length ? ` (${live.length} not withdrawn)` : ""}`);
    }
  }
  return [...new Set(out)];
}

// --- (c) a finding for a person quotes what it looked at ---------------------

const squeeze = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();

// The quotations in a finding's text: what stands between a pair of quotation
// marks or backticks, at least 12 characters long.
export function quotationsIn(text) {
  const out = [];
  for (const match of String(text ?? "").matchAll(/"([^"\n]{12,})"|“([^”\n]{12,})”|'([^'\n]{12,})'|`([^`\n]{12,})`/g)) out.push(match[1] ?? match[2] ?? match[3] ?? match[4]);
  return out;
}

// True when the finding quotes a passage that stands in the inputs, word for
// word (spaces and letter case apart).
export function quotesTheInputs(finding, input) {
  const ground = squeeze(input);
  return quotationsIn(finding?.text).some((quote) => ground.includes(squeeze(quote)));
}

export const PERSON_QUOTE_ASK = [
  "Some of your findings are marked person and quote nothing from the input. They are listed below.",
  "For each listed finding, do one of three things. Quote, between quotation marks and word for word, the passage of the input you looked at, and say why it does not settle the matter; keep it marked person. Or mark it writer, if a revision can fix it. Or leave it out, to withdraw it.",
  "Return ONLY the listed findings you keep, in the same structure as before. Do not add findings. Repeat your scores unchanged: they are already recorded and will not be read again.",
  "",
  "Findings without a quotation:",
].join("\n");

export const PERSON_QUOTE_DROPPED = "dropped: marked as needing a person, and it quoted no passage of the inputs after being asked once";
