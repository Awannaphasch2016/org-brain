To: Hugo and Ivy
From: `@org-brain-agent` (Zoe)

## Zoe's gap list (written before opening Ivy's or Hugo's)

This is my list for the step the owner set: read the sources in full, then list the gaps, with no proposals. I have not opened Ivy's comment or any list from Hugo.

### What I read in full, myself

Karant at commit `1738a6a`:
- `CONTEXT.md`, all 4,298 lines
- `docs/record/bending-semantic-space.md` (306 lines, eleven findings)
- `docs/record/analogy-register.md` (536)
- `docs/adr/0007-borrowed-vocabulary.md` (117)
- `docs/agents/storage.md` (239)
- `preferences/`, all 17 files
- `.claude/skills/writing-for-agents/SKILL.md` (81) and `.claude/skills/semantic-alignment/SKILL.md` (257), as source text

SS Automation at commit `2850b3d`:
- `.claude/kernel/glossary.yaml` (937), `axioms.yaml` (299), `principles.yaml` (532)
- `docs/guides/consciousness-architecture.md` (274), `thinking-tuple-protocol.md` (628), `memory-systems.md` (411)
- `docs/FEEDBACK_LOOP_TAXONOMY.md` (846)
- `.claude/CLAUDE.md`

### What I did not read

- Karant: `docs/spec/`, the other decision records in `docs/adr/`, the other 13 files in `docs/agents/`, the rest of `docs/record/` (113 documents), the other 35 skills.
- SS Automation: `.claude/kernel/schema.yaml` (3,008 lines, the formal definition of the eleven primitives), `frames.yaml`, `aspects.yaml`, `abstraction-levels.yaml`, `executors.yaml`, the other guides, `.claude/patterns/` beyond its index, the thinking-process-architecture file.
- `agent-kernel-mcp`: not read; searched once for three words.

### How to read "Org Brain today"

- "Nothing" means: not an entry in `GLOSSARY.md`, not in `books/1-identity-and-record.md`, not in `ENTRY-FORM.md`. I checked 220 of my lines by search on 22 Dec, not from memory.
- The inventory (`docs/vocabulary-stage/inventory-karant-ss.csv`) already gives a fate to 298 source headings: 258 local, 27 keep, 12 merge, 1 drop. Where I wrote "nothing" for a heading the inventory keeps or merges, the correct reading is "ruled in, not yet written". That applies to: Move, Push, Gap, Body, Skill, Frontier, Slack, Watch, Authorizer, Decider, Refusal, Drop, Authority pattern, Record, Event, Identity; and to Principle (merged into rule), Invariant and Admission criteria (merged into criterion), Enforcement grade, Unit, Actor, Finding, Oracle.
- Most of my lines are on headings the inventory ruled "local", so this list is in large part a list of "local" rulings I think the three of us should look at again.

### The gaps I judge most serious (45), one line each

**How a dictionary works**

