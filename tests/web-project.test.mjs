// Owner, 2026-12-10 (org-brain-ui #37): the web's project view, derived from
// the register, the gate cards and the latest agent session.
import assert from "node:assert/strict";
import test from "node:test";
import { getProject } from "../lib/web-api.mjs";
import { cardDefects, cardView, projectView, registerReader, etagOf } from "../lib/web-project.mjs";
import { platformFixture } from "./platform-harness.mjs";

const project = { key: "acme", workflow_definition: "iso", repository: "org/acme" };
const at = (minute) => new Date(Date.UTC(2026, 11, 10, 12, minute)).toISOString();
const stateOf = (view, key) => view.steps.find((step) => step.key === key).state;

test("each ISO step's state comes from the register, its cards and the latest session", () => {
  const register = { tor: { status: "approved", baseline: { approvedAt: at(0) } }, projectPlan: { status: "approved" }, srs: { status: "none" } };
  const cards = [
    { id: "c1", stage: "srs", pr: 4, head_sha: "a", state: "replaced", decision: "", posted_at: at(1), updated_at: at(2) },
    { id: "c2", stage: "srs", pr: 4, head_sha: "b", state: "open", decision: "", posted_at: at(2), updated_at: at(2) },
  ];
  const approvers = [{ phase: "srs", user_id: "u1", display_name: "Pat" }];
  const view = projectView({ project, register, sha: "s1", cards, session: { agent: "specification" }, approvers, userId: "u1" });
  assert.deepEqual(view.steps.map((step) => step.key), ["tor", "plan", "srs", "arc", "iss", "bld", "tst", "uat", "rel", "cls"]);
  assert.equal(stateOf(view, "tor"), "approved");
  assert.equal(stateOf(view, "srs"), "in_review");
  assert.equal(view.steps[2].card.id, "c2", "the newest open card, never the replaced one");
  assert.equal(view.steps[2].canDecide, true);
  assert.equal(stateOf(view, "arc"), "waiting");
  assert.equal(view.status, "in_review");
  assert.equal(view.currentStep, "srs");

  const other = projectView({ project, register, cards, approvers, userId: "u2" });
  assert.equal(other.steps[2].canDecide, false, "only the step's approvers may decide");
});

test("approved but not yet recorded is 'recording'; a rejected project stops", () => {
  const register = { tor: { status: "approved" }, projectPlan: { status: "none" } };
  const cards = [{ id: "c1", stage: "project-plan", pr: 2, head_sha: "a", state: "decided", decision: "approved", posted_at: at(1), updated_at: at(3) }];
  const recording = projectView({ project, register, cards });
  assert.equal(stateOf(recording, "plan"), "recording");
  assert.equal(recording.status, "recording");

  const rejected = projectView({ project, register: { ...register, status: "rejected" }, cards: [{ ...cards[0], decision: "rejected" }] });
  assert.equal(stateOf(rejected, "plan"), "rejected");
  assert.equal(rejected.status, "rejected");
});

test("the defect-fix loop re-opens Build and Testing as a new round", () => {
  const approved = Object.fromEntries(["tor", "projectPlan", "srs", "architecture", "planning"].map((block) => [block, { status: "approved" }]));
  const register = { ...approved, implementation: { status: "needs-review" }, testing: { status: "needs-review" } };
  const cards = [
    { id: "b1", stage: "implementation", state: "decided", decision: "approved", posted_at: at(1), updated_at: at(2) },
    { id: "t1", stage: "testing", state: "decided", decision: "approved", posted_at: at(3), updated_at: at(4) },
  ];
  const view = projectView({ project, register, cards, session: { agent: "implementation" } });
  assert.equal(stateOf(view, "bld"), "needs_review");
  assert.equal(view.steps.find((step) => step.key === "bld").round, 2);
  assert.equal(view.currentStep, "bld");
});

test("previews are shown from Build onwards only (ISO-6)", () => {
  const view = projectView({ project, register: null, previews: { srs: "https://srs.example.test", implementation: "https://bld.example.test" } });
  assert.equal(view.steps.find((step) => step.key === "srs").preview, undefined);
  assert.equal(view.steps.find((step) => step.key === "bld").preview.url, "https://bld.example.test");
});

test("the register is read again only when the branch head moved", async () => {
  let clock = 0;
  let head = "sha1";
  const reads = [];
  const client = {
    owner: "org", repo: "acme",
    async request(method, path) {
      reads.push(path);
      if (path.endsWith("/acme")) return { default_branch: "main" };
      if (path.includes("/branches/")) return { commit: { sha: head } };
      if (path.includes("/contents/")) return { encoding: "base64", content: Buffer.from("tor:\n  status: approved\n").toString("base64") };
      throw new Error(`unexpected ${path}`);
    },
  };
  const read = registerReader({ fresh: 1000, now: () => clock });
  assert.equal((await read(client, "acme")).register.tor.status, "approved");
  const first = reads.length;
  await read(client, "acme");
  assert.equal(reads.length, first, "within the fresh window GitHub is not asked");
  clock = 2000;
  await read(client, "acme");
  assert.equal(reads.filter((path) => path.includes("/contents/")).length, 1, "same head: the file is not read again");
  head = "sha2";
  clock = 4000;
  assert.equal((await read(client, "acme")).sha, "sha2");
  assert.equal(reads.filter((path) => path.includes("/contents/")).length, 2);
});

