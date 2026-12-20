// CD-058 (the owner, 20 Dec 2026: "block it for the first pass of quality
// control"): a step may only use a calibrated grader. A step whose grader has
// no passing calibration for its current version (its fingerprint,
// lib/grader-fingerprint.mjs) does not start.
//
// requireCalibratedGraders is called once when a step starts, before any
// model call, for every grader the step will use (lib/harness-runtime.ts
// requireStepGraders: the turn.started hook of a step's session, and each
// grading tool before its first writer or grader call). Graders no step uses
// are not checked.
//
// The answer comes from the platform's database only (grader_calibrations,
// migration 050): the newest calibration of the grader at its current
// fingerprint decides, and it must say calibrated. There is no switch to turn
// this off, no default "calibrated" and no fallback: without the database,
// or with no row, the step does not start.
import { shortFingerprint } from "./grader-fingerprint.mjs";
import { stepTitle } from "./phases.mjs";

export class GraderNotCalibrated extends Error {
  constructor(message, { agent = null, graders = [] } = {}) {
    super(message);
    this.name = "GraderNotCalibrated";
    this.agent = agent;
    this.graders = graders;
  }
}

const listed = (names) => (names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

// The text a person reads in Slack when a step is refused.
// agent: the phase agent whose step it is.
export function notCalibratedText({ agent = null, graders }) {
  const title = agent ? stepTitle({ agent }) : null;
  const which = graders.map((entry) => `${entry.name} (fingerprint ${shortFingerprint(entry.fingerprint)})`);
  const subject = title ? `The ${title} step` : "This step";
  const its = graders.length === 1 ? "its grader" : "its graders";
  const has = graders.length === 1 ? "has" : "have";
  return `${subject} can't start: ${its} ${listed(which)} ${has} no passing calibration for ${graders.length === 1 ? "its" : "their"} current version. Run ${graders.length === 1 ? "its" : "their"} calibration (evals/grader-calibration) or ask the owner.`;
}

// store: the platform store (lib/platform-store.mjs graderCalibration), or
// null when the platform has no database. graders: [{ name, fingerprint }].
// agent: the phase agent whose step starts (for the message).
// Resolves with the calibrations that allowed the step; throws
// GraderNotCalibrated naming every grader that has none.
export async function requireCalibratedGraders(store, graders, { agent = null } = {}) {
  const list = [...(graders ?? [])];
  const missing = [];
  const allowed = [];
  for (const grader of list) {
    if (!grader?.name || !grader?.fingerprint) throw new GraderNotCalibrated(`a grader of ${agent ? stepTitle({ agent }) : "this step"} has no name or fingerprint, so its calibration cannot be checked`, { agent, graders: list });
    const row = store && typeof store.graderCalibration === "function" ? await store.graderCalibration({ grader: grader.name, fingerprint: grader.fingerprint }) : null;
    if (row?.outcome === "calibrated") allowed.push(row);
    else missing.push(grader);
  }
  if (missing.length) throw new GraderNotCalibrated(notCalibratedText({ agent, graders: missing }), { agent, graders: missing });
  return allowed;
}
