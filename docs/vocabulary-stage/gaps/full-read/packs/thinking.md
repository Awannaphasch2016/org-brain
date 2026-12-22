# Source pack: Thinking

92 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- Decisions form a tree; all questions whose prerequisites are settled are asked in one round | "The **frontier** is every decision whose prerequisites are already settled" | sk/grilling/SKILL.md:8 [ok]
- Every viewpoint gets a written verdict, fired or quiet with a reason | "A viewpoint omitted is indistinguishable from a viewpoint considered" | sk/before-after/SKILL.md:172 [ok]
- Design a thing several radically different ways in parallel, then compare | "your first idea is unlikely to be the best" | sk/codebase-design/DESIGN-IT-TWICE.md:3 [ok]
- Build a fast pass/fail signal before forming any theory; rank several falsifiable hypotheses | "If you cannot state the prediction, the hypothesis is a vibe" | sk/diagnosing-bugs/SKILL.md:109 [ok]
- Three directions of fault inquiry: repeatable now (diagnose), already happened (why), not yet happened (scenario test) | "This skill is forward and hypothetical; that one is backward and evidential" | sk/scenario-test/SKILL.md:19 [ok]
- A clickable model of states lets a non-developer find faults in the idea | "those are the bugs in the _idea_, which is the whole point" | sk/prototype/LOGIC.md:54 [ok]
- Learning needs knowledge, skills and wisdom; quick recall differs from lasting retention | "Fluency can give the user an illusory sense of mastery, but storage strength is the real goal." | sk/teach/SKILL.md:41 [ok]
- Difficulty harms taking in knowledge and builds skill | "For acquiring knowledge, difficulty is the enemy." | sk/teach/SKILL.md:97 [ok]

## From T1-02-karant

- A model does not see the overall shape of its own document; a scanner must locate the fault and say where | "instructions that locate the tell, because the model cannot see it" | U/pipeline.md:215 [ok]
- Code owns the workflow; the model gives small typed judgments with probabilities that code combines | "Code owns the workflow; the model supplies programmable common sense where ordinary code needs semantic understanding." | S/typesafe-ai/SKILL.md:23 [ok]
- One narrow judgment per question; independent questions are asked together and cannot see each other | "They run in parallel and cannot see one another's answers." | S/typesafe-ai/SKILL.md:126 [ok]
- Prefer selecting among candidates found by code to generating text | "**Select instead of generate.** Find candidate values or source spans in code, use a judgment to select the intended one" | S/typesafe-ai/SKILL.md:70 [ok]
- A skill costs either permanent context (the model can call it) or the person's memory (only the person can); a router skill cures the second | "Zero context load, but it spends cognitive load — you are the index that must remember it exists." | S/writing-for-agents/SKILL-MECHANICS.md:10 [ok]
- Lessons are judged by whether the rate of mistakes falls | "Ruthlessly iterate on these lessons until the mistake rate drops." | /home/user/awannaphasch2016/karant/AGENT.md:19 [ok]

## From T1-03-karant

- An agent's behaviour is listed as must, should, tends to, can; each tendency cites the incident that proved it | "this list is curated from the record, not from introspection" | docs/agents/behavior-inventory.md:5 [ok]
- A decision engine that writes no prose cannot invent text but can still choose wrongly | "Form is not correctness." | docs/experiments/exp-006-jev-substitution.md:57 [ok]

## From T1-05-karant

- A comparison method: drop what is identical, test the rest for same behaviour and for what depends on it, add up what is left as cost | "sum the surviving contrast as **migration cost**" | DIFF:5 [ok]
- A long comparison is closed with one sentence for the person who decides | "**Verdict sentence for the sponsor:**" | DIFF:86 [ok]

## From T1-06-karant

- A named bias: looking for a fix near the last fix | "I search for solutions in the space nearest to a similar problem already solved, rather than re-typing the problem" | G:77 [ok]
- A proposal names the field that already has a theory of the problem | "A proposal naming no domain is a local-search result and should be marked as one" | G:78 [ok]
- A principle is active only in the mode it was formed in; a mechanism carries it across | "a mechanism IS a cross-mode trigger" | G:412 [ok]
- Framings are verified, not only artefacts, by an independent agent, on triggers | "find the instance the frame cannot absorb, name the dual it ignores, say which tradition would refuse it" | G:359 [ok]
- Why analogy misleads | "sameness fires in the pattern-match, difference only fires when explicitly hunted" | G:305 [ok]
- Before acting, score understanding and sort the doubt | "INTENT ambiguity (only the human holds the fact) -> ask instantly; SUBSTANCE ambiguity (a lookup can settle it) -> research first" | G:346 [ok]
- A worry is turned into a detector on a schedule | "solve the FEELING by finding its computable detector" | G:166 [ok]

## From T1-08-karant

