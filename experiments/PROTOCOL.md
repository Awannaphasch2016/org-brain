# Experiment protocol

How karant.ai runs an experiment, so its result can be trusted and compared with later ones. Owner, 21 Dec 2026 (CD-070): every experiment starts from a hypothesis written before any run; the kinds of question it asks follow from that hypothesis; the questions are curated and the setup controlled. `experiments/README.md` covers the database; this covers the method.

**Version 2** (21 Dec 2026). Every experiment records the version it followed (see "Versions" at the end), so a later reader knows which rules its result was held to, without anyone having to explain the history.

## Words

- **Hypothesis**: a claim that can fail. It has seven parts:
  - **Subject**: what it is about: a phase agent, a step, a skill, a prompt, a hook.
  - **Scope**: the conditions it is claimed under: the model and its version, the prompt or harness version, the workflow.
  - **Prediction**: the expected effect on one named metric, with a size ("raises detection by at least 10 points").
  - **Refuted if**: the result that would prove it wrong, written before any run.
  - **Judge**: who or what decides each case's outcome, written before any run (below).
  - **Acceptance rule**: how many experiments test it and when they count as a pass, written before any run (below).
  - **Status**: computed from valid findings within its scope, never set by hand (below).
- **Experiment**: one test of one hypothesis under fixed conditions, recorded in the experiments database.
- **Arm**: one setting compared in the experiment. Arms differ in exactly one thing; everything else is held fixed.
- **Case**: one input with a known answer, grounded in a record of what really happened (below). Repeats of the same case measure consistency; only distinct cases count as evidence.
- **Aspect**: the kind of question a case asks (below). Each case is tagged with one aspect, and results are scored per aspect.
- **Finding**: what a valid experiment showed, linked to its hypothesis as supports, contradicts or qualifies.
- **Invalid experiment**: run incorrectly, so it counts for nothing (GLOSSARY.md, CD-064).

There is no "conjecture" level: an idea that does not yet say what would refute it is a note, not a hypothesis. A thesis (a broader stance built from several hypotheses) is added once several hypotheses point the same way.

## Before any run

1. **Write the hypothesis**, all seven parts. An experiment is recorded with the hypothesis it tests.
2. **Name the primary metric and its aspect.** Other metrics are secondary and cannot rescue a refuted prediction.
3. **Curate the cases.**
   - Count distinct cases, not runs. Aim for about 20 per aspect before claiming an effect.
   - Stress-test each case before it counts: run the baseline arm on it once. A case every arm passes, or every arm fails, cannot separate them, and is replaced or marked as a floor or ceiling check.
   - Ground every case (owner, 21 Dec 2026, CD-070): its label rests on a record anyone can open that shows what really happened, such as an incident's pull request, a lesson, a decision record, a deployment record or a database row, and the case names that record. A case invented for the test, or remembered from a session nobody else can read, is not grounded and does not count, however plausible. A sound control is grounded the same way: a real event whose evidence was checked, not a scenario written to look sound.
   - Check each control (a case whose known answer is "this is fine") with a second reader. A control whose evidence is really too thin is a broken control and is fixed or dropped.
4. **Fix the conditions**: model id and provider, prompt text (stored, or its hash), harness version, parsing rules, the judge, the protocol version, spending limit. Record them in the experiment's configuration.
5. **Set the spending limit** and get the owner's go-ahead for any spend.

## The judge

Owner, 21 Dec 2026 (CD-070): every experiment says who judges it, because a result is only as good as whoever scored it. The judge is named before any run and recorded in the experiment's configuration as `judge`: `{ "kind": "code" | "model" | "jev" | "person", "what": "..." }`. `ob experiments record` refuses an experiment that tests a hypothesis and names no judge.

Pick the first that can do the job:

1. **Code** compares the reply with the case's known answer: a verdict word, a number, a list of findings matched against an answer key. Same answer every time, free to run. The answer key is checked by a person before it counts (see "Curate the cases").
2. **Jev** (TypeSafe, `.claude/skills/typesafe-ai/SKILL.md`) for a yes/no or pick-one judgment code cannot read, such as "does this free-text conclusion say the work is done". It answers with a probability; code decides with fixed lines (yes at 0.7 or above, no at 0.3 or below, in between goes to a person). Its live calls need the owner's go-ahead and a spending limit.
3. **A model** that grades with a written rubric, only when neither of the above can. It is never the model under test, and its grades are checked against a person's on a sample before the result counts.
4. **A person**, for anything left, and for every case the other judges send on.

