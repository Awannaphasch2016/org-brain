## 3. What to reuse, what to borrow, what to leave

You asked that this not be a list of tools to install. Each row says what is taken, in what form, and why.

| Source | Take as it stands | Borrow the idea only | Leave |
|---|---|---|---|
| **Karant** (yours) | Glossary entries: independence of verification, acceptance rule, refusal, enforcement grade, sponsor, gap, intake, key result and banked, answer key, canary, configuration, correction / corrective / preventive. Work graph rules: a dependency is confirmed by a person; priority is never stored. | The tripwire: a watched condition that starts a response with nobody online. | Its storage (GitHub issues as nodes): Org Brain's work is in databases. |
| **SS Automation** (yours) | Triagepipeline's three disciplines: rules decide, not a model; a baseline moves only after validation; "pending" is never the top severity. | Progressive evidence, to be compared with the three evidence grades. The eleven kernel primitives, as a checklist. | None |
| **Agent Kernel** (yours) | None | A general stopping rule with Jev as the fast judge. Waits for stored three-round grading runs. | None |
| **blackboard-mcp** (yours) | None | Shared notes kept per subject. | The code: one commit, no tests, and a "fact" there is a claim with a confidence its author gave itself. |
| **Org Brain** (yours) | The obligations table, whose database rule already refuses "the same party claims and discharges", with records that cannot be edited or deleted: the model for every new act table. The record of who acted for whom. The grader calibration harness. The Playground. The experiments ledger. The findings ledger. Decisions kept as database rows with a parity test. The sweep function. | None | Status columns that are overwritten with no act behind them: tolerated as transport state, never read as the truth about work. |
| **Infinitary** | None | Four stored states with readiness computed. A hand-back in five headings (intent, what changed, verified, risk, not done). Discovered work linked to where it was found. Revisions of a specification that are only ever added. | The component: a single-user SQLite store. Your fork is identical to upstream. |
| **Paperclip** | None | Atomic checkout of a task. A budget with a hard limit that pauses work. | The component: 319 migrations, work pushed to assignees, roles as labels with no authority, and any actor can mark a goal achieved, which is the failure this plan exists to stop. |
| **Windmill** | None | None | Everything: queue triggers are enterprise-only, the licence is AGPL, and it has no vocabulary of event kinds or rules, which is the part actually missing. |
| **Fortémi** | None | Vocabulary tables shaped like SKOS (broader, narrower, related terms). Text and vector search merged by rank. Provenance tables. | The component: a full application with its own PostgreSQL 18 and Redis, licensed "solely as a single-user workstation tool" until 2030. |
| **mcp-roles** | None | A loadout may only narrow what an identity is already allowed. | The tool: it switches sets of tool servers, which is not what "role" means here. |
| **The LLM wiki gist; Grokbot's Notion** | None | Compile pages from source rows and mark them stale when a source changes. A hand-off in six fields: input, output, responsible, completion, failure, retry. | A separate wiki store. |

**Was "install nothing" a reflex?** I asked the schema critic to test it, item by item, against what building in-house really costs. Its answer: still no installs, with two corrections to my own plan.

| I had planned to build | Better |
|---|---|
| A scheduler, so the sweep runs with nobody online | It is already there. A schedule runs every two minutes on the deployment with a monitor that raises an alarm if a run is missed (`agents/specification/agent/schedules/phase-watch.ts`, decision CD-062). The bus sweep becomes one more block in it. Neon's own scheduler runs only while the database is awake, so it would not do. |
| Functions inside the database that check each platform agent's key | Two database logins and a review rule on the repository do the same with less code, for a handful of identities. |

One cost the readers under-counted: the page where decisions reach you is real work that no reader sized. It extends the existing "Waiting on you" page.