- A table that classifies is not a detector, and the signals that would allow acting without a person are the ones that mean a person must look. | "Table-driven auto-checkpointing is a classification scheme, not a detector." | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:163 [ok]

## From T1-12-ss-automation

- The system improves by a named cycle, each step with its own command | "Practice → Observe → Abstract → Document → Practice" | .claude/AGENT-KERNEL.md:754 [ok]
- A loop stops when learning stops, not at a fixed count; four things are measured (knowledge, invariant, evidence, confidence) | "stops when convergence is reached, not when an arbitrary counter expires" | .claude/AGENT-KERNEL.md:507 [ok]
- Two rounds with no gain is its own state, "stuck", with its own response | "Recommendation: Reframe problem or seek user input" | .claude/AGENT-KERNEL.md:586 [ok]
- Ways of stopping are ranked: user interrupt, invariant satisfied, no more gain, stuck, safety cap | "**Max iterations**" | .claude/AGENT-KERNEL.md:574 [ok]
- Layers of a mind do not order each other about | "Layers don't \"command\"—they **enable**. Metacognition monitors, Cognition coordinates, Patterns emerge from Substrate." | .claude/CLAUDE.md:374 [ok]
- Categories named after a principle outlast categories named after a tool or a workflow | "Workflow-specific categories break when workflows change (/bug-hunt renamed → categories break)" | abs/architecture-2025-12-27-feedback-loop-taxonomy-metacognitive-principles.md:206 [ok]
- A mind can only change its approach on purpose if it can name the approach it is in | "Enables Claude to **name** what loop it's using (\"I'm in retrying loop\")" | abs/architecture-2025-12-27-feedback-loop-taxonomy-metacognitive-principles.md:526 [ok]
- How deep learning goes (single, double, triple loop) and what is changed (execution, start, path, framing) are two independent axes | "**Complementing** (orthogonal dimensions)" | abs/architecture-2025-12-27-feedback-loop-taxonomy-metacognitive-principles.md:323 [ok]
- A decision pattern has a fixed form: decision point, options, "choose X when", a default, trade-offs per option | "**Default**: B (Auto-resolve) - best UX, leverages existing infrastructure" | abs/decision-2026-01-02-ticker-symbol-resolution.md:208 [ok]

## From T1-13-ss-automation

- Every agent declares which slot of the thinking tuple it feeds, and with what effect (expand, define, plan, execute, verify) | "This agent feeds the Constraints slot of the Thinking Tuple by expanding what we know about the codebase." | agents/explorer.md:48 (agents/registry.yaml:33-35) [ok]
- Execution is watched by a named loop, and a deviation, not a timer, triggers a new plan | "**Decide**: Determine if replanning is needed" | agents/goal/goal-planner.md:42 [ok]
- Commands are called by a person; skills are found by the model; thinking about one's own thinking belongs with commands | "Skills = Auto-discovered knowledge (implicit)" | META:232 (:238, :521) [unchecked]
- A blindspot is not being stuck: it is progress on the wrong thing, found by counting rounds spent improving against rounds spent questioning the limit | "**Indicator**: 3 iterations optimizing code, 0 iterations questioning constraints" | META:292 (:167) [unchecked]

## From T1-14-ss-automation

- A decision pattern is a record with a decision point, options, a rule per option, and a default for the unclear case | "Selection Heuristic: Choose A when:" … "Default: {If unclear, choose this}" | abstract.md:434-446 [ok]
- The agent's own choices are captured as observations ("behavior" mode) and later abstracted into decision rules | "/observe \"Chose iterative approach over research\"   # Detects: behavior" | README.md:355; abstract.md:182-186 [ok]
- Widen before narrowing, with stated conditions for skipping the widening | "**Workflow**: Diverge → Converge" "**When to skip**: … Decision is easily reversible" | README.md:250, 236-240 [ok-elsewhere]
- Four depths of commitment to a design: explore options, quick sketch, thorough design, implementation-ready plan | "`/specify` = Quick sketch, lightweight, exploratory" "`/design` = Thorough, domain-aware, implementation-ready" | design.md:73-74; README.md:333 [ok]
- Three stances toward a thing: inspect what exists, think about it, create something new | "\"Design\" explicitly means creating something new, distinguishing from `/x-ray` (inspect existing) and `/analysis` (think about existing)" | design.md:38 [ok]
- Two separate questions after a failure: which rule was broken, and why it was not followed | "`/check-principles` identifies which principles violated" "Then `/reflect` analyzes why those principles weren't followed" | check-principles.md:1038-1039 [ok]
- Learning and doing need different material | "Use `/understand` to learn, `/context` to execute" | context.md:78 [ok]

## From T1-15-ss-automation

