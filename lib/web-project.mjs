// Owner, 2026-12-10 (org-brain-ui #37): the project view of the web. Each
// ISO step's state is derived, never stored (agreed on org-brain-ui #16):
// from the project's register (projects/<id>/project.yaml, authoritative),
// its gate cards (open, decided, replaced) and its latest agent session.
import { createHash } from "node:crypto";
import { PHASES } from "./phases.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { readRepoTextFile } from "./github.mjs";
import { itemsDueAt, parseOpenItems } from "./open-items.mjs";
import { deliverableFor } from "./phases.mjs";
import { parseDefects } from "./testing.mjs";
import { documentLink, gateCardLinks } from "./slack-gate.mjs";

const STEP_KEYS = Object.freeze({ tor: "tor", "project-plan": "plan", srs: "srs", architecture: "arc", planning: "iss", implementation: "bld", testing: "tst", uat: "uat", release: "rel", closure: "cls" });
// Previews come from Build onwards (ISO-6, org-brain-ui #33).
const PREVIEW_STAGES = new Set(["implementation", "testing", "uat"]);

// The register, cached by the commit it was read at. Within `fresh` ms the
// cache answers without GitHub; after that one call reads the branch head,
// and the file is read again only when the head moved.
export function registerReader({ fresh = 30_000, now = Date.now } = {}) {
  const held = new Map();
  return async function readRegister(client, projectKey) {
    const kept = held.get(projectKey);
    if (kept && now() - kept.checkedAt < fresh) return kept.value;
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    const branch = repository?.default_branch || "main";
    const head = await client.request("GET", `/repos/${client.owner}/${client.repo}/branches/${encodeURIComponent(branch)}`);
    const sha = String(head?.commit?.sha ?? "");
    if (kept && kept.value.sha === sha) {
      kept.checkedAt = now();
      return kept.value;
    }
    const text = await readRepoTextFile(client, `projects/${projectKey}/project.yaml`, sha || branch);
    const value = { sha, register: text ? parseSimpleYaml(text) : null };
    held.set(projectKey, { value, checkedAt: now() });
    return value;
  };
}

const iso = (value) => (value ? new Date(value).toISOString() : null);

// One step's state from what Org Brain records.
//   waiting | active | in_review | recording | approved | needs_review | rejected
function stepState({ block, open, last, activeStage, stage, projectRejected }) {
  if (block === "approved") return "approved";
  if (block === "needs-review") return open ? "in_review" : "needs_review";
  if (block === "rejected" || (projectRejected && last?.decision === "rejected")) return "rejected";
  if (open) return "in_review";
  if (last?.decision === "approved") return "recording";
  if (activeStage === stage) return "active";
  return "waiting";
}

// A step's preview: its open card's own (Build's next build), else the
// latest verified build, with every verified build listed (ISO-6).
function previewOf(stage, previews, builds) {
  if (!PREVIEW_STAGES.has(stage)) return {};
  const latest = builds.at(-1) ?? null;
  const own = previews[stage] ?? null;
  if (!own && !latest) return {};
  const buildId = own && stage === "implementation" ? `build-${builds.length + 1}` : latest?.buildId ?? `build-${builds.length + 1}`;
  return { preview: { url: own ?? latest.url, buildId, builds } };
}

