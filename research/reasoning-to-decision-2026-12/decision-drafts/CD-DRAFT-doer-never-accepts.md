---
id: CD-088
title: The one responsible for a piece of work should not also be the one responsible for accepting it
class: decision
status: proposed
audience: platform
phases: []
sources: [CD-058, docs/vocabulary-stage/TRANSITION-PLAN.md]
date: 2026-12-22
decidedBy: U0CFRUV378D
grade: debt
mechanism: debt
origin: owner, 2026-12-22, in writing to Zoe (platform agent), about 23:06 ICT: "The entity responsible for performing a piece of work should not also be the entity responsible for accepting that work. An entity can check its own work, but final acceptance should belong to an independent entity or mechanism."
retireWhen: every kind of work has an independent acceptance built into it, so that no rule has to ask for one
---

1. **The one who does the work can check it, and should not be the one who accepts it.** Final acceptance "should belong to an independent entity or mechanism".
2. **He names two roles, implementer and validator.** A validator is built from "deterministic code, JEV, LLMs, and specialized agents". Jev is a model that answers narrow questions with a fixed set of answers. <!-- vocab-lint: ignore (the owner's words are quoted as said) -->
3. **He names six questions to ask of each kind of work**, here in the log's summary: what the work is; what is acceptable; what can be checked by code; what can go to Jev; what needs a model or a specialized AI agent; and who or what may accept.
4. **Responsibilities move into shared infrastructure where they can be systematized.** His aim: "to move responsibilities from individual agents into reusable infrastructure wherever those responsibilities can be systematized ... make reliable behavior a property of the harness itself". <!-- vocab-lint: ignore (the owner's words are quoted as said) -->

**Conflict with CD-091, put to the owner.** CD-091 records his earlier words that a book is good when its writer, an editor and a reader all say so. There the writer is one of the three who accept; here the one who did the work should not accept it. Neither record settles which holds.

On 23 December 2026, asked who accepts work in the first 14 days of the finalized plan, he said: "I don't think we need to overcomplicate that right now. Let's continue working on it, observe how well the mechanisms perform in practice, and improve them as we go."

Zoe's reading, not his words: where a doer accepts its own work today, that is a gap for a mechanism to close, not an allowed exception. For obligations, the platform's database already refuses a discharge by the one who made the claim; nothing carries this for other work, such as a platform agent's own pull requests.

What this does not decide: who accepts each kind of work; whether a check may accept when the same work changed that check; and whether a platform agent may still merge its own pull request once the checks are green, which CD-054 allows.
