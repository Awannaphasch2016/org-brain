# Source pack: Patterns

139 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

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

## From T1-22-ss-automation

- Build once, promote the same unchangeable artifact through every environment; a rebuilt copy was never tested | "What you test in staging is EXACTLY what deploys to prod" | docs/adr/009-artifact-promotion-over-per-env-builds.md:92 [ok]
- Two pointers onto one store: the test pointer moves first, the user pointer moves only after the check passes | "test in mutable environment ($LATEST/TEST), promote to immutable pointer (alias/APP) only after validation" | docs/adr/010-two-cloudfront-distributions-per-environment.md:206 [ok]

## From T1-23-ss-automation

- Lowering abstraction as a fixed pipeline of five layers, intent to artifact | "DSLP transforms natural language through 5 explicit layers" | docs/dslp-architecture.md:58 [ok]
- Declarative knowledge (packs) is kept apart from procedural skill; the core never changes when a field is added | "DSLP Core Requires ZERO Modifications" | docs/dslp-architecture.md:766 [ok]
- Form of a pattern entry: triggers in plain words, template, parameters, variants, limits | "Natural language triggers (for matching)" | docs/dslp-architecture.md:322 [ok]
- A pattern is chosen by score against a threshold, not by feel | "Select pattern with highest score (threshold: score >= 5)" | docs/dslp-architecture.md:149 [ok]
- Curation rules for a pattern library: few first, variants before new patterns | "Start Small: Begin with 3-5 core patterns covering 80% of use cases." | docs/dslp-architecture.md:778 [ok]
- Raising abstraction from an existing thing: extract its spec, match a pattern, regenerate | "DSLP can extract semantic specifications from existing implementations" | docs/dslp-architecture.md:532 [ok]
- Why patterns beat copying part by part: every parameter is written out; watching by eye loses some | "Human pattern recognition is lossy (miss subtle parameters)" | docs/dslp-architecture.md:505 [ok]
- A pattern has a career: seen repeatedly, written as an abstraction, made a principle, given a guide, then trimmed | "Graduate to principle (add to CLAUDE.md)" | docs/guides/README.md:285 [ok]

## From T1-24-ss-automation

- "Share instead of duplicate": related things point at one real copy, so disagreement between copies cannot arise. | "**Key insight**: Related projects should share dependencies, not duplicate them." | venv:411 [unchecked]
- The same pattern is recognized in a second domain and named as related (packages shared by symlink; secrets shared by config inheritance). | "Similar \"share instead of duplicate\" philosophy:" | venv:357 [unchecked]
- A pattern broken by someone who did not know it existed is listed as an anti-pattern of its own. | "Creating Isolated venv Without Understanding Pattern" | venv:288 [unchecked]

## From T1-25-agent-kernel-mcp

- Patterns are sorted as new (done, not written), abandoned (written, not done in 30 days) and evolved, each with a confidence and a next move. | "Pattern exists in DOCUMENTED_PRINCIPLES but NOT in ACTUAL_PRACTICES (last 30 days) → Candidate for removal or investigation" | evolve:524-543, 730-735 [unchecked]
- A pattern climbs a path: journal, then abstraction, then skill, then the core document. | "Graduate pattern: {from journal to skill}" | evolve:613, 737-741 [unchecked]
- Copying by named pattern converges better than copying detail by detail. | "Micro-level replication of complex behaviors ... is time-consuming and doesn't converge to Delta = 0." | CLAUDE:422, 519-524 [unchecked]

## From T1-26-agent-kernel-mcp

