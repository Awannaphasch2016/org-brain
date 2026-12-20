import { defineWorkflowTool, type WorkflowStepToolContext } from "eve/tools";
import { z } from "zod";
import { findBuildIssues, openBuildPullRequest, parsePlan } from "../../../../lib/build.mjs";
import { readRegisterFrom } from "../../../../lib/open-items.mjs";
import { assessReview, BUILD_REVIEWER, reviewCommentBody, reviewGateNote, reviewMessage, REVIEW_SCHEMA, type Review } from "../../../../lib/review-core.mjs";
import { postBuildReview } from "../../../../lib/review.mjs";
import { renderGateCard } from "../../../../lib/slack-gate.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { stepGraderRefusal } from "../../../../lib/harness-runtime.js";
import { HARNESS } from "../../../../generated/harness/implementation.js";
import { GRADER_TEXTS } from "../../../../generated/grader-texts/implementation.js";
import { readPlan, runProjectTests } from "../lib/sandbox-build.js";

// T4: the build is reviewed before its gate card exists. This tool opens the
// build pull request, has the independent Build Reviewer check it, posts the
// review on the pull request, and only then returns the gate card, which
// shows each feature issue as met, partly met, or not met.
// A review that fails never blocks the gate: the card then says that no
// review is available. The body imports only modules with no Node.js
// builtins; everything that talks to GitHub runs in a step.
export default defineWorkflowTool({
  description:
    "After every feature issue is committed on the build branch: run the tests again, open one build pull request, have the independent Build Reviewer review it, post the review on the pull request, and return the gate card with the review's result for each issue. " +
    "If the branch already has an open build pull request, it reviews that pull request's current head and returns a fresh card. " +
    "A revision adds a commit to the step's open pull request, so it stays the same pull request; the workflow chooses the branch and the pull request (CD-029). Never merges. Use this instead of create_build_pull_request.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    branch: z.string().min(1),
    title: z.string().optional(),
  }),
  async execute(input, ctx) {
    "use workflow";
    const opened = await openBuild(ctx, input);
    if (!opened.opened) return opened;
    let review: Review | null = null;
    let reason = "";
    try {
      const turn = await (await ctx.agent(BUILD_REVIEWER).send(reviewMessage({ projectId: input.projectId, pullNumber: opened.number }), { outputSchema: REVIEW_SCHEMA, signal: ctx.abortSignal })).result();
      if (turn.status === "completed" && Array.isArray((turn.data as { issues?: unknown } | undefined)?.issues)) review = assessReview(opened.issueIds, turn.data);
      else reason = `the reviewer ${turn.status}`;
    } catch (error) {
      reason = error instanceof Error ? error.message : "the reviewer failed";
    }
    const finished = await finish(ctx, { projectId: input.projectId, pullNumber: opened.number, headSha: opened.headSha, summary: opened.summary, review, reason });
    return { opened: true, url: opened.url, number: opened.number, branch: opened.branch, headSha: opened.headSha, merged: false, card: finished.card, review: review ? { counts: review.counts, issues: review.issues, tests: review.tests, outOfScope: review.outOfScope, summary: review.summary } : null, reviewPosted: finished.posted, reviewUnavailable: review ? null : reason };
  },
});

async function openBuild(ctx: WorkflowStepToolContext, { projectId, branch, title }: { projectId: string; branch: string; title?: string }) {
  "use step";
  // CD-058: a step may only use a calibrated grader. The build-reviewer is
  // the same in every variant of the step; nothing is opened before.
  const refused = await stepGraderRefusal(HARNESS, null, GRADER_TEXTS);
  if (refused) return { opened: false as const, refused };
  const sandbox = await ctx.getSandbox();
  const text = await readPlan(sandbox, projectId);
  const plan = parsePlan(text.issues, text.architecture, text.srs);
  if (!plan.ok) throw new Error(`the approved plan does not validate: ${plan.errors.join("; ")}`);
  const tests = await runProjectTests(sandbox, projectId);
  if (!tests.ok) return { opened: false as const, tests };
  const client = await githubClientFromContext(ctx, projectId);
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  const issueLinks = (await findBuildIssues(client, { projectId, issues: plan.issues })).flatMap((link) => (link.number ? [{ id: link.id, number: link.number }] : []));
  const result = await openBuildPullRequest(client, {
    projectId,
    openItems: await readRegisterFrom(sandbox, projectId),
    baseBranch: repository.default_branch,
    branch,
    plan,
    tests: { ok: true, command: tests.command },
    title,
    issueLinks,
  });
  return {
    opened: true as const,
    url: String(result.url),
    number: Number(result.number),
    branch: String(result.branch),
    headSha: String(result.headSha),
    summary: String(result.summary),
    issueIds: plan.issues.map((issue: { id: string }) => issue.id),
  };
}

async function finish(
  ctx: WorkflowStepToolContext,
  { projectId, pullNumber, headSha, summary, review, reason }: { projectId: string; pullNumber: number; headSha: string; summary: string; review: Review | null; reason: string },
) {
  "use step";
  const client = await githubClientFromContext(ctx, projectId);
  let posted = false;
  if (review) {
    try {
      await postBuildReview(client, { projectId, pullNumber, body: reviewCommentBody(review), allowMerged: true });
      posted = true;
    } catch (error) {
      console.error(`[review] build #${pullNumber} comment ${error instanceof Error ? error.message : "failed"}`);
    }
  }
  const card = renderGateCard({
    projectId,
    stage: "implementation",
    repo: `${client.owner}/${client.repo}`,
    pr: pullNumber,
    headSha,
    note: [summary, reviewGateNote(review, reason)].join("\n"),
  });
  return { card, posted };
}
