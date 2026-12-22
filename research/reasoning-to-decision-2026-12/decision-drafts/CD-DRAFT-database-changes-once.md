---
id: CD-084
title: The database changes in its own phase, after the vocabulary, and each table is changed once
class: decision
status: proposed
audience: platform
phases: []
sources: [CD-060, docs/vocabulary-stage/TRANSITION-PLAN.md]
date: 2026-12-22
decidedBy: U0CFRUV378D
grade: debt
mechanism: debt
origin: owner, 2026-12-22, in answers to Zoe (platform agent). At 16:32 ICT, asked whether research goes into the database in the schema stage or a table is built now: "Schema stage". At 17:55 ICT, asked whether to build every table now or reshape what exists: "Reshape". At 22:05 ICT, asked whether the renames of code and databases move: "Move into the database phase"
retireWhen: the database phase is finished and its renames are done
---

The foundations are built in an order: the vocabulary, then the database, then the rest of the core infrastructure.

1. **The database does not change during the vocabulary stage.** The owner has lifted this once, on 23 December 2026, for the platform agents' journal only.
2. **In the vocabulary stage, words are renamed in text only**: documents, prompts and skills.
3. **All other renames wait for the database phase**: platform code, stored values, the live platform database, the Org Brain UI repository and the agent bus. Each table is then changed once. This overrules the owner's earlier ruling of the same day, "Rename everything now".
4. **When a command is renamed, its old name is removed at once.**
5. **The whole design is agreed on paper first.** On 23 December 2026 the owner allowed the schema design to start, on paper only.
6. **The database phase reshapes the tables that exist** to match the dictionary. A table for a concept that nothing reads or writes yet is built together with its first reader, in the infrastructure stage.
7. **Research documents go into the database in that phase**, to be read through the `ob` command line. Until then they stay on a branch that is not merged into `main`.
8. **The agent bus database is changed only after the owner's yes that names it.**

What this does not decide: the design of any table; what a dated record that uses an old word looks like afterwards; and the rest of the database phase's plan, which the owner has not approved.
