// W2-1 (owner-approved foundations plan, 19 Dec 2026): one loop policy.
//
// Principle F5: loops stop with a reason. Every loop karant.ai runs asks the
// same pure function whether to go on: decideStop(history, policy). It
// answers { stop, reason, detail }, where reason is a word of the closed
// stopReason set (lib/vocabulary.mjs) or null while the loop goes on. The
// caps and thresholds of every loop are here, in one place, as named
// constants; each loop's file re-exports the constant it always had.
//
// The loops:
//   intelligentUnit   the writer-and-verifier unit (lib/intelligent-unit.mjs)
//   gradeRefine       the grade-refine loop (lib/grade-refine-loop.mjs)
//   stepRunFixes      the step runner's report sent back to be fixed when
//                     Karant's checks find problems (lib/step-runs.mjs)
//   autoRevision      a gate card whose mandatory checks failed, sent back
//                     to its phase agent automatically (lib/readiness-watch.mjs)
//   humanSendBack     a person's (or delegate agent's) Request revision on a
//                     step's card (lib/send-back.mjs)
//
// This file imports only lib/vocabulary.mjs, which imports nothing, so a
// workflow tool body (which may not import Node built-ins) can use it.
import { valuesOf } from "./vocabulary.mjs";

// Karant's iteration and escalation policy (owner, 2026-12-01): every
// criterion must reach 8 of 10 within three rounds.
export const UNIT_THRESHOLD = 8;
export const UNIT_MAX_ROUNDS = 3;
// Three graders a round, as the grade-refine-loop skill says.
export const GRADE_REFINE_GRADERS = 3;
// How often Karant sends a step runner's report back to be fixed before a
// person is asked.
export const STEP_RUN_MAX_FIXES = 2;
// CD-034 (owner, 2026-12-02): a card whose mandatory checks failed is sent
// back automatically at most twice per pull request.
export const AUTO_REVISION_LIMIT = 2;
// W2-1: how many times a step's work may be sent back by Request revision
// before a person must approve it, reject it, or have the project's approver
// for the step replaced. CD-051: the owner set 3 (19 Dec 2026), the same cap as the
// grade-refine loop: a step not passing by the third round is a signal to
// improve the phase agent, its harness, tools, prompt or context, not to
// allow more rounds. The cap stays fixed so pass rates within three rounds
// can be compared over time.
export const HUMAN_SEND_BACK_LIMIT = 3;

// One policy per loop. maxRounds counts the rounds of work the loop may run
// (a round is one entry of its history). atCap: the stop reason when the cap
// is reached without the work meeting its bar.
//   budget_exhausted: the loop spent its own budget; what it has goes on.
//   needs_decision:   the loop may not go on until a person decides.
export const LOOP_POLICIES = Object.freeze({
  intelligentUnit: Object.freeze({ name: "intelligent unit", threshold: UNIT_THRESHOLD, maxRounds: UNIT_MAX_ROUNDS, atCap: "budget_exhausted" }),
  gradeRefine: Object.freeze({ name: "grade-refine loop", graders: GRADE_REFINE_GRADERS, threshold: UNIT_THRESHOLD, maxRounds: UNIT_MAX_ROUNDS, atCap: "budget_exhausted" }),
  // The first report and one report per fix: MAX_FIXES fixes are
  // MAX_FIXES + 1 reports.
  stepRunFixes: Object.freeze({ name: "step runner fixes", maxFixes: STEP_RUN_MAX_FIXES, maxRounds: STEP_RUN_MAX_FIXES + 1, atCap: "budget_exhausted" }),
  autoRevision: Object.freeze({ name: "automatic send-back", maxRounds: AUTO_REVISION_LIMIT, atCap: "needs_decision" }),
  humanSendBack: Object.freeze({ name: "send-back by Request revision", maxRounds: HUMAN_SEND_BACK_LIMIT, atCap: "needs_decision" }),
});

const STOP_REASONS = valuesOf("stopReason");

// One round of a loop, as decideStop reads it. Every field is optional:
//   interrupted  true: the round was stopped from outside (a signal)
//   failed       true or a text: a party's turn failed (the writer's, the
//                step runner's); the round produced nothing to judge
//   unchanged    true: the work is the same as the previous round's, so
//                another round cannot help
//   judged       false: no judge other than the author could judge it
//   passed       true: a judge other than the author found every bar met
//   waitingOnPerson  true: every criterion is met, but a question still
//                waits for a person
const stopped = (reason, detail) => {
  if (!STOP_REASONS.includes(reason)) throw new Error(`loop-policy: ${reason} is not a stop reason`);
  return Object.freeze({ stop: true, reason, detail });
};
const goOn = (detail) => Object.freeze({ stop: false, reason: null, detail });

/**
 * Whether a loop stops after the rounds in history, and why. Pure: the same
 * history and policy always give the same answer.
 * history: the rounds so far, oldest first (see above).
 * policy: one of LOOP_POLICIES, or one with its maxRounds changed by a
 * unit's or a harness binding's own setting.
 * Returns { stop, reason, detail }: reason is a stopReason word, null while
 * the loop goes on.
 */
export function decideStop(history, policy) {
  const max = policy?.maxRounds;
  if (!Number.isInteger(max) || max < 1) throw new Error(`loop-policy: ${policy?.name ?? "a loop"} needs maxRounds of at least 1`);
  const atCap = policy.atCap ?? "budget_exhausted";
  const rounds = Array.isArray(history) ? history : [];
  const count = rounds.length;
  if (count === 0) return goOn("no round has run yet");
  const last = rounds[count - 1] ?? {};
  if (last.interrupted) return stopped("interrupted", `round ${count} was interrupted`);
  if (last.failed) return stopped("incomplete", `round ${count} failed${typeof last.failed === "string" ? `: ${last.failed}` : ""}`);
  if (last.unchanged) return stopped("stagnated", `round ${count} returned the same work as round ${count - 1}; another round cannot help`);
  if (last.judged === false) return stopped("cannot_judge", `round ${count} could not be judged`);
  if (last.passed) return stopped("verified", `every bar met at round ${count}`);
  if (count >= max) {
    if (last.waitingOnPerson) return stopped("needs_answer", `${max} rounds ended with a question still waiting for a person`);
    return stopped(atCap, `the cap of ${max} round${max === 1 ? "" : "s"} (${policy.name ?? "loop"}) is reached`);
  }
  return goOn(`round ${count} of ${max} did not meet the bar; another round runs`);
}

/** The policy with its round cap set by a unit's or a binding's own value. */
export function withMaxRounds(policy, maxRounds) {
  return maxRounds === undefined || maxRounds === null ? policy : Object.freeze({ ...policy, maxRounds });
}
