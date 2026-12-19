// Which phase agent does which step (stage), and back. One map for the web
// views (lib/web-api.mjs) and revision delivery (lib/revision-delivery.mjs).
import { PHASES } from "./phases.mjs";

// Derived from lib/phases.mjs, never copied (plan W2-4).
export const AGENT_STAGE = Object.freeze(Object.fromEntries(PHASES.map((phase) => [phase.agent, phase.stage])));

// The phase agent of a stage, or null.
export function agentOfStage(stage) {
  return Object.entries(AGENT_STAGE).find(([, value]) => value === stage)?.[0] ?? null;
}
