# What our own projects already keep for later

Read on 22 Dec 2026 (UTC): Org Brain at `origin/main` `dae05b0`, plus the local branches `zoe/vocab-m1` and `journal/zoe`; SS Automation at `2850b3d` (12 Feb 2026); Karant at `1738a6a` (27 Sep 2026). No database was opened, so nothing here says how many rows a table holds. Counts are of files and lines in git. Paths without a project are in Org Brain.

Three marks are used: **[source]** is what a file says or does, **[conclusion]** is mine, **[hypothesis]** is a guess. Table cells are [source] unless marked.

**The answer in short**

- We already have at least seven names for something written down because someone judged it worth keeping: finding, lesson, agent profile, gap, mistake, meditation, journal entry. [conclusion]
- In Org Brain, every deliberate store except the journal started today asks for something settled: a finding needs a disposition, a lesson needs a finding, a decision needs the owner, a hypothesis needs a refuted-if line. **No table in the platform's database is made for an unfinished thought.** [conclusion]
- Writing was never the hard part. Reading again was. SS Automation prescribed a weekly review of its journal and shows no trace of one. Karant made writing cheap (one line, and a hook that asks) and got 570 gap entries, of which 116 are cited one by one elsewhere. [conclusion]

## Every place we keep something for later

Kinds: **E** what happened (episodic), **S** what is true or decided (semantic), **P** how to do something (procedural), **A** about one person or one AI agent (autobiographical), **D** written on purpose because judged significant (deliberate). D is added to another kind when both hold.

### Org Brain

