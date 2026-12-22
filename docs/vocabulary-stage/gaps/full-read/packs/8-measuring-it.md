# Source pack: 8 Measuring it

170 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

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

## From T1-22-ss-automation

- Service quality is scored apart from content quality, in six weighted dimensions | "QoS measures **operational performance**, not content quality" | docs/architecture/QOS_IMPLEMENTATION_SUMMARY.md:174 [ok]
- Cost is stored twice per run: as observed and as estimated | "llm_cost_actual REAL, llm_cost_estimated REAL" | docs/architecture/QOS_IMPLEMENTATION_SUMMARY.md:92 [ok]
- Model variance is deliberately not counted against determinism | "Note: LLM variance NOT penalized (intentional design)" | docs/architecture/QOS_IMPLEMENTATION_SUMMARY.md:54 [ok]

## From T1-23-ss-automation

- A difference that cannot be closed is named and accepted with its size | "Uncloseable Gaps: Team photos, product screenshots (proprietary assets), font rendering variations (0.01 Delta, acceptable)" | docs/dslp-architecture.md:888 [ok]
- Score the output a user gets, not the plumbing | "Focus scoring on operations that impact user value" | docs/guides/langfuse-integration.md:243 [ok]
- Quality of a model's output is five named scores, four computed and one judged by a model | "`consistency`" | docs/guides/langfuse-integration.md:190 [ok]
- Prompts are kept as versioned objects outside code, so people who are not engineers can change them | "Non-engineers can iterate prompts" | docs/guides/langfuse-integration.md:331 [ok]

## From T1-24-ss-automation

- A boundary rule is tested at the boundary. | "Test at date boundary (23:00 UTC = 06:00 Bangkok next day)" | tz:303 [unchecked]
- Each environment is described by what is real in it (mocks; real APIs; real APIs plus service levels). | "| prd" | upv:205 [unchecked]
- Verification status is kept as stored state, in a folder of its own. | "Track verification status in [.claude/state/convergence/]" | upv:211 [unchecked]

## From T1-25-agent-kernel-mcp

- Two explicit modes (plain chat, full protocol) exist so the protocol's worth can be measured against a baseline. | "Δ = Performance(Kernel) - Performance(Chat) = Agent Kernel value add" | CLAUDE:880 [unchecked]
- Automatic choice of mode is rejected because it blurs the boundary and stops measurement. | "Automatic detection creates fuzzy boundaries and prevents benchmarking." | CLAUDE:840 [unchecked]

## From T1-26-agent-kernel-mcp

- A plain mode is kept on purpose as the baseline against which the machinery is measured | "Mode provides benchmark value: chat = baseline, kernel = enhanced." | commands/metadata.yaml:785 [ok]
- Tests run in the same runtime the thing ships in | "❌ Running tests in dev environment (setup-python) but deploying to Lambda (Docker container)" | skills/testing-workflow:57 [unchecked]
- "Looks right" is the weakest of four checks on a chart | "Visual appearance alone doesn't prove correctness; need multiple validation levels" | skills/data-visualization:108 [unchecked]

## From T1-27-agent-kernel-mcp

- Planned: users' opt-in usage data improves the shared knowledge for everyone, under four privacy rules | "Users → Telemetry → Aggregate Analysis → Improved Bundle → New Version → Users" | skills/mcp-development/SKILL.md:242 [ok]
- What to fix first is how often it changes times how complex it is; measure before changing | "1. **Measure First, Refactor Second**: Use metrics to identify what needs refactoring" | skills/refacter/SKILL.md:205 [ok]

## From T1-28-org-brain

