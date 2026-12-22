# Source pack: 0 Meaning and language

136 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- A definition is quoted, never reworded | "A paraphrase of a definition is a new definition." | agents/recon.md:32 [ok]
- Every report has a "could not establish" part, present even when empty | "A section for it, always present, even when empty." | agents/recon.md:28 [ok]
- A page is written for a reader who saw none of the conversation | "A page only its author's conversation can decode is not delivered." | sk/explain-visually/SKILL.md:50 [ok]
- A glossary records the framings it rejected, with the reason | "**Depth as ratio of implementation-lines to interface-lines** (Ousterhout): rewards padding the implementation" | sk/codebase-design/SKILL.md:107 [ok]
- A thing seen once is described the long way, not named | "Name it when a second instance exists AND the one-door question is answered." | sk/map-workflow/SKILL.md:116 [ok]
- A reader's wrong answer may be the document's fault | "a wrong answer is evidence about the document as much as about the reader" | sk/quizz/SKILL.md:59 [ok]
- A learner's glossary takes a term only once the learner can use it | "Add a term only when the user understands it." | sk/teach/GLOSSARY-FORMAT.md:29 [ok]

## From T1-02-karant

- A concept must be grounded (brought by the reader, or introduced earlier) before any passage leans on it; the unit is the concept, not its word | "Every **concept** has to be **grounded** before a beat can lean on it: the audience either walked in knowing it or met it in an earlier beat." | S/writing-beats/SKILL.md:27 [ok]
- Reading order is a reachability graph: a passage is reachable only when all it requires is grounded | "picking a beat that grounds concept X unlocks every beat that was waiting on X" | S/writing-beats/SKILL.md:36 [ok]
- What is assumed versus what is taught inside the text is the main lever, with a cost on both sides | "Demand too much up front and you shut out readers who don't have it; ground too much inside and the early beats drown in definitions." | S/writing-beats/SKILL.md:38 [ok]
- Writing has two separate phases, explore (collect, no structure) and exploit (commit to a structure) | "This is pure **explore**: widen the space of what could be written without committing to structure — committing is _exploit_, a separate skill's job." | S/writing-fragments/SKILL.md:9 [ok]
- One coined word or metaphor that the whole piece hangs on is the most valuable thing to find early | "name the right one in explore and it shapes the structure, the transitions, and the title later" | S/writing-fragments/SKILL.md:38 [ok]
- An editor prefers no change to an uncertain one; a detector's hit is a candidate, never permission to edit | "A scanner match alone never authorizes an edit." | U/core-contract.md:31 [ok]
- A hedge can be the content: a cautious-looking phrase may carry the claim's scope or legal weight and must survive a rewrite | "a phrase that looks cautious but carries the claim's certainty, exception, or legal burden" | U/packs/pack-register-guards.md:11 [ok]
- The cure has its own tell: stripped, clipped "anti-slop" prose is a fault too | "Concise is not the same as staccato." | U/edit-library.md:415 [ok]
- Repeat the key term; rotating synonyms for one thing is a fault (supports one word, one meaning) | "Repeat the natural word. English prose allows and expects repetition of key terms." | U/taboo-phrases.md:849 [ok]
- Do not give a tool a will in prose; name the mechanism. It is a rule about meaning, not a ban on subject-verb | "A tool doesn't decide, hunt, want, or know; say what it does mechanically" | U/taboo-phrases.md:773 [ok]
- A heading is written last and names what the reader should inspect | "A strong title names the test, mechanism, result, decision, or completion criterion the viewer should inspect." | U/taboo-phrases.md:389 [ok]
- A paraphrase may not weaken a causal claim, drop a quantifier, a condition, a scope word or an approximation marker | "NOT OK: \"A influenced B\" (weaker claim)" | U/fact-preservation.md:53 [ok]
- Writing a concept down is not closing the gap it names | "**capture masquerades as closure**, and a glossary entry with nothing built against it is still open" | WG/sequence.md:121 [ok]

## From T1-03-karant