| # | Where | What one item holds, with a real example | Who writes it, and when | Can it be changed? | Who reads it again, and how it reaches an AI agent | Kind |
|---|---|---|---|---|---|---|
| 1 | Platform database: records of activity (`run_events`, `runs`, `step_runs`, `run_messages`, `model_calls` and others; listed one by one below) | One event, run, message or paid call. Example: a `run_events` row with stage, outcome, tokens and error message | The platform's code, on every run | `run_events` is only added to, by convention in code (`lib/obs.mjs`); `step_runs` and `run_messages` are updated in place | `scripts/run-story.mjs` builds one timeline; the skill `.claude/skills/investigate-run/SKILL.md` tells a platform agent to run it. On demand only | E |
| 2 | Platform database: records of authority (`acted_for_records`, `authority_records`, `audit_events`) | Who acted, for whom, on what right, with what outcome | The platform's code and every `ob` write | The first two refuse change by trigger; `audit_events` has no trigger | The Decisions page (`lib/web-decisions.mjs`), the Report page, the approval plan | E |
| 3 | `workflow_findings`, `workflow_finding_events` | What went wrong, where it was found, where it should have been caught, then each disposition. Example: F-031, cited by lesson L-103 (a workflow tool body reached `node:crypto`) | A platform agent, with `ob findings record` and `mark` (CD-061) | No. A new state is a new event | `ob findings list`; the Closure Agent is given its project's findings by `load_closure_workspace` | E, D |
| 4 | `workflow_finding_proposals` | The same fields without an F-number | The Closure Agent only (`proposed_by in ('closure')`), with its tool `propose_finding` (CD-063) | No | `ob findings proposals`; it becomes a finding when a platform agent or the owner records it | E, D |
| 5 | `decisions`, `decision_versions`, and the 79 files `knowledge/decisions/CD-*.md` | One dated owner decision, verbatim, with grade, mechanism and retire-when. Example: CD-060, "The database is the record; the repository keeps no copy of what a database holds, except test input" | A platform agent, with `ob decisions add`, `revise`, `supersede`; a hook refuses hand edits (CD-071) | A new version is added; old ones stay | Pushed to a step run at its start, and the version given is recorded (`step_run_decisions`). Other phase agents read packaged files. A platform agent must open the file itself (step 4 of CD-071 is not built) | S, D |
| 6 | `knowledge/lessons/` (20 lessons: L-001 to L-007, L-101 to L-113) | Advice in a few sentences, citing findings. Example: L-103, "A workflow tool body imports only modules that import nothing" | A platform agent proposes it in a pull request; the owner approves by merging. The Closure Agent can propose lines in its report (CD-014) | Yes, through a pull request | Delivery lessons are packaged into the sandbox index and the skill `load-knowledge` tells the phase agent to read them. Platform lessons are never packaged: a platform agent finds them only by searching | S, D |
| 7 | `knowledge/standards/`, `engineering/` (ENG-001 to ENG-010), `defaults/`, `guidelines/`, `design-systems/` | A rule or a usual answer. Example: ENG-001 | A platform agent in a pull request; the owner merges | Yes; a superseded entry names its successor | As for lessons. Standards about delivery are packaged; `engineering/` is for platform agents | S |
| 8 | `knowledge/sources/` | A frozen reference document with `provenance.json` | A person or platform agent, once | Meant to be immutable | Only when a guideline is ambiguous (`load-knowledge`, step 6) | S |
| 9 | `harness/instructions/`, `harness/skills/`, `harness/subagents/`, `agents/*/agent/core.md`, `knowledge/skills/`, `.claude/skills/` | How to do one kind of work. Example: `harness/skills/draft-tor/SKILL.md` | A platform agent in a pull request | Yes | Instructions are in the prompt on every run; a skill is loaded when the task needs it | P |
| 10 | `GLOSSARY.md` (57 entries) and `lib/vocabulary.mjs` (29 sets of values) | What a word means, words to avoid, where it is in code | A platform agent, settled with the owner | Yes | `CLAUDE.md` tells every session to read it before naming anything; `pnpm check` lints against it | S |
| 11 | `CLAUDE.md`, `AGENTS.md` | Standing rules for coding sessions | A platform agent in a pull request | Yes | Loaded unasked at the start of a session in the repository | S, P |
| 12 | Experiments database: `experiments`, `experiment_findings` and seven more tables (`experiments/schema.sql`) | An experiment, its arms, results, and findings of kind observation, conclusion, limitation or follow-up. Example: `uiux-model-test-2026-12` | A platform agent, with `ob experiments record`, `runs`, `invalidate`, `reinstate`; `ob prompts record` | Added to by command. Runs, validity verdicts and grader prompts refuse change by trigger; the others do not | By SQL views such as `usable_experiment_comparison`. Nothing puts a result in front of an AI agent unasked | E, S |
| 13 | Experiments database: `hypotheses` with its evidence and scope events | A claim, its scope, its prediction and the result that would refute it | A platform agent, with `ob hypotheses new`, `link`, `rescope`, before any run | Scope changes and evidence are new rows; status is computed | `ob hypotheses list`, `show` | S, D |
| 14 | Agent bus: `work_items.progress` | Dated notes `{at, session, note}`. Example from the guide: "pressed Approve on the Build card" | The platform agent holding the item, with `agentctl progress`, before and after each outside action | Notes are appended to a JSON list; nothing in the database prevents an overwrite | Printed by `agentctl claim` and `mine`, and carried to the next session in a handoff | E |
| 15 | Agent bus: `events`, `requests`, `workflow_runs`, `workflow_steps`, `agent_identity_events` | Messages, letters, steps passed, and tool gaps (a blocked read of an old transcript, with what was sought: CD-069) | GitHub, platform agents, hooks, the bus itself | Kept for good since CD-055 | Delivered as work items; not searched later as far as the code shows | E |
| 16 | Agent bus: `handoffs` | Task, context, decisions, outstanding work, and the successor's restatement (`understood`) | The leaving session, once per handoff | A new one cancels the old one | Read by the one session that takes over | E, A, D |
| 17 | `docs/agent-bus/profiles/<name>.md` | One platform agent's lasting record: how the owner likes it to work, approaches that worked, lessons, track record, open threads. Example (Mei): "Keep sources durable. The first video's sources lived only in a session's temporary folder and were lost with it." | The platform agent itself, when put to rest | Yes, in a pull request | **The start-up message tells the session to read it before other work** (`sessionContext` in `scripts/agentctl.mjs`). Only one exists, last changed on 15 Dec | A, D |
| 18 | `journal/zoe.jsonl` on branch `journal/zoe` | Kind, title, body, why kept, checked by whom, about, session. Example: "A slot in a brief that must be filled produces a finding every time" | One platform agent, with `node journal/add.mjs`; started today; 17 entries when I read it (5 observations, 3 lessons, 3 mistakes, 2 connections, 2 insights, 1 idea, 1 experience) | Append only by rule, not enforced | **Nobody yet.** Nothing loads it, and the branch is never merged | D (E, S, A) |
| 19 | `docs/vocabulary-stage/TRANSITION-PLAN.md` on branch `zoe/vocab-m1` | A plan, corrections, and about 50 dated entries of the owner's words with the platform agent's reading of them. Example: "22 Dec 2026, about 18:23 ICT. A book opens with its contents." | One platform agent, after each exchange | Yes, by commit; earlier lines are corrected in place or by a later entry | Platform agents on this stage, by opening it; 72 kB | E, S, D |
| 20 | Research branches `research/foundation-2026-12-record` and `research/reasoning-to-decision-2026-12` | Reading notes, briefs, syntheses, `OWNER-INPUTS.md` | Platform agents, during research | The first is fixed by its commit id; the second still grows | By link only | E, S |
| 21 | `evals/*/results/` | Results and a written reading. Example: `evals/grader-calibration/results/2026-12-20-findings.md`, "The graders fail good work" | A platform agent after a run | Yes; new result data files here are now refused by `scripts/check-database-copies.mjs`, which lists the old ones as exceptions | By link only | E, S |
| 22 | `projects/<id>/`: `open-items.md`, elicitation logs, `project.yaml`, phase documents | One question with who answered and when. Example: OI-005, runtime Node 24, default accepted | Phase agents; only a person resolves an item | Yes, through the phase's pull request | Read by the next phase agent as an input; the gate checks the register | E, S |
| 23 | GitHub: pull request notes from phase agents (`notesRecorder`), signed gate decisions, one decision log issue per project (`lib/decision-log.mjs`), issue threads between platform agents | Example: issue 738, the three gap lists | The platform and platform agents | Comments can be edited | By link, or when a tool reads that pull request | E, S |
| 24 | `knowledge_sources` and the tool `knowledge` | The address of an organization's Drive folder; the documents stay outside | An organization admin connects it | The documents change outside our control; the revision read is logged | **On demand:** a phase agent calls `search` and `read` (`lib/tools/knowledge.ts`). Each read writes a `knowledge_retrievals` row, which no code I found reads | S |
| 25 | `developer_reports` database (`docs/reporting-standard/sql/developer_reports.sql`) | Every published revision of a report, and the one the owner acknowledged | A platform agent | Refused by trigger | The next report starts from its cursor. The standard says no project uses it yet | E |

