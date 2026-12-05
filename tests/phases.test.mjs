import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";
import { BASELINE_BLOCKS } from "../lib/baseline.mjs";
import { HUMAN_GATE_ACTIONS } from "../lib/gate-actions.mjs";
import { nextPhaseFor } from "../lib/gate-chain.mjs";
import { PHASE_SEQUENCE, routeFor } from "../lib/orchestrator.mjs";
import { PHASE_AGENT_TOOL, phaseAgentSessionUrl } from "../lib/phase-hop.mjs";
import { emptyProjectState, isLastPhaseStage, nextAgentAfter, PHASES } from "../lib/phases.mjs";

test("every phase names a real agent, its loader tool, a gate stage, and a baseline block", async () => {
  for (const phase of PHASES) {
    await access(new URL(`../agents/${phase.agent}/agent/tools/${phase.loader}.ts`, import.meta.url));
    assert.ok(HUMAN_GATE_ACTIONS[phase.stage]?.includes("approve"), phase.stage);
    assert.ok(BASELINE_BLOCKS.includes(phase.block), phase.block);
  }
  assert.equal(new Set(PHASES.map((phase) => phase.stage)).size, PHASES.length);
  assert.equal(new Set(PHASES.map((phase) => phase.block)).size, PHASES.length);
});

test("router, gate chain, and phase hop all follow the one table", () => {
  assert.equal(nextPhaseFor("setup"), PHASES[0].agent);
  for (const [index, phase] of PHASES.entries()) {
    assert.equal(nextPhaseFor(phase.stage), PHASES[index + 1]?.agent ?? null);
    assert.equal(nextAgentAfter(phase.stage), nextPhaseFor(phase.stage));
    assert.equal(PHASE_SEQUENCE[index].agent, phase.agent);
    assert.equal(PHASE_AGENT_TOOL[phase.agent], phase.loader);
    assert.match(phaseAgentSessionUrl(phase.agent, { VERCEL_URL: "x.example" }), new RegExp(`/eve/${phase.agent}/v1/session$`));
  }
  assert.equal(nextPhaseFor("not-a-stage"), undefined);
  assert.equal(isLastPhaseStage(PHASES.at(-1).stage), true);
  assert.throws(() => phaseAgentSessionUrl("change-control", { VERCEL_URL: "x.example" }), /unknown agent/);

  // Approving each phase in turn routes to the next one, then to nothing.
  const state = { ...emptyProjectState("demo"), workflowDefinition: "iso" };
  assert.equal(routeFor(state).agent, PHASES[0].agent);
  for (const [index, phase] of PHASES.entries()) {
    state[phase.block] = { status: "approved" };
    assert.equal(routeFor(state)?.agent ?? null, PHASES[index + 1]?.agent ?? null);
  }
});
