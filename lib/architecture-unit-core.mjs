// The parts of the architecture unit that the workflow body of
// run_architecture_unit uses. A workflow body may not import Node.js builtins,
// directly or through another module; srs-unit-core.mjs imports nothing.
import { draftForGate, parseRubric, rubricVersion } from "./srs-unit-core.mjs";

export { draftForGate, parseRubric, rubricVersion };
export const ARCHITECTURE_UNIT_ID = "architecture";
export const ARCHITECTURE_WRITER = "architecture-writer";
export const ARCHITECTURE_VERIFIER = "architecture-verifier";

export function architectureUnit(rubricMarkdown) {
  return {
    id: ARCHITECTURE_UNIT_ID,
    task: "Produce the architecture design for the project, in structure 2, from the approved SRS: components, interfaces, data, compared design decisions, proof entries, traceability, and the technology decisions a person has made.",
    writer: ARCHITECTURE_WRITER,
    verifier: ARCHITECTURE_VERIFIER,
    rubric: parseRubric(rubricMarkdown),
    threshold: 8,
    maxRounds: 3,
  };
}

export function architectureDraftBranch(projectId, stamp) {
  if (!/^\d{8}T\d{6}Z$/.test(String(stamp))) throw new Error(`invalid stamp: ${stamp}`);
  return `arch/${projectId}/${stamp}`;
}