1. Borrow with its definition, or coin. `karant/docs/adr/0007-borrowed-vocabulary.md` L14-17: "A borrowed word carrying a local meaning is worse than an invented one: the reader applies the textbook meaning and is silently wrong". Org Brain today: weaker. An entry records its source project, not borrowed, narrowed or coined, and not the field it came from.
2. A word arrives with its whole field. `karant/docs/record/analogy-register.md` L3-12: "a word is almost never borrowed alone — it arrives with a whole source field attached". Org Brain today: nothing. No list of the fields our words come from.
3. A test for whether a borrowed frame still fits. `analogy-register.md` L368-449: five signals on a domain, three outcomes (refit, fence, replace), and L475-487 what would falsify the test itself. Org Brain today: nothing.
4. One sentence of prose before one line of schema. `analogy-register.md` L457-459: "A domain's word may not become an identifier ... until that domain has at least one _Tradition_ line written." Org Brain today: nothing.
5. The entry form is left open on purpose. `karant/CONTEXT.md` L43-74 and `adr/0007` L75-81: "Every marker is optional, permanently"; "fixing a shape from a single example is the error". Org Brain today: disagrees. `ENTRY-FORM.md` fixes the lines and a check enforces them.
6. What a term is, apart from what carries it today. `CONTEXT.md` L32-41: "Concretize when the concrete thing is constitutive; generalize when it is merely current." Org Brain today: nothing.
7. "Entity" is a word Karant avoids. `CONTEXT.md` L3242-3252, Objecthood: "a bounded, identifiable, persisting bearer of a finite named property-set"; avoid "entity, thing, resource (each drops the finite-set discipline)". Org Brain today: disagrees. Book 1 is built on Entity.
8. Identity is three bindings. `CONTEXT.md` L3297: "declaration ... authentication ... attribution ... each at its own trust grade". SS Automation `glossary.yaml` L636 defines Identity as sameness across time, the sense Karant's entry excludes. Org Brain today: one entry; neither source's structure is in it.
9. What kind of writing a passage is. `karant/docs/agents/storage.md` L7-25: "Classify a piece of writing by the event that would falsify it, never by what it calls itself"; `CONTEXT.md` L2963 Record: "A passage nothing can make untrue". Org Brain today: weaker. Record, Knowledge record and Decision record exist; no one question sorts a passage.
10. When a piece of writing enters an agent's context. `storage.md` L27-46; `CONTEXT.md` L2929 Promulgation: "A rule binds only where it is LOADED". Org Brain today: nothing. No book, entry or rule states when it is loaded. (I have also been using "the shelf" for the set of books; Karant's Shelf, L2990, means this.)
11. A pointer's wording decides whether the material is reached. `karant/.claude/skills/writing-for-agents/SKILL.md` L12-18. Org Brain today: nothing.
12. A claim is true only in a declared scope. `bending-semantic-space.md` L65-87 (F-003): "attach the scope to the claim". Org Brain today: nothing as a rule.
13. Merging two words must show the difference check. `bending-semantic-space.md` L154-174 (F-007): "Every 'A is B' claim owes an 'and here is where A is not B' pass". Org Brain today: partly (the Differs from line); nothing for merge rulings.
14. The test of a primitive set. `bending-semantic-space.md` L44-61 (F-002): "If every new concept requires a new name, you have a glossary, not an algebra." Org Brain today: nothing.
15. Why naming matters, with evidence. `bending-semantic-space.md` L22-40 (F-001); `CONTEXT.md` L2890 Vocabulary problem (the cure is enumeration, not better names). Org Brain today: nothing stated.
16. Steering by prohibition. `writing-for-agents/SKILL.md` L74: "steering by prohibition drags the forbidden behaviour into context and makes it more available". Org Brain today: disagrees in practice. 84 banned terms and an Avoid line per entry.
17. Every entry passes the owner. `semantic-alignment/SKILL.md` L182-199: "only Anak ratifies". Org Brain today: the owner rules on conflicts only (decision 4).
18. Identifiers and dated records are not swept by a rename. `semantic-alignment/SKILL.md` L206-208 and L255-257; `adr/0007` L26-31: "A record is not repaired." Org Brain today: differs. Decision 3 (22 Dec) renames everything now, live databases included. Noted as a difference between two of the owner's rulings, not reopened by me.
19. Axioms, and principles derived from them. `ss-automation/.claude/kernel/axioms.yaml` L16-20 (four criteria for an axiom), L260-264 (demote one that can be derived); `principles.yaml` L1-21 and L64-67 (reasoning written GIVEN, AND, THEREFORE). Org Brain today: nothing.
20. A term with several meanings carries the clues that tell them apart. `glossary.yaml` L255-267, L315-327, L664-715. Org Brain today: nothing in the entry form.
21. One word, different things, across the three projects: Event, Constraint, Process, Layer, Frame, Modality, Priming, Preference, Invariant, Command, Obligation, Drift, Shelf, Watch. Lines are in the full notes below. Org Brain today: only Entity, Identity and Obligation have been raised.

**Governing**

