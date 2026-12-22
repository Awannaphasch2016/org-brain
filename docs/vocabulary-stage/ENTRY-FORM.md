# The form of a dictionary entry and of a book

Draft, 22 Dec 2026. It becomes fixed when the owner accepts the sample in milestone 1. The checks in milestone 0 are written against this draft.

## What the owner has decided, and what is only proposed

Decided by the owner (22 Dec 2026): the home is `GLOSSARY.md`; each entry records where it came from; fewest words, furthest apart; fundamentals first; books and a dictionary written separately and joined by one kind of link that is readable and clickable on GitHub; a book on infrastructure; the dictionary must let the map of concepts be rebuilt; a change of meaning must flag everything tied to it, in text and in code. Proposed by Zoe and not yet answered by the owner. Milestone 1 is accepted only when he has been asked about each of these by name:

1. The **seven givens** (six, then "can" added for infrastructure).
2. The **Is a** and **Differs from** lines.
3. Writing a difference as **by what** or **by who**.

Decided since: the **nine books** as named below. The owner was shown how they cover the aspects he named himself (linguistics, metaphysics, truth, identity, organisation, communication, and infrastructure) and took the nine, with organisation split into Authority, Work and The product (22 Dec 2026, about 16:30 ICT).

## Where things live

- **The dictionary** is `GLOSSARY.md`. One entry per concept. Alphabetical, because it is for looking a word up.
- **The books** are `books/0-how-to-read.md` to `books/8-measuring-it.md`, and a tenth, `books/9-the-algebra.md`. Prose, in learning order. A book never defines a word: it uses the word and links to its entry.
- **Generated files** are never edited by hand: the map of concepts, the index, the "what links here" lists, the link lists at the foot of each file, and the record of which dependents were confirmed against which version of an entry.

## The books

| Book | Question it answers | Taken as given |
|---|---|---|
| 0. How to read these books | How does a word work here? | the seven givens, named |
| 1. Identity and record | Who exists, and what is on record? | same, happen, say |
| 2. Knowing | How do we know something is so? | so |
| 3. Authority | Whose word counts? | may |
| 4. Work | How is work asked for, done and closed? | want |
| 5. Infrastructure | What does everything run on, and what depends on what? | can |
| 6. Communication | How does word get around? | nothing new |
| 7. The product | What does a customer's project go through? | nothing new |
| 8. Measuring it | Is it getting better? | nothing new |
| 9. The algebra | What must always hold, whatever happens? | the starting notions of book 0, as axioms |

The seven givens (same, happen, say, so, may, want, can) are stated in book 0 and never defined. They are not entries and are never linked.

## An entry

```markdown
### Obligation

A [unit of work] that its [requester] may not do.

- **Book:** 4. Work
- **Is a:** [unit of work]
- **Differs from:** [unit of work], by who: the [requester] may not be the [doer].
- **Avoid:** task, to-do, requirement, commitment
- **In code:** `obligations` (table); `lib/obligations.mjs` (file); `obligationState` (value set)
- **From:** Org Brain
```

| Part | Rule |
|---|---|
| Heading | The term, as a level 3 heading, so the entry has its own address on GitHub. In `GLOSSARY.md` a level 3 heading is an entry and nothing else; entries stand in alphabetical order, and a letter may be a level 2 heading. |
| Definition | One or two sentences, straight after the heading. Plain English plus links to entries of the same book or an earlier one. Never a link to a later book. |
| **Book** | Exactly one of books 0 to 8, by number and name. Whether book 9 may hold entries of its own (operation and law are candidates) is settled in milestone 2. Book 0 may hold entries (concept is one); the seven givens are not entries. |
| **Is a** | One entry, or `nothing` for a root. |
| **Differs from** | Its nearest neighbour, then `by what:` or `by who:`, then the rule that separates the two. A "by who" rule is written with the position words (requester, doer, rater, decider, sponsor). `nothing` when it has no near neighbour. |
| **Avoid** | The wrong words for this concept, comma separated, never as links; `nothing` when there are none. No word here may be another entry's term. A word may carry a note in brackets, as today: `(alone)` means it is wrong when it stands alone, any other note says when it is wrong. |
| **In code** | Each name in backticks with its kind in brackets: table, view, column, function, value set, command, route, environment variable, file, export. A column is written `table.column`. A table is written `database.table` when the bare name exists in more than one database. A command is written with its program (`ob decisions add`, `agentctl claim`); the programs that count are `ob` and `agentctl`. `none yet` when nothing in code uses the word. |
| **From** | Every project that has the concept, from the closed list Karant, SS Automation, Org Brain, new; the project whose word was taken comes first. File and line are not repeated here: the inventory holds them, at a named commit of each source. |
| **Tradition** (optional) | Where the idea comes from and where this use departs from it, as Karant's entries do. |

Every value in a labelled line comes from a closed list or is another entry, so a map of concepts can be built from the dictionary alone, and a decision tree could branch on it later. No such tree is built in this stage.

## Links

One kind of link, in standard Markdown, readable as text and clickable on GitHub:

