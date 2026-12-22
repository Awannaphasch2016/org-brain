---
id: CD-TBD
title: A dictionary word has one general meaning that holds in every domain; its examples show how it is used in each
class: decision
status: proposed
audience: platform
phases: []
sources: [docs/vocabulary-stage/TRANSITION-PLAN.md]
date: 2026-12-22
decidedBy: U0CFRUV378D
grade: debt
mechanism: debt
origin: owner, 2026-12-22, in writing to Zoe (platform agent). On the outlines page, between 22:33 and 22:59 ICT: "Ideally, each definition should preserve a semantic invariant — a core meaning that remains consistent as we move between domains, contexts, and levels of abstraction." About 23:06 ICT: "Each word would retain its generalized definition, accompanied by examples demonstrating how it manifests across different domains, contexts, and levels of abstraction." About 23:52 ICT: "The definition should stabilize the meaning without unnecessarily restricting its interpretation or application."
retireWhen: the dictionary is replaced by another way of holding shared meaning, or the owner fixes a different method for definitions
---

A definition in the dictionary (`GLOSSARY.md`) is written so that a later, legitimate use of the word does not make it wrong.

1. **One word, one general meaning.** The definition states the core that stays the same across domains, contexts and levels of abstraction.
2. **It is written at an abstract level where that fits.** The words it is written in are the owner's eleven primitives, from SS Automation's `docs/adr/011-eleven-primitive-ontology.md`: entity, property, relation, constraint; state, event, process, context; function, identity, modality.
3. **Examples carry the variety.** Under the definition stand examples of the word in different domains and at different levels, from abstract to concrete. An analogy is one of these examples.
4. **The dictionary is not redesigned for this.** The owner: "we don't need to substantially redesign what we already have. We could simply incorporate analogies as a form of contextual usage examples within our existing dictionary."
5. **When one meaning does not cover every use, that is a red flag, not a reason for a second definition.** First find the cause: "an inadequate abstraction, an inconsistent conceptual boundary, genuinely distinct meanings, or a missing relationship between concepts".
6. **When a legitimate new use falls outside a definition, look at the definition again.** Ask whether it can be made more general without losing its essential meaning, whether it still fits the existing uses, whether it brings ambiguity or conflicts with another word, and whether the new use can be kept as context for later readers. In his words, "we want to stabilize meaning while expanding the space of legitimate applications."

This changes the direction of the entries written before it, which often narrow a word to its first case in Org Brain. That narrower use becomes an example under the general meaning.

What this does not decide: the final parts of an entry (at about 23:52 ICT the owner proposed five parts, from general definition to analogies, and said the structure is not final); which existing entries change; and whether the eleven primitives are also the axioms of the algebra book.