- A warning text is fixed word for word, because a wording chosen each time can be weakened each time | "a wording chosen per deliverable is a wording that can be softened per deliverable" | CLAUDE.md:524 [ok]
- A status word that other code reads is a contract; renaming it breaks callers silently | "Renaming an RPC status has no compiler behind it and fails in the flattering direction" | CLAUDE.md:89 [ok]
- A stored value is not its display label; an unknown value is shown raw | "an unlisted status is a schema change, and inventing wording for it would hide that" | CLAUDE.md:400 [ok]
- Procedures name concepts; one file alone knows how a tool spells them | "A migration rewrites one column." | docs/adr/0002-tracker-substrate-seam.md:73 [ok]
- Where a document sits says who reads it; how settled it is goes in its header | "Location encodes audience — who reads a file, and when." | docs/agents/issue-labels.md:235 [ok]

## From T1-04-karant

- A word map between two parties is drawn before their work is joined, and the fix differs by where the word appears: spec text, screen text in both languages, text sent to the model | "The three surfaces, because the fix differs per surface" | deltas/chain-merge/d3-term-map.md:25 [ok]

## From T1-05-karant

- When an organization states what it is, every word of its older founding analogy is audited against that one line | "every factory-register word is audited against this line" | AUDIT:22 [ok]
- A vocabulary audit puts every occurrence in exactly one of four buckets (identifier, prose that still fits, legacy prose, dead), ordered by cost to move | "Every occurrence lands in exactly one bucket. The buckets are ordered by how expensive they are to move, cheapest last." | AUDIT:124 [ok]
- An audit classifies and proposes; it does not itself change the text | "It classifies; it does not sweep." | AUDIT:31 [ok]
- A mechanical test tells an identifier from a prose word | "can you put backticks round it and have the thing exist?" | AUDIT:390 [ok]
- Prose that must mention an identifier puts it in backticks and says the concept in words beside it | "The backtick IS the disambiguator, and it is greppable." | AUDIT:403 [ok]
- Two uses of one spelling are two senses when different things would make each untrue | "Because they fail different tests." | AUDIT:376 [ok]
- A borrowed word that has spread into unrelated uses is no longer read as a metaphor, and is kept | "A word that generalised that far is not a metaphor anyone is still reading literally." | AUDIT:190 [ok]
- A person's quoted sentence is never updated to the new vocabulary; only that person restates it | "A quotation is not translated and not modernised; if the wording is to change, the sponsor restates it." | AUDIT:239 [ok]
- A ruling to keep a word is written down too, so the question is not argued again | "the decision is "keep", and it is worth writing down so it is not re-litigated" | AUDIT:423 [ok]
- The reason on an Avoid line can go stale when the framing it cites is retired; keep the avoid, restate the reason | "This is now self-contradicting." | AUDIT:251 [ok]
- The stored names can be ahead of the dictionary, not only behind it | "the schema was *ahead* of the glossary, not behind it" | AUDIT:174 [ok]
- One list of legal values kept in several places is a named fault, separate from whether the list is right | "one vocabulary now has five homes and the fence around them is stapled to history" | RAISE:363 [ok]
- A value can be legal to name without being something that can run | "the things that make a line *runnable* rather than merely *nameable*" | RAISE:547 [ok]

## From T1-06-karant

- Words like "here" resolve wrongly on a second machine, and nothing errors | "A second body does not MISREAD them, it MIS-RESOLVES them — AND THE RESOLUTION SUCCEEDS" | G:451 [ok]

## From T1-07-karant

- A new term must be checked against words being retired; a sweep and a coinage do not check each other | "it never asked whether the new word is one the house is actively retiring" | lessons.md:474 [ok]
- A borrowed term cannot be admitted before its source field is | "Rule the domain first, the term second." | semantic-space-analysis-2026-0906.md:64 [ok]

## From T1-08-karant

