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
origin: owner, 2026-12-22, in conversation with Zoe (platform agent), across the day. On contents, about 18:23 ICT: "I kind of want a table of content at the top of the page... for a reader to at least have a place to get the overview of what is the book about". On citing, about 18:52 ICT: "Just reference the book like how they do with law and bible to cite from source". On a book of mechanism and enforcement, about 19:23 ICT: "And definitely yes to enforcement book." On where the books are shown, about 20:58 ICT: "I want it live in Org Brain UI main specifically for KRNT organization, which is my own company."
retireWhen: the platform's database holds the dictionary and the books, and people and platform agents read them from there
---

Org Brain keeps its shared words in a **dictionary**, with one entry per concept, and explains them in **books**, one per aspect, such as identity, authority or infrastructure. The two are written separately and joined by links.

1. **The dictionary is `GLOSSARY.md` in the Org Brain repository.** The glossaries of the owner's two earlier projects, Karant and SS Automation, are sources and stay untouched.
2. **An entry says where its word comes from**: what it was borrowed from or inspired by. In the owner's words, "Those things should be in the glossary as well".
3. **There is one kind of link**, readable as text and clickable on GitHub. A citation is a link to the paragraph it cites, and a passage has a fixed address, as in law.
4. **The order is by dependency.** Fundamentals come first.
5. **The map of concepts can be rebuilt from the dictionary alone**, and a change of meaning flags everything connected to it, in text and in code.
6. **A book opens with its contents**: what the book is about, and its sections with the question each one answers.
7. **The set of books** includes one on infrastructure, one on the algebra of the vocabulary (objects, operations and laws, written as axiom, definition, lemma and proof), and one on mechanism and enforcement. The last overrules what two platform agents, Hugo and Zoe, had agreed, which was to have no such book.
8. **In the closing book, on body, mind and soul, each section follows one thing through all three views**: for an approval, who gave it and by what right (soul), what was known and how it was decided (mind), what ran and what was written (body).
9. **A book's title says what it holds, by its key words**, such as "Goal, work and acceptance" where it once said "Work".
10. **The books are shown live in Org Brain UI, for the Karant.ai organization.**
11. **No lessons are written.** Skills made from the books, and decision trees for Jev (a model that answers narrow questions with a fixed set of answers), are not built in the vocabulary stage. The dictionary is only made ready for them.

What carries this today: `docs/vocabulary-stage/ENTRY-FORM.md` describes the form, and `scripts/check-dictionary.mjs` reports on entries, links, order, the map, contents tables and changed meanings (points 3 to 6). It only reports: it does not fail `pnpm check`. Its list of books is older than this record.

What this does not decide: whether every paragraph carries a visible number or only sections do; the final list and titles of the other books, including those the owner has only raised (a manual, patterns, a book of questions); whether the closing book has self as a fourth view; and the lines an entry has.
