# Source pack: Patterns

72 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- What makes something a unit and not a prompt | "It has a charter, an intake, a deliverable, and its own persistent memory" | sk/harness-tips/SKILL.md:103 [ok]
- A unit's staffing is hidden from its caller | "one pass today, a task force later, without the caller's request changing" | sk/harness-tips/SKILL.md:107 [ok]
- Deep module: much behaviour behind a small interface; the deletion test says if it earns its place | "If complexity reappears across N callers, it was earning its keep." | sk/codebase-design/SKILL.md:63 [ok]
- A point of variation is real only when two things vary across it | "One adapter means a hypothetical seam. Two adapters means a real one." | sk/codebase-design/SKILL.md:65 [ok]
- A life is loops within loops; a predictable loop is worth delegating | "Picturing a life as loops within loops reveals how predictable its activities really are" | sk/loop-me/SKILL.md:12 [ok]
- To map a foreign process: name its steps in its own words first, let the model's law place them, record what did not fit | "Mapping before naming smuggles the model into the observation." | sk/map-workflow/SKILL.md:51 [ok]
- A capability grows by rungs; each climb is earned by proof; a failure means stepping down; a person rules | "A problem at rung N is evidence it never earned rung N." | sk/maturity-ladder/SKILL.md:39 [ok]
- A procedure is generalised from one real run, false starts kept | "Derived, not designed." | sk/refactor/SKILL.md:8 [ok]
- A written procedure with named stations is the model for a later machine | "promotion to the DSL is a transcription, not a redesign" | sk/shelve/SKILL.md:27 [ok]

## From T1-04-karant

- Shape a class of work so that order does not matter, and the need to coordinate it disappears | "making a work class CRDT-shaped (append, don't edit; one file per record; namespaced keys) is a *design move that deletes coordination cost*" | concurrency-vocabulary-2026-0902.md:245 [ok]
- Getting better over time: the one nearest the fault records it at once, may propose but not adopt; adoption stays with a person | "Replace the meeting with the ledger." | coordination-patterns-2026-0901.md:333 [ok]
- Send scouts while the main work goes on; every return is sorted three ways, and the builder never judges its own path against the newcomer | "absorb (update quietly) · escalate (human picks the path) · adjudicate (an agent independent of BOTH the builder and the researcher ...)" | coordination-patterns-2026-0901.md:494 [ok]
- A fixed order of stations with a fixed shape for what passes between them catches a fault where it was made | "a defect is caught at the station that made it, not three stations downstream wearing the later stations' work" | coordination-patterns-2026-0901.md:577 [ok]
- A pattern is admitted only with a named source and proof it works, best with agents; our own coinages are kept but marked as ours | "one we coined without backing is legitimate but speculative and must be LABELLED as ours. "Sounds plausible" is not backing." | coordination-patterns-literature-audit-2026-0903.md:14 [ok]
- Candidates turned down are kept on record with the test each failed | "Rejected (with the leg each fails)" | coordination-patterns-literature-audit-2026-0903.md:257 [ok]

## From T1-05-karant

- Unused look-alikes left in place teach the next person to add another | "add an eleventh that also does nothing" | RAISE:256 [ok]
- Two stale things that depend on each other are removed together or not at all | "deleting the key is right and deleting the `BUILT` entry is right, but only together" | AUDIT:315 [ok]
- Before dead text is cut, the rules in it that still hold are lifted out | "those need lifting out before the rest is cut, not deleting with it" | AUDIT:272 [ok]
- A prose copy of a list that no check covers is where drift happens | "a tenth place that **nothing enforces**" | RAISE:267 [ok]

## From T1-06-karant

- Separate write sets do not prevent a race | "an agent READING a file another agent writes is a race even when their write-sets are disjoint" | G:79 [ok]
- Two agents holding different versions of one thing is cache incoherence, not deadlock | "two holders of the same address with different values" | G:99 [ok]
- Conflict resolution is the wider class | "CONFLICT RESOLUTION is the superset; coordination patterns sit inside it; consensus is one instance" | G:82 [ok]
- A ladder also has a way down | "a problem at rung N is evidence it never EARNED rung N -> demote to a rung it can hold" | G:259 [ok]
- Each rung states its blast radius, its guardrail and its teardown | "ELIMINATE THE RISK SURFACE when the rung no longer needs it, rather than relying on discipline" | G:260 [ok]
- A proven climb becomes the floor only when it is machinery, never by precedent | "a rung becomes the floor only when (a) the climb to it is machinery" | G:432 [ok]
- At a climb, record which features earned it | "record WHICH characteristics did the earning" | G:434 [ok]
- A group of agents is composed for coverage, confidence or scale; checks follow the purpose | "Do NOT add confidence-machinery to a coverage job" | G:267 [ok]
- Pattern and strategy are different things | "Patterns are the pieces; strategy is how you choose the pieces for a situation" | G:268 [ok]
- A unit starts as a task force and ends by default | "institutionalization is earned, sunset is the default" | G:204 [ok]
- A unit matures on two axes: how it is built, how permanent it is | "an intelligent unit matures on TWO ORTHOGONAL AXES" | G:362 [ok]
- A new group announces its composition before it works | "it must ANNOUNCE composition FIRST" | G:249 [ok]
- The first unit should be one that cannot hallucinate | "the first unit should have NO intelligence" | G:526 [ok]

