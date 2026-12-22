## 6. The goal, and how it forces the foundations

### Where the goal comes from

You said the goal is already in the earlier plans and that the research exists to complete it. Those plans state one problem: platform agents and phase agents report work as finished when nothing shows it is. You also said, on 18 Dec, that infrastructure between platform agents is "secondary to getting the ISO workflow working end-to-end", and on 20 Dec you set the bar for a step of that workflow: mandatory checks that must all pass, then a quality score, with "reliably" meaning at least 8 of 10 runs pass both within 3 loops, the cheapest setting that meets the bar preferred, and the main effort on the SRS step (the software requirements specification).

My first draft joined these as one goal with seven key results that all had to be proven together. The critic of the goal showed three faults in it, each of which I checked and accept:

1. **The main number cannot be measured today.** No grader has passed calibration (`evals/grader-calibration/results/2026-12-20-findings.md`: "No grader is calibrated"; the SRS verifier passed good work in 6 of 9 repeats). There is no approved list of mandatory checks for an SRS. The Playground, the tool that can run the SRS writer and verifier ten times, runs them with no tools and defaults to 2 rounds, not 3 (`lib/agent-playground.mjs:55` and `:80`). The fixed test set is three variants of one toy product.
2. **Gating everything together lets the hardest, least bounded part fail the rest.**
3. **Several foundations I had listed were not needed to reach the goal.** Building them now would be exactly the premature infrastructure you asked to avoid.

### The goal

**The SRS step is reliable: at least 8 of 10 runs pass both layers within 3 rounds, at a recorded cost, on a test set you accept as the standard.**

In code and prompts "8 of 10" already means "every criterion scores at least 8 out of 10" (`agents/specification/agent/core.md:26`). To stop the two being confused, the goal's bar is called **run reliability** and is always written "8 of 10 runs".

The earlier plans' rule, no work reported finished without someone else accepting it on evidence, is kept as **the rule for how the work toward this goal is done**. It is measured as an experiment with its hypothesis written down first, and it does not gate the goal. The work it is tested on is the real platform work of reaching the goal (calibrating graders, writing checks, fixing prompts) plus confirmations that a merged change is live. There is no separate backlog invented to exercise it.

### Key results

Each names its check, who produces the evidence and who judges.

| # | Key result | Check | Produces the evidence | Judges |
|---|---|---|---|---|
| G1 | **The instrument works.** You have confirmed the known verdicts in the calibration set. The list of mandatory checks for an SRS is approved and runs as code. The SRS verifier passes calibration under the rule written before the run. The Playground runs the real loop: tools on, 3 rounds, both layers. | The calibration run; a Playground run that shows both layers | Platform agents | Code, against your confirmed verdicts |
| G2 | **A baseline exists.** Ten SRS runs are recorded with the grade of every round, the cost, and a link from each model call to its run. | A query: ten runs, each with rounds, grades and cost | Phase agent runs | Code |
| G3 | **Run reliability is reached:** at least 8 of 10 runs pass both layers within 3 rounds. The target date is set after G2, not before. | The same ten-run measurement, repeated | Phase agent runs | The calibrated graders, code first |
| G4 | **Every failure teaches something.** Each failed run in the window has a finding with an error type. Each change to a prompt, a check or a skill cites the finding it answers and is tried as one arm of an experiment, one fix at a time. | Two queries: failures without a finding; changes without a cited finding | Platform agents | Code; you sample 5 |

The goal is **banked** when G1 to G4 are proven and **achieved** when you declare it. If G3 is not reached by its date, the page says exactly that, and G1, G2 and G4 still stand as results.

### The experiment that runs alongside: does independent acceptance catch anything?

Written in the form your experiment protocol already uses (`experiments/PROTOCOL.md`).

