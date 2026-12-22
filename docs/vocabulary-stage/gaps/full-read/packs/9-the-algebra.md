# Source pack: 9 The algebra

16 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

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
