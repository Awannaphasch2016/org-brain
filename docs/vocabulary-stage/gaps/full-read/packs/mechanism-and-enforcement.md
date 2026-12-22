# Source pack: Mechanism and enforcement

113 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- A rule can fail though remembered, because the act is not recognised as its case | "A louder rule cannot fix non-recognition. **This intercepts the habit instead.**" | sk/launch/SKILL.md:22 [ok]
- No check for a boundary that identity cannot support | "a permission check here would enforce a boundary that does not exist while implying one that does" | commands/revive.md:62 [ok]
- Removing the risk beats relying on care | "revoke > discipline" | sk/maturity-ladder/SKILL.md:28 [ok]

## From T1-02-karant

- Hard gates and guide scores are different things; no score buys an exemption from a gate | "the removal gates are hard, the voice score is a guide" | U/commands/mimic.md:32 [ok]
- Every rule needs both an example it must catch and an example it must spare; no old rule is exempt | "There is no grandfather list: an uncovered pattern is a hard failure." | U/maintenance.md:44 [ok]
- The procedure for adding a rule is itself rehearsed, to show each safety net fires in order | "it adds a throwaway pattern and asserts each safety net fires in order" | U/maintenance.md:58 [ok]
- Every miss becomes a permanent test | "so the miss becomes a permanent regression test instead of a one-off fix" | U/refresh.md:71 [ok]
- A write procedure is proved idempotent in the same sitting: re-read, and the same input proposes nothing | "Re-running the same input proposes zero writes" | WG/SKILL.md:121 [ok]

## From T1-03-karant

- A step that reports a check it does not perform is worse than no step | "An interface that reports a check as done is worse than one that never offered it, because the reader stops looking." | CLAUDE.md:235 [ok]
- Some planted faults only prove a check when used as a pair, one that must be refused and one that must pass | "because either half alone passes an always-refuse implementation" | CLAUDE.md:653 [ok]
- A grader is itself scored: it must fail a bad example that reads well | "The scored property is INERTNESS: at least one grader must FAIL the must-fail fixture" | CLAUDE.md:790 [ok]
- Checks are classed by what they touch (pure, behavioural and rolled back, live); a live one refuses when it cannot reach its subject | "of 115 checks, 0 asserted a live observable and 53 were regexes over its own source" | CLAUDE.md:985 [ok]
- Protect by listing what may be read, never by subtracting what may not | "so the secret is excluded by never being included" | CLAUDE.md:269 [ok]
- The strongest privacy is not looking the thing up at all | "the privacy property comes from the ABSENCE of a lookup, not from a matched pair of answers" | CLAUDE.md:93 [ok]
- A guard that refuses on "could not look" gets bypassed; report unknown instead | "gets routed around, which is how an interlock dies" | CLAUDE.md:1129 [ok]
- Permission for a destructive act is given per command, never left switched on | "so wiping a database stays a decision rather than an ambient setting" | CLAUDE.md:1120 [ok]
- A check over prose needs a closed grammar, or it misses or cries wolf | "A heuristic over prose has exactly two failure modes and both kill the rule" | changes/91-ui-consolidation/contract.md:118 [ok]
- An inability is built into the structure, not asserted in text | "so a read-only mode's inability to write is structural rather than asserted" | docs/adr/0002-tracker-substrate-seam.md:15 [ok]
- A loop is declared part by part, and the person who must notice is one of the parts | "a board nobody reads is a loop that silently opens" | docs/loops/dispatcher.md:40 [ok]

## From T1-04-karant

- The path an alarm travels must be better proven than the thing it guards, and a death alarm never has one channel only | "a monitor's notification path must be MORE proven than what it guards" | capability-trials.jsonl:9 [ok]
- Whether an instruction file reaches a session is measured with a planted word, a check that the word was unknown before, a control file and repeats | "file":"NOTLOADED.md" ... "verdict":"does-not-load","valid":true,"pre_clean":true,"control_ok":true,"stable":true" | canary-runs.jsonl:2 [ok]
- With agents a control works by making the second act impossible, not by fear of being caught | "Deterrence must be replaced by *capability*: the control holds because the party CANNOT do the second act, not because it would not dare." | coordination-patterns-2026-0901.md:107 [ok]

## From T1-05-karant

