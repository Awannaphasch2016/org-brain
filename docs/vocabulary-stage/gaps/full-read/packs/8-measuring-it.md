# Source pack: 8 Measuring it

67 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- A ledger row at every stop, never rewritten; swapping the tool layer is an A/B test | "same protocol, different execution, compare acceptance rate, retries, and cost across the boundary" | sk/palad-bind/SKILL.md:42 [ok]
- A test suite is graded by how many checks touch something live | "report how many of its checks assert a LIVE observable versus a source pattern" | agents/verifier.md:44 [ok]
- Mistakes are counted from the person's corrections, not the agent's admissions | "An agent's self-assessment is the biased signal" | agents/miner.md:13 [ok]
- One field of a run log is the person's own word and is never filled by the agent | "`felt` is the person's word, asked for at **continue**, never filled in by the agent." | sk/shelve/SKILL.md:100 [ok]

## From T1-02-karant

- What a person says they prefer and what their own samples measure are kept as two provenances; a conflict is shown, never settled silently | "Surface every conflict to the user verbatim — do not silently pick a winner." | U/calibrate.md:88 [ok]
- When asking a person to choose, hide which side is which and shuffle sides, or the answer is anchored | "without naming the dimension or which side is which pole (avoid anchoring)" | U/calibrate.md:39 [ok]
- Whatever generates is never the one that scores; a score rising on the practice set while falling on the held-out set is the mark of gaming | "Divergence is the reward-hacking signature (the model is fitting the retrieval pool's topics, not the author's style)" | U/mimic.md:132 [ok]
- A costly method must beat the honest cheap competitor, with a stated statistical bar, to earn its cost | "Refine has to beat retrieval few-shot to earn its cost." | U/mimic.md:164 [ok]
- To test a method, run the same model with and without it, judged blind, with everything frozen before the run | "The product comparison uses `gpt-5.6-luna` for both arms on the same unfamiliar source." | U/pipeline.md:5 [ok]

## From T1-03-karant

- Repeating a model's judgement measures how stable it is, not whether it is right | "3/3 agreement on a false verdict, so trials measure STABILITY, never truth" | CLAUDE.md:873 [ok]
- A confidence number may steer routing only after it is calibrated | "an uncalibrated confidence carried into a routing decision is a guess wearing a number" | docs/agents/routing-tables.md:51 [ok]
- A person's corrections of the agent are mined into a dated, classed corpus | "Mines the whole conversation corpus for moments the user corrected the agent" | CLAUDE.md:1378 [ok]
- Behaviour is graded by queries over records the agent already writes | "The record is the eval substrate — most evals are queries over rows I already emit." | docs/agents/behavior-inventory.md:8 [ok]
- For prompts, a record of what changed does not say whether it still works | "provenance tells you what changed and only an eval tells you whether it still works" | docs/agents/skills-manifest.md:51 [ok]
- A proof that a cheaper engine may stand in holds for one engine, one rubric, one step, one date | "never "System One models" as a class" | docs/experiments/exp-006-jev-substitution.md:5 [ok]

## From T1-04-karant

- Judge on a sliding scale, decide at a stated threshold, and turn the score into yes/no last | "judge on continuum, decide at declared threshold; gate/count/vote/train in binary or pairwise; continuum admitted only with audit (Brier or Bradley-Terry); binarize LAST; vote only under engineered independence; consistency != validity" | agent-runs.jsonl:107 [ok]
- A ledger of detected cases is a lower bound and is never used as a target | "detected complaints only, a lower bound, never a census; measure never target" | complaints.jsonl:1 [ok]

## From T1-05-karant

- A count states its scope and what it excluded, so it can be reproduced | "Scope and exclusions, stated so the counts are reproducible" | AUDIT:44 [ok]
- A misleading cell carries its warning beside it | "stated so nobody quotes it wrongly" | AUDIT:99 [ok]
- Files that mention a thing and files that must change for it are two different counts | "The number that matters to somebody adding a workflow is the number of files that must CHANGE" | RAISE:45 [ok]
- An untidy result is left in the transcript | "omitting it would make the measurement look tidier than it was" | RAISE:182 [ok]
- A result of zero is reported with the reason it is zero | "The honest outcome is that the doc-gap remainder of the census is real, not inflated." | SWEEP:24 [ok]
- What earned a result is listed as characteristics with evidence, apart from facts that were only present | "earned_by" beside "obiter" | EVENTS:14 [unchecked]

