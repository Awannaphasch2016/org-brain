# Source pack: 4 Work

286 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- One unit of work is defined only by the span one acceptance covers, not by size or time | "A unit is the span of work that one acceptance ranges over" | sk/palad/SKILL.md:21 [ok]
- A state is claimed only with evidence; with none the work is in the earlier state | "No evidence means the unit is in the earlier state." | sk/palad/SKILL.md:40 [ok]
- A state claim says where its evidence is, so a missing acceptance is tripped over | "it turns an absence into something a reader trips over instead of something nobody notices" | sk/palad/SKILL.md:107 [ok]
- Order by dependency is a shared fact; order by importance is personal and never stored | "Priority is therefore personal input to a computed view, never a fact this protocol stores." | sk/palad/SKILL.md:161 [ok]
- No "waiting" state: it would copy a fact held elsewhere | "put the same fact in two stores that could disagree" | sk/palad/SKILL.md:181 [ok]
- A unit has a name and a declared output, or it is not a unit | "If it truly produces nothing durable it is a conversation, not a unit." | sk/launch/SKILL.md:54 [ok]
- A plan is written as predictions per step and settled after each step | "`path` PROJECTS; `landed` SETTLES." | sk/before-after/SKILL.md:86 [ok]
- A step that cannot be written as a check is not ready | "If a step's pitch cannot be written as a check, the step is not ready" | sk/before-after/SKILL.md:97 [ok]
- A gap is found by human judgement or by analysis; noting it is separate from deciding on it | "Write it as the noticing, not as the fix." | sk/gap/SKILL.md:25 [ok]
- The person is asked once, late, with everything prepared | "Do maximal work before involving the human, so they are asked once, late, with everything prepared." | sk/loop-me/SKILL.md:22 [ok]
- A change of shape and a change of behaviour never share one diff | "They must never arrive in the same diff." | sk/refactor/SKILL.md:22 [ok]
- Text is moved by script, and weak things noticed on the way are written down and left | "Machines do not paraphrase" | sk/refactor/SKILL.md:110 [ok]
- A slice of work is sized to one fresh context window and cuts through every layer | "Each slice is sized to fit in a single fresh context window" | sk/to-tickets/SKILL.md:33 [ok]
- Before building, look for an existing instrument: repository, then harness, then world | "A gate that always fans out an agent gets routed around, which is how interlocks die" | sk/tool-preflight/SKILL.md:67 [ok]

## From T1-02-karant

- Work too big for one session is planned as a map of decisions to make, not pieces to build | "questions whose resolution is a decision, not slices of a build to execute" | S/wayfinder/SKILL.md:7 [ok]
- What cannot yet be asked precisely is written down as fog, not forced into a ticket | "The test is whether you can state the question precisely now — _not_ whether you can answer it now." | S/wayfinder/SKILL.md:88 [ok]
- A map indexes decisions; each decision lives in one place only | "The map is an **index**, not a store." | S/wayfinder/SKILL.md:23 [ok]
- The destination fixes scope; out-of-scope work is closed and never returns except as a new effort | "Out-of-scope work never graduates — the frontier stops at the destination" | S/wayfinder/SKILL.md:99 [ok]
- The urge to start building marks the edge of planning | "The pull to just do the work is usually the signal you've reached the edge of the map and it's time to hand off." | S/wayfinder/SKILL.md:13 [ok]
- Rejected requests are kept as a knowledge base and checked before a new request is judged; "already built" is not filed there | "that KB is for *rejected* requests, not built ones" | S/triage/SKILL.md:83 [ok]
- A request's claim is verified before anyone refines the request | "Before any grilling, check that the claim holds up." | S/triage/SKILL.md:74 [ok]
- A dispatcher prints its whole plan before any part runs | "the printed plan names every mode that will run, in order, before any mode has run" | WG/SKILL.md:43 [ok]
- Each item of intake is one of: new work, constraint on existing work, taste, goal, already covered; when unsure, drop it visibly | "An over-eager extractor that turns musing into issues is the failure mode that kills trackers; a visible drop costs one read line to rescue." | WG/SKILL.md:82 [ok]
- A task is never doable; only its next physical move is, from a closed list of seven | "**DO · DRAFT · UNBLOCK · SPLIT · DELEGATE · ASK · FILE** (a task is never doable; only its move is)" | WG/lens.md:84 [ok]
- Work waiting on a person is split into a draft the agent does now and a one-word verdict for the person | "a constraint waiting on a person often decomposes into a draftable part (agent, now) and a verdict (person, one word)" | WG/lens.md:77 [ok]
- An ordering is never given without first declaring the population counted and what was left out | "a missing gap does not produce a wrong-LOOKING order, it produces a plausible one" | WG/sequence.md:21 [ok]
- Work that depends on itself in a circle is cut by doing one item crudely by hand, outside the process it will establish | "which item gets done crudely, by hand, outside the process it is meant to establish" | WG/sequence.md:62 [ok]
- How much can run at once has three separate bounds: what dependencies allow, how many workplaces exist, what shared files collide | "To report width as capacity." | WG/sequence.md:124 [ok]

## From T1-03-karant

- A queue held in memory empties silently; the queue is read, not recalled | "I had not judged the lane empty; I had *recalled* it empty" | CLAUDE.md:1155 [ok]
- There are two reasons to stop, and both carry a report | "There are exactly two reasons to stop: the work is finished, or a judgement is needed that only he can make." | CLAUDE.md:1165 [ok]
- Agents empty their own queue so that only judgement reaches a person | "drive the agent-runnable queue toward zero, so that what remains in front of a person is only ever judgement" | CLAUDE.md:1172 [ok]
- Work is ordered by how much is blocked behind it; taking an item is itself a record | "so grabbing an item is itself evidence and two bodies cannot silently take the same one" | CLAUDE.md:865 [ok]
- Standing rulings: take work off the main thread; make a rule mechanical or admit it is not | "ANYTHING THAT CAN BE LIFTED OFF THE MAIN THREAD MUST BE" | CLAUDE.md:1248 [ok]
- A label is either what an item is about or its present state; a person-label carries a verb | "No assignees — a person-label carries a verb, which an assignee cannot." | docs/agents/issue-labels.md:32 [ok]
- How a blocker closed decides what happens to what it blocked | "flagged for re-triage, never silently unblocked** — their premise may have died with the blocker" | docs/agents/issue-labels.md:186 [ok]
- Only confirmed dependencies are stored; inferred ones are shown as guesses until a person confirms | "Agent-inferred low-confidence relations stay *advisory* — drawn dashed in the work graph, never labeled" | docs/agents/issue-labels.md:98 [ok]
- The plan has a narrative half that no tracker can rebuild | "labels hold the objective graph, and this file holds everything labels deliberately do not" | docs/plan.md:5 [ok]
- Priorities are passed in with the question and computed fresh, never stored | "a stale stored priority reads as a current one" | docs/plan.md:115 [ok]
- "Partly yes" means the work was two units | "it is a carving error, not a missing route" | docs/plan.md:168 [ok]