- A documented pattern unused for 30 days is a candidate for removal or for asking why | "→ Candidate for removal or investigation" | commands/evolve.md:535 [ok]
- Patterns get three verdicts against the documents: new, abandoned, evolved | "but IMPLEMENTATION_DIFFERS" | commands/evolve.md:541 [ok]
- The shape of failures across a set names the class of cause | "**Deterministic pattern** (first N succeed, last M fail) is strongest signal of infrastructure bottleneck." | skills/infrastructure-verification:55 [unchecked]
- An abstraction is extracted only on the third sighting | "**Pattern**: Only extract abstraction when you see the same pattern THREE times." | skills/refacter:220 [unchecked]
- Dependence between parts is graded by strength, and the farther apart two parts are, the weaker it must be | "**Rule**: As distance increases, use weaker forms" | skills/refacter:273 [unchecked]
- Faults hide in regular data and show in irregular data | "Regular spacing hides domain mismatches; irregular spacing reveals bugs" | skills/data-visualization:99 [unchecked]

## From T1-27-agent-kernel-mcp

- Parallel work declares its barrier (all, any, majority, quorum) and what happens at timeout (fail, continue, retry) | "- majority        # Proceed when >50% complete" | kernel/schema.yaml:380 [ok]
- How parallel results are combined is a named strategy (union, weighted merge, vote, consensus, first wins) with a declared tie-break | "default: higher_confidence_wins" | kernel/schema.yaml:2201 [ok]
- An abstraction is extracted only on the third sighting | "**Pattern**: Only extract abstraction when you see the same pattern THREE times." | skills/refacter/SKILL.md:220 [ok]
- Coupling is graded by kind, and the further apart two parts are, the weaker the coupling allowed | "**Rule**: As distance increases, use weaker forms" | skills/refacter/SKILL.md:273 [ok]

## From T1-29-org-brain

- Every transition is one of three kinds | "Kinds: valid (the normal path), failure (something went wrong and the person sees it), prohibited (an action the workflow must refuse)." | ST/iso-slack-state-transitions.md:12 [ok]
- Every step has the same seven core states; extras are added after | "Every step has the same core: 01 running, 02 refused without a card, 03 card, 04 revision requested, 05 approved and recording, 06 recording blocked, 07 rejected; extra states follow from 08." | ST/iso-slack-state-transitions.md:11 [ok]
- A transition is described by trigger, who, guards, effects and where it goes on failure | "each transition's trigger (as an event), who may do it, its guards, its effects, and where it goes on failure" | ST/iso-slack-state-transitions.md:8 [ok]

## From T1-30-org-brain

- A list of tolerated old breaches may only shrink. | "It only shrinks: an entry that no longer matches a comment fails until it is removed" | K/README.md:93 [unchecked]
- A move between stores is made in steps, each proven equal first. | "The move is made in steps, each proven before the next" | K/decisions/CD-071.md:19 [ok]

## From T2-32-karant

- A pre-agreed ladder of fallbacks for live work: slice ships; a stall is named and written as the next step; fall back to a prepared house example | "A named blocker is a better demo than a faked success." | docs/outreach/cohort/session-plan.md:209 [ok]
- Research agents are briefed by search strategy: product-research, person-anchored, community-subscription, paper-lead branching | "Each is briefed *by type*, which is the whole point of naming them" | docs/outreach/cohort/session-plan.md:238 [ok]
- A survey of an outside tool ends in "do not adopt, steal these ideas", with convergence counted as evidence the shape is right, not a reason to adopt | "Do not adopt. Steal two ideas." | docs/record/activegraph-scout-2026-0920.md:69 [ok]

## From T2-33-karant

- Standing on a rung without proof of the rung below is a named fault; each rung states proof to climb and risk if climbed early. | "sitting at rung N with no proof of rung N-1 — fragile by construction" | docs/record/recon-computer-use-2026-0904.md:390 [ok]

## From T2-35-karant

- Mapping an outside workflow onto your own model: three tests first, then record what does not fit as residue (defect, question, grammar strain) | "Recorded rather than worked around, per the skill." | docs/record/speed-to-lead-mapping-2026-0907.md:274 (tests :28-38) [ok]
- A mapping that claims every slot is filled cannot be wrong, so it says nothing | "Claiming all eleven stations would have made the mapping unfalsifiable." | docs/record/speed-to-lead-mapping-2026-0907.md:26 [ok]