- A quotation is verbatim in the source's own language; translated, it stops being a citation. | "a translated quote is not a citation" | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:15 [ok]
- The form of a citation's address depends on the kind of source (eight kinds), and it must point at what the reader can see. | "they index a string the user has never seen" | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:617 [ok]
- A citation that does not resolve is dropped, never shown. | "Unresolvable citations are dropped, not rendered." | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:862 [ok]
- A line number drifts; point at something that can be searched for. | "grep for the call rather than the number" | /home/user/awannaphasch2016/karant/docs/spec/DAYTONA-RUNNER.md:53 [ok]
- The language of the interface, of the evidence, of the question and of the answer are separate choices. | "Two different things, and conflating them breaks one or the other." | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:525 [ok]
- A metaphor's limit is written beside the metaphor. | "Where the metaphor will hurt you" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:97 [ok]
- One word named two live subsystems for months with nothing reconciling them. | "Two live subsystems, one vocabulary, and no paragraph reconciling them." | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:894 [ok]
- A document must not disagree with itself; the reader trusts the half read first. | "trusting whichever half they read first" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:258 [ok]
- A specification has one home. | "a spec that exists in two files is a spec that drifts" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:566 [ok]
- A document names what it does not decide, and each open decision carries a recommendation. | "Open decisions — named, with a recommendation each" | /home/user/awannaphasch2016/karant/docs/spec/DAYTONA-RUNNER.md:83 [ok]
- A superseded document keeps its text, gets a dated warning on top, and says where to start reading. | "Sections 1 through 16 are a dated record of a deleted subsystem" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:7 [ok]
- A wrong statement is corrected inside the document, dated, with the old text kept; saying so in conversation does not count. | "requires the record be corrected out loud rather than in conversation" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:773 [ok]
- A disclaimer is one fixed string, identical everywhere it appears. | "the banner a user saw and the banner the spec mandated were two different texts" | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:1133 [ok]

## From T1-10-karant

- A stored value is not its label; an unknown value is shown raw | "An unknown value prints RAW: an unlisted status is a schema change, and inventing wording for it would hide that" | docs/spec/SPRINTS.md:3485 [ok]
- A quotation is never translated; a prompt is behaviour, not presentation | "Translating a prompt changes behaviour, not presentation" | docs/spec/SPRINTS.md:3571 [ok]
- Model-written prose is marked as such on the page | "Prose that reads like the rest of the document but rests on nothing is how a suggestion becomes a requirement between one meeting and the next." | docs/spec/SPRINTS.md:3212 [ok]
- An unsupported sentence is shown and marked, not hidden or stripped | "three each lie in their own way" | docs/spec/SPRINTS.md:2387 [ok]

## From T1-12-ss-automation

- Three layers of language: a domain language, a specification written in it, a command that acts on the specification | "Specs are instances of DSLPs. Commands operate on specs." | .claude/AGENT-KERNEL.md:80 [ok]
- What a domain is (declared) is kept apart from how to work in it (procedure) | "Domain packs are **declarative** - they define WHAT, not HOW." | .claude/AGENT-KERNEL.md:233 [ok]
- The system, not the person, translates between naming schemes: resolve any given name to its canonical form first, show both names back, ask only when truly ambiguous | "Before ANY ticker-based operation, resolve symbol to canonical form" | abs/decision-2026-01-02-ticker-symbol-resolution.md:147 [ok]

## From T1-14-ss-automation

- Two things are compared by naming the formal relation between them: part-whole, complement, substitution, composition | "**Complement** (`isComplementOf`): Mutually exclusive but exhaustive" | consolidate.md:920-923; README.md:302 [ok]
- "It depends" in a decision record is treated as a fault | "# Check for vague \"it depends\" (anti-pattern)" | check-principles.md:660 [ok]

## From T1-15-ss-automation

- Three levels: a language for a field, a statement written in that language, an operation on the statement | "Layer 2: DSLP (Domain Languages) ... Layer 1: Specification (Instances of DSLPs) ... Layer 0: Commands (Operations on Specs)" | metadata.yaml:31-44 [ok]

## From T1-16-ss-automation

- Several words here carry many senses inside one system: mode, checkpoint, layer and level, confidence | "Each tuple is a **checkpoint** with full context." against "The 5 Checkpoint Types" | commands/step.md:410; commands/run.md:669 [unchecked]