## From T1-06-karant

- A count that grows when work is paid down will not be paid down | "a queue where paying down lengthens the count is one nobody pays down" | G:154 [ok]
- From log to decision in named stages; every detector trades false alarms against misses | "log -> projection (the projection IS a signal) -> properties (gradient-like among them) -> a DECIDABLE state -> a judge/threshold/filter/detector" | G:111 [ok]

## From T1-07-karant

- A judgment is continuous evidence plus a written threshold plus a binary output; the three are kept apart | "Model the judgment as SDT: continuous evidence, declared threshold, binary output." | judgment-scales-2026-0902.md:227 [ok]
- A score is admitted only if it is a probability of something that resolves, or is rebuilt from binaries | "A continuum is admitted only with its audit attached." | judgment-scales-2026-0902.md:237 [ok]
- Belief is stored fine-grained; the yes/no comes last | "The binary is the *last* step, not the storage format." | judgment-scales-2026-0902.md:246 [ok]
- The scale level decides which arithmetic is allowed; an agent's 1–10 may not be averaged | "The number arrives dressed as interval data and is licensed only as ordinal." | judgment-scales-2026-0902.md:40 [ok]
- Repeating a probe measures stability, never truth; a broken instrument agrees with itself | "`--trials` measures STABILITY and can never measure TRUTH" | second-engine-transposition-2026-0914.md:256 [ok]
- An instrument is calibrated on a known positive, a known negative, and a check that the two verdicts differ | "A known-positive check without its negative twin is decoration." | second-engine-transposition-2026-0914.md:250 [ok]
- Two judges are comparable only if they got the same input; check that first | "Comparing two raters who received different stimuli is not a reliability measurement" | second-engine-transposition-2026-0914.md:161 [ok]
- A test on a shared store asserts its own delta from a baseline; a suite that cannot pass is ignored | "a suite that cannot pass is a suite nobody reads" | lessons.md:540 [ok]
- A capability is closed only after a live trial of declared length, with pass rule and failure detector written first | "CAPABILITIES EARN 'closed' BY ENDURING A DECLARED LIVE SOAK — not by a passing demo." | soak-trials.jsonl:1 [ok]
- A pass that means "no alarm" needs a deliberate kill to prove the alarm fires | "a clean-but-untested alarm can no longer pass" | heartbeat-lifeline.jsonl:7 [ok]

## From T1-08-karant

- Count the unit that cannot go quietly wrong. | "Counting projects works until the first person starts a second run, and then the number is quietly wrong." | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:686 [ok]
- The largest assumption behind a figure is named with the figure. | "That assumption is the largest error bar in every dollar figure." | /home/user/awannaphasch2016/karant/docs/research/extraction-tooling-2026.md:31 [ok]

## From T1-10-karant

- An error has a direction; errors in the safe direction go uncaught, so the direction is stated | "A count that drifts downward is a suite quietly losing checks and looks identical on the page." | docs/spec/SPRINTS.md:36 [ok]
- Which way to be wrong is chosen by what each kind of wrong costs | "being wrong toward a false flag costs ten seconds; being wrong the other way sends one client's requirements to another" | docs/spec/SPRINTS.md:3149 [ok]
- Measure how far the instrument agrees with itself before reading a difference between two things | "That variance figure bounds every CER number recorded in this sprint and should be quoted with them." | docs/spec/SPRINTS.md:168 [ok]
- A test can disqualify without certifying | "Surviving this proves less than failing it disproves" | docs/spec/SPRINTS.md:575 [ok]
- One sample is not a measurement; outliers, not averages, decide when failure is silent | "one sample is not a measurement, and an average hid the failure every time" | docs/spec/SPRINTS.md:530 [ok]
- A known bias is reported beside the score, never subtracted from it | "Reported, never subtracted." | docs/spec/SPRINTS.md:417 [ok]
- A machine draft never becomes a measurement by being left alone; an unchanged draft is not a review | "A draft cannot become a measurement by being left alone." | docs/spec/SPRINTS.md:311 [ok]
- A copied number is true once; the command that produces it is the record | "A number copied out of a terminal is correct exactly once, and every run afterwards moves the truth without moving the document." | docs/spec/SPRINTS.md:2028 [ok]
- A standing measurement runs on every merge and is not a work item | "without it, every quality decision for six months is made on vibes" | docs/spec/SPRINTS.md:4617 [ok]