- Wording tuned to produce a value is a named fault, with warning signs | "Wording written to produce a particular value is **prompt gymnastics**" | SK/typesafe-ai/SKILL.md:248 [ok]
- A change is checked on cases it was not tuned on | "Check each change against cases you didn't use while tuning." | SK/typesafe-ai/SKILL.md:225 [ok]
- Only a judge is calibrated; a doer or a setting is evaluated | "A **phase agent** or **platform agent** is evaluated, never calibrated." | GLOSSARY.md:144 [ok]
- An experiment run wrongly counts for nothing; a negative result from one run rightly counts | "Not the same as a negative or inconclusive result, which comes from an experiment run correctly and counts." | GLOSSARY.md:149 [ok]
- A label backed by what happened differs from a label confirmed by someone allowed to | "Grounding says the label is backed by what happened; a **known verdict** says a person allowed to confirm it did." | GLOSSARY.md:129 [ok]
- A hypothesis is written whole before any run and its status is only ever computed | "nothing stores a status by hand" | docs/commands.md:66 (entry GLOSSARY.md:154) [ok]
- A score traces to the exact words that produced it; the text is named by its own hash | "kept once and named by its own hash, so that a score traces back to the words that produced it" | GLOSSARY.md:124 [ok]
- Acceptance is by the lowest criterion, not the mean; unscored is failed | "The average is not used. A criterion the verifier did not score counts as failed." | AA/README.md:22 [unchecked]
- Only two pauses are valid (finished; escalated and waiting); every other stop is a fault measured in hours | "Every other stop where both sides stopped is red, "should not have stopped"." | SK/cto-report/SKILL.md:81 [ok]

## From T1-29-org-brain

- Progress is counted only from criteria met with evidence; partial and unverified count zero | "so the number never runs ahead of the evidence" | RS/README.md:126 [unchecked]
- A worker's own percentage never stands in for criteria | "A developer's own percentage is never used in place of criteria. It may appear as a note." | RS/README.md:131 [unchecked]
- A change in a number is split into the part caused by redefining the scope and the part that is progress | "That effect is reported as a **scope change**, never as progress" | RS/README.md:78 [unchecked]
- Shared work is counted once | "A deliverable reached by several people counts once." | RS/AGENT-INSTRUCTIONS.md:88 [ok]
- An estimate is a range with a confidence; one number needs high confidence | "A single number is allowed only when the confidence is `high`." | RS/README.md:135 [unchecked]
- One missing estimate on the critical path makes the whole forecast unknown, and the report names which | "time to completion is `unknown`, and the report says which phase stops the estimate" | RS/README.md:137 [unchecked]
- Health is a decision list: first matching rule wins, and "unknown" is tested first | "Apply the first rule that matches:" | RS/README.md:141 [unchecked]
- How much a report rests on direct evidence is itself measured, with thresholds | "`high` if at least 80% cite a primary source" | RS/README.md:150 [unchecked]
- Quality is a floor on every dimension, not an average | "One score below 8 fails the report, whatever the others are." | RS/RUBRIC.md:3 [ok]
- Some faults fail the work whatever the scores (fabricated evidence, unsupported completion, misleading status, invented estimate) | "Any one of these fails the report outright, whatever the scores:" | RS/RUBRIC.md:9 [ok]
- A reviewer checks a random sample of claims; this is sampling, not counting all (differs from D6) | "Take 15–20 claims at random and check them against their sources." | RS/RUBRIC.md:19 [ok]
- Only the passing score is kept; failed scorings leave no record (in tension with F1/F4 "last seen failing") | "Record only the passing score." | RS/RUBRIC.md:41 [ok]
- The instrument is not changed while in use | "Different metrics → a different grader, never an edited one mid-use." | HI/team-lead.md:35 [ok]
- A number set by guess says it is a first setting | "The weights and thresholds are a first setting, to be tuned on real threads." | docs/slack-message-style.md:72 [ok]
- In a graded loop the best version is kept, so a later revision can lose | "the version with the highest total is kept (the earliest on a tie)" | harness/README.md:142 [ok]
- Several graders score alone; the median is the score; a round needs two usable verdicts | "the configured number of graders score the same version in parallel and never see each other" | harness/README.md:142 [ok]
- What a team is, is kept apart from how it runs, so two ways of running can be compared on the same record | "The fields are the same for every mechanism, so runs can be compared." | harness/README.md:175 [ok]

## From T1-30-org-brain

