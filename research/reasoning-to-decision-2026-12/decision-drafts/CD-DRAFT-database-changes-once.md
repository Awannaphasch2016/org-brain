---
id: CD-084
title: Renames of code and databases wait for the database phase, which reshapes the tables that exist
class: decision
status: proposed
audience: platform
phases: []
sources: [CD-060, docs/vocabulary-stage/TRANSITION-PLAN.md]
date: 2026-12-22
decidedBy: U0CFRUV378D
grade: debt
mechanism: debt
origin: owner, 2026-12-22, in answers to Zoe (platform agent). At 16:32 ICT, asked whether research goes into the database in the schema stage or a table is built now: "Schema stage". At 17:55 ICT, asked whether to build every table now or reshape what exists and add new tables with their first reader: "Reshape". At 22:05 ICT, asked whether the renames of code and databases move: "Move into the database phase"
retireWhen: the database phase is finished and its renames are done
---

The owner's order for the foundations is the vocabulary, then the database schema, then the rest of the core infrastructure.

1. **The database does not change during the vocabulary stage.** He lifted this once, on 23 December 2026, for the platform agents' journal only, and gave the reason: "Yes because we r bootstrapping".
2. **In the vocabulary stage, renames are made in text only**: documents, prompts and skills.
3. **The other renames "Move into the database phase"**: platform code, stored values, the live platform database, the Org Brain UI repository and the agent bus. The log gives the reason: each table is then changed once. This overrules his answer earlier that day, "Rename everything now".
4. **An old command name is removed at once, and fails with a message naming the new one.** There is no period in which both work. This is the log's summary of his answer.
5. **The database phase reshapes the tables that exist.** A new table is added with its first reader.
6. **Research documents go into the database in the schema stage**, not into `main`: "Can we just put research in database? So the Git repo is not so cluttered, you know."
7. **The agent bus is changed only after his yes that names its database.** This is in the plan he approved.

The answers on the order of work, on command names and on research are in `research/foundation-2026-12/handoff/OWNER-INPUTS.md` on the branch `research/foundation-2026-12-record`, which is not on `main`.

Zoe's reading, not his words: the whole design is agreed on paper before any table is reshaped; and his reason for the journal's exception does not by itself allow a second one.

Work he allowed under this rule: designing the schema now, on paper only.

What this does not decide: the design of any table; what a dated record that uses an old word looks like afterwards; and the rest of the database phase's plan, which he has not approved.