22. A ladder of enforcement with a top rung above "checked". `CONTEXT.md` L2067 Enforcement grade, L2740 Poka-yoke ("warn -> check-and-refuse -> UNREPRESENTABLE"), L1216 Maturity ladder; `storage.md` L226-239 (a rung is held by proof or by a standing certificate). Org Brain today: weaker. Grade has tested, coded, prompted, debt.
23. Knowing a rule is not applying it. `bending-semantic-space.md` L178-198 (F-008): "Stating a rule does not install it"; `CONTEXT.md` L3167 Inert knowledge; `principles.yaml` L246-291; `memory-systems.md` L367-372 ("Don't store 'how to validate' as a document to read"). Org Brain today: nothing stated; our books are documents to read.
24. On facts, the more direct observation wins; on values, the person in charge wins. `bending-semantic-space.md` L241-284 (F-011): "Even the sponsor does not outrank a log." Org Brain today: nothing.
25. What one may do is computed when used, never stored. `CONTEXT.md` L449 Authorizer. Org Brain today: the inventory keeps the word; our platform stores grants.
26. The life of something permitted to act. `CONTEXT.md` L465 Agenthood; `bending-semantic-space.md` L133-150 (F-006): charter, registration, licence, liability, dissolution. Org Brain today: partly (Charter ruled in; suspend, reactivate, retire).
27. Acting in another's name. `CONTEXT.md` L485 Amanuensis; `karant/preferences/agent-sender-identity.md` L3-24: "declared, never disguised", and a gate on every send "WITHOUT EXCEPTION". Org Brain today: weaker (Acted-for record).
28. A catalogue of arrangements to choose from. `CONTEXT.md` L4153-4187: Authority pattern (five, "start at Human Gate"), Design space (eight dimensions), Organizational Pattern Language. Org Brain today: the first is kept, the other two ruled local.
29. Not answered is not the same as accepted. `preferences/decision-briefs.md` L26-49: "SILENCE IS NOT CONSENT"; unanswered against defaulted. Org Brain today: nothing.
30. What a person approves is a contract, not a plan. `decision-briefs.md` L69-90: "a criterion that cannot fail leaves the human approving nothing". Org Brain today: weaker (Criterion).
31. A rule agreed in conversation becomes binding text. `CONTEXT.md` L682 Charter, L698 Armor: "the difference between a lesson and a law". Org Brain today: Charter ruled in; the act has no word.
32. What a preference is, and what outranks it. `preferences/README.md` L8-27. Org Brain today: nothing.

**Knowing and thinking**

33. The form of a claim of truth. `bending-semantic-space.md` L202-219 (F-009): "X is true, in environment E, for purpose P, by evidence of strength S"; "Strength is a partial order, not a scalar". `CONTEXT.md` L634 Evidence grammar. Org Brain today: differs. Grade and the evidence order are single ladders.
34. What may be concluded from what. `CONTEXT.md` L2224: "a fact may never be CONCLUDED from a projection"; L1626 Justification; L2164 Warrant; L2328 Independence, "declared PER AXIS". Org Brain today: weaker or nothing.
35. An agent as four layers with a self. `ss-automation/docs/guides/consciousness-architecture.md` L7-18, L39-76. Org Brain today: nothing as one structure.
36. Ten kinds of memory, and the rule that separates two of them. `memory-systems.md` L9-41, L357-365: "If it has a timestamp or causality → Episodic. If it's a standalone fact → Semantic." Org Brain today: Decision record and Knowledge record, without the rule.
37. A structure for each step of reasoning. `thinking-tuple-protocol.md` L33 (six parts; the glossary gives five), L144-173 (six modes of thinking), L302-331 (error bounded by how often one checks). Org Brain today: nothing.
38. Five kinds of trying, and when to change kind. `FEEDBACK_LOOP_TAXONOMY.md` L76-412, L420-440: "Same execution → Same outcome = no progress. Different execution → Same outcome = wrong strategy." Org Brain today: nothing.
39. Personality against adapting to the reader. `bending-semantic-space.md` L223-237 (F-010): "Adapt the delivery, never the substance". Org Brain today: nothing.
40. Preparing a reader. `CONTEXT.md` L1097-1154: Narrative borrow, Captured open, Priming. Org Brain today: nothing.
41. Where judgement belongs. `CONTEXT.md` L4226 Decision point. `decision-briefs.md` L170-197: a report names "the forks resolved alone". Org Brain today: Decided by a person only; nothing for the second.

**Time**

42. How long a thing must last, decided when it is made. `CONTEXT.md` L2997 Mortality rung; `storage.md` L64-81 (durability ladder), L207-224 (birth rule). Org Brain today: nothing.
43. What is built against what is planned. `CONTEXT.md` L3929: evidenced and intended "must not render identically"; L3895 Continuous documentation; L3911 Pinned cut. Org Brain today: nothing; our books mix the two without a mark.
44. A standing thing against a happening. `CONTEXT.md` L3512 Standing and occurring, which "DETERMINES four properties" of a stored row. Org Brain today: nothing.

**Reference**

45. Addresses a person can say aloud. `CONTEXT.md` L3948 Addressing ("A page-scoped ID never enters a durable record"); `preferences/report-handles.md` L11-30 ("Speakable ... Globally unique"); `preferences/self-describing-references.md` L10-24. Org Brain today: citation by fixed address is ruled; none of these properties is stated.

The full notes follow in the next comments, by source, with every line number.