## From T1-07-karant

- A capability grows up a ladder of earned, reversible rungs, not by a switch; four properties define a ladder | "not a switch (off→on) but an ordered climb through rungs of increasing reach" | maturity-ladders.md:7 [ok]
- Climb up on proof, down on failure; a fault at a rung is evidence the rung was never earned | "A fault is proof-to-descend, the mirror of proof-to-ascend." | maturity-ladders.md:30 [ok]
- Every rung is a finished place to stop; climbing is optional | "Each rung is a VALID resting place." | maturity-ladders.md:22 [ok]
- Each rung is recorded with six fields: reach, blast radius, guardrail, teardown, proof-to-enter, artifact scope | "Guardrails are per-rung, not global." | maturity-ladders.md:53 [ok]
- Loops are typed by the invariant they defend; one loop may rewrite the others' targets | "we type by INVARIANT DEFENDED (heal/fix/acquire/calibrate/learn/dispatch" | loop-engineering-alignment-2026-0916.md:21 [ok]

## From T1-10-karant

- A record is promoted to a procedure: the instance stays in the record, the shape moves to the skill | "A procedure that carried those would be describing one file instead of a shape." | scripts/guards/REFACTOR-LOG.md:20 [ok]
- One function serves many triggers, told apart by one field | "Each new job is **one rule plus one branch**" | infra/lambda-cron/README.md:3 [ok]

## From T1-12-ss-automation

- A pattern is a record lifted from dated instances; it has a type (architecture, decision, failure_mode, meta), a confidence set by how many instances, and a stated path to becoming a skill or a principle | "This pattern recurs 3+ times in different contexts" (under "Graduate to CLAUDE.md if")" | abs/decision-2026-01-03-deployment-blocker-resolution.md:397 [unchecked]
- Confidence in a pattern is graded by instance count | "High Confidence Pattern (5+ instances across domains)" ... "Medium Confidence (3-4 instances)" ... "Low Confidence (2 instances)" | abs/architecture-2025-12-27-feedback-loop-taxonomy-metacognitive-principles.md:397 [ok-elsewhere]
- A pattern record has a fixed anatomy: how to recognize it, what enables it, what is involved, how it works, variations, when to deviate | "Signature (how to recognize it)" / "Preconditions (what enables it)" / "Components (what's involved)" / "Mechanism (how it works)" | abs/architecture-2026-01-02-shared-venv-pattern.md:72 [ok-elsewhere]
- Four named arrangements of several agents: parallel explore, scatter-gather, supervisor-worker (in waves), pipeline with barriers | "Supervisor decomposes task, workers execute in waves" | .claude/agents/README.md:89 [ok]

## From T1-13-ss-automation

- Four named ways to run agents side by side, each with its own rule for joining results: parallel explore (union), scatter-gather (weighted merge), pipeline stages (barrier), supervisor-worker (waves by dependency) | "All three run concurrently, results merge via union." | agents/explorer.md:60; agents/verifier.md:72-76; agents/pipeline-stage.md:65-74; agents/worker.md:70-81 [ok]

## From T1-14-ss-automation

- A pattern cannot be drawn from one case; one case is only documentation | "Can't abstract from single case - that's just documentation, not pattern extraction. Minimum 2, prefer 3+." | abstract.md:911 [ok]
- Confidence in a pattern is set by how many instances it has: 5 or more high, 3 to 4 medium, 2 low | "High: 5+ instances, consistent pattern" "Low: 2 instances, possible pattern" | abstract.md:311-313 [ok]
- A promotion path for a lesson: low stays a note, medium stays in the working file, high moves into a skill or becomes a principle | "Graduate to skill documentation" "Add to CLAUDE.md as principle" | abstract.md:511-514 [ok]
- The same path stated as a chain ending in a change to the rules | "Skill graduation → Pattern moves into skill docs" "Principle evolution → /evolve detects drift, updates CLAUDE.md" | README.md:993-995 [ok]
- A first extraction is a hypothesis, and is tested against a new case before it is trusted | "After extracting pattern, test against new case to verify it actually generalizes." "First extraction is hypothesis" | abstract.md:919, 923 [ok]
- Four kinds of pattern, each with its own template: failure mode, workflow, decision, architecture | "Override auto-detection: failure_mode, workflow, decision, architecture" | abstract.md:11 [ok]
- A pattern's write-up states when not to use it and which patterns are similar or complementary | "When NOT to use:" "Related patterns: - {Similar pattern}: {How they differ} - {Complementary pattern}: {How they combine}" | abstract.md:486-492 [ok]

## From T1-15-ss-automation

