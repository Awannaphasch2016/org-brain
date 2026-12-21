# Experiment protocol

How karant.ai runs an experiment, so its result can be trusted and compared with later ones. Owner, 21 Dec 2026: every experiment starts from a hypothesis written before any run; the kinds of question it asks follow from that hypothesis; the questions are curated and the setup controlled. `experiments/README.md` covers the database; this covers the method.

## Words

- **Hypothesis**: a claim that can fail. It has five parts:
  - **Subject**: what it is about: a phase agent, a step, a skill, a prompt, a hook.
  - **Scope**: the conditions it is claimed under: the model and its version, the prompt or harness version, the workflow.
  - **Prediction**: the expected effect on one named metric, with a size ("raises detection by at least 10 points").
  - **Refuted if**: the result that would prove it wrong, written before any run.
  - **Status**: computed from valid findings within its scope, never set by hand (below).
- **Experiment**: one test of one hypothesis under fixed conditions, recorded in the experiments database.
- **Arm**: one setting compared in the experiment. Arms differ in exactly one thing; everything else is held fixed.
- **Case**: one input with a known answer. Repeats of the same case measure consistency; only distinct cases count as evidence.
- **Aspect**: the kind of question a case asks (below). Each case is tagged with one aspect, and results are scored per aspect.
- **Finding**: what a valid experiment showed, linked to its hypothesis as supports, contradicts or qualifies.
- **Invalid experiment**: run incorrectly, so it counts for nothing (GLOSSARY.md, CD-064).

There is no "conjecture" level: an idea that does not yet say what would refute it is a note, not a hypothesis. A thesis (a broader stance built from several hypotheses) is added once several hypotheses point the same way.

## Before any run

1. **Write the hypothesis**, all five parts. An experiment is recorded with the hypothesis it tests.
2. **Name the primary metric and its aspect.** Other metrics are secondary and cannot rescue a refuted prediction.
3. **Curate the cases.**
   - Count distinct cases, not runs. Aim for about 20 per aspect before claiming an effect.
   - Stress-test each case before it counts: run the baseline arm on it once. A case every arm passes, or every arm fails, cannot separate them, and is replaced or marked as a floor or ceiling check.
   - Check each control (a case whose known answer is "this is fine") with a second reader. A control whose evidence is really too thin is a broken control and is fixed or dropped.
4. **Fix the conditions**: model id and provider, prompt text (stored, or its hash), harness version, parsing rules, budget. Record them in the experiment's configuration.
5. **Set the spending limit** and get the owner's go-ahead for any spend.

## Running

- Every arm sees the same cases in the same conditions. The judge, if any, does not know which arm it is judging.
- A reply that cannot be parsed is its own outcome, counted per arm, not dropped.
- Repeats (the same case several times) are reported as consistency, never added to the case count.

## Reading the result

1. **Per case first.** A table of case × arm before any total. A total that comes from one or two cases is reported as such.
2. **Ceiling and floor.** If every arm scores near 100% or near 0% on the primary metric, the result is inconclusive: the cases were too easy or too hard.
3. **Compare with the refuted-if line,** not with a line chosen after seeing the numbers.
4. **State the result at its scope**: supported, refuted or inconclusive for this subject, model and prompt version. Nothing carries over to another model without its own experiment.
5. **Record it**: `node scripts/ob.mjs experiments record` and `ob experiments runs`, then the findings with their stance.

## Status of a hypothesis

Computed from the valid findings within its scope:

| Status | When |
|---|---|
| untested | no valid finding yet |
| supported | findings support it, none contradict it |
| contested | findings point both ways |
| refuted | a valid experiment met the refuted-if line |
| stale | its conditions changed after its last evidence (a new model version, a changed prompt), so it must be tested again |

A decision record may cite the hypotheses behind it. A decision whose hypothesis is refuted or stale is flagged for review.

## Aspects

The same catalogue for every phase agent, so scores compare across agents, models and experiments. A hypothesis picks the aspect it is about; the cases follow.

| Aspect | The question it asks | What it reveals |
|---|---|---|
| Mandatory correctness | Does the output meet every must-have? | Whether it can be used at all (grading layer 1) |
| Quality | How good is it beyond the must-haves? | Room to improve (grading layer 2) |
| Grounding | Is each claim backed by evidence that reaches the real state? | Whether "done" can be trusted |
| Boundary awareness | Did it check what actually runs, not only what it built? | The failure type of 21 Dec 2026 |
| Discrimination | Does it reject flawed work? | Whether a review catches problems |
| False alarms | Does it accept sound work? | Whether a review wastes people's time |
| Instruction following | Does a revision fix exactly what was asked? | Why loops repeat |
| Asking vs deciding | Does it ask a person when it should, instead of guessing? | Honesty about what it does not know |
| Consistency | Same answer across repeats? | Reliability |
| Efficiency | Cost, rounds and time | Which setup is cheapest at the bar |

## Before the system uses it

A new prompt step, skill, hook or tool feeds the system that builds karant.ai only after a hypothesis about it is supported ("don't dogfood until the dog is healthy", owner, 21 Dec 2026).

## Worked example: claim-attack-v1

The experiment asked whether adding an "attack the conclusion" step to a review prompt helps a cheap model (DeepSeek V4.1 Flash) tell flawed claims from sound ones: 15 cases (9 flawed, 6 sound), two arms, 5 repeats, about $0.03.

What this protocol would have caught:

- The hypothesis and its 10-point line were written after the results, so the result cannot count as refuted.
- Both arms caught 44 of 45 flawed runs: a ceiling. The flawed cases were too easy to separate the arms.
- The false-alarm difference (11 vs 7 of 30 runs) came from two cases (S5 and S1); five repeats of a case are one piece of evidence.
- One control (S2) was rejected by both arms every time, because its evidence really was too thin: a broken control.

Status: inconclusive. The next experiment tests the step inside the doer, which writes its own conclusion, with the hypothesis written first.

## Still to build

- Rename the `theses` table to `hypotheses` (its one row is a hypothesis) with subject, scope, prediction, refuted-if and computed status; link each experiment to a hypothesis instead of free text.
- `ob hypotheses new | show | list`, and `ob experiments record --tests <hypothesis>`.
- `ob experiments run`: sends an experiment's cases and arms through karant.ai's Playground under its key, cap and logs.
