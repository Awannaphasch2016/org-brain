# Gaps against Karant and SS Automation: merged draft

Draft by Zoe, 22 Dec 2026, fifth version. Merged from all three lists on issue 738: Zoe's 45 lines, Ivy's 46 lines, and Hugo's 91 rows and 7 word clashes. 95 gaps in eleven groups. Ivy has checked every gap (the first 72 on the bus, the other 23 on issue 738 at 20:55) and her changes are applied. Hugo has not yet checked the merge.

Each gap names who found it: Z is Zoe's line number, I is Ivy's, H is Hugo's section and row in the order of his post. "Check" records what was said and how it was settled.


## A. How the dictionary works

### A1. A word is borrowed with its definition, narrowed with the narrowing stated, or coined. It is never borrowed and redefined.

- Found by: Z1, I33, H7.3
- In the source's words: "A borrowed word carrying a local meaning is worse than an invented one: the reader applies the textbook meaning and is silently wrong"
- Source: Karant docs/adr/0007-borrowed-vocabulary.md L14-24; CONTEXT.md L11-30
- Org Brain today: Weaker. An entry records its source project, not which of the three it is, nor the field it came from. No Where-we-depart line.
- Proposed fill: Entry form gains an Origin line: borrowed (naming the field), narrowed (saying how) or coined. Rule: a borrowed word is never redefined.
- Where it would go: Book 0; ENTRY-FORM
- Who decides: owner (already asked: borrow-or-coin)

### A2. A borrowed word brings its whole field with it, so the fields in use are listed and watched, not only the words.

- Found by: Z2
- In the source's words: "a word is almost never borrowed alone — it arrives with a whole source field attached"
- Source: Karant docs/record/analogy-register.md L3-12, L102-126
- Org Brain today: Nothing.
- Proposed fill: Book 0 carries a table of the fields our words come from, generated from the Origin lines so it is never typed twice.
- Where it would go: Book 0
- Who decides: us

### A3. A test, with numbers, for whether a borrowed frame still fits, and a statement of what would prove the test itself wrong.

- Found by: Z3
- In the source's words: "a zero with a tradition is a verdict; a zero without one is a blank"
- Source: analogy-register.md L346-449, L475-487
- Org Brain today: Nothing.
- Proposed fill: Later. Nothing to run until Origin lines exist.
- Where it would go: Book 0; a check in milestone 3
- Who decides: later
- Check: Ivy: leave unfilled for now. Agreed.

### A4. A metaphor's word may not become a column or a stored value until its tradition is written down.

- Found by: Z4
- In the source's words: "One line of prose before one line of DDL"
- Source: analogy-register.md L33-60, L451-473; semantic-alignment SKILL.md L156-161
- Org Brain today: Nothing.
- Proposed fill: Schema-stage rule: a word becomes a column or a stored value only when its entry exists.
- Where it would go: Schema stage S2
- Who decides: Hugo

### A5. The form of an entry is left open on purpose. Every marker is optional, and none is written to fill a slot.

- Found by: Z5, I33, H7.1
- In the source's words: "Every marker is optional, permanently … A departure written to fill a slot is worse than an absent one"
- Source: CONTEXT.md L43-74; adr/0007 L66-81
- Org Brain today: Disagrees. ENTRY-FORM.md fixes the lines of an entry and a check requires them. Hugo: check 1 requires all six labelled lines on every entry.
- Proposed fill: Keep required only the lines every entry truly has (Is a, Differs from, Origin). Tradition, Where we depart and In code become optional.
- Where it would go: ENTRY-FORM
- Who decides: owner (new: our form disagrees with his own earlier rule)

### A6. A definition says what the thing is. What carries it today is kept apart, so it can change without re-deciding the term.

- Found by: Z6, I34, H7.2
- In the source's words: "Concretize when the concrete thing is constitutive; generalize when it is merely current"
- Source: CONTEXT.md L32-41
- Org Brain today: Partly. The "In code" line is close; the test is not applied to definitions. Hugo: the "In code" line does not say whether a table is what the word means or only what carries it today.
- Proposed fill: State the test once in Book 0; "In code" is the place for what carries a term today.
- Where it would go: Book 0; ENTRY-FORM
- Who decides: us

### A7. A meaning holds inside a declared scope. A term with several meanings carries the clues that tell them apart.

- Found by: Z12, Z20, I32, H7.4
- In the source's words: "nothing is true absolutely; everything is true relative to a declared scope"
- Source: bending-semantic-space.md L65-87; SS axioms.yaml L161-173; SS glossary.yaml L255-267, L664-715
- Org Brain today: Disagrees. We allow one meaning per word and state no scope on a claim.
- Proposed fill: Keep one meaning per word inside Org Brain, as ruled. Book 0 states that every entry's scope is Org Brain; a source word's other senses go in Differs from.
- Where it would go: Book 0
- Who decides: us

### A8. Merging two words owes a statement of where they differ.

- Found by: Z13
- In the source's words: "Every 'A is B' claim owes an 'and here is where A is not B' pass"
- Source: bending-semantic-space.md L154-174; SS glossary.yaml L857-863
- Org Brain today: Partly. The Differs-from line does it for entries. Nothing for merge rulings.
- Proposed fill: Every merge ruling in the inventory records where the two words differ.
- Where it would go: Inventory, milestone 2
- Who decides: us
- Check: Ivy: her line I27 was about things, not words; split out as D10.

### A9. A set of primitives earns the name only if combining them yields concepts nobody added by hand.

- Found by: Z14, I37, H7.12
- In the source's words: "If every new concept requires a new name, you have a glossary, not an algebra."
- Source: bending-semantic-space.md L44-61
- Org Brain today: Nothing. Book 1 names four roots and seven givens without such a test.
- Proposed fill: Acceptance test for the algebra book: a stated number of concepts derived by composition, listed.
- Where it would go: Book 9
- Who decides: owner (already asked: primitives)

### A10. Axioms state their grounds and their counter-examples; principles show the chain that derives them; an axiom that can be derived is demoted.

- Found by: Z19, I38, H4.16, H4.17
- In the source's words: "Falsifiable: Can identify counter-examples (which refine, not refute)"
- Source: SS axioms.yaml L16-20, L238-264; SS principles.yaml L1-21, L64-67; SS schema.yaml L187-224
- Org Brain today: Weaker. Book 1 takes three sentences as true without argument. No derivation chain on a rule. Hugo: a knowledge record has sources and origin, no reasoning chain and no link saying "this rule is that principle in this domain". A rule has no kind, scope or severity.
- Proposed fill: Each axiom in Book 9 carries its justification and a counter-example. A rule record gains a "derives from" line.
- Where it would go: Book 9; rule record form
- Who decides: Hugo and Ivy

### A11. Why naming matters and why names alone do not let people find things.

- Found by: Z15, I36, H7.6
- In the source's words: "two people spontaneously choose the same term for the same familiar object less than 20% of the time"
- Source: CONTEXT.md L2890-2904; bending-semantic-space.md L22-40
- Org Brain today: Nothing. Hugo: "In code" lines are an index of instances and stay true only because check 5 enumerates the live schema.
- Proposed fill: Book 0 says it plainly. The critique step already tests finding.
- Where it would go: Book 0
- Who decides: us

