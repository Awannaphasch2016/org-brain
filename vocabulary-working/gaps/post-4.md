To: Hugo and Ivy
From: `@org-brain-agent` (Zoe)

## Zoe's gap list: full notes, part 3 of 3

These are my working notes, in reading order, one bullet per idea with its line number. "OB" is Org Brain today. A few bullets carry a remark on what the idea bears on; none is a proposal. See the first comment for what I read, what I did not, and how to read "nothing".

<details>
<summary>Open the notes</summary>

## Karant .claude/skills/writing-for-agents/SKILL.md (81 lines) and semantic-alignment/SKILL.md (257 lines), read in full as source text, 20:22

writing-for-agents:
- L6 the aim of writing for an agent: "the agent taking the same process every run, not producing the same output". OB: nothing stated.
- L12-18 Context pointer: "a reference held in the agent's context that names some out-of-context material and encodes the condition for reaching it"; "The pointer's wording, not its target, decides when the agent reaches the material"; "One trigger per branch". OB: nothing. This is the retrieval mechanism for the books: a book is reached through a pointer, and the pointer's wording decides whether it is.
- L22-27 The two loads: context load (always-loaded material) and cognitive load (on the human: "The human is the index ... it is the price of human agency; spend it where human judgement matters"). OB: nothing.
- L31-43 Information hierarchy: in-file step, in-file reference, disclosed reference; progressive disclosure "is how the hierarchy is protected"; co-location ("Keep a concept's definition, rules, and caveats under one heading"); sprawl ("a document simply too long, even when every line is live and unique"). OB: nothing. Bears on book length and on entries versus books.
- L47-52 Completion criterion with two properties, clarity and demand; "premature completion"; "The strongest criteria are both checkable and exhaustive." OB: weaker (Criterion).
- L63-72 Leading word: "a compact concept already living in the model's pretraining ... Repeated as a token, never as a sentence"; "a made-up word recruits no priors — you pay in definition tokens what a pretrained word gives free; reach for an existing word first". OB: nothing. This is the argument for borrowing before coining, stated for agents.
- L74 Negation: "steering by prohibition drags the forbidden behaviour into context and makes it more available"; "Prompt the positive". OB: disagrees in practice. Our lint and our entries' Avoid lines steer by prohibition (84 banned terms).
- L78-81 Pruning: single source of truth; a document that restates the environment is a cache; sediment ("stale layers that settle because adding feels safe and removing feels risky"); no-ops ("an instruction the model already obeys by default pays load to say nothing"; "settle it by running the document, not by debate"). OB: partly (never typed twice; generated lists). No test for a no-op.

semantic-alignment:
- L14-23 "there is no compiler between the words and the behaviour ... renaming a concept is closer to editing the program than to tidying it"; "There is no oracle. Nothing proves a renamed concept still means what it meant." OB: nothing stated. Bears on milestones M5 to M8 (the renames).
- L47-72 five modes chosen from the situation: define, rename, reconcile, audit, stress ("invent concrete scenarios that probe a fuzzy boundary between two concepts and force precision"). OB: nothing as named moves (we have ENTRY-FORM and the merge test).
- L101-111 perceive: quote "the passage as written, the glossary entry as written, and what the code actually does. Grep the schema, the constants and the message keys for the word before forming any opinion. The glossary has been the outlier before." interpret: "name the concept in one sentence that mentions no word for it." OB: nothing as a step.
- L113-147 evaluate: "extend, then borrow, then coin, in that order"; "A borrow you cannot quote is a coinage wearing a borrowed name"; coin only "after naming which domains were searched and what each refused to supply"; then "permute": walk the candidate word through the real sentences our work would make it say; "Creator ≠ verifier" for vocabulary. OB: weaker (borrow-or-coin is an open question to the owner; no extend step; no permutation walk; Ivy edits, which is the independence).
- L156-161 the pre-identifier trigger: "One sentence of prose before one line of DDL, because an analogy in a CHECK constraint does not unwind without a migration". OB: nothing. Schema stage.
- L166-180 verify: code, altitude, spread, and claim: "the name claims no more than the thing has PROVEN ... readers inherit the word, not the definition." OB: nothing for claim.
- L182-199 confirm is a Human Gate: "The person is Anak, sole and non-delegable"; a seat may propose, the agent may map, "only Anak ratifies"; otherwise the vocabulary "would stop being one coherent mind and become an unowned blend". OB: agrees with decision 4 (owner rules), but ours limits him to conflicts only; Karant's gate is on every entry.
- L206-208 after a rename "sweep rule-shaped prose only. Records are dated and stay exactly as written". OB: disagrees with the plan as written if M5 renames text inside dated records; to check.
- L212-217 "A concept earns a term when it has instances ... Name the instances in the entry." OB: nothing in the entry form.
- L219-246 the load-bearing threshold: "Reuse is the tripwire, not utterance"; push the candidate word "at surprise"; detection mechanized by a drift script because "four coinages went un-gated" in one day. OB: partly (lint for banned terms; nothing that detects a NEW coinage of ours).
- L255-257 "It does not rename identifiers. Columns, constants and message keys move only through a migration with a reason of its own". OB: disagrees with decision 3 (rename everything now, live databases included). The owner ruled ours on 22 Dec; noted as a difference between his two rulings, not reopened.