test("the ETag changes only when the view changes", () => {
  assert.equal(etagOf({ a: 1 }), etagOf({ a: 1 }));
  assert.notEqual(etagOf({ a: 1 }), etagOf({ a: 2 }));
});

test("GET project: permission, not found, and a recording that failed shows as blocked", async () => {
  const { store, anak, internal } = await platformFixture();
  const ISSUER = "https://clerk.example.test";
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const person = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } };
  const stranger = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_nobody" } };
  await store.createProject({ orgId: internal.id, key: "acme", workflowDefinition: "iso", repository: "org/acme", createdBy: anak.id });
  const readRegister = async () => ({ sha: "s1", register: { tor: { status: "approved" }, projectPlan: { status: "none" } } });

  assert.equal((await getProject(store, stranger, { orgId: internal.id, projectKey: "acme", readRegister })).status, 403);
  assert.equal((await getProject(store, person, { orgId: internal.id, projectKey: "nope", readRegister })).status, 404);

  await store.recordGateCard({ projectKey: "acme", stage: "project-plan", pr: 2, headSha: "a", channelId: "C1", threadTs: "1.0", messageTs: "2.0" });
  await store.decideGateCard({ channelId: "C1", messageTs: "2.0", decision: "approved" });
  let view = (await getProject(store, person, { orgId: internal.id, projectKey: "acme", readRegister })).body;
  assert.equal(stateOf(view, "plan"), "recording");
  await store.addRunMessage({ projectKey: "acme", kind: "event", agent: "project-planner", body: "Gate could not finish the recording.", structured: { type: "recording_blocked", stage: "project-plan", pr: 2 } });
  view = (await getProject(store, person, { orgId: internal.id, projectKey: "acme", readRegister })).body;
  assert.equal(stateOf(view, "plan"), "recording_blocked");
  await store.recordGateCard({ projectKey: "acme", stage: "implementation", pr: 7, headSha: "c", channelId: "C1", threadTs: "1.0", messageTs: "3.0" });
  const asked = [];
  const previews = async (key, open) => { asked.push(...open.map((card) => card.stage)); return { implementation: "https://acme-git-build.example.test" }; };
  view = (await getProject(store, person, { orgId: internal.id, projectKey: "acme", readRegister, previews })).body;
  assert.deepEqual(asked, ["implementation"], "only open cards are asked for a preview");
  assert.equal(view.steps.find((step) => step.key === "bld").preview.url, "https://acme-git-build.example.test");
  assert.match(view.steps[1].blockedReason, /could not finish the recording/);
});

test("a card shows its document, links, checks and the open items due by its step", async () => {
  const { cardView } = await import("../lib/web-project.mjs");
  const card = { id: "c1", project_key: "acme", stage: "srs", pr: 4, head_sha: "a".repeat(40), state: "open", decision: "", posted_at: at(1) };
  const readiness = { state: "running", passed: 1, total: 2, items: [{ name: "check", label: "Repository layout", state: "passed", run: { url: "https://ci.example.test/1" } }, { name: "verify", label: "Browser verification", state: "running", run: null }] };
  const register = ["- OI-001 | needed-by: srs | open | Confirm the payment provider", "- OI-002 | needed-by: architecture | open | Pick the region", "- OI-003 | needed-by: tor | resolved | Scope | decision: yes | decided-by: U1 2026-12-01"].join("\n");
  const view = cardView({ card, repo: "org/acme", summary: "SRS ready for review.", readiness, registerText: register });
  assert.equal(view.document.path, "docs/srs.md");
  assert.match(view.document.url, /github\.com\/org\/acme\/blob\/a{40}\/projects\/acme\/docs\/srs\.md/);
  assert.deepEqual(view.links.map((link) => link.label), ["View document", "View changes", "Open pull request"]);
  assert.deepEqual(view.readiness.checks.map((check) => check.status), ["passed", "running"]);
  assert.equal(view.readiness.checks[0].url, "https://ci.example.test/1");
  assert.deepEqual(view.openItems.map((item) => item.id), ["OI-001"], "only items due by this step, still open");
  assert.equal(view.canApprove, false);
  assert.equal(view.approveBlockedBy, "checks");
  const ready = cardView({ card, repo: "org/acme", readiness: { ...readiness, state: "passed", passed: 2 }, registerText: register });
  assert.equal(ready.approveBlockedBy, "open_items");
  const clear = cardView({ card, repo: "org/acme", readiness: { ...readiness, state: "passed", passed: 2 }, registerText: "" });
  assert.equal(clear.canApprove, true);
  assert.equal(cardView({ card: { ...card, state: "decided", decision: "approved" }, repo: "org/acme" }).approveBlockedBy, null);
});

