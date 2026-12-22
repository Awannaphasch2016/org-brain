# 9. The algebra

- Poles: the general statement | the concrete case
- Question: From what are these books built, and what must always hold of it, whatever happens?
- Opening quote: "If every new concept requires a new name, you have a glossary, not an algebra." | karant/docs/record/bending-semantic-space.md:47-48
- After reading: A reader can say of any word whether it is given, a root or built and by which operation, can trace any lemma back to the axioms and entries it is derived from or to the script or database rule that keeps it, and can move a statement one level up or down while naming what the move kept and what it lost.
- Uses words from: 0, 1, 2, 3
- Parts: I. Starting notions (9.1) · II. Axioms (9.2 to 9.5) · III. Definitions (9.6 to 9.17) · IV. Lemmas (9.18 to 9.24) · V. Notes (9.25 to 9.26)

## Sections

### 9.1 Two sets of starting notions have been proposed, and the owner has not yet chosen between them
- Kind: note
- Asks: Which notions does this book start from, and is that settled?
- Situation: Book 1 ends by naming four words it never defined (same, happen, say, so) and says Book 9 sets them out in full. SS Automation, the owner's earlier project, starts from a different list: eleven "primitives". A reader who opens both cannot tell which list this book rests on.
- Structure: Set A, the seven givens of Book 0: same, happen, say, so, may, want, can; each is a word used and never defined, and none is an entry. Set B, the eleven primitives of SS Automation: Entity, Property, Relation, Constraint (what exists); State, Event, Process, Context (what happens); Function, Identity, Modality (how to reason); each is a kind of thing with a typed form. Side by side: "same" meets Identity and "happen" meets Event; say, so, may, want and can have no partner in Set B (the nearest are Modality for "so" and Constraint for "may"); Entity, Property, Relation, State, Process, Context and Function have no partner in Set A, and the nearest things in these books are Book 1's four roots and the labelled lines of an entry. Set B refused Time, Kind and Space by name; Set A has no list of the refused. This section chooses neither.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: org-brain/docs/vocabulary-stage/ENTRY-FORM.md:36; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:81; ss-automation/docs/adr/011-eleven-primitive-ontology.md:30-57; org-brain/books/1-identity-and-record.md:112-120
- Analogy: "atoms of the ontology" | ss-automation/.claude/CLAUDE.md:266
- State: part: both sets are written down, each in its own project; the owner's ruling between them is not made
- Links: 0.16; 1.18; 1.19; 9.6; 9.7
- Leans on: entry (0.5); book (0.8); given (0.16); event (1.2); entity (1.3); identity (1.13); project (7.3); root (9.7); context (11.4)

### 9.2 What has happened cannot be made not to have happened
- Kind: axiom
- Asks: Why can nothing later remove or rewrite what happened?
- Situation: On Tuesday the customer rejects the design they approved on Monday, and a later ruling says the approval "never counted". It looks as if a later act has undone the earlier one.
- Structure: Grounds: the later act is a second thing that happened. It changes how things stand, not whether the first thing happened: after Tuesday it is still true that the customer approved on Monday, and Monday's work can only be explained if that is kept. The case refines the axiom and does not refute it: what a later act can overtake is a standing, never a happening. A second refinement: the axiom is about what happened, not about the line that records it, which can be wrong (9.4).
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: A10
- Sources: org-brain/books/1-identity-and-record.md:19-31; org-brain/books/1-identity-and-record.md:116; karant/CONTEXT.md:3055-3066; ss-automation/.claude/kernel/axioms.yaml:16-20
- Analogy: "append-only is an algebra with subtraction removed on purpose" | karant/CONTEXT.md:590-591
- State: part: Book 1 states the sentence; its grounds and the case against it are written nowhere
- Links: 1.1; 1.2; 9.8; 9.18
- Leans on: record (1.1); approval (3.11); axiom (9.8)

### 9.3 The same one stays the same one, whatever is said about it
- Kind: axiom
- Asks: What makes a thing the same thing when everything said about it has changed?
- Situation: A project is renamed, its people replaced, its deadline moved and its brief rewritten, until nothing said of it in March is true in May. SS Automation defines sameness by the properties that must match, and Karant avoids the word "entity" because for it a thing is "nothing deeper than its matured property bundle". On that view the May project is a different project.
- Structure: Grounds: sameness over time is not read off what is said about a thing; it is kept. The thing was set up once, as one thing, with a mark that means nothing, and every line about it carries that mark; otherwise no two records could be known to be about the same one. The case refines the axiom: it covers one thing over time. Whether two different things (a copy and its original) count as the same is another question, answered only under a declared test (2.13 and 9.17), and that is where SS Automation's matching properties belong.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: A10, B1
- Sources: org-brain/books/1-identity-and-record.md:33-41; org-brain/books/1-identity-and-record.md:117; ss-automation/docs/adr/011-eleven-primitive-ontology.md:93-105; karant/CONTEXT.md:3242-3252
- Analogy: none
- State: part: Book 1 states the sentence; its grounds and the case against it are written nowhere
- Links: 1.3; 2.13; 9.17; 9.19
- Leans on: record (1.1); entity (1.3); sameness (2.13); brief (6.19); project (7.3); axiom (9.8)

### 9.4 Saying that something is so does not make it so
- Kind: axiom
- Asks: Why is a sentence never kept as if the system itself knew it?
- Situation: The customer presses Approve and a line appears; here the saying and the doing are one act, and the line cannot be wrong about whether they approved. And when the owner rules that a word means one thing, it means that from then on. In both cases saying seems to make it so.
- Structure: Grounds: a system does not know things; it has only that someone, at some moment, said that something was so. A login reported as verified from one machine was false on the real one, and a line saying "healthy" stayed in a file two days after the site went down. The cases refine the axiom: where the saying is itself the act, what is kept is the record of the act, not a word about it; and where a ruling makes something so, it does so by authority (3.2), not by being said.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: A10
- Sources: org-brain/books/1-identity-and-record.md:85-99; org-brain/books/1-identity-and-record.md:118; ss-automation/.claude/kernel/axioms.yaml:61-76; karant/docs/record/bending-semantic-space.md:65-87
- Analogy: "A cast is a promise, not a check." | karant/CLAUDE.md:231
- State: part: Book 1 states the sentence; its grounds and the case against it are written nowhere
- Links: 1.16; 2.1; 3.2; 9.20; 9.23; feeds 16.3
- Leans on: record (1.1); rule (3.18); axiom (9.8)