- A check must point at the current definition, not at the files that once held it | "correct about the invariant and pinned to the wrong artefacts" | RAISE:299 [ok]
- A check that fails the correct way of working is worse than none; so is one people have learned to overrule | "A check people have learned to overrule is worse than no check" | RAISE:391 [ok]
- A check reports which input it read | "so a guard that silently changes its input can be audited" | RAISE:75 [ok]
- A rule is not switched on before the existing code can satisfy it | "a rule added before that would fail the build on twelve lines it cannot fix" | RAISE:124 [ok]
- Searching for a forbidden string is steadier than searching for an expected order | "a grep over a *forbidden string* is a far more stable thing than a grep over an *expected ordering*" | SPEND:315 [ok]
- Two checks for one fact: delete the weaker | "two checks for one fact means the weaker one is what people read" | SPEND:744 [ok]
- A weak check may stay if it is labelled weak | "Weak, and stated as weak." | SPEND:692 [ok]
- Before deleting from a hand-made list, the check that proves the list is written and checked in | "a hand-counted list of dead keys is exactly the kind of check this repo has been wrong about before" | AUDIT:480 [ok]
- Adding a legal value is safe; removing one silently leaves stored values the rule no longer covers | "Widening is therefore safe and *narrowing is silently wrong*" | RAISE:502 [ok]
- Text retyped by hand loses safeguards; generate it from the source | "retyping this body silently dropped five guards" | SPEND:602 [ok]
- A limit carried by the data is stronger than one an operator can switch | "A constraint the data carries vs a setting an operator can change." | DIFF:58 [ok]
- A unit of work writes one record row per act, so a second party can check it without touching the user | "one record row per dispatch converts the whole class from UNVERIFIABLE into a live check" | DESK:348 [ok]

## From T1-06-karant

- A capture tool refuses what it cannot parse; it never stores it and reports success | "it reported success over a captured nothing, twice" | G:49 [ok]
- Observe, then declare, then enforce, in that order | "a UI that lets you declare a file scope before anything enforces it is a label wearing authority" | G:161 [ok]
- A guard that only advises is ignored by a second engine | "the guard must refuse (non-zero exit) rather than advise" | G:536 [ok]
- Nothing checks that the runtime underneath still behaves as certified | "nothing checks that the runtime under it still behaves as when the certificate was earned" | G:567 [ok]

## From T1-07-karant

- Removing a risk surface beats relying on discipline | "eliminate the surface > rely on discipline" | maturity-ladders.md:55 [ok]
- A tool carries to another model; the norm printed by the tool does not, so a check must refuse | "The mechanism transposed; the norm did not." | second-engine-transposition-2026-0914.md:98 [ok]
- A rule's grade is set by what the check is wired to, not by the check existing | "a grade is a property of the wiring, not of the tool" | session-regression-audit-2026-0921.md:344 [ok]
- A regression audit lists earlier rules broken in a session, then ranks what to mechanize by breach count | "That gap is what we mechanize." | session-regression-audit-2026-0921.md:8 [ok]
- Guard the observable condition, not a value someone must remember to set | "a safety check whose activation depends on a future human action is not armed, it is scheduled" | lessons.md:519 [ok]
- A warning shown on every run stops being read | "it is read as scenery" | lessons.md:497 [ok]

## From T1-08-karant

- The rule that limits a capability ships in the same change as the capability. | "the amendment ships in the same change as the runner" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:348 [ok]
- A suite of refusals needs cases that must succeed, or a rule that denies everything passes it. | "every refusal in the suite would be satisfied by a policy that denies everything" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:637 [ok]
- A list of banned words cannot catch a sentence that credits a result to nobody; that needs its own check. | "copy that is technically neutral and still attributes the result to nobody" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:652 [ok]
- Safety that depends on a parameter being set every time is weaker than a safe default. | "depends entirely on the parameter being set correctly every time" | /home/user/awannaphasch2016/karant/docs/spec/DAYTONA-RUNNER.md:118 [ok]
- Failures that give no error are listed one by one as rules, not left to judgement. | "fails silently, which is why they are listed rather than left to judgement" | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:563 [ok]
- A rule placed at the lowest shared door is inherited by every caller. | "so every caller — web app, MCP server, CLI — inherits it" | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:753 [ok]