## From T1-04-karant

- Two lanes under one law: agents pull the ordered top and never choose; people get only finished staff work, one item at a time; a priority nobody can decide becomes its own decision item | "Agents pull the ordered top and never select; humans receive only completed-staff-work items, pushed by notification, priority-queued, dealt width-one" | conclusions.jsonl:9 [ok]
- Taking an item of work is itself an appended, numbered row, so two cannot take the same one unseen | "claiming an item is an append to the sequenced record, unforgeable after the fact" | conclusions.jsonl:5 [ok]
- Work is organized as isolated changes; nobody waits on a peer; a conflict is found at landing and settled by someone who understands the content, never by throwing work away | "Optimistic concurrency in which the validation phase is a human rite and validation failure routes to semantic reconciliation instead of abort" | concurrency-vocabulary-2026-0902.md:496 [ok]
- Whether two changes conflict can be computed from what each read and wrote | "two operations clash only when they touch the same entity and at least one writes it" | concurrency-vocabulary-2026-0902.md:138 [ok]
- A lane that cannot go on parks itself against a named condition and raises a question; it never waits silently | "stall must surface as an ask, never as a silent wait" | concurrency-vocabulary-2026-0902.md:203 [ok]
- Work is not built on top of work that has not landed | "a Change built atop an unlanded Change is lock-style coupling wearing a branch name" | concurrency-vocabulary-2026-0902.md:333 [ok]
- Which change lands first decides who does the rework, never whose work is kept; "last write wins" is named and refused | "Order of landing decides who carries the burden, never whose work survives." | concurrency-vocabulary-2026-0902.md:390 (refusal of last-writer-wins: :368) [ok]
- A conflict is settled by its kind; each kind has its own method | "set/keyed/derived/sequence mechanically; ownership by re-lift; ontology by the Δ3 term map; stateful by verify-then-apply; the silent pair by verified-union canaries" | deltas/chain-merge/d0-strategy.md:22 [ok]
- A disagreement of taste is taken out of the merge and made its own change, decided by trying both versions | "the experiential merge type's decider is hands, not reading" | deltas/chain-merge/d0-strategy.md:19 [ok]
- The way out is named before the work starts | "The fallback is named now so failing later is a decision already made, not a scramble." | deltas/chain-merge/d1-runtime.md:72 [ok]
- A specialist may propose a promotion with evidence and may never promote | "propose rung promotions with evidence; never promote" | agent-runs.jsonl:41 [ok]

## From T1-06-karant

- Work waiting is read from a queue, never recalled | "memory is not a queue, and a lane held in the head empties silently whenever attention moves" | G:115 [ok]
- Waiting on one's own helpers is not being blocked | "no lanes running plus a non-empty queue is the condition to ACT" | G:116 [ok]

## From T1-07-karant

- A workflow is promoted only when it has re-run unchanged; stillness without repetition does not count | "stillness without recurrence is dormancy, not maturity" | ladder-run-2026-0901.md:137 [ok]
- A declared process that nothing executes holds no rung | "a declaration nothing runs is one rung above a diagram." | ladder-run-2026-0901.md:45 [ok]
- Priority is derived fresh each time and never read from an earlier ranking | "it becomes remembered priority, which the mode refuses" | lens-runs.md:5 [ok]
- The head of the queue is the constraint; it moves by discovery or by completion, and a thin buffer switches the rule from leverage to deadline | "THE CONSTRAINT MOVED BY COMPLETION" | lens-runs.md:127 [ok]
- A need is graded observed or inferred; an inferred one is not built | "An inferred row is a hypothesis for Analyze, never a build order." | session-capability-gaps-2026-0916.md:6 [ok]

## From T1-08-karant

- A build order says what each step is worth if the work stops there. | "What this is worth if it stops early" | /home/user/awannaphasch2016/karant/docs/spec/DAYTONA-RUNNER.md:141 [ok]
- Build the thing that verifies before the loop that generates. | "owning an agentic loop before you own the thing that verifies it" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:102 [ok]
- A verdict is traced back through test and requirement to the clause it serves. | "TOR clause   →   requirement   →   acceptance test   →   run   →   verdict" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:83 [ok]
- A failed check offers the next actions; failure is a fork. | "Validate failing is a fork, not a wall" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:273 [ok]
- A check result names the assertion, the expected value and the actual value. | "Never a bare boolean" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:589 [ok]
- Reuse the mechanism that exists; one mechanism per kind of thing. | "Do not build a second question mechanism." | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:260 [ok]
- An acceptance criterion needs a box to tick; one the test data cannot show is marked so. | "a requirement with no box is a wish" | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:1120 [ok]
- Set-up ceremony stops use: a feature nobody ever set up is not a feature. | "nobody ever registered a runner" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:17 [ok]

## From T1-10-karant

- Every workflow is a subset and sequence of eleven functions; where a person decides is a separate axis | "the places a person must decide are a separate axis from the functions themselves" | docs/spec/SPRINTS.md:4170 [ok]
- A run moves itself and stops only where a person decides | "A workflow that pauses everywhere is indistinguishable from one that pauses nowhere" | docs/spec/SPRINTS.md:4261 [ok]
- A person corrects one station; their text replaces the output and everything after is re-derived | "It is not advice handed to a model." | docs/spec/SPRINTS.md:4432 [ok]
- The author label follows who wrote it, in both directions | "stamping \"AI draft\" on their words is the same misattribution pointing the other way" | docs/spec/SPRINTS.md:4549 [ok]
- The first unit of work may produce a decision, and may end the project | "Do not start S1 to feel productive." | docs/spec/SPRINTS.md:648 [ok]
- Scope is cut from named stretch items; the bar is never lowered | "Cut stretch items, never criteria." | docs/spec/SPRINTS.md:4613 [ok]
- A criterion nobody can meet is reworded aloud, with the old wording and the reason kept | "a criterion nobody could satisfy is not a bar, it is a permanently red line people learn to skip past" | docs/spec/SPRINTS.md:1162 [ok]
- An open decision names the work it blocks | "the work looks like progress right up to the point where it has to be redone" | docs/spec/SPRINTS.md:3311 [ok]
- Remaining work is listed by what blocks it (a credential, a missing document, a choice, hand work) | "not one is blocked on code that can be written and verified today" | docs/spec/SPRINTS.md:44 [ok]
- A plan is written as the criteria it will meet, and names its riskiest assumption | "A plan that cannot be mapped onto criteria is a plan that cannot be verified." | skills/karant-sprint/SKILL.md:32 [ok]
- A change of structure and a change of behaviour never arrive together | "A structural refactor and a behavioural change must never arrive in the same diff, because the oracle can only prove one of them." | scripts/guards/REFACTOR-LOG.md:235 [ok]
- Text is moved by script, so it cannot be reworded on the way | "Machines do not paraphrase." | scripts/guards/REFACTOR-LOG.md:254 [ok]
- A wrong fact is fixed in its document in the same change | "A correction that lives only in chat will be re-introduced by the next reader." | skills/karant-sprint/SKILL.md:124 [ok]

