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
- **The books** are `books/0-how-to-read.md` to `books/8-measuring-it.md`. Prose, in learning order. A book never defines a word: it uses the word and links to its entry.
- **Generated files** are never edited by hand: the map of concepts, the index, the "what links here" lists, the link lists at the foot of each file, and the record of which dependents were confirmed against which version of an entry.

## The nine books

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
| Heading | The term, as a level 3 heading, so the entry has its own address on GitHub. |
| Definition | One or two sentences, straight after the heading. Plain English plus links to entries of the same book or an earlier one. Never a link to a later book. |
| **Book** | Exactly one of the nine, by number and name. |
| **Is a** | One entry, or `nothing` for a root. |
| **Differs from** | Its nearest neighbour, then `by what:` or `by who:`, then the rule that separates the two. A "by who" rule is written with the position words (requester, doer, rater, decider, sponsor). `nothing` when it has no near neighbour. |
| **Avoid** | The wrong words for this concept, comma separated, never as links. No word here may be another entry's term. |
| **In code** | Each name in backticks with its kind in brackets: table, column, file, command, value set. `none yet` when nothing in code uses the word. |
| **From** | Every project that has the concept, from the closed list Karant, SS Automation, Org Brain, new; the project whose word was taken comes first. File and line are not repeated here: the inventory holds them, at a named commit of each source. |
| **Tradition** (optional) | Where the idea comes from and where this use departs from it, as Karant's entries do. |

Every value in a labelled line comes from a closed list or is another entry, so a map of concepts can be built from the dictionary alone, and a decision tree could branch on it later. No such tree is built in this stage.

## Links

One kind of link, in standard Markdown, readable as text and clickable on GitHub:

- In prose write the term in single square brackets: `a [unit of work] is closed by an [acceptance]`.
- For another form of the word, name the entry: `[units of work][unit of work]`.
- The addresses sit once at the foot of each file, between two marker comments, and a script writes them: `[unit of work]: #unit-of-work` in the dictionary, `[unit of work]: ../GLOSSARY.md#unit-of-work` in a book.

## What the checks hold (milestone 0 writes them and records today's numbers)

1. Every entry has a heading and every labelled line, with values from the closed lists.
2. Every link leads to exactly one entry, and every entry is linked from at least one book.
3. No definition links to an entry of a later book, and the links between definitions form no circle, so an order of learning exists.
3a. The map of concepts is built by a script from `GLOSSARY.md` alone. That it can be built, with every labelled value an entry or a member of its closed list, is the test that the dictionary is enough to rebuild the ontology.
4. One entry per concept: no term twice, no avoided word that is another entry's term, no name in code claimed by two entries.
5. Every name under "In code" exists; every table, column, command and value set is named by some entry.
6. No avoided word anywhere in the repository outside `GLOSSARY.md` and `research/` (the existing vocabulary lint, on all lines).
7. A changed entry flags every entry, book section and code place tied to it until each is confirmed again.