## From T1-10-karant

- A reminder that speaks every time gets switched off; silence is the resting state | "A checkpoint that speaks on every tick is a nag, and a nag gets turned off" | scripts/hooks/README.md:127 [ok]
- A guard that fires falsely or everywhere trains people to ignore it; rules are kept narrow on purpose | "A check firing 122 times, almost all wrongly, teaches people to click through." | docs/spec/SPRINTS.md:3165 [ok]
- A safeguard must never break the thing it guards | "A broken checkpoint must not become a broken session." | scripts/hooks/README.md:143 [ok]
- A manual step is made visible, not automated, where a person accepted doing it by hand | "This hook does not run it and never will." | scripts/hooks/README.md:91 [ok]
- Fail closed: an unknown value or an unreachable authority means refuse | "A reason added to the SQL later is a reason nobody has decided about" | docs/spec/SPRINTS.md:2355 [ok]
- A tool surface is checked as a set, including that forbidden tools are absent | "Gates exist so a person presses them" | mcp/README.md:325 [ok]
- One copy of a rule; a predicate is imported, not restated | "two copies of a rule are two rules" | docs/spec/SPRINTS.md:2764 [ok]
- No fallback where a fallback would hide a fault | "none of the three falls back to another, deliberately" | mcp/README.md:146 [ok]
- A destructive or writing act needs a choice on each call; the default writes nothing | "a decision per invocation rather than an ambient setting" | docs/spec/SPRINTS.md:3041 [ok]
- A test checks its own side effects: cleanup is itself a check, with a count before and after | "The blast radius was measured, not assumed." | docs/spec/SPRINTS.md:3832 [ok]
- What can be computed is computed, not asked of a model | "The gantt is BUILT from the sprint order and estimates, not asked for" | docs/spec/SPRINTS.md:3297 [ok]
- Limit what an agent can get wrong by what it is given to see | "The worst it can do is sequence real requirements badly, which a person can see." | docs/spec/SPRINTS.md:3292 [ok]

## From T1-12-ss-automation

- The command that keeps the rules in step with practice counts itself among the things it checks | "`/evolve` can detect when IT ITSELF is out of sync with the system it's meant to evolve" | .claude/CLAUDE.md:229 [ok]
- A rule written in the rule file binds nothing until the place that runs the work is changed to match; three layers must move together | "Principle → Code → Infrastructure (all 3 must align)" | abs/failure_mode-2026-01-02-missing-deployment-flags.md:153 [ok]
- A contract test can map each rule to the setting it requires and fail when the setting is absent | "If Principle #14 exists, all Lambdas must have TZ env var" | abs/failure_mode-2026-01-02-missing-deployment-flags.md:443 [ok]
- A silent fallback turns a missing setting into a working-looking system; required settings fail at start, optional ones only warn | "Tests pass, deployment succeeds, but feature not active" | abs/failure_mode-2026-01-02-missing-deployment-flags.md:80 [ok]
- A new thing made by copying an old one inherits the old one's gaps: requirements added after the template was made are missing | "Copy includes old env vars but misses new requirements" | abs/failure_mode-2026-01-02-missing-deployment-flags.md:84 [ok]

## From T1-13-ss-automation

- An index typed by hand beside the things it lists disagrees with them and with itself | "# Total agents: 39" against "total_agents: 32" | agents/registry.yaml:4 and :653 (32 entries exist; slot totals and model totals each sum to 34, :689-697; reviewer is "type: validator" in agents/core/reviewer.md:3 and "type: analyst" in agents/registry.yaml:65) [unchecked]
- For each action, choose whether a model, plain code, or both carries it out | "**Mixed Execution**: Choose between LLM, code, or hybrid execution per action" | agents/goal/goal-planner.md:80 (:153-158; "Minimal LLM overhead for efficiency" :57) [ok]
- A command audits one's own work against the rules and gives a count, run before saying done | "## Compliance Score: 3/15 checks passed (20%)" | META:370 (when :470-474) [unchecked]
- The order of layers in one cycle: commands, skills, system prompt, tools, outputs, feedback | "System Prompt constrains decisions" | DIFF:286 (:274-292) [unchecked]

## From T1-14-ss-automation