## From T2-37-ss-automation

- A pattern is extracted only after several like observations exist, by a named command run over them; one case is not a pattern | "After 3 similar timeouts:" ; "`/abstract` - Extract patterns from multiple observations" | .claude/observations/README.md:368, :414 [unchecked]
- Four named ways to run agents in parallel, with their sync rules (barriers) and ways to merge results (union, weighted merge, vote, consensus) | "- Barrier types: all_complete, any_complete, majority, quorum" | .claude/reports/2026-01-22-multi-agent-implementation.md:105 [ok]
- How strong a dependency may be depends on distance and on how many parties share it: strong inside a boundary, weak across it | "  - Weaken connascence as distance increases" | .claude/journals/architecture/2025-12-24-connascence-as-unified-coupling-framework-boundary-principles-and-cohesion-coupling-resolution.md:63 [ok]

## From T2-38-ss-automation

- An agent fills a fixed frame and never invents the structure or the strategy | "Each agent fills a framework. No agent invents structure or strategy." | .claude/skills/agency-copywriting/SKILL.md:39 [ok]
- A choice is made by a declared procedure: inputs, scoring, tie-break order, and an output that carries its rationale | "Angle selection is NOT creative brainstorming." | .claude/skills/agency-copywriting/frameworks/angle-system.yaml:3 [ok]
- Before building, look for the instrument that already exists; a custom one is the last resort and owes a written reason and an owner | "Research framework docs FIRST, implement custom LAST" | .claude/skills/data-visualization/FRAMEWORK-PATTERNS.md:307 (owner: same file :203) [ok]
- Three parts: a working copy that changes, numbered snapshots that never change, and a named pointer moved in one step; going back is moving the pointer | "Instant rollback (point alias to previous version)" | .claude/skills/deployment/SKILL.md:109 [ok]
- A change is exposed in steps, with a stated threshold that reverses it by itself | "Roll out new version to 10% of traffic, monitor, then increase." | .claude/skills/deployment/ZERO_DOWNTIME.md:326 (reversal at twice the old error count: same file :384) [ok]
- Lowering in five named levels (intent, meaning, pattern, technology, artifact), with the pipeline, the declarative knowledge and the procedural skill kept apart, so a new domain changes nothing in the pipeline | "DSLP Core requires **no modifications** - it's domain-agnostic." | .claude/skills/dslp-core/instructions.md:348 [ok]
- Raising: from an observed artifact back up to a specification of meaning, then to a named pattern | "Extract semantic specs from existing sites (e.g., GigRadar.io)" | .claude/skills/domain-web-animation/skill.yaml:120 [ok]

## From T2-39-ss-automation

- Many like experiences are folded by the system itself into one higher pattern that carries its success rate and sample size | "Consolidate similar experiences into patterns" | .claude/skills/reasoningbank-agentdb/SKILL.md:175 [ok]
- Learned memory is kept at three heights: the concrete case, the pattern across cases, the general principle | "Organize memories by abstraction level" | .claude/skills/reasoningbank-agentdb/SKILL.md:331 [ok]
- How strongly two parts depend on each other has named grades; the farther apart the parts, the weaker the grade allowed | "As distance increases, use weaker forms" | .claude/skills/refacter/SKILL.md:292 [ok]
- An abstraction is extracted only on the third sighting | "Only extract abstraction when you see the same pattern THREE times." | .claude/skills/refacter/SKILL.md:239 [ok]

## From T2-40-ss-automation