## From T1-12-ss-automation

- A manual step that bypasses the pipeline must still use the thing the pipeline built and checked, never a fresh hand build | "Build once, promote through environments" | abs/decision-2026-01-03-deployment-blocker-resolution.md:194 [ok]
- A broken pipeline must not be allowed to change the correct order of steps | "don't let broken pipeline force wrong order" | abs/decision-2026-01-03-deployment-blocker-resolution.md:370 [ok]
- One command, many domains: the command detects the domain and binds that domain's own way of investigating | "Each domain defines its own **investigative process**" | .claude/AGENT-KERNEL.md:122 [ok]
- A feature's specification refers to shared invariants kept once, by domain, for all features | "Domain-organized, not feature-organized" | .claude/AGENT-KERNEL.md:291 [ok]
- Skills are of two kinds, method (named by a verb, any domain) and domain expertise (named by a noun, one domain), and compose in a fixed order down to the tool | "Domain skills **use** MCP tools but add **procedural knowledge**" | abs/architecture-2025-12-25-skill-types-generalized-vs-domain-specific.md:525 [ok]
- A command is what a person invokes; a skill is what the model picks up itself; the first calls the second | "Commands **invoke** skills, skills provide methodology" | abs/architecture-2025-12-25-skill-types-generalized-vs-domain-specific.md:545 [ok]
- Work is tracked where teammates can see it whenever others need to know what the agent is doing; private checklists stay local | "Any work where \"what is Claude doing?\" matters" | .claude/CLAUDE.md:51 [ok]
- A long task saves its state so a new session can pick it up | "If a session ends, Claude can resume from the last checkpoint" | .claude/AGENT-KERNEL.md:369 [ok]

## From T1-13-ss-automation

- An agent is defined by a declared contract in fixed groups: what starts it, what it may use, where it may write, which acts need confirmation, how it reports, and its four relations to other agents | "can_delegate_to:" beside "can_spawn", "requires_approval_from", "shares_context_with" | agents/data/ml/data-ml-model.md:85-94 [unchecked]
- Four kinds of work unit, each with the output it owes | "| verification" | agents/worker.md:49 [ok]
- An action is what must be true before it, what it makes true, and what it costs; a plan is a search from the present state to the goal state, searched again when the world departs from it | "Identify the gap between current and goal states" | agents/goal/goal-planner.md:27 (principles :75-79) [ok]
- An action carries its own fallback and its own test of success | "Fallback: manual_review if tools unavailable" | agents/goal/goal-planner.md:93 ("Validation: performance_gain > 10%" :101) [ok]
- A planner has three modes by how open the set of actions is: Focused, Closed, Open | "Plan within a defined set of actions and goals" | agents/goal/goal-planner.md:60 [ok]
- Phases are separated by numbered quality gates, and how heavy each phase is depends on the kind of work | "**Enforce quality gates** - No shortcuts" | agents/templates/sparc-coordinator.md:135 (bug fix "Light specification" :146) [ok]

## From T1-14-ss-automation

- A stop rule that is not "the person says stop": work continues until it stops yielding anything new | "Gradient-based termination (continues until learning stops)" | README.md:59; chat.md:32 [ok]
- Leaving the structured mode writes the unfinished run to a file (task, iteration, snapshot, history, reason for exit) so a later session can resume | "status: paused  # Was in progress when mode switched" "exit_reason: \"user_mode_switch\" | chat.md:88-97 [ok]
- Every change has its undo planned before approval: the earlier state is captured, the triggers for undoing are listed in advance, and the undo is itself verified and written up | "# Capture current state for rollback" "**Rollback triggers** (when to revert):" | deploy.md:254, 382-386 [ok-elsewhere]
- The person approves a plan that already shows blockers, affected things, duration and downtime | "Show: CRITICAL violations, affected resources, duration, downtime" "Ask: \"Proceed with deployment?\" | deploy.md:784-785 [ok]
- A failed attempt is kept for study, not deleted | "**Don't delete failed deployments** (preserve for investigation)" | deploy.md:707 [ok]
- Before starting, the things a goal depends on are sorted into known, unknown and at risk, and checked first | "1. Verify preconditions first (prevent surprises)" | decompose.md:295-305, 312 [ok]
- A goal's write-up lists what looks simple but is not, and what is not yet known | "**What looks simple but isn't**:" "**What you don't know yet**:" | decompose.md:326, 331 [ok]
- Recommendations are sorted by horizon, and each carries what, why, how, effort, risk and priority | "**1. Immediate Improvements** (low effort, high impact)" | architect.md:403, 423-429 [ok]
- Follow-up work is split into what blocks and what does not | "**Required** (blocking merge):" "**Recommended** (non-blocking):" | diff-explain.md:287, 292 [ok]
- Agents working at once are kept apart by giving each its own copy of the workspace and its own agent state | "✅ No file conflicts between agents" "✅ Independent `.claude/` state per worktree" | README.md:670-671 [ok]
- A plan is copied before an alternative is explored, and the copy is confirmed identical | "\"Explore freely without losing work\" - isolate exploration from working plan" "# Compare checksums (ensure identical)" | copy-plan.md:26, 123 [ok-elsewhere]
- Task priority in four grades from urgent-and-important to neither | "**P1** (Strategic): Important, not urgent → Most valuable work" | README.md:199-202 [ok]

## From T1-15-ss-automation

- A second, smaller home for lessons: each feature keeps its own dated list, loaded when that feature is worked on | "## Lessons Learned - **{Date}**: {What happened, what we learned}" | feature.md:289-290; "Learned restrictions (grows over time)" feature.md:174 [ok]
- Which way of working applies is chosen out loud, never guessed | "Explicit mode choice gives you control over execution context, rather than heuristics guessing which mode you need." | mode.md:172 [ok]
- Reasons to stop are ranked | "user_interrupt # Priority 0 (highest) ... invariant_satisfied # Priority 1 ... gradient_insignificant # Priority 2 ... max_iterations # Priority 3 (safety net)" | metadata.yaml:847-852 [ok]
- Every command states its own test of being finished | "local_check: \"Verification criteria string\" | evolve.md:268; e.g. "At least 3 alternatives identified with pros/cons" explore.md:19 [ok]
- Conditions of success in five levels, checked from the bottom, each a precondition of the next | "**Verification order**: Always verify bottom-up (Level 4 → Level 0)" | invariant.md:145-157; "**Skip levels** (lower levels are prerequisites)" :828 [ok]
- Conditions are checked before the change as well as after | "## Pre-Implementation Invariants (State Before) ... ## Post-Implementation Invariants (State After)" | invariant.md:227, 249 [ok-elsewhere]
- Exploring and committing are two acts with two homes: a sketch that may be thrown away, a contract that is kept | "`.claude/specifications/` (disposable) ... `.claude/specs/{feature}/` (persistent)" | feature.md:332-333 [ok]
- A feature's contract is four files: facts, what must hold, what was learned, what done means; shared conditions are referenced, not copied | "Features have contracts." | feature.md:36; "Define deployment invariants once, reference from all features" :82 [ok]
- Before a change: how far it spreads, direct and indirect, with a way back | "**Determine blast radius**: How far could effects propagate?" | impact.md:52; "always have escape hatch" :643 [ok]
- Things that share an assumption depend on each other even with no link in code | "**Conceptual dependencies**: - Similar patterns elsewhere - Shared assumptions - Related workflows" | impact.md:81-84 [ok]

