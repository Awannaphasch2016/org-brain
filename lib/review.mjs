import { gateCardTarget } from "./gate-card-target.mjs";
// Phase 5 review: after the build gate card is posted, the Reviewer Agent
// reads the build pull request, runs its tests, and posts one evidence-only
// comment. It never approves or blocks; the owner's Approve is the approval.
import { assertBuildBranch, builtIssueIds } from "./build.mjs";
import { branchCommitMessages, commentOnPullRequest, getPullRequestStatus } from "./github.mjs";

export const REVIEWER_AGENT = "reviewer";
export const REVIEW_MARKER = "<!-- iso-workflows-build-review -->";

// The build card in a set of posted cards: its gate block id names the
// implementation stage and the pull request, and its text names the project.
export function buildCardTarget(cards) {
  for (const card of cards ?? []) {
    const target = gateCardTarget(card);
    if (target?.stage === "implementation") return { projectId: target.projectId, pullNumber: target.pr, repo: target.repo ?? null };
  }
  return null;
}

// A build card produced by open_reviewed_build already shows the review.
export function cardsCarryReview(cards) {
  return (cards ?? []).some((card) => /Independent review: /.test(JSON.stringify(card ?? {})));
}

export function reviewTaskMessage({ projectId, pullNumber }) {
  return [
    `Project ${projectId}. Review build pull request #${pullNumber}.`,
    "Call load_build_review first.",
    "Do not wait for another Slack message.",
  ].join(" ");
}

// Loads what the reviewer needs from GitHub: the pull request must be an open
// build pull request for this project.
export async function buildReviewSource(client, { projectId, pullNumber }) {
  const status = await getPullRequestStatus(client, pullNumber);
  if (status.state !== "open" || status.merged) throw new Error(`#${pullNumber} is not an open build pull request`);
  assertBuildBranch(projectId, status.headRef);
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  const messages = await branchCommitMessages(client, { baseBranch: repository.default_branch, branch: status.headRef });
  return { headRef: status.headRef, headSha: status.headSha, built: builtIssueIds(messages), messages };
}

async function mergedOrOpenBuild(client, { projectId, pullNumber }) {
  const status = await getPullRequestStatus(client, pullNumber);
  assertBuildBranch(projectId, status.headRef);
  return { headRef: status.headRef, headSha: status.headSha };
}

export function renderReview({ pullNumber, headSha, body }) {
  return [
    REVIEW_MARKER,
    `**Reviewer Agent: review of build #${pullNumber}** at \`${String(headSha ?? "").slice(0, 12)}\``,
    "",
    "Evidence only. This is not an approval and does not block. The owner approves on the Slack gate card.",
    "",
    String(body ?? "").trim(),
  ].join("\n");
}

// allowMerged (F-019): a review of a build that merged while it was being
// reviewed is still posted, as a record. Nothing else accepts a merged build.
export async function postBuildReview(client, { projectId, pullNumber, body, allowMerged = false }) {
  const source = allowMerged ? await mergedOrOpenBuild(client, { projectId, pullNumber }) : await buildReviewSource(client, { projectId, pullNumber });
  if (!String(body ?? "").trim()) throw new Error("the review is empty");
  const comment = await commentOnPullRequest(client, pullNumber, renderReview({ pullNumber, headSha: source.headSha, body }));
  return { posted: true, pullNumber, headSha: source.headSha, url: comment?.html_url ?? null };
}

// Starts the Reviewer Agent for a build card and posts its summary in the
// thread. A failure never touches the gate: the card stays as it is.
// The review's opening, for the thread; the whole review is kept on the pull
// request when recordNotes is given (Q-9), as the build agent's notes are.
function opening(text, limit = 420) {
  const first = String(text ?? "").trim().split(/\n\s*\n/)[0] ?? "";
  const plain = first.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\s*\n\s*/g, " ").trim();
  return plain.length <= limit ? plain : `${plain.slice(0, limit - 1)}…`;
}

export async function startBuildReview({ cards, threadTs, post, startAgent, readReply, recordNotes = null, log = console.error }) {
  const target = buildCardTarget(cards);
  if (!target || !startAgent) return { started: false };
  try {
    const invoked = await startAgent({ agent: REVIEWER_AGENT, message: reviewTaskMessage(target) });
    await post({ text: `The Reviewer Agent is reviewing build #${target.pullNumber}. Its comment on the pull request is evidence only; your Approve is the approval.`, threadTs });
    const turn = readReply ? await readReply(invoked) : null;
    const reply = typeof turn === "string" ? turn : turn?.reply;
    if (reply) {
      let kept = false;
      if (typeof recordNotes === "function") {
        try {
          await recordNotes({ pr: target.pullNumber, text: reply, projectId: target.projectId, repo: target.repo ?? null });
          kept = true;
        } catch {
          kept = false;
        }
      }
      if (kept) await post({ text: `Review of build #${target.pullNumber}: ${opening(reply)} The full review is on the pull request.`, threadTs });
      else await post({ text: `Review of build #${target.pullNumber}:\n${reply}`, threadTs });
    }
    return { started: true, ...target, sessionId: invoked?.sessionId ?? null };
  } catch (error) {
    log(`[review] build #${target.pullNumber} ${error instanceof Error ? error.message : "failed"}`);
    await post({ text: `The Reviewer Agent could not review build #${target.pullNumber}. The gate card is unchanged.`, threadTs }).catch(() => undefined);
    return { started: false, ...target };
  }
}
