// Whether a failed step run of a UI/UX model test workflow is started again
// (owner, 2026-12-10; lib/model-test.mjs). Called from a workflow step of
// the step's run tool (run_web_design_spec_loop, run_uiux_build).
import { claimRetry, isTestWorkflow } from "./model-test.mjs";
import { projectScope } from "./harness-runtime.js";
import { databaseConfigured, platform } from "./platform-db.mjs";

export type RetryDecision =
  | { retry: true; test: true; attempt: number; of: number }
  | { retry: false; test: boolean; why: string };

export async function retryDecision(input: { projectId: string; reason: string; step: string }): Promise<RetryDecision> {
  let workflow: string | null = null;
  try {
    workflow = (await projectScope(input.projectId))?.workflow ?? null;
  } catch {
    workflow = null;
  }
  if (!workflow || !isTestWorkflow(workflow)) return { retry: false, test: false, why: "not a model test workflow" };
  try {
    const store = databaseConfigured() ? await platform() : null;
    const claimed = await claimRetry({ store, workflow, projectKey: input.projectId, reason: `${input.step}: ${input.reason}` });
    if (claimed.retry) {
      console.log(`[model-test] ${workflow} ${input.projectId}: ${input.step} failed (${input.reason.slice(0, 200)}); attempt ${claimed.attempt} of ${claimed.of}`);
      return { retry: true, test: true, attempt: claimed.attempt, of: claimed.of };
    }
    return { retry: false, test: true, why: claimed.why };
  } catch (error) {
    return { retry: false, test: true, why: `the retry could not be counted: ${error instanceof Error ? error.message.slice(0, 200) : "it failed"}` };
  }
}