- Work stops when it stops teaching anything | "**Gradient-Based Termination**: Tasks continue until learning stops" | kernel.md:38 [ok]
- What "learning" is made of | "knowledge # New entities, relations, insights / invariant # Refinement of success criteria / evidence # Strengthening of evidence layers / confidence # Change in certainty" | metadata.yaml:841-845 [ok]
- Several explanations are generated before any is tested | "\"Multiple working hypotheses\" - generate several candidate explanations, then test to determine which is correct" | hypothesis.md:33 [ok]
- Each explanation lists its stated and unstated assumptions, and those are checked first | "**Pattern**: \"I assume X\" → \"How do I verify X?\" → Verify assumption first" | hypothesis.md:99 [ok]
- An explanation resting on fewer unchecked assumptions ranks higher | "**Assumption count** (fewer unverified assumptions = more reliable)" | hypothesis.md:109 [ok]
- Options are generated wide, then narrowed, as two named phases with two commands | "**Phase**: Divergent (explores ALL potential solutions) **Pairs with**: `/specify` (convergent phase)" | explore.md:36-37 [ok]

## From T1-16-ss-automation

- "Learning" is measured on four parts: new knowledge, a sharper success condition, stronger evidence, changed certainty; any one significant means continue | "If ANY gradient component = significant → CONTINUE" | commands/run.md:314-325 [ok]
- After a failed check there are three named responses: add steps, restart with what was learned, or report out | "action: \"Report failure with diagnostics\" | commands/step.md:126-139 [ok]
- Each step states the trade-off it makes and what must not happen, beside what must be true | "- {What must NOT happen}" | commands/step.md:244-246, 271-273 [ok]
- Looking at one's own conduct is a separate act from looking at the system | "`/reflect` is metacognitive (thinking about YOUR thinking), others are system-focused." | commands/reflect.md:65-72 [ok]
- The mark of being stuck | "When execution varies but outcomes don't, you're stuck." | commands/reflect.md:29 [ok]
- Assumptions are inventoried as stated and unstated, each unstated one with how it was found out | "What did I take for granted that might be wrong?" | commands/reflect.md:219-246 [ok]
- The paths not tried are written down with the reason, and attempts are counted by kind to see a local optimum | "High N, low M → Stuck in retrying loop (local optimum)" | commands/reflect.md:260-291 [ok]
- When every path fails, question the limit, the framing or the goal | "What if the CONSTRAINT itself is wrong?" | commands/reflect.md:305-315 [ok]

## From T1-17-ss-automation