## From T1-16-ss-automation

- A loop of work stops when it stops learning, not after a fixed count | "Terminate when gradient becomes insignificant, not after fixed iterations." | commands/run.md:42 [ok]
- Committed work still open blocks every claim of done or converged, whatever the learning measure says | "Pending todos represent committed work" | commands/run.md:333-336, 460 [ok]
- The ways a run can end are a closed list in a stated order of precedence, each with its own status word | "| **User interrupt**" | commands/run.md:450-458 [ok]
- Asking early is different from being stuck: one is chosen before effort is wasted, the other is found after | "Checkpoints prevent getting stuck by asking before thrashing." | commands/run.md:652-659 [ok]
- A tracker item seeds a run: its fields become the known facts, its spec becomes the end condition, and the reason the run ended decides what is written back | "Linear (what to do) → Spec (how to know done) → Commands (how to think) → `/run` (execution) → Linear (completion)" | commands/run.md:60, 128-137, 217-223 [ok]
- Choosing the next item is a stated rule: ready state only, by priority, oldest first, skipping blocked | "Within same priority, sorted by creation date ascending (FIFO)" | commands/run.md:259-263 [ok]
- The state of a run is saved so it can be resumed and its thinking studied later | "Resuming interrupted runs" / "Analyzing thinking patterns" | commands/run.md:1222-1237 [ok]
- Commands form kinds: primitive, composite (expands to primitives), alias (resolves to a base), domain-bound, and output commands that run only after the check | "**Output mode commands** are NOT part of Strategy—they run **after** the Tuple completes" | commands/step.md:620-698 [ok]
- A request is routed by its wording to a default sequence of commands | "`/step` is the **orchestrator** that routes to other commands based on intent." | commands/step.md:603-618 [ok]
- Design has a ladder of commitment: a sketch that leaves no file, a persistent spec, an implementation plan | "| **Commitment**" | commands/specify.md:74-80 [ok]
- An experiment states its hypothesis, a time limit, what to leave out, and what is recorded whether it succeeds or fails | "**Time box**: {X hours/days max}" | commands/specify.md:662-733 [ok]
- Being able to go back is what makes trying alternatives safe; even the restore is made undoable | "Easy revert enables fearless exploration" | commands/restore-plan.md:26, 170-189 [ok]

## From T1-17-ss-automation

- The order of work is not written down as a workflow; it follows from what each tool needs as input | "Natural ordering emerges from tool prerequisites (no hardcoded workflows)" | diagrams/thinking-process-architecture.md:785 (:802) [ok]
- Work the team must see goes in the shared tracker; a single-session list stays local | "No more hidden YAML files - everyone can see what Claude is working on." | commands/task-manager.md:114 (:141-144) [ok]
- A state the backend lacks is carried as another state plus a comment (so "blocked" is not a stored state) | "`blocked`" | commands/task-manager.md:177 [unchecked]
- Each priority name carries its action | "P0 Crisis … Do immediately / P1 Strategic … Schedule this sprint / P2 Tactical … Batch or delegate / P3 Backlog … Defer or drop" | commands/task-manager.md:668-671 [ok]
- The health of a work list is a set of named absences | "orphaned # Issues without project / unlabeled … / stale # No updates in 2+ weeks" | commands/task-manager.md:604-608 [unchecked]
- Agents working in parallel each get an isolated copy, and notes made there reach the others only at merge | "Observations, journals, and specifications created in this worktree will be isolated from other worktrees until merged." | commands/wt-spin-off.md:186 [ok]

## From T1-18-ss-automation

- The conditions for undoing an act are declared before it; the failed result is kept for study. | "Don't delete failed deployment (preserve for investigation)" | evolution/2026-01-03-deployment.md:382 [ok]
- Snapshot a plan before exploring an alternative, and snapshot again before restoring, so both moves can be undone. | "5. Creates safety backup before restore (undo capability)" | evolution/2026-01-03-new-commands-implementation.md:324 [ok]

## From T1-19-ss-automation

- Between a to-do list that dies with the session and a full specification there is a third size of work record | "Lighter than full spec" | evolution/2026-01-17-task-manager-agent-kernel-integration.md:56 [ok]
- A task must carry its reason, because both kinds of worker lose it | "LLM context windows reset between sessions" | evolution/2026-01-17-task-manager-agent-kernel-integration.md:169 [ok]
- Only two tasks may be in progress at once | "Completing tasks > starting tasks" | evolution/2026-01-17-task-manager-agent-kernel-integration.md:430 [ok]
- Priority has four grades from two questions, urgent and important; the important-not-urgent grade is the main work | "P1 (strategic) is most valuable work. P0 should be rare." | evolution/2026-01-17-task-manager-agent-kernel-integration.md:374 [ok]
- Work is a closed loop through one shared board | "Linear (what to do) → Spec (how to know done) → Commands (how to think) → /run (execution) → Linear (done)" | evolution/2026-01-21-run-linear-seeded-execution.md:25 [ok]
- The reason a run stopped decides the status written back | "Complete Phase: Update Linear state based on termination reason" | evolution/2026-01-21-run-linear-seeded-execution.md:32 [ok]
- A coordinator's "succeeded" does not mean its workers succeeded | "Step Functions still waits the full 5 minutes and completes successfully - you need to check DynamoDB to see individual failures." | explanations/precompute-workflow-explained.md:659 [ok]

## From T1-20-ss-automation

- A task record carries why it exists and a dated history of each move with its reason, so work can be picked up after the session that started it is gone | "Claude can resume a project after days/weeks with full context" | 2026-01-17-task-manager-for-agent-kernel.md:43 [ok]
- Blocked and deferred are different states: blocked waits on something named; deferred is put off on purpose | "`deferred`: Intentionally postponed (someday/maybe)" | 2026-01-17-task-manager-for-agent-kernel.md:515 [ok]
- The number of tasks in progress at once is capped | "`in_progress`: Actively being worked (limit: 1-2)" | 2026-01-17-task-manager-for-agent-kernel.md:514 [ok]
- Priority has two axes, urgent and important; the most valuable work is important and not urgent | "P1" | 2026-01-17-task-manager-for-agent-kernel.md:581 [unchecked]
- Before a change, write what is being changed and what could break | "What could break" | invariants/README.md:77 [ok]
- Four responses to a failed worker, each with its condition: retry, reassign, split smaller, escalate | "when: \"Task too large\" | patterns/supervisor-worker.md:305 [ok]
- The conditions that force undoing a change are written before the change | "Rollback if:" | 2025-12-25-beneficial-commands-and-skills.md:233 [ok]