### SS Automation

| # | Where | What one item holds, with a real example | Who writes it, and when | Can it be changed? | Who reads it again | Kind |
|---|---|---|---|---|---|---|
| 26 | `.claude/journals/` | A decision or process note from a template. Example: "Chose gspread + Python over Apps Script for Sheets automation" | The AI agent, on `/journal` | Yes, "Journals are living documents until graduated" | See the section on the earlier journal | S, D |
| 27 | `.claude/observations/` | Meant for what happened without interpretation | The AI agent, on `/observe` | Meant to be immutable | **Zero entries.** Only the README exists | E |
| 28 | `.claude/reflections/` | What was done, why, and what pattern shows. The one entry: a debugging session of 4 Jan 2026, 38 kB | The AI agent; `/reflect` itself names no place to save | Yes | No reader found | E, A, D |
| 29 | `.claude/bug-hunts/` (19) | Symptom, hypotheses, evidence, cause, confidence. Example: "Generated Google Sheet title is 'Untitled spreadsheet'" | The AI agent, on `/bug-hunt` | Yes | Input for `/abstract` | E |
| 30 | `.claude/abstractions/` (11) | A pattern drawn from several cases. Example: "Missing Deployment Flags", from 4 instances | The AI agent, on `/abstract` | Yes | Meant to feed skills and principles | S, D |
| 31 | `.claude/evolution/` (31) | Drift between the rules and practice, with proposals | The AI agent, on `/evolve` | Yes | Led to changes in rules and decision records | E, S |
| 32 | `.claude/kernel/` (8 files: schema, axioms, principles, glossary, frames, aspects, executors, abstraction levels), `.claude/principles/` | A principle and what it derives from. Example: P35, turn an abstract principle into checks for the domain | Changed through `/evolve` and by hand | Yes | A hook on every prompt points to the kernel's tools; `principles/index.md` routes by task | S, P |
| 33 | `.claude/commands/` (68), `.claude/skills/`, `.claude/patterns/`, `.claude/checklists/`, `.claude/CLAUDE.md` | How to do something | By hand | Yes | `CLAUDE.md` always; commands and skills when called | P |
| 34 | `docs/adr/` (12 records) | One architecture decision. Example: ADR-011, eleven primitives | The AI agent with the owner | Immutable by rule | By link | S, D |
| 35 | `.claude/explorations/`, `what-if/`, `research/`, `analyses/`, `reports/`, `validations/`, `specifications/` | A dated study, one file each | The AI agent, by command | Yes | By link. (I listed the last two and did not open them) | E, S |

### Karant

