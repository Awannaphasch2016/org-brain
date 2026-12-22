# R1 — SS Automation: ontology and kernel (source recovery)

Repository read: `/home/user/awannaphasch2016/ss-automation` (kernel work dated 20 Jan – 1 Feb 2026), plus `/home/user/awannaphasch2016/agent-kernel-mcp` (27–29 Jan 2026). Read-only; no repository code run. Paths below are relative to `ss-automation` unless prefixed.

## 0. What I read, and what I did not

Read in full: `docs/adr/011-eleven-primitive-ontology.md` (239 lines); `docs/adr/012-semantic-inheritance-framework.md` (203); `.claude/AGENT-KERNEL.md` (784); `.claude/kernel/axioms.yaml` (299); `.claude/principles/meta-principles.md` (221); `.claude/kernel/schema.yaml` lines 1–1000, 1225–1460, 1795–1860, 1905–2260, 2340–2445; `.claude/CLAUDE.md` (principles #25–#35).

Read in part: `docs/guides/thinking-tuple-protocol.md` (lines 1–330 plus the heading outline to 628); `.claude/kernel/glossary.yaml` (entries State, Thinking_Tuple, Invariant, the eleven primitives; rest by heading only); `.claude/kernel/principles.yaml` (first 60 lines); `agent-kernel-mcp/src/tools/orchestration.ts` (by grep of its structure, not line by line); `scripts/hooks/stop.sh`; one run-state file in full and all 32 summarised by script.

NOT read: `schema.yaml` lines 1000–1225 (Slot remainder, MergeStrategy, TemplateInstance, TemplateRegistry), 1455–1795 (domain registry, investigative processes, examples, protocol operations), 1860–1905, 2260–2340 (ExecutorSpec), 2445–3008 (AgentPool, AggregationStrategy, AgentRuntime, SupervisorWorkerProtocol, PipelineProtocol, persistence); `aspects.yaml`, `frames.yaml`, `executors.yaml`, `abstraction-levels.yaml` (grep only); `.claude/diagrams/thinking-process-architecture.md` (exists, three versions, not opened); `.claude/journals/architecture/2026-01-20-eleven-primitive-ontology-for-agent-kernel.md` and `2026-01-21-semantic-inheritance-...md` (exist, not opened — likely the best source for the author's reasoning and doubts); `.claude/evolution/2026-01-20-all.md` (grep only); `.claude/templates/registry.yaml`; `.claude/commands/*.md` and `metadata.yaml`; ADRs 001–010 (titles only: none concerns ontology or kernel; 001 "semantic layer" is a report-generation data architecture from Dec 2024, unrelated). `docs/SEMANTIC_LAYER_ARCHITECTURE.md` and `docs/TYPE_SYSTEM_INTEGRATION.md` checked by header: both are about the application (report generation; API/database type boundaries), not the agent ontology. Not relevant.

---

## 1. The eleven primitives

### 1.1 Definitions and fields (schema.yaml)

| Primitive | Lines | Definition (verbatim) | Fields |
|---|---|---|---|
| Entity | 69–87 | "A thing that exists in a domain" | type (req), subtypes, cardinality, description |
| Relation | 92–110 | "A relationship between entities" | type (req), from (req), to (req), cardinality |
| Property | 115–133 | "A characteristic or attribute of an entity" | name (req), domain (req; "null = domain-agnostic, Domain = domain-specific"), value, value_type |
| Constraint | 187–224 | "A condition that must hold. Unifies all constraint-like concepts: preconditions, postconditions, invariants, cardinality limits, temporal bounds." | name, type ∈ {precondition, postcondition, invariant, cardinality, temporal, access}, expression ("natural language or formal"), scope, violation_severity, verification_method |
| State | 229–258 | "A discrete configuration of an entity or system at a point in time. States enable state machine reasoning with valid transitions." | name, description, invariants: Constraint[], valid_transitions: State[], entry_actions: Action[], exit_actions: Action[] |
| Event | 263–292 | "A discrete occurrence at a point in time. Events trigger state transitions, actions, or processes. Events are immutable facts once they occur." | type, timestamp (req), source: Entity/Agent/string, payload, triggers, correlates_with ("for causal tracing") |
| Process | 297–353 | "An extended activity that unfolds over time, consisting of ordered steps. Unlike atomic Actions, Processes have duration and can be observed mid-execution." | name, steps: Action[] or Process[], execution_mode, stages, preconditions, postconditions, invariants, initial_state, final_state, events_emitted |
| Context | 413–452 | "The framing conditions that scope reasoning and action. Context determines which principles apply, what domain vocabulary to use, and what environmental constraints exist." | name, domain, task, active_principles, environment: Property[], temporal_scope {start, end}, parent_context |
| Function | 468–504 | "A computation that maps inputs to outputs, evaluated at runtime. Functions differ from Constraints: Constraints say what MUST be true, Functions say HOW to compute something." | name, inputs, output, expression ("natural language or formal"), domain, pure, composable_with |
| Identity | 509–551 | "Defines what makes an entity THE SAME entity across time, mutation, or different implementations… Which properties DEFINE the entity vs which are INCIDENTAL?" | name, entity_type, criteria: Property[], incidental: Property[], persistence ∈ {immutable, mutable_within_bounds, evolving}, trace: State[], verification_function |
| Modality | 556–604 | "Represents alternative worlds or 'ways something can be.'… This is what enables the Thinking Tuple to shift modes properly." | name, base_context, assumptions: Constraint[], transformations: Function[], accessibility: Modality[], is_actual, reasoning_mode ∈ {divergent, convergent, causal, verify, hypothetical} |

### 1.2 What each was introduced to solve (ADR-011)

ADR-011 lines 19–26 give four problems: "No formal primitives", "Missing dynamic concepts", "Implicit computations — Gradient evaluation, sameness verification, and hypothetical reasoning lacked formal types", "Heterogeneous formats". The inclusion table (lines 71–83) is explicit about motive: Entity → "Type-safe message passing"; Relation → "Formal routing between components"; Constraint → "Unified constraint type for `/invariant`"; State → "State machine reasoning, RuntimeState"; Event → "Observability, audit trails, causal tracing"; Process → "Captures ordered execution semantics" (renamed from "composite"); Context → "Formal principle scoping"; Function → "Formal gradient evaluation, delta calculation"; Identity → "**Critical** for sameness verification"; Modality → "Formal `/what-if` reasoning".

Note what this reveals: the three "computational" primitives are each the formal shadow of one existing slash command (`gradient()`, `/sameness`, `/what-if`). They were found by looking at the command set, not by analysing what an agent system needs. The stated criterion 2 says so: "Utility — Used implicitly in Agent Kernel already" (line 67).

### 1.3 How the others reference each one

- Constraint is the hub: used by Action (pre/postconditions), State.invariants, Process (pre/post/invariants), Modality.assumptions, Template.invariants.
- State is referenced by Process (initial_state, final_state), Identity.trace, Event.triggers, Constraint.scope.
- Property is referenced by Context.environment, Identity.criteria/incidental, Function.inputs/output, Component.properties.
- Function is referenced by Identity.verification_function and Modality.transformations.
- Context is referenced by Modality.base_context and by itself (parent_context).
- Entity is referenced by Relation, Action, Identity, Event.source, Ontology.
- Nothing references Modality or Identity from the other primitives. Nothing references Event except Process.events_emitted.
- **Property does not reference Entity.** It has `name`, `domain`, `value` — no subject. "status=running" of what? The schema cannot say. `domain` here means knowledge area, not bearer.
- **State does not reference Entity either**, nor any time.

### 1.4 Irreducibility test (my own)

The ADR's criterion 1 is "Irreducibility — Cannot be defined in terms of other primitives" (line 66). No reduction was attempted in the ADR; the claim is asserted. Testing each:

| Primitive | Verdict | Reasoning |
|---|---|---|
| Entity | Irreducible, but mis-specified | Something must bear properties. But the schema's Entity is a *kind*, not an individual: its fields are `type`, `subtypes`, `cardinality`. The ADR's own OWL mapping says "Entity→owl:Class" (line 225). There is no instance, no identifier. So the ADR did not exclude Kind — it excluded the **individual** and kept the kind under the name Entity. |
| Relation | Irreducible | n-ary predication is basic. |
| Property | Reducible to Relation | A property is a relation from an entity to a value (OWL's datatype property is exactly this; the ADR maps it so). Worth keeping as a convenience, not as an atom. |
| Constraint | Half reducible | Content = a Function to boolean over states. What is NOT reducible is the normative force — "must". The schema keeps the word and drops the force: no field says who imposes it, on whom, or what follows from violation beyond a severity label. `expression` is a string, so nothing can evaluate it. |
| State | Reducible | In the ADR: "Discrete configuration at a point in time" = a valuation of properties of an entity at a time. In the schema it is something else: a named node of a state machine (name + invariants + valid_transitions). Either way it is derived: (a) a set of Property values at a Time, or (b) a predicate (Constraint) that names a region of that space. The two definitions are not the same object and the documents do not notice. |
| Event | Inter-definable with State | Given State and Time, an event is a change of state. Given Events and Time, a state is the fold over events. One of the two is primitive, plus Time. The schema's Event has no from/to state and is not tied to State at all, so the relation is left unstated. |
| Process | Reducible | "ordered steps" of `Action[] | Process[]`: a partial order over Actions. The real atom is **Action** (schema 138–158: inputs, outputs, preconditions, postconditions — a Hoare triple). Action is defined in the schema but is not one of the eleven. |
| Context | Reducible as data, irreducible as role | As a record it is a bundle: domain + task + principles + environment properties + time range + parent. As a role — the index relative to which a statement is interpreted (axiom A6) — it is genuine. Your suggestion "a State of the observer" fits: it is the reasoner's situation. The schema has no reasoner to attach it to. |
| Function | Irreducible | Computation is basic. Constraint, Identity and Modality all lean on it. |
| Identity | Reducible; and misnamed | An equivalence Relation over entities computed by a Function over chosen Properties. More important: the motivating case — "Is clone.button the SAME button as original.button?" — is not identity. The clone is a different button that is *equivalent under criteria*. This is a similarity/equivalence standard. Real identity (this task is the same task after its status changed) needs a persistent identifier, which Entity lacks. |
| Modality | Reducible; two things in one | A hypothetical world = Context + assumptions (Constraints) + `is_actual: false`. But `reasoning_mode` (divergent/convergent/causal/verify) is a cognitive mode of the reasoner, not a modality of the world. The description itself lists "viewport vs world-space animation" and "sticky vs non-sticky contexts" as uses — a grab-bag of "alternatives". |

Genuinely irreducible from this set: **Entity (as individual + kind), Relation, Function**, plus one of **State/Event**, plus the *role* of Context and the *normative force* inside Constraint. Five or six atoms, not eleven. The other five are useful named constructions.

A second, structural finding: the eleven are not the actual base of the schema. `Domain`, `Ontology`, `Action`, `Stage`, `Frame`, `Aspect`, `Template`, `Slot`, `Voice`, `Message`, `Agent`, `Evidence`, `Finding` are all defined as peer types, and none declares which primitive it is built from. `Agent` is not said to be an Entity; `Evidence` is not said to be an Event or a Property. The only inheritance in the type section is `Message extends Component`. So the ontology is a labelled section of the schema, not its generating set.

### 1.5 The two exclusions

**Time** — "Excluded — Covered by `Event.timestamp` and `State.valid_transitions`" (ADR line 90). This does not hold. `Event.timestamp` is of type `datetime`: time is used as an undefined base type. `valid_transitions` is reachability, not time. And time leaks back in everywhere: `Context.temporal_scope {start, end}`, `Constraint.type: temporal`, `Stage.timeout`, `Process` "have duration", `Message.timestamp`. What is missing as a result: intervals and duration, deadlines, "valid as of" on a Property value, ordering between events from different sources, staleness of knowledge. Time is the one primitive that would have made State and Event inter-definable. Its exclusion is the clearest error in the ADR.

**Kind/Type/Class** — "Excluded — Already covered by `Entity.subtypes`" (line 89). The opposite happened: Entity *is* the kind, and the individual is what is absent. For reasoning about website elements this did not hurt (you compare kinds of element). For organisational work it is fatal: a task, a claim, a decision are individuals with histories.

**Space** — "Domain-specific". Fair.

### 1.6 What is missing for an agent system

| Need | Status in schema |
|---|---|
| Individual with persistent identifier | Absent (see above) |
| Time | Excluded; used informally |
| Agent / actor | Exists outside the eleven (2160–2255) but defined as "An **activation pattern** that produces behavior when instantiated… not 'brain regions' but 'patterns'". It has a prompt, a subagent_type and a status. No authority, no responsibility, no principal, no identity across sessions. It is a spawned worker, not an actor. |
| Intention / goal | Only as the tuple's Invariant slot (a string list). No Goal type; no link from a goal to who holds it or why. |
| Authority / permission | One enum value: `Constraint.type: access # Permission/capability constraints`. No grantor, grantee, scope or delegation. |
| Observation versus fact | Partly present and the best-developed gap-filler: `Evidence` (2422–2441) has `layer` 1–4, type, content, source; `ValidationResult` has status, confidence. But Property.value carries no provenance — a value is simply stated. The tuple's Constraints slot is glossed "Facts, limits, context" with no marking of which is observed, inferred or assumed. |
| Value / preference | Only `StrategyBias` (ordering hint) and gradient weights. No utility, priority or trade-off object, though the guide template asks for "Optimizing for: {X} / Accepting as cost: {Y}". |
| Resource | Absent. `max_iterations: 20`, "max 10 concurrent agents", `timeout` are constants, not a modelled budget. |
| Obligation / commitment | Absent. |
| Cause | `Event.correlates_with` ("for causal tracing"), relation names "enables/prevents/triggers". No causal relation with direction and evidence. |
| Claim (a proposition asserted by someone) | Absent. Message is the nearest: source_agent + timestamp + payload + parent_message. |

---

## 2. The Thinking Tuple

### 2.1 The slot history — three versions coexist in the repository

1. **Six slots** — `docs/guides/thinking-tuple-protocol.md` line 33: `Tuple = (Constraints, Invariant, Principles, Process, Actions, Check)`. Process = "What cognitive strategy should we use now?" (diverge/converge/decompose/compare/reframe/escape); Actions = "What concrete steps do we take now?".
2. **Five slots with Principles** — `.claude/AGENT-KERNEL.md` lines ~457–468: `Tuple = (Constraints, Invariant, Principles, Strategy, Check)`. Process and Actions were merged into Strategy = "Pipeline of commands". The MCP server still implements this version: `agent-kernel-mcp/src/tools/orchestration.ts` line 150: `const validSlots = ["constraints", "invariant", "principles", "strategy", "check"];`.
3. **Five slots with Aspects** — `schema.yaml` line 21: `# v2.3: Renamed Tuple slot "Principles" → "Aspects" - Aspects slot contains {principles, skills, strategy_bias}`; `CLAUDE.md` #26; `glossary.yaml` 379–409. Git: `2026-01-31 feat(agent-kernel): Replace Principles slot with Aspects slot in Thinking Tuple`.

Why the change: a saved run (`.claude/.claude/state/runs/run-1769852239661-sm57tf.json`, 31 Jan) records the deliberation: "Principle #26 currently says Principles slot source is 'Tier-0 + task-specific clusters'" / "This is VAGUE - it doesn't explain HOW task-specific clusters are loaded" / "User insight: 'Aspect is a superset of principles + skills + strategy'". Schema 712–722: "Aspect is not one of three axes (Principles × Skills × Strategy). Aspect IS the superset - it bundles all three coherently." Loading became automatic: keyword match on the prompt → Frame → Aspects (schema 625–680; `SlotCompletionCriteria.Aspects: auto_loaded: true`).

So the third slot moved from "which rules guide trade-offs" (content) to "which bundle of rules, tools and ordering hints the situation activates" (a retrieval result). The three documents were never reconciled.

### 2.2 Each slot, per document

| Slot | Guide (v1) | AGENT-KERNEL.md (v2) | CLAUDE.md / glossary / schema (v3) |
|---|---|---|---|
| Constraints | "Constraints (Start State) — What do we have/know right now?": known facts, available resources, current partial state, limits/blockers | "What do we have/know? — Current state, specs" | "What do we have/know? — Facts, limits, context"; schema: "Messages with effect=expand (what we know)" |
| Invariant | "Invariant (Target State) — What must be true at the end of this step?" incl. "Safety boundaries: What must NOT happen" | "What must be true at end? — Success criteria" | "What must be true at end? — Termination condition"; schema: "effect=define (what must be true)" |
| Principles → Aspects | "Navigation Rules — What tradeoffs guide our decisions?" | "What trade-offs guide us? — Tier-0 + task-specific" | "What concerns are active? — Principles + Skills + Strategy bias" |
| Process + Actions → Strategy | Process = thinking mode; Actions = concrete steps with tools | "What modes to execute? — Pipeline of commands" | same; schema: "effect=plan (execution pipeline)" |
| Check | "Did our actions satisfy the invariant?" PASS / PARTIAL / FAIL with evidence layers 1–4 | "Did we satisfy invariant? — Progressive Evidence" | "Verification status (Layers 1-4)" |

### 2.3 TupleEffect (schema 1243–1250) — complete list

```
expand    # Add to existing (Constraints)
define    # Set or refine (Invariant)
activate  # Load cross-cutting concerns (Aspects)
plan      # Compose execution steps (Strategy)
verify    # Test against criteria (Check)
```

One effect per slot, one-to-one. So `effect` carries no information beyond `slot`: TupleBinding {slot, effect} has one degree of freedom, not two. There is no retract, supersede, contradict, weaken or confirm. Knowledge can only grow ("Add to existing"); the model has no way to say an earlier constraint was wrong — although the guide's failure protocol says "Updated Constraints: {what we learned}". The MCP code does implement append/replace/clear on a slot (`orchestration.ts` 160–166), which the schema's effect enum cannot express.

### 2.4 World, knowledge, or mixed?

Mixed, and the mixture is not marked.

- Constraints holds world facts ("Known facts"), the agent's means ("Available resources: Tools"), progress of the work ("Current partial state") and limits ("Limits/Blockers") in one list. The slot *name* means limits; the slot *question* means knowledge; the v1 heading calls it "Start State". Three meanings.
- Invariant is a desired state of the world, mixed with prohibitions.
- Aspects and Strategy are states of the agent (what it has loaded, what it plans).
- Check is a state of knowledge about the world (verdict + evidence strength).
- The gradient (schema 1795–1845) is purely epistemic: "The gradient measures 'change in knowledge/understanding' between iterations", components knowledge / invariant / evidence / confidence. And the primary stopping rule is epistemic: `/run` "terminates when learning stops".

So the tuple is best read as the agent's **epistemic and deliberative working state about a task** — the documents say as much elsewhere: "Working memory = Tuple" (CLAUDE.md #32). It is not a model of the world. Only Invariant points at the world, and only Check layer 4 ("Actual state changes") touches it.

A consequence: there are two termination conditions of different kinds — "invariant_satisfied" (the world is as wanted, priority 1) and "gradient_insignificant" (I have stopped learning, priority 2, status `converged`). The second can end a run whose goal was never checked. The run data shows this is what usually happened (section 6).

### 2.5 "Invariant" — stays true, or becomes true?

It means a goal that must **become** true. The deciding text is `glossary.yaml` 440–453:

> "What must be true at the end of a task for it to be 'done'. The termination condition for reasoning - when all invariants hold, the task is complete."
> "NOT a general 'thing that doesn't change'. In Agent Kernel, invariant = SUCCESS CRITERION for a task."

Supported by the guide heading "Invariant (Target State)" and CLAUDE.md #26 "What must be true at end? — Termination condition".

But the same schema uses the word in its standard sense two hundred lines away: `Constraint.type: invariant # Must hold throughout` (line 200), `State.invariants` "must hold while in this state", `Process.invariants` "Must hold throughout process execution". And the guide's Invariant template contains "Safety boundaries: What must NOT happen" — a true invariant inside the goal slot. The glossary then defines Constraint against it: "Constraint: What CAN'T happen (limits) / Invariant: What MUST be true (success condition)" (lines 577–580), while the tuple's *Constraints* slot means "what we know".

So within one system: Invariant = postcondition (tuple) and = maintained condition (primitive); Constraint = knowledge (tuple slot), = prohibition (glossary), = any required condition including invariants and postconditions (primitive). In the primitive's own vocabulary, the tuple's "Invariant" is a `Constraint` of type `postcondition`. This is the most consequential naming fault in the design, because goal and guard need opposite handling: one is checked at the end and ends the work, the other is checked continuously and stops the work.

---

## 3. State machinery in the schema

Defined:
- `State.invariants`, `valid_transitions`, `entry_actions`, `exit_actions` (229–258).
- `Action.preconditions`, `postconditions` (138–158).
- `Process.preconditions`, `postconditions`, `invariants`, `initial_state`, `final_state`, `events_emitted` (297–353).
- `Constraint.type` covering pre/post/invariant (187–224).
- `Event.triggers: Action | Process | State`.
- RuntimeState (`LoopProtocol.runtime_state`, 2016–2044): task, iteration, max_iterations, `status: "running | completed | converged | stuck | interrupted | limit_reached"`, tuple_snapshots, gradient_history, termination.
- `ThinkingTuple.status: [pending, in_progress, complete, failed]` (1437–1439); `Agent.status: [pending, running, completed, failed]`.

Used:
- `valid_transitions`, `entry_actions`, `exit_actions` appear **nowhere** in the repository outside the schema definition and three mentions in ADR-011 (grep across the tree, excluding .git). No State instance with transitions is declared anywhere. The statuses that do exist are plain enums with no transition table: nothing says `complete → in_progress` is illegal.
- No transition is itself an object: there is no type for "X moved from A to B at T, by actor P, under guard G, with evidence E". State has outgoing targets but no guards and no actor.
- RuntimeState is the one piece with a real implementation, in simplified form: `agent-kernel-mcp/src/tools/orchestration.ts` lines 18–40 (`interface TupleState` with `status: "running" | "converged" | "stuck" | "success" | "limit_reached"`, `gradient_history`), written as JSON by `saveTuple` (line 678). Three different status vocabularies exist for the same thing (schema ThinkingTuple, schema RuntimeState, MCP code).
- Process pre/postconditions: I did not open `commands/metadata.yaml` or the schema's `investigative_processes` section, so I cannot say whether any declared process fills them. Not verified.

Summary: the state-machine vocabulary was specified in full and never instantiated. What ran was a counter, five string lists and a boolean gradient.

---

## 4. Axioms and meta-principles

### 4.1 The eight axioms (`.claude/kernel/axioms.yaml`, dated 2026-02-01, "Extracted from principles.yaml to make grounding explicit")

| ID | Statement | Kind |
|---|---|---|
| A1 | "Failures must be visible to be fixed" | Claim about the world (empirical; stated as necessity), used as a rule of conduct |
| A2 | "Verification is stronger than assumption" | Rule for reasoning (epistemic ordering) |
| A3 | "Explicit is better than implicit" | Rule of conduct / design value ("Zen of Python, but universal") — a preference, not a truth |
| A4 | "Understanding should be local, not global" | Rule of conduct for design ("should") |
| A5 | "Some evidence is stronger than other evidence" (four layers) | Rule for reasoning — and the one with real structure |
| A6 | "The same action has different implications in different contexts" | Claim about the world / semantics |
| A7 | "Knowledge exists at different levels of abstraction" | Claim about knowledge (descriptive) |
| A8 | "To claim 'all X have Y', you must enumerate all X" | Rule for reasoning (logic of universal claims) |

Observations. (a) None is an axiom in the formal sense; each carries `counter_examples` with a `resolution`, and the header requires them to be "Falsifiable: Can identify counter-examples (which refine, not refute)" — that is the profile of a heuristic. (b) The `formal_expression` fields (e.g. "∀f: Failure(f) ∧ ¬Visible(f) → ¬Fixable(f)") are notation, not logic anything evaluates; A7's "Level(WHY) > Level(HOW) > Level(WHAT)" is an ordering of labels. (c) They are not independent: the file's own `relationships` block has A2 and A5 reinforcing each other, and A8 is a special case of A2. (d) All eight are epistemic or engineering hygiene. **None concerns action, goals, authority, other agents, cost or value.** They are axioms for a careful investigator, not for an actor in an organisation. (e) The axioms do not mention the eleven primitives, and the primitives are not derived from the axioms: the "grounding layer" grounds the principles only. Ontology and axioms are two unconnected foundations.

### 4.2 Meta-principles (`.claude/principles/meta-principles.md`)

| # | Name | Content | Kind |
|---|---|---|---|
| 9 | Feedback Loop Awareness | Five loop types: Retrying ("Same approach, different input"), Initial-sensitive ("Same goal, different starting point"), Branching ("Same goal, different approach"), Synchronize ("Update understanding to match reality"), Meta-loop ("Stop and reconsider strategy"). Switching rules: "2+ failed retries → Switch from retrying to research". | Rule for reasoning (metacognitive control) |
| 12 | OWL-Based Relationship Analysis | Four relations: Part-whole, Complement, Substitution, Composition — "Eliminates 'it depends' answers" | Rule for reasoning (analytic method). Note: Complement and Substitution are economics terms, not OWL. |
| 17 | Shared Virtual Environment | Marked NOT APPLICABLE | Rule of conduct (tooling) |
| 28 | Semantic Scope Disambiguation | "clarify semantic scope before executing"; list narrow/medium/broad; "Default assumption: Broader scope unless user specifies narrow" | Rule of conduct toward the principal |

Numbering collision: "#28" in this file is Semantic Scope Disambiguation; "#28" in CLAUDE.md is DSLP Framework Integration.

The feedback-loop taxonomy (#9) is the one item here with structural value: the five loops differ by *which element of the tuple is revised* — retry changes Strategy input, initial-sensitive changes Constraints (assumptions), branching changes Strategy, synchronize changes Constraints (knowledge), meta-loop changes the choice of loop. The documents do not make this mapping; it falls out naturally and is worth keeping.

---

## 5. Semantic inheritance (ADR-012)

What inherits from what: a **TemplateInstance** (a command, skill or agent definition — i.e. a prompt) `extends` one or more **Templates**. A Template is "Abstract structure with slots"; five base templates: `investigator` (gather → analyze → conclude), `synthesizer` (collect → organize → format → deliver), `validator` (setup → execute → evaluate → report), `explorer` (scope → search → evaluate → select), `deployer` (prepare → validate → execute → verify). Templates may themselves extend one parent ("single inheritance", schema 972–975); instances may extend several, resolved by `MergeStrategy`.

How: the child fills `Slot`s with prompts and supplies a **Voice** per slot — `intent` (free text) plus an optional `directive` ∈ {before, after, instead, wrap, filter, transform, interleave, extend}. Schema 1054–1066: directive is a "Structural hint for merge (optional, intent takes precedence)".

Why: "Claude is not a runtime with method dispatch—it's a reasoning engine that processes text/prompts"; "'Inheritance' happens at prompt construction time, not execution time"; "The child has no way to express *how* it wants to inherit (only *what* to override)" (ADR-012 lines 22–30).

Assessment. Nothing semantic is inherited — no properties, constraints or types flow from parent to child. What is "inherited" is a **procedure skeleton** (an ordered list of step names), and the mechanism is prompt composition interpreted by the model. The eight directives are the method-combination vocabulary of CLOS (:before/:after/:around) and aspect-oriented advice; that part is sound and deterministic in principle. The `intent` part hands the merge to model judgment, and the ADR records it: "**Non-deterministic**: Claude's interpretation may vary — Mitigation: Directive provides structural hint; intent refines semantics". The example in the ADR itself uses a directive value, `sequential`, that is not in the enum. The five templates are the more durable contribution: they are five shapes of work, and four of them end in a judgment or verification step.

Relation to the ontology: ADR-012 says ADR-011 is its "foundation", but Template, Slot and Voice use none of the eleven except Constraint (Template.invariants) and optionally Function/Process as slot types. It is a separate mechanism.

---

## 6. Formal versus documentary, and evidence of execution

**Code that reads `schema.yaml`: none found.** Grep for `schema.yaml` / `kernel/` across `.py`, `.ts`, `.js`, `.sh`, `.json` in ss-automation matched only saved run files. In `agent-kernel-mcp/src`, grep for "schema" and "kernel/" returned nothing; `schema.yaml` is shipped in `resources/.claude/kernel/` as a bundled asset and never parsed. No JSON Schema, no validator, no test. `tests/` covers the application only (api, drive, fulfillment, linkedin, meta, multi_tenant, unit). The schema is written in a home-made notation ("type: 'Entity | Relation | State | Process | string'") that no standard tool reads.

The ADR's own "Verification" (lines 171–179) is two `grep` commands: a count of the word "primitives" and a count of files containing `tuple_binding:`. Current count: 65 of 67 command files contain `tuple_binding:`. That is presence of a key, not validity of a value. Since effect is determined by slot (2.3), the binding amounts to one of five labels per command.

**What was executed.** One thin slice, in the MCP server (`agent-kernel-mcp`, 4 commits, 27–29 Jan 2026, 1,578 lines of TypeScript):
- `tuple_init` / `tuple_get` / `tuple_update`: five string arrays persisted as JSON.
- `route_command`: a hard-coded table of 15 primitives → slot (orchestration.ts 208–222).
- `evaluate_gradient`: takes four booleans **supplied by the model**, ORs them (line 396: `knowledge || invariant || evidence || confidence ? "significant" : "insignificant"`), detects two consecutive insignificant, and checks whether the check slot contains "PASS".
- Hooks: `scripts/hooks/user-prompt-submit.sh` injects a reminder that the tools exist; `scripts/hooks/stop.sh` blocks stopping once with "call evaluate_gradient to check if significant learning remains". This is the only enforcement in the system, and it is a request.

**Run evidence.** 32 run files in `.claude/.claude/state/runs/` (path doubled — the server was given the wrong root), spanning 29 Jan 07:01 UTC to 31 Jan 12:07 UTC: three days. My script over all 32:
- status: converged 19, running 11 (abandoned), success 2.
- **check slot empty in 24 of 32.** All 19 "converged" runs ended on "stopped learning"; only 2 ended on a verified goal.
- principles slot non-empty in 3 of 32; strategy non-empty in 3 of 32.
- iterations: median 2, maximum 8. 73 gradient entries in total.
In practice the five-slot tuple was a two-slot note (what I know, what done looks like) plus a self-reported "did I learn anything" flag. None of the eleven primitives appears in any run file.

Git (the local history holds 100 commits; it may be a shallow clone): `schema.yaml`, `axioms.yaml` and ADR-011 together have five commits — two on 22 Jan, then 26 Jan, 31 Jan and 6 Feb (the last inside a commit titled "Remove n8n, add real Vercel deployment"; the newest kernel content is dated 1 Feb). The 40 most recent commits (5–12 Feb) are application work (LinkedIn, Meta ads, pipeline, multi-tenant); I did not check every one for incidental kernel edits. On this evidence the kernel stopped evolving about twelve days after ADR-011.

Classification:

| Layer | Status |
|---|---|
| Eleven primitives, State machinery, Message protocol, Stage/barrier/quorum, Agent orchestration types | Specification in YAML; read by no code; no instances |
| Axioms, principles derivation graph, glossary, frames, aspects | Structured documents a model is asked to follow |
| Thinking Tuple (three versions), gradient, commands, templates, Voice | Prompt conventions |
| Tuple storage, slot routing table, boolean gradient | Implemented, in the older "principles" form, self-reported inputs |
| Stop hook | Implemented; advisory |

---

## 7. The author's own doubts and recorded risks

ADR-011, Consequences → Negative (lines 131–135): "**Learning curve** - Contributors need to understand 11 primitives"; "**Documentation overhead**"; "**Over-engineering risk** - May be more formal than needed for simple tasks".

ADR-011 risk table (139–143): "Primitives prove insufficient | Low | Medium | Can extend ontology (designed for growth)"; "Over-formalization slows development | Medium | Low | Primitives are optional for simple tasks"; "Inconsistent usage across commands | Medium | Medium | `/evolve protocol` detects drift".

ADR-011, on rejecting OWL (lines 186–189): "OWL is designed for machine reasoning, not LLM reasoning"; "Claude IS the reasoner - doesn't need formal inference rules". This is the most important sentence in the ADR. It is a decision that the ontology is a vocabulary for a model, not a structure for a machine — and it is in direct tension with the stated goals "Type-safe message passing" and "Formal routing".

ADR-012 (Negative): "**Complexity**: More concepts to understand than simple OOP inheritance"; "**Non-deterministic**: Claude's interpretation may vary".

Thinking-tuple guide, lines 15–20, on the system before the tuple: "Principles (25+) | May or may not be applied | No enforcement"; "Commands (50+) | User must invoke | Manual"; "Thinking Process | Guides but doesn't enforce | Descriptive only". The author saw that documents do not enforce; the remedy was another document plus a stop hook.

CLAUDE.md #31: "Not every task needs tuple machinery"; "Automatic detection creates fuzzy boundaries and prevents benchmarking"; and the proposed test "Δ = Performance(Kernel) - Performance(Chat) = Agent Kernel value add". I found no record that this comparison was run.

CLAUDE.md #32: "Static 'mode' layer (focused/divergent/deliberative) was redundant—primitives already specify HOW to think via prompts" — a recorded retraction of an earlier layer.

CLAUDE.md #35: "Abstract principles exist but fail in new domains… **Anti-Pattern: Principle Amnesia** - knowing a principle abstractly but forgetting to apply it in new domains. The principle existed; the instantiation did not." This is the author observing the central failure of the whole approach — written guidance not reaching behaviour — in the last principle added.

Schema, gradient section (1847–1850): "This is a natural language evaluation, not numeric computation."

axioms.yaml: A4 lists as derived `P_grounded_derivation  # (candidate principle from exploration)` — unfinished.

I did not open the two architecture journal entries of 20–21 Jan, which probably hold more.

---

## 8. Independent interpretation

### 8.1 What the architect was trying to achieve

Reading the sequence of dates rather than the final documents: a set of some thirty principles, fifty commands and ten skills had grown by accretion through December and January, and the model applied them unreliably. Each addition in the last two weeks of January is an attempt to make the pile *cohere and bind*: the tuple (make every step compose all layers), commands-as-modes (give the fifty commands one role each), the ontology (give every component one signature so they can be routed), inheritance (stop the commands duplicating each other), axioms (stop the principles multiplying by deriving them), frames and aspects (load the right subset automatically), the gradient (know when to stop). The real aim was **control of a reasoning process by declared structure** — to turn a prompt library into something with the properties of a program: typed parts, composition rules, a termination condition, a trace.

The ontology is the least organic piece of that effort. It was added in one day, by back-fitting names onto what the commands already did, to justify a uniform component signature. The Thinking Tuple and the evidence hierarchy are older, were used, and carry the weight.

### 8.2 Strongest idea

The **loop**: state a success condition before acting → act → check it against graded evidence → if it fails, revise what you believe and go again; stop on a declared rule. In the documents' words: "Execution completion ≠ Operational success"; "Error bounded by check frequency"; evidence layers 1–4 ending in "Actual state changes"; A8's distinction between claims that need one example and claims that need enumeration. This is a control loop with an explicit reference (Invariant), a sensor of known quality (Check + Evidence.layer) and a correction path (failed Check → updated Constraints → new tuple). It is sound, it is independent of the ontology, and it is the part that survived contact with use — the two slots that were actually filled in the run files are its reference and its knowledge.

Three supporting ideas are also worth carrying forward: the **evidence hierarchy as a typed field** (`Evidence.layer`), the only place where the schema grades a statement by how it is known; the **feedback-loop taxonomy** (which thing to revise when stuck); and the **actual/hypothetical flag** on Modality, which is the germ of separating what is asserted from what is supposed.

### 8.3 Weakest idea

The claim of **eleven irreducible primitives that give typed message passing**. Three separate faults:
1. Irreducibility was not tested, and about half reduce (1.4). Time and the individual, which do not reduce, were left out; Action, which the schema itself needs, was left out of the count.
2. The types are records of strings. `expression: "natural language or formal"` on both Constraint and Function means nothing can be checked. Combined with "Claude IS the reasoner", the "protocol" is a shared vocabulary, which is useful, but it is not a type system and gives none of the guarantees claimed for it.
3. It was never connected to anything: not to the axioms, not to the other schema types, not to the code, not to a single run.

A close second: **termination by "stopped learning"**, judged by the same model that is doing the work, from four booleans it reports about itself. Nineteen of thirty-two runs ended that way with nothing checked. A stopping rule that the worker can satisfy by declaring it has nothing more to learn is the opposite of the evidence discipline the rest of the system preaches.

### 8.4 What would have to change to describe organisational work by several agents under authority

The ontology describes a *domain being examined by one reasoner* (a website, an API) and the reasoner's scratchpad. Organisational work is different in kind: the objects are things people and agents do to each other — ask, promise, assert, approve — and their standing depends on who did them and by what right. Concretely:

1. **Individuals with identifiers and histories.** Split Entity into kind and instance. A task, a claim, a decision is an individual; its identity is its identifier, not a set of matching properties. Keep the present Identity primitive under an honest name (equivalence criteria) for the sameness use.
2. **Time as a primitive**, and with it a choice: make Event primitive and State derived (the state of a thing = the fold of the events about it). That choice gives an audit trail for free and removes the present State/Event/RuntimeState/status muddle.
3. **The transition as a first-class object**, not a list of target states: (subject, from, to, actor, authority relied on, guard, evidence, time). The schema has every ingredient lying apart — State, Action with pre/postconditions, Event, Constraint, Evidence — and never assembles them. Assembled, this is the one construct that carries most of what the present platform needs; it is also the first thing in this design that a machine, not a model, could enforce.
4. **Actor as a primitive distinct from Entity**: something that can hold a goal, make a statement, be granted a right and be held to a promise. The present Agent ("an activation pattern") is a worker process. An actor needs a principal (on whose behalf), a role, and continuity.
5. **The statement and its attitude.** Replace bare `Property.value` and the undifferentiated Constraints list with a proposition plus who holds it and how: observed (by whom, how, when — this is where `Evidence.layer` belongs), inferred (from what), assumed, claimed by another, decided. The tuple's Constraints slot today contains all five unmarked. This is the generalisation of Modality's `is_actual` from worlds to statements, and it is where the system's own best principle (#2, A2, A5) should have been built into the data instead of written beside it.
6. **Normative relations between actors**, which Constraint cannot carry because it has no parties: authority (who may cause which transitions, delegated by whom, within what bounds), obligation or commitment (who owes what to whom by when), and prohibition. Separate **goal** (to be made true; ends work when met) from **guard** (to be kept true; stops work when broken) and stop calling both "invariant".
7. **Resource and value.** A budget (time, money, attention, calls) as something consumed by Actions, and a stated preference that Strategy can be justified against. Without these "bounded" decision-making has nothing to be bounded by; today the bounds are constants.
8. **A stopping rule that is not self-report.** Done = goal met, with evidence at a declared layer, accepted by an actor with the authority to accept. "No longer learning" is a reason to escalate, not to finish.
9. **Something must read it.** The largest change is not conceptual. Whatever subset is meant to bind — transitions, authority, evidence requirements — has to live where code checks it, and the rest should be honestly labelled as guidance for a model. The January design put everything in the second category while describing it in the language of the first.

What can be reused nearly as is: the control loop; evidence layers; A2/A5/A8; the feedback-loop taxonomy; the five work-shape templates; the eight method-combination directives; the frame → aspect idea as a retrieval mechanism (not as a slot of state). What should be treated as a first draft and rebuilt: the primitive list, the Tuple's slot names, the gradient, and the Agent type.

### 8.5 A caution for the synthesis

The repository shows a repeating pattern worth naming because the present exercise could repeat it: each time practice fell short of the documents, a more abstract document was added (principles → tuple → ontology → inheritance → axioms → consciousness architecture), with a new "key insight" and a diagram, and the measure of success was internal consistency ("53/54 compliant", "Verified: 2026-01-20" on the day of writing). The one empirical test the author proposed — kernel versus plain chat — was not run, and the run files that do exist were not examined against the claims. Elegance here ran well ahead of evidence. The ideas that held up are the ones that were forced on the author by failures in real work (evidence layers, universal-claim checking, principle amnesia), not the ones derived from philosophy.