## From T1-21-ss-automation

- Two error styles by role: a single-purpose function fails at once; a batch step collects failures and goes on | "Utility functions raise descriptive exceptions (fail fast). Pipeline functions can collect errors for batch processing." | .claude/principles/integration-principles.md:77 [ok]
- Returning nothing on failure is the named fault | "Functions returning `None` on failure create cascading silent failures." | .claude/principles/integration-principles.md:101 [ok]
- Order of repair: implementation, then documentation, then verification | "### 1. Implementation First" / "### 2. Documentation Second" / "### 3. Verification Third" | .claude/processes/cli-justfile-maintenance.md:136, :161, :186 [ok-elsewhere]
- A newcomer is used as a detector of gaps | "Fresh perspective finds gaps" | .claude/processes/cli-justfile-maintenance.md:246 [ok]
- Many agents in one repository each get an isolated copy; a fault in one does not reach the others | "Independent Failure Domains … Blast radius of broken code" | what-if/2025-12-24-spin-off-worktree-command-for-parallel-agent-workflows.md:188 [ok]
- Uncoordinated agents cost merges that grow with the square of their number; give each its own files | "N agents = O(N²) merge conflicts if uncoordinated" / "Assign non-overlapping file sets per agent" | what-if/2025-12-24-spin-off-worktree-command-for-parallel-agent-workflows.md:251, :253 [ok]
- Steps are sorted into those whose failure stops the run and those whose failure is tolerated | "Non-critical failures don't break the pipeline" / "partial results better than total failure" | docs/BOT_REASONING_DESIGN.md:930, :945 [ok-elsewhere]

## From T1-22-ss-automation

- Every change plan carries a rollback plan, including "record what went wrong" | "**Document Issues**: Record problems for future iteration" | docs/architecture/MCP_IMPLEMENTATION_STATUS.md:163 [ok]
- Research output marks each claim it has not checked, with a per-claim "verification needed" list | "**Free tier**: Likely available (need to verify current pricing)" | docs/architecture/AWS_MCP_INFRASTRUCTURE_RESEARCH.md:66 [ok]
- A spawned agent's prompt is assembled from four parts: role definition, task, remembered patterns, coordination instructions | "[SECTION 4: Coordination Instructions]" | docs/diagrams/claude-flow-claude-code-integration-architecture.md:456 [ok]
- After spawning, the orchestrator stops and waits; polling for status is named as a fault | "Tell user, then STOP" | docs/diagrams/claude-flow-claude-code-integration-architecture.md:934 [ok]

## From T1-23-ss-automation

- The orchestrator is whoever reads the advice and decides to act; the tool never is | "YOU (or Claude Code's main process) must be the orchestrator" | docs/diagrams/claude-flow-vs-claude-code-explained.md:87 [ok]
- When the check needs the thing deployed and the deploy needs the check, do the first one by hand | "Bootstrap manually, automate once working" | docs/guides/deployment-blocker-resolution.md:536 [ok]
- An idea becomes a requirements document, a person reviews it, and only a label plus a spoken order starts the build | "Add `prd-approved` label to the issue" | docs/guides/linear-github-claude-pipeline-setup.md:274 [ok]

## From T1-24-ss-automation

- The shared instructions are refreshed before significant work starts on a spoke; refresh by hand is the recommended form, automation is optional. | "Run before starting significant work on a spoke:" | multi:310 [unchecked]
- One index file in the hub lists every workflow, its repository, its service and its status, and adding a workflow includes updating that index. | "Track all workflows in hub:" | multi:223 [unchecked]
- Removal proceeds in phases ordered by rising risk (discovery, verification, deletion, maintenance), the first of which changes nothing. | "**Goal**: Generate candidate list without making changes." | prune:75 [unchecked]
- Destructive work is done in small batches and widened by stages. | "**Controlled Rollout**: Staging → canary → production" | prune:18 [unchecked]
- A migration is a numbered path whose last step retires the old version by archiving it, not deleting it. | "Archive old WF-09 version" | drive:174 [unchecked]
- Long tasks keep their ground truth in specification files, in two layers: per-feature specs, and invariants shared across features that specs point to. | "For long-running tasks, use specification files to maintain ground truth." | upv:170 [unchecked]
- Before starting work on a feature, look for its existing spec; if none, ask the person whether to create one. | "This ensures feature work starts from defined contracts, not assumptions." | upv:195 [unchecked]

## From T1-25-agent-kernel-mcp

- Ways a run can end are a closed list with a priority order (user interrupt 0, checkpoint 0.25, pending todos 0.5, invariant satisfied 1, gradient 2, max iterations 3). | "Pending todos at priority 0.5 means they block ALL other termination conditions except user interrupt." | run:450-460 [unchecked]
- Work the agent has written down as pending blocks any claim of being finished. | "This prevents \"declared done but work remains\" bug" | run:333-336 [unchecked]
- The iteration cap is a safety net, never the reason to stop. | "This is a fallback, not the primary condition" | schema:1634 [unchecked]
- A person's answer is written into what the agent knows and the run resumes in the same iteration; the checkpoint is logged in the run history. | "Incorporate answer into Tuple Constraints" | run:517-519, 621-640 [unchecked]
- How many agents to use is decided at run time from hints a command declares (parallelizable, needs many views, needs one voice, max agents, model). | "Decides agent count dynamically" | CLAUDE:927; meta:117-128 [unchecked]
- Parallel agents wait at a named barrier (all, any, majority, quorum) and a stage says what happens on timeout (fail, continue with partial, retry). | "Proceed when >50% complete" | schema:375-399 [unchecked]
- Outputs of parallel agents are combined by a named rule: union, weighted merge, vote, consensus, first wins; disagreement under consensus is returned as a conflict. | "return Message(status=\"conflict\", conflicts=results)" | schema:2176-2206, 2522-2529 [unchecked]
- Conflicts between agents can be settled by evidence strength. | "higher_evidence_layer_wins" | schema:2194-2201 [unchecked]
- A supervisor splits work into units, finds dependencies, groups units into waves, then merges. | "group_into_waves" | schema:2540-2602 [unchecked]
- Agent failures are typed (timeout, agent failure, context overflow, invalid output), each with its own recoveries. | "context_overflow: ... split_task / summarize_and_continue / fail_with_partial" | schema:2422-2449 [unchecked]
- Team task tracker, spec, commands and the run form one closed loop. | "Linear (what to do) → Spec (how to know done) → Commands (how to think) → /run (execution) → Linear (done)" | CLAUDE:308 [unchecked]
- Work is kept where the team can see it, not in the agent's own files. | "No more hidden YAML files - everyone can see what Claude is working on." | task:44 [unchecked]
- Choosing the next task has a stated rule: ready state only, highest priority, oldest first, skip blocked. | "Within same priority, sorted by creation date ascending (FIFO)" | run:259-263 [unchecked]
- "Blocked" is not a state of its own in the tracker; it is a state plus a comment with the reason. | "`blocked`" | task:93 [unchecked]
- How a run ended decides what is written back to the task (done, still in progress with blocker, partial, timeout, paused). | "Converged (partial)" | run:217-223 [unchecked]