## From T1-17-ss-automation

- Each domain schema carries its own vocabulary and its named quality words, each defined in one line | "idempotent: \"Safe operations are idempotent\" | domain_packs/api_contract/schema.yaml:135-166 (aws_architecture/schema.yaml:226-232) [ok]

## From T1-18-ss-automation

- A domain's vocabulary and grammar is itself a registered thing, one layer above the specs written in it; each spec names the language it is written in. | "Every specification implicitly or explicitly uses a DSLP." | domain_packs/registry.yaml:11 [ok]
- Three layers: the language, a spec that is an instance of the language, and commands that operate on specs. | "Layer 2: DSLP (this registry) - defines WHAT language specs use" | domain_packs/registry.yaml:7 [ok]
- A reader of a spec checks which language it declares before interpreting it. | "Commands that read specs should check the `dslp` field to know" | domain_packs/registry.yaml:503 [ok]
- Languages relate to each other by declared relations: one embeds another, one is verified by another. | "feature_contract specs can embed behavioral_invariant specs" | domain_packs/registry.yaml:472 [ok]
- A review may conclude "change nothing", recorded with the question, the answer and the counter-arguments rebutted. | "**Answer**: **NO - Do not update Thinking Process Architecture**" | evolution/2026-01-03-thinking-architecture-boundary-framework.md:12 [ok]
- If content has no natural section in a document, it does not belong there. | "**No natural fit** → Strong signal it doesn't belong in this document" | evolution/2026-01-03-thinking-architecture-boundary-framework.md:177 [ok]
- Tests for whether a rule is written at the right level: two sentences, stable, no lists, no code, under 25 lines. | "- ✅ Can explain principle in 2 sentences" | evolution/2026-01-03-execution-boundary-verification.md:336 [ok]

## From T1-19-ss-automation

- When knowledge moves up a level it is summarized and linked, not copied | "Entire abstraction copied into CLAUDE.md (instead of summary + link)" | evolution/2026-01-04-claude-md-abstraction-refactoring.md:85 [ok]
- A level rule gets a measurable stand-in (length) and an alarm | "Track CLAUDE.md growth - Alert if any principle exceeds 20 lines" | evolution/2026-01-04-claude-md-abstraction-refactoring.md:473 [ok]
- References run both ways, so the knowledge is a graph | "Bidirectional references create a **knowledge graph** not just a hierarchy." | explorations/2025-12-25-architecture-best-practices-comparison.md:406 [ok]

## From T1-20-ss-automation

- Writing is layered by how often it changes; stable text never depends on volatile text, so each change has one place to go | "**Key innovation**: Layer by change frequency (stable → volatile)" | 2025-12-25-documentation-organization-patterns.md:821 [ok]
- The layers have stated rates: contract monthly, principles quarterly, patterns monthly, guides weekly | "Principles change quarterly → `.claude/principles/`" | 2025-12-25-documentation-organization-patterns.md:520 [ok]
- Two kinds of content: principles (carry across projects, stable) and "material" (paths, commands; local, changes often) | "Principles Travel, Material Doesn't" | 2025-12-26-claude-md-layering-and-skill-compatibility.md:890 [ok]
- A four-part test for what earns a place in always-loaded text | "Would cause bugs if not followed" | 2025-12-26-claude-md-layering-and-skill-compatibility.md:417 [ok]
- Text for a person is read once, top to bottom; text for an agent at work is jumped into. The same subject is written twice only as summary plus link | "Read: Random access (jump to relevant section)" | 2025-12-26-docs-vs-skills-content-boundaries.md:79 [ok]
- Duplication has a rule: name the primary copy; every other copy is a short summary and a link | "Secondary location links to primary" | 2025-12-26-docs-vs-skills-content-boundaries.md:823 [ok]
- What must be updated depends on what kind of thing changed (principle, workflow, convention, new pattern) | "**Principle changed?**" | 2025-12-26-docs-vs-skills-content-boundaries.md:849 [ok]

## From T1-21-ss-automation