test("GET card: reads GitHub only for an open card, and keeps the posted text", async () => {
  const { getCard } = await import("../lib/web-api.mjs");
  const { store, anak, internal } = await platformFixture();
  const ISSUER = "https://clerk.example.test";
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const person = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } };
  await store.createProject({ orgId: internal.id, key: "acme", workflowDefinition: "iso", repository: "org/acme", createdBy: anak.id });
  const card = await store.recordGateCard({ projectKey: "acme", stage: "srs", pr: 4, headSha: "a".repeat(40), repo: "org/acme", channelId: "C1", threadTs: "1.0", messageTs: "2.0" });
  await store.addRunMessage({ projectKey: "acme", kind: "card", agent: "specification", body: "SRS ready for review.", structured: { stage: "srs", pr: 4, headSha: "a".repeat(40) } });
  let reads = 0;
  const readFacts = async () => { reads += 1; return { repo: "org/acme", readiness: { state: "passed", passed: 1, total: 1, items: [] }, registerText: "" }; };
  const open = await getCard(store, person, { orgId: internal.id, projectKey: "acme", cardId: card.id, readFacts });
  assert.equal(open.status, 200);
  assert.equal(open.body.summary, "SRS ready for review.");
  assert.equal(open.body.canApprove, true);
  await store.decideGateCard({ channelId: "C1", messageTs: "2.0", decision: "approved" });
  const closed = await getCard(store, person, { orgId: internal.id, projectKey: "acme", cardId: card.id, readFacts });
  assert.equal(closed.body.state, "decided");
  assert.equal(reads, 1, "a closed card is answered from the database alone");
  assert.equal((await getCard(store, person, { orgId: internal.id, projectKey: "acme", cardId: "not-a-uuid", readFacts })).status, 404);
});

test("every verified build is listed; Testing and UAT show the latest, Build its open card's (ISO-6)", () => {
  const builds = [{ buildId: "build-1", url: "https://b1.example.test", verifiedAt: at(1) }, { buildId: "build-2", url: "https://b2.example.test", verifiedAt: at(2) }];
  const view = projectView({ project, register: null, previews: { implementation: "https://next.example.test" }, builds });
  const step = (key) => view.steps.find((entry) => entry.key === key).preview;
  assert.deepEqual(step("tst"), { url: "https://b2.example.test", buildId: "build-2", builds });
  assert.equal(step("uat").buildId, "build-2");
  assert.deepEqual([step("bld").url, step("bld").buildId], ["https://next.example.test", "build-3"]);
  assert.equal(step("srs"), undefined);
  assert.equal(projectView({ project, register: null }).steps.find((entry) => entry.key === "tst").preview, undefined, "no build, no preview");
});

test("a Testing card lists its open defects (D12)", () => {
  const text = "# Defects\n\n### D-001: Login button does nothing\n- Severity: Critical\n- Status: Open\n\n### D-002 Typo in footer\n- Severity: minor\n- Status: closed\n";
  assert.deepEqual(cardDefects(text), [{ id: "D-001", severity: "critical", title: "Login button does nothing" }]);
  const card = { id: "c1", project_key: "acme", stage: "testing", pr: 7, head_sha: "a".repeat(40), state: "open", decision: "", posted_at: at(3) };
  assert.equal(cardView({ card, repo: "org/acme", defectsText: text }).defects.length, 1);
  assert.equal(cardView({ card: { ...card, stage: "uat" }, repo: "org/acme", defectsText: text }).defects, undefined, "only Testing cards");
});

test("a step's review round counts Request revision; a replaced card is not a new round (org-brain-ui #111)", () => {
  const card = (id, decision, state = "decided") => ({ id, stage: "tor", pr: 1, head_sha: id.repeat(40).slice(0, 40), state, decision, posted_at: at(1) });
  const roundOf = (cards) => projectView({ project, register: null, cards }).steps.find((step) => step.key === "tor").reviewRound;
  assert.equal(roundOf([card("a", "", "open")]), 1);
  assert.equal(roundOf([card("a", "revise"), card("b", "", "open")]), 2);
  assert.equal(roundOf([card("a", "", "replaced"), card("b", "", "open")]), 1);
  assert.equal(roundOf([card("a", "revise"), card("b", "approved")]), 2, "an approved step keeps the round it was approved in");
});

test("a card carries its document's text, for someone who can't open the repository (org-brain-ui #111)", () => {
  const card = { id: "c1", project_key: "acme", stage: "tor", pr: 2, head_sha: "a".repeat(40), state: "open", decision: "", posted_at: at(3) };
  assert.equal(cardView({ card, repo: "org/acme", documentText: "# TOR\nHighlight after 4 days." }).document.text, "# TOR\nHighlight after 4 days.");
  assert.equal(cardView({ card, repo: "org/acme" }).document.text, undefined);
});