Whatever the judge, it does not know which arm it is judging, and its own errors are reported: how many cases it could not decide, and, for a model or Jev, how often it disagreed with the person on the checked sample.

## When a hypothesis is supported

Owner, 21 Dec 2026 (CD-070): one hypothesis can be tested by several experiments, each from a different side (the one doing the work and the one checking it, say). Before any run, the hypothesis says how many experiments test it and its acceptance rule, when they count as a pass (`ob hypotheses new --experiments <n> --acceptance all|majority`):

- **All** (the default): every planned experiment has run and passed, and none contradicted it or was left inconclusive. The owner cares more about reliability than speed, so this is the rule unless there is a reason for another.
- **Majority**: more than half of its experiments passed (counting those planned or those run, whichever is more). Only for three or more experiments, and only with a note, written before any run, saying why all need not pass.

What each experiment showed is its strongest stance on the hypothesis: refutes, then contradicts, then supports; an experiment that only qualifies it is unsettled. An invalid experiment counts for nothing. An inconclusive experiment (a ceiling, a floor, too few cases) does not pass: run it again with better cases. Until the rule is met the hypothesis is inconclusive, however good the first result looks; a rule is never chosen after seeing the results.

## Running

- Every arm sees the same cases in the same conditions. The judge does not know which arm it is judging.
- A reply that cannot be parsed is its own outcome, counted per arm, not dropped.
- Repeats (the same case several times) are reported as consistency, never added to the case count.

## Reading the result

1. **Per case first.** A table of case × arm before any total. A total that comes from one or two cases is reported as such.
2. **Ceiling and floor.** If every arm scores near 100% or near 0% on the primary metric, the result is inconclusive: the cases were too easy or too hard.
3. **Compare with the refuted-if line,** not with a line chosen after seeing the numbers.
4. **State the result at its scope**: supported, refuted or inconclusive for this subject, model and prompt version. Nothing carries over to another model without its own experiment.
5. **Record it**: `ob hypotheses new` before the run; `node scripts/ob.mjs experiments record` with its `hypothesis_id` and `ob experiments runs`; then `ob hypotheses link` for each finding with its stance. `ob hypotheses rescope` records a new model or prompt version.

## Status of a hypothesis

Computed from the valid findings within its scope:

| Status | When |
|---|---|
| untested | no valid finding yet |
| supported | its acceptance rule is met |
| contested | an experiment contradicts it and the rule is not met |
| inconclusive | tested, but the rule is not met yet: too few experiments have passed, or one is unsettled |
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
- No judge was named. Code read the verdict word; nobody checked the answer key, which is how the broken control below got through.
- Both arms caught 44 of 45 flawed runs: a ceiling. The flawed cases were too easy to separate the arms.
- The false-alarm difference (11 vs 7 of 30 runs) came from two cases (S5 and S1); five repeats of a case are one piece of evidence.
- One control (S2) was rejected by both arms every time, because its evidence really was too thin: a broken control.
- None of the six controls was grounded: all were written for the test, which is how S2's wrong label got in.

Status: inconclusive. The next experiment tests the step inside the doer, which writes its own conclusion, with the hypothesis written first.

## Versions

The protocol has a version number. It goes up only when a change would change how a result is judged or trusted; a clearer wording does not raise it. Every experiment that tests a hypothesis records the version it followed as `configuration.protocol_version`, and `ob experiments record` refuses any other than the current one. A hypothesis records the version in its scope, so raising the version and rescoping a hypothesis (`ob hypotheses rescope`) makes its older evidence stale until it is tested again under the new rules.

Reading an older experiment: judge it by the rules of the version it followed, listed here. It is not invalid (it was run as the rules then said), but it was held to fewer checks, and what those checks would have caught is still possible in it.

| Version | From | What it required | What it did not yet require |
|---|---|---|---|
| 1 | until 21 Dec 2026 | a hypothesis (subject, scope, prediction, refuted-if) and curated cases | a named judge, grounded cases, an acceptance rule, a recorded protocol version. An experiment with no `protocol_version` was run under version 1 |
| 2 | 21 Dec 2026 | all of version 1, a named judge, grounded cases and controls, an acceptance rule, the protocol version in its configuration | |

## Still to build

- `ob experiments run`: sends an experiment's cases and arms through karant.ai's Playground under its key, cap and logs.