## From T1-26-agent-kernel-mcp

- Every command carries its own one-line test of being done | "local_check: \"At least 3 alternatives identified with pros/cons\" | commands/metadata.yaml:143 [ok]
- Each primitive states whether it gains from many parallel agents or needs one voice; the step then picks the agent count | "Primitives declare execution_hints that /step reads to dynamically decide:" | commands/metadata.yaml:112 [ok]
- Two session-wide modes, never both, switched by an explicit command, with state saved on leaving | "Two mutually exclusive modes:" | commands/metadata.yaml:781 [ok]
- Look at the live state first, then act on what was found | "Reconnaissance-then-action:" | skills/webapp-testing:28 [unchecked]
- A work order run by a supervisor and workers names how the task is split and what happens when a worker fails | "values: [retry, reassign, fail_fast]" | commands/metadata.yaml:749 [ok]

## From T1-27-agent-kernel-mcp

- A fixed count of rounds is only a safety net | "This is a fallback, not the primary condition" | kernel/schema.yaml:1634 [ok]
- Stop reasons are a closed list with a priority order (interrupt, checkpoint, pending todos, invariant satisfied, converged, stuck, limit) | "| **Pending todos**" | commands/run.md:454 [ok]
- Work already committed to blocks any claim of done or converged | "If has_pending_todos() → CANNOT TERMINATE (regardless of gradient)" | commands/run.md:333 [ok]
- An agent pauses to ask a person when a wrong guess costs more than the pause | "Checkpoint when the **cost of guessing wrong** exceeds the **cost of pausing to ask**." | commands/run.md:493 [ok]
- Asking early is a different thing from being stuck (proactive, precise, resumable) | "Checkpoints prevent getting stuck by asking before thrashing." | commands/run.md:659 [ok]
- A person's answer at a checkpoint is written into the task's constraints and into the run's history | "Incorporate answer into Tuple Constraints" | commands/run.md:517 [ok]
- Work starts from the team's visible backlog and reports back to it, as one closed loop | "Linear (what to do) → Spec (how to know done) → Commands (how to think) → `/run` (execution) → Linear (completion)" | commands/run.md:60 [ok]
- The spec of a piece of work is its stop condition | "Spec becomes Invariant for termination" | commands/run.md:99 [ok]
- How a work item is closed depends on why the run stopped; only a satisfied invariant moves it to Done | "| **Converged (partial)**" | commands/run.md:221 [ok]
- In the backing tool "blocked" is not a state: it is Todo plus a comment giving the reason | "| `blocked`" | commands/task-manager.md:166 [unchecked]
- Supervisor and workers have a contract in four phases (planning, assignment, execution, synthesis); work units are grouped into waves | "Defines the contract between supervisor and workers." | kernel/schema.yaml:2538 [ok]
- Review effort is budgeted by size, and too large a change is sent back to be split | "| **> 500 lines**" | skills/code-review/SKILL.md:524 [ok]

## From T1-28-org-brain

- Whoever says a thing is needed may not be the one who settles it | "The claimant never discharges its own obligation, and a gate does not open while an obligation that blocks it is open." | GLOSSARY.md:99 [ok]
- Every step has the same outside and a described inside, on six dimensions | "a unit of agent work with a simple interface and an explicit inside" | AA/README.md:3 [unchecked]
- A step is split into what it asks and how it is run, so two ways of running can be compared | "Each graded step is split into **what** and **how**" | AA/subagent-execution.md:14 [ok]
- Work may be delivered twice, so each outside action is bracketed by checkpoints | "Record a `progress` checkpoint before and after every external action" | BUS:22 [unchecked]
- A role may give evidence only | "It never approves or blocks." | README.md:14 [unchecked]

## From T1-29-org-brain