- Not passing within the cap is evidence about the agent, not grounds for more rounds; the cap stays fixed so pass rates compare over time. | "A step that does not pass by the third round is a signal to improve the phase agent (its harness, tools, prompt or context), not to allow more rounds." | K/decisions/CD-051.md:19 [ok]
- A score is the median of three graders who do not see each other; the best-scoring version is kept, not the last. | "Round 1, the unrevised input, can win." | H/skills/grade-refine-loop/SKILL.md:97 [ok]
- Verdicts are pass, revise, blocked (the judge could not judge); a total never changes a verdict. | "Averages and totals never change the verdict." | H/skills/web-app-grader/SKILL.md:36 [ok]
- Missing evidence caps a score. | "A required check with **missing evidence caps its metric at 7**." | H/subagents/code-grader.md:70 [ok]
- Method and metrics are separate: one shared method, a fixed metric set per grader. | "Its metrics are then fixed: for a different metric set, create a different grader." | H/skills/web-app-grader/SKILL.md:86 [ok]
- A judge is itself calibrated against known verdicts; its identity is a fingerprint of everything it loads, and any change voids the calibration. | "A grading step may only use a calibrated grader." | K/decisions/CD-058.md:17 [ok]
- Every verdict is kept with its rater, so the taste of each model and harness can be compared. | "so at least we can track taste of each model + harness that decide verdict." | K/decisions/CD-058.md:25 [ok]
- Every stop is classified, only two pauses are valid, and fixes are ranked by idle time removed. | "Every other stop shows red, and the fixes are ranked by the red hours they would remove." | K/skills/SK-cto-report.md:24 [ok]

## From T1-31-org-brain

- Scores are per criterion with a threshold each; they are never averaged, and no score is a failure | "scores are not averaged, and an unscored criterion fails" | knowledge/standards/STD-QUA-001.md:12 [ok]
- Cost per round is measured and kept as a reference point | "ต้นทุนต่อรอบวัดได้และใช้เป็นจุดอ้างอิง" | SRS.txt:130 (also :150) [unchecked]
- Calibrate applies to judges only; evaluate applies to settings; one is never said for the other | "A **phase agent** or **platform agent** is evaluated, never calibrated." | GLOSSARY.md:144 [ok]
- A wrongly run experiment counts for nothing whatever it showed and is kept for its lesson; a negative result from a correct run counts | "It is kept whole for its lesson and left out of analysis." | GLOSSARY.md:149 [ok]
- Each judge's taste is recorded so judges can be compared, a model judge with its model, effort and harness fingerprint | "so each one's taste can be compared" | GLOSSARY.md:139 [ok]

## From T2-32-karant

- Every proposed trial of a tool states a time box, its cost and a claim with a number that can fail | "a head-to-head number, not a vibe check" | docs/record/context-layer-recon-2026-0917.md:110 [ok]
- One run per arm gives a direction, not a size | "Treat the direction as evidence and the magnitudes as anecdote." | docs/record/code-graph-recon-2026-0921.md:122 [ok]
- Compare two things on the same task, never each on its own demo | "a demo is chosen to flatter" | docs/record/agent-ui-recon-2026-0920.md:356 [ok]
- Optimise for the one real event, not the cheap one that flatters the dashboard | "A cheap click that never signs up flatters the dashboard and empties the room." | docs/outreach/cohort/marketing/meta-ad-prep.md:55 [ok]

## From T2-33-karant

- Ranking people by volume or spend raises spend only. | "If a leaderboard makes token spend a status good, spend goes up and nothing else does." | docs/record/recon-leaderboard-rewards-2026-0904.md:124 [ok]
- Mechanisms die and ledgers outlive them; build the ledger and store the human judgement in it. | "Every dead system above left a ledger behind and lost the mechanism" | docs/record/recon-leaderboard-rewards-2026-0904.md:461 [ok]
- Weights are decided in a versioned document people can argue with. | "A markdown file with a changelog beats an algorithm nobody can argue with." | docs/record/recon-leaderboard-rewards-2026-0904.md:477 [ok]

## From T2-34-karant