- **Hypothesis.** Among hand-backs of work toward the goal and confirmations that a merge is live, an accepter who never claimed the unit refuses some that the doer would have closed, and an audit confirms those refusals were right.
- **Method.** For 14 days every such unit is closed through a hand-back in five headings and an acceptance or refusal by another identity. Nothing is blocked during this time: the records are only kept. Ten hand-backs with a known defect are planted by a platform agent who is not the accepter. At the end you audit 20 accepted units against their evidence.
- **Refuted if** no refusal is confirmed right by the audit and the planted defects are caught by plain code checks alone. In that case the acceptance step stays as a record and nothing more is built on it.
- **Supported if** at least 3 refusals are confirmed right, or at least 9 of 10 planted defects are caught and at least one of them only by the independent accepter. In that case enforcement (stage 4 in section 7) is built.
- **Limit.** With 20 to 40 units, only large effects can be seen. A tie means "could not tell", and is reported as that.

### Two operating measures

- **Nothing waits unseen.** A claim whose session died and a hand-back nobody has answered are each detected within 15 minutes with no platform agent online.
- **Your load.** At most 5 open decisions at any time, and a measured number of your minutes per accepted unit.

### Which foundations the goal forces

Test applied to each: could the key results be proven without it?

| Foundation | Verdict | Reason |
|---|---|---|
| About fifteen words: unit of work, claim, hand-back, acceptance, refusal, evidence, instrument, verdict, key result, run reliability, round, error type, calibrate, evaluate, independence | **Forced** | The key results cannot be stated without them |
| A goal row with key results and a record of achievement | **Forced, and cheap** | It is how G1 to G4 are shown; the tables exist |
| An acceptance record with one database rule: the accepter is not the doer | **Forced** | It is the experiment |
| A written account of which login and key each session can reach | **Forced, and cheap** | Without it nobody can say which rules are real and which are convention |
| A sweep that runs on a schedule | **Forced** | "Nothing waits unseen"; the function exists and only the schedule is missing |
| Findings with error types for SRS failures | **Forced** | G4 and your method of one fix at a time |
| Per-round grades stored, and model calls linked to runs | **Forced** | G2. A reading on 20 Dec found no per-round grades stored and none of 8,164 stored model calls linked to a run (`evals/stop-policy/results/2026-12-20.md`). The columns for the link have since been added; whether new runs fill them is the first thing to check |
| Independence recorded per axis on a verdict | **Forced** | A grader and the phase agent it grades are one identity |
| Separated credentials; charters, grants and narrower keys for platform agents | **Waits for evidence** | Needed only to enforce. Built if the experiment is supported, and then in the smallest form: one login that exists only on the deployment |
| One actor id across all four databases | **Waits** | The experiment needs doer and accepter in one database only |
| Typed dependencies, readiness, a computed queue, estimates | **Waits** | No key result reads them |
| A closed list of event kinds, signal rules, routes | **Waits** | "Nothing waits unseen" passes with the scheduled sweep |
| Compiled lessons that go stale when a finding changes | **Waits** | No key result tests staleness |
| Context rules with receipts; loadouts | **Waits** | One step has one context; a grader's fingerprint already records what it loaded |
| Gaps and a confirmed intake | **Waits** | A failure already becomes a finding |

"Waits" means for this goal, not for ever. Each has a named trigger in section 8. The vocabulary and the schema for all of them are agreed now, so that when a trigger fires the piece fits what is already there. That is how the plan keeps both things you asked for: one consistent design, and nothing built before use shows it is needed.

### The alternatives considered

| Option | Why not |
|---|---|
| Only the rule (no work closed without acceptance), on the platform's own backlog | Can be passed with easy work, and delivers nothing to the product |
| Only SRS reliability | Repeats the failure the earlier plans were written to stop |
| Both, gated together as seven key results (my first draft) | The unbounded half can fail the bounded half |
| The whole ISO workflow end to end, with a light bar | Errors in early steps flow downstream; you chose SRS as where requirements can be stopped |
| A second organisation, to prove plural authority | Nothing in your three projects models it and no customer is waiting |
| A self-maintaining knowledge base first | With no work flowing through it there is nothing to compile |
