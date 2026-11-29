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
  assert.deepEqual(buildCardTarget([srsCard, buildCard]), { projectId: "demo", pullNumber: 120 });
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
  assert.equal(none.length, 1);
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
