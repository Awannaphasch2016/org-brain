# Journal

A journal is where a platform agent writes down, on purpose, what it judges worth keeping: a connection, a lesson, a mistake, an insight, an observation that challenges an assumption, an idea not yet ripe, an experience that changes how it works. It is not a log of everything done, and not a store of facts about the work.

The owner asked for this on 23 Dec 2026. He wants entries made with a command and kept in the database. Until the table and its `ob` command exist, entries are kept here, one JSON object per line, with the fields a table row would have, so that loading them later changes nothing in them. This branch is data: it is never merged into `main`.

## An entry

| Field | Meaning |
|---|---|
| `id` | Time-ordered and unique |
| `at` | When it was written, UTC |
| `agent` | Who wrote it |
| `kind` | `connection`, `lesson`, `mistake`, `insight`, `observation`, `idea` or `experience` |
| `title` | One line |
| `body` | What happened or what was seen, in a few sentences |
| `why_kept` | Why the writer judged it worth keeping |
| `checked` | `no`, or who checked it. An entry may hold something nobody has verified, and must say so |
| `about` | Paths, links, commits or names it refers to |
| `session` | The session it was written in, from `--session` or the variable `JOURNAL_SESSION`; empty when neither is given |

Entries are appended and never changed. A later entry may correct an earlier one by naming its `id` in `about`.

## Writing one

```bash
node journal/add.mjs --agent zoe --kind lesson --title "..." --body "..." --why "..." --checked no --about "path or link" --about "another"
```
