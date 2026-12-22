# Vocabulary stage: transition plan

Status: approved by the owner on 22 Dec 2026 ("I approve of this transition plan. Let's do it."), as presented to him at 15:35 ICT that day.

How it is worked: three platform agents. Zoe leads; Hugo and Ivy do work, confirm and review. At each step all three agree before it is concluded. Each stands their ground and proves a doubt for themselves. Milestone 0 is tracked in issue 733 of this repository.

## Owner's decisions this plan rests on (all 22 Dec 2026)
- Whole core set enters now; home is Org Brain's GLOSSARY.md; owner rules on conflicts only.
- Rename everything now: code, commands, live databases; old command names removed at once.
- Prefer the simpler END STATE. Fewest words, furthest apart; two words become one unless a rule, record or check treats them differently.
- Order by dependency: fundamentals first; books (one per aspect) and a dictionary, written separately, joined by one kind of link, readable and clickable on GitHub.
- An infrastructure book is added. No lessons. Skills-from-books and Jev decision trees are NOT built; the dictionary is only made ready for graph construction.
- Dictionary must let the ontology be reconstructed, and a change of meaning must flag everything connected to it, in text and in code.

## Baseline measured 22 Dec 2026
- Entries: Org Brain 57, Karant 233, SS Automation 49, my research 107 proposed (research files are NOT in git).
- Org Brain: 30 sets of values in lib/vocabulary.mjs; 77 check lists in the platform schema; 17 in the bus schema; 169 files under knowledge/; 6 skills.
- Existing vocabulary lint over the whole repository: 1,797 findings on older lines (1,407 avoided words, 390 undeclared status words), 1,097 files, 84 avoided terms.
- Org Brain glossary: 0 headings per entry, 0 links between entries.

## Single sources of truth (target)
| Data | One source | Derived from it, never edited by hand |
|---|---|---|
| What a word means, its kind, its neighbour, its book | its entry in GLOSSARY.md | the map (graph file), index, backlinks, link lists |
| The explanation and the order of learning | the nine files under books/ | none |
| The allowed values of a state | lib/vocabulary.mjs, each set tied to its entry | database check lists, UI labels (drift test exists) |
| Names in code (tables, columns, commands) | the code and schema themselves | checked both ways against each entry's "In code" line |
| Why a rule exists | knowledge records (decision records and standards) | none |
| Where a word came from | the entry's "From" line; Karant and SS Automation glossaries stay untouched | none |
| Which dependents were confirmed against which version of an entry | one generated confirmation file | none |

## Milestones
M0 Preserve and measure. Move the research inputs into the repository; build the inventory sheet (every term from the four sources, with status keep / merge into / kind of / drop / new, and its book); write the checks and record today's result for each. Accept: sheet covers 57+233+49+107 terms with none unaccounted; every check runs and reports a number.
M1 Form. Entry form, Book 1 and its entries, as a sample on a branch; the lint's parser updated in the same change. Accept: checks pass on the sample; owner reads it on GitHub and says the form is right.
M2 Foundations ruled. All nine books at one line per word; owner rules on conflicts in reading order. Accept: every conflict has a ruling; no entry uses a word defined later.
M3 Dictionary complete. Platform agents write full entries, one book each; a second agent checks each against its source. Accept: all 57 old entries mapped or dropped with a reason; links resolve; one entry per concept; order holds; second agent's check recorded per entry.
M4 Books complete (may run with M5, M6). Accept: every book links only to existing entries; owner reads two books of his choice.
M5 Renames in text: documents, prompts, skills. Accept: lint finds no avoided word in those files.
M6 Renames in platform code, values file and platform database. Each change rehearsed on a database branch first. Accept: pnpm check green; row counts equal before and after; lint clean on code.
M7 Org Brain UI, by letter to Farah. Accept: her checks green; no old name in the UI repository.
M8 Agent bus: commands and tables, last, one platform agent, all others stopped, owner's yes naming the bus database. Accept: a fresh session starts, claims and hands back using only new names.
M9 Stage verified. Accept: every check green on the whole repository (today 1,797 findings; target 0 or each listed with a reason); no alias or mapping left; owner accepts. Then the schema stage opens.

Dependencies: M0 -> M1 -> M2 -> M3 -> (M4, M5, M6 in parallel) -> M7 -> M8 -> M9.

## Defaults taken (owner may change)
- Books live in books/ at the top of the Org Brain repository.
- Infrastructure means what the company and product run on.
- After the stage, a new word or a changed meaning needs the owner's ruling, in batches.