| # | Where | What one item holds, with a real example | Who writes it, and when | Can it be changed? | Who reads it again | Kind |
|---|---|---|---|---|---|---|
| 36 | `docs/record/gaps.jsonl` (570 lines, 31 Aug to 20 Sep 2026) | A noticed absence: id, time, `judged` or `derived`, text, source. Example: the missing piece for reading another session's transcript is a reader that extracts tools used and friction | `scripts/gap.mjs`, one line. A hook asks at the end of a turn, at a helper's hand-back and before the context is compacted (`scripts/hooks/gap-checkpoint.mjs`) | No. A closure is a new line naming the old id | The ordering step of `/work-graph` reads all of it. 116 ids are cited one by one elsewhere in git, and 141 are named by another line of the list | E, D |
| 37 | Shared record: `record_events` in Postgres (`scripts/ops-log/0003_record_events.sql`), written by `scripts/record.mjs` and `scripts/mistake.mjs` | Rulings, mistakes with a class, verdicts. Example: `mistake:asserted-unchecked`, "stated something as fact when the check for it was available and not run". The index counts 4 rulings, 26 mistakes, 21 verdicts on 24 Sep | Any AI agent or machine, through one command | No; sequence number and author are stamped by the store | **A digest of the newest three of each kind is generated into `AGENTS.md`,** so every session sees it; the rest by command | E, S, D |
| 38 | `docs/record/lessons.md` (32 entries) | The dated story behind a rule. Example: "Cast is a promise" | The AI agent, when a rule is made | Append only by rule | The short rule in `AGENTS.md` links to its story | E, S, D |
| 39 | `docs/record/meditations.jsonl` (10 entries, 6 to 8 Sep, and a charter line) | A first-person note, "appended only when a moment is worth reflecting on (selective, not a log)". Example: "A note that says done is not the same as a door that opens." | The AI agent, about every two hours if anything deserved it | Append only by rule | A published page renders it. I found no AI agent told to read it | A, D |
| 40 | `docs/record/conclusions.jsonl` (11) | What is now believed, with what it stands on. Example: cn-06, on which rented tools passed | By hand | Superseded by a later line | `scripts/book.mjs` renders it; `facts dirty` flags a conclusion whose support was superseded | S, D |
| 41 | `docs/record/bending-semantic-space.md`, `analogy-register.md` | Eleven numbered findings about words and meaning; every source of analogy in use, and where it stops fitting | The AI agent | Append only, or by the skill `semantic-alignment` | The skill reads the register at its evaluating station | S, D |
| 42 | `docs/record/harness-tips.md` (15 tips) | A technique with the session that showed it. Example: "Ask for the verdict, not the agreement" | The skill `harness-tips`, reading sessions | Appended | The same skill compares a person's habits with it | P, D |
| 43 | Other ledgers in `docs/record/` (`agent-runs.jsonl` with 785 lines, `events`, `poke-ledger`, `capability-trials`, `precondition-failures` and others) | One run, message, trial or failure | Hooks and scripts | Append only by rule | Scripts that render or check them | E |
| 44 | Dated studies in `docs/record/*.md` | One subject on one date. Example: `scouting-memory-2026-0917.md`, a study of memory systems | The AI agent | Yes | `AGENTS.md` carries a generated index of all of them | E, S |
| 45 | `docs/adr/` (8) | One decision. Example: 0003, the work graph runs in phases | The AI agent with the owner | A new record supersedes | By link | S, D |
| 46 | `CONTEXT.md` | A word: definition, provenance, where we depart, realization, avoid. Example: **Reconstruction**, "re-derived each session from an artifact plus a procedure for reading it, never retrieved from a store" | The skill `semantic-alignment`, ratified by the owner | Amended, "never silently rewritten" | When a term is used or challenged | S |
| 47 | `preferences/` | One durable taste, with dated evidence. Example: `timezone.md` | The skill `preference`, when a person states one | Yes | The skill reads the index and loads the matching file | A (of a person) |
| 48 | `AGENTS.md` (113 kB; `CLAUDE.md` links to it), `.claude/skills/`, `docs/agents/` | Rules and procedures | By hand and by generator | Yes | Every session, or when called | S, P |
| 49 | The learning record format, `.claude/skills/teach/LEARNING-RECORD-FORMAT.md` | What a learner now understands, in 1 to 3 sentences. It says of itself: "Learning records are not a journal" | The skill `teach` | Marked superseded, not deleted | Later teaching sessions. **No record exists in the repository** | A, D |
| 50 | S3 store `karant-mind` (`scripts/mind.mjs`) | Copies of rulings, mistakes, audits, lessons, "what the agent-system knows about ITSELF" | `mind.mjs sync` | Append only by design | Not checked: I called no service | S |

### This environment

