// SPIKE (temporary). A top-level message that mentions ISO Workflows and says
// "run unit spike" starts the unit-spike agent through the same phase hop the
// real phases use, so the spike exercises the real question and delivery path.
// Removal: delete this file, agents/unit-spike/, the "unit-spike" entries in
// lib/phase-hop.mjs, and the trigger in the specification Slack channel once
// the SRS step runs on lib/intelligent-unit.mjs or the design is dropped.
import { renderThreadProjectBinding } from "./orchestrator.mjs";

export const UNIT_SPIKE_AGENT = "unit-spike";

export function unitSpikeTopic(text) {
  const match = String(text ?? "").match(/\brun unit spike\b[:\s]*(.*)$/is);
  if (!match) return null;
  return match[1].replace(/\s+/g, " ").trim().slice(0, 300) || "what an open-items register is";
}

export function unitSpikeTaskMessage(topic) {
  return `Run the unit spike. Call run_unit once with this topic: ${topic}. Do not wait for another Slack message.`;
}

export async function startUnitSpike({ text, actor, threadTs, startAgent, readReply }) {
  const topic = unitSpikeTopic(text);
  if (!topic) return null;
  const invoked = await startAgent({ agent: UNIT_SPIKE_AGENT, message: unitSpikeTaskMessage(topic), actor });
  const turn = await readReply({ agent: invoked.agent, sessionId: invoked.sessionId });
  return {
    invoked,
    topic,
    binding: renderThreadProjectBinding({ projectId: null, threadTs, agent: invoked.agent, sessionId: invoked.sessionId }),
    reply: turn.reply,
    question: turn.question,
    cards: turn.cards,
    ended: turn.ended,
    nextIndex: turn.nextIndex,
  };
}