### 9.5 What is true in general is not yet known in the case, and what is seen in cases is not yet known in general
- Kind: axiom
- Asks: Why are moving a statement up and moving it down real steps, each of which can go wrong?
- Situation: In Karant the word "gate" means a row of one table, "because authority enforced by a table with no escape clause is what the word means — move the row and the term loses its sense". Here the general word and the concrete thing seem to be one, with no step between them.
- Structure: Grounds: an AI agent that knew the rule "validate before use" still called a tool it had never used without reading its documents ("The principle existed; the instantiation did not"), and three faults fixed one at a time were one fault, which "is invisible from inside any single incident". The case refines the axiom: where the concrete thing is part of what the word means, the definition names it and there is no level above to move to; where it is only what carries the word today, the two levels are distinct and the step between them has to be made.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: A10
- Sources: ss-automation/.claude/kernel/axioms.yaml:186-208; ss-automation/.claude/CLAUDE.md:406-415; karant/CONTEXT.md:32-41; karant/.claude/skills/why/SKILL.md:56-61
- Analogy: none
- State: planned
- Links: 0.6; 9.13; 9.14; 9.16; 9.22; 9.23; feeds 11.24 and 12.1
- Leans on: term (0.3); definition (0.6); level (0.19); statement (1.16); gate (3.16); rule (3.18); step (7.7); reading (8.1); axiom (9.8)

### 9.6 A given is a word used without a definition, admitted on three tests
- Kind: definition
- Asks: Which words do these books use without defining, and how does a word get onto that list?
- Situation: Someone proposes to add "time" to the undefined words, because everything happens in time. The next week it is "space", then "kind", and the list of undefined words grows into a second dictionary that nobody can check.
- Structure: A given is a word these books use and never define. It is admitted only if it cannot be built from the other givens, is already in use without a definition, and naming it lets something new be said. A candidate that fails stays on a list of the refused with its reason, as SS Automation keeps Kind, Time and Space. The word itself is defined at 0.16; this section adds the tests of admission and the list of the refused, which hold whichever set of 9.1 the owner chooses.
- Arrives at: none (links to given, 0.16)
- Ideas: b09-017, b09-018
- Gaps: none
- Sources: ss-automation/docs/adr/011-eleven-primitive-ontology.md:62-91 (b09-018 corrected: the words are on line 90, "| **Time** | Excluded | Covered by `Event.timestamp` and `State.valid_transitions` |"); org-brain/docs/vocabulary-stage/ENTRY-FORM.md:23-36; org-brain/books/1-identity-and-record.md:112-120
- Analogy: none
- State: part: the entry form lists seven givens and Book 1 names four of them; the three tests and the list of the refused are planned
- Links: 0.16; 9.1; 9.8; 9.21
- Leans on: dictionary (0.4); definition (0.6); book (0.8); given (0.16); check (2.8)

### 9.7 A root is an entry that is a kind of nothing
- Kind: definition
- Asks: When a new word arrives, what is the first thing to settle about it?
- Situation: A later book brings in the word "decision". One writer treats it as something written once and kept; another as something worked out, which can change. Both build on it, and their sentences contradict each other before anyone sees that they never agreed what kind of thing a decision is.
- Structure: Every entry says what it is a kind of. A root is an entry whose "Is a" line says nothing; Book 1 has four: person, entity, record, projection. A root is not a given: a root has an entry and a definition, a given has neither. The first thing to settle about a new word is which root it is a kind of.
- Arrives at: root (new; from Org Brain; borrowed from graph theory, the root of a tree)
- Ideas: none
- Gaps: none
- Sources: org-brain/books/1-identity-and-record.md:101-110; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:58; org-brain/GLOSSARY.md:316-392; org-brain/scripts/check-dictionary.mjs:76-78
- Analogy: none
- State: part: the seven entries of Book 1 carry an "Is a" line that ends at one of the four; the older entries of the glossary have no such line, and the script's list of roots is empty
- Links: 0.5; 1.18; 9.1; 9.9; 9.21
- Leans on: entry (0.5); definition (0.6); book (0.8); given (0.16); record (1.1); entity (1.3); projection (1.4); person (1.12); decision (3.7)

### 9.8 An axiom is a sentence argued from nothing, stated with its grounds and the case that seems to break it
- Kind: definition
- Asks: What may be called an axiom here, and what stops that list from growing or from hiding a mistake?
- Situation: In one project the question "why is that so?" was avoided by calling every useful sentence an axiom, until there were fifty and none followed from any other. The source names the fault: "Everything is an axiom; nothing derives".
- Structure: An axiom is a sentence that others are argued from and that is itself argued from nothing. It states why it is taken as true and the case that seems to break it, with what that case changes; the source says such a case refines the axiom and does not refute it. A sentence that turns out to follow from the other axioms is not an axiom: it is demoted to a lemma with its derivation.
- Arrives at: axiom (new; from SS Automation; borrowed from mathematics and narrowed: here an axiom carries grounds and a counter-example and can be demoted)
- Ideas: b09-015
- Gaps: A10
- Sources: ss-automation/.claude/kernel/axioms.yaml:13-20; ss-automation/.claude/kernel/axioms.yaml:238-264; ss-automation/.claude/explorations/2026-02-01-traceable-derivation-pattern.md:321-324; org-brain/books/1-identity-and-record.md:114-120
- Analogy: "Axioms are to principles what axioms are to theorems in mathematics." | ss-automation/.claude/kernel/axioms.yaml:13
- State: part: Book 1 calls its three sentences "taken as true without argument"; the word, the two things an axiom carries and the rule of demotion are planned
- Links: 0.16; 1.19; 9.2 to 9.5; 9.6; 9.10
- Leans on: project (7.3); derivation (9.10)