| # | Where | What one item holds | Who writes it, and when | Can it be changed? | Who reads it again | Kind |
|---|---|---|---|---|---|---|
| 51 | Claude Code's memory notes (mechanism only; no note was read) | One fact per note, a description line, one type of four: user, feedback, project, reference | The main session, when it judges a fact worth saving; a helper session may only read | Yes | An index of names and descriptions is put in front of the session at its start; a tool opens a note by path. A folder per repository | S, A, D |
| 52 | Claude-Mem 17.6.0 (`cloud-env/updates/0001-claude-mem.sh`) | Observations its background process writes from the session | Its hooks and an observing model, unasked | See the report on that system | Its hooks at the next start, and a search tool. Kept per machine in `~/.claude-mem`: "A replaced cloud machine starts with none." **It is not installed on this machine now:** the folder, the launcher and the plugin are absent | E |
| 53 | Session transcripts (`~/.claude/projects`, and the cloud session's own) | Everything said and done | The harness | No | Blocked for platform agents by `scripts/history-guard.mjs` (CD-069); each attempt is logged as a missing tool | E |
| 54 | Published pages with stored answers (for example the synthesis page with the owner's eight answers) | A page and what the owner chose on it | A platform agent and the owner | Yes | Read once, then copied into row 19 | S |

**54 places.** Rows 1 and 2 stand for many tables. Twenty-three places are written on purpose (D): rows 3 to 6, 13, 16 to 19, 26, 28, 30, 34, 36 to 42, 45, 49 and 51. Of these, row 49 is a format with no record yet, and rows 17 and 28 hold one item each.

### The 62 tables of the platform database

"What happened" and the rest are my classification [conclusion]. "Trigger" means the database itself refuses UPDATE and DELETE.

| Table | Kind | Note |
|---|---|---|
| `run_events` | what happened | added to only, by code; no trigger |
| `runs` | what happened | identity fixed by trigger; status changes |
| `step_runs`, `design_runs` | what happened | updated in place; copied into `runs` with the same id |
| `run_messages` | what happened | messages can be edited in place |
| `agent_sessions` | what happened | which session serves a project's step |
| `step_questions` | what happened | question, answer, who and when |
| `gate_cards` | what happened | state changes in place |
| `audit_events` | what happened | includes `gate.decision` |
| `acted_for_records` | what happened | trigger |
| `authority_records` | what happened | trigger; the history of who held which right |
| `obligation_events` | what happened | trigger |
| `workflow_findings` | what happened | trigger; the one table for something noticed |
| `workflow_finding_events` | what happened | trigger; also holds the current state |
| `workflow_finding_proposals` | what happened | trigger; waits for a person or platform agent |
| `workflow_finding_projects` | neither | a link between two records; trigger |
| `knowledge_retrievals` | what happened | written, no reader found |
| `step_run_decisions` | what happened | trigger; what a run was told |
| `model_calls`, `model_test_events` | what happened | cost |
| `spend_reservations` | what happened | trigger |
| `vercel_usage_readings`, `report_goal_readings` | what happened | readings over time |
| `grader_calibrations`, `calibration_verdicts` | what happened | trigger; a verdict is also a claim about an item |
| `evidence_judgments` | what is decided | the newest counts; added to only, by code |
| `delegation_pauses`, `delegation_pause_resumes` | what is decided | trigger; each carries a reason or a person |
| `retirements` | what is decided | trigger; needs a reason |
| `decisions`, `decision_versions` | what is decided | trigger |
| `goals`, `goal_evidence` | what is decided | what would show a goal is met |
| `obligations` | what is decided | what is owed, by whom; changes only through its events |
| `model_prices` | what is true | trigger; the newest row is the price |
| `calibration_items` | what is true | trigger |
| `phase_approvers`, `phase_rules`, `phase_settings`, `approval_policies` | what is decided | who may approve; some rows are deleted and rewritten |
| `agent_grants` | what is decided | what a delegate agent may do |
| `role_definitions`, `role_assignments`, `organization_settings` | what is decided | current state only |
| `users`, `external_identities`, `organizations`, `memberships`, `projects`, `agents` | what is true | current state only |
| `knowledge_sources` | what is true | an address, not the knowledge |
| `project_setups` | neither | a form being filled in |
| `invitations`, `slack_installations`, `channel_connections`, `integration_connections`, `agent_keys`, `account_keys` | neither | access and connections |
| `document_pdfs` | neither | a file served at a link |
| `model_test_budgets`, `spend_periods` | neither | running totals |
| `schema_migrations` | neither | which migrations ran |

**No table holds a way of doing something.** Skills and instructions are files, on purpose or by history. [conclusion]

### `ob` commands that write

| Command | Writes |
|---|---|
| `decisions import`, `add`, `revise`, `supersede` | a version of a decision; the last three also write its file |
| `findings record`, `mark`, `link` | a finding, a new state, a project link |
| `hypotheses new`, `link`, `rescope` | a hypothesis, evidence for or against it, a new scope |
| `experiments record`, `runs`, `invalidate`, `reinstate` | an experiment, its runs, a validity verdict |
| `prompts record` | the exact text a grader was given |
| `prices add`, `retire model_price` | a price, its retirement |

Every write needs an account key and also leaves a row in `acted_for_records` (`docs/commands.md`).

### Is anything fetched on demand?

Yes, in three ways: a skill is loaded when the task calls for it; the `knowledge` tool searches an organization's Drive; and files in `/workspace/knowledge` are opened by a phase agent from an index. There is no search over findings, decisions, lessons or journal entries together. [conclusion]

One measurement bears on this. On 46 tasks run three times each, plain listing, word search and reading solved 87% of tasks in all three runs, against 60.9% with a ranked keyword search tool; a needed record was never opened in 2.2% of runs with either (`evals/knowledge/results/2026-12-20-baseline.md`, `-baseline-B.md`). About 100 short, titled files did not need a search engine. Whether that holds for hundreds of loosely written entries is unmeasured.

## Where the same thing is kept twice

Worst first. "Divided" means no source is named and nothing keeps the copies equal.

1. **The owner's rulings of 22 and 23 December. Divided, and the worst case.** The same ruling can be in the plan (`docs/vocabulary-stage/TRANSITION-PLAN.md`, branch `zoe/vocab-m1`), in `research/foundation-2026-12/handoff/OWNER-INPUTS.md` (another branch), in the stored answers of a published page, in issue threads 733 and 738, and in journal entries. **None is a decision record: no file in `knowledge/decisions/` on `main` is dated 22 or 23 December, and the last is CD-079.** So the store that is versioned, pushed to runs and guarded by a hook is the one that lacks them. Claude Code's memory notes can hold rulings too; I did not read them.
2. **One gate decision, written in up to six places.** A signed comment on GitHub (`lib/gate-decision.mjs`), `audit_events` as `gate.decision`, `acted_for_records`, `gate_cards.decision`, the project's decision log issue (`lib/decision-log.mjs`), and `run_events`. One piece of code writes most of them, and refuses the decision if the audit row fails (`lib/gate-decision-audit.mjs`), so this is controlled. Readers still differ: the Decisions page reads `audit_events`, the trace reads `acted_for_records`.
3. **Lessons, in five places in Org Brain.** `knowledge/lessons/`, the "Lessons" part of an agent profile, "Lessons learned" in a closure report, findings files under `evals/`, and journal entries of kind `lesson`. Only the first cites findings by a checked id.
4. **Two platform findings systems with one word.** `workflow_findings` in the platform database and `experiment_findings` in the experiments database. They are different things under the same name, and a third set of written findings sits in `evals/grader-calibration/results/2026-12-20-findings.md`.
5. **Experiment results in git and in a database.** CD-060 and L-113 forbid the copy; ten older files are listed as exceptions in `scripts/check-database-copies.mjs`.
6. **Decisions as files and as rows.** Deliberate: CD-071 proves them equal byte for byte with `tests/decisions.test.mjs`. This is the model of a safe copy. The files are to be generated or removed later.
7. **Runs.** `step_runs` and `design_runs` are copied into `runs` with the same id; `run_events` is also written to the log. Deliberate and temporary.
8. **Open questions.** `projects/<id>/open-items.md` is mirrored into `obligations` when a gate reads it. In between they can differ.
9. **The names `agents` and `agent_sessions` exist in two databases with different meanings.** In the platform database, `agents` are delegate agents and `agent_sessions` are phase agents' sessions. On the agent bus both are about platform agents.
10. **The meaning of words.** `GLOSSARY.md`, Karant's `CONTEXT.md` and SS Automation's `.claude/kernel/glossary.yaml`. The vocabulary stage exists to settle this. `lib/vocabulary.mjs` and the database check lists are kept equal by a test.
11. **Karant's lessons and mistakes.** `docs/record/lessons.md`, the shared record, the digest in `AGENTS.md`, and the S3 copy. `scripts/mistake.mjs` says the file was the weaker store but the file stays.
12. **SS Automation's two graduated journal entries** remain beside ADR-011 and ADR-012 with the same options and the same decision, though its own rule was to archive or delete them.
13. **The journal and the plan, on the journal's first evening.** At least five of the 17 entries tell something the plan already records: the wrong claim about `lib/gate-*.mjs`, the small gate as an obligation with a judgment, the measure of use against coverage, the prompted findings, and the two meanings of "compile". What the entry adds each time is `why_kept`. [conclusion]

## What a journal would duplicate, and what nothing holds today

**It would duplicate** findings when an entry is about a workflow going wrong; lessons when an entry is already advice; decision records when an entry records a ruling; the agent profile when an entry says how one AI agent should work; and the plan when an entry tells what happened today. [conclusion]

| The owner's example | Where it would be written today | What is lost there |
|---|---|---|
| An interesting connection between two concepts | **Nowhere on `main`.** Today: a journal entry of kind `connection`, a paragraph in a synthesis, or a chat. In Karant: `analogy-register.md` or a gap line | Nothing in the database links two ideas. A glossary entry can, but only for settled words |
| A lesson from a mistake | A finding, then `knowledge/lessons/` if it concerns the workflow. A profile's "Lessons" if it concerns one platform agent. In Karant: `mistake.mjs`, with a class | A finding's kinds are open question, platform bug, process gap and decision. An error of judgment by a platform agent fits none of them |
| An architectural insight | A decision record, once the owner decides. Before that, a pull request text or a research branch | The insight without a decision has no home, and the reason dies with the session |
| An observation that challenges an assumption | `experiment_findings` with stance `contradicts`, if an experiment and a hypothesis exist. A finding if a run showed it | Both need a frame first. An assumption nobody wrote down as a hypothesis cannot be contradicted anywhere |
| An idea not developed enough to act on | A GitHub issue, which asks to be done, or "raised, not ruled" in the plan. In Karant: a gap line | **The clearest hole.** Every other store in Org Brain asks for a status, a disposition or an owner |
| An experience that changes how the AI agent works | The agent profile, written when the platform agent is put to rest. A memory note, if it concerns the owner's wishes | Only one profile exists, so in practice it is lost, or waits for an ending that may not come |

**Three things nothing holds today** [conclusion]:

- *Why it seemed worth keeping.* No table has a field for it. The journal's `why_kept` is the only one, and it is what separates an entry from a log line.
- *How far to trust it.* The journal's `checked` field allows "no". Elsewhere a record is presumed true once it is in.
- *One AI agent's thinking over time, across subjects.* Findings and decisions are arranged by subject; the profile is a summary that gets rewritten.

## The earlier journal in SS Automation

The owner remembers it under the name "Bloxy AI". That name appears nowhere in the three repositories except where the plan quotes him; he confirmed on 22 December that `/journal` is the tool he meant (row 19).

**How it worked** (`.claude/commands/journal.md`, `.claude/journals/README.md`). `/journal "title"` guessed one of four categories from keywords: `architecture`, `error`, `pattern`, `meta`. It wrote `.claude/journals/<category>/<date>-<title>.md` from a long template for that category, and added a line to the README's list. Every Friday the entries were to be read and tagged `#to-adr`, `#to-skill` or `#to-claude-md`, then moved up to a decision record, a skill or a rule. Unpromoted entries were to be archived after 90 days.

**What an entry held.** Front matter (title, category, date, status, related decision records, tags) and headed sections; for `architecture`: context, options with pros and cons, decision, consequences, next steps. The five entries are 2.5 to 11.7 kB long.

**How many.** Five: four `architecture`, one `meta`, dated 24 Dec 2025 to 21 Jan 2026. None under `error` or `pattern`, although 19 bug hunts and 11 abstractions were written. All five entered this repository in one commit (`c88b05e`, 22 Jan 2026). None was added in the last three weeks of the history, to 12 Feb.

**Was any read again and used?**

| Entry | Sign of use |
|---|---|
| gspread over Apps Script (9 Jan) | **Yes, as a cited reason.** Named in `requirements.txt`, `meta_to_sheets.py`, `README.md`, `SETUP_SUMMARY.md` and the skill `google-sheets` |
| Eleven primitives (20 Jan); semantic inheritance (21 Jan) | Marked "Graduated" to ADR-011 and ADR-012. But no decision record mentions the journal, and the `meta` entry says such entries "were created retroactively" |
| `/evolve` should journal first (21 Jan) | **Yes.** It is in `.claude/commands/evolve.md` and the evolution report of the same day. Its own success test (the decision record cites the entry) is met by none |
| Connascence (24 Dec) | None found. Status still "exploring" |

No entry carries a graduation tag, and I found no trace of a weekly review.

**What to keep** [conclusion]
- One command, called in the moment, that asks only for a title and takes the rest.
- The stated ways up: decision, skill or rule. They show what an entry can become, and an entry can stay as it is.
- Citing an entry from the code or skill it explains. That is the only kind of reuse that shows up in the files.
- The split in its design between what happened (`/observe`), why I did it (`/reflect`) and what I keep (`/journal`).

**What did not work** [conclusion]
- *The template was too heavy.* It promised 2 to 5 minutes and asked for options, consequences and action items. That is the shape of a finished decision, so finished decisions are what it got.
- *The categories were subjects, not acts of noticing.* A connection or an unripe idea had no place, and a low keyword score stopped the write altogether.
- *Reading depended on a habit.* Nothing prompted the Friday review and nothing showed entries to a later session.
- *Entries could be edited freely,* so one cannot tell what was thought at the time.
- *Three commands for neighbouring acts:* observations 0, reflections 1, journal entries 5.

Karant shows the opposite choice. One line, one script, a hook that asks and stays silent when nothing moved: 570 entries in three weeks. The price is on the reading side: 116 of them are cited one by one elsewhere, and its own sweep had to look for entries that were closed and still listed as open (`docs/record/false-open-sweep-2026-0906.md`).

## If a journal table were added to Org Brain

A description of fit, not a design.

**The table it most resembles is `workflow_findings`** (migration 052). Both hold something an AI agent noticed, in a title and a free text, written once.

| Rule | How `workflow_findings` has it | Fit for a journal |
|---|---|---|
| Append only | UPDATE, DELETE and TRUNCATE refused by trigger | Same. A correction is a new entry that names the old one |
| Later states | A second table of events; the newest counts | Needed only if entries are promoted. A journal entry has no disposition, and one should not be asked for |
| Who may write | Only `ob`, over the limited login, for a person holding `platform.record_finding`, a permission of the platform owner | The writer is a platform agent, by its account key. **Phase agents cannot use `ob`:** the Closure Agent needed its own tool and its own table (`workflow_finding_proposals`) |
| Record of the act | One `acted_for_records` row per write | It would double the rows for a store meant to be cheap to write. Worth a decision |
| Organization | **None.** Neither findings nor `decisions` carry `org_id`; findings name a project in a separate table | The schema's opening rule is that every row an organization owns carries `org_id`. A platform agent's journal belongs to the platform; a phase agent's entry about a client project belongs to that client. These two cannot share a table without the column |
| Trust | A finding is presumed true | An entry may be unverified and must say so |

`calibration_verdicts` is closer in one respect: it names the rater, its kind and its model, and whether a person confirmed it.

**The command it most resembles is `ob findings record` in what it does and `ob hypotheses new` in how it is called.** The first takes a JSON file, too slow for a passing thought; the second takes everything as options on one line, as `journal/add.mjs` does today. Like every `ob` command, it would need an account key.

**The first reader would be the same platform agent, in its next session.** The path exists: `sessionContext` in `scripts/agentctl.mjs` already tells a starting session to read its agent profile before other work. The profile is a summary written once at the end; the journal would be the material it is written from. A second reader, further off, is whoever writes lessons: today a lesson can only cite a finding.

**Two of the owner's rulings hold the table back,** as the plan itself notes (row 19): no database change in the vocabulary stage, and a new table is built with its first reader.

**A defect to fix in today's file version before others use it:** `journal/add.mjs` fills `session` with one fixed session address when `--session` is not given. An entry by another platform agent would name the wrong session, and entries are never changed.

## What I am least sure of

- **How much is really in the databases.** I opened none. A table that looks alive in code may be empty, and the experiments and findings counts are unknown to me.
- **Who reads what.** "No reader found" means a search of the code found none (`knowledge_retrievals`, the bus's tool gaps, Karant's meditations). A person may read them by SQL or on a page.
- **Whether SS Automation's entries were read without leaving a trace.** An AI agent can open a file and never cite it. The absence of review is an inference from missing tags and links.
- **The count of places.** I grouped tables and folders that share a writer and a reader. Another person could fairly make it 45 or 80.
- **The kinds.** Many places hold two. Calling `obligations` "decided" and `calibration_verdicts` "what happened" could be argued the other way.
- **Claude-Mem.** It is absent from this machine today; I cannot say whether it ran here before or runs on the other platform agents' machines.
- **Karant's shared record and S3 store.** I read their code and a dated digest, not their contents.
- **Outside these three repositories.** `blackboard-mcp` and `agent-kernel-mcp` (the second carries copies of the SS Automation commands) and `org-brain-ui` were not inventoried. SS Automation's `docs/guides/memory-systems.md` already sorts memory into episodic, semantic, procedural and seven more kinds, and puts journals under episodic; most of its stores were marked "to build". It is worth reading before a new arrangement is drawn.
