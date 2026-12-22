# 0. Meaning and language

- Poles: reading | writing
- Question: How does a word come to mean the same thing to the one who writes it and to the one who reads it?
- Opening quote: "the consumer still has to understand what the producer MEANT." | karant/CONTEXT.md:1336-1337
- After reading: A reader can look a word up, follow a citation to its passage, tell a borrowed word from a coined one, choose where to enter the seventeen books, and write a sentence that claims no more than was checked.
- Uses words from: none
- Parts: I Meaning (0.1 to 0.3) · II The dictionary and the books (0.4 to 0.14) · III Reading (0.15 to 0.18) · IV Writing (0.19 to 0.23)

## Sections

### 0.1 A message can arrive whole and still be misunderstood
- Asks: Every part of Org Brain already talks to the others through an interface. Why is a shared dictionary needed as well?
- Situation: Two programs exchange a well-formed message with a field named "date". One wrote the day the data describes, the other read it as the day the report ran; nothing failed, and the numbers were wrong.
- Structure: Two parts can depend on each other in several ways: knowing each other's address, being present at the same moment, one waiting on the other, agreeing on the shape of a message. An interface or a broker removes those; it cannot remove that the receiver must take the words as the sender meant them, and that last dependence is the reason one dictionary exists. Where one wording can be read as a small job or a large one, the readings are listed and one is confirmed before anyone acts.
- Arrives at: none (said in plain words)
- Ideas: b00-104, b00-135, b06-103
- Gaps: A20
- Sources: karant/CONTEXT.md:1329-1351; ss-automation/.claude/skills/refacter/REFACTORING-PATTERNS.md:90; agent-kernel-mcp/assets/skills/database-migration/SKILL.md:184; ss-automation/.claude/principles/meta-principles.md:87
- Analogy: "\"put a broker in\" reads as solving routing when it only solves delivery" | karant/CONTEXT.md:1346-1347
- State: part: one dictionary is built (`GLOSSARY.md`, held by `scripts/lint-vocabulary.mjs` in `pnpm check`); nothing in Org Brain lists the readings of a wording that could be a small job or a large one and has one confirmed before anyone acts (that rule comes from Karant and SS Automation).
- Links: feeds 0.3 and 0.4; 6.1 (the receiver has only the message) and 6.8 (the carrier can be swapped, gap A20) repeat it for messages; 14.20 defines connascence, the same dependence inside one program. Karant calls this semantic dependence, the part left over by the three kinds of decoupling of Eugster, Felber, Guerraoui and Kermarrec 2003
- Leans on: dictionary (0.4); address (0.9); message (6.1); report (6.26); reading (8.1)

### 0.2 A name is what makes the parts of an idea arrive together
- Asks: Why give a thing a name at all, and when has it earned one?
- Situation: Karant built the same four-part thing three times in one day under three descriptions, and each time one part was nearly left out. Once it had a name, the fourth arrived whole.
- Structure: A name makes a bundle of properties arrive together; without one, each case is worked out afresh and a part is dropped. A thing seen once is still described the long way: it earns a name at its second case, and the one coined word a whole piece hangs on is worth finding early.
- Arrives at: concept (new; from Karant; no field borrowed: finding F-001 gives its prior art as design folklore near Sapir and Whorf, narrowed to a claim that can be tested)
- Ideas: b00-005, b00-012
- Gaps: A11
- Sources: karant/docs/record/bending-semantic-space.md:22-40; karant/.claude/skills/map-workflow/SKILL.md:116; karant/.claude/skills/writing-fragments/SKILL.md:38; karant/docs/record/bending-semantic-space.md:44-61
- Analogy: "Naming is what makes properties travel together" | karant/docs/record/bending-semantic-space.md:22
- State: not a behaviour: it says how a name works; the nearest practice is the opening rule of `GLOSSARY.md` ("a term gets an entry the first time it is understood two ways"), which no check holds.
- Links: feeds 0.3, 0.5 and 0.15; 9.11 (composition must yield concepts nobody added by hand, gap A9)
- Leans on: none

### 0.3 One word has one meaning inside Org Brain, and one meaning has one word
- Asks: May a word mean two things here if the surroundings make it clear which?
- Situation: In Org Brain's own files "decision record" names three different things. In Karant "DR" was read as disaster recovery inside a customer's project where it meant depositary receipt, and the wrong reading went out in an email.
- Structure: A word means what it means inside stated bounds; ours are all of Org Brain, and inside them a term has one meaning and a meaning has one term. Two uses are two meanings when different things would make each untrue. So the writer repeats the term, names the wanted word instead of listing unwanted ones, keeps Org Brain's words out of text written for a customer, and draws a map between two vocabularies before work from two parties is joined.
- Arrives at: term (new; from Org Brain; the idea of stated bounds is borrowed from domain-driven design's bounded context, as Karant's finding F-003 names it)
- Ideas: b00-016, b00-030, b00-036, b00-054, b00-111, b00-114, b00-123, b00-139
- Gaps: A7, A13
- Sources: karant/docs/record/bending-semantic-space.md:65-87; karant/docs/record/deltas/register-audit/PROPOSAL.md:374-380; karant/docs/outreach/yuanta/glossary.md:13-18; org-brain/docs/agent-architecture/README.md:29
- Analogy: "one law wearing three costumes" | karant/docs/record/bending-semantic-space.md:68
- State: part: one meaning per word is ruled and a script reports a term written twice or an avoided word that is another entry's term; a customer's or a project's own vocabulary that overrides ours inside its own bounds is not built
- Links: leans on 0.2; feeds 0.6 and 0.14; 2.2 (scope: a claim is made within stated limits; Book 2 defines the word, this section uses plain words); 11.6 (why naming the unwanted word makes it more available, gap A13)
- Leans on: record (1.1); decision (3.7); decision record (3.24); project (7.3); reading (8.1)

### 0.4 Everything written here is written in one declared language
- Asks: What is the dictionary, compared with the books, the rules and the code?
- Situation: A reader is handed a specification and takes its words by habit. It was written in another field's vocabulary, and nothing on the page said which.
- Structure: There are three layers: a language (its words and how they combine), things written in that language, and operations that act on what is written. In Org Brain the first layer is one dictionary, and every book, rule and name in code is written in it and read with it; a text from elsewhere says which vocabulary it is written in before it is interpreted.
- Arrives at: dictionary (new; from Org Brain; the three layers are SS Automation's; "the model carries the meaning" is Martin Fowler's semantic model, as Karant borrows it)
- Ideas: b00-065, b00-073, b00-075, b00-096
- Gaps: none
- Sources: ss-automation/.claude/domain_packs/registry.yaml:7-11; ss-automation/.claude/AGENT-KERNEL.md:80; ss-automation/docs/dslp-architecture.md:107; karant/CONTEXT.md:4279-4283
- Analogy: "The model that carries the meaning; the language is a thin veneer that populates it." | karant/CONTEXT.md:4280-4281
- State: part: `GLOSSARY.md` is the one declared source and the vocabulary lint reads it; nothing yet says which version of the dictionary a text or an act was written under
- Links: leans on 0.3; feeds 0.5 and 0.8; 14.24 (domain pack: a language for one field, kept as a pattern); 5.12 (gap S2: which version of the words an act was done under)
- Leans on: book (0.8); rule (3.18); operation (9.9)

