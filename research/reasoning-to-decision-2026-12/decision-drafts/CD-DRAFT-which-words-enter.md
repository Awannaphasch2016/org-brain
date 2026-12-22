---
id: CD-096
title: The dictionary curates concepts we frequently rely on, borrows words that do not conflict, and should not unnecessarily restrict
class: decision
status: proposed
audience: platform
phases: []
sources: [docs/vocabulary-stage/TRANSITION-PLAN.md]
date: 2026-12-22
decidedBy: U0CFRUV378D
grade: debt
mechanism: debt
origin: owner, 2026-12-22, in conversation with and in writing to Zoe (platform agent). About 23:52 ICT: "We are selectively curating concepts that we frequently rely on for reasoning, communication, coordination, and execution, where having a stable shared interpretation provides meaningful value to our overall agent harness." At 23:53 ICT: "Borrow words that are not conflicting. Standing in shoulder of giant." About 23:52 ICT: "I also don't want the glossary to become a mechanism that unnecessarily restricts how agents communicate or think."
retireWhen: the dictionary is replaced by another way of holding shared meaning
---

This is about which words get an entry in the dictionary, `GLOSSARY.md`, and what it asks of a writer.

1. **It holds concepts we frequently rely on**, where a stable shared interpretation gives real value. "We are not trying to build a conventional dictionary that defines every possible word."
2. **A word is marked as vocabulary when we use it often and in a more specific way.** By voice at 23:15 ICT, in a rough transcript: "You only find words first that we start to use in a more specific way, and that's when we start to marking vocabulary to use."
3. **Fewest words, furthest apart in meaning.** Two words become one unless a rule, a record or a check treats them differently. Zoe proposed this test and he confirmed it: "Yeah, I would consider that as a simpler end state."
4. **Borrow words that do not conflict:** "Standing in shoulder of giant."
5. **The glossary should not unnecessarily restrict.** "An agent should not conclude that it is forbidden from using a word in a particular context simply because that usage has not yet been documented. Instead, it should reason about whether the usage makes semantic sense." <!-- vocab-lint: ignore (the owner's words are quoted as said) -->
6. **Three words he has ruled on.** Say "person of record", not "principal". "Fact" and "note" are allowed, and "fact" means the event only. The model is both a setting of the body and, in its reasoning, mind.

Point 3 is from `research/foundation-2026-12/handoff/OWNER-INPUTS.md` on the branch `research/foundation-2026-12-record`, which is not on `main`.

**Tension with CD-090, put to the owner.** In the message behind point 2 he also said "narrow down the scope of definitions". CD-090 records that a definition ideally keeps one general meaning.

Zoe's reading, not his words: an ordinary word used in its ordinary sense needs no entry; and to borrow is to take an established word, from a field or from his earlier projects, together with its meaning, before inventing one.

What this does not decide: what happens to the "Avoid" lines in `GLOSSARY.md` and to the vocabulary lint, which fails `pnpm check` on some of those words today; they stay in force until he rules on them. Nor which existing entries go, or how point 1 bears on his earlier ruling that the whole core set of words enters the dictionary now.
