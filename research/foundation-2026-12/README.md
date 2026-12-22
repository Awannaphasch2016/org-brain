# Foundation research, December 2026

Dated research inputs for the foundation work on Org Brain: one vocabulary across Karant, SS Automation and Org Brain, then the database schema designed from it. These files are a record. They quote other glossaries word for word, so the vocabulary lint does not read this folder.

Nothing here is the source of truth for a word's meaning. That is `GLOSSARY.md`.

| Path | What it is |
|---|---|
| `handoff/OWNER-INPUTS.md` | The owner's decisions, in order, with the time each was given. Read this first. |
| `handoff/BRIEF-2-workgraph-roles-signals-knowledge.md` | The owner's research brief, word for word. |
| `handoff/STAGE-B-merge.md` | The merged vocabulary: ten backbone sentences, rulings where the builders met, the core set. |
| `handoff/STAGE-E-rulings.md` | Rulings after three critics read the vocabulary, the schema and the goal. |
| `notes/B1-work.md` to `notes/B4-knowledge.md` | The proposed entries (107, under 108 headings), each quoting its sources in Karant, SS Automation and Org Brain. |
| `notes/E1-critic-semantics.md` | The critic's findings on the vocabulary. |
| `notes/C-schema.md`, `notes/E2-critic-schema.md` | The schema design and its critic. For the schema stage. |
| `notes/W*.md`, `notes/R*.md`, `notes/C1` to `C3` | Readers' notes on the owner's projects and on outside projects. |
| `foundations-report.md`, `finalized-plan.md` | The foundations report and the finalized plan, as shown to the owner. |
| `vocabulary-stage/TRANSITION-PLAN.md` | The plan for the vocabulary stage, approved by the owner on 22 Dec 2026. |
| `vocabulary-stage/ENTRY-FORM.md` | The form of a dictionary entry and of a book. Draft until the owner accepts the sample (milestone 1). |
| `vocabulary-stage/INVENTORY.md` | How the inventory of every existing term is built and checked (milestone 0). |
| `vocabulary-stage/rulings-page.html` | Source of the page on which the owner rules on conflicts between words. |

## This branch is the record, and it is never merged

The owner decided on 22 Dec 2026 that this research goes into the database in the schema stage and stays out of `main` until then. Nothing is committed to this branch after this commit. `docs/vocabulary-stage/INVENTORY.md` on `main` names the branch and the full id of its last commit, and `scripts/count-inventory.mjs` fails when the branch is missing or its head is another commit. (A tag was the first choice; this session's access to GitHub does not let a tag be pushed.)

The working files of the vocabulary stage (the plan, the entry form, the inventory and its rows, the baseline, the source of the rulings page) are not here: they live in `docs/vocabulary-stage/` on `main`. `vocabulary-stage/` here holds only the two records of the cross-checks of milestone 0. From this commit on, the owner's words for the vocabulary stage are recorded in the plan on `main`; `handoff/OWNER-INPUTS.md` ends at 22 Dec 2026, 17:08 ICT.

