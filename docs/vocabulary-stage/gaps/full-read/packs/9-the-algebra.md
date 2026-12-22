# Source pack: 9 The algebra

27 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-03-karant

- A new abstraction is built first and must reproduce exactly what it replaces before anything depends on it | "A DSL built with no consumer is designed against imagined needs" | docs/adr/0005-parity-first-dsl-adoption.md:10 [ok]

## From T1-04-karant

- Every pattern in the catalogue reduces to four declarations | "all compile down to some arrangement of `parties`, `authority`, `performers`, and `independentOf`" | coordination-patterns-2026-0901.md:429 [ok]

## From T1-06-karant

- Named primitives become executable by being compiled; composing them yields new concepts | "name it -> control it -> DEPLOY it" | G:304 [ok]
- Mechanisms become an algebra only when they compose by laws | "an algebra without laws is automation wearing a math word" | G:443 [ok]

## From T1-14-ss-automation

- A command may leave its domain open and bind to one when it runs | "domain: polymorphic  # Binds to detected domain at runtime" | design.md:16 [ok]
- Five rungs from a wish to a made thing: intent, semantic spec, pattern plan, implementation plan, artifacts; the ladder can also be climbed upward from an existing thing | "Parse natural language intent (L0→L1)" "Reverse-engineer semantic specification (L1)" | animate.md:61-64, 85 [ok-elsewhere]

## From T1-15-ss-automation

- Commands sorted by what they are: cannot be split, an ordered chain, another name, works on a spec, makes a file, a helper, controls others | "primitive ... composite ... alias ... spec_command ... output_mode ... utility" | metadata.yaml:62-67; meta :806-811 [ok]
- One command, bound to its field only when run | "domain_polymorphic: Binds to detected domain at runtime" | metadata.yaml:50-52 [ok]

## From T1-17-ss-automation

- The relation between two concepts is tested on four named kinds, after listing what they share and where they differ | "Part-Whole Relationship … Complement Relationship … Substitution Relationship … Composition Relationship" | commands/what-if.md:1089-1114 [ok]

## From T1-18-ss-automation

- Stepwise lowering of abstraction: intent, semantic spec (L1), pattern plan (L2), implementation plan (L3), artifact; the choice of carrier happens at one named step and a person may override it. | "Backend selection happens at L2→L3 transition" | domain_packs/web-motion/backends.yaml:212 [ok]

## From T1-19-ss-automation

- Two concepts are compared by four fixed relations | "Eliminates \"it depends\" answers by applying 4 fundamental relationship types" | evolution/2026-01-04-principle-first-architecture-complete.md:287 [ok]

## From T1-20-ss-automation

- In a derivation the reasoning is stored as data, in a fixed GIVEN / AND / THEREFORE form, so it can be queried and audited | "Key Insight: \"The BECAUSE is Data\" | 2026-02-01-traceable-derivation-pattern.md:103 [ok]
- Each link from a rule to an axiom says what that axiom contributes | "derives_from: [{axiom: AxiomID, contribution: string}]" | 2026-02-01-traceable-derivation-pattern.md:96 [ok]
- A derivation graph needs two indexes: from concept to its foundations, and from situation or keyword to the concepts | "Discovery requires knowing what you're looking for" | 2026-02-01-traceable-derivation-pattern.md:318 [ok]
- Too many axioms is a named fault, the mirror of a chain with no axiom | "Everything is an axiom; nothing derives" | 2026-02-01-traceable-derivation-pattern.md:322 [ok]
- The test for when to use a derivation graph: knowledge that builds on itself, as against a flat list | "When you can ask \"WHY does X exist?\" and the answer references other concepts" | 2026-02-01-traceable-derivation-pattern.md:241 [ok]

## From T1-22-ss-automation

- A primitive is admitted on three tests, and the candidates that were refused are listed with the reason (Kind, Time, Space) | "1. **Irreducibility** - Cannot be defined in terms of other primitives" | docs/adr/011-eleven-primitive-ontology.md:65 [ok]
- Time is deliberately not a primitive in this source | "**Time**" | docs/adr/011-eleven-primitive-ontology.md:90 [unchecked]
- A formalism for a model reader is sized differently from one for a machine reasoner | "Claude IS the reasoner - doesn't need formal inference rules" | docs/adr/011-eleven-primitive-ontology.md:199 [ok]

## From T1-27-agent-kernel-mcp

- A property is true in any domain (null) or bound to one domain, and the binding can happen at run time | "description: \"null = domain-agnostic, Domain = domain-specific\" | kernel/schema.yaml:124 [ok]

## From T2-33-karant

- Compare by identity first; what is left after an equivalence test is the cost of moving. | "partition by identity → test the remainder for behavioral equivalence → surviving contrast = migration cost" | docs/record/recon-identity-equivalence-2026-0904.md:112 [ok]
- Four typed relations between two things replace "it depends". | "part-whole, complement, substitution, composition" | docs/record/recon-identity-equivalence-2026-0904.md:63 [ok]
- A concept and its code are tested for sameness by compiling to identical bytes. | "is already an identity-equivalence test in miniature" | docs/record/recon-identity-equivalence-2026-0904.md:109 [ok]

## From T2-37-ss-automation

- When the reader is itself the reasoner, keep the typed structure and drop the formal inference rules | "5. OWL structure without OWL overhead - Claude is the reasoner" | .claude/journals/architecture/2026-01-20-eleven-primitive-ontology-for-agent-kernel.md:81 [ok]

## From T2-40-ss-automation

- Two things are related in one of four named ways: part-whole, complement, substitution, composition | "Missing relationship analysis (part-whole, complement, substitution, composition)" | .claude/specifications/workflow/2025-12-26-enhance-what-if-as-comparison-command.md:18 [ok]
- A new command that is a subset of an existing one is not added; the existing one is widened | "Creating separate `/compare` command → Rejected (creates overlap)" | .claude/specifications/workflow/2025-12-26-enhance-what-if-as-comparison-command.md:709 [ok]
- A tool that maps one way calls for its inverse: file to effects, and task to files | "/locate: f⁻¹(y) → x    (task → files, range → domain)" | .claude/specifications/workflow/2025-12-28-implement-locate-command.md:619 [ok]