- Two ways material is brought in: a command the person invokes, and a skill the model picks up itself | "**Invocation**" | README.md:13-15 [ok]
- The split of roles: skills hold expertise, commands hold the order of steps | "Skills provide expertise, commands orchestrate workflows" | README.md:981 [ok]
- Fixed composition and composition decided at run time are told apart | "`/animate` is a static wrapper - predictable composition" "For dynamic composition, use Thinking Tuple directly" | animate.md:422-423 [ok]
- A table from the kind of failure to the rules most likely broken, used to choose what to audit | "**Map production errors to likely principle violations**" "After incident, use error pattern to select principles to audit" | check-principles.md:696, 711 [ok-elsewhere]

## From T1-15-ss-automation

- Error note → a skill, a test that would have caught it, monitoring, docs, a look at similar code | "Update skill: [which skill] with [what pattern] ... Add test: [describe test that would have caught this]" | journal.md:416-420; 675-678 [ok]
- The checker of the system is itself inside what it checks | "`/evolve` must be able to detect when IT ITSELF is out of sync with the system it's meant to evolve. This is the recursive closure property." | evolve.md:405 [ok]
- A self-check must survive its own change | "Recursive termination: changes to `/evolve` don't break `/evolve`" | evolve.md:446 [ok]

## From T1-16-ss-automation

- Every command declares in its header which part of the reasoning state it writes, with what effect, and its own completion test | "local_check: \"Delta converged to 0 with fixes applied and verified\" | commands/reconcile.md:8-13 (same header in all 17 other files, e.g. commands/proof.md:15-20) [ok]
- A rule applies to a declared set of members; detecting, checking and converging are three separate acts | "**Members (M)**: Things that should satisfy I" | commands/reconcile.md:185-188, 203-207 [ok]
- Each proposed fix carries a confidence grade that decides whether a machine or a person applies it, and fixes are staged safe, review, manual | "LOW: May need human review" | commands/reconcile.md:375-378, 581-597 [ok]
- Repair is all-or-none per rule, and three failed repair rounds mean the design is wrong, not the members | "**Max iterations**: 3 loops → escalate (likely design issue)" | commands/reconcile.md:128-131, 978 [ok]
- Four safety rules for an automatic fixer | "Never modify files outside member scope" | commands/reconcile.md:642-646 [ok]

## From T1-17-ss-automation

- The same rules are enforced at three strengths by tier: a gate, a reference, or nothing | "[If STRATEGIC] Check Principles (MUST gate) / [If ANALYTICAL] Reference Principles (SHOULD include) / [If TACTICAL] Skip Principles (NO check)" | diagrams/thinking-process-architecture.md:1253-1255 [ok]
- The gate blocks only on critical breaches, shows the fixes, and is run again after the fix | "If CRITICAL violations → BLOCK decision, show required fixes" | diagrams/thinking-process-architecture.md:504 (loop :315-320) [ok]
- A failure analysis names, at each link, the rule that would have stopped it | "Pattern: Principle violation → Enabled failure → Appeared in causal chain" | commands/trace.md:108 [ok]
- A rule's failure to protect is one of three kinds | "Prevented failure … Early detection … Better recovery" | commands/trace.md:116-118 [ok]
- A destructive act asks first, and the default answer is the safe one: no where work is lost, yes where it is safe | "Remove anyway? This will LOSE unmerged work! [y/N]" vs "Delete branch? [Y/n]" | commands/wt-remove.md:157, :235 [unchecked]
- A command states what it will never do, beside what it will do | "The command will NOT: Remove main repository …" | commands/wt-remove.md:309-320 [ok]
- A step that half-succeeds undoes its first half | "If worktree creation fails, automatically cleans up the branch to prevent orphaned state." | commands/wt-spin-off.md:208 [ok]

## From T1-18-ss-automation