- Where a thing is defined and where it is elaborated are two places with one direction | "docs/ elaborates .claude/, not defines it" | what-if/2025-12-27-loops-as-part-of-thinking-process-architecture.md:412 [ok]
- A generic name is safe only where one concept exists | "Generic names work only in **trivial single-concept** scenarios" | what-if/2026-01-04-date-vs-report-date-parameter-naming.md:332 [ok]
- A name can be too specific as well as too general | "\"report_date\" is the sweet spot (specific but not over-specific)" | what-if/2026-01-04-date-vs-report-date-parameter-naming.md:408 [ok]

## From T1-22-ss-automation

- Two concepts are compared by four typed questions, each answered YES, NO or PARTIAL with evidence | "Each relationship type has clear YES/NO/PARTIAL answer" | docs/RELATIONSHIP_ANALYSIS.md:578 [ok]
- The four relations: part-whole, complement, substitution, composition | "\"Is X part of Y or vice versa?\" … \"Do X and Y work together (non-overlapping)?\" … \"Can X replace Y in some/all scenarios?\" … \"Can X and Y be combined/layered?\" | docs/RELATIONSHIP_ANALYSIS.md:40 [ok]

## From T1-23-ss-automation

- Between loose words and an implementation sits a spec in a field's own schema that a person can read and change | "Map natural language vocabulary to schema terms" | docs/dslp-architecture.md:107 [ok]
- A vague word is turned into stated numbers by a named heuristic | "Enhance vague descriptions ("smooth" → 600ms easeOutQuad)" | docs/dslp-architecture.md:359 [ok]

## From T1-24-ss-automation

- A comment that states the intent while the expression beside it says otherwise is a named fault. | "# WRONG: Cron comment says Bangkok but expression is wrong" | tz:234 [unchecked]

## From T1-25-agent-kernel-mcp

- A domain language sits above specifications: the language defines vocabulary and grammar, a spec is an instance, a command acts on the spec; the spec names its language. | "Every specification implicitly or explicitly uses a DSLP. This registry makes the DSLP explicit." | registry:11-12; CLAUDE:426 [unchecked]
- Intent is lowered in five named steps, from words to artefacts, and can be raised back from an existing thing. | "L0: Natural Language Intent ... L4: Artifacts (code, configs, diagrams)" | CLAUDE:476-483, 537-550 [unchecked]
- Each domain language carries a status and a maturity (production, experimental, concept). | "status: planned / maturity: concept" | registry:203-204 [unchecked]

## From T1-26-agent-kernel-mcp

- Three layers: a domain language, a specification written in it, commands that act on the specification | "The DSLP defines the vocabulary/grammar; the spec is an instance;" | commands/metadata.yaml:428 [ok]
- A column carries its meaning inside the schema, and columns without one can be found by query | "Column names alone can be semantically ambiguous:" | skills/database-migration:172 [unchecked]
- A real fault from one unexplained word ("date") | "Root cause: Semantic confusion about what \"date\" field represents" | skills/database-migration:184 [unchecked]

## From T1-27-agent-kernel-mcp

- A fixed path from a wish in plain words down to made things, in five levels | "L2: Pattern Plan (named reusable solutions)" | principles/core-principles.md:177 [ok]

## From T1-28-org-brain

- A word is admitted at its first misunderstanding, not ahead of need (the planned books define ahead) | "A term gets an entry the first time it is understood two ways; nothing is defined ahead of need." | GLOSSARY.md:3 [ok]
- Only words special to this project get entries | "Only include terms specific to this project's context." | SK/domain-modeling/GLOSSARY-FORMAT.md:30 [ok]
- The dictionary is sharpened in conversation: challenge the word, invent an edge case, check the code | "challenging terms, inventing edge-case scenarios, and writing the glossary and decisions down the moment they crystallise" | SK/domain-modeling/SKILL.md:10 [ok]
- Own files contradict each other on deleting a superseded decision | "delete the old ADR. Git keeps it." against "Records are appended, never deleted" | SK/domain-modeling/ADR-FORMAT.md:28 and :3 [unchecked]
- Own files use words the glossary lists under Avoid | "given by a judge other than the run itself" (judge is avoided at :110); "Each step agent's instructions" (step agent avoided at :45)" | GLOSSARY.md:193; AGENTS.md:9 [unchecked]
- "Decision record" names three things: a CD-nnn knowledge record, a writer's log of questions and answers, and the signed record of a gate decision | "the writer's decision record: each question asked, the answer, and who decided" | AA/README.md:29 (also GLOSSARY.md:281; docs/agent-delegation.md:159) [unchecked]
- "Run record" names three things: the bus scoreboard row, the step-run log line, and a run's messages | "The run record is the scoreboard." | BUS:139 (also AA/subagent-execution.md:19; SK/investigate-run/SKILL.md:16) [unchecked]