// The defects a Testing card reports (D12, org-brain-ui #30): the open ones
// in its docs/defects.md, as { id, severity, title }.
export function cardDefects(markdown) {
  const text = String(markdown ?? "");
  const titles = Object.fromEntries([...text.matchAll(/^### (D-\d{3})\b[:\s-]*(.*)$/gm)].map((match) => [match[1], match[2].trim()]));
  return parseDefects(text).filter((defect) => defect.status === "open").map((defect) => ({ id: defect.id, severity: defect.severity, title: titles[defect.id] || defect.id }));
}

// How many cards a step has had since its last approved one: 1 for the
// first card, 2 after one Request revision. A replaced card (a new commit
// on the same pull request) is not a new round.
function reviewRoundOf(cards) {
  const approved = cards.map((card, index) => (card.decision === "approved" ? index : -1)).filter((index) => index >= 0);
  const last = approved.at(-1) ?? -1;
  // After the last approval: the cards of the round now open. With none,
  // the step's last approved round counts, from the approval before it.
  const current = last < cards.length - 1 ? cards.slice(last + 1) : cards.slice((approved.at(-2) ?? -1) + 1, last + 1);
  return Math.max(1, current.filter((card) => card.state !== "replaced").length);
}

// The web's ProjectView. register: the parsed project.yaml or null; cards:
// gateCardsOf (oldest first); session: latestAgentSession or null;
// approvers: phaseApproverNames; userId: the person asking.
// builds: every verified build, oldest first: [{ buildId, url, verifiedAt }]
// (ISO-6, org-brain-ui #33): an approved Build card's preview. Testing and
// UAT run against the latest; Build shows its open card's preview first.
export function projectView({ project, register, sha = "", cards = [], session = null, approvers = [], userId = null, previews = {}, builds = [] }) {
  const projectRejected = register?.status === "rejected";
  const sessionStage = PHASES.find((phase) => phase.agent === session?.agent)?.stage ?? null;
  const firstOpen = PHASES.find((phase) => (register?.[phase.block]?.status ?? "none") !== "approved")?.stage ?? null;
  const activeStage = projectRejected ? null : sessionStage ?? firstOpen;
  const steps = PHASES.map((phase) => {
    const own = cards.filter((card) => card.stage === phase.stage);
    const open = own.filter((card) => card.state === "open").at(-1) ?? null;
    const last = own.filter((card) => card.state === "decided").at(-1) ?? null;
    const block = register?.[phase.block]?.status ?? "none";
    const state = stepState({ block, open, last, activeStage, stage: phase.stage, projectRejected });
    const approvals = own.filter((card) => card.decision === "approved").length;
    const names = approvers.filter((row) => row.phase === phase.stage);
    return {
      key: STEP_KEYS[phase.stage],
      stage: phase.stage,
      title: phase.title,
      group: phase.group,
      state,
      // The defect-fix loop re-opens Build and Testing as a new round (D12).
      round: Math.max(1, approvals + (state === "approved" ? 0 : 1)),
      // The review round within that round: 2 after one Request revision (org-brain-ui #111).
      reviewRound: reviewRoundOf(own),
      document: { path: phase.deliverable.path, name: phase.deliverable.name },
      approvedAt: iso(register?.[phase.block]?.baseline?.approvedAt ?? null),
      card: open ? { id: open.id, pullRequest: open.pr, headSha: open.head_sha, postedAt: iso(open.posted_at) } : null,
      approvers: names.map((row) => ({ userId: row.user_id, name: row.display_name })),
      canDecide: Boolean(open && userId && names.some((row) => row.user_id === userId)),
      ...previewOf(phase.stage, previews, builds),
    };
  });
  const status = projectRejected ? "rejected" : steps.every((step) => step.state === "approved") ? "completed" : steps.some((step) => step.state === "in_review") ? "in_review" : steps.some((step) => step.state === "recording") ? "recording" : "running";
  const current = steps.find((step) => ["in_review", "recording", "needs_review", "active"].includes(step.state)) ?? steps.find((step) => step.state !== "approved") ?? steps.at(-1);
  return { id: project.key, name: project.key, workflow: project.workflow_definition, repository: project.repository, status, currentStep: current.key, registerSha: sha || null, steps };
}

// A weak ETag over the answer: the web sends it back as If-None-Match.
export function etagOf(body) {
  return `W/"${createHash("sha256").update(JSON.stringify(body)).digest("base64url").slice(0, 27)}"`;
}

// Owner, 2026-12-10 (org-brain-ui #37): one card as the web shows it, with
// what Slack shows on it. Kept apart from the project view because checks
// and open items cost several GitHub reads each.
//   card: the gate_cards row; repo: owner/name of the project's repository;
//   summary: the card's text as posted; readiness: lib/readiness.mjs
//   readiness() at the card's commit, or null; registerText: the project's
//   open-items register at that commit, or null.
// documentText: the step's document at the card's commit, so a person
// without access to the repository can read what they approve (org-brain-ui #111).
export function cardView({ card, repo, summary = "", readiness = null, registerText = null, defectsText = null, documentText = null }) {
  const target = { projectId: card.project_key, stage: card.stage, repo, pr: Number(card.pr), headSha: card.head_sha };
  const deliverable = deliverableFor(card.stage);
  const document = documentLink(target);
  const due = registerText == null ? [] : itemsDueAt(parseOpenItems(registerText), card.stage);
  const open = card.state === "open";
  const checks = readiness ? { state: readiness.state, passed: readiness.passed, total: readiness.total, checks: readiness.items.map((item) => ({ name: item.name, label: item.label, status: item.state, ...(item.run?.url ? { url: item.run.url } : {}) })) } : null;
  const blockedBy = !open ? null : checks && checks.state !== "passed" ? "checks" : due.length ? "open_items" : null;
  return {
    id: card.id,
    stage: card.stage,
    step: STEP_KEYS[card.stage] ?? card.stage,
    state: card.state,
    decision: card.decision || null,
    pullRequest: Number(card.pr),
    headSha: card.head_sha,
    postedAt: iso(card.posted_at),
    summary,
    document: deliverable ? { path: deliverable.path, title: deliverable.name, ...(document ? { url: document.url } : {}), ...(typeof documentText === "string" ? { text: documentText } : {}) } : null,
    links: gateCardLinks(target),
    readiness: checks,
    openItems: due.map((item) => ({ id: item.id, text: item.summary, dueBy: item.neededBy })),
    ...(card.stage === "testing" && defectsText != null ? { defects: cardDefects(defectsText) } : {}),
    canApprove: open && blockedBy === null && Boolean(checks),
    approveBlockedBy: blockedBy,
  };
}