- A method skill and a domain skill are combined for one task | "Generalized (HOW to think) + Domain-specific (WHAT to apply) = Complete solution" | diagrams/thinking-process-architecture.md:886 [ok]
- Progress is a direction, not a state: failure is a step away from the goal, and not reaching it is not failure | "Failure Redefined: \"Step taken moves away from goal\" | diagrams/thinking-process-architecture.md:1287 (:1292) [ok]
- Standing still is not a failure; it is the trigger to change the kind of response | "Zero gradient (stuck at 0.3) = no progress (trigger for escalation, not failure itself)" | diagrams/thinking-process-architecture.md:1290 [ok]
- A what-if is exploration and is never read as a forecast; it must trace second and third order effects | "Treat as prediction (it's exploration, not forecast)" (in the Don't list)" | commands/what-if.md:884 (:874) [unchecked]
- A decision is written as an ordered pipeline of rule sets, each step naming its input, output and rules | "Order of processing to arrive at final style recommendation" | domain_packs/brand_style_matching/deduction_rules.yaml:13 (:15-50) [ok]
- Rules are when/then, with graded adjustments, hard limits, weights across criteria and a stated confidence | "matching_priority: archetype_alignment: 40% / industry_fit: 30% / audience_fit: 30%" | domain_packs/brand_style_matching/deduction_rules.yaml:354-357 (:176-185, :365) [ok]

## From T1-18-ss-automation

- Blind-spot check in four parts: rule compliance, assumption inventory, paths not tried, local optimum. | "Blindspot: Never questioned the constraint itself" | evolution/2026-01-03-metacognition-reflect-enhancement.md:410 [ok]
- Count attempts by type (fixing the execution, questioning the constraint, trying another path); a lopsided ratio is the stuck signal. | "**Stuck signal threshold**: 3+ iterations same approach = likely local optimum" | evolution/2026-01-03-metacognition-reflect-enhancement.md:146 [ok]
- Hypotheses are ranked also by how many unverified assumptions they rest on; assumptions are checked before the hypothesis. | "Assumption count (fewer unverified assumptions = more reliable)" | evolution/2026-01-03-metacognition-phase2-phase3-complete.md:156 [ok]
- A pattern can come bottom-up from accumulated practice or top-down from a person's observation of the agent; the second is far faster. | "Process: Top-down (metacognitive observation → framework)" | evolution/2026-01-03-boundary-verification-framework.md:358 [ok]

## From T1-19-ss-automation

- Letting the model decide how important a decision is was rejected; a person or a table classifies | "Risk of AI misclassifying decision importance" | evolution/2026-01-04-principle-first-decision-workflow.md:561 [ok]
- The kind of request picks the first move, by a table | "Tuple Router (for any prompt, slash or plain)" | evolution/2026-01-18-proof-command-integration.md:73 [ok]
- Each option is played forward in time to find what would be regretted | "Identify potential regret scenarios" | evolution/2026-01-04-problem-statement-command.md:428 [ok]
- A change of a task's status says which kind of retry is under way; being blocked again and again means the task itself is wrongly framed | "Repeated blocks → Meta-loop (reframe the task)" | evolution/2026-01-17-task-manager-agent-kernel-integration.md:303 [ok]
- Each step ends by proposing the next step | "Commands suggest **next commands** based on output - scaffolds thinking process." | explorations/2025-12-25-architecture-best-practices-comparison.md:391 [ok]
- The order of work follows from what each tool needs as input | "Workflow emerges from tool design (self-documenting prerequisites)" | evolution/2026-01-04-principle-first-architecture-complete.md:346 [ok]
- Ways of thinking that hold anywhere are kept apart from knowledge of one field | "Separate universal thinking from domain knowledge." | explorations/2025-12-25-architecture-best-practices-comparison.md:373 [ok]
- A command reads its input and picks its own mode | "Reduce cognitive load - Claude infers intent from context." | explorations/2025-12-25-architecture-best-practices-comparison.md:346 [ok]

## From T1-20-ss-automation

- Known thinking errors are prevented by the order and shape of the steps, not by a separate "check for bias" step | "it **designs them out** through command sequencing" | 2025-12-27-bias-detection-and-constraint-checking-in-architecture.md:45 [ok]
- Each named bias has one named defence: anchoring (several alternatives first), confirmation (evidence against), availability (several instances), status quo (show the change) | "Prevents jumping to first solution" | 2025-12-27-bias-detection-and-constraint-checking-in-architecture.md:51 [ok]
- A pattern may be extracted only from two or more instances | "Requires 2+ instances (preferably 3+) to prevent generalizing from memorable single case" | 2025-12-27-bias-detection-and-constraint-checking-in-architecture.md:39 [ok]

## From T1-21-ss-automation

- Two concepts are compared through four fixed relations, so the answer is never "it depends" | "Eliminates \"it depends\" answers by applying 4 fundamental relationship types" | .claude/principles/meta-principles.md:45 [ok]
- A fifth outcome of comparing: the two conflict; and "peer" when neither contains the other | "reveals non-obvious interactions (complement, substitution, composition, conflict)" | what-if/2025-12-26-relationship-analysis-caching-vs-cdn.md:447 [ok]
- Widen before narrowing: one step finds all options, the next picks one | "/research prevents premature convergence by systematically exploring solution space before specifying details." | what-if/2025-12-24-research-command-diverge-before-specify-converge.md:794 [ok]
- A widening step must rank and recommend, and say what is not recommended | "NOT just a menu of options (decision paralysis)" | what-if/2025-12-24-research-command-diverge-before-specify-converge.md:682 [ok]
- When widening pays: new problem, costly to undo, several constraints, an unsure person; otherwise skip | "Use /research for high-stakes decisions, skip for obvious ones." | what-if/2025-12-24-research-command-diverge-before-specify-converge.md:451 [ok]
- Comparing known options reacts; finding unknown options is a different act | "Research discovers, what-if compares" | what-if/2025-12-24-research-command-diverge-before-specify-converge.md:759 [ok]
- Always compare three or more options in a scored table, to resist the first idea | "Always compare 3+ options with evaluation matrix - prevents anchoring on first idea" | what-if/2025-12-26-multi-way-comparison-redis-vs-dynamodb-vs-elasticache.md:276 [ok]
- How thinking recovers from failure is part of its structure, not a method beside it | "Loops define **how thinking flows** (structure), not **what to think about** (methodology)" | what-if/2025-12-27-loops-as-part-of-thinking-process-architecture.md:107 [ok]
- Every consolidation yields two layers side by side: what was understood, and the pattern that can be reused | "Tactical Layer: Understanding" / "Strategic Layer: Patterns Extracted" | what-if/2025-12-30-consolidate-always-abstracts-sidebyside.md:52, :58 [ok]
- The model decides first without one class of evidence, so that evidence cannot bias the decision; it is shown afterwards | "Avoids LLM being biased by backtesting results" | docs/BOT_REASONING_DESIGN.md:361 [ok]
- When the reading is unclear, the default is the action that does least | "Conservative default: If ambiguous, return HOLD (avoid risky suggestions)" | docs/BOT_REASONING_DESIGN.md:1233 [ok]