- Body, pattern kind: Problem (with how often it occurs), Solution, When to Use and when not, Trade-offs, Examples in Project (file and line), Related patterns (similar to, complements, supersedes), Related Principles | "**Don't use when**" | journal.md:447-528 [ok]
- Pattern note → a skill or the style guide, after a stated count of uses | "After pattern proves useful (3+ uses), graduate to: - Skill documentation if general - CODE_STYLE.md if project-specific" | journal.md:685-687 [ok]
- The review's own list of where a pattern may go | "**Graduation path**: - [ ] Add to {skill_name} skill - [ ] Add to CLAUDE.md: {section} - [ ] Create abstraction for pattern - [ ] Create template/example" | evolve.md:910-914 [ok]
- Three fates of a pattern: new (done, not written), abandoned (written, not done in 30 days), evolved (both, but different) | "**Abandoned patterns** (documented but not used)" | evolve.md:697-716 [ok]
- Four questions that describe anything: what exists, how it looks, how the parts relate, how it responds; asked alike of a website, an API, a codebase, a database | "L1 ... What exists / L2 ... How it looks / L3 ... How things relate spatially / L4 ... How it responds" | extract-structure.md:53-58; bindings metadata.yaml:157-201 [ok]
- Two questions that are each other's inverse: from a task to its files, from a file to its effects | "/locate: f⁻¹(y) → x (inverse: task → files, range → domain) /impact: f(x) → y (forward: file → effects, domain → range)" | locate.md:60-64 [ok]

## From T1-17-ss-automation

- A domain's knowledge is packed in four levels (meaning, patterns, technology mappings, generators) and used by one domain-agnostic core | "Domain packs are domain-specific knowledge repositories used by the domain-agnostic DSLP Core skill." | domain_packs/README.md:13 (:8-11) [ok]
- A pattern entry holds when to use it, pros, cons, and the plain-language phrases that should call it up | "What natural language triggers match?" | domain_packs/README.md:67-70 (api_contract/patterns.yaml:70-73, :148-149) [ok]
- A named base combination plus a modifier applied on top | "Adjustments to apply on top of base templates" | domain_packs/brand_style_matching/patterns.yaml:332 (:3-4) [ok]

## From T1-18-ss-automation

- A pattern is a record with fixed parts: id, natural-language triggers, an implementation-neutral template, parameters with defaults and ranges, variants. | "Patterns are implementation-neutral semantic templates" | domain_packs/web-motion/patterns.yaml:297 [ok]
- A pattern is found from plain words by its listed trigger phrases. | "Natural language triggers enable intent-to-pattern matching" | domain_packs/web-motion/patterns.yaml:300 [ok]
- A variant changes a pattern without making a new one; patterns compose into named combinations. | "Variants provide common modifications without creating new patterns" | domain_packs/web-motion/patterns.yaml:299 [ok]
- A pattern record states how often it was seen and how sure the claim is; its instances include cases done right, not only failures. | "### Instance 3: Timezone Validation (Correct)" | evolution/2026-01-03-execution-boundary-verification.md:198 [ok]

## From T1-19-ss-automation

- A candidate with too few cases is kept apart and marked | "Candidate patterns (LOW confidence - need more instances)" | evolution/2026-01-05-data-visualization-principles.md:299 [ok]
- Knowledge is made reusable by replacing each tie to one place with a named blank; the ties come in kinds (project, domain, geography, technology) | "Maintains principle intent while removing specifics" | evolution/2026-01-09-generalization-complete.md:81 [ok]
- A whole set of agent knowledge is a seed to plant in the next project, with a version and a guide | "Reduces setup time for new projects (seed vs start from scratch)" | evolution/2026-01-09-generalization-complete.md:396 [ok]

## From T1-20-ss-automation

- Four named arrangements for several agents at once, with a guide for choosing, including "use none" | "Don't use multi-agent (use /step or /run)" | patterns/README.md:46 [ok]

## From T1-21-ss-automation

- Five base work shapes, each an ordered list of slots: investigator, synthesizer, validator, explorer, deployer | "Provides: gather → analyze → conclude structure." | .claude/templates/registry.yaml:55 (also :108, :163, :227, :295) [ok]
- A template carries its own pre- and post-conditions and how each is verified | "Rollback plan exists before execute" / "At least 3 alternatives were considered" / "Each conclusion references specific evidence" | .claude/templates/registry.yaml:351, :280, :98 [ok-elsewhere]
- The form of a what-if record: assumption, current reality, under the new assumption, what breaks, what improves, insights (assumptions exposed, trade-offs, boundary conditions, design rationale), verdict with conditions | "### Assumptions Exposed" / "### Trade-offs Clarified" / "### Boundary Conditions" / "### Design Rationale" | what-if/2025-12-24-spin-off-worktree-command-for-parallel-agent-workflows.md:214, :228, :242, :256 [ok-elsewhere]
- A deferred decision names the number at which it is reopened | "Revisit At: 15+ skills (~6 months from now)" | what-if/2025-12-25-reorganize-skills-by-type.md:567 [ok]