## From T1-29-org-brain

- Internal vocabulary is kept out of documents written for a client | "Do not put factory terms in the plan." | HS/draft-plan/SKILL.md:7 [ok]
- Text imported from elsewhere stays unchanged; local differences live in a separate file that wins | "karant.ai-specific differences belong in `karant-team`, not in the imported files" | harness/README.md:272 [ok]

## From T1-30-org-brain

- Vocabulary is set per audience: some words must not reach a client. | "Terms that do not belong in a client plan" | K/guidelines/project-plan.md:12 [ok]
- Id prefixes mean several things: D- is an owner decision (K/README.md:60), a design candidate (architecture-design.md:16), a defect (write-system-tests SKILL.md:23) and a register decision (web-design-spec SKILL.md:77); R- is a risk and a role; F- is a finding and a principle (F6, F7). | "`### D-nnn` entry that compares at least two options" | K/guidelines/architecture-design.md:16 [ok]
- Phase and step change places: in CD-037 a phase is the building block; in CD-046 a phase is a heading over steps. | "The steps are listed under phase names, in the workflow's order" | K/decisions/CD-046.md:24 [ok]

## From T1-31-org-brain

- A rule's reach is its audience: "agents never merge" is written for audience delivery, yet says "Agents" alone, which the glossary forbids | "Agents open pull requests and never merge them." | knowledge/standards/STD-GOV-002.md:12 (against GLOSSARY.md:11) [ok]
- Detail lives in one document and is not repeated in the one above it | "ไม่กำหนดรายละเอียดซ้ำใน TOR" | TOR.txt:74 [unchecked]
- The dictionary's own admission rule: an entry only when a word has been understood two ways | "A term gets an entry the first time it is understood two ways; nothing is defined ahead of need." | GLOSSARY.md:3 [ok]
- A standard uses "snapshot" for a dated copy, while the glossary lists snapshot under Avoid for Projection | "A snapshot is never edited; a refresh is a new dated snapshot." | knowledge/standards/STD-SEC-004.md:12 (against GLOSSARY.md:357 "- **Avoid:** snapshot, cache") [ok]

## From T2-32-karant

- A project glossary overrides the general meaning inside that project, and each entry records who said so, in their words, when, and how long it holds | "a global vocabulary used inside a client project produces confident wrong meanings" | docs/outreach/yuanta/glossary.md:17 [ok]
- Candidate terms wait on a bench and get a verdict (mint-ready, amend, defer) from counted, dated instances | "6 instances; ratified-for-capture by Anak 09-07" | docs/record/bench-recon-2026-0908.md:18 [ok]
- A description names its readers and their concerns, and each view says which concern it answers for which reader | "Each identified concern must be framed by at least one viewpoint." | docs/record/arch-views-scout-2026-0903.md:52 [ok]
- A research note sorts every statement into found (with source), inferred, or searched for and not found | "NOT FOUND (searched for, absent from every reachable source)" | docs/outreach/wannaphas/business-research-2026-0904.md:63 [ok]
- A requirement is the quoted clause; the writer's reading of it is kept apart and marked, so the reading can be corrected without touching the requirement | "A requirement with no ToR quote behind it is an assumption, and it is labelled as one." | docs/outreach/wewebplus/scope.md:38 [ok]

## From T2-34-karant