### 0.5 Each word has one entry, and its meaning lives nowhere else
- Asks: Where is a word's meaning written, and which words get a place there?
- Situation: Karant kept one list of legal values in five places and one specification in two files; they drifted, and a reader trusted whichever half they met first. A warning that was reworded for each occasion was softened a little each time.
- Structure: A term's meaning is written once, in its entry; every other place uses the term, links to the entry, or quotes it word for word, because a reworded definition is a second definition and a number repeated in prose is an unchecked copy. A word gets an entry only when it is special to Org Brain and has shown it can be understood two ways; a new word that covers only part of an existing one is not added, the existing entry is widened; and candidates wait with their counted cases until they are ruled on.
- Arrives at: entry (new; from Org Brain; inspired by Andy Matuschak's evergreen notes: one note per concept, densely linked)
- Ideas: b00-001, b00-021, b00-042, b00-045, b00-055, b00-056, b00-089, b00-106, b00-107, b00-108, b00-124, b00-144, b09-026
- Gaps: none
- Sources: karant/.claude/agents/recon.md:32; karant/docs/spec/RUNNER.md:566; ss-automation/.claude/explorations/2025-12-26-docs-vs-skills-content-boundaries.md:823; org-brain/GLOSSARY.md:3
- Analogy: "one vocabulary now has five homes and the fence around them is stapled to history" | karant/docs/record/deltas/workflow-vocabulary/RAISE.md:363-365
- State: part: `GLOSSARY.md` has one entry per word (57 in the old form when last counted, 7 in the new); the checks report and do not yet fail a build
- Links: leans on 0.4; feeds 0.6, 0.7 and 0.10; 5.2 (a thing has one home), 12.13 (two copies of a rule are two rules) and 14.21 (one real copy) say the same of stores, rules and code; 14.29 (nothing is built ahead of need)
- Leans on: term (0.3); definition (0.6); link (0.7); value (10.1)

### 0.6 A definition says what the thing is, not what carries it today
- Asks: What belongs in a definition, and what are the other lines of an entry for?
- Situation: An entry defined a word as a row in one named table. The table was moved, and the definition became false although nothing about the thing had changed.
- Structure: Ask of a definition what would make it untrue: only a change in the thing itself should. So the definition says what the thing is, apart from its wording in any one language and apart from what carries it today, which sits on its own line, in backticks, where it can change without the term being decided again. Every other line answers one question with one value from a closed list, a written "none" says someone looked, and the "Differs from" line is the place where "A is like B" pays what it owes: where A is not B.
- Arrives at: definition (new; from Karant; no field named)
- Ideas: b00-004, b00-023, b00-028, b00-034, b00-035, b00-136, b06-107
- Gaps: A5, A6
- Sources: karant/CONTEXT.md:32-41; karant/CONTEXT.md:43-58; karant/docs/record/deltas/register-audit/PROPOSAL.md:390-403; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:53-65
- Analogy: "too concrete and the product moves underneath the definition; too general and the reader fills the gap from their own priors, silently" | karant/CONTEXT.md:39-41
- State: part: the form of an entry is drafted and a script reports against it; 7 entries follow it; the test "what would make this untrue" is applied by a reader, not by a script
- Links: leans on 0.5; feeds 0.11 and 0.13; 1.17 (the same question, asked of any passage, decides how it is kept); 12.2 (where a rule is carried); the database work (what carries a term today)
- Leans on: term (0.3); entry (0.5); ask (4.12); value (10.1)

### 0.7 One kind of link joins every use of a word to its entry
- Asks: How are the books and the dictionary joined, and what happens to everything else when a meaning changes?
- Situation: Karant renamed one status word in a database function. Three callers still read the old word, and people were told their request no longer existed while it sat in the queue; nothing had connected the word to the places that leaned on it.
- Structure: Every use of a term is the same kind of link to its entry, and an entry's "Is a" and "Differs from" lines join it to its neighbours by a stated kind of relation. Because a script can read the links in both directions, the map of concepts can be rebuilt from the dictionary alone, and a changed meaning flags every entry, passage and code name tied to it until each has been read again.
- Arrives at: link (new; from Org Brain)
- Ideas: b00-022, b00-068, b00-076, b00-083, b00-090
- Gaps: none
- Sources: org-brain/docs/vocabulary-stage/ENTRY-FORM.md:67-74; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:98-109; karant/CLAUDE.md:78-89; ss-automation/docs/RELATIONSHIP_ANALYSIS.md:40
- Analogy: "A STATUS WORD IS A CONTRACT." | karant/CLAUDE.md:78
- State: part: Book 1's links are written by a script and the checks on links, order and the map report; no file yet records that a tied passage was read again after a change
- Links: leans on 0.5 and 0.6; feeds 0.15; 9.7 (root) and 9.21 (every chain of "Is a" ends at a root); 2.20 (what a conclusion rests on, gap C6); 15.6 (the route for changing an entry)
- Leans on: concept (0.2); term (0.3); dictionary (0.4); entry (0.5); book (0.8); status (1.9); request (4.1)

### 0.8 A book is a path through the dictionary and never defines a word
- Asks: If the dictionary has every meaning, what is a book for?
- Situation: A document both defines its words and argues with them, and later its definitions are copied into a second document; the two part ways. A reader looking a word up has to read an argument, and a reader following the argument keeps stopping at definitions.
- Structure: The dictionary is a network for looking up; a book is a path through it in learning order, for one subject, between two poles. A book opens with one quotation and its contents, gives every section a heading that states its claim, moves from a situation that shows the right habit to the structure to the word, and leaves out whatever has no natural section in it.
- Arrives at: book (new; from Org Brain; the split between a linked network of notes and paths through it is read from Andy Matuschak's notes)
- Ideas: b00-018, b00-078, b00-091, b00-142
- Gaps: none
- Sources: org-brain/docs/vocabulary-stage/ENTRY-FORM.md:86-96; org-brain/books/1-identity-and-record.md:1-17; ss-automation/.claude/what-if/2025-12-27-loops-as-part-of-thinking-process-architecture.md:412; karant/.claude/skills/unslop/references/taboo-phrases.md:389
- Analogy: "Evergreen note titles are like APIs" | org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:91
- State: part: Book 1 is written in this form; the other sixteen books are not written
- Links: leans on 0.4 and 0.7; feeds 0.15, 0.18 and 0.19; 15.3 (a passage is found by the question it answers)
- Leans on: dictionary (0.4); definition (0.6); claim (2.1)

### 0.9 Every passage has a fixed address that can be said aloud
- Asks: How do I point at one passage so that the pointer still works next month?
- Situation: In Org Brain "D-12" may be an owner's decision, a design candidate, a defect or a decision about style, depending on the file. "See line 240" points somewhere else after the next edit, and the dead pointer still reads as if it were sure.
- Structure: An address names one passage and nothing else anywhere, can be said aloud, stays fixed when the text around it moves, and appears with its name on first use. A pointer names something that can be searched for, never a line number, and a number that means something on one page only never enters lasting writing.
- Arrives at: address (new; from Karant; modelled on how law and scripture are cited, in the owner's words)
- Ideas: b00-025, b00-026, b00-117
- Gaps: H3
- Sources: karant/CONTEXT.md:3948-3965; karant/preferences/report-handles.md:11-46; karant/changes/91-ui-consolidation/contract.md:95-139; org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:71
- Analogy: "Just reference the book like how they do with law and bible to cite from source" | org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:71
- State: part: a section has an address through its heading and citing by book and number is ruled; a fixed address for each paragraph is decided as a direction and not built
- Links: leans on 0.8; feeds 0.10 and 0.20; 1.3 (a mark that means nothing and is never reused); 3.25 (a decision is found by an address that never moves); 15.5 (the route for citing)
- Leans on: decision (3.7)

### 0.10 A citation is a link to the paragraph it cites, and a quotation is exact
- Asks: When I rely on another passage or on someone's words, what exactly do I write?
- Situation: An answer quotes a clause, translated for the reader's convenience. The translated words can no longer be matched against the source, so nobody can check the answer; another answer cites a position the reader cannot see.
- Structure: A citation is a link from a sentence to the address of the paragraph that supports it. A quotation is the source's own words in the source's own language, never reworded, translated or brought up to date; the writer's reading is kept apart from it and marked; a citation that leads nowhere is left out, never shown; and a citation claims no more exactness than the way its position was found allows.
- Arrives at: citation (new; from Karant; no field named)
- Ideas: b00-024, b00-027, b00-038, b00-049, b00-050, b00-127
- Gaps: none
- Sources: karant/docs/spec/PHASE-1.md:15; karant/docs/spec/PHASE-1.md:617; karant/docs/adr/0000-anthropic-direct-key.md:188; karant/docs/outreach/wewebplus/scope.md:38
- Analogy: none
- State: planned: citations as links to paragraph addresses are not built; quoting word for word is practised in these outlines and held by no check
- Links: leans on 0.5 and 0.9; feeds 0.14 and 0.23; 2.16 (primary source) and 2.17 (citable) say how a quoted source is weighed; 15.5 (the route for citing)
- Leans on: link (0.7); address (0.9); claim (2.1); check (2.8); reading (8.1)

### 0.11 A word is borrowed with its meaning, narrowed out loud, or coined
- Asks: Where does a word come from, and may I take a known word and give it our own meaning?
- Situation: Karant's glossary made "production line" the right word and told readers to avoid "workflow", while the schema, the code and the screen all said workflow. A reader who knew the textbook meaning of a borrowed word applied it and was wrong, with nothing to warn them.
- Structure: A word is taken from a field with that field's meaning (borrowed), taken with a stated restriction (narrowed), or made here because no field has it (coined). A borrowed word is never given a local meaning; the entry's From line says which of the three it is and names the field or the person; a new word is checked against the words being retired; and text taken over from elsewhere stays as written, with our differences kept apart from it.
- Arrives at: borrowed word (new; from Karant; "borrowed" is itself borrowed from linguistics, the loanword), with narrowed word and coined word as the other two values of the From line
- Ideas: b00-046, b00-115
- Gaps: A1
- Sources: karant/docs/adr/0007-borrowed-vocabulary.md:14-24; karant/CONTEXT.md:11-30; karant/docs/record/concurrency-vocabulary-2026-0902.md:15; karant/docs/record/lessons.md:474
- Analogy: "a borrow you cannot quote is a coinage wearing a borrowed name" | karant/docs/record/concurrency-vocabulary-2026-0902.md:15-16
- State: part: every entry in the new form has a From line naming the project; the three values and the field or person are the agreed fill for gap A1 and are not on the entries yet
- Links: leans on 0.5 and 0.6; feeds 0.12. Borrowed, narrowed and coined are the three values of the From line, not entries; Karant calls the line Provenance and takes "borrowed" from linguistics, the loanword
- Leans on: entry (0.5); given (0.16); person (1.12)

### 0.12 A borrowed word brings its whole field with it
- Asks: What comes along when a word or an analogy is taken from another field, and how is that kept in view?
- Situation: Karant took "lap" from motor racing for one thing and then used it for a second, and the second use was inside a database rule before anyone had written what the racing analogy was meant to carry. In SS Automation, calling one code path the "main path" made engineers read a hierarchy and a failure into code that had neither.
- Structure: A word is almost never borrowed alone: its field comes with it and keeps supplying structure, including the parts nobody meant to take. So the field is ruled on before the word, the fields in use are listed as a table built from the From lines, a metaphor's limit is written beside the metaphor, and an entry says when its word clashes with the meaning its source field gives it, which is a different fault from two of our own words colliding. A borrowed word that has spread so far that nobody reads it as a picture any more is kept.
- Arrives at: none (links to borrowed word, 0.11)
- Ideas: b00-031, b00-037, b00-047, b00-053, b00-141
- Gaps: A2, A3, A12
- Sources: karant/docs/record/analogy-register.md:3-12; karant/docs/record/analogy-register.md:102-126; karant/CONTEXT.md:3034-3053; karant/CONTEXT.md:1097-1108
- Analogy: "each word = centuries-load-tested compressed bundle of {criteria+process+consequences}" | karant/docs/record/gaps.jsonl:307
- State: planned: the table of fields, the kind of clash on an Avoid line, and the numbered test of whether a borrowed frame still fits (gap A3, later) do not exist; Tradition is an optional line of the entry form today
- Links: leans on 0.11; feeds 0.14; 11.6 (an analogy prepares a reader before the content, gap G6); the database work (gap A4: a word from a metaphor becomes a column only after its field is written down). Tradition stays a line of the entry form; Karant calls a clash with the source field a false friend (from linguistics, the faux ami) and takes analogy as the carrying over of structure from Dedre Gentner
- Leans on: entry (0.5); borrowed word (0.11); rule (3.18)

### 0.13 What is only planned is marked, and what is unmarked is claimed as built
- Asks: How do I tell, on the page, what Org Brain does from what it is meant to do?
- Situation: A book describes a feature in the present tense and a customer relies on it. It was a plan; on the page the built and the planned looked the same.
- Structure: What is built and what is only intended must not read alike. Only the planned is marked, so everything unmarked is a claim that it exists; on an entry the mark is "In code: none yet", which a script checks. An entry may also be admitted while its concept is unsettled, marked open, and an open mark always says what would close it, because writing a thing down is not building it and naming a value is not making it run.
- Arrives at: planned (new; from Karant; borrowed from engineering document control, which keeps design drawings apart from as-built drawings)
- Ideas: b00-020, b00-043, b00-057, b00-101
- Gaps: B9, A17
- Sources: karant/CONTEXT.md:3929-3946; karant/CONTEXT.md:1110-1126; karant/.claude/skills/work-graph/sequence.md:121; agent-kernel-mcp/assets/domain_packs/registry.yaml:203-204
- Analogy: "construction and plant engineering keep the two document sets separate for the life of an asset, precisely because the built thing diverges from the drawn one" | karant/CONTEXT.md:3937-3939
- State: part: "In code: none yet" exists on entries and is checked; a mark on planned passages of a book and the open mark on an entry are not in the form yet
- Links: leans on 0.6; applies to every section of every book through its State line (gap B9); 12.6 (what keeps a rule is written on the rule). The open mark is said in plain words; Karant calls it captured open, narrowed from the Zeigarnik effect of 1927
- Leans on: concept (0.2); entry (0.5); book (0.8); claim (2.1); check (2.8); run (4.7); value (10.1)

### 0.14 When a word changes, what was written before keeps its words
- Asks: A word has been replaced. Which text do I bring up to date, and which do I leave alone?
- Situation: Org Brain's own dictionary uses "judge" in one entry and lists "judge" under Avoid in another. After a rename, someone "fixes" an old dated note and a person's quoted sentence, and now neither says what was said.
- Structure: What is written and what is said or done move apart a little at a time, and nothing fails when they do; in this book the case is a word that the dictionary avoids turning up in live text. A change of word is made in the entry first. Text that states how things are now is brought to the new word; dated writing and quotations keep theirs, a replaced document keeps its text under a dated warning, and a table from old word to new lets old writing be decoded. A use of an avoided word is a finding to be classed and ruled on, never an edit made on sight; the code may be ahead of the dictionary as well as behind it; and a ruling to keep a word is written down as carefully as a ruling to change one.
- Arrives at: drift (new; from Karant and SS Automation; narrowed from the ordinary sense of configuration drift)
- Ideas: b00-013, b00-032, b00-039, b00-040, b00-041, b00-058, b00-059, b00-110
- Gaps: A15, W3
- Sources: karant/docs/record/deltas/register-audit/PROPOSAL.md:124; karant/CONTEXT.md:3097-3103; karant/docs/adr/0007-borrowed-vocabulary.md:26-31; org-brain/GLOSSARY.md:193
- Analogy: "sediment: stale layers that settle because adding feels safe and removing feels risky, until you must core down through them to find what is still live" | karant/.claude/skills/writing-for-agents/SKILL.md:80
- State: part: the vocabulary lint fails a build on an avoided phrase in changed lines; the table from old word to new is planned; whether dated writing keeps its old words is left to the database phase (gap A15)
- Links: leans on 0.3, 0.6 and 0.10; 2.29 links to this entry for knowledge that no longer matches practice; 1.1 (what was written stays written); 2.23 (a correction is added, the old is kept); 15.6 (the route for changing an entry); the database phase, which decides gap A15 and gap S2
- Leans on: dictionary (0.4); entry (0.5); book (0.8); person (1.12); note (2.26); done (4.20)

### 0.15 A word may be used only after the reader has met it
- Asks: In what order must things be written so that a reader is never lost?
- Situation: A section leans on an idea the reader has not met. There is no strange word in sight, so nothing warns either side, and the reader is lost from there on.
- Structure: A passage may lean only on concepts the reader already has: brought along, or met in an earlier passage. That makes reading order a question of what can be reached from what, and it is why an entry links only to its own or an earlier book and why no chain of definitions may run in a circle.
- Arrives at: none (links to link, 0.7)
- Ideas: b00-008, b00-009
- Gaps: none
- Sources: karant/.claude/skills/writing-beats/SKILL.md:27-36; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:104; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:56
- Analogy: "This is what shapes the choose-your-own-adventure." | karant/.claude/skills/writing-beats/SKILL.md:36
- State: part: a script reports a link to a later book and a circle among definitions; inside a book the order is judged by a reader
- Links: leans on 0.2 and 0.7; feeds 0.16 and 0.18; 9.21 (no chain of definitions goes in a circle); 6.2 (common ground, the same idea between two who talk). Karant's writing skill calls such a concept grounded
- Leans on: concept (0.2); entry (0.5); definition (0.6); link (0.7); book (0.8); run (4.7); reading (8.1)

### 0.16 The chain of definitions ends in words every reader brings
- Asks: If every word is defined by other words, where does it stop?
- Situation: Define every word, and the dictionary must go round in a circle or never end. A reader who follows the links down from any entry keeps falling and never lands.
- Structure: The chain ends in a few words that every reader is assumed to bring; they are stated and never defined. Choosing them is the main lever of the whole set: ask too much and readers are shut out, ask too little and the first pages drown in definitions.
- Arrives at: given (new; from Org Brain; coined here; the practice of undefined starting words is that of axiomatic systems)
- Ideas: b00-010
- Gaps: none
- Sources: org-brain/books/1-identity-and-record.md:112-120; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:36; karant/.claude/skills/writing-beats/SKILL.md:38; karant/docs/record/bending-semantic-space.md:44-61
- Analogy: none
- State: part: Book 1 states four such words and three sentences it takes as true; the full set of seven is proposed and not yet ruled by the owner
- Links: leans on 0.15; 1.19 (what Book 1 takes for granted); 9.1 (the two proposed sets of starting words), 9.6 (the three tests for admitting a given; links to this entry) and 9.8 (axiom)
- Leans on: dictionary (0.4); entry (0.5); definition (0.6); link (0.7); ask (4.12)

### 0.17 A reader looks under their own word, not the writer's
- Asks: Why can I not find a thing that I know has been written down?
- Situation: Karant had 74 dated notes, each filed under the word of the day it was written. The note someone needed existed and could not be found, because they looked for it under their own word; and what cannot be found cannot be used.
- Structure: Two people choose the same word for the same thing less than one time in five, so better names alone do not make things findable. What does is a set small enough to read in full, a contents table that asks the reader's question, and the words a reader is likely to try leading to the entry with the right one, so that the system does the translating and not the reader.
- Arrives at: none (said in plain words)
- Ideas: b00-067, b00-128, b06-085
- Gaps: A11, H2
- Sources: karant/CONTEXT.md:2890-2927; karant/docs/record/notebooklm-ecosystem-recon-2026-0912.md:15; ss-automation/.claude/abstractions/decision-2026-01-02-ticker-symbol-resolution.md:147; karant/docs/record/gaps.jsonl:527
- Analogy: "an index is a stored guess" | karant/CONTEXT.md:2906
- State: part: the dictionary is alphabetical, each entry lists the wrong words for its concept, and Book 1 opens with a contents table by question; a generated index and leading a reader's own word to the right entry are planned
- Links: leans on 0.5; feeds 0.18; 1.7 (one thing has many names); 15.1 (one kind of question has one route) and 15.3 (a passage is found by the question it answers, gap H2). Karant calls this the vocabulary problem, borrowed with its definition from Furnas, Landauer, Gomez and Dumais 1987, and departs from the field by listing in full instead of adding aliases
- Leans on: entry (0.5); note (2.26); ask (4.12)

### 0.18 Different readers take different paths through the same set
- Asks: I am an owner, a new platform agent, or a developer at a customer. Where do I start, and what may I skip?
- Situation: A newcomer follows the reading order they were given and spends a day in a long text about something that no longer exists. An owner, a new platform agent and a customer's developer are all handed the same order, and it suits none of them.
- Structure: A book is read through once; the dictionary is looked up at the moment of need; and which book comes first depends on the question the reader arrives with. So a path names its reader and that reader's question, where a text sits says who is expected to read it, and each book's contents table lets a reader enter at the section that answers their own question.
- Arrives at: none (connecting section)
- Ideas: b00-029, b00-088, b00-125
- Gaps: none
- Sources: org-brain/books/1-identity-and-record.md:7; karant/docs/record/arch-views-scout-2026-0903.md:52; ss-automation/.claude/explorations/2025-12-26-docs-vs-skills-content-boundaries.md:79; karant/docs/agents/issue-labels.md:235
- Analogy: "Load the **map** — the low-res view, not every ticket body." | karant/.claude/skills/wayfinder/SKILL.md:122
- State: planned: named paths for kinds of reader do not exist (the plan lists reading paths as later); a contents table by question exists in Book 1
- Links: leans on 0.8, 0.15 and 0.17; 15.3 (defines reading path) and 15.4 (a newcomer's first route); 12.3 (an instruction binds only where it is loaded, gap H1)
- Leans on: dictionary (0.4); book (0.8); given (0.16); platform agent (5.8); reading (8.1)

### 0.19 Each kind of content has a level, and each level has one place
- Asks: Does this sentence belong in a book, in the manual, or in neither?
- Situation: A page of principles in SS Automation grew step-by-step procedures, timeouts and code until nobody could read it in two minutes. When one limit changed, three files had to be edited, and one was missed.
- Structure: Content answers one of four questions: why, how in general, how here, or what to do. Each level has its own place and size; text that changes rarely never depends on text that changes often; and what is needed one level up is summarised and linked, not copied. A number or a tool's name in a statement of principle is the sign that it sits at the wrong level. The books keep to why and how, and the manual to what to do.
- Arrives at: level (new; from SS Automation; no field named in the source)
- Ideas: b00-066, b00-079, b00-081, b00-084, b00-086, b11-151
- Gaps: A16
- Sources: ss-automation/.claude/kernel/abstraction-levels.yaml:28-64; ss-automation/.claude/kernel/abstraction-levels.yaml:259-284; ss-automation/.claude/kernel/axioms.yaml:186-208; ss-automation/.claude/explorations/2025-12-25-documentation-organization-patterns.md:821
- Analogy: "Principles Travel, Material Doesn't" | ss-automation/.claude/explorations/2025-12-26-claude-md-layering-and-skill-compatibility.md:890
- State: part: one boundary exists (guidelines that fit any project are kept apart from projects); the four levels are not stated anywhere and nothing checks them
- Links: leans on 0.5 and 0.8; 9.13 (defines level of abstraction, gap A16); 15.1 (the manual keeps to what to do); 12.3 (an instruction binds only where it is loaded, gap H1); 10.6 (what is always loaded is paid for on every turn). The four levels are SS Automation's
- Leans on: book (0.8); statement (1.16)

### 0.20 Write for a reader who saw nothing that came before
- Asks: What must a page carry so that it can be understood on its own?
- Situation: A report says "as discussed, the earlier issue is fixed here". Its reader saw none of the discussion and does not know which issue, and "here" names a different machine for them than for the writer.
- Structure: Writing is for a reader who saw nothing that came before: every reference names itself where it is used, no word depends on where the writer happens to stand, and a number comes with what it means for the reader. When a careful reader gets it wrong, the page is examined before the reader is; and prose cut down to fragments fails this reader as surely as padded prose.
- Arrives at: none (said in plain words; the word for it is message, defined later at 6.1)
- Ideas: b00-003, b00-006, b00-015, b00-044, b00-137, b00-145
- Gaps: none
- Sources: org-brain/.claude/skills/self-contained-message/SKILL.md:1-12; karant/.claude/skills/explain-visually/SKILL.md:50; karant/docs/record/gaps.jsonl:451; ss-automation/docs/tmp/COMPLIANCE_RULES_ANALYSIS.md:81-86
- Analogy: "Could your grandmother understand this?" | ss-automation/.claude/skills/sales-landing-page/COPYWRITING-PRINCIPLES.md:398
- State: part: a check of this kind is required for every reply to the owner; for books and entries it is a reader's judgment and no rule states it
- Links: leans on 0.9; 6.1 (the receiver has only the message), 6.2 (what is known in one conversation stays there, gap B11) and 6.19 (a helper knows only its brief). Org Brain's skill for replies calls such writing self-contained
- Leans on: report (6.26)

### 0.21 A claim about all of something needs a count of all of it
- Asks: When may I write "all", "every" or "none"?
- Situation: A report says "all the tests pass". The writer ran the three most visible ones.
- Structure: A sentence about all of something is a different kind of sentence from one about some of it: it owes a count of the whole and of the part that was looked at, written "X of Y checked". What was looked for and not found, and what could not be looked at, go in a part of the report that is always present, even when it is empty.
- Arrives at: universal claim (new; from SS Automation; borrowed from logic, the universal quantifier set against the existential one)
- Ideas: b00-002, b00-126
- Gaps: D6
- Sources: ss-automation/.claude/kernel/axioms.yaml:213-225; ss-automation/.claude/kernel/principles.yaml:197-231; karant/CONTEXT.md:1434-1437; karant/.claude/agents/recon.md:28
- Analogy: none
- State: part: the new dictionary scripts print "x of y" by habit; no rule requires it
- Links: feeds 0.23; 8.5 (a count says of how many: census and sample, gap D6); 2.10 (a check that read nothing has not passed, gap C7); 2.8 (reading a thing is not running it, gap D7); 15.12 (done is said only from a check that ran). The rule is SS Automation's axiom that completeness requires enumeration
- Leans on: claim (2.1); report (6.26)

### 0.22 A name or a word of standing claims no more than was shown
- Asks: Which word may I use for how far a thing has come, and what may I call it?
- Situation: A channel that had only been listed was called "watched", and a page republished by hand was called "standing live". Both names failed within a day; by then readers had passed the words on, because a reader inherits the word and not the definition under it.
- Structure: A word says exactly as much as was shown: a coarser one throws away what was learned, a finer one invents exactness that was never there. This applies to names, which can be too general or too particular; to words of standing and praise; to verbs that give a tool a will it does not have; and to words of quality, which are tied to something that can be checked. The form of a sentence is chosen by what was shown, a short form claims no more than the long form behind it, and a promise to people claims no more than the mechanism delivers.
- Arrives at: none (said in plain words)
- Ideas: b00-017, b00-092, b00-093, b00-097, b00-129, b00-131, b00-143, b02-357, b06-172, b06-185
- Gaps: C4
- Sources: karant/CONTEXT.md:1494-1508; karant/.claude/skills/semantic-alignment/SKILL.md:175-180; karant/CONTEXT.md:3685-3690; ss-automation/docs/tmp/FAITHFULNESS_SCORING.md:38-44
- Analogy: "a claim above its proven rung is the over-claiming-word failure" | karant/CONTEXT.md:3688-3689
- State: planned: no rule states it, and the gap's fill expects an editor's question, not a script
- Links: leans on 0.3; feeds 0.23; 2.18 (a check ends in one of three words); 8.23 (what was shown is good only where it was shown); 12.6 (grade). Karant calls the rule finest-truthful-grain, coined there and resting on Paul Grice's maxims of quantity and quality
- Leans on: definition (0.6); claim (2.1); channel (6.6); mechanism (12.1)

### 0.23 When a claim reaches past what was checked, the step is written down
- Asks: I checked one thing and want to say something wider. What do I owe the reader?
- Situation: A fast test of one module was real. The report said the whole route was "proven", and the owner forwarded it to a third party within the hour; the step from "the module works" to "the route works" had never been written, so nobody could question it.
- Structure: Between what was checked and what is claimed there is a step, and when the claim reaches further than the check, that step is written at the moment of claiming, with the range the claim is good for; "it depends" is not such a range until it says on what. A rewrite may not drop a quantifier, a condition or a cautious word that carries the range; a sentence that rests on nothing is shown and marked; and what the source says, what the writer reads into it and what the writer recommends are labelled as three things.
- Arrives at: warrant (new; from Karant; borrowed from Stephen Toulmin, The Uses of Argument, 1958, and narrowed: written at the moment of claiming, not found afterwards by a critic)
- Ideas: b00-014, b00-019, b00-064, b00-069, b00-130
- Gaps: C5
- Sources: karant/CONTEXT.md:2164-2186; karant/.claude/skills/unslop/references/fact-preservation.md:53; karant/.claude/skills/unslop/references/packs/pack-register-guards.md:11; karant/docs/record/settings-sync-recon-2026-0921.md:868
- Analogy: "The inferential license carrying GROUNDS to a CLAIM" | karant/CONTEXT.md:2165
- State: part: the rule for replies labels an assumption; nothing yet requires the step itself to be written
- Links: leans on 0.10, 0.21 and 0.22; 2.1 (claim) and 2.2 (scope) define the words this section says plainly (gap C2); 2.25 (assumption, the unstated step kept by kind); 15.13 (a report says what was not checked, gap C5). Karant calls the written step a warrant, borrowed from Stephen Toulmin, The Uses of Argument, 1958, and narrowed: written at the moment of claiming
- Leans on: claim (2.1); check (2.8); reach (2.10); report (6.26); step (7.7); route (15.1)

## Fates

b00-001 placed 0.5
b00-002 placed 0.21
b00-003 placed 0.20
b00-004 placed 0.6
b00-005 placed 0.2
b00-006 placed 0.20
b00-007 out later: a glossary kept per learner is a teaching tool; lessons are ruled out
b00-008 placed 0.15
b00-009 placed 0.15
b00-010 placed 0.16
b00-011 moved 15: how a writer goes about a piece is a procedure
b00-012 placed 0.2
b00-013 placed 0.14
b00-014 placed 0.23
b00-015 placed 0.20
b00-016 placed 0.3
b00-017 placed 0.22
b00-018 placed 0.8
b00-019 placed 0.23
b00-020 placed 0.13
b00-021 placed 0.5
b00-022 placed 0.7
b00-023 placed 0.6
b00-024 placed 0.10
b00-025 placed 0.9
b00-026 placed 0.9
b00-027 placed 0.10
b00-028 placed 0.6
b00-029 placed 0.18
b00-030 placed 0.3
b00-031 placed 0.12
b00-032 placed 0.14
b00-033 merged b00-013
b00-034 placed 0.6
b00-035 placed 0.6
b00-036 placed 0.3
b00-037 placed 0.12
b00-038 placed 0.10
b00-039 placed 0.14
b00-040 placed 0.14
b00-041 placed 0.14
b00-042 placed 0.5
b00-043 placed 0.13
b00-044 placed 0.20
b00-045 placed 0.5
b00-046 placed 0.11
b00-047 placed 0.12
b00-048 merged b00-024
b00-049 placed 0.10
b00-050 placed 0.10
b00-051 merged b00-025
b00-052 out later: which language a screen, a question and an answer use is an interface choice
b00-053 placed 0.12
b00-054 placed 0.3
b00-055 placed 0.5
b00-056 placed 0.5
b00-057 placed 0.13
b00-058 placed 0.14
b00-059 placed 0.14
b00-060 merged b00-021
b00-061 merged b00-023
b00-062 merged b00-024
b00-063 moved 2: marking who wrote a passage is about how far to trust it
b00-064 placed 0.23
b00-065 placed 0.4
b00-066 placed 0.19
b00-067 placed 0.17
b00-068 placed 0.7
b00-069 placed 0.23
b00-070 merged b00-065
b00-071 out local: several senses of words inside SS Automation's own commands
b00-072 merged b00-073
b00-073 placed 0.4
b00-074 merged b00-065
b00-075 placed 0.4
b00-076 placed 0.7
b00-077 merged b00-039
b00-078 placed 0.8
b00-079 placed 0.19
b00-080 merged b00-089
b00-081 placed 0.19
b00-082 out local: a folder convention of one project's commands
b00-083 placed 0.7
b00-084 placed 0.19
b00-085 merged b00-084
b00-086 placed 0.19
b00-087 moved 12: what is always loaded decides where a rule binds
b00-088 placed 0.18
b00-089 placed 0.5
b00-090 placed 0.7
b00-091 placed 0.8
b00-092 placed 0.22
b00-093 placed 0.22
b00-094 merged b00-068
b00-095 merged b00-068
b00-096 placed 0.4
b00-097 placed 0.22
b00-098 merged b00-045
b00-099 merged b00-073
b00-100 merged b00-105
b00-101 placed 0.13
b00-102 merged b00-065
b00-103 out later: a meaning written on a column belongs to the database work
b00-104 placed 0.1
b00-105 moved 4: lowering a wish into made things is how work is specified
b00-106 placed 0.5
b00-107 placed 0.5
b00-108 placed 0.5
b00-109 out local: two Org Brain files contradict each other; a repair, not book matter
b00-110 placed 0.14
b00-111 placed 0.3
b00-112 merged b00-111
b00-113 out duplicate-of-book: Book 1's closing section says exactly this
b00-114 placed 0.3
b00-115 placed 0.11
b00-116 merged b00-114
b00-117 placed 0.9
b00-118 moved 4: phase and step are Work's words; the clash is settled there
b00-119 merged b00-110
b00-120 merged b00-089
b00-121 merged b00-106
b00-122 merged b00-110
b00-123 placed 0.3
b00-124 placed 0.5
b00-125 placed 0.18
b00-126 placed 0.21
b00-127 placed 0.10
b00-128 placed 0.17
b00-129 placed 0.22
b00-130 placed 0.23
b00-131 placed 0.22
b00-132 moved 9: finding objects and operations from a description is the algebra's method
b00-133 merged b00-081
b00-134 merged b00-076
b00-135 placed 0.1
b00-136 placed 0.6
b00-137 placed 0.20
b00-138 merged b00-091
b00-139 placed 0.3
b00-140 merged b00-076
b00-141 placed 0.12
b00-142 placed 0.8
b00-143 placed 0.22
b00-144 placed 0.5
b00-145 placed 0.20

## Received

b02-357 placed 0.22
b06-085 placed 0.17
b06-103 placed 0.1
b06-106 merged b00-145
b06-107 placed 0.6
b06-172 placed 0.22
b06-185 placed 0.22
b09-026 placed 0.5
b11-151 placed 0.19
b12-186 merged b00-028

## Entries

concept | new | 0.2 | A set of properties that belong together and have been given one name.
term | new | 0.3 | A word or phrase that names exactly one concept everywhere inside Org Brain.
dictionary | new | 0.4 | The set of all entries: the one language in which Org Brain's books, rules and names in code are written and read.
entry | new | 0.5 | The one place where a term's meaning is written.
definition | new | 0.6 | The one or two sentences of an entry that say what the thing is, so that only a change in the thing could make them untrue.
link | new | 0.7 | A use of a term, in a book or in another entry, that leads to that term's entry.
book | new | 0.8 | Prose that leads a reader through part of the dictionary in learning order, for one subject; it uses terms and never defines them.
address | new | 0.9 | A fixed name for one passage, unique everywhere, that can be said aloud and does not change when the text around it does.
citation | new | 0.10 | A link from a sentence to the address of the passage that supports it.
planned | new | 0.13 | The mark on a passage or an entry that describes what Org Brain does not do yet; whatever is unmarked is claimed as built.
drift | new | 0.14 | The difference that grows between what is written and what is said or done, without any failure; a use of an avoided word is the case this book meets.
given | new | 0.16 | A word used without a definition, because every chain of definitions must end somewhere.
borrowed word | new | 0.11 | A term taken from a field together with the meaning it has there.
level | new | 0.19 | Which of four questions a piece of content answers: why, how in general, how here, or what to do.
universal claim | new | 0.21 | A sentence about all of something; it states how many there are and how many were checked.
warrant | new | 0.23 | The written step that carries a claim beyond what was checked.

## Disagreements and doubts

- The writing rules need words from later books. Sections 0.21 to 0.23 are about claims and what was checked, and the gap list puts them in "the writing half of Book 0" (C4, C5, D6). But "statement" is Book 1's word, and claim (2.1), scope (2.2), evidence (2.7) and assumption (2.25) are defined in Book 2. After the second pass these three sections define no word of their own: they say the rule in plain English and point forward to 2.1, 2.2, 2.25, 8.5 and 15.12. If that reads as too weak, the alternative is to keep 0.19 and 0.20 here and move 0.21 to 0.23 behind Book 2, or into the manual, where 15.12 and 15.13 already carry the same gaps as routes. This is the placement I am least sure of.
- The poles stay as the owner set them, reading and writing. The material suggested one rival pair, sender and receiver (0.1), but that pair covers only Part I; reading and writing cover all four parts, because a meaning is fixed when it is written and remade each time it is read, and the dictionary is what stands between the two acts.
- The inventory and the words kept. `inventory-karant-ss.csv` gives the fate local to Drift and to As-built / as-designed. The second pass keeps drift (ruled for this book, one entry with Book 2 linking) and planned as entries, so those two inventory rulings are reopened. The other Karant words the inventory rules local (Coupling taxonomy, Finest-truthful-grain, Warrant, Vocabulary problem, Naturalised, False friend, Captured open, Semantic model) are now only named in Links lines as the sources' names, which agrees with the inventory.
- Demoted in the second pass, from 27 entries to 12. No rule, record or check of ours treats any of these differently from its nearest neighbour, so each section now says the idea in plain words and its Links line keeps the source's name and where that name was borrowed from: semantic coupling (0.1; 14.20 defines connascence); quotation (0.10; the rule on exact words needs no entry beside citation); borrowed word, narrowed word and coined word (0.11; they are the three values of the From line, and a value of a closed list is not an entry); tradition (0.12; it is a line of the entry form) and false friend (0.12; a kind written on an Avoid line); open (0.13; a mark that is not in the form yet); grounded (0.15; a script already keeps the order, and the word sits too near Grounded case of 8.20); vocabulary problem (0.17); level (0.19; 9.13 defines level of abstraction, and one word for both is better than two); self-contained (0.20; a rule's name); universal claim (0.21; 8.5 defines census and sample); finest truthful grain (0.22; a rule's name); warrant (0.23; 2.1 and 2.25 define claim and assumption).
- Kept, with the check or rule that earns each its place: concept (one entry per concept; the map of concepts), term (the check that no term appears twice and that no avoided word is another entry's term), dictionary (the owner's ruling that `GLOSSARY.md` is the home; the map is built from it alone), entry and definition (the checks on an entry's lines, on a definition's length and on what it may link to; a change of definition is what flags dependents), link (the check that every link leads to one entry), book (the Book line; a book never defines), address and citation (the owner's two rulings; a citation leads to a passage, a link to an entry), planned ("In code: none yet", which a script reads), drift and given (assigned to this book in the second pass). Of these, concept beside term and dictionary beside entry are the pairs a stricter reading could still fold into one.
- Admission: `GLOSSARY.md` line 3 says a word gets an entry "the first time it is understood two ways; nothing is defined ahead of need", and the planned books define ahead (b00-106). Section 0.5 states the old rule. One of the two has to give, or the rule has to say that a book's starting words are admitted ahead.
- Scope: Karant (finding F-003) and SS Automation let one word carry several meanings, each inside a stated scope; Org Brain rules one meaning per word (gap A7, kept as ruled). Book 2 defines scope (2.2) for claims and noted that Book 0 might claim the word; this outline does not, and 0.3 says "inside stated bounds" in plain words. b00-123, a project's glossary that overrides the general meaning inside that project, has no built place here until an organization's own vocabulary can extend ours (gap A18, later). It is placed in 0.3 as the reason bounds are stated at all.
- The Avoid line against "say the wanted word" (gap A13): Karant warns that naming a forbidden word makes it more available, while every entry of ours carries an Avoid line and the lint reads 84 of them. The agreed fill keeps both; 0.3 carries the writing rule and 0.17 gives the Avoid line its other job, as the place a reader's own word leads from.
- Renames (gap A15, taken from the merged list, not named for this book): 0.14 says dated writing and quotations keep their old words and a table decodes them. The input still gives the plan as "rename everything now" with "no alias or mapping left". The plan has changed since: by the owner's ruling of 22 Dec 2026 (the entry headed "He ruled on the renames"), renames in text stay in this stage, renames of code and databases move to the database phase, the "no alias" condition is gone, and the database phase decides whether dated writing keeps its old words. So 0.14's central rule is still open, and the text renames of this stage will meet the question first.
- The givens (0.16): seven are proposed by Zoe in `ENTRY-FORM.md` and not answered by the owner; SS Automation has eleven primitives as a rival set; Book 1 already states four. The section is written so that it stands whichever set is ruled.
- Reading paths (0.18): the task for this book says to cover paths for different readers; the plan (`TRANSITION-PLAN.md` line 97, under "Ideas marked by him as later") lists reading paths among the ideas the owner marked as later. The section is in, marked planned, with no named paths.
- Interactive and visual explanation: 78 of the 229 readers' notes are about it. It is set aside as later and has no section. The notes on analogies are used in 0.12 and in the Analogy lines; a full list of the analogy families in use belongs to the table of fields that gap A2 asks to be generated.
- Domain languages: fifteen ideas describe SS Automation's registered languages for single fields (a language, a specification written in it, a command acting on it). The outline keeps only what is true of Org Brain's one dictionary (0.4) and points to 14.24, where Book 14 keeps the domain pack as a pattern. b00-100 and b00-105 (five steps from a wish to made things) went to Book 4, and Book 11 or 15 could claim them.
- Org Brain's own text disagrees with itself in places the readers found, and none of it is book matter: b00-109 (one skill file says to delete a replaced decision, against the rule that nothing is deleted; the second quotation was not found by the script or by me); b00-110, b00-119 and b00-122 (avoided words used in the dictionary itself and in two standards); b00-111 and b00-112 ("decision record" and "run record" each name three things; b00-112's words are at `org-brain/docs/agent-bus/README.md:139`); b00-117 (id prefixes); b00-118 (phase and step change places between two decisions). They are used as situations in 0.3, 0.9 and 0.14 and should also go to milestone 2 as rulings.
- Ideas placed although their quote check was not ok, with the place where I found the words: b00-101 at `agent-kernel-mcp/assets/domain_packs/registry.yaml:203-204`; b00-104 at `agent-kernel-mcp/assets/skills/database-migration/SKILL.md:184` (also `ss-automation/.claude/skills/database-migration/SKILL.md:207`); b00-110 at `org-brain/GLOSSARY.md:193` against the Avoid line at `:110` (the second example in the idea, "Each step agent's instructions", I did not find); b00-111 at `org-brain/docs/agent-architecture/README.md:29`; b00-145 at `ss-automation/docs/tmp/COMPLIANCE_RULES_ANALYSIS.md:81` and `:86`.
- Twenty-three sections is above the usual eight to sixteen, and after the second pass twelve of them define a word, ten say a rule in plain words and one connects. The owner named five subjects for this book and seventeen gaps name it. No section was added or removed in the second pass.
- Order inside Part II: gap A12 (an Avoid line says whether the clash is with an outside field or with another word of ours) is placed in 0.12, after "borrowed" is defined, although the Avoid line itself first appears in 0.6.
- The opening quote is the last clause of Karant's Coupling taxonomy entry and keeps its capitals. Two others were considered: "A paraphrase of a definition is a new definition." (`karant/.claude/agents/recon.md:32`) and "two people spontaneously choose the same term for the same familiar object less than 20% of the time." (`karant/CONTEXT.md:2893-2894`).
- The link from the entry and the book to Andy Matuschak's notes rests on one line of the plan that is marked as Zoe's reading, unchecked (`TRANSITION-PLAN.md` line 91). The Analogy line of 0.8 quotes his words as that plan line gives them, not from his pages.
- Gap H1 (every kind of writing has a stated moment when it is loaded, and a rule binds only where it is loaded) bears on reading and has no section here; 12.3 and 11.4 carry it, and 0.18 and 0.19 link to 12.3. b00-087 went to Book 12 with it.
- Drift is now one entry for the set, defined here in the general sense (the difference that grows between what is written and what is said or done), with a use of an avoided word as the case this book meets; 2.29 links to it for knowledge against practice. This settles gap W3 by taking both senses under one definition. Two things follow that someone should check: Karant's own entry restricts the word to vocabulary and says a drift is seen "at the moment of touch", while SS Automation's sense is read at set times, so the one entry must not promise either way of finding it; and 3.26 also names gap W3.
- Given is defined here and 9.6 links to it. Book 9 states three tests for admitting a given; 0.16 says only why such words must exist and what choosing them costs, so the tests stay in 9.6 and the entry's one definition has to serve both.
- Overlap with the manual, for the owner or the coordinator to settle: 15.3 defines reading path, which is the subject of 0.18 (kept here as a connecting section, marked planned); 15.5 (the route for citing) and 15.6 (the route for changing an entry) are the "what to do" of 0.9, 0.10 and 0.14. By the levels of 0.19 that split is right, as long as the manual links back and does not restate the reasons.
- Received in the second pass, ten ideas: eight placed (0.1, 0.5, 0.6, 0.17, 0.19 and three in 0.22), two merged. b06-106 has the same source sentence as b00-145, already in 0.20. b12-186 (an instruction states the intent, never the tool's name) says what b00-028 says in 0.6, and 0.19 now names a tool's name beside a number as a sign of the wrong level. b09-026 (widen an existing word before adding one that covers part of it) was applied once in SS Automation, to a command; in 0.5 it becomes a rule for admitting words, which nothing of ours keeps yet.
- `TRANSITION-PLAN.md` was edited while this outline was being written, and its line numbers moved by four. The three places cited from it (lines 71, 91 and 97) are as of commit `d22a38d`; each is inside a dated entry whose heading can be searched for, which is the rule of 0.9 applied to this outline.
