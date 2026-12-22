## 11. How this was made, and its limits

**How.** Seventeen sub-agents worked across five stages (nine readers, four builders, one schema designer, three critics), each writing a note with file and line references, and I read the key sections of every note and checked the claims the plan rests on against the sources myself.

| Stage | Who | Output |
|---|---|---|
| A | Nine readers, one source each | `notes/W1` to `W9` |
| B | Four vocabulary builders, then my merge | `notes/B1` to `B4`; `handoff/STAGE-B-merge.md` |
| C | One schema designer | `notes/C-schema.md` |
| D | My draft of the goal | `handoff/STAGE-D-goal.md` |
| E | Three critics (vocabulary, schema, goal), then my rulings | `notes/E1` to `E3`; `handoff/STAGE-E-rulings.md` |

All of it is in `/home/user/org-brain-decisions/foundation/` on the machine this session runs on. **That folder is not in any repository.** It survives this session being resumed, but not a new session, unless you ask me to put it somewhere durable.

**This page replaces** the master plan (version 2) and the foundation plan (version 3). The foundations research report (version 2) stays as the reasoning behind sections 4 and 5.

**Limits.**

- Nothing here was built, and no database was queried or changed in this round. Every statement about live data (queue counts, key custody, which logins can do what) comes from the code and schema files or from earlier readings, not from a fresh look.
- The outside projects were read from their repositories, not run. Their licences and feature limits are as their own files state them on the day they were cloned.
- The vocabulary critic opened about seventy Karant entries and five SS Automation entries. "Not your word" was tested only against the two glossaries and your second brief. A term of yours that lives elsewhere may have been missed.
- The schema designer and the schema critic read the schema files, not the live databases. A column added by hand in production would not be seen.
- The sizes and dates are estimates from the stage table. No pace has been measured for this kind of work.
- With 20 to 40 units of work in the experiment, only large effects are visible.
- One earlier claim of mine was wrong and is corrected here: I said bus events are purged after 30 days. A recorded decision (CD-055) had already stopped the purge; the function is still in the schema file, unused, and two comments there are out of date.