- A short word of taste works only with a fixed, human-written meaning loaded before the agent acts | "an adjective with nothing behind it is just a nicer prompt." | docs/record/scouting-taste-deliverables-2026-0917.md:46 [ok]

## From T2-35-karant

- A report labels what the source says, what the writer reads into it, and what the writer recommends, as three things | "The recommendation, stated as a recommendation and not as a finding." | docs/record/settings-sync-recon-2026-0921.md:868 (also typesafe recon :467-470) [ok]
- Rehearse only the safe sentence, and prefer wording that forces a check to stay true | "Under stage pressure, the first-listed sentence is the one that comes out." | docs/reports/demo-arc.md:67 (:86-89) [ok]

## From T2-38-ss-automation

- A method for finding a component's things and links from its description: nouns give entities, verbs give relations, then map to the primitives | "Step 1: Identify Nouns (Entities)" | .claude/skills/agent-kernel-management/SKILL.md:218 [ok]
- Each level of content has a size budget, checked | "L1 content: ≤20 lines per principle" | .claude/skills/agent-kernel-management/SKILL.md:313 [ok]
- Links between skills are of two declared kinds, must-load-first and works-well-with, and form a graph | "**depends_on**: Skills that MUST be available (loaded before this skill)" | .claude/skills/README.md:443 [ok]

## From T2-39-ss-automation

- A meaning held only in people's heads is a kind of coupling; naming it weakens the coupling | "Connascence of Meaning - magic numbers require shared understanding" | .claude/skills/refacter/REFACTORING-PATTERNS.md:90 [ok]
- Labels: one value per category, categories independent of each other, few per item | "Mutually exclusive within category" | .claude/skills/task-managing/SKILL.md:190 [ok]
- Three tests of a sentence: "So what?", "Who, What, When", and the grandmother test | "Could your grandmother understand this?" | .claude/skills/sales-landing-page/COPYWRITING-PRINCIPLES.md:398 [ok]

## From T2-40-ss-automation

- One file is the canonical home of a structure and a second file elaborates it with cases; the second says so in its first paragraph, and nothing is written in both | "No duplication (Section 11 = structure, docs/ = examples)" | .claude/specifications/workflow/2025-12-27-integrate-loops-into-thinking-process-architecture.md:641 [ok]

## From T2-41-ss-automation

- One word can name a practice and the tool that formalises it; a claim about "use" must say which, and the dispute is then about definition, not fact | "The semantic ambiguity makes this a definitional question rather than a factual one" | .claude/validations/2025-12-30-consolidate-never-run-claim.md:135 [ok]

## From T2-42-ss-automation

- The words used for a mechanism carry a structure with them; a hierarchy and a failure were read into code that has neither, and the diagnosis followed the words. | "\"Main path\" / \"Default path\" (implies hierarchy)" | .claude/validations/2026-01-04-pdf-generation-two-path-understanding.md:309 [ok]

## From T2-43-ss-automation

- An example in a prompt teaches more strongly than a rule; a wrong habit in an example is copied | "Prompt examples show actual numbers, LLM learns to output numbers directly" | docs/ONBOARDING_PROMPT_ENGINEER.md:664 [ok]

## From T2-45-ss-automation

- A quality word (stable, moderate, high, extreme) is tied to a declared range of the number, so the word itself can be checked. | "Verifies that qualitative interpretations match quantitative thresholds" | docs/tmp/FAITHFULNESS_SCORING.md:38-44 [ok]
- Emphasis is used up by repetition: many "critical" marks make each one weaker. A rule is stated once, in one place. | "Excessive emphasis markers (CRITICAL, MUST, IMPORTANT) can cause "instruction fatigue" and reduce effectiveness" | docs/prompting/IMPROVEMENT_RECOMMENDATIONS.md:54 [ok]
- Writing rule for reports to people: the story carries the numbers, and each number is explained by what it implies. | "Narrative supported by numbers, not numbers with explanation" ; "Explain WHY things matter (implication), not just WHAT they are (description)" | docs/tmp/COMPLIANCE_RULES_ANALYSIS.md:81, 86 [unchecked]
