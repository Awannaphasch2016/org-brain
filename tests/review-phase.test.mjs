import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { deliverPhaseOutput } from "../lib/orchestrator.mjs";
import { phaseAgentSessionUrl, phaseTaskMessage } from "../lib/phase-hop.mjs";
import { buildCardTarget, postBuildReview, renderReview, REVIEW_MARKER, startBuildReview } from "../lib/review.mjs";
import { renderGateCard } from "../lib/slack-gate.mjs";

const HEAD = "a".repeat(40);
const buildCard = renderGateCard({ projectId: "demo", stage: "implementation", repo: "o/r", pr: 120, headSha: HEAD });
const srsCard = renderGateCard({ projectId: "demo", stage: "srs", repo: "o/r", pr: 99, headSha: HEAD });

test("only a build gate card starts a review", () => {
  assert.deepEqual(buildCardTarget([srsCard, buildCard]), { projectId: "demo", pullNumber: 120, repo: "o/r" });
  assert.equal(buildCardTarget([srsCard]), null);
  assert.equal(buildCardTarget([]), null);
});

test("posting a build card starts the Reviewer Agent and posts its summary, without touching the card", async () => {
  const posts = [];
  const started = [];
  await deliverPhaseOutput({
    cards: [buildCard],
    threadTs: "9.9",
    post: async (payload) => posts.push(payload),
    actor: { userId: "U0CFRUV378D" },
    review: (input) => startBuildReview({
      ...input,
      startAgent: async (start) => {
        started.push(start);
        return { agent: start.agent, sessionId: "sess-review" };
      },
      readReply: async () => ({ reply: "ISS-001 looks right. Tests pass.", ended: true }),
    }),
  });
  assert.equal(started[0].agent, "reviewer");
  assert.match(started[0].message, /Review build pull request #120\. Call load_build_review first\./);
  assert.equal(posts[0].blocks, buildCard.blocks, "the gate card is posted first, unchanged");
  assert.match(posts[1].text, /evidence only; your Approve is the approval/);
  assert.match(posts[2].text, /^Review of build #120:\nISS-001 looks right/);

  const none = [];
  await deliverPhaseOutput({ cards: [srsCard], post: async (payload) => none.push(payload), review: async () => assert.fail("no review for other gates") });
  assert.equal(none.length, 2, "the card, then the next step");
});

test("a review that fails says so and leaves the gate alone", async () => {
  const posts = [];
  const result = await startBuildReview({
    cards: [buildCard],
    threadTs: "9.9",
    post: async (payload) => posts.push(payload),
    startAgent: async () => {
      throw new Error("hop failed");
    },
    log: () => {},
  });
  assert.equal(result.started, false);
  assert.match(posts.at(-1).text, /could not review build #120\. The gate card is unchanged\./);
});

test("the review comment is evidence only and goes only on this project's open build pull request", async () => {
  assert.match(renderReview({ pullNumber: 120, headSha: HEAD, body: "Fine." }), /^<!-- iso-workflows-build-review -->\n\*\*Reviewer Agent: review of build #120\*\* at `aaaaaaaaaaaa`\n\nEvidence only\. This is not an approval/);
  const comments = [];
  const pulls = {
    120: { number: 120, state: "open", merged: false, head: { sha: HEAD, ref: "impl/demo/20261130T000000Z" }, base: { sha: "c".repeat(40) } },
    121: { number: 121, state: "open", merged: false, head: { sha: HEAD, ref: "spec/demo/srs/x" }, base: { sha: "c".repeat(40) } },
  };
  const client = {
    owner: "o",
    repo: "r",
    async request(method, path, options) {
      const pull = path.match(/\/pulls\/(\d+)$/);
      if (method === "GET" && pull) return pulls[Number(pull[1])];
      if (method === "GET" && /\/pulls\/\d+\/(reviews|comments)$/.test(path)) return [];
      if (method === "GET" && /\/issues\/\d+\/comments$/.test(path)) return [];
      if (method === "GET" && path === "/repos/o/r") return { default_branch: "main" };
      if (method === "GET" && path.includes("/compare/")) return { commits: [{ commit: { message: "ISS-001: Create tasks" } }] };
      if (method === "POST" && path.endsWith("/issues/120/comments")) {
        comments.push(options.body.body);
        return { html_url: "u" };
      }
      throw new Error(`unhandled ${method} ${path}`);
    },
  };
  const posted = await postBuildReview(client, { projectId: "demo", pullNumber: 120, body: "ISS-001 looks right." });
  assert.equal(posted.posted, true);
  assert.ok(comments[0].startsWith(REVIEW_MARKER));
  await assert.rejects(() => postBuildReview(client, { projectId: "demo", pullNumber: 121, body: "x" }), /impl\/demo\//);
  await assert.rejects(() => postBuildReview(client, { projectId: "other", pullNumber: 120, body: "x" }), /impl\/other\//);
});

test("the Reviewer Agent is hop-ready, read-only, and never approves", async () => {
  assert.match(phaseAgentSessionUrl("reviewer", { VERCEL_URL: "x.example" }), /\/eve\/reviewer\/v1\/session$/);
  assert.match(phaseTaskMessage({ agent: "reviewer", projectId: "demo" }), /Call load_build_review first/);
  const root = new URL("../agents/reviewer/agent/", import.meta.url);
  const channel = await readFile(new URL("channels/eve.ts", root), "utf8");
  assert.match(channel, /trustedForwarders: phaseTrustedForwarders/);
  for (const tool of ["write_file", "edit_file", "web_fetch", "web_search", "agent"]) {
    assert.match(await readFile(new URL(`tools/${tool}.ts`, root), "utf8"), /disableTool\(\)/, tool);
  }
  const tools = (await readdir(new URL("tools/", root))).sort();
  assert.ok(tools.includes("post_review.ts") && tools.includes("load_build_review.ts") && tools.includes("run_tests.ts"));
  const all = (await Promise.all(tools.map((tool) => readFile(new URL(`tools/${tool}`, root), "utf8")))).join("\n");
  assert.doesNotMatch(all, /pulls\/\$\{[^}]+\}\/reviews|\/merge|APPROVE|REQUEST_CHANGES/);
});

test("the build card shows each issue as met, partly met, or not met, from an independent review", async () => {
  // F-015: the card said "Feature issues built: 9/9" while one issue was
  // partly met and one was not met.
  const { assessReview, reviewCommentBody, reviewGateNote, REVIEW_SCHEMA } = await import("../lib/review-core.mjs");
  const review = assessReview(["ISS-001", "ISS-002", "ISS-003"], {
    issues: [
      { id: "ISS-001", status: "met", evidence: "Acceptance line holds; tests cover refusal." },
      { id: "ISS-002", status: "partly-met", evidence: "Closing the browser does not end the session (C-002), src/session.mjs:41." },
    ],
    tests: { ok: true, summary: "42 tests pass." },
    outOfScope: [],
    summary: "Two of three issues are delivered.",
  });
  // An issue the reviewer said nothing about is not met: silence is not acceptance.
  assert.deepEqual(review.counts, { met: 1, partlyMet: 1, notMet: 1 });
  assert.equal(review.issues[2].evidence, "The reviewer did not report on this issue.");
  const note = reviewGateNote(review);
  assert.match(note, /^Independent review: 1 met, 1 partly met, 1 not met, of 3 feature issues/);
  assert.match(note, /• ISS-002 partly met: Closing the browser does not end the session \(C-002\)/);
  assert.match(note, /• ISS-003 not met/);
  assert.doesNotMatch(note, /ISS-001/);
  assert.match(reviewCommentBody(review), /\| ISS-002 \| partly met \|/);
  assert.deepEqual(REVIEW_SCHEMA.properties.issues.items.properties.status.enum, ["met", "partly-met", "not-met"]);
  // A review that did not finish never blocks the gate; the card says so.
  assert.match(reviewGateNote(null, "the reviewer failed"), /^Independent review: not available \(the reviewer failed\)\. Check the pull request yourself/);
});

test("a build reviewed inside its own run does not start a second review", async () => {
  // F-014: the review started when the card was posted and arrived after the approval.
  const { cardsCarryReview } = await import("../lib/review.mjs");
  const reviewed = { ...buildCard, blocks: [{ type: "section", text: { type: "mrkdwn", text: "Project `demo`\nIndependent review: 2 met, 0 partly met, 0 not met, of 2 feature issues" } }, ...buildCard.blocks] };
  assert.equal(cardsCarryReview([reviewed]), true);
  assert.equal(cardsCarryReview([buildCard]), false);
  const posts = [];
  await deliverPhaseOutput({ cards: [reviewed], post: async (payload) => posts.push(payload), review: async () => assert.fail("already reviewed") });
  assert.equal(posts.length, 2, "the card, then the next step");
});

test("the reviewer is given the architecture's own statement for each component", async () => {
  // F-025: the architecture said closing the browser ends the session; the
  // build kept it for eight hours, and nothing compared the two.
  const { componentStatements } = await import("../lib/review-core.mjs");
  const statements = componentStatements("# Components\n\n### C-001 Pages\n\nSource: FR-001\nRenders the task list.\n\n### C-002 Sessions\n\nSource: FR-003\nSigning out, or closing the browser, ends the session.\n\n# Interfaces\n\nNone.\n");
  assert.deepEqual(Object.keys(statements), ["C-001", "C-002"]);
  assert.match(statements["C-002"], /^Sessions\nSource: FR-003\nSigning out, or closing the browser, ends the session\.$/);
  const loader = await readFile(new URL("../agents/reviewer/agent/tools/load_build_review.ts", import.meta.url), "utf8");
  assert.match(loader, /architectureStatements:/);
});

test("a review of a build that merged meanwhile is still posted as a record", async () => {
  // F-019: post_review refused pull request #129 because it had just merged.
  const comments = [];
  const client = {
    owner: "o",
    repo: "r",
    request: async (method, path, options) => {
      if (method === "GET" && /\/pulls\/120$/.test(path)) return { number: 120, state: "closed", merged: true, head: { sha: "a".repeat(40), ref: "impl/demo/20261130T000000Z" }, base: { sha: "b".repeat(40) } };
      if (method === "GET" && /\/(reviews|comments)$/.test(path)) return [];
      if (method === "POST" && /\/issues\/120\/comments$/.test(path)) {
        comments.push(options.body.body);
        return { html_url: "https://example.test/c/1" };
      }
      throw new Error(`unhandled ${method} ${path}`);
    },
  };
  await assert.rejects(() => postBuildReview(client, { projectId: "demo", pullNumber: 120, body: "Looks right." }), /not an open build pull request/);
  const posted = await postBuildReview(client, { projectId: "demo", pullNumber: 120, body: "Looks right.", allowMerged: true });
  assert.equal(posted.posted, true);
  assert.match(comments[0], /Reviewer Agent: review of build #120/);
});
