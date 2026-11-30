import { defineWorkflowTool, type WorkflowStepToolContext } from "eve/tools";
import { sleep } from "eve/workflow";
import { z } from "zod";
import { renderGateCard } from "../../../../lib/slack-gate.mjs";
import { verificationNote } from "../../../../lib/verification.mjs";
import { readVerification } from "../../../../lib/verification-github.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";
import { openTestFromSandbox } from "../lib/open-test.js";

// Opens the test pull request, then waits for the project check on GitHub to
// install, build, start the product, and walk its scenarios in real browsers
// (scripts/project-verify.mjs). The gate card carries that result. Live
// 2026-11-30: the Tester could not run the product and asked the owner to.
const WAIT_MINUTES = 30;

export default defineWorkflowTool({
  description:
    "Run the tests, open the test pull request, wait up to 30 minutes for the project check on GitHub to build, start, and walk the product's scenarios (tests/e2e/*.scenario.mjs) in real browsers, and return the gate card with that result and the per-scenario failures. " +
    "Refuses while a requirement has no test case, a system test did not run or failed, the tests fail, or a Critical defect is open. " +
    "A revision opens the new pull request first, then closes the superseded one. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    title: z.string().optional(),
    supersededPullNumber: z.number().int().positive().optional(),
  }),
  async execute(input, ctx) {
    "use workflow";
    const opened = await open(ctx, input);
    let verification: Awaited<ReturnType<typeof check>> | null = null;
    if (opened.expectsVerification) {
      for (let minute = 0; minute < WAIT_MINUTES; minute += 1) {
        await sleep("60s");
        verification = await check(ctx, input.projectId, opened.number);
        if (verification.status !== "pending") break;
      }
    }
    const gateCard = await renderCard(ctx, { projectId: input.projectId, pullNumber: opened.number, headSha: opened.headSha, summary: opened.summary, verification, expected: opened.expectsVerification });
    return {
      url: opened.url,
      number: opened.number,
      headSha: opened.headSha,
      superseded: opened.superseded,
      merged: false,
      card: gateCard,
      verification: verification?.report ?? null,
      verificationStatus: opened.expectsVerification ? (verification?.status ?? "pending") : "not-applicable",
    };
  },
});

async function open(ctx: WorkflowStepToolContext, input: { projectId: string; title?: string; supersededPullNumber?: number }) {
  "use step";
  const { opened, expectsVerification } = await openTestFromSandbox(ctx as never, input);
  return { url: String(opened.url), number: Number(opened.number), headSha: String(opened.headSha), summary: String(opened.summary), superseded: opened.superseded ?? { status: "none" }, expectsVerification };
}

async function check(ctx: WorkflowStepToolContext, projectId: string, pullNumber: number) {
  "use step";
  return readVerification(await githubClientFromContext(ctx), { projectId, pullNumber });
}

async function renderCard(
  ctx: WorkflowStepToolContext,
  input: { projectId: string; pullNumber: number; headSha: string; summary: string; verification: { status: string; report: unknown } | null; expected: boolean },
) {
  "use step";
  const client = await githubClientFromContext(ctx);
  const note = input.expected
    ? verificationNote(input.verification?.report as never, { pending: !input.verification || input.verification.status === "pending" })
    : "Verification on GitHub: not applicable (no start command or no tests/e2e scenarios).";
  return renderGateCard({ projectId: input.projectId, stage: "testing", repo: `${client.owner}/${client.repo}`, pr: input.pullNumber, headSha: input.headSha, note: [input.summary, note].join("\n") });
}
