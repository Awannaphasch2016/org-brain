---
id: CD-TBD
title: The dictionary holds the few words we rely on, borrows before it coins, and never forbids a use that makes sense
class: decision
status: proposed
audience: platform
phases: []
sources: [docs/vocabulary-stage/TRANSITION-PLAN.md]
date: 2026-12-22
decidedBy: U0CFRUV378D
grade: debt
mechanism: debt
origin: owner, 2026-12-22, in conversation with and in writing to Zoe (platform agent). About 23:52 ICT: "We are selectively curating concepts that we frequently rely on for reasoning, communication, coordination, and execution, where having a stable shared interpretation provides meaningful value to our overall agent harness." At 23:53 ICT: "Borrow words that are not conflicting. Standing in shoulder of giant." About 23:52 ICT, on what the glossary must not become: "a mechanism that unnecessarily restricts how agents communicate or think"
retireWhen: the dictionary is replaced by another way of holding shared meaning
---

This says which words get an entry in the dictionary (`GLOSSARY.md`), where the words come from, and what the dictionary may ask of a writer.

1. **A word gets an entry when we rely on it often and a stable shared meaning helps.** The owner: "We are not trying to build a conventional dictionary that defines every possible word." An ordinary word used in its ordinary sense needs none.
2. **Fewest words, furthest apart in meaning.** Two words become one unless a rule, a record or a check treats them differently.
3. **Borrow before coining.** Where an established word exists, in a field or in the owner's earlier projects, and does not conflict with a word we already have, use that word.
4. **The dictionary does not forbid.** The owner: "An agent should not conclude that it is forbidden from using a word in a particular context simply because that usage has not yet been documented. Instead, it should reason about whether the usage makes semantic sense." <!-- vocab-lint: ignore (the owner's words are quoted as said) -->
5. **Three words the owner has ruled on.** Say "person of record", not "principal". "Fact" and "note" may be used, and "fact" means the event only. "The model" is both a setting of the body and, in its reasoning, mind.

What this does not decide: what happens to the "Avoid" lines in `GLOSSARY.md` and to the vocabulary lint, which fails `pnpm check` on some of those words today. They stay in force until the owner rules on them, although they are the one place where the dictionary forbids. It also does not decide which existing entries go, or how point 1 bears on the owner's earlier ruling of the same day that the whole core set of words enters the dictionary now.
