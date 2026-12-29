// The gate's decision record and required checks (lib/gate-decision.mjs), and
// who may resolve an open item (lib/tools/open_items.ts).
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { buildDecision, buildPending, ciState, parseDecisionComment, parseFencedRecord, PENDING_KIND, renderDecisionComment, renderPendingComment, requiredChecksForBranch, verifyGateDecision } from "../lib/gate-decision.mjs";
import { addOpenItem, parseOpenItems } from "../lib/open-items.mjs";

const SECRET = "test-signing-secret";
const HEAD = "a".repeat(40);
const BOT = "org-brain-bot[bot]";
const PERSON = "U0CFRUV378D";
const ORG = "11111111-1111-4111-8111-111111111111";
const USER = "22222222-2222-4222-8222-222222222222";
const AGENT = "33333333-3333-4333-8333-333333333333";
const GRANT = "44444444-4444-4444-8444-444444444444";
const WEB_PERSON = `web:${ORG}:${USER}`;

const COMMON = { projectId: "demo", stage: "tor", repo: "o/r", pr: 12, headSha: HEAD, action: "approve", decidedAt: "2026-12-10T12:00:00Z", idempotencyKey: "k", signingSecret: SECRET };
const slackDecision = (overrides = {}) => buildDecision({ ...COMMON, decidedBy: `slack:T1:${PERSON}`, slack: { channel: "C1", ts: "1.0", verification: "hmac", requestTimestamp: "1" }, ...overrides });
const agentDecision = () => buildDecision({ ...COMMON, decidedBy: WEB_PERSON, web: { cardId: "card", orgId: ORG, requestTimestamp: "1", agent: { id: AGENT, grant: GRANT } } });
const verify = (decision, overrides = {}) =>
  verifyGateDecision({
    comment: { authorLogin: BOT, body: renderDecisionComment(decision, "bot") },
    expectedAuthorLogin: BOT,
    repo: "o/r",
    pullNumber: 12,
    liveHeadSha: HEAD,
    allowedUserIds: [PERSON, WEB_PERSON],
    projectId: "demo",
    signingSecret: SECRET,
    ...overrides,
  });

test("a signed decision counts only for its own repository, pull request and action", () => {
  assert.equal(verify(slackDecision()).ok, true);
  assert.deepEqual(verify(slackDecision(), { repo: "o/other" }), { ok: false, reason: "wrong repo" });
  assert.deepEqual(verify(slackDecision(), { pullNumber: 13 }), { ok: false, reason: "wrong pull request" });
  assert.deepEqual(verify(slackDecision({ action: "revise" })), { ok: false, reason: "decision is not an approval" });
  assert.deepEqual(verify(slackDecision(), { expectedAction: "reject" }), { ok: false, reason: "decision is not reject" });
  assert.equal(verify(slackDecision({ action: "reject" }), { expectedAction: "reject" }).ok, true);
});

test("without an allowlist or a signing secret nobody's decision counts, on Slack or on the web", () => {
  for (const decision of [slackDecision(), agentDecision()]) {
    assert.deepEqual(verify(decision, { allowedUserIds: undefined }), { ok: false, reason: "decider is not on the allowlist" });
    assert.equal(verify(decision, { signingSecret: "" }).ok, false);
    assert.equal(verify(decision, { signingSecret: "another-secret" }).ok, false);
    assert.deepEqual(verify(decision, { ciGreen: false }), { ok: false, reason: "required CI is not green" });
  }
});

test("a delegate agent's decision must name itself and its grant, and a changed grant breaks the signature", () => {
  const decision = agentDecision();
  assert.equal(verify(decision).ok, true);
  const withWeb = (web) => ({ ...decision, web: { ...decision.web, ...web } });
  const changedGrant = withWeb({ agent: { ...decision.web.agent, grant: AGENT } });
  assert.deepEqual(verify(changedGrant), { ok: false, reason: "decision is not bound to the verified web session" });
  const unverified = { ok: false, reason: "web session was not verified" };
  assert.deepEqual(verify(withWeb({ agent: undefined })), unverified, "a delegate agent's key without the delegate agent");
  assert.deepEqual(verify(withWeb({ agent: { id: AGENT } })), unverified, "no grant");
  assert.deepEqual(verify(withWeb({ verification: "clerk" })), unverified, "a person's session cannot name a delegate agent");
});

test("a record with a bad field is refused with the field's name", () => {
  const reasonFor = (overrides) => parseDecisionComment(renderDecisionComment({ ...slackDecision(), ...overrides })).reason;
  assert.equal(reasonFor({ projectId: "../demo" }), "decision project is invalid");
  assert.equal(reasonFor({ repo: "o/r/x" }), "decision repo is invalid");
  assert.equal(reasonFor({ pr: 0 }), "decision pull request is invalid");
  assert.equal(reasonFor({ pr: "12" }), "decision pull request is invalid");
  assert.equal(reasonFor({ headSha: "a".repeat(39) }), "decision head SHA is invalid");
  assert.equal(reasonFor({ action: "merge" }), "decision action is invalid");
  assert.equal(reasonFor({ decidedBy: "slack:T1:bot" }), "decision actor is invalid");
  assert.equal(reasonFor({ idempotencyKey: "" }), "decision idempotency key is missing");
});