- In prose write the term in single square brackets: `a [unit of work] is closed by an [acceptance]`.
- For another form of the word, name the entry: `[units of work][unit of work]`.
- Outside code, square brackets in `GLOSSARY.md` and the books are links to entries and nothing else. There is no link with an address in round brackets, with one exception: the contents table at the head of a book links to that book's own sections. A file, a command or a decision record is written in backticks.
- The addresses sit once at the foot of each file, between the comments `<!-- entry links: start -->` and `<!-- entry links: end -->`, and a script writes them: `[unit of work]: #unit-of-work` in the dictionary, `[unit of work]: ../GLOSSARY.md#unit-of-work` in a book.

## The tenth book: the algebra (the owner's decision, 22 Dec 2026)

Book 9 looks at the same vocabulary as objects, operations and laws. It is not written as situation, structure and word: it is written as axiom, definition, lemma and proof.

- **Objects** are the kinds of thing the dictionary's entries name. **Operations** are what can be done to them. **Laws** are what holds whatever happens, including which operations are refused.
- Its axioms are the starting notions of book 0. The seven givens proposed there and the owner's eleven primitives (SS Automation, `docs/adr/011-eleven-primitive-ontology.md`) are two candidate sets; the owner rules between them in milestone 1.
- It is written after the owner's rulings of milestone 2, when the words are settled, and it is the first input to the schema stage: a law that refuses an operation becomes a rule the database enforces.
- Every lemma is either held by a script or a database rule, or derived in written steps from named axioms, entries and earlier lemmas. A lemma with neither does not enter. The test of the whole (Karant, `docs/record/bending-semantic-space.md`, F-002): composition must yield concepts that were not separately added.
- Sources to read first: SS Automation `.claude/kernel/axioms.yaml`, `.claude/kernel/principles.yaml`, `.claude/commands/proof.md`; Karant `CONTEXT.md` entries Substrate algebra, Merge type and Resource algebra.

## How a book reads (the owner's decision, 22 Dec 2026)

A book is prose that a thoughtful reader goes through from start to finish. Each idea is written in this order:

1. **A situation.** A short, concrete case in which the reader feels the problem before any term is named.
2. **The structure.** What is always true behind the case, said plainly in a few sentences.
3. **The word.** The term, linked to its entry, arriving as the name for what the first two steps showed.

**A book opens with its contents** (the owner's decision, 22 Dec 2026, about 18:25 ICT: "a place to get the overview of what is the book about, which of the section that he or she even wanted to read, to answer the question that they have"). Under the title come the question the book answers, two or three sentences on what it is about, and a table with one line for each section: the section, the question a reader would bring to it, and the word it arrives at. The section names in that table are the one place a book has a link with an address in round brackets, and the address is always a section of the same file (`[Who said so](#who-said-so)`). A script holds that the table names every section, in order, and nothing else.

A book has no list of definitions; the dictionary holds those. Every book is judged by a writer, an editor and a reader, and is accepted when all three say it is good.

## What the checks hold (milestone 0 writes them and records today's numbers)

After Hugo's report of 22 Dec 2026 each check says only what a script can hold. What a reader must judge is said beside it.

1. Every entry has a heading and every labelled line once, in the form's order, with values from the closed lists; entries are in alphabetical order; a definition has at most two sentences. A script cannot tell plain English from an undefined term: a reader checks that in milestone 3.
2. Every link leads to exactly one entry, and every entry is linked from the book its Book line names.
3. No definition and no "Is a" points to an entry of a later book, and neither the links between definitions nor the "Is a" lines form a circle, so an order of learning exists.
3a. The map of concepts is built by a script from `GLOSSARY.md` alone. That it can be built, with every labelled value an entry or a member of its closed list, is the test that the dictionary is enough to rebuild the ontology.
4. No term twice; no avoided word that is another entry's term; no table, view, column, function, command, route or value set claimed by two entries. A file may serve several entries. Whether two differently spelled terms are one concept is a reader's judgment, recorded in the inventory.
5. Every name under "In code" exists. Every table, view, command and value set is named by some entry, and so is every column that has a check list in the database; any other column is covered by its table's entry. (Nothing in the code says which column a value set of `lib/vocabulary.mjs` belongs to, so the script holds check lists; a value set enforced in a database appears there as one.) For a route, an environment variable and an export, "exists" means only that the name is written in the code's text. The script holds a short list of tables that need no entry (such as `schema_migrations`), each with its reason. All four databases count: platform, agent bus, experiments, developer reports.
6. The existing vocabulary lint, on all lines. It holds an avoided phrase of two or more words everywhere, and a word marked `(alone)`. A single avoided word with no mark is guidance to writers: the lint cannot tell which meaning is meant, so it does not read it (101 of today's 185 avoided words). The lint fails when it reads no avoided word at all, so that a change of form cannot silence it.
7. A changed entry flags every entry, book section and code place tied to it until each is confirmed again. "Changed" means its definition, "Is a" or "Differs from" changed. "Tied" means an entry or book section that links to it, and every place its "In code" line names. A confirmation records that someone declared the dependent read again; no script can know that they did.