- A safeguard can be lost when the thing it guarded is restructured; an abandoned practice is marked intended or not. | "NOT intentionally abandoned - migration gap" | evolution/2026-01-02-infrastructure-application-contract.md:325 [ok]
- A rule declares what it needs from the environment, and a test maps each rule to those needs. | "PRINCIPLE_ENV_VAR_CONTRACT = {" | evolution/2026-01-02-infrastructure-application-contract.md:547 [ok]
- Test the built artifact in an environment that matches where it will run; tests on what is already deployed miss a fresh start. | "Only tests EXISTING deployments (already have correct config)" | evolution/2026-01-03-deployment-testing.md:156 [ok]
- Three test environments (local, container, deployed), each catching what the others cannot. | "**Progressive testing**: All three required, each catches different issues" | evolution/2026-01-03-deployment-testing.md:561 [ok]
- A failure is traced step by step to the rule that was broken, and each breach is sorted by what keeping the rule would have done. | "1. Prevented failure: Following principle blocks step entirely" | evolution/2026-01-03-metacognition-phase2-phase3-complete.md:220 [ok]
- A table from kind of error to the rules most likely broken. | "| Silent failure" | evolution/2026-01-03-metacognition-phase2-phase3-complete.md:72 [ok]

## From T1-19-ss-automation

- Checking everything is its own named fault | "Creates compliance theater without value" | evolution/2026-01-04-principle-first-decision-workflow.md:439 [ok]
- Leaving a high-impact rule to goodwill is the opposite fault | "Voluntary compliance leads to inconsistency" | evolution/2026-01-04-principle-first-decision-workflow.md:553 [ok]
- A blocking check may be passed around under five stated conditions, and the bypass is written up | "not all blockers require fixing - some can be safely bypassed when evidence supports safety" | evolution/2026-01-04-claude-md-abstraction-refactoring.md:184 [ok]
- What the bypass record holds | "Document: Why blocked, why bypass safe, artifact used, follow-up issue" | evolution/2026-01-04-principle-first-architecture-complete.md:126 [ok]
- Gates are not all of equal weight | "Prevents treating all validation gates as equally important" | evolution/2026-01-04-principle-first-architecture-complete.md:141 [ok]
- The part that keeps the system up to date must be able to find itself out of date | "Meta-systems must be able to detect when THEY THEMSELVES need updating." | evolution/2026-01-20-all.md:166 [ok]
- Why | "The evolve mechanism itself can become stale" | evolution/2026-01-20-all.md:175 [ok]
- A thing can exist and work and still not be reachable, because it was never entered in the list that routes to it | "But missing from cognitive routing layer (architectural gap)" | evolution/2026-01-18-proof-command-integration.md:61 [ok]
- Every component carries the same five declared fields, and the share that do is counted | "Protocol compliance" | evolution/2026-01-20-all.md:16 [ok]

## From T1-20-ss-automation

- The strongest guard is a step that cannot be finished without doing the safe thing | "Can't complete command without addressing bias" | 2025-12-27-bias-detection-and-constraint-checking-in-architecture.md:67 [ok]
- When a check blocks work, there is a stated test for going round it or fixing it first; going round is recorded and the blocker gets its own issue | "Not all blockers require fixing—some can be safely bypassed when evidence supports safety." | principles/deployment-principles.md:67 [ok]

## From T1-21-ss-automation

- Start with the least mechanism; add one only after seeing a specific failure; one mechanism per step | "Escalate complexity only when you observe a specific failure at the current level. Each escalation adds exactly one mechanism." | .claude/principles/mcp-adoption-principles.md:9 [ok]
- Each added level needs a test proving it is needed, can be removed again, and records the failure that caused it | "Each level must have a test that proves it's needed." / "Escalation is reversible." / "Document why each level was added" | .claude/principles/mcp-adoption-principles.md:32 [ok]
- When every level is used up, the approach itself is at its limit and must be rethought | "When all levels are exhausted, you've found the limitation boundary of the approach itself." | .claude/principles/mcp-adoption-principles.md:9 [ok]
- The purpose is to know which mechanism carries the behaviour | "it's about **making complexity legible**" / "Future you won't know what's load-bearing vs vestigial." | .claude/principles/mcp-adoption-principles.md:11, :86 [ok-elsewhere]
- Stand-in data inside production code is registered in one place, announced at start-up, switched by a setting, and carries a reason and an owner | "Mock/stub data in production code must be centralized, explicit, and loud." | .claude/principles/integration-principles.md:53 [ok]
- A retired command is deleted, not left runnable with a warning | "Deprecation warning added but command not removed (violates Single Execution Path principle)" | .claude/processes/cli-justfile-maintenance.md:330 [ok]
