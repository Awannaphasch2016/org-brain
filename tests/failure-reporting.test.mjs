// Owner, 2026-12-04: four fixes after the Task Tracker Lite 1675 build card
// for pull request #309. (1) A test job reports each failed test as an
// annotation on its own check run, and karant.ai names them on the card
// and in the automatic send-back (option C). (2) The next-step line follows
// its card. (3) The build card counts feature issues, not commits. (4) An
// approved test report says what runs next from its open defects.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { annotationCommands, failedTests, PER_TEST, summaryMarkdown } from "../scripts/report-test-failures.mjs";
import { failuresFromAnnotations, readCheckFailures, SUMMARY_TITLE, withCheckFailures } from "../lib/check-failures.mjs";
import { autoRevisionReason, CARD_FAILURES, readiness, withReadiness } from "../lib/readiness.mjs";
import { nextStepLine, nextStepMessageFor, refreshNextStep } from "../lib/next-step.mjs";
import { buildGateSummary } from "../lib/build.mjs";
import { decisionNotice, renderGateCard } from "../lib/slack-gate.mjs";

const HEAD = "a".repeat(40);
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

// The shape of node:test spec output in the 1675 proof run (commit 5e6ea16),
// with an older run's group failure ("2 subtests failed").
const OUTPUT = [
  "2026-12-04T08:44:22.6495476Z ✖ an unknown account id answers 404 with a link to the account list (30019.776413ms)",
  "  ✔ SC-002: refusals and account control (6134.83509ms)",
  "✖ SC-001 and SC-002 in chromium (61023.7ms)",
  "ℹ tests 120",
  "ℹ fail 3",
  "",
  "✖ failing tests:",
  "",
  "test at tests/checks/browser/accounts.check.js:128:1",
  "✖ an unknown account id answers 404 with a link to the account list (30019.776413ms)",
  "  locator.waitFor: Timeout 30000ms exceeded.",
  "  Call log:",
  "    - waiting for getByRole('link', { name: 'Back to the account list' }) to be visible",
  "",
  "test at tests/checks/browser/scenarios.check.js:20:1",
  "✖ SC-001 and SC-002 in chromium (61023.7ms)",
  "  '2 subtests failed'",
  "",
  "test at tests/checks/browser/tasks.check.js:183:1",
  "✖ AC-039 and AC-038: Cancel leaves the task unchanged; Delete removes it, and its address answers 404 (30482.5ms)",
  "  locator.waitFor: Timeout 30000ms exceeded.",
  "  Call log:",
  "    - waiting for getByRole('heading', { name: 'This task no longer exists', level: 1 }) to be visible",
].join("\n");

test("the report step finds each failed test and what it waited for, and leaves out groups that failed only through their tests", () => {
  const report = failedTests(OUTPUT.replace("'2 subtests failed'", "2 subtests failed"));
  assert.equal(report.total, 120);
  assert.deepEqual(report.failed.map((entry) => entry.name), [
    "an unknown account id answers 404 with a link to the account list",
    "AC-039 and AC-038: Cancel leaves the task unchanged; Delete removes it, and its address answers 404",
  ]);
  assert.equal(report.failed[0].error, "locator.waitFor: Timeout 30000ms exceeded. waiting for getByRole('link', { name: 'Back to the account list' }) to be visible");
  assert.deepEqual(failedTests("ℹ tests 5\nℹ fail 0\n").failed, []);
});