- Two pieces of work stand in one of seven named relations; overlap and conflict are different | "Overlap is not conflict." | RS/README.md:68 [unchecked]
- Waiting and blocked are different statuses | "Stopped by something that needs action from outside the phase" | RS/README.md:162 [unchecked]
- Work that fits no phase is listed, with a recommendation, never dropped | "Work that fits no phase goes in `unmapped_work`, with a recommendation." | RS/AGENT-INSTRUCTIONS.md:35 [ok]
- The workflow's logic is kept apart from the interface that shows it | "Workflow logic, to keep the same in every interface:" | ST/iso-slack-state-transitions.md:8 [ok]
- A failure state names its recovery, or says there is none | "None (no retry offered)" | ST/iso-slack-state-transitions.md:311 [ok]
- Two workers running at once never share files | "never give two subagents that run at the same time the same files" | HI/karant-team.md:13 [ok]
- When a route names a helper that is absent, the agent does the work itself (opposite of F5's "file a gap") | "If the routing table names one you do not have, do that work yourself." | HI/karant-team.md:14 [ok]
- Requirements trace forward by id: scope item, requirement, component, issue, test case, acceptance row | "Every `### C-nnn` component in the architecture is the `Source` of at least one issue." | HS/draft-issues/SKILL.md:7 [ok]
- One agent plays two roles, and its first message tells it which | "You are the author when your first message comes from `run_web_design_spec_loop`" | HI/web-design-spec-lead.md:31 [ok]

## From T1-30-org-brain

- A gap has one of four classes by who can close it (evidence, default, person, later phase); "later" is barred for what defines the thing. | "Never use D for something that defines the product's behaviour, its scope, or its acceptance." | K/guidelines/srs-completeness.md:45 [ok]
- Every open question names the phase that needs it, and that gate cannot pass while it is open. | "Every open question records the phase that needs it." | K/decisions/CD-009.md:13 [ok]
- The unit of work is a writer, an independent verifier with a rubric, and a round cap; the gate decides whatever the scores. | "The scores are decision support" | K/decisions/CD-010.md:13 [ok]
- Each cycle ends with two questions that route to a requirements gap or a design gap. | "Each cycle should shrink the gap between the current prototype and the result described in the TOR." | K/sources/project-plan-template/2026-11-13/project-plan-template.md:68 [ok]
- The workflow, not the agent, owns the container of the work. | "It never chooses, opens, supersedes, or closes a pull request, even when a person asks it to in the thread." | K/decisions/CD-029.md:18 [ok]
- Phases are building blocks and a workflow definition is an ordered list of them, with no default. | "The definition owns the phase order." | K/decisions/CD-037.md:13 [ok]
- Nothing exists before the start act. | "Nothing exists before Start: no project, no repository, no agent run." | K/decisions/CD-043.md:21 [ok]
- A defect in approved work starts a new run. | "Such a defect does not reopen the approved build." | K/decisions/CD-030.md:15 [ok]
- A step can be run again safely. | "Each step finds what an earlier attempt did." | K/decisions/CD-036.md:24 [ok]

## From T1-31-org-brain

- A change counts only when a tool made it and the decider can see it; a block an agent only reports does not count | "A change to project state counts only when a tool makes it and the gate can see it." | knowledge/standards/STD-GOV-006.md:12 [ok]
- A question still open when the rounds run out is carried into the register, never dropped or answered by the agent | "A question left after the last round goes to the open-items register before the pull request opens." | knowledge/standards/STD-QUA-002.md:12 [ok]
- One unit of work is one commit, made in dependency order and only when the tests pass | "Each feature issue is one commit, built in dependency order" | knowledge/standards/STD-DEV-001.md:12 [ok]
- Stopping is not finishing, and a retry is a new run that names the run it follows | "Stopping is not finishing: only "verified", given by a judge other than the run itself, means the work is done." | GLOSSARY.md:193 (parent run :178) [ok]
- A goal is defined by the evidence that would show it done; finished work is not yet evidence | "Finished work is not evidence until someone checks that it shows what the goal needs." | GLOSSARY.md:269 (goal :259) [ok]
- The one who claims a thing is owed may not be the one who settles it | "The claimant never discharges its own obligation" | GLOSSARY.md:99 [ok]

## From T2-32-karant

- A request is made by an act that leaves a durable, findable trace; a request nobody can find later does not count as made | "A task nobody can find later was never really requested." | .github/workflows/recon.yml:26 [ok]
- Keep the work (a lasting, claimed item) apart from the worker (a session that dies), so work outlives the worker | "Gas City separates the work (beads) from the workers (sessions) so work survives session death." | docs/record/gascity-agent-model-recon-2026-0927.md:195 [ok]
- The thing coordinated is the claimed work item; the ledger knows the claimant only as a name and does not care what kind of thing it is | "the ledger coordinates via claimed issues, and the claimant's nature is out of scope for the ledger" | docs/record/gascity-agent-model-recon-2026-0927.md:80 [ok]
- A role is configuration (an agent entry plus a prompt), never a name in engine code, and that is checked | "If a line of Go references a specific role name, it's a bug." | docs/record/gascity-agent-model-recon-2026-0927.md:98 [ok]
- A workflow climbs a six-rung maturity ladder on recorded runs; only the rung that leaves its project needs a person | "A workflow earns a rung on recorded evidence, never on enthusiasm." | docs/outreach/cohort/session-plan.md:298 [ok]
- Two mirror questions find a workflow: what must never be automated (the gates) and what feels beneath your judgement (the machine stretches) | "Between an answer to 10 and an answer to 11, a workflow line draws itself." | docs/outreach/yuanta/discovery-questions.md:104 [ok]
- Refactoring moves are ordered by growing blast radius, with the moves whose failure cannot be seen last | "each move's blast radius is smaller than the next one's" | docs/record/factory-v2-map.md:205 [ok]
- Changes of shape and changes of behaviour never share a diff; what was noticed and not changed is written down for later | "Structural and behavioural never in one diff." | docs/record/factory-v2-map.md:227 [ok]

## From T2-33-karant

- An acceptance bar is lowered only for a verified reason. | "any relaxation of an acceptance criterion must name the verified reason it is unreachable" | docs/record/precondition-failures.jsonl:6 [ok]
- A new capability starts where only its own throwaway output can be hurt; some acts are on no ladder at all. | "a new capability should earn its rungs somewhere nobody is hurt when it is wrong" | docs/record/recon-computer-use-2026-0904.md:138 [ok]

## From T2-34-karant

- Tasks sort by two uncertainties (of the steps, of the acceptance test); agents fit where checking is cheaper than doing | "you don't just build the agent, you… build the agent that verifies the work of the agent." | docs/record/scouting-protocols-measurement-2026-0917.md:98 [ok]
- Each setup step is marked as needing a person or doable by an agent; a person lays the credential root once | "the one-time credential root … is human/console work; re-issuing a working token after that root exists is agent-automatable via API." | docs/record/recon-messaging-line-source-2026-0904.md:91 [ok]
- Skills the model invokes itself and procedures a person invokes are two kinds | "**Ability skills** (model self-invokes, leaks into every context) vs **procedure skills** (human invokes)" | docs/record/scouting-workflows-B-2026-0917.md:42 [ok]
- Between a spec and full output sits a design a person can skim: signatures only | "a human [can] quickly read and decide is this right or wrong," | docs/record/scouting-workflows-A-2026-0917.md:46 [ok]
- Review to a model's own score is refused; repeated review invents faults | "a model's subjective score is exactly what "a cast is a promise, not a check" warns against" | docs/record/scouting-workflows-A-2026-0917.md:140 [ok]
- A capability is climbed cheapest rung first, and a watch is armed with stated conditions | "rung 3 is unpriceable until rung 0 has been ALLOWED TO FAIL." | docs/record/scraping-toolbox-recon-2026-0915.md:31 [ok]

## From T2-35-karant

- Every dispatched task owes a before/after evidence artifact, stated in the brief | "Prove as a WORKER OBLIGATION." | docs/record/software-factory-recon-2026-0915.md:27 [ok]
- A question a machine could have answered that reaches the person is a defect even when the answer is fine | "a question above the line reaching the sponsor is an inner-loop leak — the defect even when the answer comes back fine" | docs/record/telegram-e2e-recon-2026-0915.md:66 [ok]

## From T2-36-ss-automation

- A destructive clean-up waits out a stated verification period after the replacement is in use. | "**Step 3.2: Delete old configs** (only after full verification)" | .claude/archive/2025-12-doppler-migration/2025-12-24-doppler-config-organization-for-multi-env.md:389 (one week :381) [ok]

## From T2-37-ss-automation

- The conditions for undoing a change are written before the change, and the undoing is itself documented | "## Rollback Triggers" ; "- Why rollback triggered" | .claude/checklists/lambda-deployment.md:310, :340 [unchecked]
- Before a change, everything it touches is listed as direct or cascading impact, each with a risk grade, and counted | "**Total affected components**: 7 components" ; "**Estimated blast radius**: Small" | .claude/impact/2026-01-02-generate-pdf-false-impact.md:295, :17 [unchecked]

## From T2-38-ss-automation

- For each kind of error it is declared whether work halts or goes on; missing input is marked in place and work continues, a broken structure halts | "HALT - do not skip sections" | .claude/skills/agency-copywriting/agents/website-copy.yaml:177 (continue case, "[NEEDS_DATA: field_name]": same file :168) [ok]
- Who does what, in what order, with which exceptions and escalations is settled before anything is automated | "Without architecture, automation just speeds up chaos." | .claude/skills/agency-copywriting/frameworks/landing-page-framework.md:193 [ok]
- Progress of long work is kept in the work data itself, so a restart skips what is done | "The spreadsheet IS the checkpoint." | .claude/skills/batch-processing-pipeline/SKILL.md:318 [ok]
- How a failure travels depends on the kind of unit: a step in a flow writes the error into shared state and returns; a utility raises | "Workflow nodes use state-based error propagation. Utility functions raise exceptions." | .claude/skills/code-review/DEFENSIVE.md:284 [ok]
- What was tested is exactly what is released: build once, promote the same thing | "What you test is what you deploy" | .claude/skills/deployment/SKILL.md:129 [ok]

## From T2-39-ss-automation

- A report states the request as given and, separately, how it was read | "**Interpreted as**: Remove the legacy `enable_aurora` flag" | .claude/skills/refacter/analysis-2025-12-30-enable-aurora-legacy-path.md:14 [ok]
- Work has four sizes (task, project, epic, initiative) fixed by duration and span, with rules to promote and demote | "Can it be done in one sitting? → Task" | .claude/skills/task-managing/SKILL.md:314 [ok]
- Priority labels are checked against an expected spread; too many at the top means the label has lost meaning | "If more than 20% of tasks are P1, priorities are inflated." | .claude/skills/task-managing/SKILL.md:168 [ok]
- A cycle is planned with slack, and finishing everything is a warning sign | "Completion rate" | .claude/skills/task-managing/SKILL.md:272 [ok]
- Links between work items are of four kinds (blocks, relates-to, duplicates, parent-of), at most three deep and never circular | "Avoid cycles**: A blocks B blocks A = deadlock" | .claude/skills/task-managing/SKILL.md:234 [ok]
- Every skill header declares its subject nouns, its relations, the slot it fills, and its own pass condition | "local_check: "Root cause identified AND hypothesis validated through ground truth (Layer 4 evidence) AND fix verified" | .claude/skills/research/SKILL.md:10 [ok]

## From T2-40-ss-automation

- The order of work is not written as a procedure; it falls out of what each tool needs as input | "Workflow emerges from prerequisites" | .claude/specifications/workflow/2025-12-27-thinking-tools-for-metacognitive-awareness.md:287 [ok]
- Each agent working in parallel gets its own working copy and its own notes; notes reach the others only when the work is merged | "When merged to dev, `.claude/` files come with the work" | .claude/specifications/workflow/2025-12-24-wt-spin-off-command-create-branch-and-worktree.md:439 [ok]
- A workflow plan gives each step a purpose, input, output, duration and error conditions, and a best, average and worst total | "**Expected duration**:" | .claude/specifications/workflow/2025-12-27-feedback-loop-documentation-with-metacognitive-awareness.md:336 [ok]

## From T2-41-ss-automation

- A feature's contract has three parts (what must hold, what was learned, how done is verified); compliance is stored apart from the contract | "Specs define the contract. State tracks compliance with the contract." | .claude/state/README.md:160 [ok]
- Requirements shared by many features are written once and referenced | "**DRY**: Define deployment invariants once, reference from all features" | .claude/specs/README.md:40 [ok]
- What must hold is stated at five levels, from configuration (4) up to the user's experience (0) | "| 0" | .claude/specs/README.md:96 [unchecked]
- A worker who finds the task itself is wrong needs a formal way to change it; without one there are three bad outcomes | "- Ignore and follow spec (bad)" "- Silently deviate (chaotic)" "- Get stuck (can't proceed)" | .claude/specs/flowstack-system/architectural-analysis.md:114 [ok]
- Deliberate until the task statement stops changing, then split and run in parallel; a blocked worker sends the work back to deliberation | "Gradient shows spec is stable (3+ iterations, no invariant changes)" | .claude/specs/flowstack-system/architectural-analysis.md:229 [ok]
- A limit on work in progress, checked when a task is started | "Check WIP limit (recommend max 2 in_progress)" | .claude/specifications/workflow/2026-01-17-file-based-task-manager-for-agent-kernel.md:132 [ok]
- Captured is not committed: an idea sits in "proposed" until someone decides to do it | "Idea captured, not committed" | .claude/specifications/workflow/2026-01-17-file-based-task-manager-for-agent-kernel.md:512 [ok]
- A postponement names its return: a date, a condition, or none | "**Condition-based**: `--until="after backtester launch"` (check when condition met)" | .claude/specifications/workflow/2026-01-17-file-based-task-manager-for-agent-kernel.md:216 [ok]
- A block is a record: reason, what is awaited, since when, when resolved | "waiting_for: "Architecture review meeting" | .claude/specifications/workflow/2026-01-17-file-based-task-manager-for-agent-kernel.md:184 [ok]

## From T2-42-ss-automation

- In a workflow of steps, each step owns named fields of the shared state and writes no others; a failing step writes its error into the state and returns, and later steps check for it first. | "Each node owns specific state fields and doesn't modify others." | docs/CODE_STYLE.md:182 [ok]
- Tests are grouped in tiers and each tier belongs to a moment (local, deploy gate, nightly, pre-deploy, release). | "| 1" | docs/CODEBASE_INVESTIGATION.md:279 [unchecked]

## From T2-43-ss-automation

- When one job starts the next directly, the second's failure is recorded as the first's | "If controller fails, scheduler shows as failed (mixed concerns)" | docs/deployment/AUTOMATED_PRECOMPUTE.md:329 [ok]

## From T2-44-ss-automation

- A chain of stages in which each pass is the next stage's entry and a failure stops everything downstream | "If any environment fails, downstream environments are NOT deployed" | docs/deployment/TELEGRAM_DEPLOYMENT_RUNBOOK.md:1071 [ok]
- Wait for the state you need by asking for it, never by guessing a duration | "Wait for update (CRITICAL - use waiter, not sleep)" | docs/deployment/WORKFLOW.md:62 [ok]
- Act on the predicted answer, reconcile with the authority's answer, undo on refusal | "On failure: rollback + show error" | docs/frontend/UI_PRINCIPLES.md:435 [ok]
- Before building, look for the instrument that already exists | "If you're fighting the framework → You're probably doing it wrong" | docs/frontend/UI_PRINCIPLES.md:1371 [ok]
- What protects is built before what produces | "**All P0 features implemented first** - Account protection is non-negotiable" | docs/linkedin/SESSION_SUMMARY.md:361 [ok]
- Exposure widens in stages (test account, stakeholders, small pilot, everyone) and the first items are watched closely | "Monitor first 10 messages closely" | docs/linkedin/MVP_PLAN.md:492 (stages :397-423) [ok]

## From T2-45-ss-automation

- A proposed change is written in one fixed form: current state, proposed change, expected impact (in tokens, quality, latency), steps, how it is tested, how it is rolled back, success criteria. | "#### Rollback Plan" ; "#### Success Criteria" | docs/prompting/IMPLEMENTATION_PLAN.md:13-82 [unchecked]
- The baseline is measured before a change, the same measures after, and old and new are run side by side. | "Generate 20 reports with current prompt" ; "Split tickers: 10 with old prompt, 10 with new prompt" | docs/prompting/IMPLEMENTATION_PLAN.md:547-567 [unchecked]
- A task list says, per task, where the task runs, chosen by its weight. | "Light tasks run locally via Agent SDK" ; "Heavy tasks hand off to cloud" | scripts/example_tasks.yaml:5, 9 [unchecked]