## Corrections since approval

- 22 Dec 2026, 16:03 ICT (found by Ivy, confirmed by Zoe): Karant has 248 entries, not 233, so the sources hold 462 headings, not 446. The research notes have 108 headings (107 proposed entries and one block of four Karant words). `INVENTORY.md` has the pattern and the evidence.
- 22 Dec 2026, 16:26 ICT (found by Hugo, confirmed by Zoe): `lib/vocabulary.mjs` has 29 sets of values, not 30. A fourth and a third database count beside the platform's and the agent bus's: experiments (12 tables) and developer reports. Two agent bus tables, `agent_identities` and `agent_identity_events`, are made in `scripts/agent-identity.mjs`, outside the schema file; the rename in milestone 8 must include them.
- 22 Dec 2026, 16:26 ICT (found by Hugo, confirmed by Zoe): two acceptance lines of milestone 9 cannot be met as first written. "Everything in the code is named by an entry" would need 869 column names; it now covers tables, views, commands, value sets and the columns a value set or check list is tied to. "No avoided word anywhere" is held by the lint only for phrases and words marked `(alone)`: 84 of today's 185 avoided words. `ENTRY-FORM.md` has both rules as they now stand. In milestone 1 the lint must also fail when it reads no avoided word at all.
- 22 Dec 2026, 16:32 ICT (owner's decision): the research record does not go into `main`. It stays on a branch fixed by a tag and goes into the database in the schema stage, to be read through `ob`. Milestone 0's "the research is in git" is met by that tagged branch. Only the working files of this stage go into `main`. The schema stage gains one item: a store for research documents, with properties from closed lists.
- 22 Dec 2026, 16:55 ICT (owner's instruction): every book is judged from three points of view that do not need to know each other's work: the writer (Zoe), an editor and a reader. A book is accepted when all three say it is good. This applies from the Book 1 sample in milestone 1 onward. Milestone 2's "one line per word" is the outline for the owner's rulings only; the books themselves are prose.
- 22 Dec 2026, 17:08 ICT (owner's decision): a tenth book, book 9, the algebra: objects, operations and laws, written as axiom, definition, lemma and proof. It is written in milestone 4 after the rulings of milestone 2, and it is the first input to the schema stage. Milestone 1 gains one item for the owner: the seven givens against his eleven primitives. `ENTRY-FORM.md` has the rules for it.
- 22 Dec 2026, 17:25 ICT: milestone 0's files were split as the three platform agents agreed in issue 733. The research record is on the branch `research/foundation-2026-12-record`, named with its commit id in `INVENTORY.md`. A tag was the first choice; this session's access to GitHub does not let a tag be pushed, so the commit id fixes it. This folder, `docs/vocabulary-stage/`, holds the working files.

## The owner's decisions since the record was frozen

The owner's words up to 22 Dec 2026, 17:08 ICT are in `research/foundation-2026-12/handoff/OWNER-INPUTS.md` at the record commit. Later ones are added here, with the time and his words.

- **22 Dec 2026, 17:55 ICT. How much the schema stage builds.** Asked "Should the schema stage build every table now, or reshape what exists and add new tables with their first reader?", he first answered "Yes", and, asked which, "Reshape". So: the whole design is agreed on paper; the schema stage rebuilds the existing tables (91 across four databases on 22 Dec 2026) to match the dictionary; a table for a concept that nothing reads or writes yet is built with its first reader, in the infrastructure stage. The rest of the schema stage's plan is a draft in conversation and is not approved.
- **22 Dec 2026, 17:52 ICT. Milestone 0 concluded.** Hugo, Ivy and Zoe each posted "agree" on issue 733; pull request 737 merged as `dae05b0`.


- **22 Dec 2026, about 18:10 to 18:15 ICT. Primitives and axioms.** On the seven starting words: "Why couldn't ur list be defined? Every word in dictionary have definition and usage", and then "But that's the point of a primitive, which is or an axiom, which is pretty much things that we can assume by statement to be true, and so everything can be derived from it." Not yet a ruling. What Zoe put to him in answer: the seven are primitives, entries of book 0 with an explanation and a usage example and no definition from other entries; the axioms about them are stated in book 9.
- **22 Dec 2026, about 18:23 ICT. A book opens with its contents.** Reading the first writing of book 1 on his phone: "I kind of want a table of content at the top of the page... for a reader to at least have a place to get the overview of what is the book about, which of the section that he or she even wanted to read, to answer the question that they have." Decided; in `ENTRY-FORM.md` under "How a book reads".
- **22 Dec 2026, about 18:52 ICT. Passages are cited by a fixed address.** On how an entry shows the books that explain it: "Just reference the book like how they do with law and bible to cite from source". Decided as a direction. Not yet decided: whether every paragraph carries a visible number or only sections do (Ivy, as editor: sections visible, paragraphs with an address the reader does not see, numbers fixed when a book is accepted).
- **22 Dec 2026, about 19:23 ICT. A book on mechanism and enforcement.** "And definitely yes to enforcement book. I think it's going to be like mechanism. And enforcement or something like that." Decided, and it overrules what Hugo and Zoe had agreed (no such book). What still stands from Hugo: a rule's mechanism and grade live on its rule record and are never typed a second time, so the book's list of rules is generated. The book enters the outline in milestone 2; it does not change the form of an entry or of book 1.
- **22 Dec 2026, 18:30 to 19:22 ICT. Books he raised in conversation, none ruled.** A manual; thinking and understanding (with reflex, intuition, preference, emotion, metacognition); body, mind and soul as a closing book; law and governing; value and cost; meaning and language; a data-flow view; time and mortality; perspectives. And one idea on form: each book is two poles of one idea, unified in the book ("each book is a duality of the same idea expressed from a different level of abstractions that are unified in the book"). His source for all of it: Karant and SS Automation ("All the knowledge I wanted to reconstruct here, I found it there"). Zoe's answers and Hugo's and Ivy's checks are on issue 738. All of it goes to him as one shelf in milestone 2.
- **22 Dec 2026, about 19:27 ICT. Everyone who writes the books reads the sources in full first, then lists the gaps.** "I noticed that you haven't really read the SS Automations or KARANT repo glossary and in full. Then what I want you to do is for every single people who are writing the books, I want them to go read them, go read the repo thoroughly first. Okay. Then come back and read, and the goal is spot the gap. That's the goal. And then later on, you would come to a conclusion on how to fill in the gap." Decided. Hugo, Ivy and Zoe each read both repositories themselves and post a gap list on issue 738 before reading the others'; the conclusion on filling the gaps comes after. He also asked for one page listing every term the two repositories define, to go through himself; when he has, and he and Zoe agree, the next stage (schema and database) starts.
- **22 Dec 2026, about 19:33 ICT. After the gaps are filled, a critique of the whole; and what the work is.** "Now that things are consistent, based on, you identify the gap and try to fill it in, step back again, look from the full picture and just think deeply to answer the question, does all this make sense for the purpose of making like semantics, context be easily understandable and easily retrievable, and like the whole thing just kind of like makes sense, it's sounds, and I want it to be of high quality. It's like a real educated guy writing this book and review for like 10 years before release." And: "this is going to be equivalent of our Bible, but it's not going to be Bible. It's going to be more like encyclopedia, but are well organized into into books that are used to for reference to when you think or trying to understand something or how certain thing works." Decided. So the order is: read the sources in full, list the gaps, conclude how to fill them, then critique the whole against two questions (is it easy to understand, is it easy to find things in) before anything is called finished. A reference work is entered at any passage, so a passage has to make sense to someone who arrives at it from a citation.
- **22 Dec 2026, about 19:41 ICT. Two more books he asked about, neither ruled.** A book of patterns ("almost a book of good tricks... if this problem comes up, here's how you maybe these 3 of I don't know 5 patterns would apply"), with patterns for people who want to understand organizations and for people who want to contribute to Org Brain's implementation. And consciousness ("There's stuff about consciousness too, right? How does it fit into the book?"). What the sources hold: Karant's Organizational Pattern Language, Authority pattern and Design space (`CONTEXT.md` lines 4153 to 4187; the inventory ruled two of the three local, which is to be reopened in milestone 2); SS Automation's `.claude/patterns/`, the pattern files in its domain packs, and the derivation chains and usage index in `.claude/kernel/principles.yaml`; SS Automation's `docs/guides/consciousness-architecture.md` (four layers: self, memory, metacognition, cognition and execution). Zoe's answer, not yet checked by Hugo or Ivy: a patterns book, yes, each pattern citing where it was seen to work; consciousness as the frame of the closing book, not a book of its own. Both go to him with the whole shelf in milestone 2.