- Each loop type and each skill name each other, so a skill says which loop it runs and the loop says which skills use it | "Skills declare which loops they use (research = meta-loop, refactor = retrying + synchronize)" | .claude/specifications/workflow/2025-12-27-integrate-loops-into-thinking-process-architecture.md:397 [ok]
- A loop is classified twice: by learning level (stable theory) and by purpose plus who triggers it (automatic, semi-automatic, manual, periodic) | "Primary: Learning Level (stable, theory-grounded)" | .claude/specifications/workflow/2025-12-27-feedback-loop-documentation-with-metacognitive-awareness.md:169 [ok]
- The kind of problem is classified first, and the kind picks the method | "Templates encode expert knowledge (what to check for each type)" | .claude/specifications/workflow/2025-12-24-bug-hunt-command-for-investigating-various-types-of-bugs.md:522 [ok]
- Look at the live state first, then act on what was seen | "Reconnaissance-then-action" | .claude/skills/webapp-testing/SKILL.md:49 [ok]
- A fix for one incident is generalized into a pattern, and the older narrow skill becomes one instance of it | "Supersedes: `google-docs-access` skill (which is now a specific instance of this pattern)" | .claude/skills/url-semantic-transformation/SKILL.md:284 [ok]

## From T2-41-ss-automation

- One incident's check record is lifted into a numbered principle, with status "generalized" and the first case kept as the canonical example | "status: generalized" | .claude/validations/2026-01-03-test-coverage-gap-principle.md:6 [ok]

## From T2-44-ss-automation

- Staging slot, immutable snapshots and a pointer: new work lands where users do not see it, is tested there, and the pointer moves only on a pass; undoing is moving the pointer back | "If tests fail, alias is NEVER updated → users see no errors" | docs/deployment/TELEGRAM_DEPLOYMENT_RUNBOOK.md:56 (rollback at :57) [ok]
- The source itself names one pattern recurring in two mechanisms | "Mirrors Lambda $LATEST vs "live" alias pattern" | docs/deployment/WORKFLOW.md:108 [ok]

## From T2-45-ss-automation

- A fixed ladder of five layers takes a request from plain words down to a made thing, and every rung can be looked at and changed. | "Each layer is explicit, inspectable, and modifiable." | dslp_report.txt:44 [ok]
- The five rungs are named: intent, semantic specification, pattern plan, implementation plan, artifacts. | "L0 — Natural Language Intent / L1 — Semantic Specification (domain-shaped meaning) / L2 — Pattern Plan … / L3 — Implementation Plan … / L4 — Artifacts" | dslp_report.txt:38-42 [ok]
- The same ladder is reused in every field; only the "domain pack" changes (its schema, its pattern library, its backends, its mapping rules). | "A fixed, universal pipeline of semantic layers. / Domain-specific knowledge packs that implement these layers." | dslp_report.txt:21-22, 51-55 [ok]
- A pattern record has four parts: a name, rules for when it applies, parameters, and the plain phrases that call it up. | "Patterns have: - Names - Applicability rules - Parameters - Natural-language triggers" | dslp_report.txt:92-96 [ok]
- A pattern is kept free of any one technology; the choice of technology is a later, separate step that stays declarative. | "Patterns are implementation-neutral" ; "This plan remains declarative." | docs/patterns/web-motion-patterns.md:5 ; dslp_report.txt:113 [unchecked]
- A catalogue entry for a pattern has a fixed form: id, category, complexity, backends, description, picture of behaviour, trigger phrases, parameters with default and range, variants written as changes to the base, examples, best practices, performance notes, real cases. | "Natural Language Triggers" ; "changes:" | docs/patterns/web-motion-patterns.md:26-66, 68-76 [unchecked]
- Patterns combine into larger ones, and the catalogue shows which were combined. | "Patterns can be combined for complex animations" | docs/patterns/web-motion-patterns.md:722 [ok]
- A new pattern enters the catalogue by four steps (write the record, write the generator, test it, document it); a missing one is asked for with behaviour, reference and use case. | "Found a new pattern not in this catalog? Here's how to add it" | docs/patterns/web-motion-patterns.md:769, 833-842 [ok]