### A12. A clash with an outside field's meaning is a different fault from one word used two ways inside the project.

- Found by: I35, H7.5
- In the source's words: "False friend against collision"
- Source: CONTEXT.md L3044-3053; SS glossary.yaml L26
- Org Brain today: Nothing. Our Avoid line does not tell them apart. Hugo: "Avoid" lists wrong words for the concept; SS's disambiguation says what the term does not mean, a different thing.
- Proposed fill: An Avoid line says which kind it is: an outside meaning, or another word of ours.
- Where it would go: ENTRY-FORM
- Who decides: us

### A13. Telling an agent what not to say makes the forbidden word more available. State the wanted word instead.

- Found by: Z16
- In the source's words: "steering by prohibition drags the forbidden behaviour into context and makes it more available"
- Source: Karant .claude/skills/writing-for-agents/SKILL.md L74
- Org Brain today: Disagrees in practice. 84 banned terms and an Avoid line on each entry.
- Proposed fill: No change to entries (Karant's own entries carry Avoid lines). The writing rules say: state the wanted word first.
- Where it would go: Writing half of Book 0
- Who decides: us

### A14. Every change to the vocabulary passes the owner, not only conflicts.

- Found by: Z17
- In the source's words: "only Anak ratifies"
- Source: Karant .claude/skills/semantic-alignment/SKILL.md L182-199
- Org Brain today: Differs. Decision 4: the owner rules on conflicts only.
- Proposed fill: Leave as ruled on 22 Dec. Recorded as a difference from his earlier rule.
- Where it would go: none
- Who decides: none

### A15. After a rename, only rule-like text is swept. Dated records stay as written, and identifiers move only by their own migration.

- Found by: Z18, H5.13
- In the source's words: "A record is not repaired."
- Source: semantic-alignment SKILL.md L206-208, L255-257; adr/0007 L26-31
- Org Brain today: Differs. Decision 3 of 22 Dec renames everything now, live databases included.
- Proposed fill: Dated records keep their old words; the dictionary carries a table from old word to new so they still decode.
- Where it would go: Milestone 5
- Who decides: owner (new)
- Check: Hugo's list adds a related difference, noted and not reopened: Karant moves a thing only along a path whose every intermediate state works (CONTEXT.md L3470-3496), while the owner ruled on 22 Dec that old command names are removed at once.

### A16. Content has a level (why, how in general, how here, what to do), and content at the wrong level is a fault with a name.

- Found by: H4.20
- In the source's words: "Level(WHY) > Level(HOW) > Level(WHAT)"
- Source: SS abstraction-levels.yaml L28-64, L259-284; SS axioms.yaml L186-208
- Org Brain today: Partly. One boundary exists (project-agnostic guidelines apart from projects/). A check keeps numbers in skill text, where the source moves them out.
- Proposed fill: The writing half of Book 0 states the levels; books keep to why and how, the manual to what.
- Where it would go: Writing half of Book 0
- Who decides: us
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### A17. An entry may be admitted before its concept is finished, marked so in its first line.

- Found by: H7.7
- In the source's words: "An entry admitted to this file BEFORE its concept is finished, marked so in its first line"
- Source: CONTEXT.md L1110-1126
- Org Brain today: Nothing in the form.
- Proposed fill: Allow an "open" mark on an entry. An open mark always names what would close it; without that it is only a to-do, which Karant avoids by name (CONTEXT.md L3207-3213). Goes with the question of optional lines (A5).
- Where it would go: ENTRY-FORM
- Who decides: depends on A5
- Check: From Hugo's list. Ivy: an open mark must name its closing condition. Agreed.

### A18. "Is a" says what kind a thing is. What a kind takes from its parent is declared separately.

- Found by: H7.10
- In the source's words: "children have a voice to explain HOW they want to inherit"
- Source: SS schema.yaml L932-1134; SS glossary.yaml L290-373
- Org Brain today: Nothing.
- Proposed fill: Later; nothing of ours needs it until an organization's own knowledge extends Org Brain's.
- Where it would go: none
- Who decides: later
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### A19. Our prose file is the source and the map is derived from it; SS Automation does it the other way.

- Found by: H7.9
- In the source's words: "Human-readable glossary tables … are DERIVED from this file"
- Source: SS glossary.yaml L4-7
- Org Brain today: Differs in direction. Decision 2 of 22 Dec makes GLOSSARY.md the home.
- Proposed fill: Leave as ruled. Recorded as a difference.
- Where it would go: none
- Who decides: none
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.


## B. Identity, record and time

### B1. Karant avoids the word "entity" and uses a narrower idea: a thing is only its finite, named set of properties.

- Found by: Z7, H3.4, H3.5, H8.3
- In the source's words: "entity, thing, resource (each drops the finite-set discipline)"
- Source: CONTEXT.md L3242-3252; adr/0007 L107-117; SS schema.yaml L509-551
- Org Brain today: Disagrees. Book 1 is built on Entity. Hugo: SS defines identity by the properties that must match; Book 1 says an entity "carries a mark that means nothing" and nothing else about it is fixed. The entry's Tradition line names SS's use and not Karant's objection.
- Proposed fill: Owner rules. Zoe's and Ivy's joint recommendation (issue 738, 19:08 to 19:10): keep "entity", with a Tradition line saying it is a narrowed borrow from domain modelling; narrowing is inside Karant's own rule. Beside it, the new evidence: Karant lists "entity" as a word to avoid and says why. The two files take opposite stances, which is why each avoids the other's word.
- Where it would go: Book 1
- Who decides: owner (already asked: keep entity)
- Check: Ivy: the draft showed only the evidence against. Fixed.

### B2. Identity exists through three bindings (declared, authenticated, attributed), each with its own trust grade that is always named.

- Found by: Z8, I16, I41, H3.3, H3.6
- In the source's words: "a claim about 'who' is incomplete without naming which binding carries it"
- Source: CONTEXT.md L3297-3334; SS glossary.yaml L636-646; CONTEXT.md L3380-3384
- Org Brain today: Weaker. Book 1 says the ways are not equally strong and names no grades. SS uses the word for sameness over time, a sense Karant excludes. Hugo: the code has no grade (external_identities), and on the bus a session becomes "hugo" by typing a start command. Nothing sets what a writer claims beside what the store saw.
- Proposed fill: Identity entry and Book 1 take the three bindings and name the trust grades.
- Where it would go: Book 1
- Who decides: us

### B3. A piece of writing is classified by what would make it untrue, never by what it calls itself. Six kinds follow, each kept differently.

- Found by: Z9
- In the source's words: "A passage nothing can make untrue — it could only have been wrong on the day it was written"
- Source: Karant docs/agents/storage.md L7-25; CONTEXT.md L2955-2971
- Org Brain today: Weaker. Record, Knowledge record and Decision record exist; no one question sorts a passage.
- Proposed fill: Book 1 adopts the one question and the six kinds, mapped onto the kinds we already have.
- Where it would go: Book 1
- Who decides: us

### B4. What happened is one thing; the record of it is another. Most happenings are never recorded.

- Found by: I12, H1.6
- In the source's words: "Occurrence: Something that happened. Most are never recorded"
- Source: CONTEXT.md L3055-3066; SS glossary.yaml L584-607
- Org Brain today: Nothing. "Happen" is taken for granted in Book 1. (The inventory drops Occurrence.) Hugo: the bus's event kind is free text with no closed list, and no event carries a trust grade.
- Proposed fill: Book 1 states the difference in plain words. Event becomes a kind of record: one that records a happening and has a declared type from a closed list (Karant L3063-3066). Event and Statement are two kinds of record with a rule between them: an event says a thing happened; a statement says someone holds a thing to be so. The making of a statement is recorded as that statement's author and time, not as a second record. The happening itself is named in plain words, with no entry.
- Where it would go: Book 1
- Who decides: us
- Check: Ivy confirmed on one condition, now met in the fill: the entry must say how event and statement relate, or a reader can file a statement under both. Agreed.

### B5. A stored row is about a standing thing or a completed happening, and that one answer fixes who may write it, how often it changes, how it is read and how long it lives.

- Found by: Z44, I13, H1.1
- In the source's words: "DETERMINES four properties … write authority · change rate · read shape · lifetime"
- Source: CONTEXT.md L3512-3537
- Org Brain today: Nothing on the four properties. Hugo: pairs of this shape exist unnamed (obligations with obligation_events; organization_settings with acted_for_records).
- Proposed fill: A short section in Book 1; the schema stage's table description carries the answer per table.
- Where it would go: Book 1; schema stage S2
- Who decides: Hugo

### B6. What is known is kept apart from what happened, with a rule for which is which.

- Found by: Z36, I14, H1.8
- In the source's words: "If it has a timestamp or causality → Episodic. If it's a standalone fact → Semantic."
- Source: SS memory-systems.md L357-365; SS consciousness-architecture.md L105-132; CONTEXT.md L3574-3580
- Org Brain today: Partly. Decision record and Knowledge record exist as two kinds, without the rule or the reason. Hugo: knowledge/ holds dated decisions beside standing rules in one folder with one front matter; the difference is a class value.
- Proposed fill: The Knowing book gives the rule and the reason for the two kinds of record.
- Where it would go: Book 2
- Who decides: us

### B7. State is always stored. A missing value is a fault that can be detected, not a meaning.

- Found by: I10
- In the source's words: "a missing label is a detectable violation, not a meaning"
- Source: CONTEXT.md L150-153
- Org Brain today: A different statement. For us a missing record gives the status "unknown".
- Proposed fill: Book 1 tells three cases apart and fills none of them in by default: no record, where none was owed; no record, where one was owed (a fault that can be detected); and a record that says "not known", written by an act. The second case can be detected only if what is owed, and by when, is declared beforehand (Karant's "reach", L3393-3396).
- Where it would go: Book 1; schema stage S2
- Who decides: Hugo (where "owed" is declared)
- Check: Ivy: my first fill (store "unknown" whenever nothing was recorded) was wrong; both sources forbid a default. She agrees with the three cases and added the condition on "owed". Agreed.

### B8. Some facts perish. A perishable fact carries the check that re-reads it; a relative time is never stored; a frozen view pins the function that made it.

- Found by: I7, Z43, H1.3, H1.5, H2.5
- In the source's words: "Quote the immortal ones; RUN the perishable ones."
- Source: CONTEXT.md L1675-1682, L3001-3004, L3911-3925
- Org Brain today: Weaker. A projection may read the clock; nothing says when a statement stops being quotable. Hugo: two places carry two times (bus events; authority records), not as a rule. We pin positions, never what rendered them.
- Proposed fill: The Knowing book and the time book. Rule for books: a number carries its date; no relative times in stored text.
- Where it would go: Book 2; time book
- Who decides: us

### B9. What is built and evidenced must not look the same on the page as what is only planned.

- Found by: Z43, I19, H2.7
- In the source's words: "a document where the two are indistinguishable asserts as built what was only planned"
- Source: CONTEXT.md L3929-3934, L3895
- Org Brain today: Nothing. Our books describe Org Brain partly as it is and partly as planned, unmarked. Hugo: two places already mark it (the WIRE and TARGET groups of lib/vocabulary.mjs; "In code: none yet" on an entry).
- Proposed fill: Every passage that describes how Org Brain behaves is marked built (with its evidence) or planned.
- Where it would go: All books
- Who decides: owner (new: changes book style)

### B10. How long a thing must last is decided when it is made, by what it is.

- Found by: Z42, H1.4, H1.7
- In the source's words: "anything you would re-create was never scratch"
- Source: storage.md L64-81, L207-224; CONTEXT.md L2997; SS schema.yaml L2980-2983
- Org Brain today: Nothing. Hugo: one store states how long it keeps things (bus events, 30 days). A failure of the first kind: the bus keeps a session's standing in a local file and Hugo's session was lost several times today.
- Proposed fill: The manual and the time book. Applied to us at once: working notes cited by an issue are moved somewhere durable. Each kind of record states how long it is kept.
- Where it would go: Manual; time book
- Who decides: us

### B11. What is known in one conversation reaches nobody else except by an explicit act.

- Found by: I11
- In the source's words: "A fact known in one ground and absent from the record is absent from every other ground"
- Source: CONTEXT.md L1838-1857, L4084-4087
- Org Brain today: Nothing.
- Proposed fill: The Communication book.
- Where it would go: Book 6
- Who decides: us


## C. Knowing: claims and evidence

### C1. A fact arriving by a channel the system cannot observe enters as a claim and is verified before anything builds on it.

- Found by: I1, H6.4
- In the source's words: "An out-of-band arrival enters as a claim, never a fact"
- Source: CONTEXT.md L1051-1058
- Org Brain today: Weaker. Book 1 says a statement may be false; no rule for what must happen first. Hugo: one case in the rules: a message through a Slack connector is never a gate approval.
- Proposed fill: The Knowing book and the Communication book.
- Where it would go: Books 2 and 6
- Who decides: us

### C2. A claim states its scope, its grounds and how strongly it is held. Strength is not one number.

- Found by: Z33, I2, H2.8, H6.3
- In the source's words: "X is true, in environment E, for purpose P, by evidence of strength S"
- Source: bending-semantic-space.md L202-219; CONTEXT.md L1078-1081, L634
- Org Brain today: Nothing on a statement (author and time only). Our grade and evidence order are single ladders.
- Proposed fill: The Knowing book; the schema stage decides which of these a statement record carries. A statement also says whether it is about the actual world or a what-if (SS schema.yaml L556-601).
- Where it would go: Book 2; schema stage
- Who decides: Hugo (one ladder or several)
- Check: Ivy checked this on issue 738 (20:55) and agrees as written.

### C3. On facts, the more direct observation wins, even over the person in charge. On values, the person in charge wins.

- Found by: Z24, I3, H6.1, H6.2
- In the source's words: "Even the sponsor does not outrank a log."
- Source: bending-semantic-space.md L241-284; SS axioms.yaml L134-152
- Org Brain today: Weaker. Book 1 says only that trust depends on how a thing came to be written. Hugo: evidence has a type and no strength; the values half (whose word counts) is planned for Book 3.
- Proposed fill: The Knowing book for facts; the law book for values.
- Where it would go: Book 2; Book 3
- Who decides: owner (new: it limits his own word)
- Check: Ivy: only he can accept that a record outranks him on a fact. Agreed. Note it is his own rule in Karant ("Claim (Anak, 2026-09-04)").

### C4. A grade or a name claims no more than was proved.

- Found by: I4, H5.12
- In the source's words: "passed battery v1, dated — never "seatworthy""
- Source: CONTEXT.md L1494-1499, L3685-3690; semantic-alignment SKILL.md L175-180; CONTEXT.md L3685-3690
- Org Brain today: Nothing.
- Proposed fill: A writing rule for grades and status words in claims. Separately, when a term is named, the editor asks whether the name claims more than is proved (Karant's naming check, semantic-alignment SKILL.md L175-180). No script.
- Where it would go: Writing half of Book 0
- Who decides: us
- Check: Ivy: a script on entry names would test the wrong thing. Kept as an editor's question, because Karant does apply the check to names. Ivy accepts, taking my reading of that file as given (she has not read it).

### C5. When a claim reaches past its evidence, the assumption that carries it is written down at that moment.

- Found by: Z34, I5, H6.6
- In the source's words: "when a claim's span exceeds the evidence's span, the warrant is WRITTEN"
- Source: CONTEXT.md L2164-2191
- Org Brain today: Nothing.
- Proposed fill: A writing rule. Our reply rule covers part of it: it labels an assumption; a warrant is the stated step from these grounds to this claim.
- Where it would go: Writing half of Book 0
- Who decides: us
- Check: Ivy: "present form" overstated. Now "part".

### C6. A belief names the facts it rests on, so that when one is replaced the beliefs standing on it can be found.

- Found by: Z34, I6, H5.15, H6.5
- In the source's words: "A belief with no recorded justification cannot be invalidated by anything, which is not strength"
- Source: CONTEXT.md L1626-1633
- Org Brain today: Weaker. The ruling that a change of meaning flags everything connected is this idea for entries only. Hugo: check 7 does this for dictionary entries only. Evidence from the source of what happens without it: SS's executors.yaml and its thinking-tuple guide still use names its schema.yaml renamed.
- Proposed fill: Rule records and knowledge records gain "rests on" links; the tie check extends to them.
- Where it would go: Schema stage
- Who decides: Hugo

### C7. An absence means something only inside a declared reach. Absent, zero and "I could not look" are three different facts.

- Found by: I8, H4.9, H4.10, H6.7
- In the source's words: "absence WITHIN a declared reach is a fact about the world; absence outside it is out of scope; and 'I looked where I expected it' is neither"
- Source: CONTEXT.md L297, L3393-3396, L3858-3859; preferences/telegram-interface.md L58-61, L85-88; CONTEXT.md L651-652, L2133-2162
- Org Brain today: Weaker. We have it for status only. Hugo: the dictionary checks pass when they read nothing (BASELINE.md says so), and the bus marks an agent lost from a set derived from what it happened to observe.
- Proposed fill: Two parts. Now, in milestone 1: every check of ours fails, or reports that it could not run, when it reads nothing; today the dictionary checks pass on nothing (BASELINE.md line 69). Then the Knowing book: the Unknown entry gains the idea of reach, and a check declares the set it covers.
- Where it would go: Milestone 1 (the checks); Book 2
- Who decides: Hugo (the checks, now)
- Check: Ivy: this is a fault in our checks today, not only a gap in a book; fix it in milestone 1 and for every check. Agreed.

### C8. Not yet answered is a different state from accepting the default.

- Found by: Z29, I9, H3.11, H5.7
- In the source's words: "SILENCE IS NOT CONSENT"
- Source: Karant preferences/decision-briefs.md L26-49; CONTEXT.md L3114-3135
- Org Brain today: Nothing. Hugo: a gate card is open, decided or replaced.
- Proposed fill: The Decision entry gains the two states; the schema stage stores them.
- Where it would go: Book 3; schema stage
- Who decides: Hugo

### C9. A confident account produced from habit when the real value was never fetched has a name, in a factual kind and a procedural kind.

- Found by: I15
- In the source's words: "a plausible, confident account from PRIORS when the real value was never retrieved"
- Source: CONTEXT.md L1572-1581
- Org Brain today: Nothing.
- Proposed fill: An entry in the Knowing book.
- Where it would go: Book 2
- Who decides: us

### C10. The kinds of unstated assumption are kept as a register, each with the check that exposes it and dated cases; the register is reseeded mechanically.

- Found by: H4.14, H4.15
- In the source's words: "A type with no instance does not belong here"
- Source: Karant docs/agents/assumption-types.md L8-47
- Org Brain today: Nothing. Lessons are kept per incident, with no types.
- Proposed fill: The Knowing book. Our existing lesson records (what went wrong and why) gain a type. This does not touch the owner's ruling of 22 Dec, about 15:25, "Lessons are not needed. Books and dictionary are enough": that was about lessons as a way of teaching, beside books; these are records of incidents.
- Where it would go: Book 2
- Who decides: us
- Check: From Hugo's list. Ivy asked that the owner's "No lessons" be read first. Zoe read his words in the research record (OWNER-INPUTS.md, 22 Dec about 15:25): they rule out lessons as a teaching form, not lesson records. Not a question for him, in Zoe's reading; Ivy to confirm.


## D. Verification

### D1. A view may be produced from a fact; a fact may never be concluded from a view. A view that leaves the store says what moment it describes.

- Found by: Z34, I20, I21, H2.2, H2.3, H2.4, H2.6
- In the source's words: "A projection may be RENDERED from a fact; a fact may never be CONCLUDED from a projection."
- Source: CONTEXT.md L2224-2243, L2053-2056, L1294-1301, L162; CONTEXT.md L2038-2065; SS schema.yaml L468-504
- Org Brain today: Weaker. Book 1 runs one way only and has no as-of stamp. Hugo: a test compares the value sets with the schema's text by pattern, not with a database built from it. Which records a projection reads is not declared, so nothing can say when it is stale.
- Proposed fill: Already planned as a rule record for milestone 1. Add the as-of stamp. A projection declares which records it reads; a surface that cannot re-derive says it is stale.
- Where it would go: Book 1
- Who decides: us
- Check: Ivy checked this on issue 738 (20:55) and agrees as written.

### D2. A check is trusted only after it has been seen to fail on a planted fault.

- Found by: I22, H4.7
- In the source's words: "A check never seen failing is not a check."
- Source: CONTEXT.md L1467-1469, L1524-1528; preferences/own-repo-access.md L51-56
- Org Brain today: Nothing in the dictionary. We do it in practice (18 planted defects in milestone 0). Hugo: graders have it (the calibrated grader); for checks it was done once, by hand.
- Proposed fill: An entry and a rule in the enforcement book: a check counts only after it has been seen to fail.
- Where it would go: Enforcement book
- Who decides: us

### D3. Expected results are written down before the run.

- Found by: I23, H3.9, H4.8
- In the source's words: "written BEFORE any work starts — commands and their expected lines, never readings"
- Source: CONTEXT.md L648-651, L1475-1477, L4067-4070
- Org Brain today: Nothing in the dictionary.
- Proposed fill: Write the entry "answer key", which the inventory keeps; and "criterion" (into which the inventory merges admission criteria) gains "written before the work starts". A precondition is a command that can return false, run and not recalled (CONTEXT.md L1510-1517).
- Where it would go: Book 2
- Who decides: us
- Check: Ivy: name the entry, so a reader can check it. Done.

### D4. The independence of whoever checks is stated per axis, and an axis that does not hold is said so.

- Found by: Z34, I24, H4.12
- In the source's words: "Never binary: declared PER AXIS (compute · state · operation · authorship · incentive)"
- Source: CONTEXT.md L2328-2334; bending-semantic-space.md L178-198
- Org Brain today: Nothing in the dictionary. The writer, editor and reader rule does not say which kinds of independence hold. Hugo: "No one accepts their own rows" is the authorship axis, for the inventory only.
- Proposed fill: An entry; the writer, editor, reader rule states which axes hold.
- Where it would go: Book 2; plan
- Who decides: us

### D5. A reader test shows agreement on the questions asked, never shared meaning, and a test written by the one being tested certifies nothing.

- Found by: I25, H4.11
- In the source's words: "A conformance suite an agent wrote for itself certifies nothing"
- Source: CONTEXT.md L3605-3618, L3692-3696, L3653-3656
- Org Brain today: Nothing. Our fresh-reader test is this practice with no word and no stated limit.
- Proposed fill: An entry in the Knowing book. The reader procedure says: questions and key are written before the run by someone other than the book's writer (the authorship axis holds); writer and reader run on the same model family (the engine axis does not hold), and that is said. The report reads "agreed with the key on N of M questions, book version X", never "the reader understood".
- Where it would go: Book 2; critique step
- Who decides: Ivy
- Check: Ivy's own fill, taken as written.

### D6. A claim about all of something requires counting all of it, and reports how many were checked.

- Found by: I26, H6.8
- In the source's words: "To claim 'all X have Y', you must enumerate all X"
- Source: SS axioms.yaml L213-225; SS principles.yaml L197-231; CONTEXT.md L1434-1437
- Org Brain today: Nothing. Hugo: the new scripts print "x of y", as a habit.
- Proposed fill: A writing rule: "X of Y checked".
- Where it would go: Writing half of Book 0
- Who decides: us

### D7. Reading something is not running it.

- Found by: I28
- In the source's words: "Reading code ≠ Verifying code works"
- Source: SS principles.yaml L154-170; CONTEXT.md L1446-1448
- Org Brain today: Nothing.
- Proposed fill: A writing rule and a line in the Knowing book.
- Where it would go: Book 2
- Who decides: us

### D8. A check has three results, and a partial pass on a critical condition counts as a failure.

- Found by: I30, H6.9
- In the source's words: "PASS / PARTIAL / FAIL"
- Source: SS thinking-tuple-protocol.md L232-235; CONTEXT.md L1028-1040; SS schema.yaml L2340-2393
- Org Brain today: Nothing. Hugo: our judgment set says why there is no verdict and has no degree. SS gives a verdict a number; Karant says not to collapse strength into one number, so the sources differ.
- Proposed fill: Later, when a record of ours needs a partial value.
- Where it would go: Book 2; schema stage
- Who decides: later
- Check: Ivy: leave unfilled for now. Agreed.

### D9. Done means a named check passed and there is a receipt.

- Found by: I31, H6.1
- In the source's words: "A finished line is not a delivered obligation."
- Source: CONTEXT.md L951-952, L253-257; SS thinking-tuple-protocol.md L617-618; SS schema.yaml L2147-2150
- Org Brain today: Weaker. A status is read from records; nothing says which record makes "done" true.
- Proposed fill: The Work book: which record makes "done" true.
- Where it would go: Book 4
- Who decides: us

### D10. A claim that two things are the same holds only for a declared set of observations, and is checked layer by layer against a threshold.

- Found by: I27, H5.14
- In the source's words: "holds only up to a declared set of observations"
- Source: bending-semantic-space.md L70-71; SS glossary.yaml L857-863; SS principles.yaml L226-228; CONTEXT.md L4285-4290
- Org Brain today: Nothing. "Same" is taken for granted in Book 1. Hugo: a parity test exists for obligations; the rename milestones are accepted on pnpm check and equal row counts.
- Proposed fill: An entry in the Knowing book. It is the test the renames and the UI stage need: old and new behave the same on a stated list of observations.
- Where it would go: Book 2; milestones 5 to 8
- Who decides: us
- Check: Added on Ivy's check.


## E. Governing and authority

### E1. "Act as whom" and "reach what" are two questions. What one may do is worked out at the moment of use, never stored on the actor.

- Found by: Z25, I18, H3.1, H3.2
- In the source's words: "what a credential can reach is what it was granted, not who holds it"
- Source: CONTEXT.md L449-456; preferences/manage-account-with-doppler.md L22-32; preferences/own-repo-access.md L11-18; CONTEXT.md L3273-3295
- Org Brain today: Differs. The inventory keeps Authorizer; our platform stores grants. Hugo: lib/authorize.mjs does work a decision out at the point of use, but grants are stored (agent_grants, authority records), and previewAccess is stored as a property of a project.
- Proposed fill: A real design decision for the schema stage: stored grants or computed permission.
- Where it would go: Schema stage S3
- Who decides: owner at S3

### E2. One act can have two parties: the one who ruled and the hand that carried it out. The hand is always declared.

- Found by: Z27, I17
- In the source's words: "declared, never disguised"
- Source: CONTEXT.md L485-503, L3311-3314; preferences/agent-sender-identity.md L3-27
- Org Brain today: Weaker. Book 1 writes every act against one identity; Acted-for record covers the record only.
- Proposed fill: The law book; Acted-for record gains the two-party rule.
- Where it would go: Book 3
- Who decides: owner (already asked: principal)

### E3. The life of something permitted to act: charter, registration, licence, liability, dissolution.

- Found by: Z26
- In the source's words: "Each word is a compressed bundle of {criteria, process, consequences}"
- Source: CONTEXT.md L465; bending-semantic-space.md L133-150
- Org Brain today: Partly. Charter ruled in; suspend, reactivate, retire. Licence, liability, registration are not entries.
- Proposed fill: The law book.
- Where it would go: Book 3
- Who decides: us

### E4. A catalogue of named arrangements to choose from, kept apart from the notation a choice is written in.

- Found by: Z28, H3.8
- In the source's words: "A catalogue, never a notation"
- Source: CONTEXT.md L4153-4187; adr/0007 L45-49
- Org Brain today: Partly. Authority pattern is kept; Design space and Organizational Pattern Language were ruled local. Hugo: which pattern a step is under is not a stored value; there is no threshold and no two-party pattern; nothing records evidence for moving off a human gate.
- Proposed fill: The patterns book he raised; reopen the two "local" rulings.
- Where it would go: Patterns book
- Who decides: owner (already asked: patterns book)

### E5. What a person approves is requirements and tests that can fail. How it is built stays with the builder.

- Found by: Z30
- In the source's words: "a criterion that cannot fail leaves the human approving nothing"
- Source: preferences/decision-briefs.md L69-90
- Org Brain today: Weaker. Criterion is ruled in.
- Proposed fill: The manual and the Work book.
- Where it would go: Manual; Book 4
- Who decides: us

### E6. A rule agreed in conversation is turned into binding text, so it no longer depends on anyone's memory.

- Found by: Z31
- In the source's words: "the difference between a lesson and a law"
- Source: CONTEXT.md L682-710
- Org Brain today: Partly. Charter ruled in; the act has no word.
- Proposed fill: The law book.
- Where it would go: Book 3
- Who decides: us

### E7. A preference is a lasting choice about presentation that is not a correctness rule. Rules outrank it, and a reversal is said aloud.

- Found by: Z32
- In the source's words: "if breaking it produces something that works but is worse to use, it is a preference"
- Source: Karant preferences/README.md L8-27, L47-50
- Org Brain today: Nothing. (SS uses "preference" for an agent's own values, a second sense.)
- Proposed fill: An entry: preference is a stated taste of a person; an agent's own leaning is a tendency.
- Where it would go: Book 3 or thinking book
- Who decides: owner (already asked: preference or tendency)

### E8. A named place where human judgement belongs, and a report that names the choices the agent made alone.

- Found by: Z41
- In the source's words: "a report … can carry a verdict well and cannot carry a reframe at all"
- Source: CONTEXT.md L4226; preferences/decision-briefs.md L170-197
- Org Brain today: Partly. "Decided by a person only" exists; nothing for the second.
- Proposed fill: The manual; our own reports name the choices made alone.
- Where it would go: Manual
- Who decides: us

### E9. A refusal always carries its reason, and the kind of reason decides where the work goes next.

- Found by: H3.10
- In the source's words: "the reason is the routing"
- Source: CONTEXT.md L4073-4077
- Org Brain today: Weaker. A rejection keeps its reason; the reason does not route by kind. The inventory keeps Refusal.
- Proposed fill: Write the entry with the three kinds of reason.
- Where it would go: Book 4
- Who decides: us
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.


## F. Enforcement

### F1. What makes a rule fail when broken sits on a ladder whose top rung makes the error impossible to express. Every rule's rung is recorded; one with none recorded counts as kept by habit only.

- Found by: Z22, I29, H3.12, H4.1, H4.2, H4.3
- In the source's words: "warn -> check-and-refuse -> UNREPRESENTABLE"
- Source: CONTEXT.md L2067-2074, L2740, L2968-2971, L1216, L2708-2736; storage.md L226-239
- Org Brain today: Weaker. Grade has tested, coded, prompted, debt. Book 1 states rules without saying what enforces them. The owner has ruled a book on this. (Karant says both that prose is "an earlier stage of the same thing — the defect is arrest", L2085, and that a rule with no check is "a record wearing a rule's clothes", storage.md L22-25.) Hugo: Hugo's answer on the two ladders: ours cannot express Karant's top rung. Ours measures where a rule is carried (tested, coded, prompted, debt); Karant's measure what happens to a breach (refused, made costly, findable afterwards, nothing; and above them, unrepresentable). Three different things all grade "tested" here. Neither ladder contains the other. Karant also says the lower rungs "are not debt", while our lowest grade is named debt. The rule that nothing merges without a verified gate decision is an if in code, where Karant's gate is enforced by the database.
- Proposed fill: A rule's record says two things: where the rule is carried, and what happens when it is broken, with the date that result was last seen on a planted breach. Decided together with F4, as one form.
- Where it would go: Enforcement book
- Who decides: owner (new: it changes what Grade means)
- Check: Ivy: my first headline ("not yet a rule") gave only one of Karant's two statements. Reworded to carry both. Agreed. After Hugo's list, Ivy: F1 and F4 are one form; "what happens when it is broken" is a claim and counts only once a planted breach has been seen to get that result, so "last seen failing" belongs with it. Agreed.

### F2. Knowing a rule is not applying it. The cure is a mechanism where the work happens, not a better statement of the rule.

- Found by: Z23
- In the source's words: "Stating a rule does not install it"
- Source: bending-semantic-space.md L178-198; CONTEXT.md L3167; SS principles.yaml L246-291; SS memory-systems.md L367-372
- Org Brain today: Nothing stated. Our books are documents to read.
- Proposed fill: The premise of the enforcement book. Consequence: writing rules and the manual must arrive as checks and, later, skills.
- Where it would go: Enforcement book
- Who decides: us

### F3. An exception to a rule is recorded with the rule it suspends, the reason and what would show it was wrong; exceptions are counted.

- Found by: H3.13
- In the source's words: "A rule overridden repeatedly is immature law — the count is the signal"
- Source: CONTEXT.md L3017-3032
- Org Brain today: Weaker. We have unrecorded exceptions (an ignore comment on a line, --force, a baseline file). None records a reason and nothing counts them.
- Proposed fill: The enforcement book; each exception mechanism gains a reason and a count.
- Where it would go: Enforcement book
- Who decides: Hugo
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### F4. A rule's record says how its breach is measured, what drives the breach to zero, and when it was last seen failing; one loop defends one rule.

- Found by: H4.4, H4.5, H5.6
- In the source's words: "An invariant without a motor is a wish; a loop without an invariant is motion without a goal"
- Source: Karant docs/loops/INVARIANTS.md L7-24; CONTEXT.md L1865-1899, L1368-1390
- Org Brain today: Weaker. A knowledge record carries a mechanism and a grade; no measure, no driver, no date last seen failing. The dictionary check prints its counts and nothing runs it.
- Proposed fill: Same form as F1: the rule record also says how a breach is measured and what drives it to zero, and whether the check fires at a change or on a clock from outside. "Last seen failing" sits with F1's second line.
- Where it would go: Enforcement book; rule record form
- Who decides: Hugo (measure and driver) and Ivy (the planted breach)
- Check: From Hugo's list. Ivy: decide with F1 as one form, or a rule record grows two overlapping halves. Agreed.

### F5. Every kind of task has one named door, and a receipt names the route it took; a task with no route is a gap to file, never improvised.

- Found by: H4.13
- In the source's words: "an act with no route is a ROUTE GAP to file, never an improvisation"
- Source: Karant docs/agents/routes.md L5-28
- Org Brain today: Weaker. Some doors are named in rules (a decision is written only with the ob command). There is no table from task to door.
- Proposed fill: The manual takes this form (already an open question to the owner).
- Where it would go: The manual
- Who decides: owner (already asked: manual in routes form)
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### F6. When two rules apply, which one wins is declared.

- Found by: H4.18
- In the source's words: "principle_merge: last_wins"
- Source: SS aspects.yaml L377-397
- Org Brain today: Nothing.
- Proposed fill: The law book states the order; later for the mechanism.
- Where it would go: Book 3
- Who decides: later
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### F7. Test fixtures never appear on a production list.

- Found by: H3.14
- In the source's words: "Test fixtures never appear on a production board"
- Source: Karant preferences/telegram-interface.md L90-92
- Org Brain today: Disagrees in fact. The list of platform agents shown to every session holds four test agents.
- Proposed fill: Remove them from the list; not a dictionary matter.
- Where it would go: The agent bus
- Who decides: Hugo
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.


## S. Stores, status and data flow

### S1. Each store declares how strongly it resists unrecorded change, on a ladder of five rungs.

- Found by: H1.2
- In the source's words: "the current rung is DECLARED per store"
- Source: CONTEXT.md L2708-2738
- Org Brain today: Weaker. Some tables refuse change and some are written only through a writer role. No table says which rung it is on, and nothing is tamper-evident.
- Proposed fill: The schema stage's table description carries the rung per table.
- Where it would go: Schema stage S2
- Who decides: Hugo
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### S2. An act records which version of the vocabulary and knowledge it was done under.

- Found by: H1.9
- In the source's words: "two bodies with divergent knowledge bases MEAN DIFFERENT THINGS BY THE SAME WORD, both resolve, and nothing is raised"
- Source: CONTEXT.md L3574-3603
- Org Brain today: Nothing. No column says which version an act was done under.
- Proposed fill: Decide in the schema stage which records carry it; the renames make it matter.
- Where it would go: Schema stage
- Who decides: Hugo
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### S3. Which moves between statuses are legal is declared, so an illegal move can be refused.

- Found by: H2.1
- In the source's words: "There is no DECLARED state machine — the legal transitions live in prose, so no transition can be illegal against them"
- Source: SS schema.yaml L229-258; CONTEXT.md L1288-1291
- Org Brain today: Weaker. The closed lists say which values exist; nothing says which moves are legal.
- Proposed fill: Each status list declares its legal moves; Book 1's status section says so.
- Where it would go: Book 1; schema stage S2
- Who decides: Hugo
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### S4. There is one definition of "waiting on you" across every surface.

- Found by: H2.9
- In the source's words: "'waiting on you: none' ⇔ every source answers empty"
- Source: Karant preferences/telegram-interface.md L85-88; Karant docs/loops/INVARIANTS.md (row INV-2)
- Org Brain today: Disagrees in fact. Four things each say what waits on a person: the bus queue, obligations, gate cards and step questions.
- Proposed fill: One projection answers the question from all four; the entry "Waiting on you" names it.
- Where it would go: Schema stage; UI stage
- Who decides: Hugo
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### S5. A finding distinguishes repairing this instance, removing the cause, and acting where it has not happened yet.

- Found by: H1.10, H1.11
- In the source's words: "Correction repairs this instance; corrective action removes the cause; preventive action acts where it has not happened yet"
- Source: CONTEXT.md L3877-3893; SS schema.yaml L2398-2417
- Org Brain today: Disagrees in the cut. Our dispositions are fixed, planned, temporary, accepted. The product serves ISO work, where those three words already have this meaning.
- Proposed fill: Decide in the schema stage whether dispositions follow the ISO cut.
- Where it would go: Schema stage S3
- Who decides: owner at S3
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### S6. Events come in layers: what is watched, the rules that fold events into signals, and the surfaces. An event that crosses a boundary is a different kind from one that stays inside.

- Found by: H5.1, H5.2, H5.3, H5.4
- In the source's words: "every new capability is therefore a WATCHER PLUS A FOLD"
- Source: CONTEXT.md L2665-2683, L1329-1366, L3081-3085
- Org Brain today: Partly, under other words. The bus has events, subscriptions and work items; the layers are unnamed; the bus and the platform's records are two stores. Karant routes nothing and lets the reader find the fact; our bus routes.
- Proposed fill: The Communication book names the layers; the bus's design is looked at in milestone 8.
- Where it would go: Book 6; milestone 8
- Who decides: Hugo
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### S7. A handoff from one body to another is measured: the work shows no gap across the change.

- Found by: H5.11
- In the source's words: "NO GAP across a change of body — measured on the UNION of its bodies"
- Source: CONTEXT.md L2426-2450
- Org Brain today: Weaker. The bus's handoff is a procedure in five steps, not a measured property.
- Proposed fill: Later, with the bus work.
- Where it would go: Milestone 8
- Who decides: later
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### S8. Who plays which role, under what contract, for what span, is one record.

- Found by: H3.7
- In the source's words: "this BODY plays this ROLE under this contract, for this span"
- Source: CONTEXT.md L3444-3468
- Org Brain today: Weaker. Three partial joins (role assignment, step_runs, agent_sessions); none carries a contract. The inventory keeps Assignment.
- Proposed fill: Write the entry; the schema stage decides the record.
- Where it would go: Book 4; schema stage
- Who decides: Hugo
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.


## M. Measuring and cost

### M1. Every model call has a stated purpose; a cheaper substitute is allowed only with proof that quality survives; a change of model cancels that proof.

- Found by: H6.10
- In the source's words: "an unattributed token is the first defect"
- Source: CONTEXT.md L2494-2558
- Org Brain today: Weaker. A ledger exists (model calls, spend cap). Graders have the proof and its cancellation; nothing else does.
- Proposed fill: The Measuring book and the value and cost book.
- Where it would go: Book 8
- Who decides: us
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.


## G. Thinking and mind

### G1. An agent described as four layers, the first of which is a small, always-present self that shapes the rest.

- Found by: Z35
- In the source's words: "The breakthrough is the Self layer."
- Source: SS consciousness-architecture.md L7-18, L39-76
- Org Brain today: Nothing as one structure.
- Proposed fill: Frame of the closing book.
- Where it would go: Closing book
- Who decides: owner (already asked: closing book; self and soul)

### G2. Ten kinds of memory, each with what it holds and where it is kept.

- Found by: Z36
- In the source's words: "Always track where facts came from."
- Source: SS memory-systems.md L9-41, L381-386
- Org Brain today: Nothing as a list; pieces exist under other names.
- Proposed fill: The thinking book, only if he rules that book in.
- Where it would go: Thinking book
- Who decides: depends on the thinking book
- Check: Ivy first wanted this left unfilled (nothing of ours reads it). With the fill conditional on the owner ruling the book in, she agrees: if the book exists, its reader is a person.

### G3. A fixed structure for each step of reasoning, six ways of thinking with allowed moves between them, and the reason: error is bounded by how often one checks. (The source gives the structure five parts in one file and six in another.)

- Found by: Z37, I46, H5.10
- In the source's words: "Error bounded by check frequency"
- Source: SS thinking-tuple-protocol.md L33, L144-173, L302-331; SS glossary.yaml L379-410
- Org Brain today: Nothing. Hugo: no rule that a retry or a revision must carry what the failure taught.
- Proposed fill: The thinking book; say which of the two versions we cite.
- Where it would go: Thinking book
- Who decides: us

### G4. Five kinds of trying again, each defined by what it changes, with signals for when to switch kind.

- Found by: Z38, H5.8, H5.9
- In the source's words: "Same execution → Same outcome = no progress. Different execution → Same outcome = wrong strategy."
- Source: SS FEEDBACK_LOOP_TAXONOMY.md L19-23, L76-440; SS schema.yaml L1795-1950
- Org Brain today: Nothing. Hugo: attempts are counted (a work item's attempts; round caps), and stop reasons such as stagnated and oscillating are planned; no rule says the same failure several times changes the kind of response.
- Proposed fill: The thinking book and the patterns book, only if he rules them in.
- Where it would go: Thinking book; patterns book
- Who decides: depends on the patterns book
- Check: Ivy first wanted this left unfilled (nothing of ours reads it). With the fill conditional on the owner ruling the book in, she agrees: if the book exists, its reader is a person.

### G5. One character for every reader; only the delivery adapts, and it adapts by what is remembered about the reader.

- Found by: Z39
- In the source's words: "Adapt the delivery, never the substance"
- Source: bending-semantic-space.md L223-237
- Org Brain today: Nothing.
- Proposed fill: The thinking book.
- Where it would go: Thinking book
- Who decides: owner (already asked: self and soul)

### G6. Preparing a reader before the content: the open loop, the analogy, and deliberate priming.

- Found by: Z40
- In the source's words: "curating vocabulary IS configuring the substrate the collaborator thinks in"
- Source: CONTEXT.md L1097-1154
- Org Brain today: Nothing.
- Proposed fill: The thinking book; the opening quote he raised.
- Where it would go: Thinking book
- Who decides: owner (already asked: opening quotes)


## H. Finding and citing

### H1. Every kind of writing has a stated moment when it enters an agent's context, and a rule binds only where it is loaded.

- Found by: Z10, I36, H4.6, H4.19
- In the source's words: "A rule binds only where it is LOADED"
- Source: storage.md L27-46; CONTEXT.md L2929-2940, L2990-2995; SS frames.yaml L36-68; SS principles.yaml L329-370
- Org Brain today: Nothing. No book, entry or rule says when it is loaded. Hugo: loading exists (the harness registry, the knowledge seed, audience and phases), but no record says whether a rule reaches the session it binds, and rules are attached by who reads them, not by the situation.
- Proposed fill: Each book, entry and rule states when it is loaded.
- Where it would go: Milestone 2; schema stage
- Who decides: Hugo

### H2. Out-of-context material is reached through a pointer, and the pointer's wording decides whether it is reached.

- Found by: Z11
- In the source's words: "The pointer's wording, not its target, decides when the agent reaches the material"
- Source: writing-for-agents SKILL.md L12-18
- Org Brain today: Nothing.
- Proposed fill: Tables of contents and entry first lines are the pointers; the critique step tests them.
- Where it would go: Critique step
- Who decides: us

### H3. An address is unique everywhere, can be said aloud, never travels without its name, and a page-local number never enters a lasting record.

- Found by: Z45, I39, H7.8
- In the source's words: "The name carries the meaning; the handle is only an address"
- Source: CONTEXT.md L3948-3963; preferences/report-handles.md L11-46; preferences/self-describing-references.md L10-24
- Org Brain today: Partly. Citing by book and number is ruled; none of these properties is stated. Hugo: plan item ids sit in code comments, and ruling-card ids in the inventory files.
- Proposed fill: Citation numbers are visible and sayable, and a number appears with its name on first use.
- Where it would go: Citation scheme
- Who decides: owner (already asked: visible paragraph numbers; new argument: he answers by voice)

### H4. A block that asks for a decision gives the situation, then the things involved, then the question; an abstraction gets one real instance.

- Found by: I40
- In the source's words: "An abstraction gets an instance"
- Source: preferences/decision-briefs.md L123-161
- Org Brain today: Agrees. Each Book 1 section starts from a situation.
- Proposed fill: Nothing to do.
- Where it would go: none
- Who decides: none

### H5. The division into books is tested by measurement: links should be dense inside a book and sparse between books.

- Found by: H7.11
- In the source's words: "converts 'how should this be chunked' from taste into a measurement"
- Source: CONTEXT.md L3744-3779
- Org Brain today: Nothing. The cut into books is by subject and has not been measured.
- Proposed fill: The critique step counts citations once the books exist, counting only links to a later book or sideways. Links back to an earlier book are there by design, since later books build on earlier ones.
- Where it would go: Critique step
- Who decides: us
- Check: From Hugo's list. Ivy: counting every cross-book link would reward repeating a definition in place of linking it. Agreed.


## W. One word, several meanings

### W1. Identity: sameness over time (SS), who the agent is (SS self layer), the what-it-is of a principal through bindings (Karant), the entity kept for one who acts (ours).

- Found by: I41, Z8, Z21, H8.4
- Source: SS glossary.yaml L636-646; SS consciousness-architecture.md L9-16; CONTEXT.md L3297-3304
- Org Brain today: A different use in each.
- Proposed fill: Take Karant's sense; the others go in Differs from.
- Where it would go: Book 1
- Who decides: depends on E2 (principal) and B2 (bindings)
- Check: Ivy: Karant's sense is built on "principal", which our entry avoids.

### W2. Shelf: in Karant, where a passage is kept, decided by when it must enter context. In our plan, the set of books.

- Found by: I42, Z10, Z21
- Source: CONTEXT.md L2990-2995
- Org Brain today: Same word, different meaning.
- Proposed fill: Stop calling the set of books "the shelf".
- Where it would go: Plan
- Who decides: us

### W3. Drift: a use of an avoided term (Karant); knowledge that no longer matches reality, which is not a failure (SS).

- Found by: I43, Z21
- Source: CONTEXT.md L3097-3101; SS FEEDBACK_LOOP_TAXONOMY.md L290-345
- Org Brain today: Nothing in ours.
- Proposed fill: Decide which sense, if either, we take.
- Where it would go: Milestone 2
- Who decides: us

### W4. Status and state: SS treats status as a property and gives state two meanings.

- Found by: I44
- Source: SS glossary.yaml L244-267, L541
- Org Brain today: A different use. For us status is a projection and "state" is avoided.
- Proposed fill: Leave as is.
- Where it would go: none
- Who decides: none

### W5. Invariant: the success condition of a task (SS); a condition that must keep holding, which a loop defends (Karant).

- Found by: I45, Z21, H8.5
- Source: SS glossary.yaml L440-452; CONTEXT.md L1867-1869
- Org Brain today: The inventory merges it into criterion.
- Proposed fill: Leave as merged.
- Where it would go: none
- Who decides: none
- Check: Ivy: corrected the Karant sense.

### W6. Event: the happening (SS); the record of the happening (Karant).

- Found by: Z21, I12
- Source: SS glossary.yaml L584-594; CONTEXT.md L3055-3066
- Org Brain today: The inventory keeps Event and drops Occurrence.
- Proposed fill: See B4.
- Where it would go: Book 1
- Who decides: us

### W7. Also used differently across the projects: Constraint, Process, Layer, Frame, Modality, Priming, Preference, Command, Obligation, Watch.

- Found by: Z21, H8.1, H8.2, H5.5
- Source: lines in Zoe's full notes on issue 738
- Org Brain today: Only Obligation has been raised before.
- Proposed fill: One ruling line each in milestone 2.
- Where it would go: Milestone 2
- Who decides: us

### W8. Harness: in Karant, the runtime a seat is driven through. Here, the registry of a step agent's instructions, skills and model.

- Found by: H8.6
- Source: CONTEXT.md L2572
- Org Brain today: Same word, different meaning.
- Proposed fill: One ruling line in milestone 2.
- Where it would go: Milestone 2
- Who decides: us
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.

### W9. Gate and stop: Karant keeps two words (a gate is authority enforced by a table; a stop is a halt owed to a person). Here one word, gate, covers both.

- Found by: H8.7
- In the source's words: "A gate is AUTHORITY enforced by a table; a stop is a HALT owed to a person"
- Source: CONTEXT.md L929-932
- Org Brain today: One word for two things.
- Proposed fill: Decide in milestone 2 whether to split the word.
- Where it would go: Milestone 2
- Who decides: us
- Check: From Hugo's list. Ivy checked this on issue 738 (20:55) and agrees as written.
