// Verification status conventions, shared by every generated output.
// Green needs live, end-to-end evidence on code that has not changed since;
// code reading alone never makes anything green.
export const STATUS = Object.freeze({
  green: { label: "Verified, passed", color: "#1a7f37", fill: "#dafbe1", text: "#0b3d1a", decision: "PASS" },
  red: { label: "Tested, failed", color: "#cf222e", fill: "#ffebe9", text: "#5c0a10", decision: "FAIL" },
  orange: { label: "Partially verified", color: "#bc4c00", fill: "#fff1e5", text: "#4d1f00", decision: "PARTIAL" },
  gray: { label: "Untested or insufficient evidence", color: "#6e7781", fill: "#eaeef2", text: "#24292f", decision: "UNTESTED" },
});

export const STATUS_RULES = [
  ["green", "Observed live in Slack on production, with every required underlying operation checked independently (database, GitHub, Figma or logs), on code that has not changed since the evidence was taken."],
  ["red", "Tested (live or by an automated test) and the result was wrong. Failure-handling transitions are red when the failure was handled wrongly."],
  ["orange", "Partly verified: seen live on an earlier build whose code has since changed; or only automated tests pass; or the Slack UI was seen but an underlying operation was not checked."],
  ["gray", "No test evidence. Code reading alone, including a suspected defect found by reading the code, stays gray."],
];

// The checklist every transition is judged by (section 7 of the brief).
export const CHECKS = Object.freeze([
  ["state0", "Initial workflow state is correct."],
  ["ui0", "Initial Slack interface is correct."],
  ["auth", "User is authorized to perform the action."],
  ["pre", "Required preconditions are satisfied."],
  ["trigger", "The triggering event is handled correctly."],
  ["ops", "All required underlying operations are executed."],
  ["effects", "Expected side effects are independently verified."],
  ["persist", "Workflow state is persisted correctly."],
  ["ui1", "Resulting Slack interface matches the expected design."],
  ["next", "Subsequent user actions are available as intended."],
  ["failure", "Failure and recovery behavior are verified."],
  ["evidence", "Test evidence is attached."],
]);