test("a record is found after a broken or different JSON block, and a pending record is never a decision", () => {
  const body = `\`\`\`json\n{broken\n\`\`\`\n\`\`\`json\n{"kind":"note"}\n\`\`\`\n${renderDecisionComment(slackDecision())}`;
  assert.deepEqual(parseDecisionComment(body), { ok: true, decision: slackDecision() });
  const pending = buildPending({ ...COMMON, action: "reject", requestedBy: PERSON, slack: { channel: "C1", messageTs: "1.0" } });
  const comment = renderPendingComment(pending, "bot");
  assert.deepEqual(parseFencedRecord(comment, PENDING_KIND), pending);
  assert.deepEqual(parseDecisionComment(comment), { ok: false, reason: "decision record is missing" });
  assert.equal(parseFencedRecord(undefined, PENDING_KIND), null);
});

test("a failed check outweighs one still running, and an unusable check name never passes", () => {
  const run = (name, conclusion, id = 1) => ({ id, name, status: conclusion ? "completed" : "in_progress", conclusion });
  const requiredChecks = ["check", "project"];
  assert.equal(ciState({ checkRuns: [run("project", "failure")], requiredChecks }), "failure", "the platform check is not reported yet");
  assert.equal(ciState({ checkRuns: [run("check", "success"), run("project", null)], requiredChecks }), "pending");
  assert.equal(ciState({ checkRuns: undefined, requiredChecks }), "pending");
  assert.equal(ciState({ checkRuns: [run("check", "skipped")] }), "failure", "only success passes");
  assert.equal(ciState({ checkRuns: [run("check", "success")], requiredChecks: ["check", ""] }), "failure");
  // Without start times GitHub's run id decides, as a number: 10 is after 9.
  assert.equal(ciState({ checkRuns: [run("check", "success", "10"), run("check", "failure", "9")] }), "success");
});

test("a baseline branch or a branch without a project waits for the platform's check only", () => {
  for (const ref of ["impl/demo/baseline/1", "impl/demo", "feature/impl/demo/x", undefined]) assert.deepEqual(requiredChecksForBranch(ref), ["check"], String(ref));
  assert.deepEqual(requiredChecksForBranch("impl/demo/1", "gate"), ["gate", "project", "verify"]);
});

// --- The open_items tool -----------------------------------------------------

// Who may work in the project comes from this list instead of the database.
const stubbed = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "../actors.js" && context.parentURL?.endsWith("/lib/tools/open_items.ts")) {
      return { url: `data:text/javascript,export const workersOf = async () => ${encodeURIComponent(JSON.stringify([PERSON, "U0COLLEAGUE"]))};`, shortCircuit: true };
    }
    return next(specifier, context);
  },
});
const { default: openItems } = await import("../lib/tools/open_items.ts");
stubbed.deregister();

const PATH = "projects/demo/open-items.md";
function session(principalId, text = null) {
  const files = new Map(text === null ? [] : [[PATH, text]]);
  const writes = [];
  const ctx = {
    session: { auth: { current: principalId ? { principalId } : null } },
    getSandbox: async () => ({
      readTextFile: async ({ path }) => files.get(path) ?? null,
      writeTextFile: async ({ path, content }) => {
        writes.push(path);
        files.set(path, content);
      },
    }),
  };
  return { run: (input) => openItems.execute({ projectId: "demo", ...input }, ctx), files, writes };
}
const REGISTER = addOpenItem("", "demo", { neededBy: "architecture", summary: "Which database?", proposed: "Postgres", raisedIn: "tor" }).text;
const RESOLVE = { action: "resolve", id: "OI-001", decision: "Postgres", decidedBy: PERSON };

test("the person whose answer started the turn resolves an item", async () => {
  const { run, files, writes } = session(`slack:T1:${PERSON}`, REGISTER);
  const { item } = await run(RESOLVE);
  assert.equal(item.status, "resolved");
  assert.equal(item.default, "confirmed");
  assert.match(item.decidedBy, new RegExp(`^${PERSON} \\d{4}-\\d{2}-\\d{2}$`));
  assert.deepEqual(parseOpenItems(files.get(PATH)).map(({ id, status }) => [id, status]), [["OI-001", "resolved"]]);
  assert.deepEqual(writes, [PATH]);
});

test("an item stays open when the decider is missing, not in the project, or not the person of this turn", async () => {
  const cases = [
    [`slack:T1:${PERSON}`, { ...RESOLVE, decidedBy: undefined }, /only by an allowed person/],
    ["slack:T1:U0OUTSIDER", { ...RESOLVE, decidedBy: "U0OUTSIDER" }, /only by an allowed person/],
    ["slack:T1:U0COLLEAGUE", RESOLVE, /answer this turn acts on \(U0COLLEAGUE\), not U0CFRUV378D/],
    [null, RESOLVE, /answer this turn acts on \(no person\)/],
  ];
  for (const [principal, input, refusal] of cases) {
    const { run, files, writes } = session(principal, REGISTER);
    await assert.rejects(run(input), refusal);
    assert.deepEqual(writes, []);
    assert.equal(files.get(PATH), REGISTER);
  }
});

test("adding starts a register when there is none; listing names what is due and writes nothing", async () => {
  const { run, writes } = session(null);
  assert.deepEqual(await run({ action: "list", stage: "architecture" }), { path: PATH, items: [], due: [] });
  await run({ action: "add", neededBy: "architecture", summary: "Which database?" });
  await assert.rejects(run({ action: "add", summary: "No phase" }), /unknown phase/);
  const listed = await run({ action: "list", stage: "tor" });
  assert.deepEqual(listed.items.map(({ id }) => id), ["OI-001"]);
  assert.deepEqual(listed.due, [], "a later phase needs it");
  assert.deepEqual((await run({ action: "list", stage: "architecture" })).due.map(({ id }) => id), ["OI-001"]);
  assert.deepEqual(writes, [PATH]);
});