test("each failure becomes an annotation, at most 9 per step, and one summary annotation holds them all", () => {
  const failed = Array.from({ length: 12 }, (_, index) => ({ name: `test ${index + 1}: a, b`, error: "100% wrong\nsecond line" }));
  const commands = annotationCommands("Proof checks", { total: 50, failed });
  assert.equal(commands.length, PER_TEST + 1, "GitHub keeps about 10 error annotations per step");
  assert.equal(commands[0], "::error title=Proof checks%3A test 1%3A a%2C b::100%25 wrong%0Asecond line");
  const summary = commands.at(-1);
  assert.match(summary, new RegExp(`^::error title=${SUMMARY_TITLE}::`));
  const message = decodeURIComponent(summary.slice(summary.indexOf("::", 2) + 2).replace(/%0A/g, "%0A"));
  assert.equal(JSON.parse(message).failed.length, 12, "the summary keeps every failure");
  assert.match(summaryMarkdown("Proof checks", { total: 50, failed }), /^### Proof checks: 12 failed of 50/);
});

test("karant.ai reads the failures only from check runs made by GitHub Actions", async () => {
  const failed = [{ name: "a test", error: "boom" }];
  const annotations = [
    { annotation_level: "failure", title: "Proof checks: a test", message: "boom" },
    { annotation_level: "failure", title: SUMMARY_TITLE, message: JSON.stringify({ schema: 1, label: "Proof checks", total: 120, failed }) },
  ];
  assert.deepEqual(failuresFromAnnotations(annotations), { total: 120, failed, truncated: false });
  assert.deepEqual(failuresFromAnnotations(annotations.slice(0, 1)), { total: null, failed, truncated: false }, "without the summary, the per-test annotations");
  assert.equal(failuresFromAnnotations([]), null);

  const calls = [];
  const client = { owner: "o", repo: "r", async request(method, path) { calls.push(path); return annotations; } };
  assert.equal(await readCheckFailures(client, { id: 7, app: "some-other-app", url: null }), null);
  assert.equal(calls.length, 0, "another app's check run is not read");
  const found = await readCheckFailures(client, { id: 7, app: "github-actions", url: "https://github.com/o/r/runs/7" });
  assert.equal(calls[0], "/repos/o/r/check-runs/7/annotations?per_page=100");
  assert.equal(found.url, "https://github.com/o/r/runs/7");

  const run = (name, conclusion) => ({ id: 7, name, status: "completed", conclusion, app: "github-actions", url: "https://github.com/o/r/runs/7" });
  const result = await withCheckFailures(client, readiness({ stage: "implementation", projectId: "demo", checkRuns: [run("check", "success"), run("project", "success"), run("verify", "success"), run("proof", "failure")] }));
  assert.equal(result.items.find((item) => item.name === "proof").failures.total, 120);
  assert.equal(result.items.find((item) => item.name === "check").failures, undefined, "passed checks are not read");
});

function failedResult(count) {
  const failed = Array.from({ length: count }, (_, index) => ({ name: `failed test ${index + 1}`, error: `error ${index + 1}` }));
  const result = readiness({ stage: "implementation", projectId: "demo", checkRuns: ["check", "project", "verify"].map((name) => ({ name, status: "completed", conclusion: "success" })).concat({ name: "proof", status: "completed", conclusion: "failure", id: 1, app: "github-actions", url: "https://github.com/o/r/runs/1" }) });
  result.items.find((item) => item.name === "proof").failures = { total: 120, failed, url: "https://github.com/o/r/runs/1" };
  return result;
}

test("the card names up to 5 failed tests, counts the rest, and links the full list", () => {
  const card = renderGateCard({ projectId: "demo", stage: "implementation", repo: "o/r", pr: 309, headSha: HEAD });
  const text = JSON.stringify(withReadiness(card, failedResult(7)).blocks);
  assert.match(text, /✗ \*Proof checks:\* 7 failed of 120/);
  for (let index = 1; index <= CARD_FAILURES; index += 1) assert.match(text, new RegExp(`• failed test ${index}\\b`));
  assert.doesNotMatch(text, /failed test 6/);
  assert.match(text, /… and 2 more \(<https:\/\/github\.com\/o\/r\/runs\/1\|full list on GitHub>\)/);

  // A refresh without a note keeps the card's earlier send-back note (before
  // this, clicking the not-ready button dropped it).
  const noted = withReadiness(card, failedResult(1), { note: "Sent back to the agent automatically (attempt 1 of 2). A new card follows when it pushes a fix." });
  assert.match(JSON.stringify(withReadiness(noted, failedResult(1)).blocks), /Sent back to the agent automatically \(attempt 1 of 2\)/);
});

test("the automatic send-back names every failed test, so the agent does not have to guess", () => {
  const reason = autoRevisionReason({ pr: 309, headSha: HEAD, failed: ["Proof checks"], attempt: 1, result: failedResult(7) });
  assert.match(reason, /^Mandatory checks failed on commit aaaaaaa of pull request #309: Proof checks\. Proof checks: 7 failed of 120: 1\) failed test 1: error 1; .*7\) failed test 7: error 7\./);
  assert.match(reason, /do not weaken or skip a check/);
  const unread = readiness({ stage: "implementation", projectId: "demo", checkRuns: [{ name: "proof", status: "completed", conclusion: "failure" }] });
  assert.match(autoRevisionReason({ pr: 309, headSha: HEAD, failed: ["Proof checks"], attempt: 2, result: unread }), /Proof checks: the names of its failed tests could not be read from GitHub\./);
});

test("the next-step line says what the card says now, and is rewritten when the card changes", async () => {
  const base = renderGateCard({ projectId: "demo", stage: "implementation", repo: "o/r", pr: 309, headSha: HEAD });
  const failed = withReadiness(base, failedResult(2), { note: "Automatic send-back used 2 of 2 attempts. Decide with Request revision or Reject." });
  assert.equal(nextStepLine({ cards: [failed] }), "*Next step for you:* decide on the Build card above (pull request #309): Reject or Request revision. Approve is not offered because a mandatory check failed.");
  const sentBack = withReadiness(base, failedResult(2), { note: "Sent back to the agent automatically (attempt 1 of 2). A new card follows when it pushes a fix." });
  assert.match(nextStepLine({ cards: [sentBack] }), /^\*Next step for you:\* nothing yet\. A mandatory check failed on the Build card above \(pull request #309\), and the work went back to the agent automatically/);

  const thread = [
    { ts: "10.0", bot_id: "B", text: base.text, blocks: base.blocks },
    { ts: "10.1", bot_id: "B", text: "Next step for you: decide on the Build card above (pull request #309): Approve, Reject, or Request revision. Approve appears on it once its checks pass; the other buttons work now." },
    { ts: "11.0", bot_id: "B", text: "a later card", blocks: base.blocks },
    { ts: "11.1", bot_id: "B", text: "Next step for you: something else" },
  ];
  assert.equal(nextStepMessageFor(thread, "10.0").ts, "10.1");
  assert.equal(nextStepMessageFor(thread.slice(0, 1).concat(thread.slice(2)), "10.0"), null, "a later card ends the search");
  const calls = [];
  const slack = async (method, body) => (calls.push({ method, body }), { ok: true });
  assert.equal(await refreshNextStep({ slack, channelId: "C", messages: thread, cardTs: "10.0", card: failed }), true);
  assert.equal(calls[0].method, "chat.update");
  assert.equal(calls[0].body.ts, "10.1");
  assert.match(calls[0].body.text, /Approve is not offered because a mandatory check failed/);

  const watch = await read("lib/readiness-watch.mjs");
  assert.match(watch, /await refreshNextStep\(\{ slack, channelId, messages, cardTs: message\.ts, card: updated \}\)/);
  const gate = await read("lib/slack-gate.ts");
  assert.match(gate, /await refreshNextStep\(\{ slack: .*cardTs: action\.messageTs, card: updated \}\)/);
});

test("the build card counts feature issues, not commits, and names the revised ones", () => {
  const plan = { issues: Array.from({ length: 12 }, (_, index) => ({ id: `ISS-${String(index + 1).padStart(3, "0")}` })) };
  const built = [...plan.issues.map((issue) => issue.id), "ISS-009", "ISS-012"];
  const summary = buildGateSummary({ plan, built, tests: { ok: true, command: "node --test" } });
  assert.match(summary, /^Feature issues built: 12\/12\nBuild order: ISS-001 → .* → ISS-012\nRevised: ISS-009, ISS-012\n/);
  assert.equal((summary.match(/ISS-009/g) ?? []).length, 2, "once in the order, once as revised");
  assert.doesNotMatch(buildGateSummary({ plan, built: ["ISS-001"], tests: { ok: true, command: "x" } }), /Revised/);
});

test("an approved test report says what runs next from its open defects", async () => {
  const decision = { stage: "testing", pr: 302 };
  assert.equal(decisionNotice("approved", decision, { codeFixes: [{ id: "D-002" }, { id: "D-003" }] }).text, "Approved: Testing (pull request #302). Recording it as the new baseline. The report has open defects that need a code fix (D-002, D-003), so a build run fixes them next; testing runs again after that build is approved.");
  assert.match(decisionNotice("approved", decision, { codeFixes: [], next: "acceptance" }).text, /User acceptance \(UAT\) starts next\.$/);
  assert.match(decisionNotice("approved", decision, { codeFixes: null }).text, /What starts next depends on the report's open defects/);
  assert.match(decisionNotice("approved", { stage: "implementation", pr: 309 }, { next: "tester" }).text, /Testing starts next\.$/);
  // CD-037: without knowing the project's workflow definition, the notice assumes no order.
  assert.equal(decisionNotice("approved", { stage: "implementation", pr: 309 }).text, "Approved: Build (pull request #309). Recording it as the new baseline.");
  const gate = await read("lib/slack-gate.ts");
  assert.equal((gate.match(/const outlook = await approvalOutlook\(options, result\);\n\s+await post\(ctx, decisionNotice\(result\.status, result\.decision as \{ stage\?: string; pr\?: number \} \| undefined, outlook\)\);/g) ?? []).length, 2);
  const tester = await read("agents/tester/agent/core.md");
  assert.match(tester, /When the report has open critical or major defects that need a code fix, Approve records the report and starts a build run/);
  assert.match(tester, /never say that Approve moves to UAT while such defects are open: say that Approve sends them to the build to be fixed/);
});

test("the proof and project jobs save their test output and report failed tests even when a step fails", async () => {
  const proof = await read(".github/workflows/proof-task-tracker-lite-1675.yml");
  for (const command of ["node --test", "npm run check:pg", "npm run check:browser", 'node --test "tests/checks/restart/*.check.js"']) {
    assert.ok(proof.includes(`run: set -o pipefail; ${command} 2>&1 | tee -a "$RUNNER_TEMP/test-output.txt"`), command);
  }
  assert.match(proof, /- name: Report failed tests\n {8}if: always\(\)\n {8}run: node "\$GITHUB_WORKSPACE\/scripts\/report-test-failures\.mjs" "Proof checks" "\$RUNNER_TEMP\/test-output\.txt"/);
  assert.match(proof, /permissions:\n {2}contents: read\n/, "annotations need no write permission");
  const ci = await read(".github/workflows/project-ci.yml");
  assert.match(ci, /run: set -o pipefail; node scripts\/project-ci\.mjs run .* 2>&1 \| tee -a "\$RUNNER_TEMP\/test-output\.txt"/);
  assert.match(ci, /- name: Report failed tests\n {8}if: always\(\)\n {8}run: node scripts\/report-test-failures\.mjs "Project build and tests"/);
});