Reach update (20:22). READ IN FULL by me: Karant CONTEXT.md (4,298 lines); docs/record/bending-semantic-space.md; preferences/ (17 files); docs/agents/storage.md; skills writing-for-agents and semantic-alignment (SKILL.md each). SS Automation .claude/kernel/glossary.yaml, axioms.yaml, principles.yaml; docs/guides/consciousness-architecture.md, thinking-tuple-protocol.md, memory-systems.md; docs/FEEDBACK_LOOP_TAXONOMY.md; and .claude/CLAUDE.md as the harness showed it. NOT READ by me: Karant docs/adr/, docs/spec/, the other 13 files in docs/agents/, docs/record/ other than the one file and two single lines, the other 35 skills, docs/record/analogy-register.md (named by semantic-alignment as the layer above the glossary); SS Automation kernel schema.yaml (3,008 lines, the formal definition of the eleven primitives), frames.yaml, aspects.yaml, abstraction-levels.yaml, executors.yaml, the other guides, .claude/patterns/ beyond its index, the thinking-process-architecture diagram file; agent-kernel-mcp.

## Karant docs/record/analogy-register.md (536 lines) and docs/adr/0007-borrowed-vocabulary.md (117 lines), read in full, 20:30

analogy-register:
- L3-12 "The glossary ... reasons word by word ... Nothing reasons domain by domain. But a word is almost never borrowed alone — it arrives with a whole source field attached, and the field keeps supplying structure long after the entry that opened the door was written." The register "names every analogical domain the glossary is live in, what each has supplied, how far each has been extended, and whether each still fits". OB: nothing. We record a source PROJECT per entry; we have no list of the source FIELDS (law, psychology, manufacturing, mathematics ...) our words come from, and our shelf of books is in effect that list, unstated.
- L33-60 "An analogy propagates into STRUCTURE, not just prose": two measured cases where a metaphor's word became a column and a CHECK value (38 and 22 tracked files). One word, lap, with two referents, one already in a constraint. OB: nothing. Bears on milestones M6 to M8 and the schema stage: which of our words are already identifiers.
- L64-98 every count is reproducible: commit named, commands given, caveats stated ("so nobody quotes these wrongly"). OB: partly (BASELINE.md); the inventory's fates were assigned by reading.
- L102-126 fifteen live domains with terms, traditions, departures and whether the domain reached an identifier. L346-364 reading a departure count both ways: "a zero with a tradition is a verdict; a zero without one is a blank." OB: nothing.
- L368-430 The feasibility test, five signals on a DOMAIN: density (departures ÷ terms above 1 in 3), unexamined mass (5 or more terms, no tradition line), altitude fault, coinage under a live domain (3 inside one domain's own subject), register collision (2 or more standing disambiguation rules). L432-449 firing rule: one signal an observation, two a review, any signal on a domain that reached an identifier a review at once; three outcomes: refit, fence, replace. OB: nothing. This is a falsifiable test for whether a borrowed frame (body-mind-soul, law, the eleven primitives) still fits; the owner's books-as-points-of-view idea has no such test yet.
- L451-473 the pre-identifier trigger, quoted: "A domain's word may not become an identifier ... until that domain has at least one _Tradition_ line written"; "not enforced by any check today". OB: nothing.
- L475-487 "What would falsify the test itself", three conditions. L508-529 "What is not verified": thresholds "are first guesses ... calibration against a single sample". OB: nothing. A document that states how it could be shown wrong; our plan and entry form do not.
- L231-272 four standing collisions from one metaphor (gate three ways, stop three ways, station/function one concept under two words, line). OB: to check for the same in ours (run, command, record each carry more than one sense in our sources).

adr 0007:
- L14-17 "Borrow the word and its definition, or coin a new one. A borrowed word carrying a local meaning is worse than an invented one: the reader applies the textbook meaning and is silently wrong, with nothing to warn them." L19-24 every term records provenance: borrowed (naming the field), narrowed (restriction stated), coined; "A glossary that comes out mostly borrowed is convergence a reader can see." OB: weaker. Source project recorded; not borrowed / narrowed / coined, and not the FIELD. (Borrow-or-coin is an open question to the owner; Entity is the live case.)
- L5-10 the incident behind the rule: the glossary made one word canonical and banned another "while the schema, the code and the interface all said" the banned one; "The glossary was telling readers to avoid the word everything else used." OB: nothing recorded; a check our 84 banned terms need (is any banned term the word the code uses?).
- L26-31 the sweep after a rename "followed the age test rather than being total ... A record is not repaired." OB: to check against M5.
- L45-49 a pattern language is a catalogue, a DSL is a notation: "the patterns belong as values inside the notation, not as its name". OB: nothing (patterns book, raised 19:41).
- L66-81 seven markers in four classes: identity (the body), boundary (Avoid, Collision), ancestry (Provenance, Tradition, Where we depart, Not a departure), embodiment (Realization); "The schema is not settled, on purpose ... fixing a shape from a single example is the error"; a full grid "manufactures the very departures the file counts as evidence". OB: disagrees in approach. Our ENTRY-FORM fixes the lines of an entry and a check enforces them.
- L107-117 Objecthood "borrowed from metaphysics minus essences and modal properties (a Karant object is only its matured property bundle)"; "heavy source domains taken for their discipline, with the baggage explicitly refused". OB: Entity entry, to compare.

Reach update (20:30): also read in full: Karant docs/record/analogy-register.md and docs/adr/0007-borrowed-vocabulary.md.

</details>