- Uncertain work is judged as a portfolio over a window, never run by run | "The portfolio, over a window, is the smallest unit at which a verdict is meaningful" | docs/record/rnd-budget-recon-2026-0920.md:966 [ok]
- A look back is biased by knowing the outcome, so the criteria are fixed before approval, and the look back must yield estimate-against-result data | "A post-audit that yields a verdict and no calibration data has done half the work." | docs/record/rnd-budget-recon-2026-0920.md:749 [ok]
- A measure considered and refused is recorded with its reason | "Recording the metric as considered and declined is worth more than adopting it." | docs/record/rnd-budget-recon-2026-0920.md:978 [ok]
- One holistic verdict is split into named sub-features so a grader's mismatch with the person can be seen | "*decompose into several narrow, checkable features* rather than one verdict" | docs/record/scouting-taste-deliverables-2026-0917.md:20 [ok]
- Raters are trusted only after people agree with each other, and each label carries its explanation | "**human-human agreement within the team** on what counts as pass/fail had to be strong *before* raters were trusted." | docs/record/scouting-aie-talks-2026-0917.md:377 [ok]

## From T2-35-karant

- Every surface ships a loop table: each loop, its oracle, and who closes it (machine or person) | "Every surface ships one of these." | docs/record/telegram-e2e-recon-2026-0915.md:55 [ok]
- A machine draft does not become a measurement by sitting there; a person must mark it reviewed before it is scored | "A draft cannot become a measurement by being left alone." | eval/README.md:45 [ok]
- The baseline is committed and moves only with a stated cause, logged with its date | "a rebaseline with no stated cause is indistinguishable from hiding a regression" | eval/README.md:113 [ok]
- A citation that does not support its claim is worse than none | "worse than no citation, because it looks checked" | eval/README.md:98 [ok]
- An eval case is one behaviour of one agent drawn from one dated incident; a case with no date is refused | "Not an invented scenario." | evals/README.md:23 [ok]
- Each case keeps two saved answers: one that passes and one written to read well and break the contract; the suite is scored on catching the second | "confident, well-organised, and wrong" | evals/README.md:138 (inertness :73-76) [ok]
- A shape check sees the form of a verdict, not whether it was right; the judgement half, when not run, is reported skipped, never passed | "it cannot see whether UNVERIFIABLE was the correct verdict" | evals/README.md:89 [ok]

## From T2-37-ss-automation

- A tolerance is scaled by the measured variability of the thing, not fixed | "it makes tolerance **adaptive to market volatility**" | .claude/research/2026-01-05-stock-pattern-library-learnings.md:195 [ok]
- A session report counts its own knowledge capture by kind of record | "**Knowledge Capture Rate**:" ; "- Observations: 0 (planning session, no execution to observe)" | .claude/reports/2025-12-29-timezone-migration-session.md:512, :513 [ok]

## From T2-39-ss-automation

- A mechanism's worth is measured by running the same prompt with it and without it and comparing the two reports | "Compare with/without hooks" | .claude/skills/spawn-test/SKILL.md:57 [ok]
- A loop from use back to the shipped knowledge: opt-in, aggregate-only telemetry improves the bundle for everyone | "Users → Telemetry → Aggregate Analysis → Improved Bundle → New Version → Users" | .claude/skills/mcp-development/SKILL.md:260 [ok]
- Effort goes where change is frequent and the thing is complex; either alone ranks lower | "Code that changes frequently AND is complex → highest risk for bugs." | .claude/skills/refacter/HOTSPOT-ANALYSIS.md:5 [ok]
- Things that change together reveal a dependency nobody declared | "Files that change together often → hidden dependencies." | .claude/skills/refacter/HOTSPOT-ANALYSIS.md:276 [ok]
- A model call is stored as a nested record (trace, span, generation); tokens and cost sit only on the generation, scores on the trace | "Tokens and cost columns **only appear on Generation nodes**" | .claude/skills/langfuse-observability/SCHEMA.md:283 [ok]
- Evaluation is split into offline (before release, on a fixed set with expected outputs) and online (in use, from implicit and explicit feedback) | "Offline Evaluation** (before deployment)" | .claude/skills/langfuse-observability/README.md:152 [ok]
- A bad case found in use becomes a permanent test item | "Created dataset item for regression testing" | .claude/skills/langfuse-observability/CHECKLIST.md:67 [ok]
- Score what the user receives, not the plumbing | "Don't Score Everything" | .claude/skills/langfuse-observability/README.md:270 [ok]

