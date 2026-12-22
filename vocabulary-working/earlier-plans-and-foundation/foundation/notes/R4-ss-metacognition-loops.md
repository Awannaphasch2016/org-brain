# R4 — SS Automation: sub-agents, metacognition, feedback loops (source recovery)

Read-only research. Repos: `/home/user/awannaphasch2016/ss-automation` (SS), `/home/user/awannaphasch2016/agent-kernel-mcp` (MCP).
Nothing was modified; no repository code was run (one short Python one-liner of mine counted fields in JSON state files).
Line numbers are from `cat -n`/`sed -n`; where I only saw a filtered range they are marked "~".

## 0. Headline findings

1. There are **two generations of design that are not wired together**.
   - Generation A (27 Dec 2025 → 4 Jan 2026): feedback-loop taxonomy + "thinking tools" (`/reflect`, `/observe`, `/trace`, `/hypothesis`, `/validate` …). Its vocabulary is *loop type, stuck signal, escalate*.
   - Generation B (≈20–31 Jan 2026): Thinking Tuple + `/step` + `/run` + gradient-based termination + sub-agents with `tuple_binding` + the MCP server. Its vocabulary is *slot, effect, gradient, converged*.
   - The words "retrying", "initial-sensitive", "meta-loop", "branching loop" occur **0 times** in `.claude/commands/run.md`, `.claude/commands/step.md`, `.claude/kernel/schema.yaml`, `.claude/AGENT-KERNEL.md`, `docs/guides/thinking-tuple-protocol.md` (grep -c). So `/run`'s "stuck" status never triggers the escalation ladder; it just stops and says "Consider reframing the problem or seeking user input" (schema.yaml ~l.1905).
2. "Gradient" means **two different things**. In the taxonomy it is *outcome diversity across attempts* ("Same output repeatedly? → Zero gradient (stuck) → Escalate", taxonomy l.444-446). In `/run` it is *change in tuple state between iterations* (four yes/no components) and zero means **stop**, not escalate.
3. Everything that judges progress is **self-report by the reasoning model**. The MCP code only ORs four booleans the caller passes in.
4. The four root sub-agents are the owner's; the sub-folders are imported claude-flow agents with `tuple_binding` retro-fitted in `registry.yaml`.
5. Evidence of real use exists (32 run-state files) but shows the tuple mostly used as a task header: `principles` filled in 3/32, `strategy` 3/32, `check` 8/32; statuses 19 converged, 11 left "running", 2 success, **0 stuck, 0 limit_reached**.

## 1. Feedback-loop taxonomy

Source: `docs/FEEDBACK_LOOP_TAXONOMY.md` (846 lines; lines 1-470 read verbatim, 470-846 read with blank lines stripped). It says it elaborates `.claude/diagrams/thinking-process-architecture.md` §11 (l.3), which is the "canonical source" (~l.830). Origin document: `.claude/abstractions/architecture-2025-12-27-feedback-loop-taxonomy-metacognitive-principles.md`.

| Loop | "What changes" | "What stays same" | When to use | Escalation trigger | Learning level given | Lines |
|---|---|---|---|---|---|---|
| 1 Retrying | "Execution (HOW you do it)" | "Strategy, assumptions, goals" | "First occurrence of failure, execution error" | "Same `/trace` output repeatedly (zero gradient)"; decision tree: "Same error after 3 attempts" | Single-loop "(Argyris & Schön, 1978)" | 78-141, 424 |
| 2 Initial-sensitive | "Assumptions, initial state (WHAT you believe)" | "Approach, method" | "Execution varies but outcome identical, assumptions might be wrong" | "`/validate` fails multiple hypotheses" | Double-loop "(question assumptions)" | 145-211 |
| 3 Branching | "Exploration path, direction (WHERE you look)" | "Problem definition" | "Multiple approaches needed, current path inadequate" | "`/impact` shows all paths inadequate" | Double-loop "(explore alternative paths)" | 215-286 |
| 4 Synchronize | "Knowledge alignment with reality" | "Goal" | "Drift detected (knowledge outdated), NOT failure-driven" | "Drift recurring despite `/consolidate`" | Single- or double-loop | 290-346 |
| 5 Meta-loop | "Loop type itself, perspective" | "Ultimate goal (solve problem)" | "Current loop type not making progress, stuck" | "`/reflect` reveals loop type ineffective" | "Triple-Loop (update learning process itself)" | 350-412 |

Ladder (l.29-34): "Try fix (Retrying Loop) → Still failing? → Question assumptions (Initial-Sensitive Loop) → Still failing? → Try different path (Branching Loop) → Still failing? → Update learning process (Meta-Loop)". Key principle (l.23): "Same execution → Same outcome = no progress. Different execution → Same outcome = wrong strategy." Mnemonic (l.448-451): HOW → retrying, WHAT → initial-sensitive, WHERE → branching.

