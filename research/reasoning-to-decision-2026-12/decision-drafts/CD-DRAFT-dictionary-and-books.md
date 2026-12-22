---
id: CD-087
title: The words live in one dictionary, GLOSSARY.md; the books explain them and are written separately
class: decision
status: proposed
audience: platform
phases: []
sources: [docs/vocabulary-stage/TRANSITION-PLAN.md]
date: 2026-12-22
decidedBy: U0CFRUV378D
grade: coded
mechanism: [docs/vocabulary-stage/ENTRY-FORM.md, scripts/check-dictionary.mjs]
origin: owner, 2026-12-22, in conversation with Zoe (platform agent), across the day. On contents, about 18:23 ICT: "I kind of want a table of content at the top of the page... for a reader to at least have a place to get the overview of what is the book about". On citing, about 18:52 ICT: "Just reference the book like how they do with law and bible to cite from source". On a book of mechanism and enforcement, about 19:23 ICT: "And definitely yes to enforcement book."
retireWhen: the platform's database holds the dictionary and the books, and people and platform agents read them from there
---

Org Brain keeps its shared words in a **dictionary**, with one entry per concept, and explains them in **books**, one per aspect, such as identity, authority or infrastructure. Where no words of his are quoted, the point is the log's summary of his answer.

1. **The dictionary is `GLOSSARY.md` in the Org Brain repository**, and each entry records its source. The glossaries of his two earlier projects, Karant and SS Automation, are sources and stay untouched.
2. **What a word is borrowed from or inspired by goes in the dictionary**: "Those things should be in the glossary as well".
3. **Books and dictionary are written separately, joined by one kind of link**, readable as text and clickable on GitHub.
4. **A citation is a link to the paragraph it cites**, by a fixed address, "like how they do with law and bible".
5. **The order is by dependency**, fundamentals first.
6. **The dictionary must let the map of concepts be rebuilt**, and a change of meaning must flag everything connected to it, in text and in code. This is in the plan he approved.
7. **A book opens with its contents**, so that a reader can see "which of the section that he or she even wanted to read, to answer the question that they have".
8. **Three books he asked for:** one on infrastructure, "of the company and product"; one on the algebra of the vocabulary ("Yes the tenth book"); and one on mechanism and enforcement. The last overrules what two platform agents, Hugo and Zoe, had agreed, which was to have no such book.
9. **Every book is named by its key words**: "Yes, rename those five the same way".
10. **No lessons are written.** In the vocabulary stage, skills made from the books and decision trees for Jev (a model that answers narrow questions with a fixed set of answers) are not built. The dictionary is structured to be "ready to support graph construction in the future".

His words on infrastructure, the algebra book and graph construction are in `research/foundation-2026-12/handoff/OWNER-INPUTS.md` on the branch `research/foundation-2026-12-record`, which is not on `main`.

What carries this today: `docs/vocabulary-stage/ENTRY-FORM.md` describes the form, and `scripts/check-dictionary.mjs` reports on entries, links, order, the map, contents tables and changed meanings. It only reports: it does not fail `pnpm check`. Its list of books is older than this record.

Work he ordered under this rule: the books shown "live in Org Brain UI main specifically for KRNT organization, which is my own company".

What this does not decide: whether there is a closing book on body, mind and soul. He raised it, and said "Yes" only to the form of its sections, each following one thing through all three views; whether the book is ruled to exist is put to him. Also open: whether every paragraph carries a visible number or only sections do; the final list and titles of the other books; and the lines an entry has.