## From T2-42-ss-automation

- Output quality is scored on named dimensions and cost is one of them. | "6. **Cost** - API costs, token usage, database queries" | docs/CODEBASE_INVESTIGATION.md:482 [ok]

## From T2-43-ss-automation

- Model output is graded on four named scores, each with a fixed penalty per fault | "Penalty: -20 points per hallucination" | docs/ONBOARDING_PROMPT_ENGINEER.md:638 [ok]
- A prompt is tuned by changing one thing at a time and comparing traces | "Change 1 variable at a time (tone, length, example count)" | docs/ONBOARDING_PROMPT_ENGINEER.md:967 [ok]

## From T2-44-ss-automation

- Measures that say whether an automated step can be trusted: share handled without escalation, false-escalation share, share approved without edits | "**Draft Approval Rate**: >80% of drafts approved without edits" | docs/linkedin/MVP_PLAN.md:384 (:378-379) [ok]
- Quality of the output and performance of the system that made it are scored apart | "QoS is tracked separately as an **operational metric** (not content quality)." | docs/features/SCORING_SYSTEM.md:33 [ok]
- A score returns what failed and what was verified, not only a number | "violations: List[str]             # Faithfulness violations" | docs/features/SCORING_SYSTEM.md:910 (:907-911) [ok]
- A grader states what it cannot see | "Can't score what isn't measured (e.g., semantic similarity)" | docs/features/SCORING_SYSTEM.md:978 [ok]
- Variation that is intended is not penalised | "LLM output variance NOT penalized (temperature is intentional)" | docs/features/SCORING_SYSTEM.md:556 [ok]
- When qualities conflict, accuracy comes first (it also holds half the weight) | "If reasoning quality is high but faithfulness is low, prioritize accuracy" | docs/features/SCORING_SYSTEM.md:860 [ok]
- A computation and the scale it is shown on must share one domain | "Mathematical correctness ≠ visual correctness without domain match" | docs/frontend/UI_PRINCIPLES.md:1152 [ok]

## From T2-45-ss-automation

- Quality of a written output is five separate questions, never one: is it accurate, is it complete, is it well reasoned, does it follow the rules, and (apart from content) is the system running well. | "QoS is **independent** of content quality scores" | docs/tmp/QOS_SCORING.md:392-402 [ok]
- One score answers one question. A score that mixes two cannot be read. | "A low faithfulness score could mean "inaccurate" OR "incomplete" - unclear which" | docs/tmp/FAITHFULNESS_SCORING.md:388 [ok]
- Accurate and complete are independent: an output can be one without the other. | "A report can be **faithful** (all numbers accurate) but **incomplete** (missing risk warnings)" | docs/tmp/COMPLETENESS_SCORING.md:352 [ok]
- A stated number is checked against the source value within a tolerance that is declared per kind of number. | "**Tolerance**: 2% for most metrics, 0.5% for prices" | docs/tmp/FAITHFULNESS_SCORING.md:18 [ok]
- Consistency is measured only on the parts meant to be the same every time; the model's own variation is a chosen setting, not a fault. | "LLM output variance is NOT penalized (temperature is intentional design choice)" | docs/tmp/QOS_SCORING.md:88 [ok]
- A measure states what it cannot see (pattern matching, not meaning). | "Can't verify if coverage is meaningful or just token mentions" | docs/tmp/COMPLETENESS_SCORING.md:415 [ok]
- A score is kept over time and compared with a baseline, and a falling average raises an alert that points at the cause to look at. | "alert("Faithfulness declining - review prompts")" | docs/tmp/FAITHFULNESS_SCORING.md:336-338 [ok]
- A test checks what the user sees, not how the system got there. | "Don't test if API was called - test the RESULT the user sees" | docs/testing/E2E_TESTING.md:362 [ok]