## From T1-12-ss-automation

- Keep a plain mode beside the full protocol, chosen explicitly, so the value of the protocol can be measured | "Δ = Performance(Kernel) - Performance(Chat) = Agent Kernel value add" | .claude/CLAUDE.md:337 [ok]
- A habit is reinforced by recording the time it saved against the time lost without it | "Document \"saved time\" metrics to reinforce pattern" | abs/failure_mode-2026-01-03-missing-execution-boundary-analysis.md:482 [ok]

## From T1-13-ss-automation

- Plan is compared with what happened, and the planning rules are changed from the result | "Track plan vs actual execution time" | agents/goal/code-goal-planner.md:237 (:240) [ok]
- Four measures of delivery | "**Change Failure Rate**: < 5%" | agents/goal/code-goal-planner.md:221-224 [ok]
- A change to the thinking system states before, after and target | "**Target**: Escalate within 2 iterations (not 3+)" | META:596 (:586-606) [unchecked]

## From T1-14-ss-automation

- Two execution modes are kept apart on purpose so the plain one serves as the baseline for measuring what the structured one adds | "Δ = Performance(Kernel) - Performance(Chat) = Agent Kernel value add" | README.md:66 [ok]

## From T1-15-ss-automation

- Body, meta kind: Observation with evidence, Analysis, Improvement, and a small experiment with a date to look again | "Hypothesis ... Measure ... Duration ... Success criteria ... Rollback plan" | journal.md:596-604, 615 [ok]
- The plain way of working is kept as the default so the structured way can be measured against it | "Δ = Kernel - Chat = Agent Kernel's value add" | kernel.md:209-216 [ok]

## From T1-16-ss-automation

- Where to spend effort is found by two measures together: how often a thing changes and how hard it is to follow | "High churn + high complexity = highest risk (changes break complex code)" | commands/restructure.md:110-116, 468 [ok-elsewhere]

## From T1-17-ss-automation

- Progress is read from repetition in tool output, with no number | "No numeric measurement required - pattern recognition sufficient" | diagrams/thinking-process-architecture.md:1302 [ok]

## From T1-18-ss-automation

- A rule change states its expected effect as numbers with a baseline, and the effect is measured afterwards. | "Track deployment failures before/after updates" | evolution/2026-01-03-deployment.md:557 [ok]

## From T1-19-ss-automation

- Three measures of work records | "Track: Deferred task revival rate (indicates deferral quality)" | evolution/2026-01-17-task-manager-agent-kernel-integration.md:491 [ok]
- Reusability is scored | "Reusability: 9/10 - Production-ready seed template" | evolution/2026-01-09-generalization-complete.md:46 [ok]
- A change is judged by three sets of signs, at once, at three months, at six | "Leading Indicators (Immediate)" / "Lagging Indicators (3-month review)" / "Health Metrics (6-month review)" | evolution/2026-01-04-principle-first-decision-workflow.md:570 [ok-elsewhere]
- An improvement needs the number from before | "Need baseline metric (false negative rate) for comparison" | evolution/2026-01-19-changes-summary.md:235 [ok]

## From T1-21-ss-automation

- Test data keeps the shape and relations of real data | "Fake IDs fail referential integrity; sanitized real data preserves structural validity." | .claude/principles/integration-principles.md:204 [ok]
- A test checks the result, never that a call was made | "Test outcomes, not execution. Verify results, not just that functions were called." | .claude/principles/testing-principles.md:13 [ok]
- Test the crossings between things (build to run, service to service, type to type, one day to the next) | "Test transitions between execution phases, service components, data domains, and temporal states—not just behavior within a single boundary." | .claude/principles/testing-principles.md:31 [ok]
- Test the built artefact, not only the source | "Test deployment artifacts (Docker images with Lambda base image), not just source code." | .claude/principles/testing-principles.md:15 [ok]
- Drift is measured: time to detect, time to fix, share of changes with none, share found by machine | "Drift Detection Time: Time from drift creation to detection" / "Automation Coverage: % of drift detected automatically" | .claude/processes/cli-justfile-maintenance.md:370, :382 [ok]
- A specification written before the thing was ever used is a design for unknown use | "Evolution analysis found `/consolidate` command has NEVER been executed" / "Proposed Principle: \"Validate Before Documenting\" (test before specifying)" | what-if/2025-12-30-consolidate-always-abstracts-sidebyside.md:433, :572 [ok-elsewhere]