Tool mapping (~l.786-796): `/reflect` = "Meta-loop trigger (all loops)"; `/trace` = retrying; `/hypothesis`, `/research` = initial-sensitive; `/compare`, `/impact` = branching; `/consolidate` = synchronize; `/validate`, `/observe` = all loops.

Examples given: Lambda N+1 query (retrying works, l.90-118); Lambda timeout tried 3 ways (retrying stuck, l.120-141); API 401, 'JWT' vs 'Bearer' header (initial-sensitive, l.157-190); slow API → async + WebSocket (branching, l.227-266); ECR docs drift (synchronize, l.302-325); full chain Lambda timeout → 60s → Step Functions (meta, l.362-405). Case studies ~l.517-730: IAM ARN typo, migration rollback, stale Aurora statistics, flaky test (reframed to "redesign test"), onboarding docs drift → automate.

**Source cited?** Yes. "Argyris & Schön (1978): *Organizational Learning: A Theory of Action Perspective*" (~l.804), plus Flavell (1979) and Wei et al. (2022). **Control theory is not cited in the taxonomy file**; it appears only in the origin abstraction: "Control Theory: Feedback loop types (error-correcting, goal-seeking)" and "Systems Theory: State modification in response to feedback" (abstraction l.500-503). Caution (my knowledge, not the repo's): triple-loop learning is not in Argyris & Schön 1978; it was added by later authors, so that attribution is loose. Only single/double-loop are borrowed; the five-way split is the owner's own. The abstraction file quotes him: "the hope is to make the type more 'stable' by 'generalizing' beyond 'workflow specific loop' to be more 'principle specific loop'" and "Maybe there is a benefit to adding meta-loop = change loop type … I think this is equivalent to 'perspective'."

**Is "initial-sensitive" defined as questioning assumptions and starting conditions?** Yes, in both layers: taxonomy l.149 "Assumptions, initial state (WHAT you believe)"; origin abstraction: "Principle: Failure → Change initial configuration → Retry … State being modified: Initial conditions/assumptions (WHAT)", with the owner's quote "Configuration doesn't necessarily need to imply config code particularly, it could imply 'configuration' of some 'state' which could be code, assumption, knowledge, etc." The name comes from sensitivity to initial configuration, generalised to beliefs.

**Does it decompose a premise into kinds of assumption?** **Absent** from the taxonomy. The only split anywhere is two-way, *explicit (stated) vs implicit (unstated)*, in `/hypothesis` Phase 3 "Surface Assumptions" (hypothesis.md ~l.70-95, with "Assumptions to verify FIRST") and `/reflect` Step 7 "Assumption Inventory" (reflect.md l.219-240, with "✅ Verified / ❌ Unverified"). No typology by content (facts about the world, about the goal, about the representation, about tools, about the evaluator).

**Internal inconsistencies worth knowing before unifying**
- Meta-loop does two different jobs: switching loop type (l.354) and reframing the problem ("Branching → Meta-Loop (Problem Reframing)", ~l.489-499). Branching says the problem definition stays fixed, so problem reframing has no loop of its own.
- Stage 2 of the main example escalates because "Assumption was right but fix didn't work" (l.382), which is not the stated trigger ("fails multiple hypotheses").
- Synchronize is on a different axis (drift, not failure; "Gradient: N/A", l.333) and is not on the ladder.
- Thresholds are conventions ("3 attempts", "3+ assumptions", "3+ paths"), counted by the reasoner.

## 2. The four sub-agents

Files: `.claude/agents/explorer.md` (60 lines), `verifier.md` (80), `worker.md` (102), `pipeline-stage.md` (104), `README.md` (130), `registry.yaml` (697, "Total agents: 39"; first 140 lines read). Created in commit `0a85d68` 2026-01-22 "Implement multi-agent parallel computing with custom subagents".

| Agent | Purpose | Claude Code type / max | tuple_binding | Input | Output schema | Aggregation |
|---|---|---|---|---|---|---|
| explorer | "Parallel exploration agent for codebase investigation" | Explore / 3 | slot Constraints, effect expand | free prompt | `findings[{location, description, relevance}]`, `summary` | "results merge via union" |
| verifier | "Verification agent for scatter-gather validation" | general-purpose / 4 | slot Check, effect verify | prompt naming a layer | `ValidationResult {layer, passed, delta, findings[], evidence[]}` (+ confidence in the example) | "overall_delta = sum(weight * layer_delta)"; "passed = overall_delta <= 0.03" with weights 0.1/0.3/0.2/0.4 |
| worker | "General worker agent for supervisor-worker orchestration" | general-purpose / 10 | slot all, effect execute | `WorkUnit` (id, type, task) | `WorkResult {work_unit_id, status completed/failed/blocked, output, errors, duration_ms}` | "Supervisor: Synthesize results"; "Supervisor decides: retry, reassign, or fail_fast" |
| pipeline-stage | "Stage executor for pipeline parallelism" | general-purpose / 10 | slot Strategy, effect execute_stage | `StageInput` | `StageOutput {stage_id, stage_name, agent_id, status, output{findings, artifacts, metadata}}` | barrier: wait for all in a stage, then next stage |

- **Tools allowed**: not declared in the four files. Only the Claude Code built-in type is named, so tools are whatever that type has.
- **Who aggregates**: the main session. `schema.yaml` (~l.2522-2560) gives `spawn_agent`, `spawn_pool`, `gather_results`, and `route_to_tuple` with logic "for result in results: slot = result.tuple_binding.slot; tuple[slot].append(result); apply_effect(…)". This is pseudo-code in YAML; I found no executable implementation. README constraints: "No agent nesting", "Communication: Files only — Write/read from .claude/state/".
- **Are they "defined by their effect on reasoning state"?** Only nominally. Each has a two-word frontmatter binding and one closing sentence (e.g. "This agent feeds the Constraints slot of the Thinking Tuple by expanding what we know about the codebase"). The body of each file defines the agent by **coordination pattern** (parallel explore, scatter-gather, supervisor-worker, pipeline). Worker's binding is `slot: all, effect: execute`, which constrains nothing. No file says what the agent must not change. The effect names (expand, verify, execute, execute_stage) are not defined in the files.
- The effect-on-state idea is carried furthest in the MCP `format_prompt` tool, which asks a sub-agent to return `tuple_updates: {constraints_discovered, invariant_progress, evidence_layer}` and `handoff` (orchestration.ts l.631-648). That is the nearest thing to a typed state delta.

**Sub-folders** `analysis, architecture, core, goal, sparc, specialized, testing` (plus `custom, data, development, devops, documentation, templates`): generic role agents (coder, planner, researcher, reviewer, tester; SPARC specification/pseudocode/architecture/refinement; goal-planner with GOAP; tdd-london-swarm; production-validator; template `sparc-coordinator`, `memory-coordinator`). They arrived in commit `0425ebf` 2026-01-26 "Add Agent Kernel + Claude-Flow integration foundation". Three files still contain the string "claude-flow". They are **imported from claude-flow**, not the owner's design; the owner's contribution there is `registry.yaml`, which attaches `principles`, `skills` and `tuple_binding` to each (e.g. coder → Strategy/execute, researcher → Constraints/expand, reviewer and tester → Check/verify, planner → Strategy/plan).

## 3. Thinking commands

`.claude/commands/` holds 68 entries. Lengths: reflect 670, observe 788, trace 821, hypothesis 587, validate 743, step 748, run 1284, evolve 1446, proof 779, invariant 865, reconcile 993, what-if 1226, check-principles 1091, consolidate 967. **`frame.md` does not exist**; "frame" is an internal mode in `metadata.yaml` l.915-945 (below). I read the first 60-95 lines of each plus targeted greps; step and run to line 260 plus their gradient/routing sections.

Every command carries the same frontmatter block ("Agent Kernel Protocol (Principle #29)"): `tuple_binding {slot, effect}`, `local_check`, `entities`, `relations`.

| Command | Object it acts on | Declared slot / effect | Produces | Must not change (stated?) | One op or bundle |
|---|---|---|---|---|---|
| /observe | observation (raw event) | Constraints / capture | timestamped record in `.claude/observations/`; modes execution, failure, behavior | **Stated**: capture "without interpretation"; "DO NOT modify observation file" (l.554) | one op, 3 modes |
| /trace | causal link | Constraints / causal | causal chain with evidence and confidence per link; backward or forward | not stated | bundle: also "Phase 4: Detect Principle Violations (NEW)" |
| /hypothesis | hypothesis (candidate explanation) and its assumptions | Constraints / generative | 3-5 hypotheses with mechanism, predictions, evidence needed, likelihood; explicit/implicit assumptions | not stated; prerequisite "Requires `/observe` output" | mostly one op (generate), plus assumption surfacing |
| /validate | claim | Check / verify_empirical | validation report with evidence layers; types code, performance, config, behavior, hypothesis | "DO NOT proceed with assumption" if false (l.339) | one op, 5 types |
| /proof | claim (theorem) from axioms | Check / verify_deductive | proof steps "with QED"; optional file in `.claude/proofs/` | not stated | one op |
| /what-if | strategy / alternative (also relations between concepts) | Strategy / compare | comparison matrix with recommendation | not stated | bundle of 3 modes (binary, multi-way, relationship) |
| /invariant | goal / success criteria | Check / scan | invariants by level 4→0, checklist, delta (violation count) | **Stated** (l.47-53): Constraints "NONE: Does not modify known state", Principles "NONE", Invariant "POPULATE", Check "EVALUATE" | one op; note the binding says Check but it writes the Invariant slot |
| /reconcile | violation (gap between state and invariant) | Check / fix | fix actions until "Delta converged to 0" | **Stated** (l.46-52): Invariant "NONE: Uses invariants from prior `/invariant`", Principles "NONE", Constraints "UPDATE" | one op that also acts on the world |
| /consolidate | knowledge (scattered findings) | Constraints / convergent | synthesis file in `.claude/consolidate/`; tactical + strategic layers | not stated | bundle: Gather → Understand → Consolidate → Communicate |
| /reflect | the process itself (own actions, reasoning, assumptions) | Check / metacognitive | pattern, effectiveness, stuck signal, "Current loop type", meta-loop trigger, blindspots, assumption inventory | not stated | bundle: 7 steps incl. principle compliance, assumption inventory, alternative-path check |
| /check-principles | conduct vs principles | Check / audit | compliance report, violations CRITICAL→LOW | not stated | one op (audit) |
| /evolve | principles/skills vs practice (the system's own rules) | Check / metacognitive | drift report and proposed updates; `--fix` mode | not stated | bundle (observe → validate → propose_updates) |
| /step | whole tuple | All / orchestrate | one instantiated tuple with Check result PASS / PARTIAL / FAIL | n/a ("full tuple control") | orchestrator |
| /run | sequence of tuples | All / loop | RuntimeState with `gradient_history`, termination reason | n/a | loop |
| frame (internal) | representation / situation frame | Constraints expand, Principles expand, Strategy inform | "detected_frames", "activated_aspects", "enriched_tuple"; "Always first in /step" | not stated | one op |

Observations:
- The explicit "Tuple Effects" table (with NONE / POPULATE / UPDATE / EVALUATE per slot) exists only in `/invariant`, `/reconcile`, `/step` among the files I read. The Generation-A commands got only the two-word binding added later.
- The slot assignment is coarse: observation, causal link, hypothesis and synthesis all land in "Constraints". A hypothesis is not known state, yet it is appended to the same list as observations. `/invariant` is bound to Check but populates Invariant. Effects are an open vocabulary (capture, causal, generative, convergent, verify_empirical, verify_deductive, scan, fix, audit, metacognitive, compare, orchestrate, loop, expand, execute…) with no shared definition I found in the files read.
- There are two schemas of the tuple: 6 components in `/step` and the guide (Constraints, Invariant, Principles, **Process**, **Actions**, Check; step.md ~l.160-196) and 5 in AGENT-KERNEL.md l.454-468 and the MCP (`Strategy` replaces Process + Actions). `/step` Process modes: "diverge | converge | decompose | compare | reframe | escape".

## 4. Gradient-based termination

Definition (AGENT-KERNEL.md ~l.503-533; run.md l.299-326; schema.yaml `GradientProtocol` ~l.1795-1930):
- "gradient = Δ(TupleState_n, TupleState_n-1)"; "The gradient measures 'change in knowledge/understanding' between iterations."
- Schema: "This is analogous to gradient descent: stop when steps become small. But here, Claude evaluates significance through natural language reasoning." and "This is a natural language evaluation, not numeric computation."

| Component | Measures | Significant if | Schema weight |
|---|---|---|---|
| Knowledge | "New entities, relations, insights" | "At least 1 new insight" | 0.3 |
| Invariant | "Refinement of success criteria" | "More precise or testable" | 0.2 |
| Evidence | "Strengthening of evidence layers" | "Moved up 1+ evidence layer" | 0.3 |
| Confidence | "Change in certainty" | "Uncertainty meaningfully reduced" | 0.2 |

Rule: "If ALL gradient components = insignificant → TERMINATE / If ANY gradient component = significant → CONTINUE".

**Numeric?** No. The weights (0.3/0.2/0.3/0.2) exist in schema.yaml but are never used: `grep weight run.md` returns nothing, and the code ignores them. It is four yes/no judgements combined with OR.

**Who evaluates?** The same model doing the reasoning, using the prompt template in schema.yaml ("→ Significant: YES / NO … **Reasoning**: {explain_judgment}").

Stop states and priority (run.md l.446-460):
- interrupted (0, user), awaiting_input (0.25, user checkpoint), blocked (0.5, "Pending todos … cannot terminate"), success (1, "Check slot = PASS with Layer 3+"), converged (2, "All components = NO"), stuck (2, "2+ consecutive insignificant"), limit_reached (3, "iteration >= 20").
- AGENT-KERNEL.md lists only interrupt, success, converged, stuck (and max iterations); the todo gate and checkpoints are later additions in run.md.

**Code**: `agent-kernel-mcp/src/tools/orchestration.ts` l.376-482, `evaluateGradient(claudeDir, tupleId, knowledge, invariant, evidence, confidence, action?, notes?)`:
```
const overall = knowledge || invariant || evidence || confidence ? "significant" : "insignificant";   // l.395-396
```
- One insignificant → "TERMINATE - Gradient insignificant. Task appears converged." status `converged` (l.427-428).
- Last two both insignificant → status `stuck` (l.418-425). Because the first insignificant already says TERMINATE, **`stuck` is reachable only if the caller ignores the first recommendation**. "Converged" and "stuck" are therefore the same signal distinguished only by repetition; the code cannot tell "done" from "not getting anywhere".
- `success` if any string in the check slot contains "PASS" (l.443-448). No check of evidence layer ("Layer 3+" is not enforced). A check entry such as "did not PASS" would also match.
- `limit_reached` at iteration ≥ 20 (l.452-455), evaluated last so it overrides.
- Not implemented in code: todo gate, user checkpoints, interrupted/awaiting_input/blocked statuses, weights, any comparison of tuple states. The server never computes a delta; it records the caller's four booleans.

## 5. /step and /run

`/step` (step.md, 748 lines): "Instantiate a Thinking Tuple - the atomic unit of disciplined reasoning". Flow: state Constraints → state Invariant → select Principles → select Process mode → Actions → Check. Check result mapping (~l.108-112): "PASS … can claim 'done'"; "PARTIAL … spin new tuple with updated constraints"; "FAIL … change Strategy, try different approach". Recovery (~l.126-138): extend_strategy / spin_new_tuple ("Assumptions invalidated") / escape_hatch ("Stuck, need human input"). Claimed benefit: "Error ∝ (undetected_drift × steps_between_checks) # Bounded by check frequency".

How the next command is chosen:
1. Keyword intent routing (step.md ~l.606-620; metadata.yaml `step_routing` l.734+): "implement/build/create/add/fix" → `[/step]`; "what are options/explore" → `/explore`; "verify/check if" → `/validate`; "prove/must be true" → `/proof`; "how does/explain" → `/understand`; "vs/compare" → `/what-if`; "why did/root cause" → `/trace`; "analyze thoroughly" → `/analysis`.
2. Composite expansion (~l.640-648): `/analysis` = explore → what-if → validate → consolidate; `/bug-hunt` = observe → trace → hypothesis → validate; `/evolve` = observe → validate → propose_updates.
3. Aliases (~l.654-660): `/compare`→`/what-if`, `/research`→`/explore` (thorough), `/impact`→`/trace` (forward), `/summary`→`/consolidate`.
4. Domain binding (`/animate`, `/architect`, `/sameness`…), and "Output modes" (`/journal`, `/report`) that "produce artifacts but don't modify Tuple state".
5. Process-mode transition diagram (~l.357-367): diverge → converge → decompose → compare → reframe → escape → diverge.

In code, `routeCommand` (orchestration.ts l.197-370) is 15 regex rules tried in order, first match wins, default `explore`. It is a classifier of the **intent text**, not of the tuple: the tuple only adds an advisory note (constraints empty, invariant empty, check has PASS; l.334-350). Order effects are real, e.g. `/explor|search|find|…/` is tested first, and `/reflect|meta|stuck|pattern|approach/` comes after `/reconcil|fix|…/`.

`/run` (run.md, 1284 lines): "Execute `/step` in a loop with gradient-based termination—the thinking engine that runs until Claude stops learning". Loop (l.372-391): execute `/step` → evaluate gradient → check termination → `iteration++`. Seeding: free text, a Linear issue ("Linear issue fields map to Thinking Tuple Constraints"; spec in `.claude/specs/{slug}/` "becomes Invariant for termination"), or `/run next`. Adaptive routing table (l.185-196): don't understand → `/understand`; need options → `/explore`; compare → `/what-if`; break down → `/decompose`; validate → `/validate`; verify invariants → `/invariant`. Checkpoint taxonomy (~l.663-900) ending in a "Terminal" checkpoint = gradient evaluation.

So next-command choice is: keyword match on intent, else the model's own judgement of "what is needed". Nothing selects a command from the *type of deficit in the state* (e.g. "no falsified hypothesis yet → generate", "same trace thrice → reflect").

## 6. The implicit model of a "problem"

S = stated in source; I = my inference; blank = not addressed. C = changes it, F = holds it fixed, R = reads/evaluates only.

| Part of the situation | Retrying | Initial-sensitive | Branching | Synchronize | Meta-loop | /observe | /trace | /hypothesis | /validate, /proof | /what-if | /invariant | /reconcile | /reflect | /step | /run |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Goal | F (S) | F (I) | F (I) | F (S) | F (S "ultimate goal") | | | | | | R (I) | F (I) | R (I) | C (S, restates) | F, seeded (S) |
| Problem representation / framing | F (I) | F (I) | F (S "Problem definition") | | C (S, "reframe") | | | | | | | | C proposes (S) | C via reframe mode / frame (S) | |
| Premises / assumptions | F (S) | C (S) | F (I) | | | | | C surfaces (S) | R tests (S) | R (S, "validate assumptions about constraints") | | | R inventories (S) | C on FAIL "Assumptions invalidated" (S) | |
| Knowledge / observed facts (Constraints) | grows (I) | grows (I) | grows (I) | C (S) | | C append-only (S) | C (S) | C (S, by binding) | C (I) | | F (S "NONE") | C (S "UPDATE") | | C (S) | C (S) |
| Constraints in the ordinary sense (limits, safety) | | | | | | | | | | | C populates as invariants (I) | F (I) | | C (S) | |
| Strategy / approach | F (S) | F (S "Approach, method") | C (S) | F or C (S, "or Double-Loop (update strategy)") | C (S, loop type) | | | | | C ranks (S) | informs (S) | | R assesses (S) | C (S "ORCHESTRATE") | |
| Execution (actions on the world) | C (S) | | | | | | | | | | | C (S, fixes) | | C (S) | C (S) |
| Evaluation criteria (Invariant) | F (I) | F (I) | F (I) | | | | | | F (I) | | C (S "POPULATE") | F (S "NONE") | | C (S) | C allowed; counted as progress (S, "Invariant gradient") |
| Evidence / check status | R | R | R | R | R | | | | C (S) | | C (S "EVALUATE") | C (S) | | C (S) | R (S) |
| Stopping rule | fixed "3 attempts" (S) | "multiple hypotheses fail" (S) | "all paths inadequate" (S) | "drift recurring" (S) | | | | | | | | "delta = 0" (S) | R detects stuck (S) | Check PASS/PARTIAL/FAIL (S) | F: gradient + limits (S) |
| Principles | | | | | | | R (S, violation check) | | | | F (S "NONE") | F (S "NONE") | R (S) | C selects (S) | |

Parts **nobody is allowed to change, or that have no owner**: the stopping rule itself (no loop or command revises the gradient rule or the "3 attempts" thresholds); the evaluator (always the reasoner); resources/budget (only "max_iterations: 20"). Parts with **no first-class representation**: assumptions (they live inside hypothesis and reflect prose, not in a tuple slot), the current loop type (appears only in `/reflect`'s output template "Current loop type: [Retrying | Initial-Sensitive | Branching | Synchronize]", reflect.md l.365), and the problem framing (only as a `/step` process mode).

A notable hazard that is stated, not inferred: refining the Invariant counts as progress ("Invariant gradient … More precise or testable"), and `/step` has "FULL" control of the Invariant. So the loop may move its own goalposts and score that as learning.

## 7. Evidence of use

- **Run state**: `ss-automation/.claude/.claude/state/runs/` (note the doubled `.claude` — the MCP's `saveTuple` joins `claudeDir + ".claude/state/runs"` and was evidently started with `claudeDir` = the `.claude` folder). 32 JSON files, all tracked in git, timestamps 29-31 Jan 2026. Status: 19 `converged`, 11 `running` (abandoned mid-run), 2 `success`, 0 `stuck`, 0 `limit_reached`. Iterations 0-8, median 2. `principles` non-empty in 3, `strategy` in 3, `check` in 8.
  - `run-1769675037941-mf6ceu.json`: task "Test agent-kernel MCP and blackboard MCP in claude-code-playground…"; three entries: all-true, all-true, all-false with note "All invariants satisfied. … No further testing needed." Status `converged` although the note says the invariant was met — check slot empty, so the code could not say `success`.
  - `run-1769751860296-enm384.json`: task "Reflect on why I failed to identify and report the CSS/styling problem…"; iteration 0 all-true (action "reflect"), iteration 1 all-false (action "complete", "Reflection complete.").
  - Pattern across files: booleans are almost always all-true or all-false; the final all-false entry is used as a way to say "I'm finished". `action` is free text (25 distinct values in 32 files, e.g. "verify", "complete", "Thought out loud about Aspect layering on Tier-N").
- **`.claude/state/`**: only `README.md`, which describes `convergence/`, `checkpoints/`, `history/` directories that do not exist.
- **`.claude/journals/`**: README + 5 entries (4 architecture, 1 meta), e.g. `architecture/2026-01-20-eleven-primitive-ontology-for-agent-kernel.md`, `meta/2026-01-21-evolve-should-journal-adr-worthy-findings.md`. Journals are decision logs ("Context → Options → Decision → Consequences"), "Graduation path: Significant decisions → ADR".
- **`.claude/reflections/`**: one file, `2026-01-04-pdf-workflow-step-functions-debugging.md`: a real session from another project (Aurora, Thai-font PDFs, Step Functions `"Payload": {}` bug). It is a clean instance of the taxonomy: attempts #1-#3 identical "No reports found", then an assumption found false. It does not, in the 60 lines I read, name a loop type.
- **`.claude/observations/`, `.claude/validations/`**: 43 files together (not opened).
- **Metacognition documents**: `.claude/analyses/2026-01-03-metacognition-skill-analysis.md` (651 lines) asks "Should we add a 'thinking skills' or 'metacognition skill'…?" and answers "**NO - But enhance existing metacognitive commands instead**" ("Don't create separate metacognition skill (wrong abstraction level)"). `.claude/evolution/2026-01-03-metacognition-reflect-enhancement.md` (486 lines) records "Step 7: Blindspot Detection" added to `/reflect`; `…-phase2-phase3-complete.md` (637 lines) not read.
- **Git history**: SS repo has 100 commits, 2026-01-21 → 2026-02-12. The taxonomy and most commands have **one** commit (bulk import 2026-01-22, `c88b05e`), so their real history (Dec 2025 – Jan 2026, in an earlier project with Lambda/Aurora examples) is not in this repo. `run.md` has 3 commits (21-31 Jan). MCP repo: 4 commits, 27-29 Jan 2026 (v2.0.0 → v2.1.0).
- **Skills**: `research/SKILL.md` l.84-99 "Loop Pattern: Meta-Loop → Initial-Sensitive … Research skill naturally fits initial-sensitive loop"; `testing-workflow/SKILL.md` l.85-98 "Loop Pattern: Synchronize Loop (Test-Code Alignment)". Each skill is tagged with the one loop type it fits; nothing more.

## 8. agent-kernel-mcp

`package.json`: `@agent-kernel/mcp` 2.1.0; deps `@modelcontextprotocol/sdk ^0.5.0`, `yaml`; scripts build/bundle/start/dev. **No test script, no test files, no test framework.** `repository.url` points at `github.com/anthropics/agent-kernel-mcp` while the README clones from the owner's account. Source: `src/index.ts` (510 lines; tool names read, handler bodies not), `src/tools/orchestration.ts` (700, read in full), `principles.ts` 114, `commands.ts` 66, `dslp.ts` 62, `skills.ts` 26, `agents.ts` 21, `claude-md.ts` 21, `utils/` 58 (sizes only for these).

16 tools. Retrieval (10): `get_principle`, `list_principles`, `search_principles`, `get_command`, `list_commands`, `load_skill`, `get_dslp_pattern`, `list_dslp_domains`, `get_agent`, `get_claude_md` — file readers over project `.claude/` first, bundled `assets/` second. Orchestration (6):

| Tool | Takes | Returns |
|---|---|---|
| `tuple_init` | task, constraints?, invariant? | id `run-<ms>-<rand>`, status running, iteration 0 |
| `tuple_get` | id | full `TupleState` |
| `tuple_update` | id, slot ∈ {constraints, invariant, principles, strategy, check}, action ∈ {append, replace, clear}, content | new slot value |
| `route_command` | intent, tupleId? | primitive, slot, mode, description, local_check, execution_hints, rationale |
| `evaluate_gradient` | tupleId, 4 booleans, action?, notes? | gradient entry, recommendation, status, counts |
| `format_prompt` | agentType, task, tupleId?, additionalPrinciples? | prompt with role, principles (first 500 chars each), tuple context, YAML output format |

State: in-memory `Map` plus one JSON file per run in `<claudeDir>/.claude/state/runs/`; write errors are swallowed ("Silently fail on persistence - in-memory is primary", l.684-686). Slots are `string[]`; any slot can be replaced or cleared by any caller at any time; no typing of entries, no provenance, no history of slot changes (only `gradient_history`). `routeCommand` and `formatPrompt` read the tuple from memory only, not from disk.

## 9. Independent interpretation

**One abstraction or several tools?** The *intent* is one abstraction and it is a good one: a structured reasoning state, operations declared by which part they touch, a rule for when to stop, and a rule for when to change the kind of operation. The *artefacts* are three partly overlapping systems sharing vocabulary:
1. an escalation policy over "what to vary next" (loop taxonomy),
2. a set of long prompt documents, each a multi-phase procedure (commands), with a two-word state annotation added afterwards,
3. a small state store with a self-reported stop flag (tuple + gradient + MCP).
They were not unified in the source; the unification is the owner's present hypothesis, and it is a reasonable reading of where the work was heading (Principle #29 frontmatter is exactly an attempt to type every command by slot and effect).

**Strongest ideas (worth keeping as primitives)**
- The taxonomy's core definition: **a loop type is identified by what it varies and what it holds fixed**, and escalation means releasing the next fixed thing (execution → assumptions → approach → framing). That is precisely a typed operation on a problem state, and it is the piece closest to the owner's suspicion.
- `/invariant` and `/reconcile`'s per-slot effect tables with explicit **NONE** — the only place where "must not change" is written down. This is the pattern to generalise.
- `/observe`'s rule of capture without interpretation, "so that future selves, agents, or evaluators can disagree safely" — a clean separation of observation from inference.
- Progressive evidence layers (surface → content → observability → ground truth) as an ordinal scale; it is the only component of the gradient with a checkable definition ("Moved up 1+ layer").
- `format_prompt`'s `tuple_updates` return block: a sub-agent result expressed as a state delta.

**Where the design lets the reasoner judge its own progress**
- All four gradient components are yes/no self-reports; the code ORs them. Observed use is all-true / all-false.
- "Converged" versus "stuck" is the same signal; the system cannot distinguish finished from exhausted. In 32 real runs it never once reported stuck.
- `success` = the string "PASS" written by the reasoner into the check slot.
- Refining the invariant counts as progress, and the same actor may rewrite the invariant.
- Loop-stuck detection ("same `/trace` output 3×") is counted by the reasoner inside `/reflect`; nothing records attempts and compares them.
- Routing is keyword matching on the request, so the choice of operation depends on wording, not on state.

**What would have to be true for the unification to hold (not present today)**
- Assumptions, hypotheses, strategy alternatives and the current loop type need to be first-class state, separate from observed facts; today they are all strings in "Constraints".
- Each operation needs a declared read set, write set and forbidden set (only two commands have this).
- The stop rule and the escalate rule need to be one mechanism: "no change in X while varying Y" should select the next thing to vary, and stop only when nothing is left to vary or the invariant is met with external evidence.
- Progress has to be computable from the state by someone other than the actor (count of hypotheses eliminated, evidence layer reached, invariant items verified), not asserted.
- Synchronize is a different kind of loop (maintenance against drift), and meta-loop conflates "switch loop" with "reframe problem"; forcing all five into one ladder would be a false unification.

## 10. Not read

- `docs/FEEDBACK_LOOP_TAXONOMY.md` l.470-846 only with blank lines stripped and long lines cut at 220 chars (content complete, formatting not).
- Command files beyond roughly the first 60-95 lines (evolve, proof, invariant, reconcile, what-if, check-principles, consolidate, observe, trace, hypothesis, validate) apart from targeted greps; `/step` l.260-340 and l.700-748; `/run` l.460-1284 apart from grep hits (checkpoint taxonomy seen only as headings).
- `docs/guides/thinking-tuple-protocol.md`: headings only (628 lines).
- `.claude/diagrams/thinking-process-architecture.md` §11: grep hits only.
- `.claude/kernel/schema.yaml`: only ~l.1795-1930 and ~l.2522-2620 (filtered); `AgentRuntime` components not read. `principles.yaml`, `executors.yaml`, `frames.yaml`, `aspects.yaml` not read.
- `registry.yaml` beyond l.140; the entries for the four root agents not read in full.
- `.claude/patterns/*.md` (the four parallel patterns) not read.
- Metacognition analysis beyond l.70; reflect-enhancement beyond l.50; phase2-phase3 file not read; the three 2025-12-27 specifications not read; `.claude/what-if/2025-12-27-loops-as-part-of-thinking-process-architecture.md` not read. The file `…thinking-tools-instead-of-gradient-measurement.md` that the taxonomy cites **is not present** in `.claude/what-if/`.
- 30 of the 32 run-state files only via aggregate counts; observations/validations not opened; 4 of 5 journals not opened; the reflection beyond l.60.
- MCP: `index.ts` handler bodies, the six small tool files, `utils/`, `bin/`, `scripts/`, `assets/`, `resources/` contents.
- No code was executed, so behaviour of the MCP is from reading source, not from a run.