### 9.9 An operation is a named, fixed way of making or placing a word from words already held
- Kind: definition
- Asks: In what ways can one word be built from, or tied to, another?
- Situation: Asked how a statement differs from a record, one writer answers "they are related" and another "it depends". Neither answer can be checked, drawn on a map, or contradicted.
- Structure: An operation takes words already held and gives a new word or a line that places one. To find which operation ties two words, first list what they share and where they differ, then test the named ties one by one, each answered yes or no: is one a kind of the other, a part of it, its complement, able to stand in for it, made by joining it with something else, or derived from it. Each operation is written as a labelled line that a script can read. The source's way of finding them in a description: the nouns give the things, the verbs give the ties, and each is then placed under a starting notion. The same word covers what may be done to a kind of thing, such as adding a record; 9.12 and 9.18 use it so.
- Arrives at: operation (new; from Org Brain; borrowed from algebra; the four tested ties are SS Automation's, borrowed from the ontology languages OWL and RDF)
- Ideas: b09-009, b00-132
- Gaps: A18
- Sources: ss-automation/.claude/commands/what-if.md:1089-1114; ss-automation/.claude/principles/meta-principles.md:43-45; ss-automation/.claude/skills/agent-kernel-management/SKILL.md:214-236; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:58-59
- Analogy: none
- State: part: "Is a" and "Differs from" (by what, by who) are built and read by script; part of, complement, stands in for, joined from and derives from are planned
- Links: 0.5; 0.7; 9.7; 9.10; 9.11; 9.12; feeds 11.14
- Leans on: record (1.1); statement (1.16); done (4.20)

### 9.10 A derivation is the stored reasoning that ties a sentence to each axiom it rests on
- Kind: definition
- Asks: How do I find out why a rule exists, and which rules fall if a starting sentence changes?
- Situation: A rule says "check the settings at start-up, not at first use". A new colleague wants to drop it for one case and asks why it exists. The reason was in a comment that has been deleted, or in a conversation nobody recorded, so the rule can only be obeyed blindly or dropped blindly.
- Structure: A derivation names each axiom, entry or earlier lemma a sentence rests on and what each contributes, and gives the reasoning in a fixed form (given, and, therefore), stored as data so that it can be searched and checked. It is read through two indexes: from a sentence to what it rests on, and from a situation or a keyword to the sentences, because otherwise finding one requires already knowing it. The form fits knowledge that builds on itself, where "why does this exist?" is answered by naming other concepts; a flat list does not need it.
- Arrives at: derivation (new; from SS Automation; borrowed from logic, a chain of steps from axioms; the source likens it to a dependency graph and a stack trace)
- Ideas: b09-012, b09-013, b09-014, b09-016
- Gaps: A10
- Sources: ss-automation/.claude/kernel/principles.yaml:54-70; ss-automation/.claude/explorations/2026-02-01-traceable-derivation-pattern.md:93-125; ss-automation/.claude/explorations/2026-02-01-traceable-derivation-pattern.md:238-247; ss-automation/.claude/explorations/2026-02-01-traceable-derivation-pattern.md:305-319
- Analogy: "This is to principles what stack traces are to code execution." | ss-automation/.claude/kernel/principles.yaml:17
- State: planned
- Links: 0.23; 2.20; 3.18; 9.8; 9.9; 9.12; feeds 12.28
- Leans on: concept (0.2); entry (0.5); given (0.16); check (2.8); knowledge (2.28); rule (3.18); ask (4.12); setting (5.11); axiom (9.8)

### 9.11 A new word can be made by joining words already held, and that is the test of the starting set
- Kind: definition
- Asks: How do we know the starting words are the right ones, and not only the first page of a longer list?
- Situation: Karant had named two things, a watch and an authorizer. Later someone asked what a communication channel is, and the answer needed no new idea: it was a watch joined with an authorizer and an adapter for the carrier. In the opposite case every new need gets a new name, the list grows by one each week, and nothing on it explains anything else.
- Structure: Joining words already held gives a new word, which then costs nothing extra to learn; once the words are written in a form a machine checks, the joined thing can be run as well as said. It gives the test of the whole set of starting notions: joining them must yield words nobody added by hand, and a word that cannot be reached by joining shows a starting notion is missing. The sources show the shape twice: eleven coordination patterns reduce to four declarations, and SS Automation sorts its commands into those that cannot be split, chains of those, other names for them, and ones bound to a field.
- Arrives at: none (links to operation, 9.9)
- Ideas: b09-002, b09-003, b09-007
- Gaps: A9
- Sources: karant/docs/record/bending-semantic-space.md:44-61; karant/docs/record/coordination-patterns-2026-0901.md:427-430; karant/docs/record/gaps.jsonl:304; ss-automation/.claude/commands/metadata.yaml:61-67
- Analogy: "THE DSL IS A REIFICATION ENGINE." | karant/docs/record/gaps.jsonl:297
- State: planned
- Links: 6.6; 9.9; 9.12; feeds 14.7
- Leans on: check (2.8); run (4.7); channel (6.6); watch (6.7); cost (10.3); carrier (12.2); pattern (14.1)

### 9.12 A law says what an operation always gives, or that it is refused, and enters only if kept or derived
- Kind: definition
- Asks: What turns a list of operations into something that can be relied on?
- Situation: Two mechanisms each work alone and are announced as an algebra, though nobody has shown what happens when they are combined. Elsewhere a correct ruling says a line of a ledger should go, and the ledger has no operation that removes a line.
- Structure: An algebra is three things: the kinds of thing, the operations on them, and the laws. A law says what always results from an operation, or that an operation is refused; the refused operations weigh as much as the permitted ones, because what cannot be done is often the point. A law enters this book, as a lemma, only if a script or a rule of the database keeps it or it is derived in written steps from named axioms, entries and earlier lemmas; and it binds only where it is measured.
- Arrives at: law (new; from Karant; borrowed from mathematics, where an algebraic structure is operations over a domain with laws; departs by weighing the refused operations as much as the permitted ones)
- Ideas: b09-004
- Gaps: none
- Sources: karant/CONTEXT.md:585-606; karant/docs/record/gaps.jsonl:443; karant/CONTEXT.md:2494-2527; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:78-84
- Analogy: "an algebra without laws is automation wearing a math word" | karant/docs/record/gaps.jsonl:443
- State: part: the rule of entry is the owner's decision of 22 Dec 2026 and single refusals are kept in the database today; no list of laws exists
- Links: 3.18; 9.9; 9.10; 9.18 to 9.24; feeds 10.22 and 12.5; the schema stage, where a law that refuses becomes a database rule
- Leans on: book (0.8); rule (3.18); done (4.20); step (7.7); axiom (9.8); operation (9.9); ledger (10.15); mechanism (12.1)

### 9.13 A statement's level is told by what it leaves open
- Kind: definition
- Asks: How can I tell that two statements are at the same level, or that one sits at the wrong level for its place?
- Situation: A page of principles contains the line "no more than five profiles an hour". A list is read as kinds of output when it names product lines. A definition of watching a channel says "email gives us polling", and the definition breaks on the day the carrier changes.
- Structure: Level is defined at 0.19 for kinds of content; for a single statement it is told by what the statement leaves open: the field, the tool, the number, the single case. The sources name the levels by the question each answers (why; how in general; how here; what to do, step by step) and give each level its own home and a limit of size, so a statement at the wrong level can be detected: a number among principles, a reason among steps. Two statements are at the same level when they answer the same question and leave the same things open.
- Arrives at: none (links to level, 0.19)
- Ideas: none
- Gaps: A16
- Sources: ss-automation/.claude/kernel/abstraction-levels.yaml:28-64; ss-automation/.claude/kernel/abstraction-levels.yaml:259-284; ss-automation/.claude/kernel/axioms.yaml:186-208; karant/CONTEXT.md:32-41
- Analogy: "same word, wrong altitude" | karant/CONTEXT.md:1350
- State: part: one boundary is kept (guidelines that fit any project stand apart from each project's own files); no test of level is stated
- Links: 0.19; 0.6; 9.5; 9.14; 9.16; 9.22
- Leans on: definition (0.6); level (0.19); statement (1.16); channel (6.6); step (7.7); carrier (12.2)

### 9.14 To instantiate is to move a statement one level down by fixing one thing it left open
- Kind: definition
- Asks: How is a general statement made concrete, one level at a time?
- Situation: Someone asks for a movement on a page to be "smooth". Nothing can be built from that word, and nobody can check afterwards whether it was met, until it becomes a duration of 600 milliseconds, a named curve and sixty frames a second.
- Structure: To instantiate is to fix one thing a statement left open, at a step that has a name: first the meaning, then the shape, then the carrier, then the made thing. Because each step is named, anyone can see where a choice was made, and a person can overrule it there; in the source the choice of carrier happens at one stated step.
- Arrives at: instantiate (new; from SS Automation; borrowed from logic, universal instantiation; Karant's word is concretize)
- Ideas: b09-010
- Gaps: none
- Sources: ss-automation/.claude/CLAUDE.md:406-417; ss-automation/.claude/kernel/principles.yaml:246-291; ss-automation/.claude/domain_packs/web-motion/backends.yaml:212; ss-automation/.claude/skills/domain-web-animation/skill.yaml:23
- Analogy: "Abstract Principle → GAP → Domain-Specific Check" | ss-automation/.claude/CLAUDE.md:406
- State: planned
- Links: 0.19; 9.5; 9.13; 9.15; 9.23; feeds 11.24
- Leans on: level (0.19); person (1.12); statement (1.16); check (2.8); ask (4.12); step (7.7); carrier (12.2)

### 9.15 What a general form leaves open may be fixed only at the moment it is used
- Kind: definition
- Asks: Must a general form be made concrete once and for all?
- Situation: A team writes one procedure for checking websites, a second for checking deployments and a third for checking interfaces. The three drift apart, and a correction made in one never reaches the other two.
- Structure: A statement may be instantiated at the moment of use while the stored form stays general: one command that detects the field of the task and takes that field's procedure, one property that is true in any field unless it names one. What is stored is then the kind, and each use is one occurrence of it.
- Arrives at: none (links to instantiate, 9.14)
- Ideas: b09-005, b09-020
- Gaps: none
- Sources: ss-automation/.claude/commands/metadata.yaml:47-58; ss-automation/.claude/commands/design.md:16; agent-kernel-mcp/resources/.claude/kernel/schema.yaml:120-124; ss-automation/.claude/commands/step.md:663-665
- Analogy: none
- State: part: a control record describes a kind of action and each acted-for record one occurrence, and one template is filled in for every step of a project; nothing detects a field at the moment of use
- Links: 3.5; 3.6; 9.14; 9.22; feeds 14.23 and 14.24
- Leans on: drift (0.14); statement (1.16); reach (2.10)

### 9.16 To generalize is to move a statement one level up by dropping what belongs to single cases
- Kind: definition
- Asks: How does one case become a statement that holds for many, and how far up may it go?
- Situation: A fault is found, explained and fixed. A month later a second fault is fixed the same way, and then a third. Each account is complete, and nobody sees that the three are one fault, because that cannot be seen from inside any one of them.
- Structure: To generalize is to strip what belongs to the single case (its date, its tool, its field) and keep what holds across the cases. The sources set three limits on it: wait until there are cases enough (they say the third); set the statement no wider than the cases support, widening in stated rings; and when the cases share nothing, say so. Cases count as one by what they prevent, not by their titles.
- Arrives at: generalize (new; from Karant; borrowed from logic, generalization from instances; SS Automation's word is abstract)
- Ideas: none
- Gaps: none
- Sources: karant/.claude/skills/preference/SKILL.md:18-19; karant/.claude/skills/why/SKILL.md:56-61; ss-automation/.claude/commands/abstract.md:34-46; ss-automation/.claude/skills/refacter/SKILL.md:249
- Analogy: "It is a DSL trying to be born" | karant/docs/adr/0005-parity-first-dsl-adoption.md:7
- State: part: people generalize when they write decision records, and the phase agent that closes a project proposes lessons from its findings; the three limits are stated nowhere
- Links: 2.7; 2.25; 2.27; 9.5; 9.13; 9.23; 9.26; feeds 14.1 and 14.29
- Leans on: level (0.19); statement (1.16)

### 9.17 A general form is the same as its cases when a declared test finds that it gives back exactly those cases
- Kind: definition
- Asks: How is it known that a general form and the cases it came from say the same thing?
- Situation: Karant wrote its work sequences once as plain lists and once in a small language, and wanted to know whether the language meant what the lists meant. The answer was a run: the language was compiled and its output compared with the lists, byte for byte.
- Structure: A general form is the same as its cases, in the sense of 2.13, when instantiating it gives back those cases and a declared test finds no difference. The test is named, because sameness is only ever sameness under a test. The comparison has a fixed order: pair off what is the same one, test the rest for behaving the same, and what still differs is the cost of moving from one to the other.
- Arrives at: none (links to sameness, 2.13)
- Ideas: b09-021, b09-023
- Gaps: D10
- Sources: karant/docs/record/recon-identity-equivalence-2026-0904.md:107-113; karant/docs/record/recon-identity-equivalence-2026-0904.md:119-137; karant/docs/adr/0005-parity-first-dsl-adoption.md:14-22; karant/docs/record/bending-semantic-space.md:65-87
- Analogy: "is already an identity-equivalence test in miniature" | karant/docs/record/recon-identity-equivalence-2026-0904.md:109
- State: part: two such tests exist in Org Brain (9.24), each named "parity" in the code; the fixed order of comparison is stated nowhere
- Links: 2.13; 9.3; 9.14; 9.16; 9.24; feeds 14.26
- Leans on: sameness (2.13); run (4.7); cost (10.3)

### 9.18 A record cannot be edited or removed; what needs putting right is put right by a second record
- Kind: lemma
- Derived from: 9.2; the entries record and projection of Book 1
- Held by: the append-only triggers of `org-brain/lib/platform-schema.mjs`, one table at a time (acted_for_records at line 1081, obligation_events at line 1146, authority_records at line 1449, and the shared trigger at lines 1400, 1756 and 1951); no rule holds it for every record
- Asks: Which operation on a record is refused, and why?
- Situation: On Tuesday someone, meaning to help, changes Monday's line so that the page shows only the latest. By Wednesday nobody can explain what was built on Monday.
- Structure: Steps. A record says what happened (entry). By 9.2 nothing later changes whether it happened, so nothing later gives a reason to change what the line says; an edit can only make a true line untrue or hide that it was written. What does change is how things stand, and that is a projection, worked out from records. So a correction is a second record, the projection changes, and the operations "edit" and "remove" are refused on a record.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: org-brain/books/1-identity-and-record.md:19-31; org-brain/GLOSSARY.md:361-370; org-brain/lib/platform-schema.mjs:1079-1082; karant/CONTEXT.md:585-606
- Analogy: "append-only is an algebra with subtraction removed on purpose" | karant/CONTEXT.md:590-591
- State: part: kept by the database for the tables named, each by its own trigger; the entry record names nothing in code yet
- Links: 1.1; 1.4; 1.11; 2.23; 9.2; 9.12; feeds 12.6
- Leans on: entry (0.5); record (1.1); projection (1.4); step (7.7); operation (9.9)

### 9.19 Nothing said about an entity changes which one it is, and its mark is never used again
- Kind: lemma
- Derived from: 9.3; the entries entity, record and identity of Book 1
- Held by: for a run only, the trigger in `org-brain/lib/platform-schema.mjs` at line 1257 ("runs: a run's identity is written once"); no rule holds it for every entity
- Asks: What may change about an entity, and what may not?
- Situation: A record says a project is now named "Acme and Bolt portal". A program reading it creates a second project under the new name, and the history splits in two.
- Structure: Steps. An entity is what records are about (entry). By 9.3 it stays the same one whatever is said about it, so a record that gives it a new name, new people or a new deadline leaves which one it is untouched: the mark does not change. If a mark were used a second time, two different ones would be taken for the same one, against 9.3; so a mark is never reused. The same holds for an identity, which is an entity: what is done is written against it, not against the key or machine of the day.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: org-brain/books/1-identity-and-record.md:33-41; org-brain/books/1-identity-and-record.md:73-83; org-brain/GLOSSARY.md:316-337; org-brain/lib/platform-schema.mjs:1252-1258
- Analogy: none
- State: part: kept by the database for runs; the entries entity and identity name nothing in code yet
- Links: 1.3; 1.7; 1.13; 9.3
- Leans on: entry (0.5); record (1.1); entity (1.3); identity (1.13); done (4.20); project (7.3); step (7.7); reading (8.1)

### 9.20 A statement is kept with its author, and keeping it does not make it true
- Kind: lemma
- Derived from: 9.4; 9.2; 9.18; the entries statement and identity of Book 1
- Asks: What exactly is kept when someone says that something is so?
- Situation: A line in a file reads "The deployment is healthy". Two days later the site is down and the line still says healthy, with no name and no date on it.
- Structure: Steps. By 9.4 a sentence that something is so may be false, so it cannot be kept as if it were known. That an identity said it, at a moment, is something that happened; by 9.2 and 9.18 that can be recorded and never changes. So what is kept is the saying, with its author and time; whether what was said is so stays open, and a change of mind is a second statement. A bare sentence with nobody behind it cannot be weighed and is not kept.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: org-brain/books/1-identity-and-record.md:85-99; org-brain/GLOSSARY.md:372-381; karant/CLAUDE.md:231
- Analogy: "A cast is a promise, not a check." | karant/CLAUDE.md:231
- State: planned
- Links: 1.16; 2.1; 9.4; 9.18; feeds 16.3
- Leans on: identity (1.13); statement (1.16); step (7.7); mind (16.1)

### 9.21 Every chain of "Is a" lines ends at a root, and no chain of definitions goes in a circle
- Kind: lemma
- Held by: `org-brain/scripts/check-dictionary.mjs`, check 3 (lines 482 to 525: no link to a later book, no circle) and check 3a (lines 529 to 580: each entry's root); it reports, and fails only when run with `--strict`
- Derived from: 9.6; 9.7; the dictionary has a finite number of entries
- Asks: Can every word be learned in some order, starting from words that need nothing before them?
- Situation: On 22 Dec 2026 the script found four circles among the definitions of the glossary: control record and acted-for record each defined with the other, and likewise acted-for record and command, run and request trace id, knowledge record and decision record. A reader who starts at any of them never arrives.
- Structure: Steps. The entries are finite in number. If no chain of "Is a" lines returns to where it began, every such chain must stop, and it can only stop at an entry that is a kind of nothing, which is a root (9.7). If no chain of definitions returns to where it began, every such chain stops at words that have no entry, which are givens (9.6). So an order of learning exists: givens, then roots, then each entry after the entries it is built from.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: org-brain/scripts/check-dictionary.mjs:482-525; org-brain/scripts/check-dictionary.mjs:76-78; org-brain/docs/vocabulary-stage/BASELINE.md:28; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:104
- Analogy: none
- State: part: the script exists and reports; four circles stood among the older entries on 22 Dec 2026, and the list of roots the script compares against is empty until the form names them
- Links: 0.5; 0.15; 0.16; 9.6; 9.7; 9.25
- Leans on: entry (0.5); definition (0.6); given (0.16); record (1.1); control (2.12); knowledge (2.28); control record (3.5); acted-for record (3.6); decision (3.7); decision record (3.24); request (4.1); run (4.7); step (7.7); root (9.7)

### 9.22 A kind and one occurrence of it are never at the same level
- Kind: lemma
- Derived from: 9.5; 9.13; 9.14; 9.15
- Asks: May a statement about a kind of thing be read as a statement about one time it happened, or the other way round?
- Situation: A control record says that a delegate agent may approve a certain kind of step within stated limits. Someone reads it as a record that such an approval took place. Elsewhere a list was read as kinds of output when it named product lines, and a plan was built on the wrong reading.
- Structure: Steps. A statement about a kind leaves open which occurrence is meant: when, by whom, about what. A statement about one occurrence has those fixed. By 9.13 two statements are at the same level only if they leave the same things open; so the two differ in level, and getting from the kind to an occurrence takes an instantiation (9.14, 9.15). By 9.5 neither stands in for the other: the kind does not show that an occurrence took place, and one occurrence does not show what the kind requires.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: org-brain/GLOSSARY.md:73-81; karant/docs/spec/FACTORY.md:195; ss-automation/.claude/analyses/2026-01-03-entity-identification-principle-analysis.md:62-63
- Analogy: none
- State: part: Org Brain keeps the two apart for controlled actions (a control record for the kind, an acted-for record each time); the lemma is stated nowhere in general
- Links: 3.5; 3.6; 9.13; 9.15
- Leans on: level (0.19); record (1.1); statement (1.16); control (2.12); control record (3.5); delegate agent (3.6); approval (3.11); step (7.7); reading (8.1)

### 9.23 Moving down keeps the claim and loses reach; moving up gains reach and loses the single case
- Kind: lemma
- Derived from: 9.4; 9.5; 9.13; 9.14; 9.16
- Asks: What is kept and what is lost when a statement is moved one level up or down?
- Situation: A definition is written so concretely that the product changes underneath it and it becomes false. It is rewritten so generally that each reader fills the gap from what they already believe, and nobody notices that they disagree.
- Structure: Steps, down. By 9.14 the lowered statement has one more thing fixed, so it holds only where that thing holds: reach is lost. It can now be checked, because there is something to compare. Each thing fixed is something said, which by 9.4 may be wrong. The claim is kept only if the lowered statement carries a line back to the statement it came from. Steps, up. By 9.16 the raised statement drops what belonged to the cases, so it covers cases nobody has seen: reach is gained, and by 9.5 that gain is not yet known to be true. The numbers and the incident are lost unless the cases are kept beside it as its evidence. So each move states beforehand what it keeps, what it gains and what it loses.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: A10
- Sources: karant/CONTEXT.md:32-41; karant/.claude/skills/preference/SKILL.md:18-19; ss-automation/.claude/analyses/2026-01-03-entity-identification-principle-analysis.md:62-63; ss-automation/.claude/commands/what-if.md:1111
- Analogy: "too concrete and the product moves underneath the definition; too general and the reader fills the gap from their own priors, silently" | karant/CONTEXT.md:39-41
- State: planned
- Links: 0.6; 2.7; 9.14; 9.16; 9.24
- Leans on: definition (0.6); level (0.19); statement (1.16); claim (2.1); evidence (2.7); reach (2.10); step (7.7)

### 9.24 A general form shown the same as its cases can replace them by deletion; unshown, nothing can say what the move changed
- Kind: lemma
- Derived from: 9.14; 9.16; 9.17; 9.23
- Held by: for two moves only: `org-brain/tests/obligations.test.mjs` line 306 (the obligations refuse exactly where the older register check refused, for every case of the fixture) and `org-brain/tests/decisions.test.mjs` line 56 (after the import, the database gives every phase agent exactly the decisions the files gave)
- Asks: When may a general form take the place of what it was raised from?
- Situation: Ten work sequences are written out as plain lists in code. A general form is designed to replace them, from what its designer imagines they need, and the lists are rewritten in one movement. Afterwards nothing is left that can say whether behaviour changed.
- Structure: Steps. By 9.16 the general form was raised from the cases; by 9.14 it can be lowered again, so the two moves run the same ladder in opposite directions, and a made thing can likewise be raised to its meaning and lowered again. If the form has been shown the same as its cases (9.17), lowering it gives back exactly the cases under the declared test, so replacing the cases changes nothing that test can see, and the replacement is a deletion. If that was never measured, there is no statement about what changed. So the general form is built first and run beside what it replaces, and nothing depends on it before the two are shown the same; what the test cannot see is the loss named in 9.23.
- Arrives at: none (connecting section)
- Ideas: b09-001, b09-006, b09-027
- Gaps: D10
- Sources: karant/docs/adr/0005-parity-first-dsl-adoption.md:9-22; ss-automation/.claude/commands/animate.md:60-87; ss-automation/.claude/specifications/workflow/2025-12-28-implement-locate-command.md:619; org-brain/tests/obligations.test.mjs:306
- Analogy: "/locate: f⁻¹(y) → x    (task → files, range → domain)" | ss-automation/.claude/specifications/workflow/2025-12-28-implement-locate-command.md:619
- State: part: kept by test for obligations and for decision records; a rename is accepted when the checks pass and the counts of rows are equal, which is a weaker test
- Links: 2.13; 9.17; 9.23; feeds 14.26
- Leans on: statement (1.16); run (4.7); step (7.7); behaviour (11.1)

### 9.25 The algebra is written as typed lines for a reader who reasons, not as logic for a machine
- Kind: note
- Asks: Why are the lines of an entry plain words from closed lists and not formulas?
- Situation: A team adopts a full ontology language so that a program can infer new facts from its dictionary. Months go into rules of inference. The readers who use the dictionary every day, people and AI agents, never run that program: they read the lines and reason for themselves.
- Structure: The reader here is the one who reasons, so the form keeps what a reader needs (every line typed, every value from a closed list or another entry) and drops the machinery of inference. What a script must do is smaller: read the lines, build the map of concepts, and report a line that breaks the form. This is why the derivations of this book are written steps in plain sentences and not formulas.
- Arrives at: none (connecting section)
- Ideas: b09-019
- Gaps: none
- Sources: ss-automation/docs/adr/011-eleven-primitive-ontology.md:193-200; ss-automation/.claude/journals/architecture/2026-01-20-eleven-primitive-ontology-for-agent-kernel.md:81; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:65; ss-automation/.claude/kernel/axioms.yaml:48
- Analogy: none
- State: built: `scripts/check-dictionary.mjs` reads the entries, builds the map of concepts from `GLOSSARY.md` alone (check 3a, `--map`) and reports each line that breaks the form (check 1), against the form in `docs/vocabulary-stage/ENTRY-FORM.md`; tests "check 3a: the map of concepts is built from the dictionary alone" and "check 1: a missing labelled line, a value outside its closed list and a broken shape each fail" (`scripts/check-dictionary.test.mjs`). It reports and fails only with `--strict`; seven entries are in the new form so far.
- Links: 0.4; 0.5; 9.9; 9.12; 9.21
- Leans on: concept (0.2); dictionary (0.4); entry (0.5); book (0.8); fact (2.3); rule (3.18); run (4.7); report (6.26); step (7.7); derivation (9.10); value (10.1)

### 9.26 Either a person or the AI agent may start the move up; only a person makes the result binding
- Kind: note
- Asks: Who raises or lowers a statement: a person who asks for it, or the AI agent on its own?
- Situation: A fault teaches something general. If only a person may ask for the lesson to be drawn, it is drawn when someone remembers. If the AI agent may draw it and write it into the rules alone, the rules change with nobody having ruled.
- Structure: The sources separate starting the move from accepting its result. Starting is open both ways: a person names the cases and asks, or the AI agent drafts the general statement as a standing step of other work or on meeting a surprise. Accepting is not open: the draft is a proposal, and a person rules before it binds. The move down is the opposite case: the one who acts makes the rule concrete at the moment of acting, with no ruling, because nothing binding changes. The full findings are under "Disagreements and doubts".
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: ss-automation/.claude/commands/abstract.md:48-58; ss-automation/.claude/commands/metadata.yaml:889-897; ss-automation/.claude/commands/consolidate.md:69-83; karant/docs/record/maturity-ladders.md:102-103
- Analogy: "Never auto-climb" | karant/docs/record/maturity-ladders.md:102
- State: part: in Org Brain the phase agent that closes a project proposes lessons and the owner promotes them; no instruction has an AI agent make a rule concrete before acting
- Links: 3.8; 3.20; 9.14; 9.16; feeds 14.16
- Leans on: person (1.12); statement (1.16); proposal (3.8); rule (3.18); ask (4.12); binding (6.16); step (7.7)

## Fates

b09-001 placed 9.24
b09-002 placed 9.11
b09-003 placed 9.11
b09-004 placed 9.12
b09-005 placed 9.15
b09-006 placed 9.24
b09-007 placed 9.11
b09-008 merged b09-005
b09-009 placed 9.9
b09-010 placed 9.14
b09-011 merged b09-009
b09-012 placed 9.10
b09-013 placed 9.10
b09-014 placed 9.10
b09-015 placed 9.8
b09-016 placed 9.10
b09-017 placed 9.6
b09-018 placed 9.6
b09-019 placed 9.25
b09-020 placed 9.15
b09-021 placed 9.17
b09-022 merged b09-009
b09-023 placed 9.17
b09-024 merged b09-019
b09-025 merged b09-009
b09-026 moved 0: a rule for admitting words; nothing keeps it or derives it here
b09-027 placed 9.24

## Received

b00-132 placed 9.9

## Entries

root | new | 9.7 | An entry that is a kind of nothing; every other entry is, in the end, a kind of a root.
axiom | new | 9.8 | A sentence argued from nothing, stated with its grounds and the case that seems to break it.
operation | new | 9.9 | A fixed, named way of making or placing a word from words already held, or of acting on a kind of thing; a law may refuse it.
derivation | new | 9.10 | The stored reasoning that ties a sentence to each axiom, entry or earlier lemma it rests on and says what each contributes.
law | new | 9.12 | A sentence saying what an operation always gives, or that it is refused, kept by a script or a database rule or derived in written steps.
instantiate | new | 9.14 | To move a statement one level down by fixing one thing it left open.
generalize | new | 9.16 | To move a statement one level up by dropping what belongs to single cases and keeping what holds across them.

## Disagreements and doubts

- **How the labels are used in this book.** The owner's decision of 22 Dec 2026 stands (`docs/vocabulary-stage/ENTRY-FORM.md` lines 76 to 84): this book is written as axiom, definition and lemma with its derivation, not as situation, structure and word. Every section has a Kind line. In an axiom, Situation is the case that seems to break it and Structure is its grounds and what the case changes. In a definition, Situation is the case that shows the word is needed and Structure is the definition. In a lemma, Structure is the derivation in written steps, and a Held by or Derived from line names what it rests on. Only a definition arrives at a word; every other section writes "none (connecting section)" so that the script still reads the file. The axioms come before the word "axiom" is defined (9.8), which the required order (axioms, then definitions, then lemmas) makes unavoidable; 9.1 stands first because it had to.
- **The book's question joins two.** The entry form gives "What must always hold, whatever happens?"; the owner's note for this book asks what is taken as given and what can be built from it. The Question line carries both.
- **What choosing each set of starting notions would change in this book (9.1).**
  - If the owner chooses the seven givens: 0.16 keeps the word "given" with seven members, and 9.6 adds the tests; the axioms 9.2 to 9.4 stand as written, since each is made only of givens (happen; same; say and so); axioms for may, want and can are owed by Books 3, 4 and 5 (3.2 already calls authority "the given may made into an entry") and would take the next free numbers here; the eleven appear only in 9.6, as the source of the three tests and of the refused Time, Kind and Space; the script's list of roots (9.21) is filled with Book 1's four. Still to do: the three tests of 9.6 have never been run on the seven (for instance, whether "so" can be built from "say" and "same").
  - If the owner chooses the eleven primitives: the word at 0.16 becomes "primitive" and its members are kinds of thing, so 9.7 changes most: Book 1's four roots must each be placed under a primitive (entity under Entity is direct; record has no primitive, since Event is the happening and not the line that records it, which 1.2 and 6.4 also say; projection falls between State and Function; person has none), or "root" merges into "primitive". Axiom 9.2 is restated about Event. Axiom 9.3 meets a conflict, because Identity in that set is defined by properties that must match, which is the very case 9.3 answers. Axiom 9.4 loses its footing: "say" and "so" have no primitive, so either they stay as undefined words anyway or the axiom is rebuilt on Modality, which tells the actual from the supposed and not the said from the true. In return, the definitions gain a direct base: Relation for the ties of 9.9, Function for 9.11, Constraint for 9.12 and Context for 9.15. Time stays refused, while Book 1 lets a projection read the clock (1.4) and Book 13 opens with the clock (13.1).
  - A third reading, which I think the material supports best: the two sets do different jobs. The seven are words never defined; the eleven are kinds of thing and compete with the four roots, not with the givens. Then the questions are separate: are seven the right givens, and are four roots enough against eleven.
- **Candidate lemmas that do not enter, because nothing keeps them and nothing derives them (ENTRY-FORM line 83).**
  - "Joining the starting notions yields at least N words that nobody added by hand" (gap A9). No list of such words exists for Org Brain; Karant records two and marks its own finding "Open — a third independent derivation would strengthen it". 9.11 keeps the idea in plain words; the lemma waits for the list, and the number is the owner's to set. Book 1's "is a" lines (identity, statement, status) are narrowings designed by hand and do not count. One candidate from another book: 6.6 says a channel is three things, which is Karant's own example of a word reached by joining.
  - "Every rule names the axioms it derives from" (gap A10). A knowledge record has sources and an origin and no chain of reasoning; 9.10 keeps the definition, and the lemma waits for the "derives from" line on a rule record.
  - "A new word that covers part of an existing word is not added; the existing word is widened" (b09-026). SS Automation applied it once to a command. Nothing in Org Brain keeps it, and it does not follow from 9.2 to 9.17; it is a rule for admitting words, so its idea is moved to Book 0, beside 0.3 (one word, one meaning) and the owner's "fewest words, furthest apart".
  - "A general statement binds only after a person rules" (the claim of 9.26). In Org Brain it is carried by a procedure (the owner merges a pull request, CD-014 line 13) and is a matter of authority; it belongs to Book 3. 9.26 stays as a note that reports the sources.
  - "Wait for the third case before generalizing" and "a statement at the wrong level shows by its size". Both are rules of practice in the sources with no holder here; they stay inside the definitions 9.16 and 9.13 as what the sources say. On the second, Org Brain today disagrees in fact: gap A16 notes a check that keeps numbers in skill text, where the source moves them out.
- **Axiom 9.5 may have to be demoted by this book's own rule.** It is SS Automation's A7 ("Knowledge exists at different levels of abstraction") restated in plain words, and the source gives it no counter-example; the one in 9.5 is taken from Karant. Half of it may follow from 9.4: a generalization says more than was seen, and saying so does not make it so. If a writer can derive the whole of it from 9.4 and the definitions 9.13 to 9.16, it becomes a lemma, and 9.22 and 9.23 are re-derived from 9.4 alone. Two later sections say nearly the same from the side of behaviour (11.24 "A rule that is known does not act by itself", 12.1 "Knowing a rule is not applying it"); they may lean on 9.5, and 9.5 does not lean on them. SS Automation's A6 ("The same action has different implications in different contexts") would also serve 9.14; I left it to 2.2, where scope is treated.
- **The three lemmas from Book 1's axioms (9.18 to 9.20) are not in my input.** I added them because Book 1 says "The record rests on the first, the entity on the second and the statement on the third. Book 9 sets them out in full", and because the entry form makes a refusing law the first input to the schema stage. If they are thought to repeat Book 1, they can go without touching Part III. The same holds for 9.21.
- **"Held by" is weaker than it sounds in three places.** The dictionary script reports and fails only under `--strict`, and its list of roots is empty (9.21). The append-only rule is kept table by table, and no rule covers every record (9.18). Parity is kept by test for two moves only (9.24). Each section says so in its State line.
- **Which sentences are Org Brain's axioms beyond these is not settled.** SS Automation's eight (A1 to A8) are maxims of engineering, and most belong to other books: A2 and A5 to 2.7, A8 to 0.21, A1 to 12.11. Each later book has to name its own axioms before this book can list them all.
- **The poles are kept as proposed.** I tested "what is given | what is built" against them. It fits Parts I to III and fails the lemmas on moving up and down, because the two moves run opposite ways: moving down, the general statement is given and the case is built; moving up, the cases are given and the general statement is built. "The general statement | the concrete case" runs through all of it: an axiom is the most general thing here and is made answerable to a concrete case that seems to break it, and a general form is answerable to its cases by being shown the same as them.
- **Words demoted from entries in the second pass (12 entries became 7).** "given": Book 0 defines it at 0.16; 9.6 keeps the tests of admission and the list of the refused and links there. "level of abstraction": Book 0 defines "level" at 0.19, and no rule, record or check would treat the level of one statement differently from the level of a kind of content; 9.13 links there and adds the test "what it leaves open". "parity": it is sameness (2.13) between a general form and its cases, and the tests that carry the name in the code are sameness tests; 9.17 links to 2.13, and Book 14 keeps the pattern at 14.26. "composition": said as "joining"; it would return as an entry only if the entry form gains a "joined from" line that a check reads. "bind": said as "instantiated at the moment of use"; the word would also have met "binding" at 1.14 and 6.16. The five sections keep their Kind (definition), because lemmas 9.21 to 9.24 are derived from them by address; five headings were reworded into plain words (9.11, 9.13, 9.15, 9.17, 9.24) and no address moved. Kept, each because something treats it differently from its nearest neighbour: root (the script's list of roots), axiom and law (this book's Kind line and the rule of entry, against a rule of 3.18, which may be carried by instructions alone), operation (a database trigger refuses one), derivation (the "derives from" line a rule record gains), and instantiate and generalize (the move up needs a person's ruling before it binds, 3.20; the move down does not).
- **One proposed term collides with an existing Avoid line, and "lemma" has no entry.** "operation" is on the Avoid line of Command; check 4 of the entry form forbids an avoided word that is another entry's term. ENTRY-FORM line 57 itself names "operation and law" as candidates for this book. Either Command's Avoid line gains a note or 9.9 needs another word. "Lemma" is used only as a kind of section; the entry is "law", and a lemma is a law that has entered.
- **The words for the two moves need the owner's ruling.** SS Automation says abstract (a command) and instantiate; Karant says generalize and concretize in one sentence (`CONTEXT.md` line 32). I propose generalize and instantiate, one from each, because "abstract" is also an adjective and a noun in the sources (an "abstraction" is a dated file there). The owner's own phrase was "making something concrete or abstract".
- **The test for "the same level" is assembled, not found.** No source states it in one place. SS Automation gives levels by the question answered, each with a home and a size limit (`abstraction-levels.yaml`); Karant gives "what would make this untrue" and "concretize when the concrete thing is constitutive; generalize when it is merely current"; the kernel schema gives a property that is true in any field or bound to one. 9.13 joins these as "what the statement leaves open", and 9.22 and 9.23 are derived from that definition, so they stand or fall with it. The sources also do not say what exactly "one level" is: SS Automation has two ladders with different rungs (five layers of content from why to execution; five steps from intent to artifacts) and uses the same L-numbers a third time for strength of evidence.
- **"Up" means two things in Karant.** Its Maturity ladder runs text, then code, then code with infrastructure, and climbing means more enforced; the same entry lists "abstraction itself (instances → terms → laws — this file's whole practice)" as a ladder (`CONTEXT.md` line 1230), where climbing means more general. This book uses "up" only for more general. Whichever book owns the Maturity ladder should say so.
- **What the sources show on who starts the move (the owner's question; 9.26).** Both happen, in both projects, and the sources separate starting from accepting.
  - SS Automation, moving up. `/abstract` is a command a person types over files the person names (`commands/abstract.md` line 52), and it is listed as "User-invoked (not auto-discovered)". Its last step, extract_pattern, is an internal mode marked "not user-invocable" (`commands/metadata.yaml` lines 889 to 897), so the model does the extracting. Inside `/consolidate` the step runs every time without being asked ("Always attempt pattern extraction", `commands/consolidate.md` line 77); that was the owner's own ruling of 30 Dec 2025, with the reason "Avoid usage mental overhead". In kernel mode a person starts `/run`, the router chooses the commands and can expand `/abstract` by itself (`commands/step.md` line 648), and after each step the model asks itself "Did I discover a pattern worth adding to protocol?" and is told to "Consider /evolve" (`commands/run.md` lines 698 to 699), which is advice only. Accepting stays with a person: `/evolve` "Proposes", and patterns are proposed "for curation" (`docs/dslp-architecture.md` line 912).
  - SS Automation, moving down. The model does it itself, before acting in an unfamiliar field, under an instruction (`.claude/CLAUDE.md` lines 406 to 417), and it may call `/trace-principle P1 python` on itself. `/decompose` and `/animate` are typed by a person and then walked by the model. In one place the move is done by code: numbers become named states, never by the model.
  - Karant, moving up. The skills that do it (`why`, `preference`, `harness-tips`, `maturity-ladder`, `semantic-alignment`, `map-workflow`) carry a "Use when" description and nothing that blocks the model from loading them, so either the harness or a person may start them; I checked the front matter of each. The result is never applied alone: "Never auto-climb", the proposal goes to a person who rules (`docs/record/maturity-ladders.md` lines 102 to 103), and vocabulary changes are proposed in the reply at the moment of surprise with a scheduled sweep underneath (`docs/record/gaps.jsonl` line 237). One collector was never built, so findings land "only if a human remembers" (line 324).
  - Karant, moving down. `wait-what`, which asks for a simpler re-telling, is marked `disable-model-invocation: true`: only a person can call it.
  - Org Brain. Raising is done by people in decision records and by the closing phase agent as a proposal, which the owner promotes (`knowledge/decisions/CD-014.md` line 13); nothing lowers a rule before acting.
  - Two notes in the input are weaker than they look: "optimizeMemory: true" comes from a skill that appears to be a third party's, not the owner's design, and "there will be no auto" is a speaker's view in a scouted talk, not a Karant rule. One reader (T2-36) saw nothing in their slice showing the model raising unasked; the `/consolidate` ruling shows it does.
- **"Derives from" and "rests on" may be one line or two, and "warrant" is near.** Gap A10 adds a "derives from" line to a rule record; gap C6 adds "rests on" links to rule and knowledge records (2.20); 0.23 defines a warrant as the written step from grounds to a claim that reaches past what was checked. 9.10 treats derivation as the reasoning from axioms to a sentence, which a record line would carry. If the owner wants one word for all three, derivation is the next to demote.
- **Gaps and ideas shared with other books.** A16 (levels of content) is carried by 0.19, D10 (sameness under declared observations) by 2.13, and B1 (Karant's objection to "entity") by 1.3; 9.13, 9.17, 9.24 and 9.3 link to them. The four named ties of 9.9 (b09-009) also appear at 11.14, as a way of answering an "X or Y" question; 9.9 defines them and 11.14 may lean on it. 14.29 (rule of three) and 14.26 (parity first) are the pattern forms of what 9.16 and 9.24 state. A18 ("Is a" says the kind; what a kind takes from its parent is declared apart) is not in my input and is marked "later" with no home; if it gets one, it is 9.9. The received idea b00-132 (nouns give the things, verbs the ties) is placed in 9.9 as the source's way of finding operations in a description.
- **Material the set may have no place for.** Karant's Merge type (nine kinds of merge, sorted by what the carrier permits) is named in the entry form as a source for this book, and I found no section it serves; it reads as a later-phase matter. Karant's Substrate algebra (what a store permits and refuses) is the main source of 9.12 and has no section of its own in Book 5 that I could link. The Resource algebra's four kinds of law (conservation, substitution with a certificate, exchange rates, assignment) are the best worked example of laws in the sources, and they are about spending, so I left them to Book 10 (10.22 carries the second) and cite them in 9.12 only as an example. The "formal expression" lines on SS Automation's axioms (symbols beside the sentence) have no place, by 9.25.
- **Placement I am unsure of.** b09-007 (the sorting of commands into kinds) is close to a detail of one project; I kept it in 9.11 because the kinds (cannot be split, a chain, another name, bound to a field) are joining shown on a real set.
